from dataclasses import dataclass
from typing import Dict

import numpy as np


@dataclass
class StoredVolume:
    volume_id: str
    filename: str
    data: np.ndarray
    dimensions: tuple[int, int, int]
    spacing: tuple[float, float, float]
    origin: tuple[float, float, float]
    direction: tuple[float, float, float, float, float, float, float, float, float]
    scalar_type: str
    intensity_range: tuple[float, float]


VOLUME_STORE: Dict[str, StoredVolume] = {}
