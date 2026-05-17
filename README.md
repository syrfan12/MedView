# MedView MVP (NRRD-first)

MVP web app untuk upload dan visualisasi volumetric NRRD dengan stack:
- Frontend: Next.js + TypeScript + Tailwind + VTK.js
- Backend: FastAPI + Python + pynrrd + SimpleITK
- DB: PostgreSQL
- Object storage: MinIO

## Quick Start (Docker Compose)
1. Salin env:
   - `frontend/.env.example` -> `frontend/.env.local`
   - `backend/.env.example` -> `backend/.env`
2. Jalankan dari folder `infra`:
   - `docker compose up --build`
3. Akses:
   - Frontend: http://localhost:3000
   - Backend: http://localhost:8000/docs
   - MinIO: http://localhost:9001

## Scope Saat Ini
- Upload file `.nrrd`
- Parse metadata volume
- Persist metadata volume ke PostgreSQL
- Endpoint metadata + voxel binary
- Viewer 3-panel (axial/coronal/sagittal) berbasis VTK.js untuk scroll slice, zoom, dan pan

Detail roadmap dan API ada di folder `docs/`.
