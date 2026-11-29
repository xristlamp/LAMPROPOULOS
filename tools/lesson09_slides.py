# Φτιάχνει τις διαφάνειες του Μαθήματος 9 (Κλάσεις και αντικείμενα), σταδιακή έκδοση.
# Χρήση:  py tools\lesson09_slides.py   → Desktop\ΣΑΕΚ_GLYFADA\Μάθημα09_Κλάσεις_και_αντικείμενα.pptx
# Μετά: tools\convert.ps1 για PDF. Αν αλλάξει η σειρά των διαφανειών, διόρθωσε το REFS στο pylab.js.
import slides_kit as K
from slides_kit import *

# χρωματισμός: όπως στο Μάθημα 8 ('...', f"...", \" μέσα σε κείμενο) + class / is
K.TOK = re.compile(r'''(#.*$)|([rfb]?(?:"""|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'))|([^\W\d]\w*)|(\s+)|(.)''')
K.KW |= {"class", "is"}
K.BI |= {"type", "isinstance", "repr"}

start("python-05-arxeia.pptx")       # παίρνει την 1η διαφάνεια και το θέμα από το Μάθημα 5
K.STEPS = 13
title_slide("ΜΑΘΗΜΑ 9 ΑΠΟ 15 · ΥΠΟΕΝΟΤΗΤΑ 2.3.Γ.5",
            "Κλάσεις και αντικείμενα",
            "Φτιάχνω τους δικούς μου τύπους: δεδομένα και συμπεριφορά μαζί",
            "Θεωρία σε 13 μικρά βήματα + 18 ασκήσεις στο εργαστήριο          Διάρκεια: 4 ώρες (3η–6η)          23 διαφάνειες",
            "Προγραμματισμός Εφαρμογών Διαδικτύου & Παιχνιδιών (Python, Pygame) · Γ΄ εξάμηνο · Δευτέρα 30/11/2026")

# 2 · στόχοι
s = new(2, "ΣΤΟΧΟΙ", "Τι θα ξέρεις στο τέλος")
goals = [
    "Να βλέπεις ένα πρόγραμμα ως **αντικείμενα** με **κατάσταση** και **συμπεριφορά**.",
    "Να γράφεις μια **κλάση** με **__init__** και να φτιάχνεις από αυτήν όσα **αντικείμενα** θέλεις.",
    "Να γράφεις **μεθόδους** που διαβάζουν και αλλάζουν το **self**.",
    "Να ξεχωρίζεις ιδιότητες **αντικειμένου** από ιδιότητες **κλάσης** και να γράφεις **__str__ / __repr__**.",
    "Να κρατάς **πολλά αντικείμενα** σε λίστες και να τα βάζεις να **συνεργάζονται**.",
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
     "Η θεωρία είναι χωρισμένη σε **13 μικρά βήματα**. Κάθε βήμα έχει πάνω δεξιά την ετικέτα **ΣΤΟ ΕΡΓΑΣΤΗΡΙΟ** "
     "με τον αριθμό της άσκησης στο site.\n**Διαβάζεις τη διαφάνεια → λύνεις την άσκηση → πας στο επόμενο βήμα.**", h=1600200)
card(s, COL_R - 91440, y, COL_RW + 91440, "Από το εύκολο στο δύσκολο",
     "Ασκήσεις **1–8**: εύκολες, μία ιδέα τη φορά.\n"
     "Ασκήσεις **9–14**: μέτριες, ειδικές μέθοδοι, λίστες, C++.\n"
     "**15–16** δύσκολες, **17** ο στόχος: μπάλες που αναπηδούν. Η **18** είναι για το σπίτι.", tone="gold", h=1600200)
footer(s, "ΑΠΟ ΤΗ C++", "Κλάσεις ξέρεις ήδη από το Β΄ εξάμηνο. Σήμερα τις γράφεις **πιο σύντομα**: χωρίς τύπους, χωρίς αρχεία .h.")

# 3 · ζέσταμα
s = new(3, "ΖΕΣΤΑΜΑ", "Θυμάσαι από το Μάθημα 8;")
y = prompt(s, L, TOP, W, "Πέντε γρήγορες ερωτήσεις, 5 λεπτά. Τι εμφανίζει κάθε γραμμή; Πρώτα σκέψου, μετά δες τη λύση.")
label(s, L, y + 182880, 3000000, "ΛΥΣΗ", GOLD)
code(s, L, y + 457200, 2834640, r'''
s = "Python"
name = "  άννα "
''', size=10.5)
table(s, L + 3017520, y + 457200, [2651760, 1371600, 1463040], [
    ["Κλήση", "Εμφανίζει", "Γιατί"],
    ["print(s[::-1])", "nohtyP", "ανάποδα"],
    ["print(s[1:4])", "yth", "θέσεις 1, 2, 3"],
    ["print(name.strip().title())", "Άννα", "**αλυσίδα μεθόδων**"],
    ['print("a;b".split(";"))', "['a', 'b']", "λίστα"],
    ['print(f"{7:03d}")', "007", "μηδενικά μπροστά"],
], mono=(0, 1))
card(s, 9235440, y + 457200, R - 9235440, "Σήμερα",
     "Το **name.strip()** καλεί μια **μέθοδο** του name. Σήμερα φτιάχνεις **δικά σου** αντικείμενα.", tone="gold", h=1737360)
footer(s, "ΣΥΝΔΕΣΗ", "Κάθε str ξέρει **upper, split, strip…**. Αυτό είναι ένα αντικείμενο: **δεδομένα + μέθοδοι** μαζί.")

# 4 · το σχέδιο
s = new(4, "ΤΟ ΣΧΕΔΙΟ", "Από το σχέδιο στα αντικείμενα")
b1 = code(s, COL_L, TOP, COL_W, r'''
class Ball:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def move(self, dx):
        self.x = self.x + dx
''', size=10.5, tag="1 · Η ΚΛΑΣΗ (ΤΟ ΣΧΕΔΙΟ)")
b2 = code(s, COL_R, TOP, COL_RW, r'''
a = Ball(2, 3)
b = Ball(10, 5)
a.move(4)
print(a.x, b.x)
»6 10
''', size=10.5, tag="2 · ΤΑ ΑΝΤΙΚΕΙΜΕΝΑ")
y = max(b1, b2) + 228600
card(s, COL_L, y, COL_W, "Ώρες 1–2 · μαζί", "Τα **13 βήματα** με live coding. Μετά από κάθε βήμα δοκιμάζεις την άσκησή του.", h=1188720)
card(s, COL_R, y, COL_RW, "Ώρες 3–4 · εσύ", "Τελειώνεις τις ασκήσεις και φτάνεις ως τον **λογαριασμό με ιστορικό**, το **βαθμολόγιο** και τις **μπάλες που αναπηδούν**.", tone="gold", h=1188720)
footer(s, "ΤΑ ΒΗΜΑΤΑ", "**1–4**: κλάση και αντικείμενο. **5–7**: μέθοδοι. **8–10**: ιδιότητες κλάσης, __str__, __repr__. **11–13**: πολλά μαζί, C++.")

# 5 · βήμα 1
s = new(5, step(1, "ΑΝΤΙΚΕΙΜΕΝΑ"), "Τα χρησιμοποιείς ήδη", lab=[1])
code(s, COL_L, TOP, COL_W, r'''
name = "Άννα"
print(type(name).__name__)
»str
print(name.upper())          # μέθοδος του str
»ΆΝΝΑ

scores = [12, 7, 18]
scores.sort()                # μέθοδος της λίστας
print(type(scores).__name__, scores)
»list [7, 12, 18]

print(type(5).__name__, type(2.5).__name__)
»int float
''', size=10.5)
label(s, COL_R, TOP, COL_RW, "Ο ΚΟΣΜΟΣ ΩΣ ΑΝΤΙΚΕΙΜΕΝΑ")
y = table(s, COL_R, TOP + 283464, [1371600, 1965960, 1920240], [
    ["Αντικείμενο", "Κατάσταση", "Συμπεριφορά"],
    ["Παίκτης", "όνομα, σκορ, ζωές", "κινείται, χάνει ζωή"],
    ["Λογαριασμός", "κάτοχος, υπόλοιπο", "κατάθεση, ανάληψη"],
    ["Μπάλα", "x, y, ταχύτητα", "κινείται, αναπηδά"],
])
cards(s, COL_R, y + 182880, COL_RW, [
    ("Αντικείμενο = κατάσταση + συμπεριφορά", "Η **κατάσταση** είναι τα δεδομένα του (**ιδιότητες**). Η **συμπεριφορά** είναι όσα ξέρει να κάνει (**μέθοδοι**)."),
    ("Ο κανόνας του σχεδιασμού", "**Ουσιαστικά** → κλάσεις και ιδιότητες. **Ρήματα** → μέθοδοι.", "gold"),
])
footer(s, "ΣΤΗΝ PYTHON", "**Όλα** είναι αντικείμενα: κείμενα, λίστες, αριθμοί, ακόμα και οι συναρτήσεις.")

# 6 · βήμα 2
s = new(6, step(2, "ΚΛΑΣΗ ΚΑΙ ΑΝΤΙΚΕΙΜΕΝΟ"), "Το σχέδιο και τα αντικείμενα", lab=[2])
code(s, COL_L, TOP, COL_W, r'''
class Book:                  # το σχέδιο
    pass

b1 = Book()                  # ένα αντικείμενο
b2 = Book()                  # κι άλλο ένα
b1.title = "Ζορμπάς"
b2.title = "Η Φόνισσα"

print(b1.title, "|", b2.title)
»Ζορμπάς | Η Φόνισσα
print(type(b1).__name__, b1 is b2)
»Book False

b3 = Book()
print(b3.title)
»AttributeError: 'Book' object has no attribute 'title'
''', size=10)
cards(s, COL_R, TOP, COL_RW, [
    ("Κλάση = σχέδιο", "Περιγράφει **τι είδους** αντικείμενα φτιάχνουμε. Από ένα σχέδιο βγαίνουν **όσα αντικείμενα θέλεις**."),
    ("Αντικείμενο = ένα «κομμάτι»", "Φτιάχνεται με **Book()**, σαν να καλείς συνάρτηση. Το καθένα είναι **ξεχωριστό**: b1 is b2 → False."),
    ("Το πρόβλημα", "Τις ιδιότητες τις έβαλες **με το χέρι**, μία-μία. Ξέχασες μία; **AttributeError**. Η λύση στο βήμα 3.", "gold"),
])
footer(s, "ΟΝΟΜΑΤΑ", "Κλάσεις με **κεφαλαίο** σε κάθε λέξη (Book, BankAccount). Αντικείμενα και μεταβλητές με πεζά (b1, my_book).")

# 7 · βήμα 3
s = new(7, step(3, "__init__ ΚΑΙ self"), "Ο κατασκευαστής __init__", lab=[3])
code(s, COL_L, TOP, COL_W, r'''
class Student:
    def __init__(self, name, grade):
        self.name = name
        self.grade = grade

s1 = Student("Μαρία", 17)
s2 = Student("Νίκος", 9.5)

print(s1.name, s1.grade)
»Μαρία 17
print(s2.name, s2.grade)
»Νίκος 9.5
''')
cards(s, COL_R, TOP, COL_RW, [
    ('Τι γίνεται στο Student("Μαρία", 17)', "1. Η Python φτιάχνει ένα **κενό** αντικείμενο.\n2. Καλεί **__init__(αυτό, \"Μαρία\", 17)**.\n3. Σου το δίνει **γεμάτο**."),
    ("self", "Το αντικείμενο **που φτιάχνεται τώρα**. Το **self.name = name** γράφει το όνομα **μέσα** σε αυτό."),
    ("Δύο κάτω παύλες", "**__init__**: δύο _ μπροστά και δύο πίσω. Με μία, η Python δεν τη βρίσκει και δεν την τρέχει ποτέ.", "gold"),
])
footer(s, "ΑΠΟ ΤΗ C++", "Εκεί ο constructor έχει το όνομα της κλάσης. Εδώ λέγεται πάντα **__init__**, και το **this** γράφεται ρητά ως **self**.")

# 8 · βήμα 4
s = new(8, step(4, "ΙΔΙΟΤΗΤΕΣ"), "Κάθε αντικείμενο έχει τα δικά του", lab=[4])
code(s, COL_L, TOP, COL_W, r'''
class Player:
    def __init__(self, name):
        self.name = name
        self.score = 0           # όλοι ξεκινούν από 0

p1 = Player("Άννα")
p2 = Player("Νίκος")
p1.score = p1.score + 10
print(p1.score, p2.score)
»10 0

p3 = p1                      # ΔΕΝ είναι αντίγραφο
p3.score = p3.score + 5
print(p1.score, p3 is p1)
»15 True
''', size=10.5)
cards(s, COL_R, TOP, COL_RW, [
    ("Διαβάζω και γράφω", "Με την τελεία: **p1.score** για να το διαβάσω, **p1.score = …** για να το αλλάξω."),
    ("Ανεξάρτητα", "Ο p1 και ο p2 έχουν **δικό τους** score. Αλλάζει ο ένας, ο άλλος μένει ίδιος."),
    ("p3 = p1", "Δεύτερο **όνομα** για τον **ίδιο** παίκτη, όπως με τις λίστες (Μάθημα 3). Ό,τι αλλάζεις στο p3 το βλέπεις και στο p1.", "gold"),
])
footer(s, "ΑΡΧΙΚΕΣ ΤΙΜΕΣ", "Δεν έρχονται όλα ως ορίσματα: το **self.score = 0** δίνει σε κάθε νέο παίκτη την ίδια αρχή.")

# 9 · βήμα 5
s = new(9, step(5, "ΜΕΘΟΔΟΙ"), "Συναρτήσεις μέσα στην κλάση", lab=[5])
code(s, COL_L, TOP, COL_W, r'''
class Rectangle:
    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height

    def perimeter(self):
        return 2 * (self.width + self.height)

r = Rectangle(3, 4)
print(r.area(), r.perimeter())
»12 14
print(Rectangle.area(r))     # το ίδιο, «από μέσα»
»12
print(r.area)                # ξέχασα τις ()
»<bound method Rectangle.area of …>
''', size=10)
cards(s, COL_R, TOP, COL_RW, [
    ("Μέθοδος", "Μια **def** μέσα στην κλάση. Πρώτη παράμετρος **πάντα** το **self**."),
    ("r.area()", "Η Python το κάνει **Rectangle.area(r)**: το r μπαίνει **μόνο του** στο self."),
    ("Χωρίς ορίσματα", "Η area **ξέρει** ήδη πλάτος και ύψος: τα βρίσκει στο **self**.", "gold"),
])
footer(s, "ΠΑΓΙΔΑ", "Χωρίς παρενθέσεις, το **r.area** δεν καλεί τη μέθοδο: σου δείχνει **την ίδια τη μέθοδο**.")

# 10 · βήμα 6
s = new(10, step(6, "ΚΑΤΑΣΤΑΣΗ"), "Μέθοδοι που αλλάζουν το αντικείμενο", lab=[6, 7])
code(s, COL_L, TOP, COL_W, r'''
class BankAccount:
    def __init__(self, owner, balance):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        self.balance = self.balance + amount

    def withdraw(self, amount):
        if amount <= self.balance:
            self.balance = self.balance - amount
            return True
        return False

acc = BankAccount("Άννα", 50)
acc.deposit(20)
print(acc.withdraw(100), acc.balance)
»False 70
print(acc.withdraw(30), acc.balance)
»True 40
''', size=10)
cards(s, COL_R, TOP, COL_RW, [
    ("Αλλάζουν το self", "Η deposit **δεν επιστρέφει** τίποτα: αλλάζει το **self.balance**, και η αλλαγή μένει."),
    ("Οι κανόνες μένουν μέσα", "Ποτέ αρνητικό υπόλοιπο: ο έλεγχος είναι **μέσα** στη withdraw, όχι σε κάθε σημείο του προγράμματος."),
    ("True / False", "Η withdraw **επιστρέφει** αν πέτυχε, για να ξέρει όποιος την καλεί τι να εμφανίσει.", "gold"),
])
footer(s, "ΣΤΑ ΠΑΙΧΝΙΔΙΑ", "Το ίδιο κάνει ένα **player.hit(10)**: μειώνει τη ζωή και ελέγχει αν έφτασε στο 0.")

# 11 · βήμα 7
s = new(11, step(7, "ΠΡΟΕΠΙΛΟΓΕΣ"), "Προεπιλογές και self.μέθοδος()", lab=[8])
code(s, COL_L, TOP, COL_W, r'''
class Counter:
    def __init__(self, start=0):
        self.start = start
        self.value = start

    def up(self, step=1):
        self.value = self.value + step

    def reset(self):
        self.value = self.start

    def up_twice(self):
        self.up()                # άλλη μέθοδος
        self.up()

c = Counter()
c.up(10)
c.up_twice()
print(c.value)
»12
d = Counter(100)
d.up()
print(d.value)
»101
''', size=9.5)
cards(s, COL_R, TOP, COL_RW, [
    ("Προεπιλογές", "Όπως στις συναρτήσεις (Μάθημα 6): **Counter()** ξεκινά από 0, **Counter(100)** από 100."),
    ("self.up()", "Μέσα στην κλάση, μια άλλη μέθοδο την καλείς **μέσω του self**."),
    ("Ξέχασες το self;", "Το σκέτο **up()** δίνει **NameError**: δεν υπάρχει τέτοια συνάρτηση έξω από την κλάση.", "gold"),
])
footer(s, "ΚΡΑΤΑ ΤΗΝ ΑΡΧΗ", "Για να ξέρει η reset πού να γυρίσει, ο __init__ φυλάει το **self.start** από την αρχή.")

# 12 · βήμα 8
s = new(12, step(8, "ΙΔΙΟΤΗΤΕΣ ΚΛΑΣΗΣ"), "Κοινά για όλα τα αντικείμενα", lab=[9])
code(s, COL_L, TOP, COL_W, r'''
class Student:
    school = "ΣΑΕΚ Γλυφάδας"     # ιδιότητα κλάσης
    count = 0

    def __init__(self, name):
        self.name = name          # ιδιότητα αντικειμένου
        Student.count = Student.count + 1

a = Student("Άννα")
b = Student("Νίκος")
print(a.school, "|", b.school)
»ΣΑΕΚ Γλυφάδας | ΣΑΕΚ Γλυφάδας
print(Student.count)
»2
''', size=10.5)
label(s, COL_R, TOP, COL_RW, "ΔΥΟ ΕΙΔΗ ΙΔΙΟΤΗΤΩΝ")
y = table(s, COL_R, TOP + 283464, [1463040, 2194560, 1600200], [
    ["Ιδιότητα", "Γράφεται", "Ανήκει"],
    ["αντικειμένου", "self.name = …", "στο καθένα χωριστά"],
    ["κλάσης", "μέσα στην κλάση", "σε όλα, μία φορά"],
], mono=())
cards(s, COL_R, y + 182880, COL_RW, [
    ("Πότε ιδιότητα κλάσης;", "Για ό,τι είναι **ίδιο για όλους** (σχολή, μέγεθος οθόνης) και για **μετρητές**."),
    ("Παγίδα: self.count", "Το **self.count = self.count + 1** φτιάχνει **δικό του** count στο αντικείμενο. Ο κοινός μετρητής μένει 0. Γράψε **Student.count**.", "gold"),
])
footer(s, "ΣΤΟ PYGAME", "Σταθερές όπως το **μέγεθος της οθόνης** ή η ταχύτητα όλων των εχθρών μπαίνουν συχνά ως ιδιότητες κλάσης.")

# 13 · άσκηση στο χαρτί
s = new(13, "ΑΣΚΗΣΗ ΣΤΟ ΧΑΡΤΙ", "Τι εμφανίζει;")
code(s, COL_L, TOP, 4206240, r'''
class Box:
    size = 1

    def __init__(self, items):
        self.items = items

    def add(self, x):
        self.items.append(x)
        return len(self.items)

a = Box([])
b = Box([1, 2])
c = a
print(a.add(5))
print(c.add(6))
print(len(a.items))
b.size = 3
print(a.size, b.size, Box.size)
print(a is c, a is b)
print(b.add("x") + a.size)
''', size=10, tag="ΧΩΡΙΣ ΥΠΟΛΟΓΙΣΤΗ")
x2 = L + 4206240 + 274320
y = prompt(s, x2, TOP, R - x2, "Γράψε δίπλα σε κάθε print την απάντησή σου. Πρόσεξε ποια ονόματα δείχνουν στο **ίδιο** αντικείμενο.")
label(s, x2, y + 182880, 3000000, "ΛΥΣΗ", GOLD)
table(s, x2, y + 457200, [2286000, 1371600, R - x2 - 3657600], [
    ["Γραμμή", "Εμφανίζει", "Γιατί"],
    ["a.add(5)", "1", "η λίστα του a: [5]"],
    ["c.add(6)", "2", "το c είναι το a"],
    ["len(a.items)", "2", "[5, 6]"],
    ["a.size, b.size, Box.size", "1 3 1", "**το b πήρε δικό του**"],
    ["a is c, a is b", "True False", "ίδιο · άλλο"],
    ['b.add("x") + a.size', "4", "3 + 1"],
], mono=(0, 1), hl={(4, 1): "B42318"})
footer(s, "ΕΛΕΓΞΕ", "Τρέξε το στο **Ελεύθερο πεδίο** του εργαστηρίου, αφού πρώτα το λύσεις στο χαρτί.")

# 14 · βήμα 9
s = new(14, step(9, "__str__"), "Τι δείχνει το print(αντικείμενο)", lab=[10])
b = code(s, COL_L, TOP, COL_W, r'''
class Book:
    def __init__(self, title, pages):
        self.title = title
        self.pages = pages

print(Book("Ζορμπάς", 380))
»<__main__.Book object at 0x7f3a…>
''', size=10, tag="ΧΩΡΙΣ __str__")
code(s, COL_L, b + 182880, COL_W, r'''
class Book:
    def __init__(self, title, pages):
        self.title = title
        self.pages = pages

    def __str__(self):
        return f"«{self.title}», {self.pages} σελ."

book = Book("Ζορμπάς", 380)
print(book)
»«Ζορμπάς», 380 σελ.
print(f"Διαβάζω: {book}")
»Διαβάζω: «Ζορμπάς», 380 σελ.
''', size=10, bar=GOLD, tag="ΜΕ __str__", tag_color=GOLD)
cards(s, COL_R, TOP, COL_RW, [
    ("__str__", "Μια **ειδική μέθοδος**: η Python την καλεί **μόνη της** όταν χρειάζεται το αντικείμενο ως κείμενο."),
    ("Πότε καλείται", "Στο **print(book)**, στο **str(book)** και μέσα σε **f-string**."),
    ("return, όχι print", "Η __str__ **επιστρέφει** κείμενο. Αν κάνει print και δεν επιστρέψει τίποτα, βγαίνει **TypeError**.", "gold"),
])
footer(s, "ΕΙΔΙΚΕΣ ΜΕΘΟΔΟΙ", "Αυτές με τις **δύο κάτω παύλες** τις καλεί η Python. Κι άλλες στο Μάθημα 10: **__add__, __eq__, __len__**.")

# 15 · βήμα 10
s = new(15, step(10, "__repr__"), "__repr__: το αντικείμενο μέσα σε λίστες", lab=[11])
code(s, COL_L, TOP, COL_W, r'''
import math

class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):
        return f"Point({self.x}, {self.y})"

    def distance(self):
        return math.sqrt(self.x ** 2 + self.y ** 2)

points = [Point(3, 4), Point(1, 1)]
print(points)
»[Point(3, 4), Point(1, 1)]
print(points[0].distance())
»5.0
print(min(points, key=lambda p: p.distance()))
»Point(1, 1)
''', size=10)
label(s, COL_R, TOP, COL_RW, "ΔΥΟ ΜΟΡΦΕΣ ΚΕΙΜΕΝΟΥ")
y = table(s, COL_R, TOP + 283464, [1188720, 1965960, 2103120], [
    ["", "__str__", "__repr__"],
    ["Για ποιον", "τον χρήστη", "τον προγραμματιστή"],
    ["Μοιάζει με", "«Ζορμπάς», 380 σελ.", "Point(3, 4)"],
    ["Το καλεί", "print, str, f-string", "λίστες, repr()"],
])
cards(s, COL_R, y + 182880, COL_RW, [
    ("Μόνο __repr__;", "Αν δεν υπάρχει __str__, το **print** χρησιμοποιεί τη **__repr__**. Μία μέθοδος, και καλύπτεις και τα δύο."),
    ("Ο κανόνας", "Η __repr__ μοιάζει με **κώδικα** που ξαναφτιάχνει το αντικείμενο: **Point(3, 4)**.", "gold"),
])
footer(s, "PRINT ΛΙΣΤΑΣ", "Η λίστα δείχνει τα στοιχεία της με **repr**. Χωρίς __repr__ θα έβλεπες **[<__main__.Point object …>, …]**.")

# 16 · βήμα 11
s = new(16, step(11, "ΛΙΣΤΑ ΑΝΤΙΚΕΙΜΕΝΩΝ"), "Πολλά αντικείμενα σε λίστα", lab=[12])
code(s, COL_L, TOP, COL_W, r'''
class Student:
    def __init__(self, name, grade):
        self.name = name
        self.grade = grade

    def passed(self):
        return self.grade >= 10

data = [("Άννα", 17), ("Νίκος", 8), ("Ελένη", 12.5)]
students = []
for name, grade in data:
    students.append(Student(name, grade))

grades = [s.grade for s in students]
print(sum(grades) / len(grades))
»12.5
best = max(students, key=lambda s: s.grade)
print(best.name)
»Άννα
print([s.name for s in students if s.passed()])
»['Άννα', 'Ελένη']
''', size=10)
cards(s, COL_R, TOP, COL_RW, [
    ("Μία λίστα, όχι τρεις", "Αντί για χωριστές λίστες names, grades, …, **μία λίστα αντικειμένων**: κάθε όνομα μένει **μαζί** με τον βαθμό του."),
    ("Τα γνωστά εργαλεία", "**for**, **comprehension** (Μάθημα 3), **max / sorted με key=lambda** (Μάθημα 6) δουλεύουν όπως πριν."),
    ("Το max δίνει αντικείμενο", "Το **best** είναι ολόκληρος ο σπουδαστής. Παίρνεις ό,τι θες: **best.name**, **best.grade**.", "gold"),
])
footer(s, "ΣΤΑ ΠΑΙΧΝΙΔΙΑ", "Όλοι οι εχθροί σε μια λίστα: **for enemy in enemies: enemy.move()**. Αυτό θα κάνουμε στο Pygame.")

# 17 · βήμα 12
s = new(17, step(12, "ΣΥΝΕΡΓΑΣΙΑ"), "Αντικείμενα μέσα σε αντικείμενα", lab=[13, 18])
code(s, COL_L, TOP, COL_W, r'''
class Item:
    def __init__(self, name, price, qty):
        self.name = name
        self.price = price
        self.qty = qty

    def cost(self):
        return self.price * self.qty

class Cart:
    def __init__(self):
        self.items = []          # ΔΙΚΗ του λίστα

    def add(self, item):
        self.items.append(item)

    def total(self):
        s = 0
        for item in self.items:
            s = s + item.cost()
        return s

cart = Cart()
cart.add(Item("καφές", 1.8, 2))
cart.add(Item("τοστ", 2.5, 1))
print(len(cart.items), round(cart.total(), 2))
»2 6.1
''', size=9.5)
cards(s, COL_R, TOP, COL_RW, [
    ("Το καλάθι έχει προϊόντα", "Η Cart **κρατά** αντικείμενα Item και **τα ρωτά**: item.cost(). Κάθε κλάση κάνει **τη δική της** δουλειά."),
    ("Ποιος ξέρει τι", "Το Item ξέρει **τη δική του** αξία. Η Cart ξέρει μόνο να **αθροίζει**."),
    ("Παγίδα: items = [] στην κλάση", "Ως ιδιότητα **κλάσης** η λίστα είναι **κοινή**: όλα τα καλάθια θα είχαν τα ίδια προϊόντα. Βάλ' τη στον **__init__**.", "gold"),
])
footer(s, "ΣΥΝΔΕΣΗ", "Έτσι χτίζεται ένα παιχνίδι: ένα **Game** κρατά **παίκτη, εχθρούς, σκορ** και τους λέει τι να κάνουν σε κάθε καρέ.")

# 18 · βήμα 13
s = new(18, step(13, "ΑΠΟ ΤΗ C++"), "Η ίδια κλάση σε C++ και Python", lab=[14])
b1 = code(s, COL_L, TOP, COL_W, r'''
»class Circle {
»public:
»    double r;
»    Circle(double r) { this->r = r; }
»    double area() { return M_PI * r * r; }
»    void scale(double k) { r = r * k; }
»};
''', size=10, bar=GOLD, tag="C++ · Β΄ ΕΞΑΜΗΝΟ", tag_color=GOLD)
b2 = code(s, COL_R, TOP, COL_RW, r'''
import math

class Circle:
    def __init__(self, r):
        self.r = r

    def area(self):
        return math.pi * self.r * self.r

    def scale(self, k):
        self.r = self.r * k
''', size=10, tag="PYTHON")
table(s, L, max(b1, b2) + 182880, [3657600, 7269480], [
    ["C++", "Python"],
    ["this->r", "self.r (το self γράφεται ρητά, πρώτη παράμετρος)"],
    ["Circle(double r) { … }", "def __init__(self, r):"],
    ["public: / private:", "όλα δημόσια (για «μυστικά» το _, στο Μάθημα 10)"],
    ["new / delete", "αυτόματη μνήμη, χωρίς delete"],
    ["Circle.h + Circle.cpp", "ένα αρχείο .py"],
], mono=(0,), row_h=320040)
footer(s, "ΤΙ ΔΕΝ ΧΡΕΙΑΖΕΤΑΙ", "Τύποι, **;**, **{ }**, δηλώσεις μελών: μια ιδιότητα «γεννιέται» μόλις τη γράψεις στο **self**.")

# 19 · οι ασκήσεις
s = new(19, "ΕΡΓΑΣΤΗΡΙΟ", "Οι 18 ασκήσεις, βήμα-βήμα")
lab_overview(s, [
    (1, "Αντικείμενα που ήδη ξέρεις", "Εύκολο", "5"), (2, "Η πρώτη μου κλάση", "Εύκολο", "6"),
    (3, "Σπουδαστής με __init__", "Εύκολο", "7"), (4, "Κάθε αντικείμενο με τα δικά του", "Εύκολο", "8"),
    (5, "Ορθογώνιο", "Εύκολο", "9"), (6, "Κουμπαράς: κατάθεση", "Εύκολο", "10"),
    (7, "Ανάληψη με έλεγχο", "Εύκολο", "10"), (8, "Μετρητής με προεπιλογές", "Εύκολο", "11"),
    (9, "Πόσοι σπουδαστές;", "Μέτριο", "12"), (10, "Βιβλίο με __str__", "Μέτριο", "14"),
    (11, "Σημεία με __repr__", "Μέτριο", "15"), (12, "Η τάξη σε λίστα", "Μέτριο", "16"),
    (13, "Καλάθι αγορών", "Μέτριο", "17"), (14, "Από τη C++ στην Python", "Μέτριο", "18"),
    (15, "Λογαριασμός με ιστορικό", "Δύσκολο", "10, 20"), (16, "Βαθμολόγιο από αρχείο", "Δύσκολο", "16, 21"),
    (17, "Μπάλες που αναπηδούν", "Ο στόχος", "22"), (18, "Δανειστική βιβλιοθήκη", "Για το σπίτι", "17"),
])
footer(s, "ΣΤΟ SITE", "Εργαστήριο → **Μάθημα 9**. Ο έλεγχος δοκιμάζει και **την ίδια την κλάση σου**, με δικά του αντικείμενα.")

# 20 · λογαριασμός με ιστορικό
s = new(20, "ΕΡΓΑΣΤΗΡΙΟ · ΔΥΣΚΟΛΟ", "Λογαριασμός με ιστορικό", lab=[15])
code(s, L, TOP, 6035040, r'''
class BankAccount:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance
        self.history = []

    def deposit(self, amount):
        self.balance = self.balance + amount
        self.history.append(f"+{amount:.2f}")

    def withdraw(self, amount):
        if amount > self.balance:
            self.history.append(f"άρνηση {amount:.2f}")
            return False
        self.balance = self.balance - amount
        self.history.append(f"-{amount:.2f}")
        return True

    def transfer(self, other, amount):
        if self.withdraw(amount):
            other.deposit(amount)
            return True
        return False

    def __str__(self):
        return f"{self.owner}: {self.balance:.2f}€"
''', bar=GOLD, size=9.5, tag="ΛΥΣΗ · ΔΟΚΙΜΑΣΕ ΠΡΩΤΑ ΜΟΝΟΣ/Η ΣΟΥ", tag_color=GOLD)
b = code(s, 6876288, TOP, 4617720, r'''
anna = BankAccount("Άννα", 100)
nikos = BankAccount("Νίκος")
line = input("Εντολή: ")
while line != "":
    cmd, amount = line.split()
    amount = float(amount)
    if cmd == "κ":
        anna.deposit(amount)
    elif cmd == "α":
        anna.withdraw(amount)
    elif cmd == "μ":
        anna.transfer(nikos, amount)
    line = input("Εντολή: ")
print(anna)
print(nikos)
print(", ".join(anna.history))
''', size=9.5, tag="ΤΟ ΠΡΟΓΡΑΜΜΑ")
code(s, 6876288, b + 137160, 4617720, r'''
»Άννα: 100.00€
»Νίκος: 30.00€
»+50.00, -20.00, άρνηση 200.00, -30.00
''', size=9.5, tag="ΕΞΟΔΟΣ · κ 50 · α 20 · μ 200 · μ 30")
footer(s, "ΑΠΟ ΠΟΙΑ ΒΗΜΑΤΑ", "**6** μέθοδοι που αλλάζουν το self · **9** __str__ · **12** συνεργασία: η transfer αλλάζει **δύο** αντικείμενα.")

# 21 · βαθμολόγιο
s = new(21, "ΕΡΓΑΣΤΗΡΙΟ · ΔΥΣΚΟΛΟ", "Βαθμολόγιο από αρχείο", lab=[16])
code(s, L, TOP, 6035040, r'''
class Student:
    def __init__(self, name):
        self.name = name
        self.grades = []

    def add(self, grade):
        self.grades.append(grade)

    def average(self):
        if not self.grades:
            return 0
        return sum(self.grades) / len(self.grades)

    def __str__(self):
        return f"{self.name:<10}{self.average():>6.2f}"

students = []
with open("grades.csv", encoding="utf-8") as f:
    for line in f:
        parts = line.strip().split(",")
        s = Student(parts[0])
        for g in parts[1:]:
            s.add(float(g))
        students.append(s)

for s in sorted(students, key=lambda s: s.average(), reverse=True):
    print(s)
''', bar=GOLD, size=9.5, tag="ΛΥΣΗ · ΔΟΚΙΜΑΣΕ ΠΡΩΤΑ ΜΟΝΟΣ/Η ΣΟΥ", tag_color=GOLD)
b = code(s, 6876288, TOP, 4617720, r'''
»Άννα,17,18,16
»Νίκος,9,12
»Ελένη,15
»Γιώργος
''', tag="ΑΡΧΕΙΟ grades.csv")
b = code(s, 6876288, b + 137160, 4617720, r'''
»Άννα       17.00
»Ελένη      15.00
»Νίκος      10.50
»Γιώργος     0.00
''', tag="ΕΞΟΔΟΣ")
card(s, 6876288, b + 137160, 4617720, "Γιατί κλάση;",
     "Κάθε σπουδαστής κρατά **τους δικούς του** βαθμούς και ξέρει να βγάζει **τον δικό του** μέσο όρο. Ο Γιώργος χωρίς βαθμούς: **0**, όχι ZeroDivisionError.", tone="gold")
footer(s, "ΑΠΟ ΠΟΙΑ ΒΗΜΑΤΑ", "**9** __str__ · **11** λίστα αντικειμένων · Μάθημα 5: αρχεία · Μάθημα 8: στοίχιση.")

# 22 · ο στόχος
s = new(22, "ΕΡΓΑΣΤΗΡΙΟ · Ο ΣΤΟΧΟΣ", "Μπάλες που αναπηδούν", lab=[17])
code(s, L, TOP, 6035040, r'''
WIDTH, HEIGHT = 20, 10

class Ball:
    def __init__(self, x, y, dx, dy):
        self.x = x
        self.y = y
        self.dx = dx
        self.dy = dy
        self.bounces = 0

    def move(self):
        self.x = self.x + self.dx
        self.y = self.y + self.dy
        if self.x <= 0 or self.x >= WIDTH:
            self.dx = -self.dx
            self.bounces = self.bounces + 1
        if self.y <= 0 or self.y >= HEIGHT:
            self.dy = -self.dy
            self.bounces = self.bounces + 1

    def __repr__(self):
        return f"Ball({self.x}, {self.y})"

balls = [Ball(2, 3, 3, 2), Ball(10, 5, -4, 1)]
for frame in range(int(input("Καρέ: "))):
    for ball in balls:
        ball.move()
for i, ball in enumerate(balls, 1):
    print(f"Μπάλα {i}: {ball} · αναπηδήσεις {ball.bounces}")
''', bar=GOLD, size=9, tag="ΛΥΣΗ · ΔΟΚΙΜΑΣΕ ΠΡΩΤΑ ΜΟΝΟΣ/Η ΣΟΥ", tag_color=GOLD)
b = code(s, 6876288, TOP, 4617720, r'''
»Μπάλα 1: Ball(17, 9) · αναπηδήσεις 1
»Μπάλα 2: Ball(6, 10) · αναπηδήσεις 2
''', size=9.5, tag="ΕΞΟΔΟΣ · Καρέ: 5")
b = card(s, 6876288, b + 137160, 4617720, "Ο βρόχος του παιχνιδιού",
         "Σε κάθε **καρέ**: **κίνησε** όλα τα αντικείμενα, μετά **σχεδίασέ** τα. Εδώ «σχεδιάζουμε» με print.")
code(s, 6876288, b + 137160, 4617720, r'''
while running:
    for ball in balls:
        ball.move()
    screen.fill("black")
    for ball in balls:
        pygame.draw.circle(screen, "white",
                           (ball.x, ball.y), 10)
    pygame.display.flip()
''', size=9.5, tag="ΣΤΟ PYGAME Ι · ΔΕΥ 14/12")
footer(s, "ΑΠΟ ΠΟΙΑ ΒΗΜΑΤΑ", "**6** μέθοδοι που αλλάζουν το self · **10** __repr__ · **11** λίστα αντικειμένων. Στις 14/12 η ίδια κλάση **ζωντανεύει**.")

# 23 · σύνοψη
s = new(23, "ΣΥΝΟΨΗ", "Τι κρατάμε")
table(s, L, TOP, [2834640, 4114800], [
    ["Θέλω να…", "Γράφω"],
    ["ορίσω κλάση", "class Ball:"],
    ["γεμίσω το νέο αντικείμενο", "def __init__(self, x): self.x = x"],
    ["φτιάξω αντικείμενο", "b = Ball(2)"],
    ["διαβάσω / αλλάξω ιδιότητα", "b.x · b.x = 5"],
    ["γράψω μέθοδο", "def move(self): …"],
    ["καλέσω μέθοδο", "b.move()"],
    ["κρατήσω κοινή τιμή", "count = 0 (στην κλάση) · Ball.count"],
    ["ορίσω το print(b)", "def __str__(self): return …"],
    ["ορίσω πώς φαίνεται σε λίστα", "def __repr__(self): return …"],
], mono=(1,), row_h=374904, size=10)
cards(s, 7790688, TOP, 3703320, [
    ("Ο χρυσός κανόνας", "Η κλάση είναι το **σχέδιο**, τα αντικείμενα τα **κομμάτια**. Μέσα στις μεθόδους, το αντικείμενο λέγεται **self**."),
    ("Επόμενη φορά · Δευ 7/12", "**Ενθυλάκωση, κληρονομικότητα, πολυμορφισμός**: @property, __add__, super(). Και η κλάση **Vector2D** για το Pygame.", "gold"),
])
footer(s, "ΓΙΑ ΤΟ ΣΠΙΤΙ", "Άσκηση **18** στο εργαστήριο: η δανειστική βιβλιοθήκη (βήματα 6 και 12).")

finish("Μάθημα09_Κλάσεις_και_αντικείμενα.pptx", 23)
