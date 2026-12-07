# Φτιάχνει τις διαφάνειες του Μαθήματος 11 (Pygame Ι: παράθυρο, game loop, σχεδίαση, συμβάντα), σταδιακή έκδοση.
# Οι ασκήσεις τρέχουν στο site με προσομοίωση Pygame μέσα στον browser (pgsim.js + pgsim.py).
# Οι εικόνες είναι στιγμιότυπα από την προσομοίωση, στο tools/lesson11_img (τρέχουν οι λύσεις των ασκήσεων).
# Χρήση:  py tools\lesson11_slides.py   → Desktop\ΣΑΕΚ_GLYFADA\Μάθημα11_Pygame_I.pptx
# Μετά: tools\convert.ps1 για PDF. Αν αλλάξει η σειρά των διαφανειών, διόρθωσε το REFS στο pylab.js.
import slides_kit as K
from slides_kit import *

K.TOK = re.compile(r'''(#.*$)|([rfb]?(?:"""|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'))|([^\W\d]\w*)|(\s+)|(.)''')
K.KW |= {"class", "is", "raise"}
K.BI |= {"super", "isinstance"}
IMG = os.path.join(os.path.dirname(os.path.abspath(__file__)), "lesson11_img")


def pic(s, name, x, y, w, tag=None):
    """στιγμιότυπο από την προσομοίωση, με λεπτό περίγραμμα. Επιστρέφει το κάτω όριο."""
    if tag:
        label(s, x, y, w, tag)
        y += 283464
    p = s.shapes.add_picture(os.path.join(IMG, name + ".png"), x, y, width=w)
    p.line.color.rgb = rgb(LINE)
    p.line.width = 9525
    return y + p.height


start("python-05-arxeia.pptx")       # παίρνει την 1η διαφάνεια και το θέμα από το Μάθημα 5
K.STEPS = 12
title_slide("ΜΑΘΗΜΑ 11 ΑΠΟ 15 · ΥΠΟΕΝΟΤΗΤΑ 2.3.Γ.6",
            "Pygame Ι: το πρώτο σου παιχνίδι",
            "Παράθυρο, βρόχος του παιχνιδιού, σχήματα, κίνηση, πλήκτρα, ποντίκι και συγκρούσεις",
            "Θεωρία σε 12 μικρά βήματα + 17 ασκήσεις στο εργαστήριο          Διάρκεια: 4 ώρες (3η–6η)          22 διαφάνειες",
            "Προγραμματισμός Εφαρμογών Διαδικτύου & Παιχνιδιών (Python, Pygame) · Γ΄ εξάμηνο · Δευτέρα 14/12/2026")

# 2 · στόχοι
s = new(2, "ΣΤΟΧΟΙ", "Τι θα ξέρεις στο τέλος")
goals = [
    "Να ανοίγεις **παράθυρο** και να γράφεις τον **βρόχο του παιχνιδιού**: συμβάντα → ενημέρωση → σχεδίαση.",
    "Να σχεδιάζεις **ορθογώνια, κύκλους, γραμμές** και **κείμενο** σε συντεταγμένες, με χρώματα **RGB**.",
    "Να **κινείς** αντικείμενα με σταθερή ταχύτητα (**60 FPS**) και να τα κάνεις να **αναπηδούν**.",
    "Να απαντάς σε **πλήκτρα** και **ποντίκι**: KEYDOWN, key.get_pressed(), MOUSEBUTTONDOWN.",
    "Να βρίσκεις **συγκρούσεις** με **Rect** και να γράφεις τον παίκτη ως **κλάση**: το **Pong για έναν**.",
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
     "**12 μικρά βήματα**. Κάθε βήμα έχει πάνω δεξιά την ετικέτα **ΣΤΟ ΕΡΓΑΣΤΗΡΙΟ** με τον αριθμό της άσκησης στο site.\n"
     "Οι ασκήσεις τρέχουν **μέσα στον browser**: το ▶ ανοίγει το παράθυρο του παιχνιδιού.", h=1600200)
card(s, COL_R - 91440, y, COL_RW + 91440, "Από το εύκολο στο δύσκολο",
     "Ασκήσεις **1–8**: εύκολες, μία ιδέα τη φορά.\n"
     "Ασκήσεις **9–13**: μέτριες, πλήκτρα, ποντίκι, συγκρούσεις.\n"
     "**14–15** δύσκολες (κλάσεις), **16** ο στόχος: Pong. Η **17** είναι για το σπίτι: χιονόπτωση.", tone="gold", h=1600200)
footer(s, "ΕΠΙΤΕΛΟΥΣ", "Από σήμερα τα προγράμματά σου **κινούνται**. Όλα όσα ξέρεις (if, for, λίστες, κλάσεις) γίνονται παιχνίδι.")

# 3 · ζέσταμα
s = new(3, "ΖΕΣΤΑΜΑ", "Πώς «κινείται» ένα παιχνίδι;")
y = prompt(s, L, TOP, W, "Ένα παιχνίδι είναι σαν το κινούμενο σχέδιο: δείχνει πολλές ακίνητες εικόνες (καρέ) τη μία μετά την άλλη. "
           "Πέντε γρήγορες ερωτήσεις, 5 λεπτά. Πρώτα σκέψου, μετά δες τη λύση.")
label(s, L, y + 182880, 3000000, "ΛΥΣΗ", GOLD)
table(s, L, y + 457200, [6400800, 1463040, 2834640], [
    ["Ερώτηση", "Απάντηση", "Γιατί"],
    ["60 καρέ το δευτερόλεπτο. Πόσο κρατά ένα καρέ;", "≈ 16,7 ms", "1000 / 60"],
    ["Σε κάθε καρέ x = x + 4. Πόσα pixel σε 1 δευτερόλεπτο;", "240", "4 × 60"],
    ["Πόσα καρέ θέλει για να διασχίσει 640 pixel;", "160", "640 / 4 · σχεδόν 2,7 δευτ."],
    ["Αν το παιχνίδι πέσει στα 30 καρέ, πόσο γρήγορα πάει;", "μισό", "120 pixel / δευτ."],
    ["Τι λέει ο Vector2D(3, 4) του Μαθήματος 10;", "ταχύτητα", "3 δεξιά και 4 κάτω, κάθε καρέ"],
], mono=(1,), row_h=374904)
footer(s, "ΣΥΝΔΕΣΗ", "Κάθε καρέ: **διαβάζω πλήκτρα → αλλάζω θέσεις → ξαναζωγραφίζω τα πάντα**. Αυτός είναι ο βρόχος του παιχνιδιού.")

# 4 · το σχέδιο
s = new(4, "ΤΟ ΣΧΕΔΙΟ", "Pygame: στον υπολογιστή και στο site")
b1 = code(s, COL_L, TOP, COL_W, r'''
pip install pygame
»Collecting pygame
»Successfully installed pygame-2.6.1
''', size=10.5, tag="1 · ΣΤΟ ΣΠΙΤΙ: ΜΙΑ ΕΝΤΟΛΗ ΣΤΟ ΤΕΡΜΑΤΙΚΟ")
cards(s, COL_L, b1 + 182880, COL_W, [
    ("Ώρες 1–2 · μαζί", "Τα **12 βήματα** με live coding. Μετά από κάθε βήμα δοκιμάζεις την άσκησή του."),
    ("Ώρες 3–4 · εσύ", "Τελειώνεις τις ασκήσεις και φτάνεις ως τον **παίκτη ως κλάση** και το **Pong για έναν**.", "gold"),
])
pic(s, "13_coins", COL_R, TOP, 3200400, tag="2 · ΣΤΟ SITE: ΕΡΓΑΣΤΗΡΙΟ → ΜΑΘΗΜΑ 11")
cards(s, COL_R + 3337560, TOP + 283464, COL_RW - 3337560, [
    ("▶ Τρέξε", "Ανοίγει το παράθυρο. **Κλικ** πάνω του για τα πλήκτρα."),
    ("✕", "Στέλνει **QUIT**, όπως στον υπολογιστή."),
    ("✔ Έλεγχος", "«Παίζει» μόνο του και ελέγχει τι σχεδίασες.", "gold"),
], gap=91440)
footer(s, "⬇ .py", "Το κουμπί **⬇ .py** κατεβάζει τον κώδικά σου: τρέχει **αυτούσιος** στο αληθινό Pygame, στον υπολογιστή σου.")

# 5 · βήμα 1
s = new(5, step(1, "ΤΟ PYGAME"), "Μια βιβλιοθήκη για παιχνίδια", lab=[1])
b = code(s, COL_L, TOP, COL_W, r'''
import pygame

pygame.init()                     # ξεκινά όλα τα modules
screen = pygame.display.set_mode((640, 480))
pygame.display.set_caption("Το πρώτο μου παιχνίδι")
''', size=10.5, tag="ΤΑ ΠΡΩΤΑ ΤΡΙΑ ΒΗΜΑΤΑ")
card(s, COL_L, b + 182880, COL_W, "screen",
     "Το **set_mode** επιστρέφει την **επιφάνεια** (Surface) του παραθύρου. Πάνω της ζωγραφίζουμε τα πάντα: **screen.fill(…)**, "
     "**pygame.draw.rect(screen, …)**.", tone="gold")
label(s, COL_R, TOP, COL_RW, "ΤΑ MODULES ΠΟΥ ΘΑ ΧΡΗΣΙΜΟΠΟΙΗΣΟΥΜΕ")
table(s, COL_R, TOP + 283464, [1737360, 3520440], [
    ["Module", "Για"],
    ["pygame.display", "το παράθυρο, flip()"],
    ["pygame.event", "συμβάντα: ✕, πλήκτρα, κλικ"],
    ["pygame.draw", "ορθογώνια, κύκλοι, γραμμές"],
    ["pygame.time", "Clock: σταθερή ταχύτητα"],
    ["pygame.key / mouse", "τι είναι πατημένο τώρα"],
    ["pygame.font", "κείμενο: σκορ, μηνύματα"],
    ["pygame.image · mixer", "εικόνες και ήχοι (Μάθημα 12)"],
    ["pygame.sprite", "ομάδες αντικειμένων (Μάθημα 12)"],
], mono=(0,), row_h=356616, size=10)
footer(s, "ΠΡΟΣΟΧΗ", "Το αρχείο σου **μην** το ονομάσεις **pygame.py**: η Python θα φορτώσει αυτό αντί για τη βιβλιοθήκη.")

# 6 · βήμα 2
s = new(6, step(2, "Ο ΒΡΟΧΟΣ ΤΟΥ ΠΑΙΧΝΙΔΙΟΥ"), "Το game loop: τρία βήματα, ξανά και ξανά", lab=[1])
code(s, COL_L, TOP, COL_W, r'''
import pygame

pygame.init()
screen = pygame.display.set_mode((640, 480))
pygame.display.set_caption("Το πρώτο μου παιχνίδι")

running = True
while running:
    # 1. συμβάντα
    for event in pygame.event.get():
        if event.type == pygame.QUIT:      # το ✕
            running = False

    # 2. ενημέρωση (εδώ τίποτα ακόμα)

    # 3. σχεδίαση
    screen.fill((0, 0, 0))
    pygame.display.flip()              # δείξε το καρέ

pygame.quit()                          # μετά το while!
''', size=10, tag="ΑΣΚΗΣΗ 1 · ΟΛΟΚΛΗΡΟ")
cards(s, COL_R, TOP, COL_RW, [
    ("1 · Συμβάντα", "Το **pygame.event.get()** δίνει ό,τι έγινε από το προηγούμενο καρέ: πλήκτρα, κλικ, το ✕."),
    ("2 · Ενημέρωση", "Αλλάζεις τις μεταβλητές: θέσεις, σκορ, ζωές."),
    ("3 · Σχεδίαση", "Σβήνεις με **fill** και ξαναζωγραφίζεις τα πάντα. Το **flip()** δείχνει το έτοιμο καρέ."),
    ("Συχνό λάθος", "Το **pygame.quit()** μέσα στο for: το while συνεχίζει και ζωγραφίζει σε κλειστό παράθυρο → **pygame.error**.", "gold"),
])
footer(s, "ΧΩΡΙΣ event.get()", "Αν δεν διαβάζεις τα συμβάντα, τα Windows λένε **«Δεν αποκρίνεται»** και το ✕ δεν κάνει τίποτα.")

# 7 · βήμα 3
s = new(7, step(3, "ΧΡΩΜΑΤΑ ΚΑΙ FPS"), "RGB και σταθερή ταχύτητα με Clock", lab=[2])
label(s, COL_L, TOP, COL_W, "ΚΑΘΕ ΧΡΩΜΑ: (ΚΟΚΚΙΝΟ, ΠΡΑΣΙΝΟ, ΜΠΛΕ), 0–255")
y = table(s, COL_L, TOP + 283464, [1737360, 2011680, 1645920], [
    ["Όνομα", "RGB", "Είναι"],
    ["BLACK", "(0, 0, 0)", "όλα σβηστά"],
    ["WHITE", "(255, 255, 255)", "όλα στο φουλ"],
    ["RED", "(255, 0, 0)", "μόνο κόκκινο"],
    ["YELLOW", "(255, 255, 0)", "κόκκινο + πράσινο"],
    ["SKY", "(135, 206, 235)", "γαλάζιο"],
], mono=(0, 1), row_h=338328)
card(s, COL_L, y + 137160, COL_W, "Σταθερές με ΚΕΦΑΛΑΙΑ",
     "Γράψε τα χρώματα **μία φορά** στην αρχή: **SKY = (135, 206, 235)**. Μετά: **screen.fill(SKY)**.", tone="gold")
b = code(s, COL_R, TOP, COL_RW, r'''
clock = pygame.time.Clock()       # πριν το while

while running:
    ...
    pygame.display.flip()
    clock.tick(60)                # ως 60 καρέ / δευτ.
''', size=10.5, tag="ΤΟ ΡΟΛΟΙ")
cards(s, COL_R, b + 182880, COL_RW, [
    ("Γιατί;", "Χωρίς **tick** ο βρόχος τρέχει όσο αντέχει ο υπολογιστής: σε γρήγορο PC το παιχνίδι **πετάει**, σε αργό **σέρνεται**."),
    ("FPS", "Frames Per Second. Στο site φαίνονται πάνω δεξιά στο παράθυρο: «**60 FPS**»."),
])
footer(s, "ΛΑΘΟΣ ΧΡΩΜΑ", "Το **(0, 0, 300)** δίνει ValueError: κάθε αριθμός από **0 έως 255**. Γίνεται και με όνομα: **\"red\"**.")

# 8 · βήμα 4
s = new(8, step(4, "ΣΥΝΤΕΤΑΓΜΕΝΕΣ"), "Το (0, 0) είναι πάνω αριστερά", lab=[3, 5])
b = code(s, COL_L, TOP, COL_W, r'''
screen.fill(SKY)
#                  χρώμα   (x,   y,   πλάτος, ύψος)
pygame.draw.rect(screen, GREEN, (0, 380, 640, 100))
pygame.draw.rect(screen, RED, (250, 250, 140, 130))
pygame.draw.rect(screen, BROWN, (300, 320, 40, 60))
''', size=9.5, tag="ΑΣΚΗΣΗ 3 · ΤΟ ΣΠΙΤΙ")
cards(s, COL_L, b + 182880, COL_W, [
    ("Το y μεγαλώνει προς τα ΚΑΤΩ", "Όχι όπως στα μαθηματικά! Το **y = 380** είναι κοντά στο κάτω μέρος ενός παραθύρου ύψους 480."),
    ("Η σειρά μετράει", "Ό,τι σχεδιάζεις **μετά** μπαίνει **από πάνω**. Η πόρτα μετά τον τοίχο, αλλιώς δεν φαίνεται.", "gold"),
])
pic(s, "03_house", COL_R + 228600, TOP, 4572000, tag="Η ΟΘΟΝΗ ΣΤΟ SITE")
footer(s, "ΘΥΜΗΣΟΥ", "Ορθογώνιο = **(x, y, πλάτος, ύψος)**, όπου (x, y) η **πάνω αριστερή** γωνία. Το ίδιο θα είναι και το **pygame.Rect**.")

# 9 · βήμα 5
s = new(9, step(5, "ΣΧΗΜΑΤΑ"), "Κύκλοι, γραμμές, πολύγωνα", lab=[4, 5])
table(s, L, TOP, [5303520, 4114800], [
    ["Γράφω", "Σχεδιάζει"],
    ["pygame.draw.rect(screen, c, (x, y, w, h))", "ορθογώνιο"],
    ["pygame.draw.rect(screen, c, (x, y, w, h), 3)", "μόνο περίγραμμα πάχους 3"],
    ["pygame.draw.circle(screen, c, (cx, cy), r)", "κύκλο: κέντρο και ακτίνα"],
    ["pygame.draw.line(screen, c, (x1, y1), (x2, y2), 2)", "γραμμή"],
    ["pygame.draw.polygon(screen, c, [(x1, y1), …])", "πολύγωνο από κορυφές"],
    ["pygame.draw.ellipse(screen, c, (x, y, w, h))", "έλλειψη μέσα στο ορθογώνιο"],
], mono=(0,), row_h=338328, size=10)
pic(s, "04_snowman", 9692640, TOP, 1801368)
pic(s, "05_flag", 9692640, TOP + 1417320, 1801368)
b = code(s, L, 4434840, 6035040, r'''
for i in range(9):                      # Άσκηση 5: 9 λωρίδες
    if i % 2 == 0:
        color = BLUE
    else:
        color = WHITE
    pygame.draw.rect(screen, color, (0, i * 30, 405, 30))
''', size=9.5)
card(s, 6766560, 4434840, R - 6766560, "Ο χιονάνθρωπος (Άσκηση 4)",
     "Τρεις κύκλοι με το ίδιο **cx = 320**: τα κέντρα ανεβαίνουν (340 → 240 → 170) και οι ακτίνες μικραίνουν (60 → 45 → 30).", tone="gold", h=1371600)
footer(s, "ΤΟ for ΖΩΓΡΑΦΙΖΕΙ", "Επαναλαμβανόμενα σχέδια (λωρίδες, πλακάκια, αστέρια) = **for** με το **i** μέσα στις συντεταγμένες.")

# 10 · βήμα 6
s = new(10, step(6, "ΚΙΝΗΣΗ"), "Κάθε καρέ, λίγο πιο δίπλα", lab=[6])
b = code(s, COL_L, TOP, COL_W, r'''
x = 0                                   # πριν το while
while running:
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False

    x = x + 4                           # ενημέρωση
    if x > 640:                         # βγήκε δεξιά;
        x = -50                         # ξανά από αριστερά

    screen.fill((0, 0, 0))              # σβήσε το παλιό καρέ
    pygame.draw.rect(screen, RED, (x, 215, 50, 50))
    pygame.display.flip()
    clock.tick(60)
''', size=10, tag="ΑΣΚΗΣΗ 6 · ΤΟ ΤΕΤΡΑΓΩΝΟ ΠΟΥ ΤΡΕΧΕΙ")
pic(s, "07_trail", COL_R, TOP, 2560320, tag="ΧΩΡΙΣ fill: «ΟΥΡΑ»")
cards(s, COL_R + 2697480, TOP + 283464, COL_RW - 2697480, [
    ("Γιατί fill;", "Το παράθυρο **θυμάται** το προηγούμενο καρέ. Αν δεν το σβήσεις, το σχήμα αφήνει «ουρά»."),
])
card(s, COL_R, TOP + 2560320, COL_RW, "Ταχύτητα = pixel ανά καρέ",
     "**x = x + 4** με **tick(60)** σημαίνει 240 pixel το δευτερόλεπτο. Θες πιο γρήγορα; Μεγάλωσε το 4, όχι το 60.", tone="gold")
footer(s, "Η ΣΕΙΡΑ", "**Ενημέρωση πρώτα, σχεδίαση μετά.** Η μεταβλητή x ζει **έξω** από τον βρόχο, αλλιώς ξαναγίνεται 0 σε κάθε καρέ.")

# 11 · βήμα 7
s = new(11, step(7, "ΑΝΑΠΗΔΗΣΗ"), "Η μπάλα αλλάζει κατεύθυνση", lab=[7])
b = code(s, COL_L, TOP, COL_W, r'''
x, y = 100, 100
dx, dy = 5, 4                     # ταχύτητα: δεξιά και κάτω

while running:
    ...
    x += dx
    y += dy
    if x - 20 < 0 or x + 20 > 640:     # αριστερός / δεξιός τοίχος
        dx = -dx
    if y - 20 < 0 or y + 20 > 480:     # ταβάνι / πάτωμα
        dy = -dy

    screen.fill((0, 0, 0))
    pygame.draw.circle(screen, YELLOW, (x, y), 20)
''', size=10, tag="ΑΣΚΗΣΗ 7 · Η ΜΠΑΛΑ ΠΟΥ ΑΝΑΠΗΔΑ")
pic(s, "07_ball", COL_R, TOP, 2560320)
cards(s, COL_R + 2697480, TOP, COL_RW - 2697480, [
    ("dx = -dx", "Το **5** γίνεται **-5**: η μπάλα πάει αριστερά. Στον άλλο τοίχο ξαναγίνεται 5."),
])
card(s, COL_R, TOP + 2103120, COL_RW, "Γιατί ± 20;",
     "Το (x, y) είναι το **κέντρο**. Η μπάλα ακουμπά τον δεξιό τοίχο όταν **x + ακτίνα** φτάσει το 640, όχι όταν φτάσει το x.", tone="gold")
footer(s, "ΘΥΜΑΣΑΙ;", "Το **dx, dy** είναι ο **Vector2D** του Μαθήματος 10: η ταχύτητα. Το Pygame έχει και έτοιμο: **pygame.Vector2(5, 4)**.")

# 12 · βήμα 8
s = new(12, step(8, "ΣΥΜΒΑΝΤΑ"), "Πάτησα ένα πλήκτρο: KEYDOWN", lab=[8])
b = code(s, COL_L, TOP, COL_W, r'''
COLORS = [(255, 255, 255), (255, 80, 80),
          (80, 200, 120), (80, 120, 255)]
index = 0

while running:
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False
        elif event.type == pygame.KEYDOWN:
            if event.key == pygame.K_SPACE:
                index = (index + 1) % len(COLORS)

    screen.fill(COLORS[index])
''', size=10, tag="ΑΣΚΗΣΗ 8 · ΑΛΛΑΖΩ ΧΡΩΜΑ ΜΕ ΤΟ SPACE")
label(s, COL_R, TOP, COL_RW, "ΤΑ ΣΥΜΒΑΝΤΑ ΚΑΙ ΤΙ ΚΟΥΒΑΛΑΝΕ")
y = table(s, COL_R, TOP + 283464, [2286000, 2971800], [
    ["event.type", "Ιδιότητες"],
    ["pygame.QUIT", "(πατήθηκε το ✕)"],
    ["pygame.KEYDOWN", "event.key, event.unicode"],
    ["pygame.KEYUP", "event.key"],
    ["pygame.MOUSEBUTTONDOWN", "event.pos, event.button"],
    ["pygame.MOUSEMOTION", "event.pos, event.rel"],
], mono=(0, 1), size=10)
card(s, COL_R, y + 137160, COL_RW, "Ονόματα πλήκτρων",
     "**K_LEFT · K_RIGHT · K_UP · K_DOWN · K_SPACE · K_RETURN · K_ESCAPE · K_a … K_z · K_0 … K_9**", tone="gold")
footer(s, "ΜΙΑ ΦΟΡΑ", "Το KEYDOWN έρχεται **μία φορά ανά πάτημα**, όσο κι αν κρατάς το πλήκτρο. Ιδανικό για άλμα, πυροβολισμό, παύση.")

# 13 · βήμα 9
s = new(13, step(9, "ΣΥΝΕΧΗΣ ΚΙΝΗΣΗ"), "Κρατάω πατημένο: key.get_pressed()", lab=[9])
b = code(s, COL_L, TOP, COL_W, r'''
player = pygame.Rect(300, 220, 40, 40)

while running:
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False

    keys = pygame.key.get_pressed()      # ΟΛΑ τα πλήκτρα, τώρα
    if keys[pygame.K_LEFT]:
        player.x -= 5
    if keys[pygame.K_RIGHT]:
        player.x += 5
    if keys[pygame.K_UP]:
        player.y -= 5
    if keys[pygame.K_DOWN]:
        player.y += 5
    player.clamp_ip(screen.get_rect())   # μέσα στο παράθυρο

    screen.fill((0, 0, 0))
    pygame.draw.rect(screen, BLUE, player)
''', size=9.5, tag="ΑΣΚΗΣΗ 9 · ΚΙΝΗΣΗ ΜΕ ΤΑ ΒΕΛΑΚΙΑ")
table(s, COL_R, TOP, [1463040, 1874520, 1920240], [
    ["", "KEYDOWN", "get_pressed()"],
    ["Πότε", "τη στιγμή του πατήματος", "όσο είναι πατημένο"],
    ["Πού", "μέσα στο for event", "έξω από το for"],
    ["Για", "άλμα, παύση, μενού", "κίνηση, ρακέτα"],
], size=10, row_h=393192)
cards(s, COL_R, TOP + 1828800, COL_RW, [
    ("Τέσσερα if, όχι elif", "Με elif δεν κινείσαι **διαγώνια**: το ↑ μαζί με το → θα έπαιρνε μόνο το πρώτο."),
    ("clamp_ip", "«Σπρώχνει» το Rect ξανά μέσα στο παράθυρο. Το **_ip** σημαίνει in place: αλλάζει το ίδιο το player.", "gold"),
])
footer(s, "ΣΤΟ SITE", "Κάνε **κλικ στο παράθυρο** πριν πατήσεις βελάκια: αλλιώς τα πλήκτρα πάνε στον επεξεργαστή κώδικα.")

# 14 · βήμα 10
s = new(14, step(10, "ΠΟΝΤΙΚΙ"), "Κλικ, θέση και κουμπιά του ποντικιού", lab=[10])
b = code(s, COL_L, TOP, COL_W, r'''
dots = []

while running:
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False
        elif event.type == pygame.MOUSEBUTTONDOWN:
            if event.button == 1:            # αριστερό
                dots.append(event.pos)
            elif event.button == 3:          # δεξί
                dots.clear()

    screen.fill((255, 255, 255))
    for pos in dots:
        pygame.draw.circle(screen, PINK, pos, 10)
''', size=10, tag="ΑΣΚΗΣΗ 10 · ΖΩΓΡΑΦΙΖΩ ΜΕ ΤΟ ΠΟΝΤΙΚΙ")
pic(s, "10_dots", COL_R, TOP, 2560320)
table(s, COL_R + 2697480, TOP, [1188720, COL_RW - 2697480 - 1188720], [
    ["button", "Είναι"],
    ["1", "αριστερό"],
    ["2", "ροδέλα"],
    ["3", "δεξί"],
    ["4 · 5", "ροδέλα πάνω · κάτω"],
], mono=(0,), size=10, row_h=338328)
card(s, COL_R, TOP + 2286000, COL_RW, "Πού είναι το ποντίκι τώρα;",
     "**pygame.mouse.get_pos()** → (x, y), σε κάθε καρέ, χωρίς κλικ. **pygame.mouse.get_pressed()** → (αριστερό, μεσαίο, δεξί).", tone="gold")
footer(s, "Η ΛΙΣΤΑ ΘΥΜΑΤΑΙ", "Κάθε καρέ σβήνει με fill, γι' αυτό τα κλικ μπαίνουν σε **λίστα** και ζωγραφίζονται **όλα** ξανά σε κάθε καρέ.")

# 15 · βήμα 11
s = new(15, step(11, "ΚΕΙΜΕΝΟ"), "Σκορ και μηνύματα στην οθόνη", lab=[11])
b = code(s, COL_L, TOP, COL_W, r'''
font = pygame.font.SysFont(None, 48)    # μία φορά, πριν το while
clicks = 0

while running:
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False
        elif event.type == pygame.MOUSEBUTTONDOWN and event.button == 1:
            clicks += 1

    screen.fill((40, 40, 60))
    text = font.render(f"Κλικ: {clicks}", True, WHITE)
    screen.blit(text, (20, 20))         # «κόλλα» το στο (20, 20)
''', size=9.5, tag="ΑΣΚΗΣΗ 11 · ΜΕΤΡΗΤΗΣ ΚΛΙΚ")
cards(s, COL_R, TOP, COL_RW, [
    ("render → Surface", "Το **font.render(κείμενο, True, χρώμα)** φτιάχνει μια **εικόνα** με το κείμενο. Το True = λείες γραμμές."),
    ("blit = «κόλλα»", "Το **screen.blit(εικόνα, (x, y))** κολλά την εικόνα πάνω στο screen. Έτσι θα μπουν και οι εικόνες στο Μάθημα 12."),
    ("Στο κέντρο", "**screen.blit(text, text.get_rect(center=(320, 240)))**: το get_rect φτιάχνει Rect στο μέγεθος του κειμένου.", "gold"),
])
footer(s, "None", "Το **SysFont(None, 48)** παίρνει την προεπιλεγμένη γραμματοσειρά. Με όνομα: **SysFont(\"arial\", 32)**.")

# 16 · βήμα 12
s = new(16, step(12, "ΣΥΓΚΡΟΥΣΕΙΣ"), "Rect: colliderect και collidepoint", lab=[12, 13])
b = code(s, COL_L, TOP, COL_W, r'''
player = pygame.Rect(50, 220, 40, 40)
coin = pygame.Rect(SPOTS[0], (20, 20))

# κάθε καρέ, μετά την κίνηση:
if player.colliderect(coin):           # ακουμπάνε;
    score += 1
    coin.topleft = SPOTS[score % len(SPOTS)]

# κουμπί: είναι το κλικ μέσα;
if button.collidepoint(event.pos):
    presses += 1
''', size=10, tag="ΑΣΚΗΣΕΙΣ 12–13")
label(s, COL_L, b + 182880, COL_W, "ΧΡΗΣΙΜΕΣ ΙΔΙΟΤΗΤΕΣ ΤΟΥ RECT (ΑΛΛΑΖΟΥΝ ΚΑΙ ΜΕ =)")
table(s, COL_L, b + 466344, [2743200, 2651760], [
    ["Ιδιότητα", "Τι είναι"],
    ["x, y, width, height", "τα τέσσερα νούμερα"],
    ["left, right, top, bottom", "οι πλευρές"],
    ["center, topleft", "σημεία (x, y)"],
], mono=(0,), size=10, row_h=320040)
pic(s, "13_coins", COL_R, TOP, 2560320)
pic(s, "12_button", COL_R + 2697480, TOP, COL_RW - 2697480)
cards(s, COL_R, TOP + 2103120, COL_RW, [
    ("colliderect(άλλο)", "True αν **δύο ορθογώνια** επικαλύπτονται. Για παίκτη και νόμισμα, μπάλα και ρακέτα."),
    ("collidepoint((x, y))", "True αν **ένα σημείο** είναι μέσα. Για κλικ σε κουμπί, ποντίκι από πάνω.", "gold"),
])
footer(s, "ΚΥΚΛΟΣ;", "Για τη μπάλα φτιάχνεις το Rect γύρω της: **pygame.Rect(x - r, y - r, 2 * r, 2 * r)**. Αρκεί για τα περισσότερα παιχνίδια.")

# 17 · ο παίκτης ως κλάση
s = new(17, "ΑΠΟ ΤΑ ΜΑΘΗΜΑΤΑ 9–10", "Ο παίκτης ως κλάση", lab=[14, 15])
code(s, COL_L, TOP, COL_W, r'''
class Player:
    def __init__(self, x, y):
        self.rect = pygame.Rect(x, y, 40, 40)
        self.speed = 5
        self.color = (0, 200, 255)

    def update(self, keys):
        if keys[pygame.K_LEFT]:
            self.rect.x -= self.speed
        if keys[pygame.K_RIGHT]:
            self.rect.x += self.speed
        if keys[pygame.K_UP]:
            self.rect.y -= self.speed
        if keys[pygame.K_DOWN]:
            self.rect.y += self.speed
        self.rect.clamp_ip(pygame.Rect(0, 0, 640, 480))

    def draw(self, surface):
        pygame.draw.rect(surface, self.color, self.rect)
''', size=9.5, tag="ΑΣΚΗΣΗ 14 · Η ΚΛΑΣΗ")
b = code(s, COL_R, TOP, COL_RW, r'''
player = Player(300, 220)

while running:
    ...
    player.update(pygame.key.get_pressed())
    screen.fill((0, 0, 0))
    player.draw(screen)
''', size=10, tag="Ο ΒΡΟΧΟΣ ΓΙΝΕΤΑΙ ΜΙΚΡΟΣ")
cards(s, COL_R, b + 182880, COL_RW, [
    ("update() και draw()", "Η **update** αλλάζει την κατάσταση, η **draw** ζωγραφίζει. Το ίδιο ζευγάρι θα έχουν **όλα** τα αντικείμενα του παιχνιδιού."),
    ("Πολλά αντικείμενα", "Άσκηση 15: λίστα από μπάλες, **for ball in balls: ball.update(); ball.draw(screen)**. Πολυμορφισμός στην πράξη!", "gold"),
])
footer(s, "ΜΑΘΗΜΑ 12", "Το **pygame.sprite.Sprite** είναι ακριβώς αυτό: κλάση με **image**, **rect** και **update()**, και κληρονομείς από αυτήν.")

# 18 · οι ασκήσεις
s = new(18, "ΕΡΓΑΣΤΗΡΙΟ", "Οι 17 ασκήσεις, βήμα-βήμα")
lab_overview(s, [
    (1, "Το πρώτο παράθυρο", "Εύκολο", "5, 6"), (2, "Χρώματα RGB και 60 FPS", "Εύκολο", "7"),
    (3, "Συντεταγμένες: το σπίτι", "Εύκολο", "8"), (4, "Ο χιονάνθρωπος", "Εύκολο", "9"),
    (5, "Η ελληνική σημαία", "Εύκολο", "8, 9"), (6, "Το τετράγωνο που τρέχει", "Εύκολο", "10"),
    (7, "Η μπάλα που αναπηδά", "Εύκολο", "11"), (8, "Αλλάζω χρώμα με το Space", "Εύκολο", "12"),
    (9, "Κίνηση με τα βελάκια", "Μέτριο", "13"), (10, "Ζωγραφίζω με το ποντίκι", "Μέτριο", "14"),
    (11, "Μετρητής κλικ με κείμενο", "Μέτριο", "15"), (12, "Το κουμπί", "Μέτριο", "16"),
    (13, "Μάζεψε τα νομίσματα", "Μέτριο", "16"), (14, "Ο παίκτης ως κλάση", "Δύσκολο", "17"),
    (15, "Πολλές μπάλες", "Δύσκολο", "17, 19"), (16, "Pong για έναν", "Ο στόχος", "11, 13, 16, 20"),
    (17, "Χιονόπτωση", "Για το σπίτι", "10, 21"),
])
footer(s, "ΣΤΟ SITE", "Εργαστήριο → **Μάθημα 11**. Ο έλεγχος **παίζει** το παιχνίδι σου: πατά βελάκια, κάνει κλικ, πατά ✕, και κοιτά τι ζωγράφισες.")

# 19 · πολλές μπάλες
s = new(19, "ΕΡΓΑΣΤΗΡΙΟ · ΔΥΣΚΟΛΟ", "Πολλές μπάλες", lab=[15])
code(s, L, TOP, 6035040, r'''
class Ball:
    def __init__(self, x, y, dx, dy, color):
        self.x = x
        self.y = y
        self.dx = dx
        self.dy = dy
        self.color = color
        self.radius = 15

    def update(self):
        self.x += self.dx
        self.y += self.dy
        if self.x - self.radius < 0 or self.x + self.radius > 640:
            self.dx = -self.dx
        if self.y - self.radius < 0 or self.y + self.radius > 480:
            self.dy = -self.dy

    def draw(self, surface):
        pygame.draw.circle(surface, self.color, (self.x, self.y), self.radius)
''', bar=GOLD, size=9.5, tag="ΛΥΣΗ · ΔΟΚΙΜΑΣΕ ΠΡΩΤΑ ΜΟΝΟΣ/Η ΣΟΥ", tag_color=GOLD)
b = code(s, 6876288, TOP, 4617720, r'''
for event in pygame.event.get():
    if event.type == pygame.QUIT:
        running = False
    elif event.type == pygame.MOUSEBUTTONDOWN:
        x, y = event.pos
        balls.append(Ball(x, y, 3, -3, WHITE))

screen.fill((0, 0, 0))
for ball in balls:
    ball.update()
    ball.draw(screen)
''', size=9, tag="ΣΤΟΝ ΒΡΟΧΟ")
pic(s, "15_balls", 6876288, b + 137160, 2286000)
footer(s, "ΑΠΟ ΠΟΙΑ ΒΗΜΑΤΑ", "**7** αναπήδηση · **10** κλικ και event.pos · **διαφάνεια 17** update() και draw(). Κάθε μπάλα θυμάται τη δική της ταχύτητα.")

# 20 · pong
s = new(20, "ΕΡΓΑΣΤΗΡΙΟ · Ο ΣΤΟΧΟΣ", "Pong για έναν", lab=[16])
code(s, L, TOP, 6035040, r'''
paddle = pygame.Rect(270, 450, 100, 15)
x, y = 320, 100
dx, dy = 4, 4
score = 0
game_over = False
while running:
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False

    if not game_over:
        keys = pygame.key.get_pressed()
        if keys[pygame.K_LEFT]:
            paddle.x -= 7
        if keys[pygame.K_RIGHT]:
            paddle.x += 7
        paddle.clamp_ip(screen.get_rect())

        x += dx
        y += dy
        if x - 10 < 0 or x + 10 > 640:
            dx = -dx
        if y - 10 < 0:
            dy = -dy

        ball = pygame.Rect(x - 10, y - 10, 20, 20)
        if dy > 0 and ball.colliderect(paddle):
            dy = -dy
            score += 1
        if y - 10 > 480:
            game_over = True
''', bar=GOLD, size=8, tag="ΛΥΣΗ · ΔΟΚΙΜΑΣΕ ΠΡΩΤΑ ΜΟΝΟΣ/Η ΣΟΥ", tag_color=GOLD)
b = code(s, 6876288, TOP, 4617720, r'''
screen.fill((0, 0, 0))
pygame.draw.rect(screen, WHITE, paddle)
pygame.draw.circle(screen, YELLOW, (x, y), 10)
text = font.render(f"Σκορ: {score}", True, WHITE)
screen.blit(text, (10, 10))
if game_over:
    over = big.render("Game Over", True, YELLOW)
    screen.blit(over, over.get_rect(center=(320, 240)))
pygame.display.flip()
clock.tick(60)
''', size=8.5, tag="Η ΣΧΕΔΙΑΣΗ")
pic(s, "16_pong", 6876288, b + 137160, 2286000)
cards(s, 9281160, b + 137160, R - 9281160, [
    ("dy > 0", "Μόνο όταν **πέφτει**: αλλιώς κολλά πάνω στη ρακέτα.", "gold"),
], gap=0)
footer(s, "ΑΠΟ ΠΟΙΑ ΒΗΜΑΤΑ", "**7** αναπήδηση · **9** get_pressed και clamp_ip · **11** κείμενο · **12** colliderect. Επόμενο επίπεδο: ζωές και πιο γρήγορη μπάλα.")

# 21 · στο σπίτι
s = new(21, "ΓΙΑ ΤΟ ΣΠΙΤΙ", "Στον υπολογιστή σου, και χιονόπτωση", lab=[17])
b = code(s, COL_L, TOP, COL_W, r'''
pip install pygame
python -m pip install pygame      # αν το pip δεν βρεθεί
python paixnidi.py
»pygame 2.6.1 (SDL 2.28.4, Python 3.12.7)
»Hello from the pygame community.
''', size=10, tag="1 · ΤΡΕΞΕ ΤΟ .py ΠΟΥ ΚΑΤΕΒΑΣΕΣ")
cards(s, COL_L, b + 182880, COL_W, [
    ("Στο VS Code", "Άνοιξε το αρχείο και πάτα **▶ Run Python File**. Το παράθυρο ανοίγει χωριστά, όπως στο site."),
    ("Δεν αποκρίνεται;", "Λείπει το **for event in pygame.event.get()** ή το **pygame.QUIT**. Κλείσ' το από το τερματικό με **Ctrl+C**.", "gold"),
])
b = code(s, COL_R, TOP, COL_RW, r'''
flakes = []
for i in range(100):
    flakes.append([random.randint(0, 640),
                   random.randint(0, 480),
                   random.randint(1, 3)])      # [x, y, speed]

# κάθε καρέ:
for f in flakes:
    f[1] += f[2]
    if f[1] > 480:
        f[1] = 0
        f[0] = random.randint(0, 640)
''', size=9.5, tag="2 · ΑΣΚΗΣΗ 17 · ΧΙΟΝΟΠΤΩΣΗ (ΤΟ ΜΙΣΟ)")
pic(s, "17_snow", COL_R, b + 137160, 2286000)
card(s, COL_R + 2423160, b + 137160, COL_RW - 2423160, "Το υπόλοιπο",
     "Ζωγράφισε κάθε νιφάδα: λευκός κύκλος με **ακτίνα speed**. Οι γρήγορες φαίνονται πιο κοντά!", tone="gold", h=1691640)
footer(s, "ΙΔΕΑ", "Βάλε τον χιονάνθρωπο της Άσκησης 4 **μπροστά** στο χιόνι: σχεδίασέ τον **μετά** τις νιφάδες.")

# 22 · σύνοψη
s = new(22, "ΣΥΝΟΨΗ", "Τι κρατάμε")
table(s, L, TOP, [2743200, 4206240], [
    ["Θέλω να…", "Γράφω"],
    ["ανοίξω παράθυρο", "pygame.display.set_mode((640, 480))"],
    ["κλείνει με το ✕", "if event.type == pygame.QUIT:"],
    ["δείξω το καρέ", "pygame.display.flip()"],
    ["σταθερή ταχύτητα", "clock.tick(60)"],
    ["ζωγραφίσω", "pygame.draw.rect / circle / line"],
    ["ένα πάτημα", "event.type == pygame.KEYDOWN"],
    ["κρατάω πατημένο", "pygame.key.get_pressed()"],
    ["κλικ", "MOUSEBUTTONDOWN · event.pos"],
    ["κείμενο", "font.render(…) και screen.blit(…)"],
    ["σύγκρουση", "rect.colliderect · rect.collidepoint"],
], mono=(1,), row_h=356616, size=10)
cards(s, 7790688, TOP, 3703320, [
    ("Ο χρυσός κανόνας", "Κάθε καρέ: **συμβάντα → ενημέρωση → σχεδίαση → flip → tick**. Όλο το παιχνίδι χωράει σε αυτά τα πέντε."),
    ("Επόμενη φορά · Δευ 21/12", "**Pygame ΙΙ**: sprites, εικόνες και ήχοι, και ένα χριστουγεννιάτικο παιχνίδι: **«Μάζεψε τα δώρα»**.", "gold"),
])
footer(s, "ΓΙΑ ΤΟ ΣΠΙΤΙ", "Άσκηση **17**: χιονόπτωση. Και **pip install pygame**, για να τρέξεις τα παιχνίδια σου στον υπολογιστή σου.")

finish("Μάθημα11_Pygame_I.pptx", 22)
