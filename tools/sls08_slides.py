# Φτιάχνει τις διαφάνειες του Εργαστηρίου 8 του Μαρκοπούλου (VirtualBox και Ubuntu), συνάντηση 8 του σχεδίου (Β.5 + Β.4).
# Οι υπολογιστές του εργαστηρίου είναι παλιοί για αληθινές VM, οπότε η πρακτική γίνεται στην ΠΡΟΣΟΜΟΙΩΣΗ του site (vmsim.js):
# «💻 Η πρώτη σου VM» (δημιουργία, εγκατάσταση, Guest Additions, snapshot) και «🔧 Σταθμοί βλαβών».
# Λίγη θεωρία, όση χρειάζεται για να ξεκινήσουν· τα υπόλοιπα τα μαθαίνουν κάνοντας (οι υποδείξεις 💡 είναι μέσα στην προσομοίωση).
# Χρήση:  py tools\sls08_slides.py   → Desktop\ΣΑΕΚ ΜΑΡΚΟΠΟΥΛΟΥ\ΣΛΣ_Εργαστήριο08_VirtualBox_και_Ubuntu.pptx
import slides_kit as K
from slides_kit import *
from sls_kit import *

start(ORIG_4)
K.STEPS = 5
N_SLIDES = 13
title_slide4("ΕΡΓΑΣΤΗΡΙΟ 8 · ΕΝΟΤΗΤΕΣ 2.1.Β.5 + 2.1.Β.4 · ΤΡΙΤΗ 08/12/2026", "VirtualBox", "και Ubuntu",
             "Η πρώτη μας εικονική μηχανή, σε προσομοίωση στο site: τη φτιάχνεις, εγκαθιστάς Ubuntu και διορθώνεις βλάβες",
             f"{K.STEPS} σύντομα βήματα θεωρίας · 5 αποστολές στην προσομοίωση · {N_SLIDES} διαφάνειες")
overview = new(nxt(), "Η ΣΗΜΕΡΙΝΗ ΔΙΑΔΡΟΜΗ", "Οι 6 ασκήσεις του εργαστηρίου")
footer(overview, "ΣΤΟ SITE", "Εργαστήριο → **Εργαστήριο 8**. Οι ασκήσεις 2–6 είναι η **προσομοίωση**: ένα VirtualBox μέσα στον browser. Η 2 πρώτα, οι υπόλοιπες με όποια σειρά θες.")


def layer(s, x, y, w, h, title, sub, fill, color=INK):
    shape(s, x, y, w, h, fill, None, MSO_SHAPE.ROUNDED_RECTANGLE)
    tf = box(s, x + 137160, y, w - 274320, h, MSO_ANCHOR.MIDDLE)
    tf.paragraphs[0].alignment = PP_ALIGN.CENTER
    run(tf.paragraphs[0], title, 13, color, SANS, bold=True)
    if sub:
        p = tf.add_paragraph(); p.alignment = PP_ALIGN.CENTER
        run(p, sub, 10, TEXT, SANS)


def numbered(s, x, y, w, items, start_n=1, gap=566928, gold_from=99):
    for i, (t, d) in enumerate(items):
        n = start_n + i
        gold = n >= gold_from
        shape(s, x, y, 411480, 411480, GOLD_BG if gold else BLUE_BG, None, MSO_SHAPE.ROUNDED_RECTANGLE)
        tf = box(s, x, y, 411480, 411480, MSO_ANCHOR.MIDDLE); tf.paragraphs[0].alignment = PP_ALIGN.CENTER
        run(tf.paragraphs[0], str(n), 14, GOLD if gold else BLUE, MONO, bold=True)
        tf = box(s, x + 548640, y - 18288, w - 548640, 448056, MSO_ANCHOR.MIDDLE)
        p = tf.paragraphs[0]; run(p, t, 12.5, INK, SANS, bold=True)
        p = tf.add_paragraph(); rich(p, d, 10.5, TEXT, SANS, bold_color=INK)
        y += gap
    return y


# βήμα 1: η εικονική μηχανή
mark(1)
s = new(nxt(), step(1, "ΕΙΚΟΝΙΚΗ ΜΗΧΑΝΗ"), "Ένας υπολογιστής μέσα στον υπολογιστή", lab=[1])
y, h, g = TOP + 91440, 777240, 118872
half = (COL_W - g) // 2
layer(s, L, y, half, h, "Guest · Ubuntu", "η VM μας", BLUE_BG, BLUE)
layer(s, L + half + g, y, half, h, "Guest · άλλο ΛΣ", "π.χ. Windows για δοκιμές", BLUE_BG, BLUE)
y += h + g
layer(s, L, y, COL_W, h, "Hypervisor · VirtualBox", "μοιράζει CPU, RAM και δίσκο στις VM", GOLD_BG, GOLD)
y += h + g
layer(s, L, y, COL_W, h, "Host ΛΣ · Windows 10", "το ΛΣ του υπολογιστή του εργαστηρίου", "EEF1F6")
y += h + g
layer(s, L, y, COL_W, h, "Υλικό", "CPU · RAM · δίσκος · κάρτα δικτύου", "E3E7EE")
cards(s, COL_R, TOP, COL_RW, [
    ("Οι τρεις όροι", "**Host**: ο αληθινός υπολογιστής.\n**Guest**: το ΛΣ μέσα στη VM.\n**Hypervisor**: το πρόγραμμα που φτιάχνει τις VM και τους μοιράζει τους πόρους."),
    ("Γιατί VM;", "Δοκιμές **χωρίς κίνδυνο** · **πολλά ΛΣ** σε ένα PC · **snapshot** = κουμπί αναίρεσης · μεταφέρεται σαν αρχείο.", "gold"),
    ("Γιατί προσομοίωση σήμερα;", "Μια VM θέλει **δυνατό** host. Τα PC του εργαστηρίου είναι παλιά: δουλεύουμε σε ένα **VirtualBox μέσα στον browser**, με τα ίδια μενού."),
])
footer(s, "ΔΙΑΝΟΜΗ", "Linux = μόνο ο **πυρήνας** (1991). **Ubuntu** = διανομή: πυρήνας + προγράμματα + γραφικό. 24.04 **LTS** = Απρίλιος 2024, 5 χρόνια ενημερώσεις.")

quiz_solution([1], "Host, guest και hypervisor: λύση", [
    ["Ο αληθινός υπολογιστής του εργαστηρίου", "host", "Ο «οικοδεσπότης»: πάνω του τρέχουν όλα."],
    ["Το Ubuntu μέσα σε ένα παράθυρο", "guest", "Ο «φιλοξενούμενος»: νομίζει ότι έχει δικό του υπολογιστή."],
    ["Μοιράζει CPU, RAM, δίσκο στις VM", "hypervisor", "VirtualBox, VMware, Hyper-V (Εργαστήριο 11)."],
    ["«Υπολογιστής» φτιαγμένος από λογισμικό", "εικονική μηχανή (VM)", "Εικονικός επεξεργαστής, μνήμη, δίσκος, κάρτα δικτύου."],
    ["Αρχείο που η VM βλέπει σαν δίσκο", "εικονικός δίσκος (VDI)", "Σβήνεις το αρχείο = σβήνεις τον «δίσκο» της VM."],
    ["Η «φωτογραφία» της VM", "snapshot", "Γυρνάς σε αυτή με ένα κλικ (βήμα 4)."],
], "Η VM **δεν ξέρει** ότι είναι εικονική, εκτός αν ρωτήσει: στο Ubuntu, Ρυθμίσεις → Σχετικά → **Μοντέλο υλικού: VirtualBox**.", row_h=594360)

# βήμα 2: ο οδηγός «New»
mark(2)
s = new(nxt(), step(2, "Η ΝΕΑ VM"), "Ο οδηγός «New» και ο κανόνας του μισού", lab=[2])
table(s, L, TOP, [2743200, 4114800, W - 6858000], [
    ["Στο VirtualBox", "Τι βάζεις", "Γιατί"],
    ["Name and Operating System", "Όνομα: **Ubuntu** · ISO Image: ubuntu-24.04.1-desktop-amd64.iso", "το ISO είναι η «εικόνα» του DVD εγκατάστασης"],
    ["Skip Unattended Installation", "**✔ τσεκαρισμένο**", "αλλιώς εγκαθίσταται μόνο του, χωρίς να δεις τίποτα"],
    ["Hardware · Base Memory", "**4096 MB** (στο πράσινο)", "ποτέ πάνω από τη μισή RAM του host · κάτω από 2048 αποτυγχάνει"],
    ["Hardware · Processors", "**2**", "ποτέ πάνω από τους μισούς πυρήνες"],
    ["Virtual Hard Disk", "**25 GB**, χωρίς «Pre-allocate Full Size»", "δυναμικός: μεγαλώνει όσο γράφεις"],
], size=11, row_h=548640)
footer(s, "ΚΑΝΟΝΑΣ", "Ο host της προσομοίωσης: **8 GB, 4 πυρήνες** → η VM **4 GB, 2 πυρήνες**. Πάρε πολλά, και ο host «σέρνεται» (θα το δεις στον σταθμό 3!).")

# βήμα 3: η εγκατάσταση
s = new(nxt(), step(3, "ΕΓΚΑΤΑΣΤΑΣΗ"), "Η εγκατάσταση του Ubuntu", lab=[2])
steps9 = [("Start → «Try or Install Ubuntu»", "η VM ξεκινά από το ISO, σαν από DVD"), ("Γλώσσα και πληκτρολόγιο", "Ελληνικά"), ("Σύνδεση · Εγκατάσταση", "όχι «Δοκιμή»: θέλουμε εγκατάσταση"),
          ("Εφαρμογές", "Προεπιλογή"), ("Δίσκος: «Διαγραφή δίσκου»", "σβήνει **μόνο τον ΕΙΚΟΝΙΚΟ** δίσκο!"),
          ("Λογαριασμός", "όνομα χρήστη με **μικρά λατινικά**, κωδικός"), ("Ζώνη ώρας", "Europe/Athens"), ("Εγκατάσταση και Restart", "όσο πιο λίγη RAM, τόσο πιο αργά"),
          ("Σύνδεση", "με τον κωδικό του βήματος 6")]
numbered(s, COL_L, TOP + 45720, COL_W, steps9[:5], 1, gap=777240)
numbered(s, COL_R, TOP + 45720, COL_RW, steps9[5:], 6, gap=777240, gold_from=9)
footer(s, "ΓΡΑΨ' ΤΟ ΚΑΠΟΥ", "Τον **κωδικό** σου: θα τον ζητά το Ubuntu κάθε φορά που εγκαθιστάς κάτι (είσαι ο διαχειριστής της VM).")

# βήμα 4: Guest Additions και snapshot
s = new(nxt(), step(4, "GUEST ADDITIONS ΚΑΙ SNAPSHOT"), "Η VM «δένει» με τον host", lab=[2])
cards(s, COL_L, TOP, COL_W, [
    ("Guest Additions: τι δίνουν", "Οθόνη που **γεμίζει το παράθυρο** (χωρίς αυτά: 800 × 600) · **κοινό πρόχειρο** · σύρσιμο αρχείων."),
    ("Πώς μπαίνουν", "Στο παράθυρο της VM: **Devices → Insert Guest Additions CD image…** → στο Ubuntu: Αρχεία → 💿 **VBox_GAs** → **Εκτέλεση λογισμικού** → κωδικός → **επανεκκίνηση**."),
    ("Κοινό πρόχειρο", "**Devices → Shared Clipboard → Bidirectional**: Ctrl + C στα Windows, Ctrl + V στο Ubuntu."),
])
cards(s, COL_R, TOP, COL_RW, [
    ("Snapshot", "**Machine → Take Snapshot…** → «Καθαρή εγκατάσταση». Επιστροφή: 📸 **Snapshots → Restore** (με τη VM κλειστή).", "gold"),
    ("Δεν είναι backup", "Το snapshot ζει στον **ίδιο** δίσκο με τη VM. Χάλασε ο δίσκος του host; Χάθηκαν όλα.", "gold"),
    ("Host key = δεξί Ctrl", "Στην αληθινή VM ελευθερώνει το ποντίκι που «κόλλησε» μέσα της.", "gold"),
])
footer(s, "ΣΥΝΗΘΕΙΑ", "Snapshot **πριν** από κάθε ρίσκο: νέα προγράμματα, αλλαγές ρυθμίσεων, «πειράματα».")

# πώς δουλεύει η προσομοίωση
s = new(nxt(), "ΑΣΚΗΣΗ 2 · Ο ΣΤΟΧΟΣ", "💻 Η πρώτη σου VM, στην προσομοίωση", lab=[2])
y = prompt(s, L, TOP, W, "Στο site ανοίγει ένα **VirtualBox μέσα στον browser**, πάνω σε ένα παλιό PC του εργαστηρίου (8 GB RAM, 4 πυρήνες). "
           "Φτιάχνεις τη VM, εγκαθιστάς το Ubuntu οθόνη-οθόνη, βάζεις Guest Additions, κοινό πρόχειρο και snapshot. **9 αποστολές**, με 💡 υπόδειξη στην καθεμία.",
           tag="Η ΑΠΟΣΤΟΛΗ") + 182880
table(s, COL_L, y, [2286000, COL_W - 2286000], [
    ["Στην οθόνη", "Τι είναι"], ["🎯 Αποστολές", "τι πρέπει να κάνεις · ✓ όταν γίνει"], ["🔎 Βρες και γράψε", "απαντήσεις που βρίσκεις μέσα στη VM"],
    ["🗂 Manager", "το VirtualBox: New, Settings, Start, Snapshots"], ["🖥 [Running]", "το παράθυρο της VM που τρέχει"],
], size=11, row_h=420624)
cards(s, COL_R, y, COL_RW, [
    ("Μενού του παραθύρου της VM", "**Machine**: snapshot, power off · **Devices**: ISO, κοινό πρόχειρο, Guest Additions."),
    ("Τι μένει", "Η πρόοδός σου **μένει** στον browser. «↺ Από την αρχή» = νέα αρχή.", "gold"),
])
footer(s, "ΤΕΛΟΣ", "Όλες οι αποστολές ✓ και οι 3 απαντήσεις: **+20 XP**. Αν έχεις δυνατό PC στο σπίτι: κάν' το και με το αληθινό VirtualBox!")

# νέες ασκήσεις στην προσομοίωση: 3 · 4 · 5
mark(3)
s = new(nxt(), "ΑΣΚΗΣΗ 3 · ΣΤΗΝ ΠΡΟΣΟΜΟΙΩΣΗ", "📸 Σπάσε και σώσε", lab=[3])
table(s, COL_L, TOP, [457200, COL_W - 457200], [
    ["#", "Κάνεις"], ["1", "**snapshot** «Πριν το πείραμα»"], ["2", "φτιάχνεις στα Έγγραφα το **ergasia.txt**"], ["3", "**διαβάζεις** το script του Άρη"],
    ["4", "το **τρέχεις**: η VM χαλάει (kernel panic)"], ["5", "**Restore** στο snapshot: σώθηκε!"], ["6", "…αλλά πού είναι το ergasia.txt;"],
], mono=(0,), size=11.5, row_h=502920)
cards(s, COL_R, TOP, COL_RW, [
    ("Διάβασε πριν τρέξεις", "Το script έλεγε **sudo rm -rf /boot**: σβήνει αρχεία του ίδιου του ΛΣ. Ένα κλικ στο «Εμφάνιση» θα το έδειχνε."),
    ("Snapshot ≠ backup", "Η επαναφορά γυρίζει **όλη** τη VM πίσω: και το σύστημα και **τα αρχεία σου**. Ό,τι έφτιαξες μετά το snapshot χάνεται.", "gold"),
])
footer(s, "ΚΑΝΟΝΑΣ", "Snapshot πριν το ρίσκο. Αντίγραφο των αρχείων σου **έξω** από τη VM (USB, cloud) για ό,τι δεν θες να χαθεί.")

mark(4)
s = new(nxt(), "ΑΣΚΗΣΗ 4 · ΣΤΗΝ ΠΡΟΣΟΜΟΙΩΣΗ", "🐑 Κλώνος και .ova: μια VM για τη Μαρία", lab=[4])
table(s, L, TOP, [2286000, 4206240, W - 6492240], [
    ["Τρόπος", "Τι κάνει", "Πότε"],
    ["Full clone", "πλήρες, ανεξάρτητο αντίγραφο όλου του δίσκου", "μια δεύτερη VM στο ίδιο PC"],
    ["Linked clone", "μοιράζεται τον δίσκο του αρχικού: μικρό, αλλά εξαρτάται από αυτόν", "πολλές δοκιμαστικές VM με λίγο χώρο"],
    ["Export Appliance (.ova)", "ΕΝΑ αρχείο με ρυθμίσεις + δίσκο", "η VM σε **άλλο** PC (USB, cloud)"],
    ["Import Appliance", "νέα VM από ένα .ova", "παραλαμβάνεις τη VM κάποιου άλλου"],
], size=11.5, row_h=594360)
footer(s, "MAC", "Στον κλώνο διάλεξε **Generate new MAC addresses**: δύο κάρτες δικτύου με ίδια MAC στο ίδιο δίκτυο «μπερδεύονται». Ο κλώνος έχει **ίδιους χρήστες και κωδικούς**.")

mark(5)
s = new(nxt(), "ΑΣΚΗΣΗ 5 · ΣΤΗΝ ΠΡΟΣΟΜΟΙΩΣΗ", "🪟 Windows 11 σε VM: πιο απαιτητικά", lab=[5])
table(s, L, TOP, [3108960, 2743200, W - 5852160], [
    ["Απαίτηση", "Ubuntu 24.04", "Windows 11"],
    ["Μνήμη", "2 GB (καλύτερα 4)", "**4 GB**"], ["Επεξεργαστές", "1–2", "**2**"], ["Δίσκος", "25 GB", "**64 GB**"],
    ["UEFI (Enable EFI)", "προαιρετικό", "**υποχρεωτικό**"], ["TPM", "—", "**TPM 2.0**"], ["Secure Boot", "προαιρετικό", "**υποχρεωτικό**"],
    ["Άδεια χρήσης", "ελεύθερη (ΕΛ/ΛΑΚ)", "κλειδί προϊόντος (εμπορική)"],
], size=11.5, row_h=502920, hl={(i, 2): BLUE for i in range(1, 7)})
footer(s, "ΣΤΟ HOST ΜΑΣ", "8 GB / 4 πυρήνες → η VM των Windows παίρνει **ακριβώς** τα μισά. Στα παλιά PC, ένα σύστημα που «χωράει» άνετα είναι το Linux.")

# βήμα 5: σταθμοί βλαβών
mark(6)
s = new(nxt(), step(5, "ΣΤΑΘΜΟΙ ΒΛΑΒΩΝ"), "🔧 Τέσσερις VM που «δεν δουλεύουν»", lab=[6])
table(s, L, TOP, [3017520, 3291840, W - 6309360], [
    ["Σταθμός · σύμπτωμα", "Τι σκέφτεσαι", "Πού κοιτάζεις"],
    ["1 · Καμία VM δεν ξεκινά: «VT-x is disabled»", "η εικονικοποίηση είναι κλειστή στον host", "🧰 Tools → BIOS του host"],
    ["2 · «No bootable medium found!»", "η VM δεν έχει από πού να ξεκινήσει", "⚙️ Settings → Storage"],
    ["3 · Ο host «σέρνεται»", "η VM πήρε πάρα πολλά", "⚙️ Settings → System"],
    ["4 · «Kernel panic» μετά από πείραμα", "κάτι χάλασε μέσα στη VM", "📸 Snapshots"],
], size=11.5, row_h=640080)
footer(s, "ΜΕΘΟΔΟΣ", "Όπως στο Εργαστήριο 7: **σύμπτωμα → αιτία → λύση**. Πάτα πρώτα ▶ Start για να δεις το σύμπτωμα. Ρυθμίσεις αλλάζουν **με τη VM κλειστή**.")

# σύνοψη
s = new(nxt(), "ΣΥΝΟΨΗ", "Τι κρατάμε από σήμερα")
cards(s, COL_L, TOP, COL_W, [
    ("Εικονική μηχανή", "**Host** (αληθινός) · **guest** (μέσα στη VM) · **hypervisor** (VirtualBox) που μοιράζει τους πόρους."),
    ("Η VM μας", "ISO του Ubuntu · **4096 MB** · **2** CPU · δίσκος **25 GB** δυναμικός · Skip Unattended."),
    ("Η εγκατάσταση", "Διαγραφή δίσκου = **μόνο ο εικονικός** · χρήστης με μικρά λατινικά · ο κωδικός σου = διαχειριστής."),
])
cards(s, COL_R, TOP, COL_RW, [
    ("Guest Additions και snapshot", "Οθόνη, κοινό πρόχειρο · **snapshot** πριν από κάθε ρίσκο (δεν είναι backup).", "gold"),
    ("Κλώνοι, .ova, Windows, βλάβες", "Full/linked clone με νέα MAC · .ova για άλλο PC · Windows 11 = UEFI + TPM 2.0 + 64 GB · VT-x, ISO, πόροι, Restore.", "gold"),
    ("Επόμενο εργαστήριο · Τρίτη 15/12", "Πρώτη μέρα στην Pixel Owl: δουλειά στο **Ubuntu με γραφικό περιβάλλον**, πάλι στην προσομοίωση.", "gold"),
])
footer(s, "ΕΡΩΤΗΣΗ", "Τι κάνεις **πριν** από κάθε επικίνδυνη αλλαγή στη VM; **Snapshot!**")

NAMES = ["Host, guest και hypervisor", "💻 Η πρώτη σου VM", "📸 Σπάσε και σώσε", "🐑 Κλώνος και .ova", "🪟 Windows 11 σε VM", "🔧 Σταθμοί βλαβών"]
LEVELS = ["Εύκολο", "Ο στόχος", "Μέτριο", "Μέτριο", "Δύσκολο", "Μέτριο"]
def where(n):
    sl = sorted(set(EX[n][0]))
    if EX[n][1] and EX[n][1] != sl[-1]: return f"{sl[-1]} → {EX[n][1]}"
    return f"{sl[0]}–{sl[-1]}" if len(sl) > 1 else f"{sl[0]}"
EX.setdefault(2, [[], None])[0].extend([5, 6, 7, 8])
lab_overview(overview, [(n, NAMES[n - 1], LEVELS[n - 1], where(n)) for n in range(1, 7)])
tf = box(overview, L, 5577840, W, 274320, MSO_ANCHOR.MIDDLE)
rich(tf.paragraphs[0], "Οι υποδείξεις 💡 και οι έλεγχοι είναι **μέσα** στην προσομοίωση: δεν χρειάζονται διαφάνειες λύσεων.", 11, MUTED)

finish("ΣΛΣ_Εργαστήριο08_VirtualBox_και_Ubuntu.pptx", N_SLIDES, "ΣΑΕΚ ΜΑΡΚΟΠΟΥΛΟΥ")
ids = "e8a e8vm e8snap e8clone e8win e8faults".split()
print("REFS:", ", ".join(f'{ids[n - 1]}: ["8", {sorted(set(EX[n][0]))}]' for n in range(1, 7)))
