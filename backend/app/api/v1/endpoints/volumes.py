from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.repositories.volume_repository import VolumeRepository
from app.schemas.volume import VolumeMetaResponse
from app.services.minio_service import get_object_bytes
from app.services.nrrd_service import parse_nrrd

router = APIRouter()


@router.get("/{volume_id}/meta", response_model=VolumeMetaResponse)
def get_meta(volume_id: str, db: Session = Depends(get_db)) -> VolumeMetaResponse:
    volume = VolumeRepository.get_by_id(db, volume_id)
    if not volume:
        raise HTTPException(status_code=404, detail="Volume not found")

    return VolumeMetaResponse(
        volumeId=volume.id,
        dimensions=(volume.dimensions[0], volume.dimensions[1], volume.dimensions[2]),
        spacing=(volume.spacing[0], volume.spacing[1], volume.spacing[2]),
        origin=(volume.origin[0], volume.origin[1], volume.origin[2]),
        direction=(
            volume.direction[0],
            volume.direction[1],
            volume.direction[2],
            volume.direction[3],
            volume.direction[4],
            volume.direction[5],
            volume.direction[6],
            volume.direction[7],
            volume.direction[8],
        ),
        scalarType=volume.scalar_type,
        intensityRange=(volume.intensity_min, volume.intensity_max),
    )


@router.get("/{volume_id}/voxels")
def get_voxels(volume_id: str, db: Session = Depends(get_db)) -> Response:
    volume = VolumeRepository.get_by_id(db, volume_id)
    if not volume:
        raise HTTPException(status_code=404, detail="Volume not found")

    object_bytes = get_object_bytes(volume.object_name)
    data, _ = parse_nrrd(object_bytes)

    return Response(
        content=data.tobytes(order="C"),
        media_type="application/octet-stream",
        headers={
            "X-Scalar-Type": volume.scalar_type,
            "X-Dimensions": ",".join(str(x) for x in volume.dimensions),
            "X-Spacing": ",".join(str(x) for x in volume.spacing),
        },
    )
