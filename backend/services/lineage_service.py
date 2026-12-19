
import json
import sqlite3
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parents[2]
SEED_APP = PROJECT_ROOT / "seed_app"
DB_PATH = SEED_APP / "shop.db"
DATA_PATH = SEED_APP / "data"
LOG_PATH = SEED_APP / "logs"


def find_user_lineage(user_id):
    """
    Find occurrences of a user's data across the seed application's
    database, JSON storage, and logs.

    This function only reads data. It does not erase or modify anything.
    """

    lineage = []

    # 1. Search SQLite database
    if DB_PATH.exists():
        connection = sqlite3.connect(DB_PATH)
        connection.row_factory = sqlite3.Row

        tables = ["users", "orders", "tickets", "marketing_list"]

        for table in tables:
            if table == "users":
                rows = connection.execute(
                    "SELECT * FROM users WHERE id = ?", (user_id,)
                ).fetchall()

            elif table in ["orders", "tickets"]:
                rows = connection.execute(
                    f"SELECT * FROM {table} WHERE user_id = ?", (user_id,)
                ).fetchall()

            else:
                rows = connection.execute(
                    "SELECT * FROM marketing_list WHERE email IN "
                    "(SELECT email FROM users WHERE id = ?)",
                    (user_id,)
                ).fetchall()

            if rows:
                lineage.append({
                    "location": f"database:{table}",
                    "records_found": len(rows)
                })

        connection.close()

    # 2. Search JSON files
    json_files = []

    for folder in ["backups", "cache", "exports", "analytics"]:
        folder_path = DATA_PATH / folder
        if folder_path.exists():
            json_files.extend(folder_path.glob("*.json"))

    for file_path in json_files:
        try:
            content = file_path.read_text(encoding="utf-8")
            data = json.loads(content)

            matches = 0

            def search_records(value):
                nonlocal matches

                if isinstance(value, dict):
                    if user_id in value:
                        matches += 1

                    if value.get("id") == user_id:
                        matches += 1

                    if value.get("user_id") == user_id:
                        matches += 1

                    if value.get("user") == user_id:
                        matches += 1

                    for child in value.values():
                        search_records(child)

                elif isinstance(value, list):
                    for child in value:
                        search_records(child)

            search_records(data)

            if matches:
                lineage.append({
                    "location": f"json:{file_path.relative_to(SEED_APP)}",
                    "records_found": matches
                })

        except (json.JSONDecodeError, OSError):
            continue

    # 3. Search application logs
    if LOG_PATH.exists():
        for log_file in LOG_PATH.glob("*.log"):
            try:
                lines = log_file.read_text(
                    encoding="utf-8", errors="ignore"
                ).splitlines()

                matching_lines = [
                    line for line in lines if user_id in line
                ]

                if matching_lines:
                    lineage.append({
                        "location": f"log:{log_file.name}",
                        "records_found": len(matching_lines)
                    })

            except OSError:
                continue

    return {
        "user_id": user_id,
        "locations_found": len(lineage),
        "lineage": lineage
    }
