import { ViewerClient } from "@/components/viewer/ViewerClient";

export default async function ViewerPage({ params }: { params: Promise<{ volumeId: string }> }) {
  const { volumeId } = await params;

  return (
    <main className="mx-auto max-w-7xl p-6">
      <h1 className="mb-4 text-xl font-semibold">Volume Viewer</h1>
      <ViewerClient volumeId={volumeId} />
    </main>
  );
}
