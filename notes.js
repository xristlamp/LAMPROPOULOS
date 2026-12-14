/*
  ΣΗΜΕΙΩΣΕΙΣ, ΑΣΚΗΣΕΙΣ & ΑΝΑΚΟΙΝΩΣΕΙΣ
  ------------------------------------
  Κάθε τμήμα (classes) έχει τρεις λίστες: notes (Θεωρία), exercises (Ασκήσεις), announcements (Ανακοινώσεις).
  Για να προσθέσεις κάτι, αντέγραψε ένα από τα παραδείγματα και άλλαξε τα στοιχεία.
  Ημερομηνίες πάντα σε μορφή "ΕΕΕΕ-ΜΜ-ΗΗ".  visible: false -> δεν εμφανίζεται.

  ΘΕΩΡΙΑ (notes):
    { title: "Μάθημα 4 · Σύνολα & λεξικά", kind: "Θεωρία", date: "2026-10-26",
      desc: "Σύντομη περιγραφή...", pdf: "files/glyfada/python-04.pdf", pptx: "files/glyfada/python-04.pptx", visible: true },

  ΑΣΚΗΣΕΙΣ (exercises):
    { title: "Φύλλο εργασίας 1 · Μεταβλητές", date: "2026-10-12",   // πότε δόθηκε
      due: "2026-10-19",                                            // προθεσμία (προαιρετικό)
      level: 2,                                                     // δυσκολία 1-3 (προαιρετικό)
      desc: "Τι πρέπει να κάνουν...",
      pdf: "files/glyfada/askisi-01.pdf",                           // εκφώνηση
      solution: "files/glyfada/askisi-01-lysi.pdf",                 // λύση (προαιρετικό)
      solutionFrom: "2026-10-20",                                   // η λύση ανοίγει από αυτή τη μέρα (προαιρετικό)
      visible: true },

  ΑΝΑΚΟΙΝΩΣΕΙΣ (announcements):
    { date: "2026-10-12", title: "Δεν θα γίνει μάθημα την Τρίτη",
      text: "Λόγω αργίας... Θα αναπληρωθεί στις 9/2.",
      important: true,      // κόκκινο χρώμα (προαιρετικό)
      pinned: true,         // μένει πάντα πάνω πάνω (προαιρετικό)
      link: "https://...",  // σύνδεσμος (προαιρετικό)
      visible: true },
*/

window.SITE = {
  teacher: "Χρήστος Λαμπρόπουλος",
  teacherCard: "Λαμπρόπουλος Χρήστος",   // όπως φαίνεται στην αρχική σελίδα
  email: "xristlamp@gmail.com",          // email επικοινωνίας (σβήσε τη γραμμή για να μη φαίνεται)

  app: {
    name: "Πληροφορική Γ' Λυκείου",
    tagline: "Μάθε Ψευδοκώδικα & Θεωρία για τις Πανελλαδικές Πληροφορικής, παίζοντας.",
    url: "https://play.google.com/store/apps/details?id=com.pliroforiki.app",
    appStore: "https://apps.apple.com/gr/app/%CF%80%CE%BB%CE%B7%CF%81%CE%BF%CF%86%CE%BF%CF%81%CE%B9%CE%BA%CE%AE-%CE%B3-%CE%BB%CF%85%CE%BA%CE%B5%CE%AF%CE%BF%CF%85/id6804878348",
    icon: "assets/app/icon.png",
    shots: ["assets/app/shot1.png", "assets/app/shot2.png", "assets/app/shot3.png"],
    features: [
      "Διαδραστικά μαθήματα σε όλη την εξεταστέα ύλη",
      "Ενσωματωμένος διερμηνέας ΓΛΩΣΣΑΣ που τρέχει τον κώδικα βήμα-βήμα",
      "Θέματα Πανελλαδικών & ΟΕΦΕ με ενδεικτικές λύσεις",
      "Quiz, XP, καθημερινές αποστολές και κατάταξη",
      "Λειτουργεί χωρίς ίντερνετ",
    ],
    note: "Εντελώς δωρεάν · Χωρίς διαφημίσεις · Χωρίς αγορές",
  },

  classes: [
    {
      id: "markopoulo",
      school: "ΣΑΕΚ Μαρκοπούλου",
      course: "Σύγχρονα Λειτουργικά Συστήματα",
      meta: "Α΄ εξάμηνο · Τρίτη 16:25–18:50 · Εργαστήριο",
      color: "teal",
      emoji: "🖥️",
      weekday: 2,              // 0=Κυριακή, 1=Δευτέρα, 2=Τρίτη ...
      end: "2027-02-02",       // τελευταίο μάθημα
      total: 15,               // σύνολο μαθημάτων εξαμήνου
      lab: ["windows", "linux"], // καρτέλα «Εργαστήριο» με εξομοιωτές (σβήσε τη γραμμή για να μην εμφανίζεται)
      terminal: [
        "C:\\> systeminfo | find \"OS Name\"",
        "OS Name:  Microsoft Windows 11 ✔",
        "C:\\> tasklist | find /c \"chrome\"",
        "12   ← τόσες διεργασίες ένας browser! 😮",
      ],
      tips: [
        "Ctrl + Shift + Esc ανοίγει κατευθείαν τη Διαχείριση Εργασιών.",
        "Win + E ανοίγει την Εξερεύνηση αρχείων.",
        "Win + . (τελεία) ανοίγει τα emoji 😎",
        "Win + Shift + S: στιγμιότυπο από ένα κομμάτι της οθόνης.",
        "Στη γραμμή εντολών, γράψε systeminfo για να δεις τα στοιχεία του ΛΣ σου.",
        "Πρόγραμμα = αρχείο στον δίσκο. Διεργασία = πρόγραμμα που τρέχει στη μνήμη.",
      ],
      announcements: [
        {
          date: "2026-11-30",
          title: "Τρίτη 1/12: το μάθημα συνεχίζεται και μετά τις 18:50",
          text: "Αύριο, Τρίτη 1/12, το μάθημά μας θα συνεχιστεί και μετά τις 18:50, καθώς θα πραγματοποιήσουμε μαζί και τις δύο επιπλέον διδακτικές ώρες που είχατε προγραμματισμένες με τον άλλο καθηγητή, συνεχίζοντας τη δική μας διδακτική ύλη.",
          important: true,
          visible: true,
        },
      ],
      exercises: [
        {
          title: "Εργασία εξαμήνου · Ο τεχνικός της Pixel Owl (20% του βαθμού)",
          date: "2026-11-24",
          due: "2027-01-17",
          level: 2,
          desc: "Χρονοδρομολόγηση και Γραμμή εντολών για ένα μικρό studio παιχνιδιών: 5 αλγόριθμοι με Gantt πάνω στα δικά σου δεδομένα, και ένα setup_studio.bat που στήνει ολόκληρο project. Ατομική, με παρουσίαση στις 19/01.",
          pdf: "files/markopoulo/ergasia-examinou.pdf",
          visible: true,
        },
      ],
      notes: [
        {
          title: "Εργαστήριο 1 · Τι είναι το Λειτουργικό Σύστημα",
          kind: "Θεωρία",
          date: "2026-10-06",
          desc: "Το ΛΣ ως «μεσάζων» ανάμεσα σε χρήστη, εφαρμογές και υλικό. Βασικοί στόχοι και αρμοδιότητες: διεργασίες, μνήμη, αρχεία, συσκευές.",
          pdf: "files/markopoulo/sls-01-theoria.pdf",
          pptx: "files/markopoulo/sls-01-theoria.pptx",
          visible: true,
        },
        {
          title: "Εργαστήριο 1 · Πρακτικό",
          kind: "Πρακτικό",
          date: "2026-10-06",
          desc: "Αποστολές στο PC: γνώρισε τον υπολογιστή σου, συμπλήρωσε την κάρτα συστήματος, βρες τις 6 δουλειές του ΛΣ.",
          pdf: "files/markopoulo/sls-01-praktiko.pdf",
          pptx: "files/markopoulo/sls-01-praktiko.pptx",
          visible: true,
        },
        {
          title: "Εργαστήριο 2 · Κατηγορίες ΛΣ και διεργασίες",
          kind: "Θεωρία",
          date: "2026-10-13",
          desc: "Από την ομαδική επεξεργασία στον πολυπρογραμματισμό και τον καταμερισμό χρόνου. ΛΣ πραγματικού χρόνου και οι 5 κατηγορίες σε έναν πίνακα.",
          pdf: "files/markopoulo/sls-02-theoria.pdf",
          pptx: "files/markopoulo/sls-02-theoria.pptx",
          visible: true,
        },
        {
          title: "Εργαστήριο 2 · Διεργασίες στην πράξη",
          kind: "Πρακτικό",
          date: "2026-10-13",
          desc: "Πρόγραμμα ή διεργασία; Ένα πρόγραμμα με 3 διεργασίες, γιατί ο browser έχει τόσες διεργασίες, μετρήσεις στη Διαχείριση Εργασιών.",
          pdf: "files/markopoulo/sls-02-praktiko.pdf",
          pptx: "files/markopoulo/sls-02-praktiko.pptx",
          visible: true,
        },
        {
          title: "Εργαστήριο 3 · Χρονοδρομολόγηση Ι: FCFS και SJF",
          kind: "Θεωρία + ασκήσεις",
          date: "2026-10-20",
          desc: "Ποιος παίρνει πρώτος τον επεξεργαστή; FCFS και SJF σε 9 μικρά βήματα, διαγράμματα Gantt, μέσος χρόνος αναμονής, οι 15 ασκήσεις του εργαστηρίου, η καθεμία με τη λύση της βήμα-βήμα και εξήγηση.",
          pdf: "files/markopoulo/sls-03-fcfs-sjf.pdf",
          pptx: "files/markopoulo/sls-03-fcfs-sjf.pptx",
          visible: true,
        },
        {
          title: "Εργαστήριο 4 · Χρονοδρομολόγηση ΙΙ: Round Robin, SRTF, Priority",
          kind: "Θεωρία + ασκήσεις",
          date: "2026-11-03",
          desc: "Αλγόριθμοι που διακόπτουν, σε 10 μικρά βήματα: κβάντο και καυτή πατάτα, αναμονή = τέλος − άφιξη − εκτέλεση, SRTF, Priority, λιμοκτονία και γήρανση, nice/renice στο Linux και start /low στα Windows. Οι 16 ασκήσεις του εργαστηρίου, η καθεμία με τη λύση της βήμα-βήμα.",
          pdf: "files/markopoulo/sls-04-rr-srtf-priority.pdf",
          pptx: "files/markopoulo/sls-04-rr-srtf-priority.pptx",
          visible: true,
        },
        {
          title: "Εργαστήριο 5 · Escape room στη Γραμμή εντολών: η αποστολή Kastro",
          kind: "Παιχνίδι + ασκήσεις",
          date: "2026-11-10",
          desc: "Οι εντολές του cmd σε ένα escape room, σε ομάδες: σώστε το παιχνίδι Kastro της Pixel Owl πριν την παράδοση. Σημείωμα, κρυφά αρχεία, μάσκες, μια ύποπτη «εικόνα» .png.exe, κλειδωμένο config.ini, xcopy και ένα build.bat για το release. Τέσσερα κεφάλαια, ένας κωδικός παράδοσης, και στο τέλος το δικό σας build.bat στον αληθινό υπολογιστή.",
          pdf: "files/markopoulo/sls-05-cmd.pdf",
          pptx: "files/markopoulo/sls-05-cmd.pptx",
          visible: true,
        },
        {
          title: "Εργαστήριο 6 · Τα Windows με γραφικό περιβάλλον",
          kind: "Θεωρία + ασκήσεις",
          date: "2026-11-24",
          desc: "Από τα Windows 1.0 στα 11, σε 8 μικρά βήματα: γραμμή εργασιών, εικονικές επιφάνειες και Snap layouts, συντομεύσεις, καταλήξεις και κρυφά αρχεία, αναζήτηση με φίλτρα, ZIP και 7-Zip, εκτύπωση σε PDF, εγκατάσταση εφαρμογών με installer, Microsoft Store και winget, Ασφάλεια Windows. Οι 12 ασκήσεις με τις λύσεις τους.",
          pdf: "files/markopoulo/sls-06-windows-gui.pdf",
          pptx: "files/markopoulo/sls-06-windows-gui.pptx",
          visible: true,
        },
        {
          title: "Εργαστήριο 7 · Βλάβες, συντήρηση και βελτιστοποίηση Windows",
          kind: "Θεωρία + ασκήσεις",
          date: "2026-12-01",
          desc: "Πώς σκέφτεται ο τεχνικός, σε 7 μικρά βήματα: συμπτώματα και αιτίες, Διαχείριση Εργασιών και Συσκευών, Προβολή συμβάντων, 4 σταθμοί βλαβών, βελτιστοποίηση (εκκίνηση, χώρος, σχέδια τροφοδοσίας), sfc, chkdsk, Επαναφορά Συστήματος, Ασφαλής λειτουργία και η ΤΝ ως βοηθός. Δελτία βλάβης ως παραδοτέο και οι 11 ασκήσεις με τις λύσεις τους.",
          pdf: "files/markopoulo/sls-07-vlaves.pdf",
          pptx: "files/markopoulo/sls-07-vlaves.pptx",
          visible: true,
        },
        {
          title: "Εργαστήριο 8 · VirtualBox και Ubuntu (προσομοίωση)",
          kind: "Θεωρία + ασκήσεις",
          date: "2026-12-08",
          desc: "Η πρώτη μας εικονική μηχανή, σε προσομοίωση στο site (τα PC του εργαστηρίου είναι παλιά για αληθινές VM): ο οδηγός «New» και ο κανόνας του μισού, η εγκατάσταση του Ubuntu, Guest Additions και snapshot. Και 4 ακόμα αποστολές: «Σπάσε και σώσε» με snapshot, κλώνος και .ova, Windows 11 (UEFI, TPM 2.0, 64 GB) και 4 σταθμοί βλαβών.",
          pdf: "files/markopoulo/sls-08-virtualbox-ubuntu.pdf",
          pptx: "files/markopoulo/sls-08-virtualbox-ubuntu.pptx",
          visible: true,
        },
        {
          title: "Εργαστήριο 9 · Πρώτη μέρα στο Ubuntu (γραφικό περιβάλλον)",
          kind: "Θεωρία + ασκήσεις",
          date: "2026-12-15",
          desc: "Το Linux με κλικ, σε προσομοίωση στο site: η επιφάνεια εργασίας GNOME, τα Αρχεία και το δέντρο καταλόγων, το App Center και η Παρακολούθηση συστήματος. Η αποστολή «Πρώτη μέρα στην Pixel Owl» και πέντε ακόμα: ο δίσκος γέμισε, νέος συνάδελφος (τυπικός ή διαχειριστής), η VM χωρίς Internet (NAT, Bridged), τακτοποίηση των Λήψεων και ενημερώσεις λογισμικού.",
          pdf: "files/markopoulo/sls-09-ubuntu-gnome.pdf",
          pptx: "files/markopoulo/sls-09-ubuntu-gnome.pptx",
          visible: true,
        },
        {
          title: "Εργαστήριο 10 · Δικαιώματα, χρήστες, πακέτα, διεργασίες, συμπίεση",
          kind: "Θεωρία + ασκήσεις",
          date: "2026-12-22",
          desc: "rwx και chmod (γράμματα και αριθμοί), root και sudo, νέοι χρήστες και chown, πακέτα με apt, διεργασίες με top, kill και nice, αντίγραφα ασφαλείας με tar, και πού ζητάμε βοήθεια. Οι 12 ασκήσεις με τις λύσεις τους. Την ίδια μέρα: τεστ 2 (εντολές cmd και bash).",
          pdf: "files/markopoulo/sls-10-dikaiomata-apt.pdf",
          pptx: "files/markopoulo/sls-10-dikaiomata-apt.pptx",
          visible: true,
        },
        {
          title: "Εργαστήριο 11 · Εικονικοποίηση σε βάθος: το μηχανοστάσιο",
          kind: "Θεωρία + ασκήσεις",
          date: "2027-01-12",
          desc: "Hypervisors Τύπου 1 και Τύπου 2, τι κερδίζει μια επιχείρηση, εικονικά δίκτυα, cluster, backup και High Availability, cloud (IaaS, PaaS, SaaS). Στην προσομοίωση του site: η αίθουσα server της Pixel Owl με τον Proxmox VE. Μετακόμιση 4 παλιών server σε VM, δύο VM σε κλειστό δίκτυο με ping, και «ο server έπεσε!».",
          pdf: "files/markopoulo/sls-11-eikonikopoiisi.pdf",
          pptx: "files/markopoulo/sls-11-eikonikopoiisi.pptx",
          visible: true,
        },
      ],
    },
    {
      id: "glyfada",
      school: "ΣΑΕΚ Γλυφάδας",
      course: "Προγραμματισμός Εφαρμογών Διαδικτύου & Παιχνιδιών (Python, Pygame)",
      meta: "Γ΄ εξάμηνο · Δευτέρα 3η–6η ώρα · Εργαστήριο",
      color: "amber",
      emoji: "🐍",
      weekday: 1,
      end: "2027-01-25",
      total: 15,
      lab: ["python"],         // καρτέλα «Εργαστήριο» με αληθινή Python (σβήσε τη γραμμή για να μην εμφανίζεται)
      terminal: [
        ">>> print(\"Γεια σου, κόσμε!\")",
        "Γεια σου, κόσμε!",
        ">>> grades = [12, 17, 19]",
        ">>> sum(grades) / len(grades)",
        "16.0",
      ],
      tips: [
        "a, b = b, a αντιμεταθέτει δύο μεταβλητές σε μία γραμμή.",
        "fruits[-1] σου δίνει το τελευταίο στοιχείο της λίστας.",
        "Το range(5) δίνει 0, 1, 2, 3, 4. Το 5 δεν μπαίνει!",
        "Το // κάνει ακέραια διαίρεση: 7 // 2 δίνει 3.",
        "f-strings: print(f\"Βαθμός: {grade}\") βάζει την τιμή μέσα στο κείμενο.",
        "Κόλλησε το πρόγραμμα σε while True; Πάτα Ctrl + C.",
      ],
      announcements: [
        // εδώ οι ανακοινώσεις (δες παράδειγμα στην αρχή του αρχείου)
      ],
      exercises: [
        {
          title: "Εργασία εξαμήνου · Το Μεγάλο Κουίζ (20% του βαθμού)",
          date: "2026-11-16",
          due: "2027-01-17",
          level: 2,
          desc: "Ένα παιχνίδι γνώσεων στην κονσόλα με όσα μάθαμε στα Μαθήματα 1–8, σε 8 βήματα (ένα για κάθε μάθημα): μενού, ερωτήσεις από CSV, σκορ σε αρχείο, πίνακας κορυφαίων, αναδρομή και γράφημα με Matplotlib. Ο σκελετός στο PDF έχει μόνο τα ονόματα των συναρτήσεων: τον κώδικα τον γράφεις εσύ, και κάθε βήμα λέει σε ποιες ασκήσεις του εργαστηρίου θα βρεις κάτι παρόμοιο. Ατομικά ή σε ζευγάρια. Παράδοση ηλεκτρονικά ως Κυριακή 17/01 23:59, παρουσίαση Δευτέρα 18/01. Οι πηγές δηλώνονται υποχρεωτικά.",
          pdf: "files/glyfada/ergasia-examinou.pdf",
          visible: true,
        },
      ],
      notes: [
        {
          title: "Μάθημα 1 · Γνωριμία με την Python",
          kind: "Θεωρία + ασκήσεις",
          date: "2026-10-05",
          desc: "Εγκατάσταση, REPL και αρχεία .py, μεταβλητές, τύποι, τελεστές, είσοδος/έξοδος. Από το πρώτο print() μέχρι ένα πρόγραμμα που δίνει ρέστα. 8 ασκήσεις με λύσεις.",
          pdf: "files/glyfada/python-01-gnorimia.pdf",
          pptx: "files/glyfada/python-01-gnorimia.pptx",
          visible: true,
        },
        {
          title: "Μάθημα 2 · if · while · for",
          kind: "Θεωρία + ασκήσεις",
          date: "2026-10-12",
          desc: "Το πρόγραμμα αποφασίζει και επαναλαμβάνει: if / elif / else, επαναλήψεις με while και for. 3 ασκήσεις και 6 προγράμματα με λύσεις.",
          pdf: "files/glyfada/python-02-if-while-for.pdf",
          pptx: "files/glyfada/python-02-if-while-for.pptx",
          visible: true,
        },
        {
          title: "Μάθημα 3 · Λίστες και πλειάδες",
          kind: "Θεωρία + ασκήσεις",
          date: "2026-10-19",
          desc: "Πολλές τιμές σε μία μεταβλητή, σε 15 μικρά βήματα: φτιάχνω λίστα, θέσεις, αλλάζω, προσθέτω, αφαιρώ, for, sum / max / min, ταξινόμηση, πλειάδες, πίνακας. Κάθε βήμα έχει τη δική του άσκηση στο εργαστήριο: 18 ασκήσεις, από πολύ εύκολες ως το μαγικό τετράγωνο.",
          pdf: "files/glyfada/python-03-listes.pdf",
          pptx: "files/glyfada/python-03-listes.pptx",
          visible: true,
        },
        {
          title: "Μάθημα 4 · Σύνολα και λεξικά",
          kind: "Θεωρία + ασκήσεις",
          date: "2026-10-26",
          desc: "Μοναδικά στοιχεία και αναζήτηση με «κλειδί», σε 12 μικρά βήματα: σύνολο, κοινά και διαφορετικά, λεξικό, προσθήκη και διαγραφή, for, ο μετρητής, λεξικό με λίστες. Κάθε βήμα έχει τη δική του άσκηση: 17 ασκήσεις, από πολύ εύκολες ως τον τηλεφωνικό κατάλογο.",
          pdf: "files/glyfada/python-04-syn-lex.pdf",
          pptx: "files/glyfada/python-04-syn-lex.pptx",
          visible: true,
        },
        {
          title: "Μάθημα 5 · Αρχεία και εξαιρέσεις",
          kind: "Θεωρία + ασκήσεις",
          date: "2026-11-02",
          desc: "Τα δεδομένα μένουν και τα λάθη δεν ρίχνουν το πρόγραμμα, σε 14 μικρά βήματα: γράφω, προσθέτω και διαβάζω αρχεία, CSV, try / except, «ρώτα ξανά», αρχείο που λείπει, pickle. Κάθε βήμα έχει τη δική του άσκηση: 17 ασκήσεις, ως τον κατάλογο που θυμάται.",
          pdf: "files/glyfada/python-05-arxeia.pdf",
          pptx: "files/glyfada/python-05-arxeia.pptx",
          visible: true,
        },
        {
          title: "Μάθημα 6 · Συναρτήσεις",
          kind: "Θεωρία + ασκήσεις",
          date: "2026-11-09",
          desc: "Γράφεις μια φορά, καλείς όσες φορές θες, σε 13 μικρά βήματα: def, παράμετροι, return, προεπιλογές και ονομαστικά ορίσματα, πολλές τιμές πίσω, τοπικές και καθολικές, *args / **kwargs, enumerate, zip, map, filter, lambda. 17 ασκήσεις, ως την αναφορά της τάξης.",
          pdf: "files/glyfada/python-06-synartiseis.pdf",
          pptx: "files/glyfada/python-06-synartiseis.pptx",
          visible: true,
        },
        {
          title: "Μάθημα 7 · Αναδρομή και βιβλιοθήκες",
          kind: "Θεωρία + ασκήσεις",
          date: "2026-11-16",
          desc: "Συναρτήσεις που καλούν τον εαυτό τους και κώδικας που έγραψαν άλλοι, σε 14 μικρά βήματα: παραγοντικό, Fibonacci, δυαδική αναζήτηση, math, random, datetime, δικά μας modules, pip, NumPy, γραφήματα με Matplotlib, τμηματικός προγραμματισμός. 18 ασκήσεις, ως το γράφημα βαθμών από CSV.",
          pdf: "files/glyfada/python-07-anadromi.pdf",
          pptx: "files/glyfada/python-07-anadromi.pptx",
          visible: true,
        },
        {
          title: "Μάθημα 8 · Επεξεργασία συμβολοσειρών",
          kind: "Θεωρία + ασκήσεις",
          date: "2026-11-23",
          desc: "Κόβω, ψάχνω, αλλάζω και στοιχίζω κείμενο, σε 14 μικρά βήματα: εισαγωγικά και ειδικοί χαρακτήρες, slicing και αντιστροφή, μέθοδοι, split / join, ASCII, Unicode και UTF-8, f-strings και format. 18 ασκήσεις, ως την απόδειξη αγοράς και την ανάλυση κειμένου από αρχείο.",
          pdf: "files/glyfada/python-08-symvoloseires.pdf",
          pptx: "files/glyfada/python-08-symvoloseires.pptx",
          visible: true,
        },
        {
          title: "Μάθημα 9 · Κλάσεις και αντικείμενα",
          kind: "Θεωρία + ασκήσεις",
          date: "2026-11-30",
          desc: "Φτιάχνω τους δικούς μου τύπους, σε 13 μικρά βήματα: κλάση και αντικείμενο, __init__ και self, ιδιότητες, μέθοδοι που αλλάζουν την κατάσταση, ιδιότητες κλάσης, __str__ και __repr__, λίστες αντικειμένων, σύγκριση με τη C++. 18 ασκήσεις, ως τον λογαριασμό με ιστορικό και τις μπάλες που αναπηδούν, τη γέφυρα για το Pygame.",
          pdf: "files/glyfada/python-09-klaseis.pdf",
          pptx: "files/glyfada/python-09-klaseis.pptx",
          visible: true,
        },
        {
          title: "Μάθημα 10 · Ενθυλάκωση και κληρονομικότητα",
          kind: "Θεωρία + ασκήσεις",
          date: "2026-12-07",
          desc: "Ενθυλάκωση, κληρονομικότητα και πολυμορφισμός σε 12 μικρά βήματα: _ και @property με setter, τελεστές με __add__, __eq__, __lt__, __len__, @classmethod και @staticmethod, υποκλάσεις με super(), πολυμορφισμός, duck typing, αφηρημένες κλάσεις και MRO. 17 ασκήσεις, ως το Vector2D για το Pygame και τη μάχη χαρακτήρων.",
          pdf: "files/glyfada/python-10-klironomikotita.pdf",
          pptx: "files/glyfada/python-10-klironomikotita.pptx",
          visible: true,
        },
        {
          title: "Μάθημα 11 · Pygame Ι: το πρώτο σου παιχνίδι",
          kind: "Θεωρία + ασκήσεις",
          date: "2026-12-14",
          desc: "Pygame σε 12 μικρά βήματα: παράθυρο και βρόχος του παιχνιδιού, χρώματα RGB και 60 FPS, συντεταγμένες και σχήματα, κίνηση και αναπήδηση, πλήκτρα (KEYDOWN, key.get_pressed), ποντίκι, κείμενο, συγκρούσεις με Rect, και ο παίκτης ως κλάση. 17 ασκήσεις που τρέχουν μέσα στον browser, ως το Pong για έναν και τη χιονόπτωση.",
          pdf: "files/glyfada/python-11-pygame.pdf",
          pptx: "files/glyfada/python-11-pygame.pptx",
          visible: true,
        },
        {
          title: "🎄 Game Jam · «Η νυχτερινή πτήση»: το δικό σου χριστουγεννιάτικο παιχνίδι",
          kind: "Παιχνίδι + ασκήσεις",
          date: "2026-12-14",
          desc: "Ένα ολόκληρο παιχνίδι Pygame σε 10 βήματα, και ένα 11ο για να το κάνεις δικό σου: το έλκηθρο πετά με βαρύτητα πάνω από μια πόλη που κυλάει, ρίχνει δώρα μέσα στις καμινάδες και αποφεύγει τα σύννεφα. Βρόχος του παιχνιδιού, pygame.Rect, λίστες, συγκρούσεις, ζωές, game over, ρεκόρ. Τα βήματα είναι στο Εργαστήριο → 🎄 Game Jam, και στο τέλος επίδειξη και ψηφοφορία στην τάξη.",
          pdf: "files/glyfada/python-jam-nychterini-ptisi.pdf",
          pptx: "files/glyfada/python-jam-nychterini-ptisi.pptx",
          visible: true,
        },
        {
          title: "Μάθημα 12 · Pygame ΙΙ: εικόνες, sprites, ήχοι · «Μάζεψε τα δώρα»",
          kind: "Θεωρία + ασκήσεις",
          date: "2026-12-21",
          desc: "Pygame σε 12 μικρά βήματα: εικόνες (image.load, convert_alpha, get_rect), flip, scale και rotate, pygame.sprite.Sprite και Group, kill(), χρονόμετρα με set_timer, συγκρούσεις με spritecollide, ήχοι και μουσική (mixer), κινούμενο σχέδιο και κληρονομικότητα στα sprites. 16 ασκήσεις στον browser με έτοιμες εικόνες και ήχους, ως το χριστουγεννιάτικο «Μάζεψε τα δώρα». Για τον υπολογιστή σου: οι εικόνες και οι ήχοι σε zip (files/glyfada/pygame-assets.zip).",
          pdf: "files/glyfada/python-12-pygame.pdf",
          pptx: "files/glyfada/python-12-pygame.pptx",
          visible: true,
        },
      ],
    },
  ],
};
