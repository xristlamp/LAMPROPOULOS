# Φτιάχνει τις διαφάνειες του Εργαστηρίου 9 του Μαρκοπούλου (Linux: γραφικό περιβάλλον, σύστημα αρχείων, βασικές εντολές bash),
# συνάντηση 9 του σχεδίου μαθήματος (Β.4). Ίδιο ύφος με τα Εργαστήρια 3–8.
# Οι έξοδοι στις λύσεις είναι αυτές του εξομοιωτή του lab.js (η VM του Εργαστηρίου 8, με το kastro_log.txt και τις εικόνες του Kastro).
# Χρήση:  py tools\sls09_slides.py   → Desktop\ΣΑΕΚ ΜΑΡΚΟΠΟΥΛΟΥ\ΣΛΣ_Εργαστήριο09_Linux_και_bash.pptx
import slides_kit as K
from slides_kit import *
from sls_kit import *

start(ORIG_4)
K.STEPS = 9
N_SLIDES = 24
title_slide4("ΕΡΓΑΣΤΗΡΙΟ 9 · ΕΝΟΤΗΤΑ 2.1.Β.4 · ΤΡΙΤΗ 15/12/2026", "Linux", "και bash",
             "Το γραφικό περιβάλλον GNOME, το δέντρο καταλόγων και οι βασικές εντολές του τερματικού, μέσα στη VM σου",
             f"Θεωρία σε {K.STEPS} μικρά βήματα + 12 ασκήσεις με λύσεις · πίνακας cmd ↔ bash · {N_SLIDES} διαφάνειες")
overview = overview_slide(12)

# βήμα 1: GNOME
mark(1)
s = new(nxt(), step(1, "ΤΟ GNOME"), "Το γραφικό περιβάλλον του Ubuntu", lab=[1])
table(s, COL_L, TOP, [2286000, COL_W - 2286000], [
    ["Windows", "Ubuntu (GNOME)"],
    ["Γραμμή εργασιών", "**Dock**: η μπάρα αριστερά"],
    ["Μενού Έναρξη", "**Δραστηριότητες**: πλήκτρο Super"],
    ["Εξερεύνηση αρχείων", "**Αρχεία** (Files)"],
    ["Microsoft Store", "**App Center**"],
    ["Ρυθμίσεις", "**Ρυθμίσεις** (Settings)"],
    ["Διαχείριση Εργασιών", "**Παρακολούθηση συστήματος**"],
    ["Γραμμή εντολών (cmd)", "**Τερματικό**: Ctrl + Alt + T"],
], size=11, row_h=502920)
cards(s, COL_R, TOP, COL_RW, [
    ("Super = το πλήκτρο των Windows", "Πατάς **Super** και γράφεις: «term» → Τερματικό, «files» → Αρχεία. Όπως η αναζήτηση της Έναρξης."),
    ("Πολλές επιφάνειες εργασίας", "Super + **PgUp / PgDn** αλλάζει επιφάνεια. Όπως οι εικονικές επιφάνειες των Windows (Εργαστήριο 6)."),
    ("App Center", "Εγκατάσταση με ένα κλικ. Από το τερματικό, το ίδιο κάνει το **apt** (Εργαστήριο 10).", "gold"),
])
footer(s, "ΔΟΚΙΜΑΣΕ", "Στη VM: άνοιξε τα **Αρχεία**, μετά το **Τερματικό**, και βάλε το Τερματικό στο Dock (δεξί κλικ → Pin to Dash).")

quiz_solution([1], "Windows ή GNOME: λύση", [
    ["Γραμμή εργασιών", "Dock", "Τα ανοιχτά και τα αγαπημένα προγράμματα."],
    ["Μενού Έναρξη", "Δραστηριότητες / Super", "Super και γράφεις: η αναζήτηση βρίσκει τα πάντα."],
    ["Εξερεύνηση αρχείων", "Αρχεία (Files)", "Λέγεται και Nautilus."],
    ["Microsoft Store", "App Center", "Στις παλιότερες εκδόσεις: «Ubuntu Software»."],
    ["Ρυθμίσεις / Πίνακας Ελέγχου", "Ρυθμίσεις (Settings)", "Δίκτυο, οθόνη, χρήστες, ήχος."],
    ["Διαχείριση Εργασιών", "Παρακολούθηση συστήματος", "Το γραφικό ps / top / kill."],
    ["Γραμμή εντολών", "Τερματικό", "Ctrl + Alt + T. Εκεί τρέχει το κέλυφος bash."],
], "Το γραφικό αλλάζει από διανομή σε διανομή. Οι **εντολές** του τερματικού είναι ίδιες παντού.", row_h=521208)

# βήμα 2: το δέντρο καταλόγων
mark(2, 3)
s = new(nxt(), step(2, "ΤΟ ΔΕΝΤΡΟ"), "Μία ρίζα για όλα: η /", lab=[2, 3])
code(s, COL_L, TOP, COL_W, '''
/
├── bin      εντολές: ls, cat, bash
├── etc      ρυθμίσεις του συστήματος
├── home
│   └── mathitis   ← το «σπίτι» σου (~)
├── tmp      προσωρινά, για όλους
├── var      log και ό,τι αλλάζει συνέχεια
├── dev      συσκευές (sda = ο δίσκος)
└── root     το «σπίτι» του διαχειριστή
''', size=12, tag="ΤΟ ΔΕΝΤΡΟ ΚΑΤΑΛΟΓΩΝ")
cards(s, COL_R, TOP, COL_RW, [
    ("Απόλυτη και σχετική διαδρομή", "**Απόλυτη**: ξεκινά από τη / → /home/mathitis/Documents\n**Σχετική**: από εκεί που είσαι → Documents, ../Desktop"),
    ("Τα σύμβολα", "**~** το σπίτι σου · **.** εδώ · **..** ένα επίπεδο πάνω · **pwd** πού είμαι;"),
    ("Διαφορές από τα Windows", "**/** αντί για \\ · κανένα C: · **Documents ≠ documents** (κεφαλαία-πεζά μετράνε!)", "gold"),
])
footer(s, "ΣΥΓΚΡΙΣΗ", "C:\\ → **/** · C:\\Users\\mathitis → **/home/mathitis** · C:\\Windows\\System32 → **/bin** και **/etc**")

quiz_solution([2], "Το δέντρο καταλόγων: λύση", [
    ["Η ρίζα", "/", "Ένα δέντρο για όλους τους δίσκους, όχι C:, D:."],
    ["Τα «σπίτια» των χρηστών", "/home", "Το δικό σου: /home/mathitis, ή σκέτο ~."],
    ["Αρχεία ρυθμίσεων", "/etc", "Π.χ. /etc/hostname, /etc/passwd."],
    ["Βασικά προγράμματα-εντολές", "/bin", "Εκεί «μένουν» το ls, το cat, το bash."],
    ["Αρχεία που αλλάζουν (log)", "/var", "Π.χ. /var/log/syslog."],
    ["Προσωρινά αρχεία", "/tmp", "Γράφουν όλοι, σβήνονται στην επανεκκίνηση."],
    ["Οι συσκευές", "/dev", "Στο Linux «όλα είναι αρχεία», ακόμα και ο δίσκος."],
], "Χάθηκες; **pwd** για το πού είσαι, σκέτο **cd** για να γυρίσεις σπίτι.", row_h=521208)

term_solution(
    (3, '''
pwd
»/home/mathitis
cd /
ls
»bin  boot  dev  etc  home  media  opt  proc  root  sbin  tmp  usr  var
cd etc
cat hostname
»saek-pc
cd
cd /home/mathitis/Documents
cd ../Desktop
pwd
»/home/mathitis/Desktop
''', "/etc/hostname: **saek-pc** (το όνομα του υπολογιστή).\nΣπίτι: **/home/mathitis** (σύντομα: **~**).\n**..** = ο «γονικός» φάκελος, ένα επίπεδο πάνω.\nΚάθε απόλυτη διαδρομή ξεκινά από **/**.\nΤο cd etc δούλεψε γιατί ήσουν ήδη στη /: σχετική διαδρομή."),
    None, "Η γραμμή εντολών δείχνει πάντα πού είσαι: **mathitis@saek-pc:~/Desktop$**. Το ~ είναι το σπίτι σου.", pre="$ ")

# βήμα 3: ls
mark(4)
s = new(nxt(), step(3, "LS"), "Τι έχει εδώ; Το ls και οι παράμετροί του", lab=[4])
code(s, COL_L, TOP, COL_W, '''
$ ls -la
»drwxr-x--- 2 mathitis mathitis 4096 Oct  6 .
»drwxr-xr-x 2 root     root     4096 Oct  6 ..
»-rw-r--r-- 1 mathitis mathitis   29 Oct  6 .bashrc
»drwxr-xr-x 2 mathitis mathitis 4096 Oct  6 Desktop
»drwxr-xr-x 2 mathitis mathitis 4096 Oct  6 Documents
''', size=10, tag="ΜΙΑ ΓΡΑΜΜΗ ΤΟΥ LS -L")
table(s, L, TOP + 1965960, [2834640, COL_W - 2834640], [
    ["Κομμάτι", "Σημαίνει"], ["d ή -", "φάκελος ή αρχείο"], ["rwxr-x---", "δικαιώματα (Εργαστήριο 10)"], ["mathitis mathitis", "ιδιοκτήτης και ομάδα"], ["4096 · Oct 6", "μέγεθος και ημερομηνία"],
], mono=(0,), size=10.5, row_h=347472)
table(s, COL_R, TOP, [1463040, COL_RW - 1463040], [
    ["Παράμετρος", "Τι κάνει"], ["ls", "τα ονόματα"], ["ls -l", "λεπτομέρειες (long)"], ["ls -a", "και τα κρυφά (all)"],
    ["ls -h", "μεγέθη σε K, M, G (human)"], ["ls -R", "και ό,τι έχουν οι υποφάκελοι"], ["ls -ld φάκελος", "ο ίδιος ο φάκελος, όχι το περιεχόμενο"],
], mono=(0,), size=11, row_h=457200)
footer(s, "ΚΡΥΦΑ", "Στο Linux κρυφό είναι όποιο αρχείο αρχίζει από **τελεία** (.bashrc). Οι παράμετροι ενώνονται: **ls -lah** = -l -a -h.")

term_solution(
    (4, '''
ls
»Desktop  Documents  Downloads  Music  Pictures
ls -a
».  ..  .bashrc  Desktop  Documents  Downloads  Music  Pictures
ls -lah
»total 32K
»drwxr-x--- 2 mathitis mathitis 4.0K Oct  6 10:15 .
»drwxr-xr-x 2 root     root     4.0K Oct  6 10:15 ..
»-rw-r--r-- 1 mathitis mathitis   29 Oct  6 10:15 .bashrc
»drwxr-xr-x 2 mathitis mathitis 4.0K Oct  6 10:15 Desktop
»drwxr-xr-x 2 mathitis mathitis 4.0K Oct  6 10:15 Documents
»…
''', "Κρυφό αρχείο: **.bashrc** (οι ρυθμίσεις του bash).\nΗ γραμμή ενός φακέλου ξεκινά με **d**.\n**.** = ο ίδιος ο φάκελος · **..** = ο γονικός.\nΤο **-h** έγραψε 4.0K αντί για 4096."),
    None, "Στη δική σου VM θα δεις περισσότερα κρυφά: .profile, .cache, .config… Είναι οι ρυθμίσεις των προγραμμάτων σου.", pre="$ ")

# βήμα 4: αρχεία και φάκελοι
mark(5)
s = new(nxt(), step(4, "ΑΡΧΕΙΑ ΚΑΙ ΦΑΚΕΛΟΙ"), "Φτιάχνω, αντιγράφω, μετακινώ, σβήνω", lab=[5])
table(s, L, TOP, [3200400, 4206240, W - 7406640], [
    ["Εντολή bash", "Τι κάνει", "Στο cmd"],
    ["mkdir saek · mkdir -p a/b/c", "φάκελος · και όλη η διαδρομή", "md"],
    ["touch notes.txt", "άδειο αρχείο", "type nul > notes.txt"],
    ["cp a.txt b.txt · cp -r A B", "αντιγραφή · ολόκληρου φακέλου", "copy · xcopy"],
    ["mv a.txt b.txt · mv a.txt Docs/", "μετονομασία · μετακίνηση", "ren · move"],
    ["rm a.txt · rm -r Fakelos", "σβήνει αρχείο · φάκελο με ό,τι έχει", "del · rd /s"],
    ["rmdir Fakelos", "σβήνει ΜΟΝΟ άδειο φάκελο", "rd"],
], mono=(0, 2), size=11, row_h=502920)
footer(s, "ΠΡΟΣΟΧΗ", "Στο τερματικό **δεν υπάρχει Κάδος**: το rm σβήνει οριστικά. Και δεν ρωτά «Are you sure?». Διάβαζε πριν πατήσεις Enter!")

term_solution(
    (5, '''
mkdir dokimi
cd dokimi
touch a.txt b.txt
cp a.txt c.txt
mv b.txt neo.txt
rm a.txt
ls
»c.txt  neo.txt
cd ..
rmdir dokimi
»rmdir: failed to remove 'dokimi': Directory not empty
rm -r dokimi
''', "Το **mv** κάνει και μετακίνηση και μετονομασία.\nrmdir: **Directory not empty**: σβήνει μόνο άδειους φακέλους.\nΤα αρχεία του rm δεν πάνε **πουθενά**: χάνονται οριστικά."),
    None, "Σιωπή = επιτυχία. Στο bash οι εντολές που πετυχαίνουν **δεν γράφουν τίποτα**. Μόνο τα λάθη μιλάνε.", pre="$ ")

# βήμα 5: διαβάζω αρχεία
mark(6, 7)
s = new(nxt(), step(5, "ΔΙΑΒΑΖΩ ΑΡΧΕΙΑ"), "cat, less, head, tail, wc και βοήθεια", lab=[6, 7])
table(s, COL_L, TOP, [2743200, COL_W - 2743200], [
    ["Εντολή", "Δείχνει"], ["cat αρχείο", "όλο το αρχείο"], ["less αρχείο", "σελίδα-σελίδα (q για έξοδο)"],
    ["head -n 5 αρχείο", "τις 5 πρώτες γραμμές"], ["tail -n 3 αρχείο", "τις 3 τελευταίες"], ["wc -l αρχείο", "πόσες γραμμές έχει"],
    ["man ls · ls --help", "εγχειρίδιο · σύντομη βοήθεια"],
], mono=(0,), size=11, row_h=457200)
table(s, COL_R, TOP, [1920240, COL_RW - 1920240], [
    ["Πλήκτρο", "Τι κάνει"], ["Tab", "συμπληρώνει ονόματα (2× = επιλογές)"], ["↑ / ↓", "προηγούμενες εντολές"], ["Ctrl + C", "σταματά την εντολή"],
    ["Ctrl + Shift + C / V", "αντιγραφή / επικόλληση"], ["Ctrl + L · clear", "καθαρίζει την οθόνη"], ["history", "όλες οι εντολές σου"],
], mono=(0,), size=11, row_h=457200)
footer(s, "ΠΑΓΙΔΑ", "Στο τερματικό το **Ctrl + C ΔΕΝ είναι αντιγραφή**: σταματά ό,τι τρέχει. Αντιγραφή = **Ctrl + Shift + C**.")

term_solution(
    (6, '''
head -n 5 Documents/kastro_log.txt
»18:02:00 INFO Kastro v0.9 ξεκίνησε
»18:02:13 INFO Ανάλυση οθόνης 1280x720
»18:02:26 INFO Φόρτωση επιπέδου 1
»18:02:39 INFO Ο ήρωας ξεκινά με 3 ζωές
»18:02:52 INFO Μάζεψε νόμισμα (+10)
tail -n 3 Documents/kastro_log.txt
»18:10:01 INFO Μάζεψε νόμισμα (+10)
»18:10:14 INFO Μάζεψε νόμισμα (+10)
»18:10:27 INFO Τέλος παιχνιδιού: σκορ 4210
wc -l Documents/kastro_log.txt
»40 Documents/kastro_log.txt
''', "**40** γραμμές · τελικό σκορ **4210** · έκδοση **0.9**.\ncat = όλο · less = σελίδα-σελίδα · head / tail = αρχή / τέλος · wc -l = μέτρημα.\nΜε **Tab**: γράφεις «Doc» + Tab, «ka» + Tab."),
    None, "Τα log είναι συχνά **χιλιάδες** γραμμές: κανείς δεν τα διαβάζει με cat. tail για τα τελευταία, grep για να ψάξεις (βήμα 6).", pre="$ ")

quiz_solution([7], "Βοήθεια και συντομεύσεις: λύση", [
    ["Εγχειρίδιο του ls", "man ls", "Βγαίνεις με q. Σύντομα: ls --help."],
    ["«cd Docu» + Tab", "γίνεται «cd Documents/»", "Λιγότερη πληκτρολόγηση, κανένα ορθογραφικό."],
    ["↑", "η προηγούμενη εντολή", "Πατάς πολλές φορές για παλιότερες."],
    ["Εντολή που «κόλλησε»", "Ctrl + C", "Στέλνει σήμα διακοπής (SIGINT, Εργαστήριο 2)."],
    ["Αντιγραφή στο Τερματικό", "Ctrl + Shift + C", "Επικόλληση: Ctrl + Shift + V."],
    ["history", "όλες οι εντολές σου", "Αριθμημένες: θα το χρειαστείς στο παραδοτέο."],
    ["Καθαρίζει την οθόνη", "clear (ή Ctrl + L)", "Το cls είναι του cmd."],
], "Οι προχωρημένοι χρήστες δεν θυμούνται περισσότερα: πατάνε περισσότερο **Tab** και **↑**.", row_h=521208)

# βήμα 6: grep και find
mark(8)
s = new(nxt(), step(6, "ΨΑΧΝΩ"), "grep μέσα στα αρχεία, find για αρχεία", lab=[8])
b = code(s, COL_L, TOP, COL_W, '''
grep ERROR kastro_log.txt       # γραμμές με ERROR
grep -i boss kastro_log.txt     # Boss, boss, BOSS
grep -c ERROR kastro_log.txt    # πόσες γραμμές
grep -n ERROR kastro_log.txt    # με αριθμό γραμμής
grep -v INFO kastro_log.txt     # όσες ΔΕΝ έχουν INFO
''', size=10.5, tag="GREP · ΜΕΣΑ ΣΤΑ ΑΡΧΕΙΑ")
code(s, COL_R, TOP, COL_RW, '''
find ~ -name "*.png"        # εικόνες στο σπίτι σου
find . -iname "readme*"     # χωρίς διάκριση πεζών
find Documents -type f      # μόνο αρχεία
find / -name passwd         # σε όλο το σύστημα
''', size=10.5, tag="FIND · ΑΡΧΕΙΑ ΜΕ ΒΑΣΗ ΤΟ ΟΝΟΜΑ")
card(s, COL_R, TOP + 1828800, COL_RW, "Εισαγωγικά στο find",
     'Γράφε **"*.png"** με εισαγωγικά: αλλιώς το bash «ανοίγει» το * στον τρέχοντα φάκελο πριν τρέξει το find.', tone="gold")
card(s, COL_L, b + 182880, COL_W, "Στο cmd", "grep = **findstr** (ή find \"λέξη\") · find -name = **dir /s *.png**")
footer(s, "ΚΑΝΟΝΑΣ", "**grep** = ψάχνω ΚΕΙΜΕΝΟ μέσα στα αρχεία · **find** = ψάχνω ΑΡΧΕΙΑ με βάση το όνομα ή το είδος τους.")

term_solution(
    (8, '''
grep ERROR Documents/kastro_log.txt
»18:04:36 ERROR Δεν βρέθηκε το αρχείο level2_music.mp3
»18:07:51 ERROR Λείπει η εικόνα boss_attack.png
»18:09:09 ERROR Αποτυχία αποθήκευσης: Permission denied (save/slot1.dat)
grep -c ERROR Documents/kastro_log.txt
»3
grep -i boss Documents/kastro_log.txt
»18:06:20 INFO Ο Boss εμφανίστηκε στο επίπεδο 3
»18:07:51 ERROR Λείπει η εικόνα boss_attack.png
find ~ -name "*.png"
»/home/mathitis/Downloads/eikona.png
»/home/mathitis/Pictures/kastro/castle.png
»/home/mathitis/Pictures/kastro/door.png
»/home/mathitis/Pictures/kastro/hero.png
''', "**3** ERROR · το πρώτο στις **18:04:36**.\nΤο grep -i βρήκε **2** γραμμές: «Boss» και «boss». Χωρίς -i θα έβρισκε μόνο τη μία!\nΤο find βρήκε **4** εικόνες .png.\nΤο 3ο ERROR (Permission denied) το εξηγεί το Εργαστήριο 10."),
    None, "Ο τεχνικός του Εργαστηρίου 7 θα έκανε το ίδιο: **grep ERROR** στο log είναι η πρώτη κίνηση σε κάθε βλάβη προγράμματος.", pre="$ ")

# βήμα 7: ανακατεύθυνση και σωλήνες
mark(9)
s = new(nxt(), step(7, "> >> |"), "Ανακατεύθυνση και σωλήνες", lab=[9])
y = TOP + 91440
bw, bg_ = 2286000, 594360
for k, (t, d) in enumerate([("ps aux", "όλες οι διεργασίες"), ("grep firefox", "μόνο του firefox"), ("wc -l", "μέτρα τις γραμμές")]):
    x = L + k * (bw + bg_)
    shape(s, x, y, bw, 777240, BLUE_BG if k < 2 else GOLD_BG, None, MSO_SHAPE.ROUNDED_RECTANGLE)
    tf = box(s, x, y, bw, 777240, MSO_ANCHOR.MIDDLE); tf.paragraphs[0].alignment = PP_ALIGN.CENTER
    run(tf.paragraphs[0], t, 14, INK, MONO, bold=True)
    p = tf.add_paragraph(); p.alignment = PP_ALIGN.CENTER; run(p, d, 10.5, TEXT, SANS)
    if k < 2:
        tf = box(s, x + bw, y, bg_, 777240, MSO_ANCHOR.MIDDLE); tf.paragraphs[0].alignment = PP_ALIGN.CENTER
        run(tf.paragraphs[0], "|", 24, BLUE, MONO, bold=True)
tf = box(s, L + 3 * bw + 2 * bg_ + 182880, y, W - 3 * bw - 2 * bg_ - 182880, 777240, MSO_ANCHOR.MIDDLE)
rich(tf.paragraphs[0], "→ **6**", 20, INK, MONO)
table(s, L, y + 1005840, [1828800, W - 1828800], [
    ["Σύμβολο", "Τι κάνει"],
    ["εντολή > αρχείο", "γράφει την έξοδο στο αρχείο · αν υπάρχει, **σβήνει ό,τι είχε**"],
    ["εντολή >> αρχείο", "**προσθέτει** την έξοδο στο τέλος του αρχείου"],
    ["εντολή1 | εντολή2", "η έξοδος της 1ης γίνεται **είσοδος** της 2ης (σωλήνας)"],
], mono=(0,), size=11.5, row_h=502920)
footer(s, "ΓΝΩΣΤΑ", "Ίδια σύμβολα με το cmd του Εργαστηρίου 5. Στο αρχείο ή στον σωλήνα, το ls γράφει **ένα όνομα ανά γραμμή**.")

term_solution(
    (9, '''
ls Documents > lista.txt
echo "--- τέλος λίστας ---" >> lista.txt
cat lista.txt
»kastro_log.txt
»programma.txt
»sxolio.txt
»--- τέλος λίστας ---
ps aux | grep firefox | wc -l
»6
''', "Το lista.txt έχει **4** γραμμές: 3 ονόματα + το echo.\n**6** διεργασίες firefox: ο browser και 5 καρτέλες.\nΤο **>** σβήνει ό,τι είχε το αρχείο · το **>>** προσθέτει."),
    None, "Στο αληθινό Ubuntu το ps aux | grep firefox βγάζει **μία παραπάνω**: τη γραμμή του ίδιου του grep! Ακριβέστερα: pgrep -c firefox.", pre="$ ")

# βήμα 8: το Kastro σε bash
mark(10)
s = new(nxt(), step(8, "ΤΟ KASTRO ΣΕ BASH"), "Ένα project της Pixel Owl, μόνο με bash", lab=[10])
y = prompt(s, L, TOP, W, "Θυμάσαι την αποστολή Kastro του Εργαστηρίου 5; Στήσε τον φάκελο του **kastro2**: τρεις υποφάκελοι, δύο αρχεία κώδικα, "
           "οι εικόνες από το Pictures/kastro και ένα README.md. Με όσο λιγότερες εντολές γίνεται.") + 182880
code(s, COL_L, y, COL_W, '''
kastro2
├── assets
│   ├── castle.png
│   ├── door.png
│   └── hero.png
├── docs
│   └── README.md
└── src
    ├── main.js
    └── player.js
''', size=10.5, tag="Ο ΣΤΟΧΟΣ")
cards(s, COL_R, y, COL_RW, [
    ("Πολλοί φάκελοι με μία εντολή", "**mkdir -p kastro2/{src,assets,docs}**: τα άγκιστρα { } «πολλαπλασιάζουν» το όνομα."),
    ("Πολλά αρχεία με μία εντολή", "**cp Pictures/kastro/*.png kastro2/assets/**: το * σημαίνει «ό,τι να 'ναι».", "gold"),
])
footer(s, "ΕΛΕΓΧΟΣ", "Δες όλο το δέντρο με **ls -R kastro2** ή **find kastro2**. (Το tree θέλει εγκατάσταση: Εργαστήριο 10.)")

term_solution(
    (10, '''
mkdir -p kastro2/{src,assets,docs}
touch kastro2/src/main.js kastro2/src/player.js
cp Pictures/kastro/*.png kastro2/assets/
echo "# Kastro 2 · Pixel Owl" > kastro2/docs/README.md
ls -R kastro2
»kastro2:
»assets  docs  src
»
»kastro2/assets:
»castle.png  door.png  hero.png
»
»kastro2/docs:
»README.md
»
»kastro2/src:
»main.js  player.js
''', "**6** αρχεία: 2 .js, 3 .png, 1 README.md.\nΤο **-p** φτιάχνει και τον kastro2 και τους υποφακέλους μαζί.\nΣτο Εργαστήριο 5 το ίδιο ήθελε md για κάθε φάκελο χωριστά."),
    None, "Τέσσερις εντολές για ένα ολόκληρο project. Αυτό είναι το «μυστικό» του τερματικού: **επανάληψη χωρίς κλικ**.", pre="$ ")

# βήμα 9: cmd ↔ bash
mark(11)
mark_sol([11])
s = new(nxt(), step(9, "CMD ↔ BASH"), "Ο πίνακας αντιστοιχίας", lab=[11])
rows = [["dir", "ls"], ["cd", "cd"], ["md", "mkdir"], ["copy", "cp"], ["move · ren", "mv"], ["del", "rm"],
        ["type", "cat"], ["cls", "clear"], ["findstr", "grep"], ["tasklist", "ps aux"], ["taskkill", "kill"], ["εντολή /?", "man εντολή"]]
for k, part in enumerate((rows[:6], rows[6:])):
    table(s, COL_L if k == 0 else COL_R, TOP, [2286000, (COL_W if k == 0 else COL_RW) - 2286000], [["cmd (Windows)", "bash (Linux)"]] + part,
          mono=(0, 1), size=13, row_h=548640, hl={(i + 1, 1): BLUE for i in range(len(part))})
footer(s, "ΙΔΙΑ", "Τα **> >> |**, το αστεράκι (*) και το **cd ..** δουλεύουν ίδια και στα δύο. Διαφορές: **/** αντί για \\ και κεφαλαία ≠ πεζά.")

# το παραδοτέο
mark(12)
s = new(nxt(), "ΑΣΚΗΣΗ 12 · Ο ΣΤΟΧΟΣ · ΤΟ ΠΑΡΑΔΟΤΕΟ", "Πίνακας αντιστοιχίας και ιστορικό", lab=[12])
y = prompt(s, L, TOP, W, "Στον φάκελο **ergasia9** της VM σου: (1) το **antistoixia.txt** με τουλάχιστον 8 γραμμές «cmd = bash» "
           "και (2) το ιστορικό των εντολών σου στο **ergasia9.txt**, με το history.") + 182880
code(s, COL_L, y, COL_W, '''
mkdir ergasia9
cd ergasia9
echo "dir = ls" > antistoixia.txt
echo "cd = cd" >> antistoixia.txt
echo "md = mkdir" >> antistoixia.txt
… (άλλες 5 γραμμές με >>)
wc -l antistoixia.txt
history > ergasia9.txt
''', size=10.5, tag="ΣΤΟ ΤΕΡΜΑΤΙΚΟ ΤΗΣ VM")
table(s, COL_R, y, [2286000, COL_RW - 2286000], [
    ["Αρχείο", "Τι έχει"], ["antistoixia.txt", "≥ 8 γραμμές «cmd = bash»"], ["ergasia9.txt", "όλες οι εντολές του μαθήματος"],
], mono=(0,), size=11, row_h=457200)
card(s, COL_R, y + 1554480, COL_RW, "Γιατί το history;", "Δείχνει **πώς** δούλεψες, όχι μόνο το αποτέλεσμα: κάθε εντολή, με τη σειρά.", tone="gold")
footer(s, "ΑΝΕΒΑΣΕ", "τα **antistoixia.txt** και **ergasia9.txt** (σύρ' τα από τη VM στα Windows ή με το κοινό πρόχειρο).")

term_solution(
    (12, '''
mkdir ergasia9
cd ergasia9
echo "dir = ls" > antistoixia.txt
echo "cd = cd" >> antistoixia.txt
echo "md = mkdir" >> antistoixia.txt
echo "copy = cp" >> antistoixia.txt
echo "move = mv" >> antistoixia.txt
echo "del = rm" >> antistoixia.txt
echo "type = cat" >> antistoixia.txt
echo "findstr = grep" >> antistoixia.txt
wc -l antistoixia.txt
»8 antistoixia.txt
history > ergasia9.txt
head -n 3 ergasia9.txt
»    1  mkdir ergasia9
»    2  cd ergasia9
»    3  echo "dir = ls" > antistoixia.txt
''', "**8** γραμμές στον πίνακα (ή όσες έγραψες).\nΗ αντίστοιχη του type: **cat**.\nΜόνο η **1η** γραμμή με >, αλλιώς σβήνεις όσες έγραψες πριν!\nΤο history > αρχείο σώζει και την ίδια την εντολή history."),
    None, "Τα δύο αρχεία μαζί δείχνουν **τι** ξέρεις (ο πίνακας) και **πώς** δούλεψες (το ιστορικό).", pre="$ ")

# σύνοψη
s = new(nxt(), "ΣΥΝΟΨΗ", "Τι κρατάμε από σήμερα")
cards(s, COL_L, TOP, COL_W, [
    ("GNOME", "Dock · Δραστηριότητες (**Super**) · Αρχεία · App Center · Τερματικό (**Ctrl + Alt + T**)."),
    ("Το δέντρο", "Μία ρίζα **/** · σπίτι **/home/mathitis = ~** · ρυθμίσεις /etc · απόλυτη από / ή σχετική από εκεί που είσαι."),
    ("Αρχεία", "**ls -lah** · mkdir -p · touch · cp · **mv** (και μετονομασία) · rm -r: **χωρίς Κάδο**."),
])
cards(s, COL_R, TOP, COL_RW, [
    ("Διάβασμα και ψάξιμο", "cat · less · head · tail · wc -l · **grep** (κείμενο) · **find** (αρχεία).", "gold"),
    ("Σύμβολα", "**>** νέο αρχείο · **>>** προσθήκη · **|** σωλήνας · Tab και ↑ για ταχύτητα.", "gold"),
    ("Επόμενο εργαστήριο · Τρίτη 22/12", "**Δικαιώματα**, χρήστες, **sudo**, πακέτα με **apt**, διεργασίες, **tar**. Και το **τεστ 2** (cmd και bash).", "gold"),
])
footer(s, "ΕΡΩΤΗΣΗ", "Ποια εντολή του bash κάνει τη δουλειά ΚΑΙ του move ΚΑΙ του ren; **mv**")

NAMES = ["Windows ή GNOME;", "Το δέντρο καταλόγων", "Περιήγηση στο δέντρο", "ls: λεπτομέρειες και κρυφά", "Φτιάχνω, αντιγράφω, μετακινώ, σβήνω",
         "Διαβάζω αρχεία", "Βοήθεια και συντομεύσεις", "grep και find: ψάχνω", "Ανακατεύθυνση και σωλήνες", "Το Kastro, τώρα σε bash",
         "cmd ↔ bash", "Πίνακας αντιστοιχίας και ιστορικό"]
LEVELS = ["Εύκολο", "Εύκολο", "Εύκολο", "Εύκολο", "Μέτριο", "Μέτριο", "Εύκολο", "Μέτριο", "Μέτριο", "Δύσκολο", "Εύκολο", "Ο στόχος"]
fill_overview(overview, NAMES, LEVELS)

finish("ΣΛΣ_Εργαστήριο09_Linux_και_bash.pptx", N_SLIDES, "ΣΑΕΚ ΜΑΡΚΟΠΟΥΛΟΥ")
print_refs(9, 12)
