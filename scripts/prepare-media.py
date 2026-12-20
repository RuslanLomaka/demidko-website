"""Reproduce the web images from the supplied 2016 print PDF."""

import argparse
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

from PIL import Image, ImageOps


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public" / "assets" / "images"
PAGE_HEIGHT = 2400
REFERENCE_HEIGHT = 1650


def extract_images(pdf, scratch, coil_photo):
    def page(number):
        prefix = Path(scratch) / f"page-{number}"
        subprocess.run(
            ["pdftoppm", "-f", str(number), "-l", str(number), "-singlefile",
             "-scale-to", str(PAGE_HEIGHT), "-png", str(pdf), str(prefix)],
            check=True,
        )
        return Image.open(prefix.with_suffix(".png")).convert("RGB")

    def crop(source, box):
        scale = source.height / REFERENCE_HEIGHT
        return source.crop(tuple(round(value * scale) for value in box))

    def save(source, name, widths, quality=86):
        for width in widths:
            height = round(width * source.height / source.width)
            image = source.resize((width, height), Image.Resampling.LANCZOS)
            image.save(OUTPUT / f"{name}-{width}.webp", quality=quality, method=6)

    cover = page(1)
    save(crop(cover, (0, 141, 1176, 1012)), "anlage", (720, 1440), 89)
    save(crop(page(2), (0, 550, 1159, 1540)), "werkhalle", (640, 1050))

    simulation = page(6)
    save(crop(simulation, (101, 1255, 572, 1559)), "fem", (640, 900), 88)
    save(crop(simulation, (601, 345, 1084, 626)), "induktion", (640, 900), 90)

    engineering = page(7)
    save(crop(engineering, (106, 362, 564, 966)), "steuerung", (480, 640))

    if coil_photo:
        with Image.open(coil_photo) as photo:
            save(ImageOps.exif_transpose(photo).convert("RGB"), "coilkipper", (640, 1100))

    # Match the inner TrimBox edges. The duplicated material outside the
    # TrimBox is print bleed and would widen the orange piece along the seam.
    left = crop(page(8), (705, 344, 1160.65, 1309))
    right = crop(page(9), (16.35, 344, 472, 1309))
    mark = Image.new("RGB", (left.width + right.width, left.height), "white")
    mark.paste(left, (0, 0))
    mark.paste(right, (left.width, 0))
    save(mark, "bildmarke", (560, 960), 91)

    # The PDF also includes a small flat variant, suitable for the favicon.
    icon = crop(cover, (185, 1542, 222, 1581)).convert("RGBA")
    for y in range(icon.height):
        for x in range(icon.width):
            red, green, blue, _ = icon.getpixel((x, y))
            if min(red, green, blue) > 227 and max(red, green, blue) - min(red, green, blue) < 27:
                icon.putpixel((x, y), (0, 0, 0, 0))
    icon = ImageOps.pad(icon, (64, 64), color=(0, 0, 0, 0))
    icon.save(OUTPUT / "signet.png", optimize=True)
    icon.resize((32, 32), Image.Resampling.LANCZOS).save(OUTPUT / "favicon.png", optimize=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pdf", type=Path)
    parser.add_argument("--coil-photo", type=Path, help="Original CoilKipper.jpg from the office gallery")
    args = parser.parse_args()
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory() as work:
        extract_images(args.pdf.resolve(), work, args.coil_photo)
