export type VolumeMeta = {
  volumeId: string;
  dimensions: [number, number, number];
  spacing: [number, number, number];
  origin: [number, number, number];
  direction: [number, number, number, number, number, number, number, number, number];
  scalarType: string;  // int8 | uint8 | int16 | uint16 | int32 | float32 | float64 etc.
  intensityRange: [number, number];
};

export type UploadResponse = {
  volumeId: string;
  filename: string;
  status: "ready" | "processing" | "failed";
};
