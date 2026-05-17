# Architecture Overview

- Frontend Next.js bertanggung jawab pada upload, state viewer, dan rendering MPR.
- Backend FastAPI menangani ingest NRRD, metadata extraction, dan API volume.
- MinIO menyimpan file NRRD asli (immutable object).
- PostgreSQL menyimpan metadata volume/studi.

Desain sengaja modular-monolith: sederhana untuk MVP, tapi punya batas komponen yang jelas untuk scaling bertahap.
