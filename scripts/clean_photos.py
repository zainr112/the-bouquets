"""
Cut products out of their photos and place them on a soft, matching studio backdrop.

Usage (from the project folder):
    .photo-tools/bin/python scripts/clean_photos.py               # photos/originals -> photos/clean
    .photo-tools/bin/python scripts/clean_photos.py IN_DIR OUT_DIR

Every output is a 1600x2000 (4:5) JPEG, the shape the store uses for product photos.
"""
import sys
from pathlib import Path

from PIL import Image, ImageFilter
from rembg import new_session, remove

try:  # iPhone photos
    from pillow_heif import register_heif_opener
    register_heif_opener()
except ImportError:
    pass

W, H = 1600, 2000
BACKDROPS = {  # top colour, bottom colour
    "cream": ((251, 248, 242), (239, 230, 213)),
    "blush": ((250, 238, 235), (238, 212, 208)),
    "sage": ((240, 244, 237), (214, 224, 209)),
}
EXTS = {".jpg", ".jpeg", ".png", ".webp", ".heic"}


def backdrop(name: str) -> Image.Image:
    top, bottom = BACKDROPS[name]
    bg = Image.new("RGB", (W, H))
    px = bg.load()
    for y in range(H):
        t = y / (H - 1)
        c = tuple(round(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
        for x in range(W):
            px[x, y] = c
    return bg


def process(src: Path, dst: Path, session, bg_cache: dict, colour: str):
    img = Image.open(src).convert("RGB")
    cut = remove(img, session=session, post_process_mask=True)  # RGBA
    box = cut.getbbox()
    if not box:
        print(f"  ! nothing found in {src.name}, skipped")
        return
    cut = cut.crop(box)

    # fit inside 78% of the frame, keep aspect ratio
    scale = min(W * 0.78 / cut.width, H * 0.80 / cut.height)
    cut = cut.resize((max(1, int(cut.width * scale)), max(1, int(cut.height * scale))), Image.LANCZOS)
    x = (W - cut.width) // 2
    y = int(H * 0.53 - cut.height / 2)

    canvas = bg_cache.setdefault(colour, backdrop(colour)).copy()

    # soft contact shadow under the product
    shadow = Image.new("L", (W, H), 0)
    alpha = cut.split()[-1]
    sh = Image.new("L", cut.size, 0)
    sh.paste(alpha.point(lambda a: int(a * 0.28)))
    shadow.paste(sh, (x + 18, y + 30))
    shadow = shadow.filter(ImageFilter.GaussianBlur(38))
    canvas.paste((92, 72, 52), (0, 0), shadow)

    canvas.paste(cut, (x, y), cut)
    dst.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(dst, "JPEG", quality=88, optimize=True, progressive=True)
    print(f"  ✓ {src.name} -> {dst.name}")


def main():
    src_dir = Path(sys.argv[1] if len(sys.argv) > 1 else "photos/originals")
    out_dir = Path(sys.argv[2] if len(sys.argv) > 2 else "photos/clean")
    files = sorted(p for p in src_dir.rglob("*") if p.suffix.lower() in EXTS)
    if not files:
        print(f"No photos found in {src_dir}")
        return
    session = new_session("isnet-general-use")  # good at detailed edges like petals & ribbon
    colours = list(BACKDROPS)
    cache: dict = {}
    print(f"Cleaning {len(files)} photos…")
    for i, f in enumerate(files):
        process(f, out_dir / (f.stem + ".jpg"), session, cache, colours[i % len(colours)])
    print(f"Done. Clean photos are in {out_dir}/")


if __name__ == "__main__":
    main()
