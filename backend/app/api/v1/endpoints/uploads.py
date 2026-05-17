import logging
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.volume import Volume
from app.repositories.volume_repository import VolumeRepository
from app.schemas.volume import UploadResponse
from app.services.minio_service import put_object_bytes
from app.services.nrrd_service import extract_metadata, parse_nrrd

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/nrrd", response_model=UploadResponse)
async def upload_nrrd(file: UploadFile = File(...), db: Session = Depends(get_db)) -> UploadResponse:
    filename = file.filename or ""
    if not filename.lower().endswith(".nrrd"):
        raise HTTPException(status_code=400, detail=f"Only .nrrd files are accepted, got: '{filename}'")

    file_bytes = await file.read()
    if len(file_bytes) == 0:
        raise HTTPException(status_code=400, detail="Empty file")

    try:
        data, header = parse_nrrd(file_bytes)
        meta = extract_metadata(data, header)
    except Exception as exc:  # noqa: BLE001
        logger.exception("NRRD parse failed for file '%s': %s", filename, exc)
        raise HTTPException(status_code=400, detail=f"Invalid NRRD: {exc}") from exc

    volume_id = str(uuid4())
    object_name = f"raw/{volume_id}/{filename}"

    try:
        put_object_bytes(object_name=object_name, data=file_bytes)
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=503, detail=f"Object storage unavailable: {exc}") from exc

    volume = Volume(
        id=volume_id,
        filename=filename,
        object_name=object_name,
        dimensions=list(meta["dimensions"]),
        spacing=list(meta["spacing"]),
        origin=list(meta["origin"]),
        direction=list(meta["direction"]),
        scalar_type=meta["scalar_type"],
        intensity_min=float(meta["intensity_range"][0]),
        intensity_max=float(meta["intensity_range"][1]),
        status="ready",
    )
    VolumeRepository.create(db, volume)

    return UploadResponse(volumeId=volume_id, filename=filename, status="ready")
