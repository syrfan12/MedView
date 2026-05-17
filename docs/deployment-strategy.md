# Deployment Strategy (Free/Low-cost)

## MVP
- Frontend: Vercel (free)
- Backend + PostgreSQL + MinIO: single VM always-free (Docker Compose)

## Tradeoff
- Pro: biaya rendah, setup cepat, topology tetap produksi-like
- Kontra: operasi manual (backup, security patch, monitoring)

## Minimal hardening
- HTTPS reverse proxy
- Daily DB backup
- MinIO lifecycle policy
- Basic uptime check
