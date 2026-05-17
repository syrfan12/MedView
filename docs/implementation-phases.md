# Implementation Phases (Practical MVP)

## Phase 1 (Wajib)
- Upload `.nrrd`
- Simpan object ke MinIO
- Parse metadata (`dimensions`, `spacing`, `origin`, `scalarType`)
- Simpan metadata volume (sementara in-memory / lanjut PostgreSQL)

## Phase 2 (Wajib)
- API metadata volume
- API voxel binary `application/octet-stream`
- Viewer 3 panel + scroll/zoom/pan

## Phase 3 (Wajib sebelum pilot)
- Persist metadata ke PostgreSQL
- Error handling + file size limit + CORS
- Logging request dasar

## Phase 4 (Optional)
- DICOM ingest
- Segmentation overlay
- Annotation tools
- AI inference
- Collaborative review
