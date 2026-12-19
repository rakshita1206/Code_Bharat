
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, ConfigDict


class ErasureRequest(BaseModel):
    """Request submitted to erase a user's personal data."""

    model_config = ConfigDict(str_strip_whitespace=True)

    user_id: str = Field(
        ...,
        min_length=1,
        max_length=100,
        description="Unique identifier of the user requesting erasure."
    )

    reason: str | None = Field(
        default=None,
        max_length=500,
        description="Optional reason for the erasure request."
    )


class ErasureResponse(BaseModel):
    """Response returned after an erasure operation."""

    user_id: str
    status: Literal[
        "SUCCESS",
        "PARTIAL_ERASURE",
        "NOT_FOUND",
        "FAILED"
    ]

    message: str
    generated_at: datetime = Field(default_factory=datetime.utcnow)

    database: dict = Field(default_factory=dict)
    json_storage: dict = Field(default_factory=dict)
    tickets_and_logs: dict = Field(default_factory=dict)
