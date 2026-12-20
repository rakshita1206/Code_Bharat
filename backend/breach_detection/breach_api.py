"""HTTP endpoints for breach detection and incident review."""

import json
from pathlib import Path
from typing import Any

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from .incident_report import (
    IncidentReportError,
    REPORT_FILE,
    save_incident_report,
)


router = APIRouter(prefix="/api/breach", tags=["Breach Detection"])
VALID_STATUSES = {"OPEN", "INVESTIGATING", "RESOLVED"}


class StatusUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: str = Field(min_length=1, max_length=32)
    reason: str | None = Field(default=None, max_length=500)


def _read_report() -> dict[str, Any]:
    report_file = Path(REPORT_FILE)
    if not report_file.is_file():
        try:
            return save_incident_report()
        except (FileNotFoundError, OSError) as error:
            raise HTTPException(
                status_code=503,
                detail="Breach input data is unavailable.",
            ) from error
        except IncidentReportError as error:
            raise HTTPException(status_code=500, detail=str(error)) from error

    try:
        with report_file.open("r", encoding="utf-8") as file:
            report = json.load(file)
    except (OSError, json.JSONDecodeError) as error:
        raise HTTPException(
            status_code=500,
            detail="Incident report could not be read.",
        ) from error

    if not isinstance(report, dict) or not isinstance(report.get("incidents"), list):
        raise HTTPException(
            status_code=500,
            detail="Incident report has an invalid format.",
        )
    return report


@router.get("/incidents")
def get_incidents() -> dict[str, Any]:
    return _read_report()


@router.get("/alerts")
def get_alerts() -> dict[str, Any]:
    incidents = _read_report()["incidents"]
    alerts = [
        {
            "incident_id": incident["incident_id"],
            "staff_id": incident.get("staff_id"),
            "activity": incident.get("activity"),
            "risk_level": incident.get("risk_level"),
            "affected_users": incident.get("affected_count", 0),
            "status": incident.get("status", "OPEN"),
        }
        for incident in incidents
        if incident.get("risk_level") == "HIGH"
    ]
    return {"total_alerts": len(alerts), "alerts": alerts}


@router.get("/summary")
def get_summary() -> dict[str, int]:
    incidents = _read_report()["incidents"]
    return {
        "total_incidents": len(incidents),
        "high_risk": sum(
            incident.get("risk_level") == "HIGH" for incident in incidents
        ),
        "open": sum(incident.get("status", "OPEN") == "OPEN" for incident in incidents),
        "investigating": sum(
            incident.get("status") == "INVESTIGATING" for incident in incidents
        ),
        "resolved": sum(
            incident.get("status") == "RESOLVED" for incident in incidents
        ),
    }


@router.post("/scan")
def scan_incidents() -> dict[str, Any]:
    try:
        return save_incident_report()
    except (FileNotFoundError, OSError) as error:
        raise HTTPException(
            status_code=503,
            detail="Breach input data is unavailable.",
        ) from error
    except IncidentReportError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error


@router.put("/incidents/{incident_id}/status")
def update_incident_status_api(
    incident_id: str,
    update: StatusUpdate,
) -> dict[str, str]:
    new_status = update.status.strip().upper()
    if new_status not in VALID_STATUSES:
        raise HTTPException(
            status_code=400,
            detail="Status must be OPEN, INVESTIGATING or RESOLVED.",
        )

    raise HTTPException(
        status_code=503,
        detail=(
            f"Incident {incident_id}: status updates are disabled until the "
            "existing authentication dependency and authorized role are provided."
        ),
    )
