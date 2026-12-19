
from backend.breach_detection.detection_rules import (
    detect_suspicious_activity,
    analyse_logs,
)


def test_high_risk_bulk_export():
    record = {
        "staff_id": "staff_1",
        "endpoint": "/api/admin/export?table=users",
        "rows": 600,
    }

    findings = detect_suspicious_activity(record)

    assert len(findings) == 1
    assert findings[0]["risk_level"] == "HIGH"
    assert findings[0]["activity"] == "Large bulk data export"
    assert findings[0]["records_accessed"] == 600
    assert findings[0]["table"] == "users"


def test_medium_risk_bulk_export():
    record = {
        "staff_id": "staff_2",
        "endpoint": "/api/admin/export?table=orders",
        "rows": 150,
    }

    findings = detect_suspicious_activity(record)

    assert len(findings) == 1
    assert findings[0]["risk_level"] == "MEDIUM"
    assert findings[0]["table"] == "orders"


def test_low_risk_individual_user_access():
    record = {
        "staff_id": "staff_3",
        "endpoint": "/api/users/user_402",
        "rows": 1,
    }

    findings = detect_suspicious_activity(record)

    assert len(findings) == 1
    assert findings[0]["risk_level"] == "LOW"
    assert findings[0]["table"] == "users"


def test_unrelated_endpoint_has_no_findings():
    record = {
        "staff_id": "staff_4",
        "endpoint": "/api/orders/user_402",
        "rows": 5,
    }

    findings = detect_suspicious_activity(record)

    assert findings == []


def test_analyse_logs_combines_findings():
    records = [
        {
            "staff_id": "staff_1",
            "endpoint": "/api/admin/export?table=users",
            "rows": 600,
        },
        {
            "staff_id": "staff_2",
            "endpoint": "/api/users/user_402",
            "rows": 1,
        },
        {
            "staff_id": "staff_3",
            "endpoint": "/api/orders/user_402",
            "rows": 5,
        },
    ]

    findings = analyse_logs(records)

    assert len(findings) == 2

    risk_levels = [
        item["risk_level"] for item in findings
    ]

    assert risk_levels == ["HIGH", "LOW"]
