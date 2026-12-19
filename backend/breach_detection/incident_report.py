
import json
from datetime import datetime
from breach_service import generate_breach_report


REPORT_FILE = "backend/breach_detection/incident_report.json"


def save_incident_report():
    incidents = generate_breach_report()

    # Add OPEN status to every detected incident
    updated_incidents = []

    for incident in incidents:
        updated_incident = {
            **incident,
            "status": "OPEN"
        }

        updated_incidents.append(updated_incident)

    # Create the complete report
    report = {
        "report_generated_at": datetime.now().isoformat(),
        "total_incidents": len(updated_incidents),
        "incidents": updated_incidents
    }

    # Save report as JSON
    with open(REPORT_FILE, "w", encoding="utf-8") as file:
        json.dump(report, file, indent=4)

    print("\n===== INCIDENT REPORT GENERATED =====")
    print("Total incidents:", len(updated_incidents))

    for incident in updated_incidents:
        print("\nStaff ID:", incident["staff_id"])
        print("Activity:", incident["activity"])
        print("Risk Level:", incident["risk_level"])
        print("Affected users:", incident["affected_count"])
        print("Status:", incident["status"])

    print("\nReport saved successfully!")
    print("File:", REPORT_FILE)


if __name__ == "__main__":
    save_incident_report()
