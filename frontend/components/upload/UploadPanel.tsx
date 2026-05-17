"use client";

import { useState } from "react";
import { uploadNrrd } from "@/lib/api/client";
import { useRouter } from "next/navigation";

export function UploadPanel() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const onChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setLoading(true);
    try {
      const result = await uploadNrrd(file);
      router.push(`/viewer/${result.volumeId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-700 p-4">
      <label className="block text-sm font-medium">Upload NRRD</label>
      <input
        type="file"
        accept=".nrrd,application/octet-stream"
        className="mt-2 block w-full text-sm"
        onChange={onChange}
        disabled={loading}
      />
      {loading && <p className="mt-2 text-xs text-slate-400">Uploading...</p>}
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
    </div>
  );
}
