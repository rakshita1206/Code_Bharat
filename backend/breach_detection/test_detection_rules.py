from datetime import datetime, timezone

import pytest

from backend.breach_detection.detection_rules import detect_suspicious_activity


def _record(endpoint, rows):
    return {
        "staff_id": "staff_9",
        "method": "GET",
        "endpoint": endpoint,
        "rows": rows,
        "timestamp": datetime(2026, 12, 20, tzinfo=timezone.utc),
        "event_id": "event-1",
        "source_file": "access.log",
        "line_number": 12,
    }


@pytest.mark.parametrize(
    ("rows", "expected_risk"),
    [
        (99, None),
        (100, "MEDIUM"),
        (499, "MEDIUM"),
        (500, "HIGH"),
    ],
)
def test_bulk_export_thresholds(rows, expected_risk):
    findings = detect_suspicious_activity(
        _record(f"/api/admin/export?table=users", rows)
    )

    if expected_risk is None:
        assert findings == []
    else:
        assert findings[0]["risk_level"] == expected_risk


def test_unsupported_export_table_is_ignored():
    findings = detect_suspicious_activity(
        _record("/api/admin/export?table=credentials", 500)
    )

    assert findings == []


def test_individual_user_access_is_low_risk_and_carries_evidence():
    finding = detect_suspicious_activity(
        _record("/api/users/123", 1)
    )[0]

    assert finding["risk_level"] == "LOW"
    assert finding["evidence"]["event_id"] == "event-1"
    assert finding["evidence"]["line_number"] == 12
    assert finding["evidence"]["timestamp"].endswith("+00:00")
