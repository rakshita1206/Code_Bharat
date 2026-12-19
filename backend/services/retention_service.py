
"""
Retention service for CodeBharat.

Classifies records as eligible for erasure or requiring retention.
The rules below are configurable demonstration rules, not legal advice.
"""

from datetime import datetime, timezone


# Configure these rules according to the application's approved policy.
RETENTION_RULES = {
    "orders": {
        "retain": False,
        "reason": "No approved retention requirement configured."
    },
    "tickets": {
        "retain": False,
        "reason": "No approved retention requirement configured."
    },
    "marketing_list": {
        "retain": False,
        "reason": "Marketing data is eligible for erasure when consent is withdrawn."
    },
    "users": {
        "retain": False,
        "reason": "Personal profile data is eligible for erasure."
    }
}


def classify_record(record_type, record):
    """
    Return a retention decision for one record.

    A record is retained only when an explicit approved rule says so.
    """

    rule = RETENTION_RULES.get(record_type)

    if rule is None:
        return {
            "decision": "REVIEW_REQUIRED",
            "record_type": record_type,
            "reason": "No retention rule exists for this record type."
        }

    if rule["retain"]:
        return {
            "decision": "RETAIN",
            "record_type": record_type,
            "reason": rule["reason"]
        }

    return {
        "decision": "ERASE_ELIGIBLE",
        "record_type": record_type,
        "reason": rule["reason"]
    }


def create_retention_report(records):
    """
    Classify a list of records and produce a report.
    Each input record must contain a record_type field.
    """

    report = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "total_records": len(records),
        "erase_eligible": 0,
        "retained": 0,
        "review_required": 0,
        "decisions": []
    }

    for record in records:
        record_type = record.get("record_type", "unknown")
        decision = classify_record(record_type, record)

        report["decisions"].append(decision)

        if decision["decision"] == "ERASE_ELIGIBLE":
            report["erase_eligible"] += 1
        elif decision["decision"] == "RETAIN":
            report["retained"] += 1
        else:
            report["review_required"] += 1

    return report
