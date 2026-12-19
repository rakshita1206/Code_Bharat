
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from pathlib import Path
import json

app = FastAPI(title="Breach Detection API")

# File paths
BASE_DIR = Path(__file__).resolve().parent
REPORT_FILE = BASE_DIR / "incident_report.json"
ALERT_FILE = BASE_DIR / "alerts.json"

# Allowed incident statuses
VALID_STATUSES = ["OPEN", "INVESTIGATING", "RESOLVED"]


# Request model for status updates
class StatusUpdate(BaseModel):
    status: str


# Read JSON files
def read_json_file(file_path):
    if not file_path.exists():
        return None

    with open(file_path, "r", encoding="utf-8") as file:
        return json.load(file)


# API Home
@app.get("/")
def home():
    return {
        "message": "Breach Detection API is running"
    }


# Get all incidents
@app.get("/api/breach/incidents")
def get_incidents():
    report = read_json_file(REPORT_FILE)

    if report is None:
        raise HTTPException(
            status_code=404,
            detail="Incident report not found"
        )

    return report


# Get all security alerts
@app.get("/api/breach/alerts")
def get_alerts():
    alerts = read_json_file(ALERT_FILE)

    if alerts is None:
        raise HTTPException(
            status_code=404,
            detail="Alert file not found"
        )

    return {
        "total_alerts": len(alerts),
        "alerts": alerts
    }


# Get incident dashboard summary
@app.get("/api/breach/summary")
def get_summary():
    report = read_json_file(REPORT_FILE)

    if report is None:
        raise HTTPException(
            status_code=404,
            detail="Incident report not found"
        )

    incidents = report.get("incidents", [])

    return {
        "total_incidents": len(incidents),

        "high_risk": sum(
            1 for item in incidents
            if item["risk_level"] == "HIGH"
        ),

        "open": sum(
            1 for item in incidents
            if item["status"] == "OPEN"
        ),

        "investigating": sum(
            1 for item in incidents
            if item["status"] == "INVESTIGATING"
        ),

        "resolved": sum(
            1 for item in incidents
            if item["status"] == "RESOLVED"
        )
    }


# Update incident status
@app.put("/api/breach/incidents/{staff_id}/status")
def update_incident_status_api(
    staff_id: str,
    update: StatusUpdate
):
    new_status = update.status.upper()

    # Validate status
    if new_status not in VALID_STATUSES:
        raise HTTPException(
            status_code=400,
            detail="Invalid incident status. Choose OPEN, INVESTIGATING or RESOLVED."
        )

    report = read_json_file(REPORT_FILE)

    if report is None:
        raise HTTPException(
            status_code=404,
            detail="Incident report not found"
        )

    # Find and update incident
    for incident in report["incidents"]:

        if incident["staff_id"] == staff_id:

            incident["status"] = new_status

            # Save updated report
            with open(
                REPORT_FILE,
                "w",
                encoding="utf-8"
            ) as file:
                json.dump(report, file, indent=4)

            return {
                "message": "Incident status updated successfully",
                "staff_id": staff_id,
                "status": new_status
            }

    raise HTTPException(
        status_code=404,
        detail="Incident not found"
    )
