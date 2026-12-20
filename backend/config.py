
"""Shared data location configuration for CodeBharat."""

import os
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]

# Defaults to the disposable test dataset.
# A different approved data directory can be supplied through an environment variable.
DATA_ROOT = Path(
    os.environ.get("CODEBHARAT_DATA_ROOT", PROJECT_ROOT / "test_seed_app")
).resolve()

DB_PATH = DATA_ROOT / "shop.db"
DATA_PATH = DATA_ROOT / "data"
LOG_PATH = DATA_ROOT / "logs"
REQUEST_DB_PATH = DATA_ROOT / ".erasure_requests.sqlite3"

# Safety guard: destructive operations must never target the original seed app.
ORIGINAL_SEED_APP = (PROJECT_ROOT / "seed_app").resolve()

def _is_within(path: Path, parent: Path) -> bool:
    """Return whether path is equal to or nested under parent."""
    try:
        return os.path.commonpath((str(path), str(parent))) == str(parent)
    except ValueError:
        return False


if _is_within(DATA_ROOT, ORIGINAL_SEED_APP) or _is_within(
    ORIGINAL_SEED_APP, DATA_ROOT
):
    raise RuntimeError(
        "Safety check failed: the configured data root must not include or "
        "be inside the original seed_app."
    )


def resolve_data_path(path: Path) -> Path:
    """Resolve a data path and reject traversal or symlink escapes."""
    resolved = path.resolve()
    if not _is_within(resolved, DATA_ROOT):
        raise ValueError("Storage path is outside the configured data root.")
    if _is_within(resolved, ORIGINAL_SEED_APP):
        raise ValueError("Storage path cannot target the original seed_app.")
    return resolved
