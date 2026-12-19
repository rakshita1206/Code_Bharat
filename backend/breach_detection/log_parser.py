
import re
from datetime import datetime


def parse_log_line(line):

    pattern = (
        r"(?P<timestamp>\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}) "
        r"admin=(?P<staff_id>\w+) "
        r"(?P<method>\w+) "
        r"(?P<endpoint>\S+) "
        r"rows=(?P<rows>\d+)"
    )

    match = re.search(pattern, line)

    if not match:
        return None

    data = match.groupdict()

    data["timestamp"] = datetime.strptime(
        data["timestamp"], "%Y-%m-%d %H:%M:%S"
    )

    data["rows"] = int(data["rows"])

    return data


def read_access_logs(file_path):

    records = []

    with open(file_path, "r", encoding="utf-8") as file:
        for line in file:
            record = parse_log_line(line.strip())

            if record:
                records.append(record)

    return records
