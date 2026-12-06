import sys, glob, os
import numpy as np
from PIL import Image, ImageFilter
src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
for f in sorted(glob.glob(os.path.join(src, '*.png'))):
    name = os.path.basename(f)
    im = Image.open(f).convert('RGB')
    import cv2
    arr = np.asarray(im).copy(); H, W = arr.shape[:2]
    y0, x0 = H - 200, W - 200
    win = arr[y0:, x0:]
    gray = cv2.cvtColor(win, cv2.COLOR_RGB2GRAY).astype(np.float32)
    med = cv2.medianBlur(gray.astype(np.uint8), 91).astype(np.float32)
    sat = win.max(2).astype(np.float32) - win.min(2)
    medsat = cv2.medianBlur(sat.astype(np.uint8), 91).astype(np.float32)
    m = ((gray - med > 14) & (medsat - sat > 6)) | ((gray - med > 40))
    m = m.astype(np.uint8) * 255
    if name[:2] in ('C1','C2','C3','C4','C5','C6','C7','C8','H3','H4','H5','L1','O5','B3') and m.sum() > 255 * 150:
        m = cv2.dilate(m, np.ones((9, 9), np.uint8))
        full = np.zeros((H, W), np.uint8); full[y0:, x0:] = m
        arr = cv2.inpaint(arr, full, 6, cv2.INPAINT_TELEA)
        print('sparkle removed', name)
    im = Image.fromarray(arr)
    a = np.asarray(im).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    if name.startswith('C3X'):
        # black-bg xray: keep as-is, use screen blend in code
        im.save(os.path.join(dst, name)); continue
    if name.startswith('B2') or name.startswith('ST2'):
        d = np.minimum(r, b) - g           # magenta key
        spill = d
    else:
        d = g - np.maximum(r, b)           # green key
    lo, hi = (125.0, 190.0) if name.startswith('B3') else (38.0, 95.0)  # B3 has green moss: key only the pure-green bg
    alpha = 1.0 - np.clip((d - lo) / (hi - lo), 0, 1)
    # despill
    if name.startswith('B2') or name.startswith('ST2'):
        lim = g
        m = np.minimum(r, b) > g
        r2 = np.where(m, np.minimum(r, g + 8), r); b2 = np.where(m, np.minimum(b, g + 8), b); g2 = g
    else:
        lim = np.maximum(r, b)
        g2 = np.where(g > lim, lim + 0.0, g); r2, b2 = r, b
    out = np.dstack([r2, g2, b2, alpha * 255]).clip(0, 255).astype(np.uint8)
    img = Image.fromarray(out, 'RGBA')
    # clean tiny specks / tighten edge slightly
    A = img.getchannel('A').filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    img.putalpha(A)
    bbox = A.point(lambda v: 255 if v > 12 else 0).getbbox()
    if bbox and not name.startswith('C3-'): img = img.crop(bbox)
    img.save(os.path.join(dst, name))
    print(name, img.size)
