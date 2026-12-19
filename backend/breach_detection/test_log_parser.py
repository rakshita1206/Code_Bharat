
from datetime import datetime

from backend.breach_detection.log_parser import (
    parse_log_line,
    read_access_logs,
)


def test_parse_valid_access_log():
    line = (
        "2026-12-20 10:15:30 "
        "admin=staff_1 "
        "GET /api/admin/export?table=users "
        "rows=600"
    )

    record = parse_log_line(line)

    assert record is not None
    assert record["staff_id"] == "staff_1"
    assert record["method"] == "GET"
    assert record["rows"] == 600
    assert record["timestamp"] == datetime(
        2026, 12, 20, 10, 15, 30
    )


def test_invalid_log_line_returns_none():
    line = "This is not a valid access log."

    record = parse_log_line(line)

    assert record is None


def test_read_access_logs_from_file(tmp_path):
    log_file = tmp_path / "access.log"

    log_file.write_text(
        "2026-12-20 10:15:30 admin=staff_1 "
        "GET /api/admin/export?table=users rows=600\n"
        "Invalid log entry\n"
        "2026-12-20 10:20:30 admin=staff_2 "
        "GET /api/users/user_402 rows=1\n",
        encoding="utf-8",
    )

    records = read_access_logs(str(log_file))

    assert len(records) == 2
    assert records[0]["staff_id"] == "staff_1"
    assert records[1]["staff_id"] == "staff_2"
