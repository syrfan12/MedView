# Frontend ↔ Backend Flow

1. User upload NRRD di frontend.
2. Backend validasi, parse metadata, simpan file ke MinIO.
3. Backend return `volumeId`.
4. Frontend request metadata dengan `volumeId`.
5. Frontend request voxel binary.
6. Frontend konversi ke `TypedArray` sesuai `scalarType`.
7. Frontend bangun `vtkImageData` lalu render axial/coronal/sagittal.

## Kenapa 2 langkah (meta + voxels)
- Metadata cepat ditampilkan.
- Binary efisien untuk payload besar.
- Memudahkan optimasi lanjutan (chunking, cache, downsample).
