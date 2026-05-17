"use client";

import { ChangeEvent, useCallback, useEffect, useRef, useState, type MouseEvent, type WheelEvent as ReactWheelEvent } from "react";
import { getVolumeMeta, getVolumeVoxels } from "@/lib/api/client";
import { VolumeMeta } from "@/types/volume";

// ─── Typed array helper ────────────────────────────────────────────────────────

function toTypedArray(buf: ArrayBuffer, dtype: string) {
  if (dtype === "int8")    return new Int8Array(buf);
  if (dtype === "uint8")   return new Uint8Array(buf);
  if (dtype === "int16")   return new Int16Array(buf);
  if (dtype === "uint16")  return new Uint16Array(buf);
  if (dtype === "int32")   return new Int32Array(buf);
  if (dtype === "float64") return new Float64Array(buf);
  return new Float32Array(buf); // default: float32
}

// ─── Slice extractor ──────────────────────────────────────────────────────────
// numpy C-order: data[zi][yi][xi] → flat index = zi*(Y*X) + yi*X + xi
// meta.dimensions = [X, Y, Z]  (shape[2], shape[1], shape[0])

type Orientation = "axial" | "coronal" | "sagittal";

function extractSlice(
  voxels: ReturnType<typeof toTypedArray>,
  dims: [number, number, number],
  orientation: Orientation,
  index: number
): { pixels: Float32Array; width: number; height: number } {
  const [X, Y, Z] = dims;

  if (orientation === "axial") {
    // fix zi = index, iterate yi × xi → image W=X H=Y
    const zi = Math.max(0, Math.min(Z - 1, index));
    const pixels = new Float32Array(X * Y);
    for (let yi = 0; yi < Y; yi++) {
      for (let xi = 0; xi < X; xi++) {
        pixels[yi * X + xi] = voxels[zi * (Y * X) + yi * X + xi];
      }
    }
    return { pixels, width: X, height: Y };
  }

  if (orientation === "coronal") {
    // fix yi = index, iterate zi × xi → image W=X H=Z
    const yi = Math.max(0, Math.min(Y - 1, index));
    const pixels = new Float32Array(X * Z);
    for (let zi = 0; zi < Z; zi++) {
      for (let xi = 0; xi < X; xi++) {
        pixels[zi * X + xi] = voxels[zi * (Y * X) + yi * X + xi];
      }
    }
    return { pixels, width: X, height: Z };
  }

  // sagittal: fix xi = index, iterate zi × yi → image W=Y H=Z
  const xi = Math.max(0, Math.min(X - 1, index));
  const pixels = new Float32Array(Y * Z);
  for (let zi = 0; zi < Z; zi++) {
    for (let yii = 0; yii < Y; yii++) {
      pixels[zi * Y + yii] = voxels[zi * (Y * X) + yii * X + xi];
    }
  }
  return { pixels, width: Y, height: Z };
}

// ─── Draw slice to canvas ─────────────────────────────────────────────────────

function renderToCanvas(
  canvas: HTMLCanvasElement,
  pixels: Float32Array,
  width: number,
  height: number,
  iMin: number,
  iMax: number
) {
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const imgData = ctx.createImageData(width, height);
  const range = iMax - iMin || 1;

  for (let i = 0; i < pixels.length; i++) {
    const v = Math.round(((pixels[i] - iMin) / range) * 255);
    const c = Math.max(0, Math.min(255, v));
    imgData.data[i * 4 + 0] = c;
    imgData.data[i * 4 + 1] = c;
    imgData.data[i * 4 + 2] = c;
    imgData.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);
}

// ─── SliceCard ────────────────────────────────────────────────────────────────

function SliceCard({
  title,
  orientation,
  voxels,
  meta,
  max,
}: {
  title: string;
  orientation: Orientation;
  voxels: ReturnType<typeof toTypedArray>;
  meta: VolumeMeta;
  max: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [slice, setSlice] = useState(Math.floor(max / 2));

  // Pan / zoom state
  const panRef = useRef({ x: 0, y: 0 });
  const zoomRef = useRef(1);
  const draggingRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });

  const draw = useCallback(
    (s: number) => {
      if (!canvasRef.current || !containerRef.current) return;
      const { pixels, width, height } = extractSlice(
        voxels,
        meta.dimensions,
        orientation,
        s
      );
      renderToCanvas(
        canvasRef.current,
        pixels,
        width,
        height,
        meta.intensityRange[0],
        meta.intensityRange[1]
      );
    },
    [voxels, meta, orientation]
  );

  // Initial draw
  useEffect(() => {
    draw(slice);
  }, [draw, slice]);

  // Wheel = scroll slice
  const onWheel = useCallback(
    (e: ReactWheelEvent) => {
      e.preventDefault();
      setSlice((prev: number) => Math.max(0, Math.min(max - 1, prev + (e.deltaY > 0 ? 1 : -1))));
    },
    [max]
  );

  // Drag = pan
  const onMouseDown = (e: MouseEvent) => {
    draggingRef.current = true;
    lastPosRef.current = { x: e.clientX, y: e.clientY };
  };
  const onMouseMove = (e: MouseEvent) => {
    if (!draggingRef.current || !containerRef.current) return;
    const dx = e.clientX - lastPosRef.current.x;
    const dy = e.clientY - lastPosRef.current.y;
    panRef.current.x += dx;
    panRef.current.y += dy;
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    if (containerRef.current) {
      const inner = containerRef.current.querySelector<HTMLElement>(".vtk-inner");
      if (inner) {
        inner.style.transform = `translate(${panRef.current.x}px, ${panRef.current.y}px) scale(${zoomRef.current})`;
      }
    }
  };
  const onMouseUp = () => { draggingRef.current = false; };

  // Ctrl + wheel = zoom
  const onWheelZoom = useCallback((e: ReactWheelEvent) => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    zoomRef.current = Math.max(0.2, Math.min(10, zoomRef.current * (e.deltaY < 0 ? 1.1 : 0.9)));
    if (containerRef.current) {
      const inner = containerRef.current.querySelector<HTMLElement>(".vtk-inner");
      if (inner) {
        inner.style.transform = `translate(${panRef.current.x}px, ${panRef.current.y}px) scale(${zoomRef.current})`;
      }
    }
  }, []);

  return (
    <div className="rounded-lg border border-slate-700 p-3">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-medium">{title}</h3>
        <span className="text-xs text-slate-400">{slice} / {Math.max(0, max - 1)}</span>
      </div>

      <div
        ref={containerRef}
        className="relative mb-3 h-52 overflow-hidden rounded bg-black cursor-grab active:cursor-grabbing"
        onWheel={(e: ReactWheelEvent<HTMLDivElement>) => { e.ctrlKey ? onWheelZoom(e) : onWheel(e); }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
      >
        <div
          className="vtk-inner absolute inset-0 flex items-center justify-center"
          style={{ transformOrigin: "center center" }}
        >
          <canvas
            ref={canvasRef}
            className="max-h-full max-w-full object-contain"
            style={{ imageRendering: "pixelated" }}
          />
        </div>
      </div>

      <input
        type="range"
        min={0}
        max={Math.max(0, max - 1)}
        value={slice}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setSlice(Number(e.target.value))}
        className="w-full accent-sky-500"
      />
      <p className="mt-1 text-xs text-slate-500">
        Scroll = slice &middot; Drag = pan &middot; Ctrl+scroll = zoom
      </p>
    </div>
  );
}

// ─── MprViewer ────────────────────────────────────────────────────────────────

type Props = { volumeId: string };

export function MprViewer({ volumeId }: Props) {
  const [meta, setMeta] = useState<VolumeMeta | null>(null);
  const [voxels, setVoxels] = useState<ReturnType<typeof toTypedArray> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([getVolumeMeta(volumeId), getVolumeVoxels(volumeId)])
      .then(([metaRes, bufRes]) => {
        setMeta(metaRes);
        setVoxels(toTypedArray(bufRes, metaRes.scalarType));
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load volume"))
      .finally(() => setLoading(false));
  }, [volumeId]);

  if (error) return <p className="text-sm text-red-400">{error}</p>;

  if (loading || !meta || !voxels) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="animate-pulse text-sm text-slate-400">Loading volume data...</p>
      </div>
    );
  }

  const [X, Y, Z] = meta.dimensions;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-1 rounded-lg border border-slate-700 p-3 text-xs text-slate-300">
        <p><span className="text-slate-500">Dimensions: </span>{meta.dimensions.join(" × ")}</p>
        <p><span className="text-slate-500">Spacing: </span>{meta.spacing.map((s) => s.toFixed(2)).join(", ")} mm</p>
        <p><span className="text-slate-500">Scalar: </span>{meta.scalarType}</p>
        <p><span className="text-slate-500">Range: </span>[{meta.intensityRange[0].toFixed(0)}, {meta.intensityRange[1].toFixed(0)}]</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <SliceCard title="Axial (K)"    orientation="axial"    voxels={voxels} meta={meta} max={Z} />
        <SliceCard title="Coronal (J)"  orientation="coronal"  voxels={voxels} meta={meta} max={Y} />
        <SliceCard title="Sagittal (I)" orientation="sagittal" voxels={voxels} meta={meta} max={X} />
      </div>
    </div>
  );
}
