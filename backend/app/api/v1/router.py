from fastapi import APIRouter

from app.api.v1.endpoints import uploads, volumes

router = APIRouter()
router.include_router(uploads.router, prefix="/uploads", tags=["uploads"])
router.include_router(volumes.router, prefix="/volumes", tags=["volumes"])
