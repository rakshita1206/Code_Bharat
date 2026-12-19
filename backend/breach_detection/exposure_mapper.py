
import sqlite3


DATABASE_PATH = "seed_app/shop.db"


# Fields classified as personal information
PERSONAL_FIELDS = [
    "name",
    "email",
    "phone",
    "dob",
    "city",
    "pincode",
    "address"
]


def map_exposure(table_name):

    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row

    cursor = connection.cursor()

    try:
        # Allow only approved tables
        allowed_tables = {"users", "orders", "tickets"}

        if table_name not in allowed_tables:
            raise ValueError("Unsupported export table")

        cursor.execute(f"SELECT * FROM {table_name}")

        records = cursor.fetchall()

        columns = [column[0] for column in cursor.description]

        exposed_fields = [
            field for field in PERSONAL_FIELDS
            if field in columns
        ]

        affected_users = []

        for record in records:

            if table_name == "users":
                user_id = record["id"]

            else:
                user_id = record["user_id"] if "user_id" in columns else None

            if user_id is not None:
                affected_users.append(user_id)

        return {
            "table": table_name,
            "affected_count": len(set(affected_users)),
            "affected_user_ids": sorted(set(affected_users)),
            "exposed_fields": exposed_fields
        }

    finally:
        connection.close()


if __name__ == "__main__":

    result = map_exposure("users")

    print("\n===== DATA EXPOSURE ANALYSIS =====")

    print("Exported table:", result["table"])
    print("Affected users:", result["affected_count"])

    print("\nExposed fields:")

    for field in result["exposed_fields"]:
        print("-", field)

    print("\nFirst 10 affected user IDs:")

    for user_id in result["affected_user_ids"][:10]:
        print(user_id)
