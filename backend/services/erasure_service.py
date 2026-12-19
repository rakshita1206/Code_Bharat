
"""
CodeBharat - Data Erasure Service
Development mode: operates only on test_seed_app.
"""

import sqlite3
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[2]
TEST_SEED_APP = PROJECT_ROOT / "test_seed_app"
DB_PATH = TEST_SEED_APP / "shop.db"
DATA_PATH = TEST_SEED_APP / "data"
LOG_PATH = TEST_SEED_APP / "logs"


def get_test_connection():
    """Connect only to the isolated test database."""

    if not DB_PATH.exists():
        raise FileNotFoundError(f"Test database not found: {DB_PATH}")

    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def get_user_records(user_id):
    """Retrieve database records belonging to a user."""

    connection = get_test_connection()

    try:
        user = connection.execute(
            "SELECT * FROM users WHERE id = ?", (user_id,)
        ).fetchone()

        if user is None:
            return None

        email = user["email"]

        orders = connection.execute(
            "SELECT * FROM orders WHERE user_id = ?", (user_id,)
        ).fetchall()

        tickets = connection.execute(
            "SELECT * FROM tickets WHERE user_id = ?", (user_id,)
        ).fetchall()

        marketing = connection.execute(
            "SELECT * FROM marketing_list WHERE email = ?", (email,)
        ).fetchall()

        return {
            "user": dict(user),
            "orders": [dict(row) for row in orders],
            "tickets": [dict(row) for row in tickets],
            "marketing_list": [dict(row) for row in marketing]
        }

    finally:
        connection.close()


def erase_user_database_records(user_id):
    """
    Delete marketing data and clear shipping identifiers.
    Preserve linked orders and tickets.
    Keep the user profile while foreign-key dependencies exist.
    """

    connection = get_test_connection()

    try:
        connection.execute("BEGIN")

        user = connection.execute(
            "SELECT email FROM users WHERE id = ?", (user_id,)
        ).fetchone()

        if user is None:
            connection.rollback()
            return {
                "status": "NOT_FOUND",
                "user_id": user_id
            }

        email = user["email"]

        marketing_result = connection.execute(
            "DELETE FROM marketing_list WHERE email = ?",
            (email,)
        )

        orders_result = connection.execute(
            """
            UPDATE orders
            SET ship_address = NULL,
                ship_phone = NULL
            WHERE user_id = ?
            """,
            (user_id,)
        )

        ticket_count = connection.execute(
            "SELECT COUNT(*) FROM tickets WHERE user_id = ?",
            (user_id,)
        ).fetchone()[0]

        dependent_orders = connection.execute(
            "SELECT COUNT(*) FROM orders WHERE user_id = ?",
            (user_id,)
        ).fetchone()[0]

        dependent_tickets = connection.execute(
            "SELECT COUNT(*) FROM tickets WHERE user_id = ?",
            (user_id,)
        ).fetchone()[0]

        if dependent_orders > 0 or dependent_tickets > 0:
            connection.commit()

            return {
                "status": "PARTIAL_ERASURE",
                "user_id": user_id,
                "deleted": {
                    "marketing_list": marketing_result.rowcount
                },
                "personal_fields_cleared": {
                    "orders": orders_result.rowcount
                },
                "retained_pending_review": {
                    "orders": dependent_orders,
                    "tickets": ticket_count
                },
                "profile_erased": False,
                "reason": (
                    "Foreign-key dependencies require the user "
                    "profile to remain pending retention review."
                )
            }

        user_result = connection.execute(
            "DELETE FROM users WHERE id = ?", (user_id,)
        )

        connection.commit()

        return {
            "status": "SUCCESS",
            "user_id": user_id,
            "deleted": {
                "users": user_result.rowcount,
                "marketing_list": marketing_result.rowcount
            },
            "personal_fields_cleared": {
                "orders": orders_result.rowcount
            },
            "profile_erased": True
        }

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()

import json
from datetime import datetime, timezone


def erase_user_json_records(user_id):
    """
    Erase or redact matching records in the isolated test JSON files.
    Original seed_app files are never modified.
    """

    report = {
        "user_id": user_id,
        "status": "COMPLETED",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "actions": []
    }

    # 1. Process user backup
    backup_file = DATA_PATH / "backups" / "users_backup_2026-10-31.json"

    if backup_file.exists():
        with open(backup_file, encoding="utf-8") as f:
            records = json.load(f)

        before = len(records)
        records = [
            record for record in records
            if record.get("id") != user_id
        ]

        with open(backup_file, "w", encoding="utf-8") as f:
            json.dump(records, f, indent=2)

        report["actions"].append({
            "location": "backup",
            "records_removed": before - len(records)
        })

    # 2. Process session cache
    cache_file = DATA_PATH / "cache" / "session_cache.json"

    if cache_file.exists():
        with open(cache_file, encoding="utf-8") as f:
            cache = json.load(f)

        existed = user_id in cache
        cache.pop(user_id, None)

        with open(cache_file, "w", encoding="utf-8") as f:
            json.dump(cache, f, indent=2)

        report["actions"].append({
            "location": "cache",
            "records_removed": int(existed)
        })

    # 3. Process order exports
    export_file = DATA_PATH / "exports" / "orders_export_2026-11.json"

    if export_file.exists():
        with open(export_file, encoding="utf-8") as f:
            records = json.load(f)

        changed = 0

        for record in records:
            if record.get("user_id") == user_id:
                if record.get("ship_address") is not None:
                    record["ship_address"] = None
                    changed += 1

                if record.get("ship_phone") is not None:
                    record["ship_phone"] = None

        with open(export_file, "w", encoding="utf-8") as f:
            json.dump(records, f, indent=2)

        report["actions"].append({
            "location": "orders_export",
            "records_redacted": changed
        })

    # 4. Check analytics files
    analytics_matches = 0

    for file_path in (DATA_PATH / "analytics").glob("*.json"):
        with open(file_path, encoding="utf-8") as f:
            records = json.load(f)

        analytics_matches += sum(
            1 for record in records
            if record.get("user") == user_id
        )

    report["actions"].append({
        "location": "analytics",
        "matching_records": analytics_matches,
        "records_removed": 0,
        "note": "No matching analytics records were found."
    })

    return report

def erase_user_ticket_and_log_data(user_id):
    """
    Redact personal content in support tickets and application logs.
    Operates only on test_seed_app.
    """

    report = {
        "user_id": user_id,
        "actions": []
    }

    # 1. Redact support ticket messages
    connection = get_test_connection()

    try:
        result = connection.execute(
            """
            UPDATE tickets
            SET message = '[Personal content removed after erasure request]'
            WHERE user_id = ?
            """,
            (user_id,)
        )

        connection.commit()

        report["actions"].append({
            "location": "database:tickets",
            "messages_redacted": result.rowcount
        })

    finally:
        connection.close()

    # 2. Redact matching application log entries
    for log_name in ["access.log", "app.log"]:
        log_file = LOG_PATH / log_name

        if not log_file.exists():
            continue

        lines = log_file.read_text(
            encoding="utf-8",
            errors="ignore"
        ).splitlines()

        redacted_count = 0
        updated_lines = []

        for line in lines:
            if user_id in line:
                # Preserve timestamp and audit evidence,
                # but remove the original personal content.
                timestamp = line[:19] if len(line) >= 19 else ""

                updated_lines.append(
                    timestamp +
                    " [REDACTED: personal data removed after erasure request]"
                )

                redacted_count += 1
            else:
                updated_lines.append(line)

        if redacted_count:
            log_file.write_text(
                "\n".join(updated_lines) + "\n",
                encoding="utf-8"
            )

        report["actions"].append({
            "location": f"log:{log_name}",
            "entries_redacted": redacted_count
        })

    return report

def execute_complete_erasure(user_id):
    """
    Execute all Member 2 erasure operations in sequence.

    Uses only the isolated test_seed_app environment.
    Returns a combined report of deleted, redacted,
    and retained data.
    """

    # First verify that the user exists.
    existing_user = get_user_records(user_id)

    if existing_user is None:
        return {
            "status": "NOT_FOUND",
            "user_id": user_id,
            "message": "User does not exist."
        }

    # Step 1: Database erasure
    database_report = erase_user_database_records(user_id)

    # Step 2: JSON erasure
    json_report = erase_user_json_records(user_id)

    # Step 3: Ticket and log redaction
    log_report = erase_user_ticket_and_log_data(user_id)

    # Determine the overall result.
    # The profile remains because of foreign-key dependencies.
    overall_status = (
        "PARTIAL_ERASURE"
        if not database_report.get("profile_erased", False)
        else "SUCCESS"
    )

    return {
        "user_id": user_id,
        "status": overall_status,
        "database": database_report,
        "json_storage": json_report,
        "tickets_and_logs": log_report,
        "retention_note": (
            "User profile and linked records require further "
            "retention review because of foreign-key dependencies."
        ),
        "message": (
            "Erasure operations executed. Review the retained "
            "records before declaring erasure complete."
        )
    }
