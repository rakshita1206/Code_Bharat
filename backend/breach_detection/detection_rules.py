
from urllib.parse import urlparse, parse_qs


def detect_suspicious_activity(record):

    findings = []

    endpoint = record["endpoint"]
    rows = record["rows"]
    staff_id = record["staff_id"]

    parsed_url = urlparse(endpoint)

    # Extract the exported table
    table = parse_qs(parsed_url.query).get("table", ["unknown"])[0]

    # Rule 1: Detect bulk exports
    if parsed_url.path == "/api/admin/export":

        if rows >= 500:
            findings.append({
                "staff_id": staff_id,
                "activity": "Large bulk data export",
                "table": table,
                "records_accessed": rows,
                "risk_level": "HIGH",
                "reason": f"{rows} records exported from {table}"
            })

        elif rows >= 100:
            findings.append({
                "staff_id": staff_id,
                "activity": "Bulk data export",
                "table": table,
                "records_accessed": rows,
                "risk_level": "MEDIUM",
                "reason": f"{rows} records exported from {table}"
            })

    # Rule 2: Detect individual access to sensitive user records
    elif parsed_url.path.startswith("/api/users/"):

        if rows > 0:
            findings.append({
                "staff_id": staff_id,
                "activity": "Individual user record access",
                "table": "users",
                "records_accessed": rows,
                "risk_level": "LOW",
                "reason": "Individual user record accessed"
            })

    return findings


def analyse_logs(records):

    all_findings = []

    for record in records:

        findings = detect_suspicious_activity(record)

        all_findings.extend(findings)

    return all_findings
