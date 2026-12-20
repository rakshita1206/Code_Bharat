"""Aggregate health and module summaries for the frontend dashboard."""

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from backend.breach_detection.breach_api import get_summary as get_breach_summary
from backend.database import get_db
from backend.routes.consent import get_consent_service
from backend.services.consent_service import ConsentService
from backend.services.erasure_service import get_erasure_summary


router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/summary")
def dashboard_summary(
    database: Session = Depends(get_db),
    consent_service: ConsentService | None = Depends(get_consent_service),
):
    if consent_service is None:
        return {
            "status": "degraded",
            "detail": "Consent service is not configured.",
        }

    consent_counts = {
        row["status"]: row["count"]
        for row in database.execute(
            text(
                "SELECT status, COUNT(*) AS count "
                "FROM consent_records GROUP BY status"
            )
        ).mappings()
    }
    audit_event_count = database.execute(
        text("SELECT COUNT(*) FROM consent_audit")
    ).scalar_one()

    return {
        "status": "ok",
        "consent": {
            "granted": consent_counts.get("GRANTED", 0),
            "withdrawn": consent_counts.get("WITHDRAWN", 0),
            "audit_events": audit_event_count,
            "audit_chain_valid": consent_service.verify_audit_chain(),
        },
        "erasure": get_erasure_summary(),
        "breach": get_breach_summary(),
    }
