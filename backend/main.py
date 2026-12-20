"""Shared FastAPI application for the CodeBharat modules."""

import os
from contextlib import asynccontextmanager
from collections.abc import AsyncGenerator

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.engine import Engine
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, sessionmaker

from backend.breach_detection.breach_api import router as breach_router
from backend.database import SessionLocal, engine, get_db
from backend.routes.consent import router as consent_router
from backend.routes.dashboard import router as dashboard_router
from backend.routes.erasure import router as erasure_router
from backend.routes.marketing import router as marketing_router
from backend.services.consent_factory import create_consent_service
from backend.services.marketing_gateway import SeedMarketingForwarder


def create_app(database_engine: Engine = engine) -> FastAPI:
    """Build the shared application around the configured SQLAlchemy engine."""
    session_factory = (
        SessionLocal
        if database_engine is engine
        else sessionmaker(
            bind=database_engine,
            autocommit=False,
            autoflush=False,
        )
    )

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
        app.state.consent_service = create_consent_service(
            database_engine,
            initialize_schema=True,
        )
        app.state.marketing_forwarder = SeedMarketingForwarder()
        yield

    app = FastAPI(
        title="CodeBharat Privacy Governance API",
        version="1.0.0",
        lifespan=lifespan,
    )

    allowed_origins = [
        origin.strip()
        for origin in os.environ.get(
            "CODEBHARAT_CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173",
        ).split(",")
        if origin.strip()
    ]
    app.add_middleware(
        CORSMiddleware,
        allow_origins=allowed_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "PUT", "OPTIONS"],
        allow_headers=["*"],
    )

    def request_db():
        database: Session = session_factory()
        try:
            yield database
        finally:
            database.close()

    app.dependency_overrides[get_db] = request_db

    @app.get("/api/health")
    def health(database: Session = Depends(get_db)):
        try:
            database.execute(text("SELECT 1"))
        except SQLAlchemyError as error:
            raise HTTPException(
                status_code=503,
                detail="Shared database is unavailable.",
            ) from error
        return {"status": "ok", "database": "connected"}

    app.include_router(consent_router)
    app.include_router(dashboard_router)
    app.include_router(erasure_router)
    app.include_router(breach_router)
    app.include_router(marketing_router)

    return app


app = create_app()
