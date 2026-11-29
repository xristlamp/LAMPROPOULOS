# Φτιάχνει τις διαφάνειες του Μαθήματος 10 (Ενθυλάκωση, κληρονομικότητα, πολυμορφισμός), σταδιακή έκδοση.
# Συμπτυγμένο μάθημα: ενώνει τα παλιά Μαθήματα 10 και 11 (αναθεώρηση 30/11/2026, για να γίνει Pygame πριν τα Χριστούγεννα).
# Χρήση:  py tools\lesson10_slides.py   → Desktop\ΣΑΕΚ_GLYFADA\Μάθημα10_Ενθυλάκωση_κληρονομικότητα.pptx
# Μετά: tools\convert.ps1 για PDF. Αν αλλάξει η σειρά των διαφανειών, διόρθωσε το REFS στο pylab.js.
import slides_kit as K
from slides_kit import *

K.TOK = re.compile(r'''(#.*$)|([rfb]?(?:"""|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'))|([^\W\d]\w*)|(\s+)|(.)''')
K.KW |= {"class", "is", "raise"}
K.BI |= {"type", "isinstance", "repr", "super", "hasattr", "issubclass", "property", "classmethod", "staticmethod", "abstractmethod"}

start("python-05-arxeia.pptx")       # παίρνει την 1η διαφάνεια και το θέμα από το Μάθημα 5
K.STEPS = 12
title_slide("ΜΑΘΗΜΑ 10 ΑΠΟ 15 · ΥΠΟΕΝΟΤΗΤΑ 2.3.Γ.5",
            "Ενθυλάκωση και κληρονομικότητα",
            "Κλάσεις που φυλάνε τις τιμές τους, προστίθενται με + και κληρονομούν η μία από την άλλη",
            "Θεωρία σε 12 μικρά βήματα + 17 ασκήσεις στο εργαστήριο          Διάρκεια: 4 ώρες (3η–6η)          22 διαφάνειες",
            "Προγραμματισμός Εφαρμογών Διαδικτύου & Παιχνιδιών (Python, Pygame) · Γ΄ εξάμηνο · Δευτέρα 7/12/2026")

# 2 · στόχοι
s = new(2, "ΣΤΟΧΟΙ", "Τι θα ξέρεις στο τέλος")
goals = [
    "Να **κρύβεις** εσωτερικές τιμές με **_** και να τις ελέγχεις με **@property** και **setter**.",
    "Να δίνεις στα αντικείμενά σου **τελεστές**: **+**, **==**, **<** και **len()**.",
    "Να γράφεις **δεύτερους κατασκευαστές** με **@classmethod** και βοηθούς με **@staticmethod**.",
    "Να φτιάχνεις **υποκλάσεις** με **super()** και να **υπερκαλύπτεις** μεθόδους.",
    "Να γράφεις **ένα for για όλα** με **πολυμορφισμό**, duck typing και **αφηρημένες κλάσεις**.",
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
     "Η θεωρία είναι χωρισμένη σε **12 μικρά βήματα**. Κάθε βήμα έχει πάνω δεξιά την ετικέτα **ΣΤΟ ΕΡΓΑΣΤΗΡΙΟ** "
     "με τον αριθμό της άσκησης στο site.\n**Διαβάζεις τη διαφάνεια → λύνεις την άσκηση → πας στο επόμενο βήμα.**", h=1600200)
card(s, COL_R - 91440, y, COL_RW + 91440, "Από το εύκολο στο δύσκολο",
     "Ασκήσεις **1–8**: εύκολες, μία ιδέα τη φορά.\n"
     "Ασκήσεις **9–13**: μέτριες, κληρονομικότητα και πολυμορφισμός.\n"
     "**14–15** δύσκολες, **16** ο στόχος: μάχη χαρακτήρων. Η **17** είναι για το σπίτι.", tone="gold", h=1600200)
footer(s, "ΣΥΜΠΤΥΓΜΕΝΟ", "Δύο μαθήματα σε ένα, για να προλάβουμε το **Pygame πριν τα Χριστούγεννα**. Τις ιδέες τις ξέρεις ήδη από τη C++.")

# 3 · ζέσταμα
s = new(3, "ΖΕΣΤΑΜΑ", "Θυμάσαι από το Μάθημα 9;")
y = prompt(s, L, TOP, W, "Πέντε γρήγορες ερωτήσεις, 5 λεπτά. Τι εμφανίζει κάθε γραμμή, με τη σειρά; Πρώτα σκέψου, μετά δες τη λύση.")
label(s, L, y + 182880, 3000000, "ΛΥΣΗ", GOLD)
code(s, L, y + 457200, 3108960, r'''
class Box:
    count = 0

    def __init__(self, n):
        self.n = n
        Box.count = Box.count + 1

    def double(self):
        self.n = self.n * 2
        return self.n

a = Box(3)
b = a
''', size=9.5)
table(s, L + 3291840, y + 457200, [2011680, 1737360, 1463040], [
    ["Κλήση", "Εμφανίζει", "Γιατί"],
    ["print(a.double())", "6", "3 × 2"],
    ["print(b.n)", "6", "**το b είναι το a**"],
    ["print(Box(1).n)", "1", "νέο αντικείμενο"],
    ["print(Box.count)", "2", "δύο φορές Box()"],
    ["print(a)", "<__main__.Box …>", "χωρίς __str__"],
], mono=(0, 1))
card(s, 9235440, y + 457200, R - 9235440, "Σήμερα",
     "Τα αντικείμενα θα **φυλάνε** τις τιμές τους, θα **προστίθενται** με + και θα **κληρονομούν** από άλλες κλάσεις.", tone="gold", h=2011680)
footer(s, "ΣΥΝΔΕΣΗ", "Το **Box.count** είναι ιδιότητα κλάσης, το **b = a** δεν είναι αντίγραφο. Σήμερα χτίζουμε πάνω σε αυτά.")

# 4 · το σχέδιο
s = new(4, "ΤΟ ΣΧΕΔΙΟ", "Δύο μεγάλες ιδέες σε ένα μάθημα")
b1 = code(s, COL_L, TOP, COL_W, r'''
class Vector2D:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __add__(self, other):
        return Vector2D(self.x + other.x,
                        self.y + other.y)

pos = pos + speed          # σαν αριθμοί!
''', size=10.5, tag="1 · ΕΝΘΥΛΑΚΩΣΗ ΚΑΙ ΕΙΔΙΚΕΣ ΜΕΘΟΔΟΙ")
b2 = code(s, COL_R, TOP, COL_RW, r'''
class Character:
    def attack(self, other): ...

class Warrior(Character):
    def attack(self, other):
        other.take_damage(10)

for c in [warrior, mage, archer]:
    c.attack(enemy)        # ο καθένας αλλιώς
''', size=10.5, tag="2 · ΚΛΗΡΟΝΟΜΙΚΟΤΗΤΑ ΚΑΙ ΠΟΛΥΜΟΡΦΙΣΜΟΣ")
y = max(b1, b2) + 228600
card(s, COL_L, y, COL_W, "Ώρες 1–2 · μαζί", "Τα **12 βήματα** με live coding. Μετά από κάθε βήμα δοκιμάζεις την άσκησή του.", h=1188720)
card(s, COL_R, y, COL_RW, "Ώρες 3–4 · εσύ", "Τελειώνεις τις ασκήσεις και φτάνεις ως το **Vector2D για το Pygame** και τη **μάχη χαρακτήρων**.", tone="gold", h=1188720)
footer(s, "ΤΑ ΒΗΜΑΤΑ", "**1–3**: ενθυλάκωση, property. **4–6**: ειδικές μέθοδοι, static/class. **7–9**: κληρονομικότητα, super, πολυμορφισμός. **10–12**: duck typing, ABC, MRO.")

# 5 · βήμα 1
s = new(5, step(1, "ΕΝΘΥΛΑΚΩΣΗ"), "Κρύβω ό,τι δεν πρέπει να πειράζεται", lab=[1])
b = code(s, COL_L, TOP, COL_W, r'''
acc = BankAccount("Άννα", 50)
acc.balance = -1000        # κανείς δεν το σταματά!
''', size=10, tag="ΤΟ ΠΡΟΒΛΗΜΑ", bar=GOLD, tag_color=GOLD)
code(s, COL_L, b + 182880, COL_W, r'''
class Wallet:
    def __init__(self, owner):
        self.owner = owner
        self._balance = 0          # εσωτερικό

    def add(self, amount):
        if amount <= 0:
            return False
        self._balance = self._balance + amount
        return True

    def balance(self):
        return self._balance

w = Wallet("Άννα")
print(w.add(20), w.add(-5), w.balance())
»True False 20
''', size=10, tag="Η ΛΥΣΗ: _ ΚΑΙ ΜΕΘΟΔΟΙ")
label(s, COL_R, TOP, COL_RW, "ΤΡΙΑ ΕΠΙΠΕΔΑ")
y = table(s, COL_R, TOP + 283464, [1463040, 3794760], [
    ["Γράφω", "Σημαίνει"],
    ["balance", "δημόσιο: το χρησιμοποιούν όλοι"],
    ["_balance", "εσωτερικό: «μην το αγγίζεις»"],
    ["__balance", "γίνεται _Wallet__balance (name mangling)"],
], mono=(0,))
cards(s, COL_R, y + 182880, COL_RW, [
    ("Ενθυλάκωση", "Τα δεδομένα **μαζί** με τις μεθόδους που τα φυλάνε. Οι άλλοι αλλάζουν την κατάσταση **μόνο μέσω μεθόδων**."),
    ("Σύμβαση, όχι κλειδαριά", "Η Python **δεν απαγορεύει** το w._balance. Το _ λέει: «είναι εσωτερικό, με δική σου ευθύνη».", "gold"),
])
footer(s, "ΑΠΟ ΤΗ C++", "Εκεί γράφεις **private:** και σε σταματά ο compiler. Εδώ το **_** είναι συμφωνία ανάμεσα σε προγραμματιστές.")

# 6 · βήμα 2
s = new(6, step(2, "@property"), "Ιδιότητες που υπολογίζονται", lab=[2])
code(s, COL_L, TOP, COL_W, r'''
import math

class Circle:
    def __init__(self, radius):
        self._radius = radius

    @property
    def radius(self):
        return self._radius

    @property
    def area(self):
        return math.pi * self._radius ** 2

c = Circle(2)
print(c.radius, round(c.area, 2))    # χωρίς ()
»2 12.57
c.radius = 5
»AttributeError: … has no setter
''', size=10)
cards(s, COL_R, TOP, COL_RW, [
    ("@property", "Η μέθοδος **διαβάζεται σαν ιδιότητα**: c.area, όχι c.area(). Το εμβαδό **υπολογίζεται** κάθε φορά."),
    ("Μόνο για διάβασμα", "Χωρίς setter, το **c.radius = 5** δίνει **AttributeError**. Η ακτίνα αλλάζει μόνο από μέσα."),
    ("Getter χωρίς παρενθέσεις", "Στη C++ θα έγραφες getRadius(). Στην Python, ό,τι μοιάζει με τιμή **διαβάζεται σαν τιμή**.", "gold"),
])
footer(s, "ΓΙΑΤΙ", "Αν αύριο αλλάξει ο τρόπος που κρατιέται η ακτίνα, **ο κώδικας που τη διαβάζει δεν αλλάζει**.")

# 7 · βήμα 3
s = new(7, step(3, "SETTER"), "Setter: έλεγχος σε κάθε αλλαγή", lab=[3])
code(s, COL_L, TOP, COL_W, r'''
class Student:
    def __init__(self, name, grade):
        self.name = name
        self.grade = grade         # περνά από το setter!

    @property
    def grade(self):
        return self._grade

    @grade.setter
    def grade(self, value):
        if not 0 <= value <= 20:
            raise ValueError("εκτός 0–20")
        self._grade = value

s = Student("Άννα", 15)
try:
    s.grade = 25
except ValueError as e:
    print("Λάθος:", e)
»Λάθος: εκτός 0–20
print(s.grade)
»15
''', size=9.5)
cards(s, COL_R, TOP, COL_RW, [
    ("@grade.setter", "Τρέχει **κάθε φορά** που γράφεις s.grade = …, ακόμα και μέσα στον __init__."),
    ("raise ValueError", "Αρνείται τη λάθος τιμή **πριν** μπει. Ο βαθμός μένει όπως ήταν: **15**."),
    ("Ίδιο όνομα, δύο μέθοδοι", "Και οι δύο λέγονται **grade**. Η τιμή μένει στο **_grade**. Αν γράψεις self.grade μέσα στο setter, καλεί τον εαυτό του ξανά και ξανά.", "gold"),
])
footer(s, "ΘΥΜΗΣΟΥ", "Τα **raise** και **try / except** τα είδαμε στο Μάθημα 5. Εδώ τα χρησιμοποιεί η ίδια η κλάση.")

# 8 · βήμα 4
s = new(8, step(4, "__add__ · __eq__"), "Τελεστές για τα δικά μου αντικείμενα", lab=[4])
code(s, COL_L, TOP, COL_W, r'''
class Vector2D:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):
        return f"Vector2D({self.x}, {self.y})"

    def __add__(self, other):
        return Vector2D(self.x + other.x, self.y + other.y)

    def __eq__(self, other):
        return self.x == other.x and self.y == other.y

pos = Vector2D(10, 5)
speed = Vector2D(3, -1)
pos = pos + speed
print(pos)
»Vector2D(13, 4)
print(pos == Vector2D(13, 4))
»True
''', size=9.5)
label(s, COL_R, TOP, COL_RW, "Ο ΤΕΛΕΣΤΗΣ ΚΑΛΕΙ")
y = table(s, COL_R, TOP + 283464, [2103120, 3154680], [
    ["Γράφω", "Η Python καλεί"],
    ["a + b", "a.__add__(b)"],
    ["a - b", "a.__sub__(b)"],
    ["a * 3", "a.__mul__(3)"],
    ["a == b", "a.__eq__(b)"],
    ["a < b", "a.__lt__(b)"],
    ["len(a)", "a.__len__()"],
], mono=(0, 1))
card(s, COL_R, y + 182880, COL_RW, "Χωρίς __eq__",
     "Το == ρωτά αν είναι **το ίδιο αντικείμενο**, όπως το is: Vector2D(1, 2) == Vector2D(1, 2) δίνει **False**.", tone="gold")
footer(s, "ΣΤΟ PYGAME", "**θέση = θέση + ταχύτητα** σε κάθε καρέ: αυτό ακριβώς κάνει το pygame.Vector2.")

# 9 · βήμα 5
s = new(9, step(5, "__lt__ · __len__"), "Ταξινόμηση και μέγεθος", lab=[5, 6])
b = code(s, COL_L, TOP, COL_W, r'''
class Product:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    def __lt__(self, other):
        return self.price < other.price

items = [Product("τοστ", 2.5), Product("νερό", 0.5)]
print(min(items).name, [p.name for p in sorted(items)])
»νερό ['νερό', 'τοστ']
''', size=10, tag="__lt__ → sorted, min, max")
code(s, COL_L, b + 182880, COL_W, r'''
class Playlist:
    def __init__(self):
        self.songs = []
    def __len__(self):
        return len(self.songs)

p = Playlist()
print(len(p), "άδεια" if not p else "έχει")
»0 άδεια
''', size=10, bar=GOLD, tag="__len__ → len() και if", tag_color=GOLD)
cards(s, COL_R, TOP, COL_RW, [
    ("__lt__ φτάνει", "Μόνο με το «μικρότερο από» δουλεύουν τα **sorted, min, max**, χωρίς key."),
    ("__len__", "Το **len(p)** ρωτά τη __len__. Και το **if p:** επίσης: το 0 σημαίνει «άδειο», δηλαδή False."),
    ("Επιστρέφει int", "Η __len__ πρέπει να δίνει **ακέραιο ≥ 0**. Για μήκος διανύσματος (5.0) γράψε δική σου length().", "gold"),
])
footer(s, "ΟΠΩΣ ΟΙ ΛΙΣΤΕΣ", "Τα δικά σου αντικείμενα συμπεριφέρονται σαν **ενσωματωμένοι τύποι**: ταξινομούνται, μετριούνται, προστίθενται.")

# 10 · βήμα 6
s = new(10, step(6, "STATIC · CLASS"), "@staticmethod και @classmethod", lab=[7])
code(s, COL_L, TOP, COL_W, r'''
class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius

    @classmethod
    def from_fahrenheit(cls, f):    # 2ος κατασκευαστής
        return cls((f - 32) * 5 / 9)

    @staticmethod
    def is_freezing(c):             # χωρίς self, χωρίς cls
        return c <= 0

t = Temperature.from_fahrenheit(212)
print(t.celsius)
»100.0
print(Temperature.is_freezing(-3))
»True
''', size=10.5)
label(s, COL_R, TOP, COL_RW, "ΤΡΙΑ ΕΙΔΗ ΜΕΘΟΔΩΝ")
y = table(s, COL_R, TOP + 283464, [1554480, 1188720, 2514600], [
    ["Είδος", "1η παράμ.", "Πότε"],
    ["κανονική", "self", "δουλεύει με ένα αντικείμενο"],
    ["@classmethod", "cls", "φτιάχνει αντικείμενα αλλιώς"],
    ["@staticmethod", "—", "βοηθός που ταιριάζει στην κλάση"],
], mono=(0, 1))
cards(s, COL_R, y + 182880, COL_RW, [
    ("cls", "Η ίδια η κλάση. Το **cls(…)** φτιάχνει αντικείμενο και δουλεύει σωστά και στις υποκλάσεις."),
    ("Σπάνια, αλλά χρήσιμες", "Το **Vector2D.zero()** και το **Fraction.from_string(\"3/4\")** των ασκήσεων είναι κλασικά παραδείγματα.", "gold"),
])
footer(s, "ΑΠΟ ΤΗ C++", "Το **static** της C++ είναι το **@staticmethod**. Το **@classmethod** δεν έχει αντίστοιχο εκεί.")

# 11 · άσκηση στο χαρτί
s = new(11, "ΑΣΚΗΣΗ ΣΤΟ ΧΑΡΤΙ", "Τι εμφανίζει;")
code(s, COL_L, TOP, 4206240, r'''
class Money:
    def __init__(self, cents):
        self._cents = cents

    @property
    def euros(self):
        return self._cents / 100

    def __add__(self, other):
        return Money(self._cents + other._cents)

    def __eq__(self, other):
        return self._cents == other._cents

    def __lt__(self, other):
        return self._cents < other._cents

    def __repr__(self):
        return f"Money({self._cents})"

a = Money(150)
b = Money(50)
''', size=9.5, tag="ΧΩΡΙΣ ΥΠΟΛΟΓΙΣΤΗ")
x2 = L + 4206240 + 274320
y = prompt(s, x2, TOP, R - x2, "Τι εμφανίζει το **print** κάθε γραμμής του πίνακα; Για ποια γραμμή βγαίνει σφάλμα, και γιατί;")
label(s, x2, y + 182880, 3000000, "ΛΥΣΗ", GOLD)
table(s, x2, y + 457200, [1828800, 2103120, R - x2 - 3931920], [
    ["Γραμμή", "Εμφανίζει", "Γιατί"],
    ["a + b", "Money(200)", "__add__"],
    ["(a + b).euros", "2.0", "property, χωρίς ()"],
    ["a == Money(150)", "True", "__eq__: ίδια λεπτά"],
    ["a is Money(150)", "False", "**άλλο αντικείμενο**"],
    ["sorted([a, b])", "[Money(50), Money(150)]", "__lt__"],
    ["b < a, a < a", "True False", "κανείς < του εαυτού του"],
    ["a.euros = 3", "AttributeError", "χωρίς setter"],
], mono=(0, 1), hl={(4, 1): "B42318", (7, 1): "B42318"})
footer(s, "ΕΛΕΓΞΕ", "Τρέξε το στο **Ελεύθερο πεδίο** του εργαστηρίου, αφού πρώτα το λύσεις στο χαρτί.")

# 12 · βήμα 7
s = new(12, step(7, "ΚΛΗΡΟΝΟΜΙΚΟΤΗΤΑ"), "Κληρονομικότητα: «είναι ένα»", lab=[8])
code(s, COL_L, TOP, COL_W, r'''
class Animal:
    def __init__(self, name, sound):
        self.name = name
        self.sound = sound

    def speak(self):
        return f"{self.name}: {self.sound}!"

class Dog(Animal):             # ο Dog ΕΙΝΑΙ Animal
    def fetch(self):
        return f"{self.name} φέρνει το μπαλάκι"

class Cat(Animal):
    pass

d = Dog("Ρεξ", "Γαβ")
print(d.speak())               # κληρονομήθηκε
»Ρεξ: Γαβ!
print(d.fetch(), isinstance(d, Animal))
»Ρεξ φέρνει το μπαλάκι True
''', size=10)
cards(s, COL_R, TOP, COL_RW, [
    ("class Dog(Animal)", "Ο Dog **παίρνει έτοιμα** όσα έχει η Animal: __init__, speak. Γράφεις **μόνο τα καινούρια**."),
    ("Γονέας και παιδιά", "Animal: **βασική κλάση** (υπερκλάση). Dog, Cat: **υποκλάσεις**. Κάθε Dog είναι και Animal."),
    ("Πότε;", "Όταν ισχύει το «**είναι ένα**»: ο σκύλος είναι ζώο. Το καλάθι **έχει** προϊόντα: εκεί δεν ταιριάζει κληρονομικότητα (Μάθημα 9).", "gold"),
])
footer(s, "ΑΠΟ ΤΗ C++", "Το **class Dog : public Animal** γίνεται **class Dog(Animal)**. Όλα κληρονομούνται σαν public.")

# 13 · βήμα 8
s = new(13, step(8, "super()"), "super() και υπερκάλυψη", lab=[9])
code(s, COL_L, TOP, COL_W, r'''
class Character:
    def __init__(self, name, hp):
        self.name = name
        self.hp = hp

    def describe(self):
        return f"{self.name} ({self.hp} HP)"

class Warrior(Character):
    def __init__(self, name, hp, armor):
        super().__init__(name, hp)    # ό,τι κάνει ο γονέας
        self.armor = armor            # + το δικό μου

    def describe(self):               # υπερκάλυψη
        return super().describe() + f" · πανοπλία {self.armor}"

print(Warrior("Άρης", 100, 5).describe())
»Άρης (100 HP) · πανοπλία 5
print(Character("Χωρικός", 30).describe())
»Χωρικός (30 HP)
''', size=9.5)
cards(s, COL_R, TOP, COL_RW, [
    ("super()", "«Ο γονέας μου». Το **super().__init__(name, hp)** αφήνει τον Character να γεμίσει name και hp."),
    ("Υπερκάλυψη (override)", "Ίδιο όνομα μεθόδου στην υποκλάση: **νικάει η υποκλάση**. Με super().describe() ξαναχρησιμοποιείς την παλιά."),
    ("Ξέχασες το super().__init__;", "Ο Warrior δεν θα έχει **name** και **hp**: AttributeError στην πρώτη χρήση.", "gold"),
])
footer(s, "ΣΕΙΡΑ ΑΝΑΖΗΤΗΣΗΣ", "Στο w.describe() η Python ψάχνει **πρώτα στον Warrior** και μετά στον Character.")

# 14 · βήμα 9
s = new(14, step(9, "ΠΟΛΥΜΟΡΦΙΣΜΟΣ"), "Ίδια εντολή, άλλη συμπεριφορά", lab=[10])
code(s, COL_L, TOP, COL_W, r'''
import math

class Shape:
    def __init__(self, name):
        self.name = name

    def area(self):
        return 0

class Rectangle(Shape):
    def __init__(self, w, h):
        super().__init__("Ορθογώνιο")
        self.w, self.h = w, h

    def area(self):
        return self.w * self.h

class Circle(Shape):
    def __init__(self, r):
        super().__init__("Κύκλος")
        self.r = r

    def area(self):
        return math.pi * self.r ** 2

for s in [Rectangle(3, 4), Circle(1)]:
    print(f"{s.name}: {s.area():.2f}")
»Ορθογώνιο: 12.00
»Κύκλος: 3.14
''', size=9)
cards(s, COL_R, TOP, COL_RW, [
    ("Ένα for, χωρίς if", "Το **s.area()** καλεί **κάθε φορά άλλη** area, ανάλογα με το τι είναι το s."),
    ("Χωρίς πολυμορφισμό", "if type(s) == … elif … για κάθε σχήμα. Κάθε νέο σχήμα σημαίνει **αλλαγές σε όλο το πρόγραμμα**."),
    ("Νέο σχήμα;", "Γράφεις **μία νέα κλάση** (π.χ. Triangle). Το for **δεν αλλάζει καθόλου**.", "gold"),
])
footer(s, "ΣΤΟ PYGAME", "**for sprite in sprites: sprite.update()**: παίκτης, εχθροί και σφαίρες κινούνται ο καθένας με τον τρόπο του.")

# 15 · βήμα 10
s = new(15, step(10, "DUCK TYPING"), "Αρκεί να ξέρει τη μέθοδο", lab=[11])
code(s, COL_L, TOP, COL_W, r'''
class Duck:
    def speak(self):
        return "Κουάκ"

class Robot:                   # κανένας κοινός γονέας!
    def speak(self):
        return "Μπιπ μπουπ"

class Rock:
    pass

def chorus(things):
    sounds = []
    for t in things:
        if hasattr(t, "speak"):
            sounds.append(t.speak())
    return " | ".join(sounds)

print(chorus([Duck(), Rock(), Robot()]))
»Κουάκ | Μπιπ μπουπ
''', size=10)
cards(s, COL_R, TOP, COL_RW, [
    ("«Αν περπατά σαν πάπια…»", "…και κάνει κουάκ σαν πάπια, είναι πάπια. Η Python **δεν ρωτά τον τύπο**, ρωτά αν **έχει τη μέθοδο**."),
    ("Το ξέρεις ήδη", "Το **len()** δουλεύει σε str, list, dict και στη δική σου Playlist: όλα έχουν __len__."),
    ('hasattr(t, "speak")', "Ελέγχει αν υπάρχει η μέθοδος. Χωρίς αυτόν τον έλεγχο, η Rock θα έδινε **AttributeError**.", "gold"),
])
footer(s, "ΑΠΟ ΤΗ C++", "Εκεί ο πολυμορφισμός θέλει **κοινή βασική κλάση** και virtual. Εδώ αρκεί **το ίδιο όνομα μεθόδου**.")

# 16 · βήμα 11
s = new(16, step(11, "ABC"), "Αφηρημένες κλάσεις με abc", lab=[12])
code(s, COL_L, TOP, COL_W, r'''
from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self):
        pass

    def describe(self):
        return f"{type(self).__name__}: {self.area():.2f}"

class Square(Shape):
    def __init__(self, side):
        self.side = side

    def area(self):
        return self.side ** 2

print(Square(3).describe())
»Square: 9.00
Shape()
»TypeError: Can't instantiate abstract class Shape …
''', size=10)
cards(s, COL_R, TOP, COL_RW, [
    ("ABC", "Μια κλάση-**συμβόλαιο**: λέει τι πρέπει να έχουν οι υποκλάσεις, αλλά η ίδια **δεν φτιάχνεται**."),
    ("@abstractmethod", "Κάθε υποκλάση **πρέπει** να γράψει την area. Αν την ξεχάσει, δεν φτιάχνεται ούτε αυτή: **TypeError**."),
    ("Και κανονικές μέθοδοι", "Η describe() είναι **έτοιμη** για όλες τις υποκλάσεις και καλεί την area() της καθεμίας.", "gold"),
])
footer(s, "ΑΠΟ ΤΗ C++", "Αντιστοιχεί στο **virtual double area() = 0;**, την «καθαρά εικονική» συνάρτηση.")

# 17 · βήμα 12
s = new(17, step(12, "MRO"), "Πολλαπλή κληρονομικότητα", lab=[13])
code(s, COL_L, TOP, COL_W, r'''
class Flyer:
    def move(self):
        return "πετάω"

class Swimmer:
    def move(self):
        return "κολυμπάω"

    def swim(self):
        return "βουτιά"

class Duck(Flyer, Swimmer):    # δύο γονείς
    pass

d = Duck()
print(d.move(), d.swim())
»πετάω βουτιά
print([c.__name__ for c in Duck.__mro__])
»['Duck', 'Flyer', 'Swimmer', 'object']
''', size=10)
cards(s, COL_R, TOP, COL_RW, [
    ("Δύο γονείς", "Ο Duck παίρνει **και** από τον Flyer **και** από τον Swimmer: έχει move() και swim()."),
    ("Ποια move();", "Την έχουν και οι δύο γονείς. Νικάει όποιος είναι **πρώτος** στο MRO: εδώ ο **Flyer**."),
    ("MRO", "Method Resolution Order: η **σειρά αναζήτησης**. Από αριστερά προς τα δεξιά, όπως γράφεις τους γονείς, και στο τέλος το object.", "gold"),
])
footer(s, "ΜΕ ΜΕΤΡΟ", "Χρήσιμη για μικρές «ικανότητες» όπως Flyer και Swimmer. Για όλα τα άλλα φτάνει **ένας γονέας**.")

# 18 · οι ασκήσεις
s = new(18, "ΕΡΓΑΣΤΗΡΙΟ", "Οι 17 ασκήσεις, βήμα-βήμα")
lab_overview(s, [
    (1, "Μην αγγίζεις το _balance", "Εύκολο", "5"), (2, "Ιδιότητες μόνο για διάβασμα", "Εύκολο", "6"),
    (3, "Βαθμός με έλεγχο", "Εύκολο", "7"), (4, "Vector2D: + και ==", "Εύκολο", "8"),
    (5, "Ταξινόμηση με __lt__", "Εύκολο", "9"), (6, "Λίστα με __len__", "Εύκολο", "9"),
    (7, "@classmethod, @staticmethod", "Εύκολο", "10"), (8, "Η πρώτη υποκλάση", "Εύκολο", "12"),
    (9, "super() και υπερκάλυψη", "Μέτριο", "13"), (10, "Πολυμορφισμός: σχήματα", "Μέτριο", "14"),
    (11, "Duck typing: η χορωδία", "Μέτριο", "15"), (12, "Αφηρημένη κλάση με abc", "Μέτριο", "16"),
    (13, "Πολλαπλή κληρονομικότητα", "Μέτριο", "17"), (14, "Vector2D για το Pygame", "Δύσκολο", "8, 19"),
    (15, "Βαθμολόγιο με έλεγχο", "Δύσκολο", "7, 9, 20"), (16, "Μάχη χαρακτήρων", "Ο στόχος", "13, 16, 21"),
    (17, "Κλάσματα", "Για το σπίτι", "8, 10"),
])
footer(s, "ΣΤΟ SITE", "Εργαστήριο → **Μάθημα 10**. Ο έλεγχος δοκιμάζει και **την ίδια την κλάση σου**, με δικά του αντικείμενα.")

# 19 · Vector2D
s = new(19, "ΕΡΓΑΣΤΗΡΙΟ · ΔΥΣΚΟΛΟ", "Vector2D για το Pygame", lab=[14])
code(s, L, TOP, 6035040, r'''
import math

class Vector2D:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    @classmethod
    def zero(cls):
        return cls(0, 0)

    def __repr__(self):
        return f"Vector2D({self.x}, {self.y})"

    def __add__(self, other):
        return Vector2D(self.x + other.x, self.y + other.y)

    def __sub__(self, other):
        return Vector2D(self.x - other.x, self.y - other.y)

    def __mul__(self, k):
        return Vector2D(self.x * k, self.y * k)

    def __eq__(self, other):
        return self.x == other.x and self.y == other.y

    def length(self):
        return math.hypot(self.x, self.y)
''', bar=GOLD, size=8.5, tag="ΛΥΣΗ · ΔΟΚΙΜΑΣΕ ΠΡΩΤΑ ΜΟΝΟΣ/Η ΣΟΥ", tag_color=GOLD)
b = code(s, 6876288, TOP, 4617720, r'''
dx, dy = input("Ταχύτητα: ").split()
velocity = Vector2D(int(dx), int(dy))
n = int(input("Καρέ: "))
position = Vector2D.zero()
for frame in range(n):
    position = position + velocity
print("Θέση:", position)
print(f"Απόσταση: {position.length():.2f}")
print("Προηγούμενη:", position - velocity)
print("Ίδια:", position == velocity * n)
''', size=9, tag="ΤΟ ΠΡΟΓΡΑΜΜΑ")
code(s, 6876288, b + 137160, 4617720, r'''
»Θέση: Vector2D(6, 8)
»Απόσταση: 10.00
»Προηγούμενη: Vector2D(3, 4)
»Ίδια: True
''', size=9.5, tag="ΕΞΟΔΟΣ · ΤΑΧΥΤΗΤΑ 3 4 · 2 ΚΑΡΕ")
footer(s, "ΑΠΟ ΠΟΙΑ ΒΗΜΑΤΑ", "**4–5** ειδικές μέθοδοι · **6** @classmethod. Το Pygame έχει έτοιμο το **pygame.Vector2**: τώρα ξέρεις πώς δουλεύει.")

# 20 · βαθμολόγιο
s = new(20, "ΕΡΓΑΣΤΗΡΙΟ · ΔΥΣΚΟΛΟ", "Βαθμολόγιο με έλεγχο", lab=[15])
b = code(s, L, TOP, 6035040, r'''
class Student:
    def __init__(self, name, grade):
        self.name = name
        self.grade = grade

    @property
    def grade(self):
        return self._grade

    @grade.setter
    def grade(self, value):
        if not 0 <= value <= 20:
            raise ValueError("εκτός 0–20")
        self._grade = value

    def __lt__(self, other):
        return self.grade < other.grade

    def __str__(self):
        return f"{self.name:<10}{self.grade:>5.1f}"
''', bar=GOLD, size=9.5, tag="ΛΥΣΗ · ΔΟΚΙΜΑΣΕ ΠΡΩΤΑ ΜΟΝΟΣ/Η ΣΟΥ", tag_color=GOLD)
card(s, L, b + 137160, 6035040, "Ένα except, δύο λάθη",
     "Το **float(\"abc\")** και το **raise** του setter δίνουν και τα δύο **ValueError**: ένα except τα πιάνει μαζί.", tone="gold", h=868680)
b = code(s, 6876288, TOP, 4617720, r'''
students = []
with open("grades.txt", encoding="utf-8") as f:
    for line in f:
        line = line.strip()
        name, grade = line.split(";")
        try:
            students.append(Student(name, float(grade)))
        except ValueError:
            print("Παράλειψη:", line)

for s in sorted(students, reverse=True):
    print(s)
print("Καλύτερος:", max(students).name)
''', size=9, tag="ΤΟ ΠΡΟΓΡΑΜΜΑ")
code(s, 6876288, b + 137160, 4617720, r'''
»Παράλειψη: Νίκος;25
»Παράλειψη: Γιώργος;abc
»Ζωή        19.0
»Άννα       17.0
»Ελένη      12.5
»Καλύτερος: Ζωή
''', size=9.5, tag="ΕΞΟΔΟΣ")
footer(s, "ΤΟ ΑΡΧΕΙΟ", "grades.txt: **Άννα;17 · Νίκος;25 · Ελένη;12.5 · Γιώργος;abc · Ζωή;19**. Βήματα **3** setter · **5** __lt__.")

# 21 · μάχη
s = new(21, "ΕΡΓΑΣΤΗΡΙΟ · Ο ΣΤΟΧΟΣ", "Μάχη χαρακτήρων", lab=[16])
code(s, L, TOP, 6035040, r'''
from abc import ABC, abstractmethod

class Character(ABC):
    def __init__(self, name, hp):
        self.name = name
        self._hp = hp

    @property
    def hp(self):
        return self._hp

    def take_damage(self, amount):
        self._hp = max(0, self._hp - amount)

    def is_alive(self):
        return self._hp > 0

    @abstractmethod
    def attack(self, other):
        pass

    def __str__(self):
        return f"{self.name} ({self._hp} HP)"

class Warrior(Character):
    def attack(self, other):
        other.take_damage(10)
        return f"{self.name} χτυπά με σπαθί: 10"
''', bar=GOLD, size=8.5, tag="ΛΥΣΗ · ΔΟΚΙΜΑΣΕ ΠΡΩΤΑ ΜΟΝΟΣ/Η ΣΟΥ", tag_color=GOLD)
code(s, 6876288, TOP, 4617720, r'''
class Mage(Character):
    def __init__(self, name, hp, mana):
        super().__init__(name, hp)
        self.mana = mana

    def attack(self, other):
        if self.mana >= 5:
            self.mana = self.mana - 5
            other.take_damage(18)
            return f"{self.name} ρίχνει κεραυνό: 18"
        other.take_damage(3)
        return f"{self.name} χτυπά με ραβδί: 3"

def battle(a, b):
    rnd = 1
    while a.is_alive() and b.is_alive():
        print(f"Γύρος {rnd}")
        print(a.attack(b))
        if b.is_alive():
            print(b.attack(a))
        print(f"  {a} · {b}")
        rnd = rnd + 1
    winner = a if a.is_alive() else b
    print("Νικητής:", winner.name)
''', bar=GOLD, size=9, tag="ΛΥΣΗ · ΣΥΝΕΧΕΙΑ", tag_color=GOLD)
footer(s, "ΑΠΟ ΠΟΙΑ ΒΗΜΑΤΑ", "**2** property · **8** super() · **9** πολυμορφισμός: το a.attack(b) · **11** ABC. Ο Archer είναι σαν τον Warrior, με 12.")

# 22 · σύνοψη
s = new(22, "ΣΥΝΟΨΗ", "Τι κρατάμε")
table(s, L, TOP, [2834640, 4114800], [
    ["Θέλω να…", "Γράφω"],
    ["κρύψω μια τιμή", "self._balance"],
    ["διαβάζεται σαν ιδιότητα", "@property"],
    ["ελέγχω κάθε αλλαγή", "@grade.setter + raise ValueError"],
    ["+  ==  <  len()", "__add__ · __eq__ · __lt__ · __len__"],
    ["δεύτερο κατασκευαστή", "@classmethod def from_…(cls, …)"],
    ["φτιάξω υποκλάση", "class Dog(Animal):"],
    ["καλέσω τον γονέα", "super().__init__(…)"],
    ["υποχρεώσω τις υποκλάσεις", "class Shape(ABC) + @abstractmethod"],
    ["δω τη σειρά αναζήτησης", "Duck.__mro__"],
], mono=(1,), row_h=374904, size=10)
cards(s, 7790688, TOP, 3703320, [
    ("Ο χρυσός κανόνας", "**Ενθυλάκωση**: η κλάση φυλάει τους κανόνες της. **Κληρονομικότητα**: γράφεις μόνο τη διαφορά. **Πολυμορφισμός**: ένα for για όλα."),
    ("Επόμενη φορά · Δευ 14/12", "**Pygame Ι**: παράθυρο, game loop, σχεδίαση, πλήκτρα. Ο παίκτης θα είναι **κλάση** και θα κινείται με **Vector2D**.", "gold"),
])
footer(s, "ΓΙΑ ΤΟ ΣΠΙΤΙ", "Άσκηση **17**: κλάσματα που προστίθενται και πολλαπλασιάζονται (βήματα 4 και 6). Και ένα **pip install pygame**.")

finish("Μάθημα10_Ενθυλάκωση_κληρονομικότητα.pptx", 22)
