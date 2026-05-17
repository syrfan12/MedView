from __future__ import annotations

import logging
import tempfile
import os

import numpy as np
import nrrd

logger = logging.getLogger(__name__)


def parse_nrrd(file_bytes: bytes) -> tuple[np.ndarray, dict]:
    # pynrrd hanya menerima path file, bukan file-like object
    with tempfile.NamedTemporaryFile(suffix=".nrrd", delete=False) as tmp:
        tmp.write(file_bytes)
        tmp_path = tmp.name

    try:
        data, header = nrrd.read(tmp_path)
    finally:
        os.unlink(tmp_path)

    logger.info("NRRD parsed: shape=%s dtype=%s", data.shape, data.dtype)
    if data.ndim < 3:
        raise ValueError(f"Expected at least 3D NRRD, got {data.ndim}D")
    # Kalau 4D (multi-component), ambil komponen pertama
    if data.ndim == 4:
        data = data[0]
    return data, header


def _extract_spacing(header: dict) -> tuple[float, float, float]:
    """Coba ambil spacing dari beberapa key NRRD yang umum."""
    # Prioritas 1: key 'spacings' (deprecated tapi masih umum)
    if "spacings" in header:
        s = header["spacings"]
        return (float(s[0]), float(s[1]), float(s[2]))

    # Prioritas 2: 'space directions' — matrix NxN, ambil norm tiap baris
    if "space directions" in header:
        dirs = np.array(header["space directions"], dtype=float)
        # Filter out None rows (beberapa file punya None untuk time axis)
        valid = [row for row in dirs if row is not None and not np.any(np.isnan(row))]
        if len(valid) >= 3:
            norms = [float(np.linalg.norm(row)) for row in valid[:3]]
            return (norms[0], norms[1], norms[2])

    # Fallback isotropic 1mm
    logger.warning("Could not find spacing in NRRD header, defaulting to 1.0")
    return (1.0, 1.0, 1.0)


def _extract_origin(header: dict) -> tuple[float, float, float]:
    """Ambil space origin dengan aman."""
    if "space origin" in header:
        o = header["space origin"]
        arr = np.array(o, dtype=float).flatten()
        if len(arr) >= 3:
            return (float(arr[0]), float(arr[1]), float(arr[2]))
    return (0.0, 0.0, 0.0)


def extract_metadata(data: np.ndarray, header: dict) -> dict:
    spacing = _extract_spacing(header)
    origin = _extract_origin(header)

    direction = (1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0)

    return {
        "dimensions": (int(data.shape[2]), int(data.shape[1]), int(data.shape[0])),
        "spacing": spacing,
        "origin": origin,
        "direction": direction,
        "scalar_type": str(data.dtype),
        "intensity_range": (float(np.min(data)), float(np.max(data))),
    }
