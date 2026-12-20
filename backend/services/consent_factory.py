
from sqlalchemy.engine import Engine

from backend.schemas.consent import ConsentPurpose

from backend.services.consent_repository import (
    SQLAlchemyConsentRepository,
)

from backend.services.consent_service import (
    ConsentService,
)


def create_consent_service(
    engine: Engine,
    initialize_schema: bool = False,
) -> ConsentService:
    """
    Build the consent service using an existing shared
    SQLAlchemy engine.

    Parameters:
        engine:
            Existing SQLAlchemy engine connected to shop.db.

        initialize_schema:
            If True, creates only consent_records and
            consent_audit tables.

            Defaults to False to avoid accidental database changes.

    Returns:
        Configured ConsentService instance.
    """

    if engine.dialect.name != "sqlite":
        raise ValueError(
            "Consent service currently supports SQLite only."
        )

    repository = SQLAlchemyConsentRepository(engine)

    if initialize_schema:
        repository.create_tables()

    # Only marketing_sms has an approved initial mapping
    # in this factory. Other purposes remain disabled until
    # their field mappings are agreed with the team.
    purpose_fields = {
        ConsentPurpose.MARKETING_SMS: ("phone",),
    }

    return ConsentService(
        repository=repository,
        purpose_fields=purpose_fields,
    )
