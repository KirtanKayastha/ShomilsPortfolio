"""Create web-ready copies of the supplied photographs; never alter originals.

Optional maintenance command: python scripts/prepare-images.py (requires Pillow).
The generated WebP files are included, so this is not a deployment dependency.
"""
import io
import json
from pathlib import Path
from PIL import Image, ImageCms, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SOURCES = json.loads((ROOT / 'scripts/image-sources.json').read_text())
OUTPUT = ROOT / 'assets/portfolio'
OUTPUT.mkdir(parents=True, exist_ok=True)

total = 0
for name, filename in SOURCES.items():
    with Image.open(ROOT / 'LocalGallery' / filename) as original:
        image = ImageOps.exif_transpose(original)
        profile = original.info.get('icc_profile')
        if profile:
            image = ImageCms.profileToProfile(image, ImageCms.ImageCmsProfile(io.BytesIO(profile)), ImageCms.createProfile('sRGB'), outputMode='RGB')
        else:
            image = image.convert('RGB')

        full = image.copy()
        full.thumbnail((2400, 2400), Image.Resampling.LANCZOS)
        small = image.copy()
        small.thumbnail((720, 900), Image.Resampling.LANCZOS)
        for suffix, version, quality in [('', full, 88), ('-small', small, 84)]:
            path = OUTPUT / f'{name}{suffix}.webp'
            # Explicitly omit EXIF/GPS and other source metadata.
            version.save(path, 'WEBP', quality=quality, method=6, exif=b'')
            total += path.stat().st_size
        print(f'{name}: {full.width} x {full.height}; thumbnail {small.width} x {small.height}')

duplicate = ROOT / 'LocalGallery/d21184a1-3024-4f7f-8717-90466913d305 (1).jpg'
canonical = ROOT / 'LocalGallery/d21184a1-3024-4f7f-8717-90466913d305.jpg'
if duplicate.exists() and duplicate.read_bytes() == canonical.read_bytes():
    print('Duplicate red-veil source omitted from the portfolio; both originals are unchanged.')
print(f'Prepared {len(SOURCES)} unique photographs, {total / 1024 / 1024:.2f} MiB including thumbnails.')
