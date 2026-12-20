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


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pdf", type=Path)
    parser.add_argument("--coil-photo", type=Path, help="Original CoilKipper.jpg from the office gallery")
    args = parser.parse_args()
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory() as work:
        extract_images(args.pdf.resolve(), work, args.coil_photo)
