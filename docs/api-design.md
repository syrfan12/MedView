# API Design (v1)

## POST /api/v1/uploads/nrrd
Multipart upload field: `file`

Response:
```json
{
  "volumeId": "uuid",
  "filename": "brain.nrrd",
  "status": "ready"
}
```

## GET /api/v1/volumes/{volumeId}/meta
Response:
```json
{
  "volumeId": "uuid",
  "dimensions": [256, 256, 128],
  "spacing": [1.0, 1.0, 1.2],
  "origin": [0, 0, 0],
  "direction": [1,0,0,0,1,0,0,0,1],
  "scalarType": "int16",
  "intensityRange": [-1024, 3071]
}
```

## GET /api/v1/volumes/{volumeId}/voxels
- Content-Type: `application/octet-stream`
- Body: raw bytes dari voxel array (C-order)
