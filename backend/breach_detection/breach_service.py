from log_parser import read_access_logs
from detection_rules import analyse_logs
from exposure_mapper import map_exposure

LOG_FILE = "seed_app/logs/access.log"


def generate_breach_report():
    records = read_access_logs(LOG_FILE)
    findings = analyse_logs(records)

    incidents = []

    for finding in findings:
        if finding["risk_level"] == "HIGH":
            exposure = map_exposure(finding["table"])

            incident = {
                "staff_id": finding["staff_id"],
                "activity": finding["activity"],
                "risk_level": finding["risk_level"],
                "reason": finding["reason"],
                "affected_count": exposure["affected_count"],
                "exposed_fields": exposure["exposed_fields"],
                "affected_user_ids": exposure["affected_user_ids"]
            }

            incidents.append(incident)

    return incidents


if __name__ == "__main__":
    reports = generate_breach_report()

    print("\n===== BREACH INCIDENT REPORT =====")

    for report in reports:
        print("\nStaff ID:", report["staff_id"])
        print("Activity:", report["activity"])
        print("Risk:", report["risk_level"])
        print("Reason:", report["reason"])
        print("Affected users:", report["affected_count"])
        print("Exposed fields:", report["exposed_fields"])