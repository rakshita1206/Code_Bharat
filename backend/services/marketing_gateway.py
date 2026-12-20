
import os
from urllib.parse import quote

import httpx


class SeedAppUnavailableError(Exception):
    """Raised when the original seed application cannot be reached."""


class SeedMarketingForwarder:
    """
    Forwards an approved marketing operation to the original seed app.

    The caller must check marketing_sms consent before calling send().
    """

    def __init__(
        self,
        base_url: str | None = None,
        timeout: float = 5.0,
    ):
        self.base_url = (
            base_url
            or os.getenv(
                "SEED_APP_BASE_URL",
                "http://127.0.0.1:8000",
            )
        ).rstrip("/")

        self.timeout = timeout

    def send(self, user_id: str) -> tuple[int, dict]:
        """Forward the marketing request to the seed application."""

        encoded_user_id = quote(user_id, safe="")

        url = (
            f"{self.base_url}/api/marketing/send/"
            f"{encoded_user_id}"
        )

        try:
            with httpx.Client(timeout=self.timeout) as client:
                response = client.post(url)

        except httpx.RequestError as exc:
            raise SeedAppUnavailableError(
                "The seed application is unavailable."
            ) from exc

        if response.status_code == 200:
            return 200, {
                "status": "forwarded",
                "message": "Marketing action completed successfully.",
            }

        return 502, {
            "detail": "The seed marketing operation failed.",
            "code": "SEED_MARKETING_FAILED",
        }
