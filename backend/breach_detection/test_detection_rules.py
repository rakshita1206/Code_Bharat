
from log_parser import read_access_logs
from detection_rules import analyse_logs

log_path = "seed_app/logs/access.log"

records = read_access_logs(log_path)
findings = analyse_logs(records)

print("\n===== HIGH RISK INCIDENTS =====")

high_risk = [
    item for item in findings
    if item["risk_level"] == "HIGH"
]

if high_risk:
    for item in high_risk:
        print("\nStaff ID:", item["staff_id"])
        print("Activity:", item["activity"])
        print("Table:", item["table"])
        print("Records:", item["records_accessed"])
        print("Risk:", item["risk_level"])
        print("Reason:", item["reason"])
else:
    print("No HIGH risk activity found.")

print("\n===== SUMMARY =====")
print("Total log records:", len(records))
print("Total findings:", len(findings))
print("High risk:", sum(
    1 for item in findings if item["risk_level"] == "HIGH"
))
print("Medium risk:", sum(
    1 for item in findings if item["risk_level"] == "MEDIUM"
))
print("Low risk:", sum(
    1 for item in findings if item["risk_level"] == "LOW"
))
