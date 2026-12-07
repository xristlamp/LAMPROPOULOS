# Φτιάχνει τις έτοιμες εικόνες και τους ήχους του Pygame (Μάθημα 12 και μετά) για το εργαστήριο του site.
#  - assets/pygame/*.png, *.wav : τα φορτώνει το pgsim.js, ώστε το pygame.image.load("santa.png") να δουλεύει στον browser
#  - files/glyfada/pygame-assets.zip : τα ίδια αρχεία, για να τρέξουν τα παιχνίδια στον υπολογιστή (δίπλα στο .py)
# Όλα είναι δικά μας: pixel art από πλέγματα χαρακτήρων και ήχοι από ημιτονοειδή (η μελωδία Jingle Bells είναι κοινό κτήμα).
# Χρήση:  py tools\make_pg_assets.py   (θέλει Pillow). Αν αλλάξουν ονόματα ή μεγέθη, διόρθωσε το ASSETS στο pgsim.js.
import os, math, random, struct, wave, zipfile, json
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "pygame")
ZIP = os.path.join(ROOT, "files", "glyfada", "pygame-assets.zip")
os.makedirs(OUT, exist_ok=True)

PAL = {
    ".": None,
    "R": (204, 32, 44), "r": (150, 20, 32), "L": (236, 72, 82),
    "W": (248, 248, 252), "w": (206, 214, 228),
    "S": (255, 210, 176), "N": (238, 140, 128),
    "K": (34, 30, 40), "k": (70, 64, 80),
    "G": (255, 204, 40), "g": (214, 150, 20),
    "B": (40, 110, 220), "b": (24, 70, 160), "C": (110, 170, 255),
    "E": (40, 160, 80), "e": (24, 110, 56), "F": (90, 200, 120),
    "T": (120, 74, 36), "t": (84, 50, 24),
    "Y": (255, 236, 90), "O": (255, 150, 30),
    "P": (255, 105, 160), "p": (200, 50, 110),
    "A": (60, 56, 66), "a": (100, 96, 110), "s": (150, 146, 160),
}


def grid(rows, scale, pal=None, name=None):
    pal = dict(PAL, **(pal or {}))
    h, w = len(rows), max(len(r) for r in rows)
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = im.load()
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            c = pal.get(ch)
            if c:
                px[x, y] = c + (255,)
    im = im.resize((w * scale, h * scale), Image.NEAREST)
    if name:
        im.save(os.path.join(OUT, name))
    return im


SANTA_TOP = [
    "........WW......",
    ".......RRRW.....",
    "......RRRRR.....",
    ".....RRRRRRR....",
    "....WWWWWWWWW...",
    "....SSSSSSKSS...",
    "....SSSSSSSSNS..",
    "...wWWSSSSWWWw..",
    "...WWWWWWWWWWW..",
    "..RRWWWWWWWWWRR.",
    ".RRRRRWWWWWRRRRR",
    ".SRRRRRRWRRRRRRS",
    "..KKKKKGGKKKKKK.",
    "..RRRRRRRRRRRRR.",
]
SANTA_LEGS = [
    ["..RRRRR...RRRRR.", "..KKKK.....KKKK.", ".KKKKK....KKKKK."],
    ["...RRRRR.RRRRR..", "....KKKK.KKKK...", "...KKKKK.KKKKK.."],
]
grid(SANTA_TOP + SANTA_LEGS[0], 4, name="santa.png")
grid(SANTA_TOP + SANTA_LEGS[0], 4, name="santa_1.png")
grid(SANTA_TOP + SANTA_LEGS[1], 4, name="santa_2.png")

GIFT = [
    "................",
    "....GG....GG....",
    "...G..G..G..G...",
    "...G...GG...G...",
    "....GGGGGGGG....",
    ".LLLLLLGGLLLLLL.",
    ".LLLLLLGGLLLLLL.",
    ".rrrrrrGGrrrrrr.",
    "..RRRRRGGRRRRR..",
    "..RRRRRGGRRRRR..",
    "..GGGGGGGGGGGG..",
    "..RRRRRGGRRRRR..",
    "..RRRRRGGRRRRR..",
    "..RRRRRGGRRRRR..",
    "..rrrrrGGrrrrr..",
    "................",
]
grid(GIFT, 2, name="gift.png")
grid(GIFT, 2, {"L": PAL["C"], "R": PAL["B"], "r": PAL["b"], "G": (250, 250, 255), "g": (200, 200, 210)}, "gift_blue.png")
grid(GIFT, 2, {"L": PAL["F"], "R": PAL["E"], "r": PAL["e"], "G": (230, 40, 50)}, "gift_green.png")

COAL = [
    "................",
    "................",
    "......kkkk......",
    "....kkAAAAkk....",
    "...kAAsAAAAAk...",
    "..kAAsaAAAAAAk..",
    "..kAAaAAAAaAAk..",
    ".kAAAAAAAAsaAAk.",
    ".kAAAAAAAAaAAAk.",
    ".kAAaAAAAAAAAAk.",
    "..kAsaAAAAAAAk..",
    "..kAAAAAAAAAk...",
    "...kkAAAAAkk....",
    ".....kkkkk......",
    "................",
    "................",
]
grid(COAL, 2, {"k": (20, 18, 24)}, "coal.png")

STAR = [
    ".......Y........",
    ".......Y........",
    "......YYY.......",
    "......YYY.......",
    "YYYYYYYGYYYYYYY.",
    ".YYYYYGGGYYYYY..",
    "...YYYGGGYYY....",
    "....YYYGYYY.....",
    "....YYYYYYY.....",
    "...YYYYYYYYY....",
    "...YYYY.YYYY....",
    "..YYY.....YYY...",
    "..YY.......YY...",
    ".Y...........Y..",
    "................",
    "................",
]
grid(STAR, 2, {"Y": (255, 220, 50), "G": (255, 248, 170)}, "star.png")

HEART = [
    "..PP..PP....",
    ".PWPPPPPP...",
    "PWPPPPPPPP..",
    "PPPPPPPPPP..",
    "PPPPPPPPPP..",
    ".PPPPPPPP...",
    "..PPPPPP....",
    "...PPPP.....",
    "....PP......",
    "............",
    "............",
    "............",
]
grid(HEART, 2, {"P": (235, 40, 70), "W": (255, 190, 200)}, "heart.png")

SNOW = [
    "...W....",
    ".W.W.W..",
    "..WWW...",
    "WWWWWWW.",
    "..WWW...",
    ".W.W.W..",
    "...W....",
    "........",
]
grid(SNOW, 2, name="snowflake.png")

TREE = [
    "........Y.......",
    ".......YYY......",
    "........E.......",
    ".......EEE......",
    "......EEFEE.....",
    ".....EEEEEEE....",
    "......EERFE.....",
    ".....EEEEEEE....",
    "....EEFEEEGEE...",
    "...EEEEEEEEEEE..",
    ".....EEEEEEE....",
    "....EEBEEEEEE...",
    "...EEEEEEEREEE..",
    "..EEFEEEEEEEEEE.",
    ".EEEEEEGEEEEEEEE",
    "....EEEEEEEE....",
    "...EEEEEEFEEE...",
    "..EEREEEEEEEBEE.",
    ".EEEEEEEEEEEEEEE",
    "EEEEEGEEEEREEEEE",
    "eeeeeeeeeeeeeeee",
    "......TTTT......",
    "......TTTT......",
    "......tttt......",
]
grid(TREE, 4, name="tree.png")

# --- φόντο 640 x 480: νύχτα, φεγγάρι, αστέρια, χιονισμένοι λόφοι, σπιτάκια ---
random.seed(12)
bg = Image.new("RGB", (640, 480))
d = ImageDraw.Draw(bg)
for y in range(480):
    t = y / 480
    d.line([(0, y), (640, y)], fill=(int(14 + 30 * t), int(18 + 34 * t), int(58 + 60 * t)))
for _ in range(90):
    x, y = random.randint(0, 639), random.randint(0, 330)
    v = random.randint(150, 255)
    d.point((x, y), fill=(v, v, min(255, v + 20)))
    if random.random() < 0.15:
        d.point([(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)], fill=(v // 2, v // 2, v // 2 + 30))
glow = Image.new("RGBA", (640, 480), (0, 0, 0, 0))
ImageDraw.Draw(glow).ellipse((500, 40, 590, 130), fill=(255, 250, 220, 90))
glow = glow.filter(ImageFilter.GaussianBlur(14))
bg.paste(glow, (0, 0), glow)
moon = Image.new("RGBA", (640, 480), (0, 0, 0, 0))
md = ImageDraw.Draw(moon)
md.ellipse((520, 60, 570, 110), fill=(250, 246, 220, 255))
md.ellipse((536, 54, 584, 102), fill=(0, 0, 0, 0))
bg.paste(moon, (0, 0), moon)
d = ImageDraw.Draw(bg)
d.polygon([(0, 410), (120, 382), (250, 400), (380, 376), (520, 398), (640, 384), (640, 480), (0, 480)], fill=(196, 208, 232))
for hx, hw, hh, roof in ((60, 70, 46, (120, 40, 50)), (180, 54, 38, (60, 70, 120)), (430, 80, 52, (110, 60, 40))):
    base = 404
    d.rectangle((hx, base - hh, hx + hw, base), fill=(60, 50, 64))
    d.polygon([(hx - 8, base - hh), (hx + hw // 2, base - hh - 30), (hx + hw + 8, base - hh)], fill=roof)
    d.polygon([(hx - 8, base - hh), (hx + hw // 2, base - hh - 30), (hx + hw + 8, base - hh), (hx + hw + 2, base - hh - 4),
               (hx + hw // 2, base - hh - 24), (hx - 2, base - hh - 4)], fill=(240, 244, 252))
    for wx in (hx + 10, hx + hw - 26):
        d.rectangle((wx, base - hh + 12, wx + 14, base - hh + 26), fill=(255, 214, 110))
d.polygon([(0, 424), (160, 412), (320, 428), (470, 410), (640, 422), (640, 480), (0, 480)], fill=(236, 242, 252))
for _ in range(60):
    x, y = random.randint(0, 639), random.randint(430, 479)
    d.point((x, y), fill=(200, 212, 236))
bg.save(os.path.join(OUT, "background.png"))


# ======================= ήχοι =======================
RATE = 22050


def save_wav(name, samples):
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(b"".join(struct.pack("<h", max(-32767, min(32767, int(s * 32767)))) for s in samples))


def tone(freq, dur, vol=0.5, kind="sine", decay=0.0, attack=0.005):
    n = int(RATE * dur)
    out = []
    for i in range(n):
        t = i / RATE
        ph = (t * freq) % 1.0
        if kind == "square":
            v = 1.0 if ph < 0.5 else -1.0
        elif kind == "tri":
            v = 4 * abs(ph - 0.5) - 1
        elif kind == "bell":
            v = (math.sin(2 * math.pi * freq * t) + 0.5 * math.sin(2 * math.pi * freq * 2.76 * t)
                 + 0.25 * math.sin(2 * math.pi * freq * 5.4 * t)) / 1.75
        else:
            v = math.sin(2 * math.pi * freq * t)
        env = min(1.0, t / attack) if attack else 1.0
        if decay:
            env *= math.exp(-t * decay)
        rel = min(1.0, (n - i) / (RATE * 0.01))
        out.append(v * vol * env * rel)
    return out


def mix(*parts):
    n = max(len(p) for p in parts)
    return [sum(p[i] for p in parts if i < len(p)) for i in range(n)]


save_wav("pickup.wav", tone(1318.5, 0.07, 0.35, "square") + tone(1975.5, 0.12, 0.35, "square", decay=12))
random.seed(3)
hit = [(random.random() * 2 - 1) * 0.6 * math.exp(-i / RATE * 9) for i in range(int(RATE * 0.35))]
save_wav("hit.wav", mix(hit, tone(110, 0.35, 0.5, "tri", decay=8)))
save_wav("bell.wav", mix(tone(1046.5, 1.2, 0.6, "bell", decay=3.5), tone(1568, 1.2, 0.25, "bell", decay=4.5)))
save_wav("gameover.wav", tone(523.3, 0.18, 0.4, "tri") + tone(392, 0.18, 0.4, "tri") + tone(329.6, 0.18, 0.4, "tri")
         + tone(261.6, 0.5, 0.45, "tri", decay=3))

# Jingle Bells (ρεφρέν, κοινό κτήμα), καμπανάκι + μπάσο, 120 BPM
E5, D5, C5, G5, F5, G4, C4, F4 = 659.3, 587.3, 523.3, 784.0, 698.5, 392.0, 261.6, 349.2
Q = 0.25
mel = [(E5, Q), (E5, Q), (E5, 2 * Q), (E5, Q), (E5, Q), (E5, 2 * Q), (E5, Q), (G5, Q), (C5, 1.5 * Q), (D5, 0.5 * Q), (E5, 4 * Q),
       (F5, Q), (F5, Q), (F5, 1.5 * Q), (F5, 0.5 * Q), (F5, Q), (E5, Q), (E5, Q), (E5, 0.5 * Q), (E5, 0.5 * Q),
       (E5, Q), (D5, Q), (D5, Q), (E5, Q), (D5, 2 * Q), (G5, 2 * Q)]
lead = []
for f, dur in mel:
    lead += tone(f, dur, 0.32, "bell", decay=5)
bass = []
for f in [C4, G4, C4, G4, C4, G4, C4, G4, F4, C4 * 1.5, C4, G4, G4, D5 / 2, G4, D5 / 2]:
    bass += tone(f / 2, 2 * Q, 0.22, "tri", decay=2.5)
save_wav("jingle.wav", mix(lead, bass))

# ======================= ζιπ για το σπίτι =======================
files = sorted(f for f in os.listdir(OUT) if f.endswith((".png", ".wav")))
with zipfile.ZipFile(ZIP, "w", zipfile.ZIP_DEFLATED) as z:
    for f in files:
        z.write(os.path.join(OUT, f), f)
    z.writestr("ΔΙΑΒΑΣΕ_ΜΕ.txt",
               "Εικόνες και ήχοι για τα παιχνίδια Pygame του εργαστηρίου (ΣΑΕΚ Γλυφάδας).\r\n"
               "Βάλε αυτά τα αρχεία στον ΙΔΙΟ φάκελο με το .py σου, και τρέξε το από αυτόν τον φάκελο:\r\n"
               "    cd φάκελος\r\n    python paixnidi.py\r\n"
               "Τότε το pygame.image.load(\"santa.png\") βρίσκει το αρχείο.\r\n")
info = {}
for f in files:
    p = os.path.join(OUT, f)
    if f.endswith(".png"):
        info[f] = list(Image.open(p).size)
    else:
        with wave.open(p) as w:
            info[f] = round(w.getnframes() / w.getframerate(), 3)
print(json.dumps(info, ensure_ascii=False))
print("zip:", os.path.getsize(ZIP), "bytes")
