from pydantic import BaseModel


class UploadResponse(BaseModel):
    volumeId: str
    filename: str
    status: str


class VolumeMetaResponse(BaseModel):
    volumeId: str
    dimensions: tuple[int, int, int]
    spacing: tuple[float, float, float]
    origin: tuple[float, float, float]
    direction: tuple[float, float, float, float, float, float, float, float, float]
    scalarType: str
    intensityRange: tuple[float, float]
