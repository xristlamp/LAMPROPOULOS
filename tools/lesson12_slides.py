# Φτιάχνει τις διαφάνειες του Μαθήματος 12 (Pygame ΙΙ: εικόνες, sprites, ήχοι · «Μάζεψε τα δώρα»), σταδιακή έκδοση.
# Οι ασκήσεις τρέχουν στο site με την προσομοίωση Pygame (pgsim.js + pgsim.py) και τις εικόνες/ήχους του assets/pygame
# (tools/make_pg_assets.py). Οι εικόνες των διαφανειών είναι στιγμιότυπα από την προσομοίωση, στο tools/lesson12_img.
# Χρήση:  py tools\lesson12_slides.py   → Desktop\ΣΑΕΚ_GLYFADA\Μάθημα12_Pygame_II.pptx
# Μετά: tools\convert.ps1 για PDF. Αν αλλάξει η σειρά των διαφανειών, διόρθωσε το REFS στο pylab.js.
import slides_kit as K
from slides_kit import *

K.TOK = re.compile(r'''(#.*$)|([rfb]?(?:"""|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'))|([^\W\d]\w*)|(\s+)|(.)''')
K.KW |= {"class", "is", "raise"}
K.BI |= {"super", "isinstance"}
HERE = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(HERE, "lesson12_img")
ASSET = os.path.join(os.path.dirname(HERE), "assets", "pygame")


def pic(s, name, x, y, w, tag=None, folder=None):
    """στιγμιότυπο από την προσομοίωση, με λεπτό περίγραμμα. Επιστρέφει το κάτω όριο."""
    if tag:
        label(s, x, y, w, tag)
        y += 283464
    p = s.shapes.add_picture(os.path.join(folder or IMG, name + ".png"), x, y, width=w)
    p.line.color.rgb = rgb(LINE)
    p.line.width = 9525
    return y + p.height


start("python-05-arxeia.pptx")       # παίρνει την 1η διαφάνεια και το θέμα από το Μάθημα 5
K.STEPS = 12
title_slide("ΜΑΘΗΜΑ 12 ΑΠΟ 15 · ΥΠΟΕΝΟΤΗΤΑ 2.3.Γ.6",
            "Pygame ΙΙ: εικόνες, sprites, ήχοι",
            "Και ένα χριστουγεννιάτικο παιχνίδι: «Μάζεψε τα δώρα»",
            "Θεωρία σε 12 μικρά βήματα + 16 ασκήσεις στο εργαστήριο          Διάρκεια: 4 ώρες (3η–6η)          22 διαφάνειες",
            "Προγραμματισμός Εφαρμογών Διαδικτύου & Παιχνιδιών (Python, Pygame) · Γ΄ εξάμηνο · Δευτέρα 21/12/2026")

# 2 · στόχοι
s = new(2, "ΣΤΟΧΟΙ", "Τι θα ξέρεις στο τέλος")
goals = [
    "Να φορτώνεις **εικόνες** με image.load, να τις κολλάς με **blit** και να τις τοποθετείς με **get_rect**.",
    "Να τις **γυρίζεις, μεγαλώνεις, περιστρέφεις** με pygame.transform, και να φτιάχνεις **κινούμενο σχέδιο**.",
    "Να γράφεις αντικείμενα του παιχνιδιού ως **Sprite** και να τα κρατάς σε **Group**: update, draw, kill.",
    "Να βρίσκεις **συγκρούσεις** με spritecollide και να στέλνεις συμβάντα με **χρονόμετρο** (set_timer).",
    "Να βάζεις **ήχους** και **μουσική** με pygame.mixer, και να τα δένεις όλα στο **«Μάζεψε τα δώρα»**.",
]
y = 1481328
for i, g in enumerate(goals, 1):
    shape(s, L, y, 457200, 237744, PAPER, LINE)
    tf = box(s, L, y, 457200, 237744, MSO_ANCHOR.MIDDLE)
    tf.paragraphs[0].alignment = PP_ALIGN.CENTER
    run(tf.paragraphs[0], str(i), 8.5, BLUE, MONO)
    tf = box(s, 1152144, y - 18288, 10341864, 274320, MSO_ANCHOR.MIDDLE)
    rich(tf.paragraphs[0], g, 13, INK, SANS)
    y += 384048
y += 182880
card(s, L, y, 5303520, "Πώς δουλεύουμε",
     "**12 μικρά βήματα**, όπως στο Μάθημα 11. Κάθε βήμα έχει πάνω δεξιά την ετικέτα **ΣΤΟ ΕΡΓΑΣΤΗΡΙΟ**.\n"
     "Οι εικόνες και οι ήχοι είναι **έτοιμοι στο site**: τους φορτώνεις με το όνομά τους.", h=1600200)
card(s, COL_R - 91440, y, COL_RW + 91440, "Από το εύκολο στο δύσκολο",
     "Ασκήσεις **1–7**: εικόνες και transform, μία ιδέα τη φορά.\n"
     "Ασκήσεις **8–14**: sprites, ομάδες, συγκρούσεις, ήχοι.\n"
     "**15** ο στόχος: **«Μάζεψε τα δώρα»**. Η **16** είναι για το σπίτι: μια κάρτα που χιονίζει.", tone="gold", h=1600200)
footer(s, "ΑΠΟ ΤΟ ΜΑΘΗΜΑ 11", "Ο βρόχος μένει ίδιος: **συμβάντα → ενημέρωση → σχεδίαση → flip → tick**. Αλλάζει μόνο **τι** σχεδιάζουμε.")

# 3 · ζέσταμα
s = new(3, "ΖΕΣΤΑΜΑ", "Λίγοι υπολογισμοί πριν το παιχνίδι")
y = prompt(s, L, TOP, W, "Οι εικόνες έχουν μέγεθος, και τα παιχνίδια μετρούν χρόνο σε χιλιοστά του δευτερολέπτου. "
           "Πέντε γρήγορες ερωτήσεις, 5 λεπτά. Πρώτα σκέψου, μετά δες τη λύση.")
label(s, L, y + 182880, 3000000, "ΛΥΣΗ", GOLD)
table(s, L, y + 457200, [6400800, 1463040, 2834640], [
    ["Ερώτηση", "Απάντηση", "Γιατί"],
    ["Ο Άγιος είναι 64 × 68. Για κέντρο (320, 240), πού πάει η πάνω αριστερή γωνία;", "(288, 206)", "320 − 32 και 240 − 34"],
    ["Το χρώμα (255, 255, 255, 0): τι είναι το 4ο νούμερο;", "διαφάνεια", "alpha: 0 = αόρατο, 255 = γεμάτο"],
    ["Ένα δώρο κάθε 800 ms. Πόσα δώρα σε 1 λεπτό;", "75", "60 000 / 800"],
    ["Πέφτει 4 px ανά καρέ από y = −32. Σε πόσα καρέ φτάνει στο y = 392;", "106", "(392 + 32) / 4 · σχεδόν 1,8 δευτ."],
    ["Τι κάνει το super().__init__() (Μάθημα 10);", "τον γονέα", "τρέχει τον __init__ της γονικής κλάσης"],
], mono=(1,), row_h=374904)
footer(s, "ΣΥΝΔΕΣΗ", "Και τα πέντε θα τα χρειαστούμε σήμερα: **get_rect**, **convert_alpha**, **set_timer**, **κίνηση**, **κληρονομικότητα από Sprite**.")

# 4 · το σχέδιο
s = new(4, "ΤΟ ΣΧΕΔΙΟ", "Εικόνες και ήχοι: στο site και στο σπίτι")
pic(s, "04_gallery", COL_L, TOP, COL_W, tag="1 · ΣΤΟ SITE: ΕΡΓΑΣΤΗΡΙΟ → ΜΑΘΗΜΑ 12 → 🖼 ΕΙΚΟΝΕΣ ΚΑΙ ΗΧΟΙ")
b = code(s, COL_R, TOP, COL_RW, r'''
paixnidi/
    paixnidi.py        # ο κώδικάς σου (⬇ .py)
    santa.png          # από το pygame-assets.zip
    gift.png
    jingle.wav
cd paixnidi
python paixnidi.py
''', size=10, tag="2 · ΣΤΟ ΣΠΙΤΙ: ΟΛΑ ΣΤΟΝ ΙΔΙΟ ΦΑΚΕΛΟ")
cards(s, COL_R, b + 137160, COL_RW, [
    ("Κλικ στο όνομα", "Μπαίνει στον κώδικα: **pygame.image.load(\"santa.png\")**. Το ▶ δίπλα στους ήχους τους ακούς."),
    ("Δική σου εικόνα", "Το **➕** ανεβάζει PNG (καλύτερα με **διάφανο φόντο**). Φορτώνει με το όνομα του αρχείου της.", "gold"),
])
footer(s, "ΩΡΕΣ", "**1–2 μαζί**: τα 12 βήματα με live coding. **3–4 εσύ**: οι ασκήσεις ως το **«Μάζεψε τα δώρα»**. Στο παράθυρο, το **🔊** κλείνει τους ήχους.")

# 5 · βήμα 1
s = new(5, step(1, "ΕΙΚΟΝΕΣ"), "image.load και blit", lab=[1])
b = code(s, COL_L, TOP, COL_W, r'''
screen = pygame.display.set_mode((640, 480))
santa = pygame.image.load("santa.png")   # μία φορά!

while running:
    ...
    screen.fill(NIGHT)
    screen.blit(santa, (100, 200))       # πάνω αριστερή γωνία
    pygame.display.flip()
''', size=10, tag="ΑΣΚΗΣΗ 1 · Η ΠΡΩΤΗ ΕΙΚΟΝΑ")
cards(s, COL_L, b + 182880, COL_W, [
    ("Η εικόνα είναι Surface", "Όπως το screen και το κείμενο του font.render: έχει **μέγεθος** (get_size) και κολλά με **blit**."),
    ("Μία φορά, πριν το while", "Το image.load **διαβάζει τον δίσκο**. Μέσα στο while θα το έκανε 60 φορές το δευτερόλεπτο: το παιχνίδι **σέρνεται**.", "gold"),
])
pic(s, "01_santa", COL_R + 228600, TOP, 4572000, tag="Η ΟΘΟΝΗ ΣΤΟ SITE")
footer(s, "FileNotFoundError", "Το αρχείο δεν βρέθηκε: λάθος όνομα, ή το .py τρέχει **από άλλον φάκελο**. Στο σπίτι: **cd** στον φάκελο του παιχνιδιού.")

# 6 · βήμα 2
s = new(6, step(2, "ΦΟΝΤΟ ΚΑΙ ΔΙΑΦΑΝΕΙΑ"), "convert() και convert_alpha()", lab=[2])
b = code(s, COL_L, TOP, COL_W, r'''
screen = pygame.display.set_mode((640, 480))
# ΜΕΤΑ το set_mode:
background = pygame.image.load("background.png").convert()
santa = pygame.image.load("santa.png").convert_alpha()

while running:
    ...
    screen.blit(background, (0, 0))      # αντί για fill
    screen.blit(santa, (288, 360))
''', size=9.5, tag="ΑΣΚΗΣΗ 2 · ΤΟ ΧΩΡΙΟ")
table(s, COL_L, b + 182880, [1737360, 3657600], [
    ["Μέθοδος", "Πότε"],
    [".convert()", "εικόνες **χωρίς** διαφάνεια: το φόντο"],
    [".convert_alpha()", "εικόνες **με** διαφάνεια: ήρωες, δώρα"],
], mono=(0,), size=10, row_h=356616)
pic(s, "02_black", COL_R, TOP, 2560320, tag="SANTA ΜΕ .convert()")
pic(s, "02_village", COL_R + 2697480, TOP, 2560320, tag="ΜΕ .convert_alpha()")
cards(s, COL_R, TOP + 2286000, COL_RW, [
    ("Γιατί convert;", "Φέρνει την εικόνα στη «μορφή» της οθόνης: το blit γίνεται **πολύ πιο γρήγορο**."),
    ("Μαύρο κουτί;", "Το **.convert()** πετά τη διαφάνεια: τα διάφανα pixel γίνονται **μαύρα**. Για τον Άγιο θέλει **.convert_alpha()**.", "gold"),
])
footer(s, "ΣΦΑΛΜΑ", "**pygame.error: No video mode has been set**: φόρτωσες με convert **πριν** από το set_mode. Άλλαξε τη σειρά.")

# 7 · βήμα 3
s = new(7, step(3, "ΘΕΣΗ ΜΕ get_rect"), "Το Rect στο μέγεθος της εικόνας", lab=[3, 4])
b = code(s, COL_L, TOP, COL_W, r'''
tree_rect = tree.get_rect(center=(320, 240))
star_rect = star.get_rect(midbottom=tree_rect.midtop)

santa_rect = santa.get_rect(midbottom=(320, 460))
...
if keys[pygame.K_RIGHT]:
    santa_rect.x += 5                    # κινείς το Rect
screen.blit(tree, tree_rect)
screen.blit(star, star_rect)
screen.blit(santa, santa_rect)           # blit δέχεται Rect
''', size=9.5, tag="ΑΣΚΗΣΕΙΣ 3–4")
card(s, COL_L, b + 182880, COL_W, "Μία γραμμή αντί για πράξεις",
     "Χωρίς get_rect: **(320 − 64 // 2, 460 − 68)**. Με get_rect: **midbottom=(320, 460)**, και δεν σε νοιάζει το μέγεθος.", tone="gold")
label(s, COL_R, TOP, 2697480, "ΤΑ ΣΗΜΕΙΑ ΤΟΥ RECT")
table(s, COL_R, TOP + 283464, [914400, 914400, 914400], [
    ["topleft", "midtop", "topright"],
    ["midleft", "center", "midright"],
    ["bottomleft", "midbottom", "bottomright"],
], mono=(0, 1, 2), size=9, row_h=411480, head=False)
pic(s, "03_tree", COL_R + 2926080, TOP, COL_RW - 2926080, tag="ΑΣΚΗΣΗ 3")
cards(s, COL_R, TOP + 2194560, COL_RW, [
    ("Ο ήρωας = εικόνα + Rect", "Η **εικόνα** λέει πώς φαίνεται, το **Rect** πού είναι. Κινείς το Rect, ζωγραφίζεις την εικόνα εκεί."),
    ("Ό,τι ήξερες ισχύει", "**clamp_ip**, **colliderect**, **x, y, center** του Μαθήματος 11 δουλεύουν στο santa_rect.", "gold"),
])
footer(s, "ΘΥΜΗΣΟΥ", "Το **get_rect()** σκέτο δίνει Rect στο **(0, 0)**. Με όνομα σημείου: **get_rect(center=…)**, **get_rect(midbottom=…)**, **get_rect(topleft=…)**.")

# 8 · βήμα 4
s = new(8, step(4, "TRANSFORM"), "Γύρνα την εικόνα, άλλαξε το μέγεθος", lab=[5, 6])
b = code(s, COL_L, TOP, COL_W, r'''
santa_right = pygame.image.load("santa.png").convert_alpha()
#                      εικόνα       οριζόντια κάθετα
santa_left = pygame.transform.flip(santa_right, True, False)

if keys[pygame.K_LEFT]:
    santa_rect.x -= 5
    image = santa_left               # κοιτάζει αριστερά
''', size=9.5, tag="ΑΣΚΗΣΗ 5 · flip")
b = code(s, COL_L, b + 137160, COL_W, r'''
big = pygame.transform.scale(gift, (64, 64))
huge = pygame.transform.scale(gift, (128, 128))
''', size=9.5, tag="ΑΣΚΗΣΗ 6 · scale")
card(s, COL_L, b + 137160, COL_W, "Νέα εικόνα, όχι αλλαγή",
     "Τα transform **επιστρέφουν νέα Surface**. Το santa_right μένει ίδιο. Φτιάξ' τα **μία φορά**, πριν το while.", tone="gold")
pic(s, "05_left", COL_R, TOP, 2560320, tag="ΑΣΚΗΣΗ 5 · ←")
pic(s, "06_gifts", COL_R + 2697480, TOP, 2560320, tag="ΑΣΚΗΣΗ 6")
table(s, COL_R, TOP + 2377440, [2834640, 2423160], [
    ["Γράφω", "Παίρνω"],
    ["transform.flip(εικ, True, False)", "καθρέφτη"],
    ["transform.scale(εικ, (w, h))", "νέο μέγεθος"],
    ["transform.scale_by(εικ, 2)", "διπλάσια"],
    ["transform.rotate(εικ, μοίρες)", "περιστροφή (βήμα 5)"],
], mono=(0,), size=9.5, row_h=338328)
footer(s, "PIXEL ART", "Οι εικόνες μας είναι **pixel art**: μεγαλώνουν καθαρά με **scale** σε ακέραια πολλαπλάσια (×2, ×4). Σε μισά θολώνουν.")

# 9 · βήμα 5
s = new(9, step(5, "ΠΕΡΙΣΤΡΟΦΗ"), "rotate, και το κέντρο που δεν «χορεύει»", lab=[7])
b = code(s, COL_L, TOP, COL_W, r'''
star = pygame.image.load("star.png").convert_alpha()
angle = 0

while running:
    ...
    angle += 2
    rotated = pygame.transform.rotate(star, angle)
    rect = rotated.get_rect(center=(320, 240))
    screen.blit(rotated, rect)
''', size=10, tag="ΑΣΚΗΣΗ 7 · ΤΟ ΑΣΤΕΡΙ ΠΟΥ ΓΥΡΙΖΕΙ")
cards(s, COL_L, b + 182880, COL_W, [
    ("Θετική γωνία", "Γυρίζει **αριστερόστροφα**, όπως στα μαθηματικά. Αρνητική: δεξιόστροφα."),
    ("Πάντα από το αρχικό", "**rotate(star, angle)**, όχι rotate(rotated, 2): κάθε περιστροφή **θολώνει** και **μεγαλώνει** λίγο την εικόνα.", "gold"),
])
pic(s, "07_star", COL_R, TOP, 2560320)
cards(s, COL_R + 2697480, TOP, COL_RW - 2697480, [
    ("Γιατί get_rect(center)", "Η γυρισμένη εικόνα είναι **μεγαλύτερη**: 32 × 32 γίνεται ως 45 × 45. Αν την κολλήσεις στην ίδια γωνία, το κέντρο της **μετακινείται**."),
])
card(s, COL_R, TOP + 2286000, COL_RW, "Το κόλπο",
     "Ό,τι αλλάζει μέγεθος το τοποθετείς **από το κέντρο του**: rotated.**get_rect(center=…)**. Το ίδιο κάνεις και για κείμενο στη μέση.", tone="gold")
footer(s, "ΙΔΕΑ", "Βάλε το αστέρι να γυρίζει πάνω στο δέντρο της Άσκησης 3: κέντρο στο **tree_rect.midtop**.")

# 10 · βήμα 6
s = new(10, step(6, "SPRITE"), "Αντικείμενο του παιχνιδιού: image + rect", lab=[8])
b = code(s, COL_L, TOP, COL_W, r'''
class Gift(pygame.sprite.Sprite):
    def __init__(self, x, y):
        super().__init__()                     # ΠΡΩΤΑ αυτό
        self.image = pygame.image.load("gift.png").convert_alpha()
        self.rect = self.image.get_rect(topleft=(x, y))

    def update(self):
        self.rect.y += 3                       # πέφτει


gift = Gift(304, 0)
gifts = pygame.sprite.Group(gift)
''', size=9.5, tag="ΑΣΚΗΣΗ 8 · Η ΠΡΩΤΗ SPRITE")
card(s, COL_L, b + 182880, COL_W, "Κληρονομικότητα (Μάθημα 10)",
     "Η Gift **είναι** Sprite: παίρνει έτοιμα τα **kill()**, **alive()**, **groups()**. Εσύ γράφεις μόνο ό,τι είναι δικό της.", tone="gold")
cards(s, COL_R, TOP, COL_RW, [
    ("Δύο υποχρεωτικά ονόματα", "**self.image** (πώς φαίνεται) και **self.rect** (πού είναι). Με αυτά τα δύο το Group ξέρει να τη ζωγραφίσει."),
    ("update()", "Ό,τι κάνει σε **κάθε καρέ**: πέφτει, κινείται, αλλάζει εικόνα. Τη φωνάζει το **gifts.update()**."),
    ("Ξέχασες το super().__init__();", "«Το Sprite δεν αρχικοποιήθηκε» στο site, **AttributeError … _Sprite__g** στον υπολογιστή.", "gold"),
    ("Από το Μάθημα 11", "Ο **Player** με update() και draw() ήταν σχεδόν Sprite! Τώρα το draw το κάνει η **ομάδα**."),
])
footer(s, "ΣΥΜΒΑΣΗ", "Τα ονόματα **image** και **rect** είναι υποχρεωτικά: με **self.img** ή **self.pos**, το **Group.draw** δεν ξέρει τι να σχεδιάσει.")

# 11 · βήμα 7
s = new(11, step(7, "GROUP"), "Πολλά sprites, μία γραμμή", lab=[9])
b = code(s, COL_L, TOP, COL_W, r'''
gifts = pygame.sprite.Group()
for i in range(5):
    gifts.add(Gift(60 + i * 120, -i * 60))

# στην Gift:
def update(self):
    self.rect.y += 4
    if self.rect.top > 480:          # βγήκε από κάτω
        self.kill()                  # φεύγει από ΟΛΕΣ τις ομάδες

# στον βρόχο:
gifts.update()                       # update() σε όλα
gifts.draw(screen)                   # blit(image, rect) σε όλα
text = font.render(f"Δώρα: {len(gifts)}", True, WHITE)
''', size=9.5, tag="ΑΣΚΗΣΗ 9 · ΠΕΝΤΕ ΔΩΡΑ")
label(s, COL_R, TOP, COL_RW, "Η ΟΜΑΔΑ ΣΑΝ ΛΙΣΤΑ")
table(s, COL_R, TOP + 283464, [2560320, 2697480], [
    ["Γράφω", "Κάνει"],
    ["gifts.add(g)", "βάζει sprite"],
    ["gifts.update()", "update() σε όλα"],
    ["gifts.draw(screen)", "τα ζωγραφίζει όλα"],
    ["len(gifts)", "πόσα έχει"],
    ["for g in gifts:", "ένα-ένα"],
    ["g.kill()", "το βγάζει από τις ομάδες"],
], mono=(0,), size=10, row_h=338328)
pic(s, "09_five", COL_R, TOP + 2743200, 2286000)
card(s, COL_R + 2423160, TOP + 2743200, COL_RW - 2423160, "Γιατί kill;",
     "Ένα δώρο που βγήκε έξω **δεν φαίνεται**, αλλά αν μένει στην ομάδα, το παιχνίδι το κινεί **για πάντα**: χιλιάδες «αόρατα» δώρα.", tone="gold", h=1691640)
footer(s, "ΠΟΛΥΜΟΡΦΙΣΜΟΣ", "Στην ομάδα μπαίνουν **διαφορετικές** κλάσεις (δώρα, κάρβουνα): το **update()** καλεί τη δική του μέθοδο το καθένα.")

# 12 · βήμα 8
s = new(12, step(8, "ΧΡΟΝΟΜΕΤΡΟ"), "Δικό σου συμβάν κάθε N ms: set_timer", lab=[10])
b = code(s, COL_L, TOP, COL_W, r'''
import random

SPAWN = pygame.USEREVENT + 1             # νέος τύπος συμβάντος
pygame.time.set_timer(SPAWN, 1000)       # κάθε 1000 ms

while running:
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False
        elif event.type == SPAWN:        # ήρθε η ώρα!
            x = random.randint(0, 608)
            gifts.add(Gift(x, -32))
''', size=10, tag="ΑΣΚΗΣΗ 10 · ΕΝΑ ΔΩΡΟ ΚΑΘΕ ΔΕΥΤΕΡΟΛΕΠΤΟ")
card(s, COL_L, b + 182880, COL_W, "Δεύτερο χρονόμετρο;",
     "**COAL_EVENT = pygame.USEREVENT + 2** και **set_timer(COAL_EVENT, 2500)**: κάθε συμβάν θέλει **δικό του αριθμό**.", tone="gold")
pic(s, "10_rain", COL_R, TOP, 2560320)
cards(s, COL_R + 2697480, TOP, COL_RW - 2697480, [
    ("Γιατί όχι μετρητής καρέ;", "Το **set_timer** μετρά **πραγματικό χρόνο**: 1 δώρο το δευτερόλεπτο, όσα FPS κι αν βγάζει ο υπολογιστής."),
])
cards(s, COL_R, TOP + 2286000, COL_RW, [
    ("Σταμάτημα", "**pygame.time.set_timer(SPAWN, 0)**: το χρονόμετρο σταματά. Χρήσιμο στο Game Over."),
    ("Πιο δύσκολο με τον χρόνο", "Ξαναγράψε **set_timer(SPAWN, 700)** όταν το σκορ φτάσει το 10: τα δώρα έρχονται πιο πυκνά.", "gold"),
])
footer(s, "ΘΥΜΗΣΟΥ", "Το **random.randint(0, 608)**: 608 = 640 − 32, ώστε όλο το δώρο να είναι μέσα στο παράθυρο.")

# 13 · βήμα 9
s = new(13, step(9, "ΣΥΓΚΡΟΥΣΕΙΣ"), "spritecollide: ποια ακουμπά ο παίκτης;", lab=[11])
b = code(s, COL_L, TOP, COL_W, r'''
player = Player()                     # Sprite με τα βελάκια
gifts = pygame.sprite.Group()
score = 0

while running:
    ...
    player.update()
    gifts.update()
    #                          ποιος   με ποια   σβήσ' τα;
    caught = pygame.sprite.spritecollide(player, gifts, True)
    score += len(caught)              # caught = λίστα
''', size=9.5, tag="ΑΣΚΗΣΗ 11 · ΠΙΑΣΕ ΤΑ ΔΩΡΑ")
card(s, COL_L, b + 182880, COL_W, "Με True ή False;",
     "**True**: όσα ακούμπησε **σβήνουν** (kill), όπως τα δώρα που μαζεύεις. **False**: μένουν, π.χ. τοίχος που σε σταματά.", tone="gold")
label(s, COL_R, TOP, COL_RW, "ΤΡΕΙΣ ΤΡΟΠΟΙ")
table(s, COL_R, TOP + 283464, [3108960, 2148840], [
    ["Γράφω", "Δίνει"],
    ["spritecollide(s, ομάδα, True)", "λίστα με όσα ακουμπά"],
    ["spritecollideany(s, ομάδα)", "το πρώτο ή None"],
    ["groupcollide(ομ1, ομ2, T, T)", "λεξικό: ποιο με ποια"],
], mono=(0,), size=9.5, row_h=356616)
pic(s, "11_catch", COL_R, TOP + 1828800, 2286000)
card(s, COL_R + 2423160, TOP + 1828800, COL_RW - 2423160, "Μέσα τους",
     "Και τα τρία κάνουν **colliderect** με τα **rect** των sprites: αυτό που έκανες με το χέρι στο Μάθημα 11.", h=1691640)
footer(s, "groupcollide", "Για σφαίρες και εχθρούς: **groupcollide(bullets, enemies, True, True)** σβήνει και τα δύο. Θα το δούμε στο ομαδικό παιχνίδι.")

# 14 · βήμα 10
s = new(14, step(10, "ΗΧΟΙ"), "pygame.mixer: εφέ και μουσική", lab=[12])
b = code(s, COL_L, TOP, COL_W, r'''
pygame.mixer.music.load("jingle.wav")    # μουσική υπόκρουση
pygame.mixer.music.play(-1)              # -1 = για πάντα
bell = pygame.mixer.Sound("bell.wav")    # εφέ, μία φορά

while running:
    for event in pygame.event.get():
        ...
        elif event.type == pygame.KEYDOWN:
            if event.key == pygame.K_SPACE:
                bell.play()
            elif event.key == pygame.K_m:
                if music_on:
                    pygame.mixer.music.pause()
                    music_on = False
                else:
                    pygame.mixer.music.unpause()
                    music_on = True
''', size=9, tag="ΑΣΚΗΣΗ 12 · ΚΑΜΠΑΝΑΚΙΑ")
table(s, COL_R, TOP, [2834640, 2423160], [
    ["Sound (εφέ)", "music (υπόκρουση)"],
    ["Sound(\"pickup.wav\")", "music.load(\"jingle.wav\")"],
    ["ήχος.play()", "music.play(-1)"],
    ["ήχος.set_volume(0.5)", "music.set_volume(0.3)"],
    ["πολλοί μαζί", "μία κάθε φορά"],
    ["φορτώνει όλος στη μνήμη", "παίζει από τον δίσκο"],
], mono=(), size=9.5, row_h=338328)
cards(s, COL_R, TOP + 2286000, COL_RW, [
    ("Ποια αρχεία;", "**.wav** και **.ogg** παίζουν παντού. Ο ήχος του site είναι δικός μας: **pickup, hit, bell, gameover, jingle**."),
    ("Στο site", "Οι ήχοι παίζουν με το ▶. Ο **✔ Έλεγχος** δεν βγάζει ήχο: μόνο **μετρά** πόσες φορές έπαιξαν.", "gold"),
])
footer(s, "ΣΤΗΝ ΤΑΞΗ", "20 υπολογιστές με κάλαντα μαζί… Ακουστικά, ή το **🔊** πάνω στο παράθυρο του site για σίγαση.")

# 15 · βήμα 11
s = new(15, step(11, "ΚΙΝΟΥΜΕΝΟ ΣΧΕΔΙΟ"), "Δύο εικόνες που εναλλάσσονται", lab=[13])
b = code(s, COL_L, TOP, COL_W, r'''
# στον __init__:
self.frames = [pygame.image.load("santa_1.png").convert_alpha(),
               pygame.image.load("santa_2.png").convert_alpha()]
self.step = 0
self.image = self.frames[0]

# στο τέλος της update:
if moving:
    self.step += 1
    self.image = self.frames[(self.step // 10) % 2]
else:
    self.image = self.frames[0]          # στέκεται
''', size=9.5, tag="ΑΣΚΗΣΗ 13 · Ο ΑΓΙΟΣ ΠΕΡΠΑΤΑ")
table(s, COL_L, b + 182880, [1554480, 1920240, 1920240], [
    ["step", "step // 10", "% 2 → εικόνα"],
    ["0 … 9", "0", "0 → santa_1"],
    ["10 … 19", "1", "1 → santa_2"],
    ["20 … 29", "2", "0 → santa_1"],
], mono=(0, 1, 2), size=10, row_h=320040)
pic(s, "santa_1", COL_R + 274320, TOP, 1005840, tag="santa_1.png", folder=ASSET)
pic(s, "santa_2", COL_R + 1737360, TOP, 1005840, tag="santa_2.png", folder=ASSET)
pic(s, "13_walk", COL_R + 3108960, TOP, COL_RW - 3108960)
cards(s, COL_R, TOP + 1737360, COL_RW, [
    ("Γιατί // 10;", "Χωρίς αυτό η εικόνα θα άλλαζε **σε κάθε καρέ**: 60 φορές το δευτερόλεπτο, τα πόδια θα «τρεμόπαιζαν». Με // 10 αλλάζει 6 φορές."),
    ("Και με flip", "Θες να κοιτάζει και αριστερά; Κράτα και **δεύτερη λίστα** με τις γυρισμένες εικόνες (βήμα 4).", "gold"),
])
footer(s, "SPRITE SHEET", "Στα αληθινά παιχνίδια όλα τα καρέ είναι σε **μία** εικόνα και τα κόβεις με **sheet.subsurface((x, y, w, h))**.")

# 16 · βήμα 12
s = new(16, step(12, "ΚΛΗΡΟΝΟΜΙΚΟΤΗΤΑ"), "Δώρο ή κάρβουνο: μία γονική κλάση", lab=[14])
b = code(s, COL_L, TOP, COL_W, r'''
class FallingItem(pygame.sprite.Sprite):
    def __init__(self, image_name, x, speed):
        super().__init__()
        self.image = pygame.image.load(image_name).convert_alpha()
        self.rect = self.image.get_rect(midbottom=(x, 0))
        self.speed = speed

    def update(self):
        self.rect.y += self.speed
        if self.rect.top > 480:
            self.kill()


class Gift(FallingItem):
    def __init__(self, x):
        super().__init__("gift.png", x, 4)
        self.points = 1


class Coal(FallingItem):
    def __init__(self, x):
        super().__init__("coal.png", x, 6)
        self.points = -2
''', size=8.5, tag="ΑΣΚΗΣΗ 14")
b = code(s, COL_R, TOP, COL_RW, r'''
for item in pygame.sprite.spritecollide(player, items, True):
    score += item.points           # +1 ή −2
''', size=9.5, tag="ΣΤΟΝ ΒΡΟΧΟ: ΚΑΝΕΝΑ if")
pic(s, "14_coal", COL_R, b + 137160, 2286000)
cards(s, COL_R + 2423160, b + 137160, COL_RW - 2423160, [
    ("Ο κοινός κώδικας μία φορά", "Πτώση και kill **μόνο** στη FallingItem. Νέο αντικείμενο (αστέρι, χιονόμπαλα) = **4 γραμμές**."),
], gap=0)
footer(s, "ΜΑΘΗΜΑ 10", "Αυτό είναι ο **πολυμορφισμός**: το **item.points** δίνει +1 ή −2 ανάλογα με την κλάση, χωρίς να ρωτάμε ποια είναι.")

# 17 · οι ασκήσεις
s = new(17, "ΕΡΓΑΣΤΗΡΙΟ", "Οι 16 ασκήσεις, βήμα-βήμα")
lab_overview(s, [
    (1, "Η πρώτη εικόνα", "Εύκολο", "5"), (2, "Φόντο και διαφάνεια", "Εύκολο", "6"),
    (3, "Στο κέντρο με get_rect", "Εύκολο", "7"), (4, "Ο Άγιος περπατά", "Εύκολο", "7"),
    (5, "Κοιτάζει εκεί που πάει", "Εύκολο", "8"), (6, "Μικρό, μεσαίο, μεγάλο", "Εύκολο", "8"),
    (7, "Το αστέρι που γυρίζει", "Μέτριο", "9"), (8, "Η πρώτη Sprite", "Μέτριο", "10"),
    (9, "Ομάδα από δώρα και kill()", "Μέτριο", "11"), (10, "Ένα δώρο κάθε δευτερόλεπτο", "Μέτριο", "12"),
    (11, "Πιάσε τα δώρα: spritecollide", "Μέτριο", "13"), (12, "Ήχοι και μουσική", "Μέτριο", "14"),
    (13, "Κινούμενος Άγιος", "Δύσκολο", "15"), (14, "Δώρο ή κάρβουνο;", "Δύσκολο", "16"),
    (15, "Μάζεψε τα δώρα", "Ο στόχος", "18, 19"), (16, "Χριστουγεννιάτικη κάρτα", "Για το σπίτι", "21"),
])
footer(s, "ΣΤΟ SITE", "Εργαστήριο → **Μάθημα 12**. Ο έλεγχος **παίζει** το παιχνίδι σου, και κάποια τεστ «στήνουν» το random ώστε όλα να πέφτουν πάνω σου.")

# 18 · ο στόχος: το σχέδιο
s = new(18, "ΕΡΓΑΣΤΗΡΙΟ · Ο ΣΤΟΧΟΣ", "«Μάζεψε τα δώρα»: τα κομμάτια", lab=[15])
pic(s, "15_game", COL_L, TOP, COL_W, tag="ΤΟ ΠΑΙΧΝΙΔΙ ΣΤΟ SITE")
table(s, COL_R, TOP, [2468880, 1828800, 960120], [
    ["Κομμάτι", "Πώς", "Βήμα"],
    ["φόντο, Άγιος, δώρα", "image.load + convert", "1–2"],
    ["τρία χρώματα δώρων", "random.choice(GIFT_IMAGES)", "8"],
    ["ο Άγιος με τα βελάκια", "Player(Sprite)", "6"],
    ["δώρα και κάρβουνα", "Gift, Coal ← FallingItem", "12"],
    ["δύο ομάδες", "gifts, coals", "7"],
    ["δώρο / 800 ms, κάρβουνο / 2500 ms", "set_timer × 2", "8"],
    ["πιάνω → σκορ, ζωές", "spritecollide", "9"],
    ["μουσική και εφέ", "mixer", "10"],
    ["καρδιές = ζωές", "for i in range(lives)", "Μ. 11"],
], mono=(1,), size=9, row_h=320040)
footer(s, "ΣΕΙΡΑ ΔΟΥΛΕΙΑΣ", "Ο σκελετός έχει τις κλάσεις έτοιμες. Γράψε τα **1–5** με τη σειρά και πάτα ▶ μετά από **κάθε** ένα: δες το να δουλεύει.")

# 19 · ο στόχος: ο κώδικας
s = new(19, "ΕΡΓΑΣΤΗΡΙΟ · Ο ΣΤΟΧΟΣ", "«Μάζεψε τα δώρα»: ο βρόχος", lab=[15])
code(s, L, TOP, 6035040, r'''
pygame.time.set_timer(GIFT_EVENT, 800)
pygame.time.set_timer(COAL_EVENT, 2500)
...
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False
        elif event.type == GIFT_EVENT:
            gifts.add(Gift(random.randint(20, 620)))
        elif event.type == COAL_EVENT:
            coals.add(Coal(random.randint(20, 620)))

    if not game_over:
        player.update()
        gifts.update()
        coals.update()
        for gift in pygame.sprite.spritecollide(player, gifts, True):
            score += 1
            pickup.play()
        for coal in pygame.sprite.spritecollide(player, coals, True):
            lives -= 1
            hit.play()
        if lives <= 0:
            game_over = True
            pygame.mixer.music.stop()
            game_over_sound.play()
''', bar=GOLD, size=8, tag="ΛΥΣΗ · ΔΟΚΙΜΑΣΕ ΠΡΩΤΑ ΜΟΝΟΣ/Η ΣΟΥ", tag_color=GOLD)
b = code(s, 6876288, TOP, 4617720, r'''
screen.blit(background, (0, 0))
gifts.draw(screen)
coals.draw(screen)
screen.blit(player.image, player.rect)
text = font.render(f"Σκορ: {score}", True, WHITE)
screen.blit(text, (10, 10))
for i in range(lives):
    screen.blit(heart, (606 - i * 30, 10))
if game_over:
    over = big.render("Game Over", True, YELLOW)
    screen.blit(over, over.get_rect(center=(320, 240)))
''', size=8.5, tag="Η ΣΧΕΔΙΑΣΗ")
pic(s, "15_over", 6876288, b + 137160, 2286000)
cards(s, 9281160, b + 137160, R - 9281160, [
    ("Μία φορά", "Το **if lives <= 0** τρέχει μόνο όσο **not game_over**: ο ήχος του τέλους δεν παίζει 60 φορές.", "gold"),
], gap=0)
footer(s, "ΕΠΟΜΕΝΟ ΕΠΙΠΕΔΟ", "**R** για νέο παιχνίδι, ρεκόρ, δώρα πιο γρήγορα με τον χρόνο: αυτά στο **Μάθημα 15**, στο ομαδικό παιχνίδι.")

# 20 · συχνά λάθη
s = new(20, "ΟΤΑΝ ΚΑΤΙ ΔΕΝ ΔΟΥΛΕΥΕΙ", "Συχνά λάθη με εικόνες, sprites και ήχους")
table(s, L, TOP, [3931920, 3474720, 3520440], [
    ["Βλέπω", "Γιατί", "Διόρθωση"],
    ["FileNotFoundError: No file 'santa.png'", "λάθος όνομα ή άλλος φάκελος", "ορθογραφία · cd στον φάκελο"],
    ["pygame.error: No video mode has been set", "convert πριν από το set_mode", "φόρτωσε μετά το set_mode"],
    ["μαύρο κουτί γύρω από τον ήρωα", ".convert() σε εικόνα με διαφάνεια", ".convert_alpha()"],
    ["το παιχνίδι «σέρνεται»", "image.load μέσα στο while", "φόρτωσε μία φορά, πριν"],
    ["AttributeError … _Sprite__g", "λείπει το super().__init__()", "πρώτη γραμμή του __init__"],
    ["AttributeError: … no attribute 'image'", "το Group.draw θέλει image και rect", "self.image, self.rect"],
    ["το αστέρι «χορεύει»", "blit στη γωνία μετά το rotate", "get_rect(center=…)"],
    ["η εικόνα μεγαλώνει και θολώνει", "rotate του ήδη γυρισμένου", "πάντα από το αρχικό"],
    ["δώρα που δεν σβήνουν ποτέ", "λείπει το kill() ή το True", "kill() · spritecollide(…, True)"],
], mono=(0,), size=9.5, row_h=393192)
footer(s, "ΣΤΟ SITE", "Κάτω από κάθε σφάλμα το site γράφει **💡 τι να κάνεις**. Στο FileNotFoundError δείχνει και **όλα τα ονόματα** των αρχείων.")

# 21 · στο σπίτι
s = new(21, "ΓΙΑ ΤΟ ΣΠΙΤΙ", "Μια χριστουγεννιάτικη κάρτα που χιονίζει", lab=[16])
b = code(s, COL_L, TOP, COL_W, r'''
class Snowflake(pygame.sprite.Sprite):
    def __init__(self):
        super().__init__()
        self.image = pygame.image.load("snowflake.png").convert_alpha()
        self.rect = self.image.get_rect(center=(random.randint(0, 640),
                                                random.randint(0, 480)))
        self.speed = random.randint(1, 3)

    def update(self):
        self.rect.y += self.speed
        if self.rect.top > 480:          # από κάτω → ξανά πάνω
            self.rect.bottom = 0
            self.rect.centerx = random.randint(0, 640)
''', size=9, tag="ΑΣΚΗΣΗ 16 · ΤΟ ΜΙΣΟ")
cards(s, COL_L, b + 137160, COL_W, [
    ("Το υπόλοιπο", "**60** νιφάδες σε ομάδα, το **δέντρο** με midbottom (320, 440) και **«Καλά Χριστούγεννα!»** στο κέντρο (320, 60)."),
])
pic(s, "16_card", COL_R, TOP, 3200400)
cards(s, COL_R + 3337560, TOP, COL_RW - 3337560, [
    ("Στον υπολογιστή", "**pip install pygame**, το **pygame-assets.zip** δίπλα στο .py, και **python karta.py**."),
    ("Στείλ' την!", "Πρόσθεσε το αστέρι που γυρίζει (βήμα 5) και το **jingle.wav**.", "gold"),
], gap=91440)
footer(s, "ΙΔΕΑ", "Βάλε **κάποιες** νιφάδες μεγαλύτερες: **transform.scale** στον __init__, ανάλογα με το speed. Οι γρήγορες φαίνονται πιο κοντά!")

# 22 · σύνοψη
s = new(22, "ΣΥΝΟΨΗ", "Τι κρατάμε")
table(s, L, TOP, [2743200, 4206240], [
    ["Θέλω να…", "Γράφω"],
    ["φορτώσω εικόνα", "pygame.image.load(\"santa.png\").convert_alpha()"],
    ["την τοποθετήσω", "rect = εικόνα.get_rect(center=(x, y))"],
    ["τη ζωγραφίσω", "screen.blit(εικόνα, rect)"],
    ["γυρίσω / αλλάξω μέγεθος", "transform.flip · scale · rotate"],
    ["φτιάξω αντικείμενο", "class X(pygame.sprite.Sprite): image, rect"],
    ["πολλά μαζί", "ομάδα.update() · ομάδα.draw(screen)"],
    ["σβήσω ένα", "self.kill()"],
    ["κάτι κάθε N ms", "set_timer(USEREVENT + 1, N)"],
    ["συγκρούσεις", "spritecollide(παίκτης, ομάδα, True)"],
    ["ήχο / μουσική", "mixer.Sound(…).play() · mixer.music"],
], mono=(1,), row_h=356616, size=10)
cards(s, 7790688, TOP, 3703320, [
    ("Ο χρυσός κανόνας", "Φόρτωσε **μία φορά**, πριν το while. Κάθε καρέ: **ομάδες.update() → συγκρούσεις → ομάδες.draw()**."),
    ("Επόμενη φορά · Δευ 11/1", "**Προηγμένα θέματα Ι**: κανονικές εκφράσεις (re), εξαιρέσεις σε βάθος, ταξινόμηση και αναζήτηση.", "gold"),
    ("Καλές γιορτές! 🎄", "Παίξε το **«Μάζεψε τα δώρα»** στο σπίτι και κάνε το δικό σου: άλλος ήρωας, άλλα δώρα, δικές σου εικόνες."),
])
footer(s, "ΓΙΑ ΤΟ ΣΠΙΤΙ", "Άσκηση **16**: η κάρτα. Και το **pygame-assets.zip** από το site, για να τρέξεις όλα τα παιχνίδια στον υπολογιστή σου.")

finish("Μάθημα12_Pygame_II.pptx", 22)
