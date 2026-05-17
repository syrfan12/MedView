import { VolumeMeta } from "@/types/volume";
import vtkDataArray from "vtk.js/Sources/Common/Core/DataArray";
import vtkImageData from "vtk.js/Sources/Common/DataModel/ImageData";

export function createTypedArray(meta: VolumeMeta, buffer: ArrayBuffer): Int16Array | Uint16Array | Float32Array {
  if (meta.scalarType === "int16") return new Int16Array(buffer);
  if (meta.scalarType === "uint16") return new Uint16Array(buffer);
  return new Float32Array(buffer);
}

export function buildVtkImageData(meta: VolumeMeta, buffer: ArrayBuffer) {
  const values = createTypedArray(meta, buffer);

  const imageData = vtkImageData.newInstance();
  imageData.setDimensions([meta.dimensions[0], meta.dimensions[1], meta.dimensions[2]]);
  imageData.setSpacing([meta.spacing[0], meta.spacing[1], meta.spacing[2]]);
  imageData.setOrigin([meta.origin[0], meta.origin[1], meta.origin[2]]);

  const scalars = vtkDataArray.newInstance({
    name: "Scalars",
    numberOfComponents: 1,
    values,
  });
  imageData.getPointData().setScalars(scalars);

  return imageData;
}
