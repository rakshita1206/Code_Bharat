
from fastapi import APIRouter, HTTPException

from backend.schemas.erasure import ErasureRequest, ErasureResponse
from backend.services.erasure_service import execute_complete_erasure

router = APIRouter(
    prefix="/erasure",
    tags=["Data Erasure"]
)


@router.post("/request", response_model=ErasureResponse)
def request_data_erasure(request: ErasureRequest):
    """
    Process a user's personal data erasure request.
    """

    try:
        result = execute_complete_erasure(request.user_id)

        if result.get("status") == "NOT_FOUND":
            raise HTTPException(
                status_code=404,
                detail="User not found."
            )

        if result.get("status") == "FAILED":
            raise HTTPException(
                status_code=500,
                detail=result.get("message", "Erasure operation failed.")
            )

        return result

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Erasure request failed: {str(error)}"
        )
