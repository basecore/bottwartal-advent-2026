from PIL import Image, ImageDraw, ImageFilter, ImageChops
import math, random

B = 1024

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
        c = (round(30 + (12 - 30) * t), round(44 + (20 - 44) * t), round(100 + (50 - 100) * t))
        for x in range(B):
            px[x, y] = c
    d = ImageDraw.Draw(im)
    rnd = random.Random(7)
    for _ in range(46):
        x, y, r = rnd.randint(30, B - 30), rnd.randint(30, B - 30), rnd.randint(4, 10)
        d.ellipse((x - r, y - r, x + r, y + r), fill=(235, 240, 255))
    glow = Image.new('RGB', (B, B), (0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse((330, 330, 700, 700), fill=(255, 200, 80))
    glow = glow.filter(ImageFilter.GaussianBlur(90))
    im = ImageChops.add(im, glow.point(lambda v: int(v * 0.55)))
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = 232, 232, 792, 792
    d.rounded_rectangle((x0 - 18, y0 - 18, x1 + 18, y1 + 18), 56, fill=(214, 164, 62))
    d.rounded_rectangle((x0, y0, x1, y1), 40, fill=(122, 28, 44))
    pad, gap = 28, 20
    cell = (x1 - x0 - 2 * pad - 2 * gap) / 3
    for r in range(3):
        for c in range(3):
            a = x0 + pad + c * (cell + gap)
            b = y0 + pad + r * (cell + gap)
            box = (a, b, a + cell, b + cell)
            if r == 1 and c == 1:
                d.rounded_rectangle(box, 14, fill=(255, 226, 140))
                star(d, a + cell / 2, b + cell / 2, cell * 0.36, cell * 0.15, (255, 255, 255))
                d.polygon([(a, b), (a + cell * 0.3, b + cell * 0.12), (a + cell * 0.3, b + cell * 0.88), (a, b + cell)], fill=(176, 120, 40))
            else:
                d.rounded_rectangle(box, 14, fill=(33, 110, 70) if (r + c) % 2 == 0 else (176, 44, 60))
                d.rounded_rectangle(box, 14, outline=(255, 226, 140), width=5)
                star(d, a + cell / 2, b + cell / 2, cell * 0.2, cell * 0.08, (255, 226, 140))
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
