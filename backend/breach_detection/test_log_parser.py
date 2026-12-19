
from log_parser import read_access_logs

log_path = "seed_app/logs/access.log"

records = read_access_logs(log_path)

print("\nTOTAL LOG RECORDS:", len(records))

print("\nBULK EXPORT ACTIVITIES:")

for record in records:
    if record["rows"] >= 100:
        print("\nStaff ID:", record["staff_id"])
        print("Timestamp:", record["timestamp"])
        print("Endpoint:", record["endpoint"])
        print("Rows:", record["rows"])
