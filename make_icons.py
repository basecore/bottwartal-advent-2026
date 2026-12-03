from PIL import Image, ImageDraw, ImageFilter, ImageChops
import math, random

B = 1024
TOP, MID, LOW = (18, 20, 44), (66, 65, 88), (110, 115, 157)
DOOR_A, DOOR_B = (87, 90, 124), (110, 115, 157)
FRAME, FRAME_IN = (162, 170, 224), (35, 37, 66)
SNOW, GOLD, GOLD_L = (228, 227, 237), (229, 190, 89), (255, 226, 140)

def lerp(a, b, t):
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b))

def star(d, cx, cy, ro, ri, fill):
    p = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        r = ro if i % 2 == 0 else ri
        p.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    d.polygon(p, fill=fill)

def draw_base():
    im = Image.new('RGB', (B, B))
    px = im.load()
    for y in range(B):
        t = y / (B - 1)
        c = lerp(TOP, MID, t / 0.6) if t < 0.6 else lerp(MID, LOW, (t - 0.6) / 0.4)
        for x in range(B):
            px[x, y] = c
    d = ImageDraw.Draw(im)
    rnd = random.Random(11)
    for _ in range(60):
        x, y, r = rnd.randint(20, B - 20), rnd.randint(20, B - 20), rnd.randint(3, 8)
        d.ellipse((x - r, y - r, x + r, y + r), fill=SNOW)
    glow = Image.new('RGB', (B, B), (0, 0, 0))
    ImageDraw.Draw(glow).ellipse((300, 300, 724, 724), fill=GOLD)
    glow = glow.filter(ImageFilter.GaussianBlur(100))
    im = ImageChops.add(im, glow.point(lambda v: int(v * 0.5)))
    d = ImageDraw.Draw(im)
    d.polygon([(0, 930), (260, 880), (560, 915), (820, 870), (B, 905), (B, B), (0, B)], fill=SNOW)
    x0, y0, x1, y1 = 232, 222, 792, 782
    d.rounded_rectangle((x0 - 20, y0 - 20, x1 + 20, y1 + 20), 56, fill=FRAME)
    d.rounded_rectangle((x0, y0, x1, y1), 40, fill=FRAME_IN)
    pad, gap = 28, 20
    cell = (x1 - x0 - 2 * pad - 2 * gap) / 3
    for r in range(3):
        for c in range(3):
            a = x0 + pad + c * (cell + gap)
            b = y0 + pad + r * (cell + gap)
            box = (a, b, a + cell, b + cell)
            if r == 1 and c == 1:
                d.rounded_rectangle(box, 14, fill=GOLD_L)
                star(d, a + cell / 2, b + cell / 2, cell * 0.36, cell * 0.15, (255, 255, 255))
                d.polygon([(a, b), (a + cell * 0.3, b + cell * 0.12), (a + cell * 0.3, b + cell * 0.88), (a, b + cell)], fill=(176, 130, 50))
            else:
                d.rounded_rectangle(box, 14, fill=DOOR_A if (r + c) % 2 == 0 else DOOR_B)
                d.rounded_rectangle(box, 14, outline=SNOW, width=5)
                star(d, a + cell / 2, b + cell / 2, cell * 0.2, cell * 0.08, GOLD)
    return im

def save(im, size, path):
    im.resize((size, size), Image.LANCZOS).save(path)

if __name__ == '__main__':
    base = draw_base()
    save(base, 192, 'app/icon-192.png')
    save(base, 512, 'app/icon-512.png')
    save(base, 180, 'app/apple-touch-icon.png')
    save(base, 512, 'app/icon-maskable-512.png')
    save(base, 64, 'app/favicon.png')
