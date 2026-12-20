from fastapi.testclient import TestClient
from sqlalchemy import text

from backend.database import create_database_engine
from backend.main import create_app


def test_shared_app_mounts_modules_and_uses_one_database(tmp_path, monkeypatch):
    database_engine = create_database_engine(
        f"sqlite:///{(tmp_path / 'shop.db').as_posix()}"
    )
    with database_engine.begin() as connection:
        connection.execute(
            text("CREATE TABLE users (id TEXT PRIMARY KEY, phone TEXT)")
        )
        connection.execute(
            text("INSERT INTO users (id, phone) VALUES ('user_402', '5550100')")
        )

    monkeypatch.setattr(
        "backend.routes.dashboard.get_erasure_summary",
        lambda: {"total_requests": 0, "by_status": {}},
    )
    monkeypatch.setattr(
        "backend.routes.dashboard.get_breach_summary",
        lambda: {
            "total_incidents": 0,
            "high_risk": 0,
            "open": 0,
            "investigating": 0,
            "resolved": 0,
        },
    )

    app = create_app(database_engine)
    with TestClient(app) as client:
        health = client.get("/api/health")
        overview = client.get("/api/consent/user_402")
        grant = client.post(
            "/api/consent/grant",
            json={
                "user_id": "user_402",
                "purpose": "marketing_sms",
                "fields": ["phone"],
            },
        )
        audit = client.get("/api/consent/audit/user_402")
        dashboard = client.get("/api/dashboard/summary")

    assert health.status_code == 200
    assert health.json() == {"status": "ok", "database": "connected"}
    assert overview.status_code == 200
    assert grant.status_code == 200
    assert audit.status_code == 200
    assert len(audit.json()["events"]) == 1
    assert dashboard.status_code == 200
    assert dashboard.json()["consent"] == {
        "granted": 1,
        "withdrawn": 0,
        "audit_events": 1,
        "audit_chain_valid": True,
    }

    paths = app.openapi()["paths"]
    assert "/erasure/requests" in paths
    assert "/api/breach/incidents" in paths
    assert "/api/marketing/send/{user_id}" in paths

    database_engine.dispose()


def test_shared_app_cors_and_incident_updates_fail_closed_without_auth(tmp_path):
    database_engine = create_database_engine(
        f"sqlite:///{(tmp_path / 'shop.db').as_posix()}"
    )
    with database_engine.begin() as connection:
        connection.execute(
            text("CREATE TABLE users (id TEXT PRIMARY KEY, phone TEXT)")
        )
        connection.execute(
            text("INSERT INTO users (id, phone) VALUES ('user_402', '5550100')")
        )

    app = create_app(database_engine)
    with TestClient(app) as client:
        preflight = client.options(
            "/api/health",
            headers={
                "Origin": "http://localhost:5173",
                "Access-Control-Request-Method": "GET",
            },
        )
        update = client.put(
            "/api/breach/incidents/incident-1/status",
            json={"status": "RESOLVED"},
        )

    assert preflight.status_code == 200
    assert preflight.headers["access-control-allow-origin"] == "http://localhost:5173"
    assert update.status_code == 503
    assert "authentication dependency" in update.json()["detail"]
    database_engine.dispose()
