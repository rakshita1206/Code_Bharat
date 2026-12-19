
import json

REPORT_FILE = "backend/breach_detection/incident_report.json"

VALID_STATUSES = ["OPEN", "INVESTIGATING", "RESOLVED"]


def update_incident_status(staff_id, new_status):
    new_status = new_status.upper()

    if new_status not in VALID_STATUSES:
        print("Invalid status!")
        print("Choose:", VALID_STATUSES)
        return

    try:
        with open(REPORT_FILE, "r", encoding="utf-8") as file:
            report = json.load(file)

        for incident in report["incidents"]:
            if incident["staff_id"] == staff_id:
                incident["status"] = new_status

                with open(REPORT_FILE, "w", encoding="utf-8") as file:
                    json.dump(report, file, indent=4)

                print("Incident status updated successfully!")
                print("Staff ID:", staff_id)
                print("New status:", new_status)
                return

        print("Incident not found!")

    except FileNotFoundError:
        print("Incident report file not found!")


if __name__ == "__main__":
    print("===== UPDATE INCIDENT STATUS =====")

    staff_id = input("Enter Staff ID: ")
    new_status = input(
        "Enter status (OPEN / INVESTIGATING / RESOLVED): "
    )

    update_incident_status(staff_id, new_status)
