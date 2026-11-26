"""Generates soft abstract placeholder paintings until the real artwork is added.
Run: python3 scripts/make_placeholders.py
"""
import random, math
from PIL import Image, ImageDraw, ImageFilter

SPECS = [  # (filename, width, height, palette)
    ("01-dawn.jpg", 1200, 1500, ["#f4d9c6", "#e8a87c", "#c38d9e", "#41b3a3"]),
    ("02-river.jpg", 1600, 1100, ["#1d3557", "#457b9d", "#a8dadc", "#f1faee"]),
    ("03-marigold.jpg", 1200, 1200, ["#ffb703", "#fb8500", "#8d0801", "#fefae0"]),
    ("04-monsoon.jpg", 1100, 1600, ["#283618", "#606c38", "#dda15e", "#fefae0"]),
    ("05-dusk.jpg", 1600, 1000, ["#2b2d42", "#8d99ae", "#ef233c", "#edf2f4"]),
    ("06-bloom.jpg", 1200, 1500, ["#ffcad4", "#f4acb7", "#9d8189", "#fff1e6"]),
    ("07-indigo.jpg", 1300, 1300, ["#03045e", "#0077b6", "#00b4d8", "#caf0f8"]),
    ("08-earth.jpg", 1600, 1150, ["#582f0e", "#7f4f24", "#b08968", "#ede0d4"]),
    ("09-silence.jpg", 1100, 1500, ["#e9ecef", "#adb5bd", "#495057", "#212529"]),
    ("10-festival.jpg", 1500, 1100, ["#f72585", "#7209b7", "#4cc9f0", "#fdf0d5"]),
]

def hex2rgb(h):
    h = h.lstrip("#"); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

for i, (name, w, h, pal) in enumerate(SPECS):
    random.seed(i * 7 + 3)
    cols = [hex2rgb(c) for c in pal]
    img = Image.new("RGB", (w, h), cols[-1])
    d = ImageDraw.Draw(img, "RGBA")
    for _ in range(70):
        c = random.choice(cols[:-1]); a = random.randint(40, 140)
        x, y = random.randint(-200, w), random.randint(-200, h)
        r = random.randint(60, 420)
        if random.random() < 0.6:
            d.ellipse([x, y, x + r * 1.4, y + r], fill=c + (a,))
        else:
            pts = [(x + r * math.cos(t) * random.uniform(.5, 1.3), y + r * math.sin(t) * random.uniform(.5, 1.3))
                   for t in [k * math.pi / 3 for k in range(6)]]
            d.polygon(pts, fill=c + (a,))
    img = img.filter(ImageFilter.GaussianBlur(14))
    d = ImageDraw.Draw(img, "RGBA")
    for _ in range(35):  # brush strokes on top
        c = random.choice(cols); x, y = random.randint(0, w), random.randint(0, h)
        d.line([(x, y), (x + random.randint(-300, 300), y + random.randint(-120, 120))],
               fill=c + (random.randint(90, 200),), width=random.randint(4, 22))
    img = img.filter(ImageFilter.GaussianBlur(1.2))
    img.save(f"public/artworks/{name}", quality=88)
    print("made", name)
