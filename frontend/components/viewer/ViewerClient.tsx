"use client";

import dynamic from "next/dynamic";

const MprViewer = dynamic(
  () => import("@/components/viewer/MprViewer").then((m) => m.MprViewer),
  {
    ssr: false,
    loading: () => <p className="text-sm text-slate-400">Loading viewer...</p>,
  }
);

export function ViewerClient({ volumeId }: { volumeId: string }) {
  return <MprViewer volumeId={volumeId} />;
}
