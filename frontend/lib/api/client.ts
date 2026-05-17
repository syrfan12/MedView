import { UploadResponse, VolumeMeta } from "@/types/volume";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export async function uploadNrrd(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/api/v1/uploads/nrrd`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Upload failed: ${res.status}`);
  }

  return res.json();
}

export async function getVolumeMeta(volumeId: string): Promise<VolumeMeta> {
  const res = await fetch(`${API_BASE}/api/v1/volumes/${volumeId}/meta`);

  if (!res.ok) {
    throw new Error(`Meta fetch failed: ${res.status}`);
  }

  return res.json();
}

export async function getVolumeVoxels(volumeId: string): Promise<ArrayBuffer> {
  const res = await fetch(`${API_BASE}/api/v1/volumes/${volumeId}/voxels`);

  if (!res.ok) {
    throw new Error(`Voxel fetch failed: ${res.status}`);
  }

  return res.arrayBuffer();
}
