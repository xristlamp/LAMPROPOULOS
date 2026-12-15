# Φτιάχνει τις διαφάνειες του Εργαστηρίου 10 του Μαρκοπούλου (δικαιώματα, χρήστες, πακέτα, διεργασίες, συμπίεση),
# συνάντηση 10 του σχεδίου μαθήματος (Β.4), με το τεστ 2 στην 3η ώρα. Ίδιο ύφος με τα Εργαστήρια 3–9.
# Οι έξοδοι στις λύσεις είναι αυτές του εξομοιωτή του lab.js («η δική σου VM», όπου είσαι διαχειριστής · τα PID και οι ώρες αλλάζουν).
# Από 15/12: οι ασκήσεις 3–7 και 9 γίνονται στην προσομοίωση της VM (vmsim.js), με Τερματικό ΚΑΙ γραφικό περιβάλλον δίπλα-δίπλα.
# Χρήση:  py tools\sls10_slides.py   → Desktop\ΣΑΕΚ ΜΑΡΚΟΠΟΥΛΟΥ\ΣΛΣ_Εργαστήριο10_Δικαιώματα_χρήστες_πακέτα.pptx
import slides_kit as K
from slides_kit import *
from sls_kit import *

start(ORIG_4)
K.STEPS = 8
N_SLIDES = 23
title_slide4("ΕΡΓΑΣΤΗΡΙΟ 10 · ΕΝΟΤΗΤΑ 2.1.Β.4 · ΤΡΙΤΗ 22/12/2026", "Δικαιώματα", "και πακέτα",
             "rwx και chmod, root και sudo, χρήστες και chown, πακέτα με apt, διεργασίες και αντίγραφα ασφαλείας με tar",
             f"Θεωρία σε {K.STEPS} μικρά βήματα + 9 ασκήσεις με λύσεις (6 στη VM, με Τερματικό) · τεστ 2 στην 3η ώρα · {N_SLIDES} διαφάνειες")
overview = overview_slide(9)

# βήμα 1: πώς διαβάζονται τα δικαιώματα
mark(1)
s = new(nxt(), step(1, "ΔΙΚΑΙΩΜΑΤΑ"), "Πώς διαβάζεται μια γραμμή του ls -l", lab=[1])
code(s, L, TOP, W, '''
-rwxr-x---  1  maria  web   2048  Dec 22 10:15  build.sh
''', size=20, tag="ΜΙΑ ΓΡΑΜΜΗ ΤΟΥ LS -L")
y = TOP + 1188720
table(s, COL_L, y, [1371600, COL_W - 1371600], [
    ["Κομμάτι", "Σημαίνει"], ["-", "αρχείο (d = φάκελος)"], ["rwx", "ο **ιδιοκτήτης** (u): διαβάζει, γράφει, τρέχει"],
    ["r-x", "η **ομάδα** (g): διαβάζει, τρέχει"], ["---", "οι **άλλοι** (o): τίποτα"], ["maria · web", "ιδιοκτήτης · ομάδα"],
], mono=(0,), size=11, row_h=438912)
table(s, COL_R, y, [868680, 2011680, COL_RW - 2880360], [
    ["", "Σε αρχείο", "Σε φάκελο"], ["r", "διαβάζω το περιεχόμενο", "βλέπω τι έχει (ls)"], ["w", "αλλάζω το αρχείο", "φτιάχνω / σβήνω μέσα"],
    ["x", "το τρέχω (πρόγραμμα, script)", "μπαίνω μέσα (cd)"],
], mono=(0,), size=11, row_h=438912, hl={(1, 0): BLUE, (2, 0): BLUE, (3, 0): BLUE})
footer(s, "ΚΑΝΟΝΑΣ", "Πάντα τρεις τριάδες: **ιδιοκτήτης · ομάδα · άλλοι**. Ο **root** (διαχειριστής) δεν ελέγχεται από αυτά.")

quiz_solution([1], "Διαβάζω τα δικαιώματα: λύση", [
    ["Τι είναι το build.sh", "αρχείο", "Ξεκινά με -. Οι φάκελοι ξεκινούν με d."],
    ["Ιδιοκτήτης", "maria", "Η 1η λέξη μετά τον αριθμό."],
    ["Ομάδα", "web", "Η 2η λέξη."],
    ["Η maria", "διαβάζει, αλλάζει, τρέχει", "1η τριάδα: rwx."],
    ["Ένα μέλος της web", "διαβάζει, τρέχει, όχι αλλάζει", "2η τριάδα: r-x."],
    ["Οποιοσδήποτε άλλος", "τίποτα", "3η τριάδα: ---."],
    ["Ο root", "τα πάντα", "Γι' αυτό το sudo είναι μεγάλη ευθύνη (βήμα 3)."],
], "Διάβαζε από αριστερά προς τα δεξιά: **είδος, εγώ, η ομάδα μου, όλοι οι άλλοι**.", row_h=521208)

# βήμα 2: chmod
mark(2, 3)
s = new(nxt(), step(2, "CHMOD"), "Αλλάζω δικαιώματα: γράμματα ή αριθμοί", lab=[2, 3])
b = code(s, COL_L, TOP, COL_W, '''
chmod u+x geia.sh       # +x στον ιδιοκτήτη
chmod go-w arxeio.txt   # -w σε ομάδα και άλλους
chmod a+r arxeio.txt    # +r σε όλους (all)
chmod o= arxeio.txt     # οι άλλοι: τίποτα
''', size=11, tag="ΜΕ ΓΡΑΜΜΑΤΑ: ΠΟΙΟΣ · + - = · ΤΙ")
card(s, COL_L, b + 137160, COL_W, "Ποιος", "**u** ιδιοκτήτης (user) · **g** ομάδα (group) · **o** άλλοι (others) · **a** όλοι (all)")
table(s, COL_R, TOP, [1188720, 1645920, COL_RW - 2834640], [
    ["Αριθμός", "Δικαιώματα", "Για"], ["755", "rwxr-xr-x", "scripts, φάκελοι"], ["644", "rw-r--r--", "κανονικά αρχεία"],
    ["700", "rwx------", "ιδιωτικός φάκελος"], ["600", "rw-------", "ιδιωτικό αρχείο"], ["750", "rwxr-x---", "το «σπίτι» σου"],
], mono=(0, 1), size=11, row_h=438912, hl={(i, 0): BLUE for i in range(1, 6)})
card(s, COL_R, TOP + 2926080, COL_RW, "Με αριθμούς: r = 4, w = 2, x = 1", "Κάθε τριάδα = ένα ψηφίο: rwx = **7**, r-x = **5**, r-- = **4**, --- = **0**.\nchmod **640** → rw-r-----", tone="gold")
footer(s, "ΜΕ ΚΛΙΚ", "Αρχεία → **ⓘ Ιδιότητες**: 9 κουτάκια rwx = ένα chmod. Αλλάζει μόνο ο **ιδιοκτήτης** (ή ο root). Ποτέ **chmod 777**.")

quiz_solution([2], "Από γράμματα σε αριθμούς: λύση", [
    ["rwxr-xr-x", "755", "7 = 4+2+1 · 5 = 4+1 · 5 = 4+1"],
    ["rw-r--r--", "644", "6 = 4+2 · 4 · 4"],
    ["rwx------", "700", "Οι άλλοι δεν μπαίνουν καν στον φάκελο."],
    ["rw-------", "600", "Όπως τα κλειδιά SSH και οι κωδικοί."],
    ["rwxr-x---", "750", "Στο Ubuntu 24.04 τα «σπίτια» είναι 750."],
    ["chmod 640", "rw-r-----", "6 = rw- · 4 = r-- · 0 = ---"],
], "Τρία ψηφία = **ιδιοκτήτης · ομάδα · άλλοι**, πάντα με αυτή τη σειρά.", row_h=594360)

term_solution(
    (3, '''
»🖱 διπλό κλικ στο geia.sh → ▶ Εκτέλεση:
»🖱 «δεν έχει δικαίωμα εκτέλεσης (x)»
cd Desktop
ls -l
»-rw-r--r-- 1 mathitis mathitis 75 Oct  6 10:15 geia.sh
chmod u+x geia.sh
./geia.sh
»Καλημέρα, mathitis! Το script τρέχει.
»Tue Dec 22 18:21:40 EET 2026
ls -l geia.sh
»-rwxr--r-- 1 mathitis mathitis 75 Oct  6 10:15 geia.sh
''', "Πριν: **-rw-r--r--** · μετά: **-rwxr--r--** = **744**.\nΣτις ⓘ Ιδιότητες εμφανίζεται μόνο του το τικ στην **Εκτέλεση** του Ιδιοκτήτη.\nΤο ./ σημαίνει «το αρχείο σε ΑΥΤΟΝ τον φάκελο»."),
    (3, '''
»🖱 Αρχεία → Documents → mystika.txt → ⓘ Ιδιότητες:
»🖱 βγάζεις την Ανάγνωση από Ομάδα και Άλλους → chmod 600
ls -l ~/Documents
»-rw------- 1 mathitis mathitis 91 Oct  6 10:15 mystika.txt
cd ~
mkdir idiotiko
chmod 700 idiotiko
ls -ld idiotiko
»drwx------ 2 mathitis mathitis 4096 Dec 22 idiotiko
''', "Αρχείο: **-rw-------** (600) · φάκελος: **drwx------** (700).\nΕκτός από σένα, το mystika.txt το διαβάζει μόνο ο **root**.\nΤο **-d** δείχνει τον ίδιο τον φάκελο, όχι ό,τι έχει μέσα."),
    "Κλικ ή εντολή, το ίδιο πράγμα: τα κουτάκια των Ιδιοτήτων **είναι** το chmod. Ένα script **δεν** έχει ποτέ x μόνο του: το δίνεις εσύ.",
    kicker="ΛΥΣΗ ΑΣΚΗΣΗΣ 3 · ΣΤΗ VM", names=[("ΤΟ SCRIPT", "Απαντήσεις άσκησης 3"), ("ΙΔΙΩΤΙΚΑ", "Και με κλικ και με εντολές")], pre="$ ")

# βήμα 3: root και sudo
mark(4)
s = new(nxt(), step(3, "ROOT ΚΑΙ SUDO"), "Ο διαχειριστής, για μία εντολή", lab=[4])
cards(s, COL_L, TOP, COL_W, [
    ("root", "Ο **διαχειριστής** του Linux (uid 0). Κάνει τα πάντα, ακόμη και να «σπάσει» το σύστημα. Δεν δουλεύουμε ποτέ μόνιμα ως root."),
    ("sudo", "Τρέχει **μία** εντολή ως root. Το επιτρέπει η ομάδα **sudo**. Ζητά τον **δικό σου** κωδικό (όχι του root) και τον θυμάται 15 λεπτά."),
    ("Οι λογαριασμοί", "**/etc/passwd**: οι χρήστες (τον διαβάζουν όλοι).\n**/etc/shadow**: οι κωδικοί, κρυπτογραφημένοι (μόνο root και ομάδα shadow).", "gold"),
])
code(s, COL_R, TOP, COL_RW, '''
whoami                 # mathitis
sudo whoami            # root
groups                 # ... sudo ...
cat /etc/shadow        # Permission denied
sudo cat /etc/shadow   # τώρα ναι
ls -l /etc/shadow      # -rw-r----- root shadow
''', size=11, tag="ΔΟΚΙΜΑΣΕ")
footer(s, "ΣΤΗ ΣΧΟΛΗ", "Στους υπολογιστές του εργαστηρίου **δεν** είσαι στην ομάδα sudo. Στη **δική σου VM** είσαι: ο πρώτος χρήστης της εγκατάστασης.")

term_solution(
    (4, '''
whoami
»mathitis
sudo whoami
»[sudo] password for mathitis:
»root
groups
»mathitis adm cdrom sudo dip plugdev users lpadmin
cat /etc/shadow
»cat: /etc/shadow: Permission denied
sudo cat /etc/shadow
»root:*:19962:0:99999:7:::
»mathitis:$y$j9T$3kL0x9Qe1mZp7.Vt1oQ0V.$Gq8yZ0m…:20423:0:99999:7:::
ls -l /etc/shadow
»-rw-r----- 1 root shadow 128 Oct  6 10:15 /etc/shadow
''', "sudo whoami → **root**.\nΗ ομάδα που επιτρέπει το sudo: **sudo**.\nΗ ομάδα του /etc/shadow: **shadow**.\nΣτα Αρχεία το shadow έχει **🔒** και δεν ανοίγει.\nΟ κωδικός **δεν** φαίνεται: είναι κρυπτογραφημένος ($y$… = yescrypt)."),
    None, "Πριν από κάθε sudo, ρώτα: **ξέρω τι κάνει** αυτή η εντολή; Ως root δεν υπάρχει «Permission denied» να σε σώσει.", pre="$ ")

# βήμα 4: χρήστες και ιδιοκτήτες
mark(4)
s = new(nxt(), step(4, "ΧΡΗΣΤΕΣ"), "Νέος χρήστης και νέος ιδιοκτήτης", lab=[4])
table(s, L, TOP, [4023360, W - 4023360], [
    ["Εντολή", "Τι κάνει"],
    ["sudo adduser maria", "νέος χρήστης: «σπίτι» /home/maria, ομάδα maria, κωδικός"],
    ["sudo adduser maria sudo", "βάζει τη maria στην ομάδα sudo (γίνεται διαχειρίστρια)"],
    ["groups maria · id maria", "σε ποιες ομάδες ανήκει · uid και ομάδες"],
    ["sudo -u maria ls /home/mathitis", "τρέχει μια εντολή **ως maria**: τι βλέπει εκείνη;"],
    ["sudo chown maria:maria arxeio", "νέος ιδιοκτήτης και νέα ομάδα (μόνο ο root)"],
    ["sudo deluser maria", "σβήνει τον χρήστη (το σπίτι μένει)"],
], mono=(0,), size=11.5, row_h=502920)
footer(s, "ΙΔΙΩΤΙΚΟΤΗΤΑ", "Στο Ubuntu 24.04 κάθε «σπίτι» είναι **750** (drwxr-x---): οι άλλοι χρήστες δεν βλέπουν τίποτα. Κοινός χώρος: το **/tmp**.")

term_solution(
    (4, '''
adduser maria
»fatal: Only root may add a user or group to the system.
sudo adduser maria
»info: Adding user `maria' ...
»info: Adding new group `maria' (1001) ...
»info: Creating home directory `/home/maria' ...
»New password:                       # ο κωδικός της maria
»…
ls -l /home
»drwxr-x--- 2 maria    maria    4096 Dec 22 maria
»drwxr-x--- 2 mathitis mathitis 4096 Oct  6 mathitis
»🖱 ⚙️ Ρυθμίσεις → Χρήστες: maria · uid 1001 · Τυπικός χρήστης
»🖱 Αρχεία → home → maria: «Δεν έχετε τα απαραίτητα δικαιώματα»
''', "Νέους χρήστες φτιάχνει μόνο ο **root**.\nuid της maria: **1001** (ο πρώτος χρήστης έχει 1000).\n/home/maria: **drwxr-x---**: εσύ είσαι «άλλος», δεν μπαίνεις.\nΣτις Ρυθμίσεις: **Τυπικός χρήστης** (όχι στην ομάδα sudo)."),
    None, "Η maria **δεν** είναι στην ομάδα sudo: δεν μπορεί να γίνει διαχειρίστρια, ούτε να δει τα αρχεία σου.", kicker="ΛΥΣΗ ΑΣΚΗΣΗΣ 4 · Η MARIA", names=[("ΑΣΚΗΣΗ 4", "Απαντήσεις άσκησης 4")], pre="$ ")

term_solution(
    (4, '''
cp ~/Documents/programma.txt /tmp/
ls -l /tmp
»-rw-r--r-- 1 mathitis mathitis 83 Dec 22 programma.txt
chown maria /tmp/programma.txt
»chown: changing ownership of '/tmp/programma.txt': Operation not permitted
sudo chown maria:maria /tmp/programma.txt
ls -l /tmp
»-rw-r--r-- 1 maria maria 83 Dec 22 programma.txt
echo "αλλαγή" >> /tmp/programma.txt
»bash: /tmp/programma.txt: Permission denied
»🖱 Αρχεία → tmp → programma.txt → ⓘ Ιδιότητες:
»🖱 γκρίζα κουτάκια · «Δεν είστε ο ιδιοκτήτης»
''', "Στην αρχή ιδιοκτήτης: **mathitis** (όποιος το αντέγραψε). Στο τέλος: **maria**.\nΙδιοκτήτη αλλάζει μόνο ο **root**.\nΤώρα είσαι «άλλος»: **r--**, και τα κουτάκια των Ιδιοτήτων δεν αλλάζουν."),
    None, "Το **>>** γίνεται από **εσένα**, ακόμη κι αν γράψεις sudo echo … >> αρχείο: η ανακατεύθυνση δεν «παίρνει» το sudo.", kicker="ΛΥΣΗ ΑΣΚΗΣΗΣ 4 · ΤΟ CHOWN", names=[("ΑΣΚΗΣΗ 4", "Απαντήσεις άσκησης 4")], pre="$ ")

# βήμα 5: πακέτα
mark(5)
s = new(nxt(), step(5, "ΠΑΚΕΤΑ"), "apt: το «κατάστημα» της γραμμής εντολών", lab=[5])
table(s, COL_L, TOP, [2834640, COL_W - 2834640], [
    ["Εντολή", "Τι κάνει"], ["sudo apt update", "φέρνει τη **νέα λίστα** πακέτων"], ["sudo apt upgrade", "αναβαθμίζει **όλα** όσα έχουν νέα έκδοση"],
    ["sudo apt install tree", "εγκαθιστά"], ["sudo apt remove tree", "αφαιρεί"], ["apt search λέξη", "ψάχνει πακέτα"], ["apt list --installed", "τι είναι εγκατεστημένο"],
], mono=(0,), size=11, row_h=457200)
cards(s, COL_R, TOP, COL_RW, [
    ("Πακέτο και αποθετήριο", "**Πακέτο** (.deb) = πρόγραμμα + ό,τι χρειάζεται. **Αποθετήριο** = ο «server» της Canonical απ' όπου έρχονται: **main** (υποστηρίζονται) και **universe** (από την κοινότητα)."),
    ("Πρώτα update", "Το update **δεν εγκαθιστά** τίποτα: ανανεώνει μόνο τη λίστα. Μετά install ή upgrade.", "gold"),
    ("Στα Windows", "Το ίδιο κάνει το **winget** του Εργαστηρίου 6. Γραφικά: App Center."),
])
footer(s, "ΑΣΦΑΛΕΙΑ", "Από το apt έρχονται υπογεγραμμένα πακέτα. Ένα .deb από άγνωστο site είναι σαν ένα .exe από άγνωστο site.")

term_solution(
    (5, '''
tree
»Command 'tree' not found, but can be installed with:
»sudo apt install tree
sudo apt update
»Hit:1 http://gr.archive.ubuntu.com/ubuntu noble InRelease
»…
»23 packages can be upgraded. Run 'apt list --upgradable' to see them.
sudo apt install tree
»Get:1 http://gr.archive.ubuntu.com/ubuntu noble/universe amd64 tree …
»Setting up tree (2.1.1-2ubuntu3) ...
tree Documents
»Documents
»├── programma.txt
»└── sxolio.txt
sudo apt install cowsay
cowsay "Γεια από το Ubuntu!"
»< Γεια από το Ubuntu! >
»        \\   ^__^
»         \\  (oo)\\_______
sudo apt remove cowsay
»Removing cowsay (3.03+dfsg2-8) ...
''', "**23** πακέτα για αναβάθμιση.\ntree: έκδοση **2.1.1-2ubuntu3**, από το **universe**.\nΣτο App Center → Πακέτα deb: το tree γίνεται **Εγκατεστημένο**. Το GIMP: κουμπί Εγκατάσταση + κωδικός.\nΜετά το remove, το cowsay ξαναγράφει «Command not found»."),
    None, "Τα ονόματα των πακέτων είναι **μικρά λατινικά**. Δεν θυμάσαι το όνομα; **apt search** λέξη.", size=8.5, pre="$ ")

# βήμα 6: διεργασίες
mark(6)
s = new(nxt(), step(6, "ΔΙΕΡΓΑΣΙΕΣ"), "Διεργασίες: πίσω στη χρονοδρομολόγηση", lab=[6])
table(s, L, TOP, [3108960, 4389120, W - 7498080], [
    ["Linux", "Τι κάνει", "Windows"],
    ["ps aux · top · htop", "όλες οι διεργασίες · ζωντανά κατά CPU", "tasklist · Διαχ. Εργασιών"],
    ["kill PID", "«κλείσε, παρακαλώ» (SIGTERM, 15)", "taskkill /pid"],
    ["kill -9 PID", "«κλείσε, τώρα!» (SIGKILL, 9)", "taskkill /f"],
    ["kill -STOP / -CONT PID", "νάρκωση / αφύπνιση", "Παρακολ. Πόρων: Αναστολή"],
    ["nice -n 10 πρόγραμμα", "ξεκινά με χαμηλότερη προτεραιότητα", "start /low"],
    ["renice -n 15 -p PID", "αλλάζει την προτεραιότητα", "wmic … setpriority"],
], mono=(0,), size=11, row_h=502920)
footer(s, "NICE", "Από **-20** (πιο σημαντική) ως **19** (πιο «ευγενική»). Αρνητικό nice δίνει μόνο ο root. Όπως η Priority των Εργαστηρίων 3–4!")

term_solution(
    (6, '''
»🖱 Παρακολούθηση συστήματος → paixnidi → Τερματισμός:
»🖱 «δεν απαντά» (SIGTERM) · NetworkManager: «μόνο ο διαχειριστής»
top
»    PID USER      PR  NI ... S  %CPU  %MEM     TIME+ COMMAND
»   3611 mathitis  20   0 ... R  99.7  11.4  41:07.00 paixnidi
»   1259 mathitis  20   0 ... S   4.8   3.1   0:09.00 firefox
ps aux | grep paixnidi
»mathitis 3611 99.7 11.4 ... R 09:42 41:07 ./paixnidi --level 7
kill 3611                    # αγνόησε το SIGTERM: έχει κολλήσει
kill -9 3611
nice -n 10 gedit &
»[1] 4511
ps -o pid,ni,comm
»    PID  NI COMMAND
»   3996   0 bash
»   4511  10 gedit
''', "Το paixnidi έτρωγε **99,7%** CPU.\nΤο έκλεισε το σήμα **9** (SIGKILL).\nnice 10 = **μικρότερη** προτεραιότητα: η Παρακολούθηση γράφει **Χαμηλή**.\nΜετά το kill -9 το paixnidi **χάνεται** και από την Παρακολούθηση.\nΤα PID αλλάζουν κάθε φορά: διάβασε τα δικά σου."),
    None, "Πρώτα το ευγενικό **kill** (το πρόγραμμα προλαβαίνει να σώσει), και **kill -9** μόνο αν δεν ακούει.", pre="$ ")

# βήμα 7: συμπίεση
mark(7)
s = new(nxt(), step(7, "ΣΥΜΠΙΕΣΗ"), "Αντίγραφα ασφαλείας με tar (και zip)", lab=[7])
code(s, L, TOP, W, '''
tar -czvf backup.tar.gz Documents          # φτιάξε (c) συμπιεσμένο (z) αντίγραφο
tar -tzvf backup.tar.gz                    # δείξε τι έχει (t), χωρίς να το ανοίξεις
tar -xzvf backup.tar.gz -C anaktisi        # βγάλ' το (x) στον φάκελο anaktisi
zip -r ergasies.zip Documents  ·  unzip ergasies.zip -d fakelos
''', size=12, tag="ΟΙ ΤΕΣΣΕΡΙΣ ΕΝΤΟΛΕΣ")
table(s, L, TOP + 2011680, [1005840, 3611880, 1005840, W - 5623560], [
    ["Γράμμα", "Σημαίνει", "Γράμμα", "Σημαίνει"],
    ["c", "create: φτιάξε", "z", "συμπίεση gzip (.gz)"], ["t", "list: δείξε τι έχει", "v", "verbose: δείξε τι κάνεις"],
    ["x", "extract: βγάλε", "f", "file: το όνομα, ΑΜΕΣΩΣ μετά"],
], mono=(0, 2), size=11.5, row_h=457200, hl={(1, 0): BLUE, (2, 0): BLUE, (3, 0): BLUE, (1, 2): BLUE, (2, 2): BLUE, (3, 2): BLUE})
footer(s, "ΘΥΜΗΣΟΥ", "**.tar.gz** = πολλά αρχεία σε ένα (tar) + συμπίεση (gz). Κρατά και τα **δικαιώματα**. Στα Windows: το tar του Εργαστηρίου 6.")

term_solution(
    (7, '''
tar -czvf backup.tar.gz Documents
»Documents/
»Documents/Kastro2/
»Documents/Kastro2/boss.txt
»…
»Documents/synantisi.txt
»🖱 Αρχεία → διπλό κλικ στο backup.tar.gz: 6 αρχεία, gzip
»🖱 «Ατύχημα»: Documents → Στον κάδο → Άδειασμα κάδου
tar -xzvf backup.tar.gz
»Documents/
»Documents/Kastro2/
»…
ls -R Documents
»Documents:
»Kastro2  programma.txt  sxolio.txt  synantisi.txt
''', "**6** αρχεία στο αντίγραφο (και 2 φάκελοι).\n**x** = extract: βγάζει τα αρχεία.\nΣώθηκε η μέρα γιατί το αντίγραφο ήταν **έξω** από το Documents, στο σπίτι (~).\nΚατάληξη: **.tar.gz** (ή .tgz)."),
    None, "Αντίγραφο στον **ίδιο** δίσκο δεν είναι backup: πάρ' το σε USB, σε άλλο PC ή στο cloud. Και το rm του Τερματικού **δεν** έχει Κάδο!", pre="$ ")

# βήμα 8: κοινότητα
mark(8)
s = new(nxt(), step(8, "ΚΟΙΝΟΤΗΤΑ"), "Πού ζητάω βοήθεια", lab=[8])
cards(s, COL_L, TOP, COL_W, [
    ("1 · Μόνος σου", "**man** εντολή · εντολή **--help** · το ίδιο το μήνυμα σφάλματος (διάβασέ το!)."),
    ("2 · Ψάξε", "**askubuntu.com** · **help.ubuntu.com** · **discourse.ubuntu.com**. Συνήθως κάποιος το έχει ήδη ρωτήσει."),
    ("3 · Ρώτα σωστά", "Έκδοση (**lsb_release -a**) · η εντολή · το **ακριβές** μήνυμα · τι δοκίμασες. Όπως στην ΤΝ του Εργαστηρίου 7."),
])
table(s, COL_R, TOP, [2651760, COL_RW - 2651760], [
    ["Αν δεις στο Internet…", "…τότε"],
    ["sudo chmod -R 777 /", "**ΠΟΤΕ**: δίνει τα πάντα σε όλους"],
    ["sudo rm -rf /", "**ΠΟΤΕ**: σβήνει όλο το σύστημα"],
    ["curl … | sudo bash", "μόνο αν **διάβασες** το script"],
    ["sudo μπροστά σε όλα", "υποψία: γιατί χρειάζεται;"],
], mono=(0,), size=11, row_h=548640, hl={(1, 1): "B42318", (2, 1): "B42318"})
footer(s, "ΚΑΝΟΝΑΣ", "Μια εντολή με **sudo** από το Internet = δίνεις σε άγνωστο τα κλειδιά του υπολογιστή σου. Κατάλαβε πρώτα, τρέξε μετά.")

quiz_solution([8], "Βοήθεια από την κοινότητα: λύση", [
    ["Ερωταπαντήσεις για Ubuntu", "Ask Ubuntu", "Μέρος του Stack Exchange, με ψήφους στις απαντήσεις."],
    ["Πριν ρωτήσεις", "man / --help και αναζήτηση", "Οι περισσότερες ερωτήσεις έχουν ήδη απάντηση."],
    ["Καλή ερώτηση", "έκδοση, εντολή, ακριβές μήνυμα", "Και τι δοκίμασες ήδη."],
    ["sudo chmod -R 777 /", "ποτέ", "Χαλά τα δικαιώματα όλου του συστήματος."],
    ["curl … | sudo bash", "όχι χωρίς να το διαβάσεις", "Τρέχει άγνωστο κώδικα ως root."],
    ["Επίσημη τεκμηρίωση", "help.ubuntu.com", "Και τα man pages, μέσα στο ίδιο το σύστημα."],
], "Η κοινότητα είναι η «υποστήριξη» του ΕΛ/ΛΑΚ (Εργαστήριο 1): δωρεάν, αλλά θέλει **σωστές ερωτήσεις**.", row_h=594360)

# το παραδοτέο
mark(9)
s = new(nxt(), "ΑΣΚΗΣΗ 9 · Ο ΣΤΟΧΟΣ · ΤΟ ΠΑΡΑΔΟΤΕΟ", "Χρήστης, ιδιωτικός φάκελος, αντίγραφο", lab=[9])
y = prompt(s, L, TOP, W, "Στη VM σου, όλα μαζί: (1) ένας **δεύτερος χρήστης**, (2) ο φάκελος **idiotiko** με ένα αρχείο, μόνο για σένα (**700**), "
           "(3) το αντίγραφό του **backup_idiotiko.tar.gz** μόνο για σένα (**600**), (4) η «απόδειξη» στο **ergasia10.txt**.") + 182880
code(s, COL_L, y, COL_W, '''
sudo adduser nikos
mkdir idiotiko
echo "σημειώσεις" > idiotiko/simeioseis.txt
chmod 700 idiotiko
tar -czvf backup_idiotiko.tar.gz idiotiko
chmod 600 backup_idiotiko.tar.gz
ls -l > ergasia10.txt
ls -l /home >> ergasia10.txt
''', size=10.5, tag="ΣΤΟ ΤΕΡΜΑΤΙΚΟ ΤΗΣ VM")
table(s, COL_R, y, [2651760, COL_RW - 2651760], [
    ["Στο ergasia10.txt", "Πρέπει να φαίνεται"], ["idiotiko", "drwx------"], ["backup_idiotiko.tar.gz", "-rw-------"], ["ο νέος χρήστης", "drwxr-x--- … nikos"],
], mono=(0, 1), size=11, row_h=457200)
footer(s, "ΑΝΕΒΑΣΕ", "το **ergasia10.txt** (και, αν θες, ένα στιγμιότυπο του ls -l). Μετά: **τεστ 2**, 30΄, εντολές cmd και bash.")

term_solution(
    (9, '''
sudo adduser nikos
»info: Adding user `nikos' ...                # κωδικός, Enter…
mkdir idiotiko
echo "σημειώσεις" > idiotiko/simeioseis.txt
chmod 700 idiotiko
tar -czvf backup_idiotiko.tar.gz idiotiko
»idiotiko/
»idiotiko/simeioseis.txt
chmod 600 backup_idiotiko.tar.gz
ls -l > ergasia10.txt
ls -l /home >> ergasia10.txt
cat ergasia10.txt
»-rw------- 1 mathitis mathitis  225 Dec 22 backup_idiotiko.tar.gz
»drwx------ 2 mathitis mathitis 4096 Dec 22 idiotiko
»…
»drwxr-x--- 2 mathitis mathitis 4096 Oct  6 mathitis
»drwxr-x--- 2 nikos    nikos    4096 Dec 22 nikos
''', "Εκτός από σένα, το αντίγραφο το ανοίγει μόνο ο **root**.\nchmod για το αντίγραφο: **600**.\nΤο tar «κράτησε» τα 700 του φακέλου μέσα στο αρχείο: βγαίνει πάλι ιδιωτικός."),
    None, "Η 1η εντολή στο ergasia10.txt με **>**, η 2η με **>>**: αλλιώς η λίστα του /home σβήνει τη λίστα του σπιτιού σου.", pre="$ ")

# σύνοψη
s = new(nxt(), "ΣΥΝΟΨΗ", "Τι κρατάμε από σήμερα")
cards(s, COL_L, TOP, COL_W, [
    ("Δικαιώματα", "**rwx** × ιδιοκτήτης · ομάδα · άλλοι. r = 4, w = 2, x = 1 → **755, 644, 700, 600**."),
    ("chmod, chown", "**chmod** u+x / 600: ο ιδιοκτήτης · **chown** χρήστης:ομάδα: μόνο ο root."),
    ("root και sudo", "**sudo** = μία εντολή ως root, με τον **δικό σου** κωδικό. Χρήστες: **adduser**, groups, id."),
])
cards(s, COL_R, TOP, COL_RW, [
    ("Πακέτα", "sudo apt **update** → **install** / **remove** · αποθετήρια main και universe.", "gold"),
    ("Διεργασίες και συμπίεση", "top · ps aux · **kill -9** · **nice** · tar **-czvf** / **-tzvf** / **-xzvf**.", "gold"),
    ("Τεστ 2 · σήμερα, 3η ώρα", "30΄: εντολές **cmd** (Εργαστήρια 5–7) και **bash** (8–10). Μετά τις γιορτές, Τρίτη 12/01: εικονικοποίηση σε βάθος.", "gold"),
])
footer(s, "ΕΡΩΤΗΣΗ", "Τι σημαίνει **chmod 640**; **rw-r-----**: εγώ διαβάζω και γράφω, η ομάδα μου διαβάζει, οι άλλοι τίποτα.")

NAMES = ["Διαβάζω τα δικαιώματα", "Από γράμματα σε αριθμούς", "VM · Δικαιώματα: με κλικ και με chmod", "VM · sudo: η νέα συνάδελφος",
         "VM · Πακέτα: App Center και apt", "VM · Το κολλημένο παιχνίδι", "VM · Αντίγραφο ασφαλείας… και ατύχημα",
         "Βοήθεια από την κοινότητα", "VM · Χρήστης, ιδιωτικός φάκελος, αντίγραφο"]
LEVELS = ["Εύκολο", "Μέτριο", "Μέτριο", "Μέτριο", "Μέτριο", "Μέτριο", "Μέτριο", "Εύκολο", "Ο στόχος"]
fill_overview(overview, NAMES, LEVELS)

finish("ΣΛΣ_Εργαστήριο10_Δικαιώματα_χρήστες_πακέτα.pptx", N_SLIDES, "ΣΑΕΚ ΜΑΡΚΟΠΟΥΛΟΥ")
print_refs(10, 9)
