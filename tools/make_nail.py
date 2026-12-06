"""H1 (hand holding key) -> H1n-hand-nail: remove the metal key by colour so thumb/index pinch empty air."""
import numpy as np, cv2
from PIL import Image
im = Image.open("public/img/H1-hand-key.png").convert("RGBA")
a = np.asarray(im).copy().astype(np.int32)
H, W = a.shape[:2]
r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
metal = ((r - b) < 40) | (np.maximum(np.maximum(r, g), b) < 95)
region = np.zeros((H, W), bool)
region[:, :540] = True
region[272:, :] = False  # keep the thumb
m = (metal & region & (al > 0)).astype(np.uint8) * 255
m[:, :330] = 255
m = cv2.dilate(m, np.ones((5, 5), np.uint8))
m = cv2.GaussianBlur(m, (0, 0), 1.2)
a[..., 3] = (al * (1 - m / 255.0)).astype(np.int32)
Image.fromarray(a.astype(np.uint8)).save("public/img/H1n-hand-nail.png")
