import { UploadPanel } from "@/components/upload/UploadPanel";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="mb-2 text-2xl font-semibold">MedView MVP</h1>
      <p className="mb-6 text-sm text-slate-400">NRRD-first upload + MPR viewer scaffold</p>
      <UploadPanel />
    </main>
  );
}
