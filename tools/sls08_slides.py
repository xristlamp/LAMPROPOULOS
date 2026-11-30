# Φτιάχνει τις διαφάνειες του Εργαστηρίου 8 του Μαρκοπούλου (VirtualBox και εγκατάσταση Ubuntu),
# συνάντηση 8 του σχεδίου μαθήματος (Β.5 + Β.4). Ίδιο ύφος με τα Εργαστήρια 3–7.
# Οι έξοδοι στις λύσεις είναι αυτές του εξομοιωτή του lab.js («η δική σου VM»: 2 πυρήνες, 4 GB, 25 GB, NAT).
# Χρήση:  py tools\sls08_slides.py   → Desktop\ΣΑΕΚ ΜΑΡΚΟΠΟΥΛΟΥ\ΣΛΣ_Εργαστήριο08_VirtualBox_και_Ubuntu.pptx
import slides_kit as K
from slides_kit import *
from sls_kit import *

start(ORIG_4)
K.STEPS = 7
N_SLIDES = 21
title_slide4("ΕΡΓΑΣΤΗΡΙΟ 8 · ΕΝΟΤΗΤΕΣ 2.1.Β.5 + 2.1.Β.4 · ΤΡΙΤΗ 08/12/2026", "VirtualBox", "και Ubuntu",
             "Η πρώτη μας εικονική μηχανή: host, guest, hypervisor, οι διανομές Linux και η εγκατάσταση του Ubuntu βήμα-βήμα",
             f"Θεωρία σε {K.STEPS} μικρά βήματα + 11 ασκήσεις με λύσεις · η δική σου VM με snapshot · {N_SLIDES} διαφάνειες")
overview = overview_slide(11)


def layer(s, x, y, w, h, title, sub, fill, color=INK):
    shape(s, x, y, w, h, fill, None, MSO_SHAPE.ROUNDED_RECTANGLE)
    tf = box(s, x + 137160, y, w - 274320, h, MSO_ANCHOR.MIDDLE)
    tf.paragraphs[0].alignment = PP_ALIGN.CENTER
    run(tf.paragraphs[0], title, 13, color, SANS, bold=True)
    if sub:
        p = tf.add_paragraph(); p.alignment = PP_ALIGN.CENTER
        run(p, sub, 10, TEXT, SANS)


def numbered(s, x, y, w, items, start_n=1, gap=566928, gold_from=99):
    """αριθμημένα βήματα: (τίτλος, περιγραφή)"""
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
layer(s, L, y, COL_W, h, "Host ΛΣ · Windows 11", "το ΛΣ του υπολογιστή του εργαστηρίου", "EEF1F6")
y += h + g
layer(s, L, y, COL_W, h, "Υλικό", "CPU · RAM · δίσκος · κάρτα δικτύου", "E3E7EE")
cards(s, COL_R, TOP, COL_RW, [
    ("Οι τρεις όροι", "**Host**: ο αληθινός υπολογιστής.\n**Guest**: το ΛΣ που τρέχει μέσα στη VM.\n**Hypervisor**: το πρόγραμμα που φτιάχνει τις VM και τους μοιράζει τους πόρους."),
    ("Γιατί εικονική μηχανή;", "Δοκιμές **χωρίς κίνδυνο** για τον host · **πολλά ΛΣ** σε ένα PC · **snapshot** = κουμπί αναίρεσης · μεταφέρεται σε άλλο PC σαν αρχείο (.ova).", "gold"),
    ("Ο δίσκος της VM", "Ένα **αρχείο** στον host (π.χ. Ubuntu.vdi) που η VM το «βλέπει» σαν σκληρό δίσκο."),
])
footer(s, "ΣΗΜΕΡΑ", "Φτιάχνουμε **τη δική σου** VM με Ubuntu: εκεί θα δουλεύουμε Linux, χωρίς να πειράξουμε τα Windows του εργαστηρίου.")

quiz_solution([1], "Host, guest και hypervisor: λύση", [
    ["Ο αληθινός υπολογιστής του εργαστηρίου", "host", "Ο «οικοδεσπότης»: πάνω του τρέχουν όλα."],
    ["Το Ubuntu μέσα σε ένα παράθυρο", "guest", "Ο «φιλοξενούμενος»: νομίζει ότι έχει δικό του υπολογιστή."],
    ["Μοιράζει CPU, RAM, δίσκο στις VM", "hypervisor", "VirtualBox, VMware, Hyper-V (περισσότερα στο Εργαστήριο 11)."],
    ["«Υπολογιστής» φτιαγμένος από λογισμικό", "εικονική μηχανή (VM)", "Έχει εικονικό επεξεργαστή, μνήμη, δίσκο, κάρτα δικτύου."],
    ["Αρχείο που η VM βλέπει σαν δίσκο", "εικονικός δίσκος (VDI)", "Σβήνεις το αρχείο = σβήνεις τον «δίσκο» της VM."],
    ["Η «φωτογραφία» της VM", "snapshot", "Γυρνάς σε αυτή με ένα κλικ (βήμα 5)."],
], "Η VM **δεν ξέρει** ότι είναι εικονική, εκτός αν ρωτήσει (άσκηση 8). Το ΛΣ της δουλεύει όπως σε αληθινό υπολογιστή.", row_h=594360)

# βήμα 2: Linux και διανομές
mark(2, 3)
s = new(nxt(), step(2, "LINUX ΚΑΙ ΔΙΑΝΟΜΕΣ"), "Ένας πυρήνας, πολλές διανομές", lab=[2, 3])
b = card(s, COL_L, TOP, COL_W, "Πυρήνας ≠ διανομή",
         "Ο **πυρήνας** (kernel) Linux μιλά με το υλικό. Η **διανομή** = πυρήνας + εντολές + γραφικό περιβάλλον + προγράμματα + διαχειριστής πακέτων.")
table(s, COL_L, b + 137160, [1005840, COL_W - 1005840], [
    ["Έτος", "Τι έγινε"], ["1969", "**Unix** στα Bell Labs: ο «παππούς»"], ["1983", "**GNU**: ελεύθερο λογισμικό για όλους"],
    ["1991", "**Linux**: ο πυρήνας του Linus Torvalds, 21 ετών"], ["1993", "**Debian**"], ["2004", "**Ubuntu**, βασισμένο στο Debian"],
], mono=(0,), size=10.5, row_h=347472)
table(s, COL_R, TOP, [1554480, COL_RW - 1554480], [
    ["Διανομή", "Για ποιον"],
    ["Ubuntu", "αρχάριους και desktop · τεράστια κοινότητα"],
    ["Linux Mint", "όσους έρχονται από Windows"],
    ["Debian", "servers · σταθερότητα πάνω απ' όλα"],
    ["Fedora", "τα πιο νέα · τη στηρίζει η Red Hat"],
    ["Arch Linux", "προχωρημένους · τα στήνεις όλα μόνος σου"],
], size=11, row_h=548640, hl={(1, 0): BLUE})
footer(s, "ΕΚΔΟΣΕΙΣ", "**24.04** = Απρίλιος 2024. **LTS** (Long Term Support) = ενημερώσεις για 5 χρόνια. Νέα LTS κάθε 2 χρόνια.")

quiz_solution([2], "Linux, πυρήνας και διανομές: λύση", [
    ["Ποιος έγραψε τον πυρήνα και πότε", "Linus Torvalds, 1991", "Ως φοιτητής στη Φινλανδία, για το δικό του PC."],
    ["Από ποιο ΛΣ «εμπνεύστηκε»", "Unix", "Γι' αυτό Linux και macOS μοιάζουν στις εντολές."],
    ["Τι είναι ο πυρήνας", "μιλά απευθείας με το υλικό", "Μνήμη, επεξεργαστής, δίσκοι, συσκευές (Εργαστήριο 1)."],
    ["Τι είναι το Ubuntu", "διανομή Linux", "Πυρήνας Linux + όλα τα υπόλοιπα."],
    ["Σε ποια βασίζεται", "Debian", "Από εκεί και το apt του Εργαστηρίου 10."],
    ["Το 24.04", "Απρίλιος 2024", "Έτος.μήνας κυκλοφορίας."],
    ["Το LTS", "ενημερώσεις για 5 χρόνια", "Ιδανικό για σχολεία, εταιρείες, servers."],
], "Linux σκέτο = μόνο ο πυρήνας. Όταν λέμε «βάλαμε Linux», εννοούμε **μια διανομή**.", row_h=521208)

quiz_solution([3], "Ποια διανομή για ποιον: λύση", [
    ["Πρώτη φορά, θέλω πολλή βοήθεια", "Ubuntu", "Οι περισσότερες απαντήσεις στο Internet είναι για Ubuntu."],
    ["Μενού σαν την Έναρξη", "Linux Mint", "Βασίζεται στο Ubuntu, με περιβάλλον που θυμίζει Windows."],
    ["Server για χρόνια", "Debian", "Αλλάζει αργά και προσεκτικά: λιγότερες εκπλήξεις."],
    ["Τα πιο καινούργια", "Fedora", "Δοκιμάζει πρώτη ό,τι θα έρθει στο Red Hat Enterprise Linux."],
    ["Τα στήνω όλα μόνος μου", "Arch Linux", "Ξεκινάς από τη γραμμή εντολών, χωρίς γραφικό."],
    ["Σήμερα στο VirtualBox", "Ubuntu", "24.04 LTS, Desktop έκδοση."],
], "Δεν υπάρχει «η καλύτερη» διανομή: υπάρχει η **κατάλληλη** για κάθε χρήση και κάθε επιχείρηση.", row_h=594360)

# βήμα 3: ο οδηγός «Νέα»
mark(4)
s = new(nxt(), step(3, "Η ΝΕΑ VM"), "Ο οδηγός «Νέα» (New) βήμα-βήμα", lab=[4])
table(s, L, TOP, [2743200, 4114800, W - 6858000], [
    ["Στο VirtualBox", "Τι βάζεις", "Γιατί"],
    ["Name and Operating System", "Όνομα: **Ubuntu-Eponymo** · ISO Image: ubuntu-24.04-desktop-amd64.iso", "ο τύπος (Linux, Ubuntu 64-bit) βγαίνει μόνος του"],
    ["Skip Unattended Installation", "**✔ τσεκαρισμένο**", "θέλουμε να δούμε την εγκατάσταση βήμα-βήμα"],
    ["Hardware · Base Memory", "**4096 MB**", "ποτέ πάνω από τη μισή RAM του host"],
    ["Hardware · Processors", "**2**", "ποτέ όλους τους πυρήνες του host"],
    ["Virtual Hard Disk", "**25 GB**, VDI, χωρίς «Pre-allocate Full Size»", "δυναμικός: μεγαλώνει όσο γράφεις"],
    ["Summary → Finish", "έλεγχος και τέλος", "η VM εμφανίζεται στη λίστα αριστερά"],
], size=11, row_h=521208)
footer(s, "ΚΑΝΟΝΑΣ", "Host 8 GB / 4 πυρήνες → VM **4 GB / 2 πυρήνες**. Δώσε της πολλά, και «σέρνονται» και οι δύο.")

quiz_solution([4], "Οι ρυθμίσεις της νέας VM: λύση", [
    ["RAM για το Ubuntu", "4096 MB", "Με 8192 ο host μένει χωρίς μνήμη, με 512 το Ubuntu δεν ξεκινά."],
    ["Επεξεργαστές", "2", "Ο host χρειάζεται τους δικούς του για να μην «κολλάει»."],
    ["Μέγεθος δίσκου", "25 GB", "Το Ubuntu θέλει τουλάχιστον ~25 GB."],
    ["Τύπος δίσκου", "VDI, δυναμικά εκχωρούμενος", "Πιάνει χώρο στον host μόνο όσο γεμίζει."],
    ["Χώρος στον host αμέσως", "σχεδόν τίποτα", "Το .vdi μεγαλώνει μαζί με τα αρχεία της VM."],
    ["Το αρχείο .iso", "η «εικόνα» του DVD εγκατάστασης", "Η VM το «βάζει» στον εικονικό της οπτικό δίσκο."],
], "Αν ο host έχει **16 GB**, δίνεις άνετα 8 GB. Ο κανόνας είναι η **μισή**, όχι ένας σταθερός αριθμός.", row_h=594360)

# βήμα 4: η εγκατάσταση
mark(5)
s = new(nxt(), step(4, "ΕΓΚΑΤΑΣΤΑΣΗ"), "Η εγκατάσταση του Ubuntu", lab=[5])
steps9 = [("Νέα VM", "όνομα, τύπος Linux, το ISO"), ("RAM και επεξεργαστές", "**4096 MB** και **2** CPU"), ("Δίσκος", "VDI **25 GB**, δυναμικός"),
          ("Start → «Install Ubuntu»", "Interactive installation · Default selection"),
          ("Γλώσσα, πληκτρολόγιο, δίσκος", "**Erase disk and install Ubuntu**: μόνο ο ΕΙΚΟΝΙΚΟΣ δίσκος!"),
          ("Χρήστης και κωδικός", "όνομα, κωδικός, ζώνη ώρας **Athens**"), ("Restart", "σύνδεση με τον χρήστη σου"),
          ("Guest Additions", "οθόνη, πρόχειρο, σύρσιμο (βήμα 5)"), ("Snapshot", "**«Καθαρή εγκατάσταση»**")]
numbered(s, COL_L, TOP + 45720, COL_W, steps9[:5], 1, gap=777240)
numbered(s, COL_R, TOP + 45720, COL_RW, steps9[5:], 6, gap=777240, gold_from=8)
footer(s, "ΓΡΑΨ' ΤΟ ΚΑΠΟΥ", "Το **όνομα χρήστη** και τον **κωδικό** σου: θα τον ζητά το sudo από το Εργαστήριο 10. Χωρίς αυτόν δεν γίνεσαι διαχειριστής.")

quiz_solution([5], "Η εγκατάσταση βήμα-βήμα: λύση", [
    ["1ο", "Νέα VM: όνομα, τύπος, ISO", "Χωρίς ISO δεν έχει από πού να ξεκινήσει."],
    ["2ο", "RAM 4096 MB, 2 CPU", "Ο οδηγός ρωτά πρώτα για το «υλικό»…"],
    ["3ο", "Δίσκος VDI 25 GB", "…και μετά για τον δίσκο."],
    ["4ο", "Start → «Install Ubuntu»", "Η VM ξεκινά από το ISO, σαν από DVD."],
    ["5ο", "Γλώσσα, πληκτρολόγιο, Erase disk", "Σβήνει μόνο το .vdi, όχι τα Windows του host!"],
    ["6ο", "Χρήστης, κωδικός, ζώνη ώρας", "Ο πρώτος χρήστης είναι και διαχειριστής (sudo)."],
    ["7ο", "Restart και σύνδεση", "Το VirtualBox «βγάζει» μόνο του το ISO."],
    ["8ο", "Guest Additions", "Θέλουν το Ubuntu ήδη εγκατεστημένο."],
    ["9ο", "Snapshot «Καθαρή εγκατάσταση»", "Τελευταίο: για να επιστρέφεις σε ένα σύστημα που δουλεύει."],
], "Η εγκατάσταση κρατά 10–20 λεπτά. Στο μεταξύ: οι ασκήσεις 1–4 στο site!", row_h=420624)

# βήμα 5: Guest Additions και snapshot
mark(6)
s = new(nxt(), step(5, "GUEST ADDITIONS ΚΑΙ SNAPSHOT"), "Η VM «δένει» με τον host", lab=[6])
b = card(s, COL_L, TOP, COL_W, "Guest Additions: τι δίνουν",
         "Οθόνη που αλλάζει μέγεθος με το παράθυρο · **κοινό πρόχειρο** · σύρσιμο αρχείων · πιο γρήγορα γραφικά.")
code(s, COL_L, b + 137160, COL_W, '''
# στο VirtualBox: Devices → Insert Guest Additions CD image…
# μετά, μέσα στο Ubuntu, στο Τερματικό (Ctrl + Alt + T):
sudo apt install -y build-essential bzip2
cd /media/$USER/VBox_GAs_*
sudo ./VBoxLinuxAdditions.run
sudo reboot
''', size=10, tag="ΕΓΚΑΤΑΣΤΑΣΗ")
cards(s, COL_R, TOP, COL_RW, [
    ("Host key = δεξί Ctrl", "Ελευθερώνει το ποντίκι που «κόλλησε» μέσα στη VM. Δεξί Ctrl + F = πλήρης οθόνη."),
    ("Κοινό πρόχειρο", "**Devices → Shared Clipboard → Bidirectional**: Ctrl + C στα Windows, Ctrl + V στο Ubuntu."),
    ("Snapshot", "**Machine → Take Snapshot…** → «Καθαρή εγκατάσταση». Επιστροφή: Snapshots → **Restore**.\nΔεν είναι backup: ζει στον ίδιο δίσκο με τη VM.", "gold"),
])
footer(s, "ΣΥΝΗΘΕΙΑ", "Snapshot **πριν** από κάθε ρίσκο: νέα προγράμματα, αλλαγές ρυθμίσεων, «πειράματα».")

quiz_solution([6], "Guest Additions και snapshot: λύση", [
    ["Τι κερδίζεις με τα Guest Additions", "οθόνη, πρόχειρο, σύρσιμο", "Χωρίς αυτά η VM δουλεύει, αλλά άβολα."],
    ["Ποντίκι «κολλημένο» στη VM", "δεξί Ctrl (Host key)", "Φαίνεται κάτω δεξιά στο παράθυρο της VM."],
    ["Κοινό πρόχειρο", "Devices → Shared Clipboard", "Bidirectional = και προς τις δύο μεριές."],
    ["Τι κρατά ένα snapshot", "όλη την κατάσταση της VM", "Δίσκο, ρυθμίσεις, και (αν τρέχει) τη μνήμη."],
    ["Είναι backup;", "όχι", "Χάλασε ο δίσκος του host; Χάθηκαν μαζί VM και snapshots."],
    ["Πότε παίρνεις snapshot", "πριν από κάθε ρίσκο", "Φτηνό, γρήγορο, σώζει ώρες."],
], "Snapshot = **αναίρεση** για όλο το ΛΣ. Backup = **αντίγραφο σε άλλο μέσο** (Εργαστήριο 10: tar).", row_h=594360)

# βήμα 6: από μέσα
mark(7, 8, 9)
s = new(nxt(), step(6, "ΑΠΟ ΜΕΣΑ"), "Το νέο σου Ubuntu, από το Τερματικό", lab=[7, 8, 9])
code(s, COL_L, TOP, COL_W, '''
cat /etc/os-release    # διανομή και έκδοση
uname -r               # έκδοση του πυρήνα
lsb_release -a         # τα ίδια, συνοπτικά
lscpu                  # επεξεργαστής
free -h                # μνήμη RAM
df -h                  # δίσκοι
hostnamectl            # η «ταυτότητα» του μηχανήματος
ps aux | grep VBox     # τα Guest Additions
ip a                   # διεύθυνση δικτύου
''', size=10.5, tag="ΣΤΟ ΤΕΡΜΑΤΙΚΟ ΤΗΣ VM · CTRL + ALT + T")
cards(s, COL_R, TOP, COL_RW, [
    ("Η VM βλέπει ό,τι της δώσαμε", "**2** πυρήνες, **~3,8 GiB** RAM (λίγη την κρατά ο πυρήνας), δίσκο **25 GB**."),
    ("Ξέρει ότι είναι VM;", "Αν ρωτήσει: **hostnamectl** → Virtualization: oracle, Hardware Model: **VirtualBox**."),
    ("Δίκτυο NAT", "Η VM παίρνει **10.0.2.15** από το VirtualBox και βγαίνει στο Internet «πίσω» από τον host (Εργαστήριο 11).", "gold"),
])
footer(s, "ΣΤΟ SITE", "Οι ασκήσεις 7–9 τρέχουν σε εξομοιωτή «της δικής σου VM»: αν το VirtualBox δεν δουλεύει ακόμη, κάν' τες εκεί.")

term_solution(
    (7, '''
cat /etc/os-release
»PRETTY_NAME="Ubuntu 24.04.1 LTS"
»VERSION_ID="24.04"
»VERSION_CODENAME=noble
»ID=ubuntu
»ID_LIKE=debian
uname -r
»6.8.0-45-generic
whoami
»mathitis
''', "Έκδοση **24.04**, με όνομα **noble**.\nΒασίζεται στο **debian** (ID_LIKE).\nΠυρήνας **6.8.0-45-generic** (στη δική σου VM ίσως νεότερος)."),
    (8, '''
lscpu
»CPU(s):                   2
»  Hypervisor vendor:      KVM
free -h
»               total        used        free
»Mem:           3.8Gi       1.4Gi       1.1Gi
df -h
»Filesystem      Size  Used Avail Use% Mounted on
»/dev/sda2        25G   11G   13G  46% /
hostnamectl
»  Virtualization: oracle
» Hardware Vendor: innotek GmbH
»  Hardware Model: VirtualBox
''', "**2** πυρήνες · **3,8** GiB · δίσκος **25** G.\nHardware Model: **VirtualBox**.\nΟ επεξεργαστής είναι ο αληθινός του host: η VM βλέπει μόνο 2 πυρήνες του."),
    "Η VM «νομίζει» ότι είναι κανονικός υπολογιστής: βλέπει **μόνο** ό,τι της έδωσες στον οδηγό «Νέα».", pre="$ ")

term_solution(
    (9, '''
ps aux | grep VBox
»root      4477 ... /usr/sbin/VBoxService --pidfile ...
»root      4485 ... /usr/bin/VBoxDRMClient
»mathitis  4524 ... /usr/bin/VBoxClient --clipboard
»mathitis  4538 ... /usr/bin/VBoxClient --draganddrop
»mathitis  4552 ... /usr/bin/VBoxClient --seamless
systemd-detect-virt
»oracle
ip a
»2: enp0s3: <BROADCAST,MULTICAST,UP,LOWER_UP> ...
»    inet 10.0.2.15/24 brd 10.0.2.255 scope global ...
''', "**3** διεργασίες VBoxClient, μία ανά «υπηρεσία».\nΤο κοινό πρόχειρο: **--clipboard**.\nsystemd-detect-virt: **oracle** (η Oracle φτιάχνει το VirtualBox).\nIP: **10.0.2.15** (NAT)."),
    None, "Τα Guest Additions είναι **διεργασίες** σαν όλες τις άλλες: τις βλέπεις με ps και τις «σκοτώνεις» με kill (Εργαστήριο 2).", pre="$ ")

# βήμα 7: προβλήματα
mark(10)
s = new(nxt(), step(7, "ΠΡΟΒΛΗΜΑΤΑ"), "Όταν η VM δεν συνεργάζεται", lab=[10])
table(s, L, TOP, [3474720, 3200400, W - 6675120], [
    ["Σύμπτωμα", "Αιτία", "Λύση"],
    ["«VT-x is not available»", "κλειστή εικονικοποίηση στο BIOS", "BIOS → Intel VT-x / AMD-V (SVM) → Enabled"],
    ["«No bootable medium found!»", "δεν «μπήκε» το ISO", "Settings → Storage → Optical Drive → το .iso"],
    ["Μικρή οθόνη, δεν αλλάζει μέγεθος", "λείπουν τα Guest Additions", "εγκατάσταση Guest Additions (βήμα 5)"],
    ["Το ποντίκι δεν βγαίνει από τη VM", "η VM «κράτησε» το ποντίκι", "δεξί Ctrl (Host key)"],
    ["Ο host «σέρνεται»", "πολλή RAM / πολλοί πυρήνες στη VM", "VM κλειστή → Settings → System: λιγότερα"],
    ["Το Ubuntu δεν ξεκινά μετά από αλλαγή", "κάτι «χάλασε» μέσα στη VM", "Snapshots → Restore"],
], size=11, row_h=548640)
footer(s, "ΧΕΛΩΝΑ", "Πράσινη **χελώνα** κάτω δεξιά = το VirtualBox τρέχει πάνω στο **Hyper-V** των Windows: δουλεύει, αλλά πιο αργά.")

quiz_solution([10], "Όταν κάτι δεν πάει καλά: λύση", [
    ["«VT-x is not available»", "εικονικοποίηση στο BIOS", "Ο επεξεργαστής την έχει, αλλά είναι κλειστή."],
    ["«No bootable medium found!»", "σύνδεση του ISO", "Η VM δεν έχει από πού να ξεκινήσει."],
    ["Μικρή οθόνη", "Guest Additions", "Ο οδηγός γραφικών της VM είναι ο «βασικός»."],
    ["Ποντίκι μέσα στη VM", "δεξί Ctrl", "Το Host key γράφεται κάτω δεξιά."],
    ["Ο host «σέρνεται»", "λιγότερη RAM και πυρήνες", "Ρυθμίσεις αλλάζουν μόνο με τη VM κλειστή."],
    ["Δεν ξεκινά μετά από αλλαγή", "επαναφορά του snapshot", "Γι' αυτό το παίρνεις πριν από κάθε ρίσκο."],
], "Ίδια μέθοδος με το Εργαστήριο 7: **σύμπτωμα → αιτία → λύση**. Το μήνυμα σφάλματος είναι η καλύτερη αναζήτηση.", row_h=594360)

# το παραδοτέο
mark(11)
s = new(nxt(), "ΑΣΚΗΣΗ 11 · Ο ΣΤΟΧΟΣ · ΤΟ ΠΑΡΑΔΟΤΕΟ", "Η VM σου και η κάρτα της", lab=[11])
y = prompt(s, L, TOP, W, "Δείχνεις στον εκπαιδευτή τη VM σου: ξεκινά, η οθόνη αλλάζει μέγεθος με το παράθυρο, υπάρχει snapshot **«Καθαρή εγκατάσταση»**. "
           "Και γράφεις την «κάρτα» της (όπως την κάρτα συστήματος του Εργαστηρίου 1) στο Desktop της VM.") + 182880
code(s, COL_L, y, COL_W, '''
cd ~/Desktop
echo "Διανομή: Ubuntu 24.04 LTS" > karta_vm.txt
echo "RAM: 4096 MB" >> karta_vm.txt
echo "CPU: 2" >> karta_vm.txt
echo "Δίσκος: 25 GB VDI δυναμικός" >> karta_vm.txt
echo "Snapshot: Καθαρή εγκατάσταση" >> karta_vm.txt
''', size=10, tag="ΣΤΟ ΤΕΡΜΑΤΙΚΟ ΤΗΣ VM")
table(s, COL_R, y, [2560320, COL_RW - 2560320], [
    ["Δείχνεις", "Πού φαίνεται"], ["η VM ξεκινά", "οθόνη σύνδεσης του Ubuntu"], ["Guest Additions", "η οθόνη «ακολουθεί» το παράθυρο"],
    ["snapshot", "Machine Tools → Snapshots"], ["η κάρτα", "cat ~/Desktop/karta_vm.txt"],
], size=11, row_h=420624)
footer(s, "ΑΝΕΒΑΣΕ", "το **karta_vm.txt** (σύρ' το στα Windows ή αντέγραψέ το με το κοινό πρόχειρο) και ένα στιγμιότυπο της λίστας Snapshots.")

term_solution(
    (11, '''
cd ~/Desktop
echo "Διανομή: Ubuntu 24.04 LTS" > karta_vm.txt
echo "RAM: 4096 MB" >> karta_vm.txt
echo "CPU: 2" >> karta_vm.txt
echo "Δίσκος: 25 GB VDI δυναμικός" >> karta_vm.txt
echo "Snapshot: Καθαρή εγκατάσταση" >> karta_vm.txt
cat karta_vm.txt
»Διανομή: Ubuntu 24.04 LTS
»RAM: 4096 MB
»CPU: 2
»Δίσκος: 25 GB VDI δυναμικός
»Snapshot: Καθαρή εγκατάσταση
''', "Η κάρτα έχει **5** γραμμές.\nΗ 1η με **>** (νέο αρχείο), οι υπόλοιπες με **>>** (προσθήκη).\nΣτην αληθινή VM γράψε τις **δικές σου** τιμές (π.χ. αν έδωσες 3 GB RAM)."),
    None, "Το echo και το > / >> δουλεύουν **ίδια** στο cmd και στο bash. Ό,τι έμαθες στο Εργαστήριο 5 ισχύει και εδώ.", pre="$ ")

# σύνοψη
s = new(nxt(), "ΣΥΝΟΨΗ", "Τι κρατάμε από σήμερα")
cards(s, COL_L, TOP, COL_W, [
    ("Εικονική μηχανή", "**Host** (αληθινός) · **guest** (μέσα στη VM) · **hypervisor** (VirtualBox) που μοιράζει τους πόρους."),
    ("Linux και διανομές", "Πυρήνας Linux (1991) + προγράμματα = **διανομή**. Ubuntu 24.04 **LTS**: 5 χρόνια ενημερώσεις."),
    ("Η VM μας", "**4096 MB** RAM · **2** CPU · δίσκος VDI **25 GB** δυναμικός · ISO · Erase disk = μόνο ο εικονικός."),
])
cards(s, COL_R, TOP, COL_RW, [
    ("Guest Additions και snapshot", "Οθόνη, κοινό πρόχειρο, σύρσιμο · **snapshot** πριν από κάθε ρίσκο (δεν είναι backup).", "gold"),
    ("Από μέσα", "os-release · uname · lscpu · free -h · df -h · **hostnamectl** · ip a: η VM βλέπει ό,τι της δώσαμε.", "gold"),
    ("Επόμενο εργαστήριο · Τρίτη 15/12", "Το γραφικό περιβάλλον **GNOME**, το δέντρο καταλόγων και οι πρώτες εντολές **bash**, μέσα στη VM σου.", "gold"),
])
footer(s, "ΕΡΩΤΗΣΗ", "Τι κάνεις **πριν** από κάθε επικίνδυνη αλλαγή στη VM; **Snapshot!**")

NAMES = ["Host, guest και hypervisor", "Linux, πυρήνας και διανομές", "Ποια διανομή για ποιον;", "Οι ρυθμίσεις της νέας VM", "Η εγκατάσταση βήμα-βήμα",
         "Guest Additions και snapshot", "Πρώτη ματιά στο νέο Ubuntu", "Τι υλικό «βλέπει» η VM", "Δουλεύουν τα Guest Additions;",
         "Όταν κάτι δεν πάει καλά", "Η κάρτα της εικονικής μηχανής"]
LEVELS = ["Εύκολο", "Εύκολο", "Εύκολο", "Μέτριο", "Μέτριο", "Εύκολο", "Εύκολο", "Μέτριο", "Μέτριο", "Μέτριο", "Ο στόχος"]
fill_overview(overview, NAMES, LEVELS)

finish("ΣΛΣ_Εργαστήριο08_VirtualBox_και_Ubuntu.pptx", N_SLIDES, "ΣΑΕΚ ΜΑΡΚΟΠΟΥΛΟΥ")
print_refs(8, 11)
