import { create } from "zustand";

type ViewerState = {
  axial: number;
  coronal: number;
  sagittal: number;
  setAxial: (v: number) => void;
  setCoronal: (v: number) => void;
  setSagittal: (v: number) => void;
};

export const useViewerStore = create<ViewerState>((set) => ({
  axial: 0,
  coronal: 0,
  sagittal: 0,
  setAxial: (v) => set({ axial: v }),
  setCoronal: (v) => set({ coronal: v }),
  setSagittal: (v) => set({ sagittal: v }),
}));
