/*
  ΠΡΟΣΟΜΟΙΩΣΗ VIRTUALBOX + UBUNTU στον browser (Εργαστήρια 8, 9 και 10 του Μαρκοπούλου · στο 10 με Τερματικό: guest.sh = LAB.shell).
  Οι υπολογιστές του εργαστηρίου είναι παλιοί για αληθινές εικονικές μηχανές, οπότε:
  ένας «host» (παλιό PC του εργαστηρίου), το VirtualBox Manager, ο οδηγός «New», η εγκατάσταση του Ubuntu οθόνη-οθόνη,
  Guest Additions, κοινό πρόχειρο, snapshots, βλάβες (VT-x, ISO, RAM, χαλασμένη VM) και μια επιφάνεια εργασίας GNOME
  με Αρχεία, Ρυθμίσεις, App Center, Παρακολούθηση συστήματος και Επεξεργαστή κειμένου. Όλα με κλικ: χωρίς τερματικό.

  Χρήση από το lab.js: άσκηση { type: "vm", preset: "fresh" | "faults" | "desk", missions: [{ t, hint, check(st) }], asks: [...] }
  και VMSIM.view(box, e, hooks) · hooks: { done, solved(), askOk(i, v, st), answers(), saveAnswers(arr) }.
  Η κατάσταση κάθε άσκησης μένει στον browser (localStorage «vm:<id>»).
*/
(function () {
  "use strict";

  // ================= βοηθητικά =================
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (x) { return null; } }
  function norm(s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(); }
  function D(c) { return { t: "d", c: c || {} }; }
  function F(x, sz) { return { t: "f", x: x || "", sz: sz || (x ? new Blob([x]).size : 0) }; }
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function gib(mb) { return (mb * 0.95 / 1024).toFixed(1); }
  function stamp() { var d = new Date(); return two(d.getDate()) + "/" + two(d.getMonth() + 1) + " " + two(d.getHours()) + ":" + two(d.getMinutes()); }

  var HOST0 = { name: "PC-ERG-07", model: "Dell OptiPlex 7020 (2014)", cpu: "Intel Core i5-4570 @ 3.20GHz", cpus: 4, ram: 8192, os: "Windows 10 Pro", disk: 465, free: 180, vtx: true };
  var ISO = {
    ubuntu: { file: "ubuntu-24.04.1-desktop-amd64.iso", type: "Linux", ver: "Ubuntu (64-bit)" },
    win: { file: "Win11_24H2_Greek_x64.iso", type: "Microsoft Windows", ver: "Windows 11 (64-bit)" }
  };
  var GA_ISO = "VBoxGuestAdditions_7.1.4.iso";
  var APPS = {   // App Center
    gimp: { name: "GIMP", ico: "🎨", d: "Επεξεργασία εικόνας: τα sprites του Kastro" },
    godot: { name: "Godot Engine", ico: "🎮", d: "Μηχανή για παιχνίδια 2D και 3D" },
    code: { name: "Visual Studio Code", ico: "🧩", d: "Επεξεργαστής κώδικα" },
    vlc: { name: "VLC", ico: "🎬", d: "Βίντεο και μουσική" },
    blender: { name: "Blender", ico: "🧊", d: "Τρισδιάστατα μοντέλα και animation" },
    inkscape: { name: "Inkscape", ico: "✒️", d: "Διανυσματικά γραφικά (SVG)" }
  };
  var BASE_APPS = [   // [id, όνομα, εικονίδιο]
    ["files", "Αρχεία", "📁"], ["firefox", "Firefox", "🦊"], ["appcenter", "App Center", "🛍️"], ["settings", "Ρυθμίσεις", "⚙️"],
    ["sysmon", "Παρακολούθηση συστήματος", "📊"], ["baobab", "Ανάλυση χρήσης δίσκου", "📀"], ["updater", "Ενημέρωση λογισμικού", "🔄"], ["editor", "Επεξεργαστής κειμένου", "📝"], ["terminal", "Τερματικό", "🖥️"]
  ];
  var XDG = ["Επιφάνεια εργασίας", "Έγγραφα", "Λήψεις", "Εικόνες", "Μουσική", "Βίντεο", "Δημόσιο", "Πρότυπα"];

  // ================= το σύστημα αρχείων του Ubuntu =================
  function makeFS(user, extra) {
    var home = D({ ".bashrc": F("# ~/.bashrc\n"), ".profile": F("# ~/.profile\n"), ".cache": D() });
    XDG.forEach(function (k) { home.c[k] = D(); });
    home.c["Έγγραφα"].c["kalosorisma.txt"] = F("Καλώς ήρθες στο Ubuntu!\nΌ,τι αποθηκεύεις εδώ είναι στο /home/" + user + "/Έγγραφα.\n");
    var fs = D({
      bin: D({ bash: F("", 1446024), ls: F("", 142312), cat: F("", 39432) }),
      boot: D({ "vmlinuz-6.8.0-45-generic": F("", 14946696) }),
      dev: D({ sda: F(""), sda1: F(""), sda2: F(""), "null": F("") }),
      etc: D({ hostname: F("ubuntu-vm\n"), "os-release": F('PRETTY_NAME="Ubuntu 24.04.1 LTS"\nVERSION_ID="24.04"\nVERSION_CODENAME=noble\nID=ubuntu\nID_LIKE=debian\n'),
        passwd: F("root:x:0:0:root:/root:/bin/bash\n" + user + ":x:1000:1000::/home/" + user + ":/bin/bash\n"), fstab: F("/dev/sda2  /  ext4  defaults  0 1\n") }),
      home: D({}), media: D(), opt: D(), proc: D(), root: D(), snap: D(), tmp: D(),
      usr: D({ bin: D(), share: D() }), "var": D({ log: D({ syslog: F("Dec  8 18:02:01 ubuntu-vm systemd[1]: Started.\n") }) })
    });
    fs.c.home.c[user] = home;
    if (extra) extra(home, fs);
    return fs;
  }
  function at(fs, p) { var n = fs; for (var i = 0; i < p.length; i++) { if (!n || n.t !== "d" || !n.c[p[i]]) return null; n = n.c[p[i]]; } return n; }
  function ptext(p) { return "/" + p.join("/"); }
  function countFiles(n) { return !n ? 0 : n.t === "f" ? 1 : Object.keys(n.c).reduce(function (t, k) { return t + countFiles(n.c[k]); }, 0); }
  function canWrite(g, p) { if (g.sh) return SH().can(g.sh, p, 3, g.user); return p[0] === "home" && p[1] === g.user || p[0] === "tmp" || p[0] === "media"; }

  // ---- Εργαστήριο 10: η VM με Τερματικό. Το guest.sh είναι το κέλυφος του lab.js (LAB.shell) και guest.fs === guest.sh.root.
  // Η εγκατάσταση είναι στα αγγλικά (όπως οι περισσότεροι servers): οι φάκελοι του σπιτιού λέγονται Desktop, Documents…
  function SH() { return window.LAB.shell; }
  var EN = { "Επιφάνεια εργασίας": "Desktop", "Έγγραφα": "Documents", "Λήψεις": "Downloads", "Εικόνες": "Pictures", "Μουσική": "Music", "Βίντεο": "Videos" };
  function xn(g, k) { return g && g.sh ? EN[k] || k : k; }
  function locked(g, p, n) { return g.sh && !SH().can(g.sh, p, n.t === "d" ? 5 : 4, g.user); }
  function relink(st) { st.vms.forEach(function (v) { var g = v.guest; if (g && g.sh && g.fs !== g.sh.root) { SH().revive(g.sh); g.fs = g.sh.root; } }); return st; }

  function guestState(user, extra) {
    return {
      user: user, fs: makeFS(user, extra), trash: [], apps: {}, dock: ["files", "firefox", "appcenter", "settings"], dark: false, accent: "#E95420", wall: 0,
      procs: [{ pid: 1, n: "systemd", u: "root", cpu: 0.0, mem: 12 }, { pid: 812, n: "gnome-shell", u: user, cpu: 2.1, mem: 380 }, { pid: 1020, n: "nautilus", u: user, cpu: 0.2, mem: 96 },
        { pid: 1104, n: "VBoxClient", u: user, cpu: 0.0, mem: 9 }, { pid: 1188, n: "snapd", u: "root", cpu: 0.1, mem: 41 }],
      wins: [], active: null, overview: false, q: "", sysmenu: false,
      files: { path: ["home", user], hist: [], sel: null, hidden: false, clip: null, search: false, q: "" },
      settings: { panel: "about" }, edit: null, appc: { busy: null, prog: 0 }, sysmon: { tab: "proc", sel: null }
    };
  }

  // ================= αρχικές καταστάσεις (presets) =================
  function newMac() { var h = Math.floor(Math.random() * 0xffffff).toString(16).toUpperCase(); while (h.length < 6) h = "0" + h; return "080027" + h; }
  function newVM(o) {
    var v = { name: "Ubuntu", iso: "ubuntu", isoIn: true, skip: true, ram: 4096, cpus: 2, efi: false, tpm: "none", secure: false, mac: newMac(), disk: 25, prealloc: false, net: "NAT", vram: 16,
      state: "off", phase: "new", screen: "boot", inst: null, acct: null, ga: false, gaStage: 0, clip: "Disabled", snaps: [], broken: false, guest: null, auto: false };
    for (var k in o) v[k] = o[k];
    return v;
  }
  function installedVM(o, user, pass, extra) {
    var v = newVM(o);
    v.phase = "installed"; v.isoIn = false; v.acct = { name: user, user: user, pass: pass, host: "ubuntu-vm" }; v.guest = guestState(user, extra);
    return v;
  }
  function preset(name) {
    var st = { host: clone(HOST0), vms: [], ui: { tab: "mgr", sel: 0, pane: "details", modal: null, menu: null, toast: "" }, ok: [], flags: {} };
    if (name === "faults") {
      st.host.vtx = false;
      st.vms.push(newVM({ name: "Σταθμός 2 · Kastro-Test", isoIn: false, iso: null, ram: 2048 }));
      st.vms.push(newVM({ name: "Σταθμός 3 · Server", ram: 7168, cpus: 4 }));
      var v4 = installedVM({ name: "Σταθμός 4 · Αρη-VM", ram: 3072 }, "aris", "owl");
      v4.snaps.push({ name: "Πριν το πείραμα", when: "07/12 17:40", data: snapData(v4) });
      v4.broken = true;
      st.vms.push(v4);
    } else if (name === "win") {
      st.vms.push(newVM({ name: "Windows 11 · Δοκιμή", iso: "win", ram: 2048, cpus: 1, disk: 32, efi: false, tpm: "none", secure: false }));
    } else if (name === "snap") {
      st.vms.push(installedVM({ name: "Ubuntu · Πειράματα", ga: true }, "mathitis", "owl", function (home) {
        home.c["Επιφάνεια εργασίας"].c["katharisma_tou_ari.sh"] = F("#!/bin/bash\n# «Καθαρίζει» τον δίσκο για να τρέχει πιο γρήγορα το Kastro (Άρης)\nsudo rm -rf /boot /usr/lib/modules\necho Έτοιμο, πιο γρήγορο από ποτέ!\n");
        home.c["Επιφάνεια εργασίας"].c["SIMEIOMA.txt"] = F("Γράφτηκε από τον Άρη:\nΒρήκα ένα script που «επιταχύνει» το Ubuntu. Τρέξ' το, είναι ασφαλές (νομίζω...).\n");
      }));
    } else if (name === "clone") {
      st.vms.push(installedVM({ name: "Ubuntu · Άρης", ga: true }, "aris", "owl", function (home) {
        home.c["Έγγραφα"].c["project_kastro.txt"] = F("Kastro 2 · σημειώσεις του Άρη\nΕπίπεδα: 3 · Boss: δράκος\n");
      }));
    } else if (name === "full") {
      st.vms.push(installedVM({ name: "Ubuntu · Γεμάτος δίσκος", ga: true }, "mathitis", "owl", function (home) {
        var dl = home.c["Λήψεις"].c;
        dl["ubuntu-24.04.1-desktop-amd64.iso"] = F("", 6100000000); dl["Kastro_trailer_4K.mp4"] = F("", 3400000000); dl["palia_backup.zip"] = F("", 2800000000); dl["setup_old.exe"] = F("", 4194304);
        home.c["Βίντεο"].c["mathima_08_virtualbox.mp4"] = F("", 1200000000);
        home.c["Επιφάνεια εργασίας"].c["SIMEIOMA.txt"] = F("Ο δίσκος γέμισε και το Kastro δεν αποθηκεύει!\nΣβήσε ό,τι δεν χρειάζεται: τα παλιά downloads.\nΜΗΝ σβήσεις το βίντεο του μαθήματος (Βίντεο), το θέλουμε!\n- Άρης\n");
      }));
      var gf = st.vms[0].guest;
      gf.diskBase = 9.9;
      gf.trash.push({ name: "old_project.zip", from: ["home", "mathitis", "Λήψεις"], n: F("", 1500000000) });
    } else if (name === "tidy") {
      st.vms.push(installedVM({ name: "Ubuntu · Pixel Owl", ga: true }, "mathitis", "owl", function (home) {
        var dl = home.c["Λήψεις"].c;
        dl["kastro_hero.png"] = F("", 52480); dl["kastro_castle.png"] = F("", 131072); dl["logo_pixelowl.png"] = F("", 20480);
        dl["theme_music.mp3"] = F("", 4200000); dl["boss_battle.mp3"] = F("", 3600000);
        dl["odigies_godot.pdf"] = F("", 880000); dl["synantisi_14-12.txt"] = F("Συνάντηση ομάδας Δευτέρα 14/12, 10:00.\n");
        dl["Χωρίς τίτλο 1.txt"] = F("Σημειώσεις: το boss χρειάζεται 3 χτυπήματα παραπάνω.\n");
        dl["setup_game.exe"] = F("", 4194304); dl["Photoshop_installer.exe"] = F("", 2097152);
        home.c["Επιφάνεια εργασίας"].c["ODIGIES.txt"] = F("Οι Λήψεις είναι χάος! Τακτοποίησέ τες:\n- εικόνες → Εικόνες/Kastro\n- μουσική → Μουσική\n- pdf και txt → Έγγραφα\n- το «Χωρίς τίτλο 1.txt» να λέγεται simeioseis.txt\n- τα .exe είναι των Windows: Κάδος\n");
      }));
    } else if (name === "update") {
      st.vms.push(installedVM({ name: "Ubuntu · Pixel Owl", ga: true }, "mathitis", "owl"));
      st.vms[0].guest.upd = { state: "avail", prog: 0 };
    } else if (name === "users") {
      st.vms.push(installedVM({ name: "Ubuntu · Pixel Owl", ga: true }, "mathitis", "owl", function (home) {
        home.c["Έγγραφα"].c["misthodosia.txt"] = F("Μισθοδοσία Pixel Owl · ΕΜΠΙΣΤΕΥΤΙΚΟ\n");
      }));
    } else if (name === "net") {
      st.vms.push(installedVM({ name: "Ubuntu · Pixel Owl", ga: true, net: "Internal Network" }, "mathitis", "owl"));
    } else if (name === "desk") {
      st.vms.push(installedVM({ name: "Ubuntu · Pixel Owl", ga: true }, "mathitis", "owl", function (home) {
        home.c[".simeioma.txt"] = F("Καλή αρχή στην Pixel Owl!\nΟ κωδικός της ημέρας είναι: OWL-42\n- Άρης\n");
        home.c["Λήψεις"].c.palia = D({ backup: D({ eikones_kastro: D({ "boss_attack.png": F("", 61440), "hero.png": F("", 52480), "castle.png": F("", 131072), "door.png": F("", 20480) }) }) });
        home.c["Λήψεις"].c["setup_old.exe"] = F("", 4194304);
        home.c["Επιφάνεια εργασίας"].c["ODIGIES.txt"] = F("ΠΡΩΤΗ ΜΕΡΑ · Pixel Owl\n1. Σκοτεινό θέμα: το θέλει όλη η ομάδα.\n2. GIMP και Godot από το App Center.\n3. Ο φάκελος Kastro2 στα Έγγραφα, με assets και src.\n4. Οι εικόνες του Kastro είναι κάπου στις Λήψεις...\n5. Ο κωδικός της ημέρας είναι σε ΚΡΥΦΟ αρχείο στο σπίτι σου.\n");
      }));
      var g = st.vms[0].guest;
      g.procs.push({ pid: 2231, n: "kastro2", u: "mathitis", cpu: 99.4, mem: 1210, frozen: true });
      st.vms[0].snaps.push({ name: "Καθαρή εγκατάσταση", when: "08/12 19:05", data: snapData(st.vms[0]) });
    } else if (/^(perm|sudo|apt|proc|tar|goal)$/.test(name) && window.LAB && window.LAB.shell) {
      // Εργαστήριο 10: η VM τρέχει ήδη και ο mathitis έχει συνδεθεί · το Τερματικό είναι στο Dock
      st.vms.push(shellVM(function (s, h) {
        var home = h.home;
        if (name === "perm") {
          home.c.Desktop.c["geia.sh"] = h.F('#!/bin/bash\necho "Καλημέρα, $USER! Το script τρέχει."\ndate\n');
          home.c.Documents.c["mystika.txt"] = h.F("PIN της κλειδαριάς του γραφείου: 4321\nWi-Fi: PixelOwl-5G / k4str0!\n");
        }
        if (name === "tar") {
          home.c.Documents.c.Kastro2 = h.D({ "epipeda.txt": h.F("Επίπεδο 1: το χωριό\nΕπίπεδο 2: το δάσος\nΕπίπεδο 3: το κάστρο (κρασάρει!)\n"), "boss.txt": h.F("Δράκος · 300 HP · αδύναμος στο νερό\n"), "hero.png": h.F("", 52480) });
          home.c.Documents.c["synantisi.txt"] = h.F("Συνάντηση ομάδας Δευτέρα 10:00: demo του Kastro 2.\n");
        }
      }));
      st.ui.tab = "vm";
    }
    return st;
  }
  function shellVM(fn) {
    var v = installedVM({ name: "Ubuntu · Pixel Owl", ga: true }, "mathitis", "owl"), g = v.guest;
    g.sh = SH().create(fn); g.fs = g.sh.root;
    g.dock = ["files", "terminal", "sysmon", "appcenter", "settings"];
    v.acct.host = "saek-pc"; v.state = "on"; v.screen = "desk";
    return v;
  }
  function snapData(v) { return clone({ phase: v.phase, ga: v.ga, gaStage: v.gaStage, broken: false, guest: v.guest, acct: v.acct, isoIn: v.isoIn, iso: v.iso, ram: v.ram, cpus: v.cpus, clip: v.clip }); }

  // ================= κατάσταση της τρέχουσας άσκησης =================
  var S, E, H, root, timer = null, lastClick = null;
  function key() { return "vm:" + E.id; }
  function save() { store(key(), JSON.stringify(S, function (k, v) { return k === "fs" && this.sh ? undefined : v; })); }   // με Τερματικό: το fs είναι το sh.root, δεν το γράφουμε δύο φορές
  function load() {
    try { var s = JSON.parse(store(key())); if (s && s.vms) return relink(s); } catch (x) { /* */ }
    return preset(E.preset || "fresh");
  }
  function vm() { return S.vms[S.ui.sel] || null; }
  function running() { return S.vms.filter(function (v) { return v.state === "on"; })[0] || null; }
  function toast(t) { S.ui.toast = t; }

  // ================= επιδόσεις: πόσο «αντέχει» ο host =================
  function hostLoad(v) {
    var r = v.ram / S.host.ram, c = v.cpus / S.host.cpus;
    return r > 0.75 || c > 0.75 ? "red" : r > 0.5 || c > 0.5 ? "orange" : "green";
  }
  function crawling(v) { return v && v.state === "on" && hostLoad(v) === "red"; }

  // ================= ενέργειες =================
  var A = {};   // A[όνομα](τιμή, στοιχείο)

  // ---- Manager
  A.tab = function (v) { S.ui.tab = v; S.ui.menu = null; };
  A.sel = function (v) { S.ui.sel = +v; S.ui.pane = "details"; S.ui.tab = "mgr"; };
  A.pane = function (v) { S.ui.pane = v; if (v === "host") S.flags.hostSeen = 1; };
  A.newvm = function () { S.ui.modal = { type: "wiz", step: 1, d: newVM({ name: "", iso: null, ram: 2048, cpus: 1, disk: 25, skip: false, isoIn: false }), mode: "new" }; };
  A.wnext = function () {
    var m = S.ui.modal, d = m.d;
    if (m.step === 1) {
      if (!d.name.trim()) { m.err = "Γράψε όνομα για τη VM."; return; }
      if (S.vms.some(function (v) { return v.name === d.name.trim(); })) { m.err = "Υπάρχει ήδη VM με αυτό το όνομα."; return; }
    }
    m.err = ""; m.step = Math.min(4, m.step + 1);
  };
  A.wback = function () { S.ui.modal.step = Math.max(1, S.ui.modal.step - 1); S.ui.modal.err = ""; };
  A.wfinish = function () {
    var d = S.ui.modal.d;
    d.name = d.name.trim(); d.isoIn = !!d.iso;
    S.vms.push(d); S.ui.sel = S.vms.length - 1; S.ui.modal = null; S.ui.pane = "details";
    S.flags.created = (S.flags.created || 0) + 1;
    toast("Η VM «" + d.name + "» φτιάχτηκε. Πάτα ▶ Start για να ξεκινήσει.");
  };
  A.settings = function () { var v = vm(); if (!v) return; S.ui.modal = { type: "set", tab: "system", d: clone(v) }; };
  A.settab = function (t) { S.ui.modal.tab = t; if (t === "network") { S.flags.macSeen = S.flags.macSeen || []; if (S.flags.macSeen.indexOf(S.ui.modal.d.name) < 0) S.flags.macSeen.push(S.ui.modal.d.name); } };
  A.newmac = function () { S.ui.modal.d.mac = newMac(); };
  A.clonedlg = function () { var v = vm(); if (!v) return; if (v.state === "on") { toast("Κλείσε πρώτα τη VM."); return; } S.ui.modal = { type: "clone", name: v.name + " Clone", mac: "new", ctype: "full" }; };
  A.cset = function (val, el) { S.ui.modal[el.getAttribute("data-k")] = val; };
  A.cloneok = function () {
    var v = vm(), m = S.ui.modal, n = (m.name || "").trim();
    if (!n) { m.err = "Γράψε όνομα για τον κλώνο."; return; }
    if (S.vms.some(function (x) { return x.name === n; })) { m.err = "Υπάρχει ήδη VM με αυτό το όνομα."; return; }
    var c = clone(v);
    c.name = n; c.state = "off"; c.screen = "boot"; c.snaps = []; c.clonedFrom = v.name; c.ctype = m.ctype; c.macNew = m.mac === "new";
    if (c.macNew) c.mac = newMac();
    S.vms.push(c); S.ui.sel = S.vms.length - 1; S.ui.modal = null;
    S.flags.cloned = (S.flags.cloned || 0) + 1;
    toast("🐑 Ο κλώνος «" + n + "» είναι έτοιμος" + (m.ctype === "linked" ? " (linked: μοιράζεται τον δίσκο του αρχικού, πιάνει λίγο χώρο)." : " (full: δικό του αντίγραφο όλου του δίσκου)."));
  };
  A.exportdlg = function () { S.ui.menu = null; var v = vm(); if (!v) { toast("Διάλεξε πρώτα μια VM."); return; } S.ui.modal = { type: "export", file: v.name.replace(/[^\w\u0370-\u03ff-]+/g, "_") + ".ova", fmt: "Open Virtualization Format 2.0" }; };
  A.exportok = function () {
    var v = vm(), m = S.ui.modal, f = (m.file || "").trim();
    if (!/\.ova$/i.test(f)) { m.err = "Το αρχείο πρέπει να τελειώνει σε .ova"; return; }
    S.host.docs = (S.host.docs || []).filter(function (d) { return d.file !== f; }).concat([{ file: f, size: v.phase === "installed" ? "4,6 GB" : "0,1 GB", vm: clone(v) }]);
    S.ui.modal = null; S.flags.exported = f; S.ui.pane = "host";
    toast("📦 Εξήχθη το " + f + " (" + (v.phase === "installed" ? "4,6 GB" : "0,1 GB") + ") στα Έγγραφα του host: το βλέπεις εδώ, στο 🧰 Tools. Μπορείς να το δώσεις σε άλλον (USB, cloud) και να το εισαγάγει στο δικό του VirtualBox.");
  };
  A.importdlg = function () { S.ui.menu = null; if (!(S.host.docs || []).length) { toast("Δεν υπάρχει ακόμα αρχείο .ova στα Έγγραφα του host. Κάνε πρώτα File → Export Appliance…"); return; } S.ui.modal = { type: "import", i: 0 }; };
  A.importok = function () {
    var d = S.host.docs[+S.ui.modal.i], c = clone(d.vm), n = c.name + " (imported)";
    while (S.vms.some(function (x) { return x.name === n; })) n += "+";
    c.name = n; c.state = "off"; c.screen = "boot"; c.snaps = []; c.mac = newMac(); c.importedFrom = d.file;
    S.vms.push(c); S.ui.sel = S.vms.length - 1; S.ui.pane = "details"; S.ui.modal = null; S.flags.imported = n;
    toast("📥 Η VM «" + n + "» εισήχθη από το " + d.file + ".");
  };
  A.setok = function () {
    var v = vm(), d = S.ui.modal.d;
    if (v.state === "on") { if (v.net !== d.net) { v.net = d.net; S.flags.netChanged = d.net; toast("Το δίκτυο της VM άλλαξε σε «" + d.net + "», ενώ τρέχει (το VirtualBox το επιτρέπει)."); } S.ui.modal = null; return; }
    ["name", "ram", "cpus", "iso", "isoIn", "net", "vram", "efi", "secure", "tpm", "disk", "mac"].forEach(function (k) { v[k] = d[k]; });
    if (d.isoIn && !d.iso) v.isoIn = false;
    S.ui.modal = null; S.flags.settingsChanged = 1;
  };
  A.del = function () {
    var v = vm(); if (!v) return;
    if (v.state === "on") { toast("Κλείσε πρώτα τη VM."); return; }
    S.ui.modal = { type: "confirm", t: "Να διαγραφεί η VM «" + v.name + "» με τον δίσκο της;", act: "delok" };
  };
  A.delok = function () { S.vms.splice(S.ui.sel, 1); S.ui.sel = 0; S.ui.modal = null; };
  A.close = function () { S.ui.modal = null; S.ui.menu = null; };
  A.start = function () {
    var v = vm(); if (!v) return;
    if (v.state === "on") { S.ui.tab = "vm"; return; }
    if (running()) { toast("Στο παλιό PC του εργαστηρίου τρέχει μία VM τη φορά: κλείσε πρώτα την άλλη."); return; }
    if (!S.host.vtx) {
      S.flags.vtxError = 1;
      S.ui.modal = { type: "err", t: "Failed to open a session for the virtual machine " + v.name + ".",
        d: "Not in a hypervisor partition (HVP=0) (VERR_NEM_NOT_AVAILABLE).\nVT-x is disabled in the BIOS for all CPU modes (VERR_VMX_MSR_ALL_VMX_DISABLED).\n\nResult Code: E_FAIL (0x80004005)" };
      return;
    }
    v.state = "on"; S.ui.tab = "vm"; boot(v);
  };
  function winMissing(v) {
    var m = [];
    if (v.ram < 4096) m.push("Μνήμη: τουλάχιστον 4096 MB (έχει " + v.ram + ")");
    if (v.cpus < 2) m.push("Επεξεργαστές: τουλάχιστον 2 (έχει " + v.cpus + ")");
    if (v.disk < 64) m.push("Δίσκος: τουλάχιστον 64 GB (έχει " + v.disk + ")");
    if (!v.efi) m.push("UEFI: «Enable EFI» (System)");
    if (v.tpm !== "2.0") m.push("TPM 2.0 (System → TPM Version)");
    if (!v.secure) m.push("Secure Boot (System)");
    return m;
  }
  function boot(v) {
    if (crawling(v)) S.flags.crawled = 1;
    if (v.phase === "installed" && v.os === "win") { v.screen = "wlogin"; return; }
    if (v.phase === "installed") {
      if (v.isoIn && v.iso && !v.gaIso) { v.screen = "grub"; return; }
      v.screen = v.broken ? "panic" : "login";
      if (v.broken) S.flags.sawPanic = 1;
      if (v.gaStage === 2) { v.ga = true; v.gaStage = 0; }
      return;
    }
    if (!v.isoIn || !v.iso) { v.screen = "nomedia"; S.flags.noMedia = 1; return; }
    if (v.iso === "win") {
      var miss = winMissing(v);
      if (miss.length) { v.screen = "win11no"; S.flags.winNo = miss.length; S.flags.winNoFirst = S.flags.winNoFirst || miss.length; return; }
      v.screen = "wsetup"; v.winst = { step: 1, ed: "Windows 11 Pro", lic: false, kind: "custom", name: "", pass: "", prog: 0, err: "" }; return;
    }
    v.screen = "grub";
  }
  A.poweroff = function () {
    var v = running(); if (!v) return;
    v.state = "off"; v.screen = "boot"; S.ui.tab = "mgr"; S.ui.menu = null;
    if (v.guest) { v.guest.wins = []; v.guest.active = null; v.guest.overview = false; v.guest.sysmenu = false; }
    stopTimer();
  };
  A.reset = function () { var v = running(); if (!v) return; S.ui.menu = null; stopTimer(); if (v.guest) { v.guest.wins = []; v.guest.active = null; } boot(v); };
  A.menu = function (m) { S.ui.menu = S.ui.menu === m ? null : m; };
  A.clip = function (m) { var v = running(); v.clip = m; S.ui.menu = null; if (!v.ga && m !== "Disabled") toast("Το κοινό πρόχειρο θέλει Guest Additions μέσα στη VM: χωρίς αυτά δεν θα δουλέψει."); else toast("Κοινό πρόχειρο: " + m); };
  A.insga = function () {
    var v = running(); S.ui.menu = null;
    if (v.phase !== "installed" || v.screen !== "desk") { toast("Πρώτα εγκατάστησε το Ubuntu και συνδέσου."); return; }
    if (v.ga) { toast("Τα Guest Additions είναι ήδη εγκατεστημένα."); return; }
    v.gaStage = Math.max(v.gaStage, 1); v.isoIn = true; v.gaIso = true;
    toast("Μπήκε ο εικονικός δίσκος " + GA_ISO + ". Άνοιξέ τον από τα Αρχεία (VBox_GAs στην αριστερή στήλη).");
  };
  A.eject = function () { var v = running(); v.isoIn = false; v.gaIso = false; S.ui.menu = null; toast("Ο εικονικός οπτικός δίσκος άδειασε."); };
  A.snapdlg = function () { var v = running() || vm(); S.ui.menu = null; if (!v) return; S.ui.modal = { type: "snap", name: v.snaps.length ? "Snapshot " + (v.snaps.length + 1) : "Καθαρή εγκατάσταση" }; };
  A.snapok = function () {
    var v = running() || vm(), n = (S.ui.modal.name || "").trim();
    if (!n) return;
    v.snaps.push({ name: n, when: stamp(), data: snapData(v) }); S.ui.modal = null;
    toast("📸 Snapshot «" + n + "»: η VM «φωτογραφήθηκε» όπως είναι τώρα.");
  };
  A.restore = function (i) {
    var v = vm(), sn = v.snaps[+i];
    if (v.state === "on") { toast("Κλείσε πρώτα τη VM (Machine → ACPI Shutdown ή Power off) και μετά επανέφερε."); return; }
    S.ui.modal = { type: "confirm", t: "Επαναφορά της VM στο snapshot «" + sn.name + "»; Ό,τι άλλαξε μετά από αυτό θα χαθεί.", act: "restoreok", v: i };
  };
  A.restoreok = function () {
    var v = vm(), sn = v.snaps[+S.ui.modal.v], d = clone(sn.data);
    for (var k in d) v[k] = d[k];
    v.broken = false; S.ui.modal = null; S.flags.restored = sn.name; S.flags.loginAfterRestore = 0;
    toast("↺ Η VM γύρισε στο «" + sn.name + "».");
  };
  A.snapdel = function (i) { vm().snaps.splice(+i, 1); };
  A.bios = function () { S.ui.modal = { type: "bios", v: S.host.vtx }; S.flags.biosSeen = 1; };
  A.biosflip = function () { S.ui.modal.v = !S.ui.modal.v; };
  A.biossave = function () { S.host.vtx = S.ui.modal.v; S.ui.modal = null; toast("Ο υπολογιστής επανεκκινήθηκε. VT-x: " + (S.host.vtx ? "Enabled" : "Disabled") + "."); };

  // ---- μέσα στη VM: εκκίνηση και εγκατάσταση
  A.grub = function (v_) {
    var v = running();
    if (v_ === "hdd") { v.isoIn = false; boot(v); return; }
    if (v.phase === "installed") { toast("Το Ubuntu είναι ήδη εγκατεστημένο. Βγάλε το ISO (Devices → Optical Drives) ή διάλεξε «Boot from next volume»."); return; }
    if (!v.skip) { v.screen = "auto"; v.inst = { prog: 0 }; startTimer(); return; }
    v.screen = "inst"; v.inst = { step: 1, lang: "Ελληνικά", kb: "Greek", net: "wired", mode: "install", type: "interactive", apps: "default", extra: false, disk: "erase", name: "", host: "", user: "", pass: "", pass2: "", tz: "", prog: 0 };
  };
  var STEPS = ["", "Γλώσσα", "Πληκτρολόγιο", "Σύνδεση", "Δοκιμή ή εγκατάσταση", "Τύπος εγκατάστασης", "Εφαρμογές", "Βελτιστοποίηση", "Δίσκος", "Λογαριασμός", "Ζώνη ώρας", "Ανασκόπηση"];
  A.inext = function () {
    var v = running(), i = v.inst;
    i.err = "";
    if (i.step === 4 && i.mode === "try") { toast("«Δοκιμή Ubuntu» = τρέχει από το ISO χωρίς εγκατάσταση. Εμείς θέλουμε εγκατάσταση!"); return; }
    if (i.step === 8 && !v.disk) { i.err = "Δεν βρέθηκε δίσκος! Η VM φτιάχτηκε χωρίς εικονικό σκληρό δίσκο (Settings → Storage)."; return; }
    if (i.step === 8 && v.disk < 20) { i.err = "Ο δίσκος είναι " + v.disk + " GB: το Ubuntu θέλει τουλάχιστον 25 GB."; return; }
    if (i.step === 9) {
      if (!i.name || !i.user || !i.pass) { i.err = "Συμπλήρωσε όνομα, όνομα χρήστη και κωδικό."; return; }
      if (!/^[a-z][-a-z0-9_]*$/.test(i.user)) { i.err = "Όνομα χρήστη: μόνο μικρά λατινικά γράμματα, αριθμοί, - και _ (π.χ. mathitis)."; return; }
      if (i.pass !== i.pass2) { i.err = "Οι κωδικοί δεν ταιριάζουν."; return; }
      if (!i.host) i.host = i.user + "-VirtualBox";
    }
    if (i.step === 10 && !i.tz) { i.err = "Διάλεξε ζώνη ώρας."; return; }
    if (i.step === 11) { v.screen = "installing"; i.prog = 0; startTimer(); return; }
    i.step++;
  };
  A.iback = function () { var i = running().inst; i.err = ""; i.step = Math.max(1, i.step - 1); };
  A.iset = function (val, el) { running().inst[el.getAttribute("data-k")] = val; };
  A.restartnow = function () { var v = running(); v.screen = "remove"; };
  A.removeok = function () { var v = running(); v.isoIn = false; v.screen = "login"; };
  A.pickuser = function (u) { running().loginAs = u; running().loginErr = 0; };
  A.login = function () {
    var v = running(), inp = root.querySelector(".ub-pass"), p = inp ? inp.value : "";
    var us = v.guest ? users(v) : [], u = us.filter(function (x) { return x.user === (v.loginAs || v.acct.user); })[0] || { user: v.acct.user, pass: v.acct.pass };
    if (p !== u.pass) { v.loginErr = 1; toast(greekKb(p) ? "Γράφεις με ελληνικά! Άλλαξε το πληκτρολόγιο σε αγγλικά (Alt + Shift) και ξαναδοκίμασε." : "Λάθος κωδικός. Είναι αυτός που έδωσες στην εγκατάσταση."); return; }
    v.loginErr = 0; v.screen = "desk"; S.flags.loggedIn = 1; S.flags["login_" + v.name] = 1;
    if (v.guest) { if (v.guest.user !== u.user) { v.guest.user = u.user; v.guest.files = { path: ["home", u.user], hist: [], sel: null, hidden: false, clip: null, search: false, q: "" }; v.guest.wins = []; v.guest.active = null; } S.flags["user_" + u.user] = 1; }
    if (v.clonedFrom) S.flags.loginClone = v.name;
    if (S.flags.restored) S.flags.loginAfterRestore = 1;
    if (v.gaStage === 2) { v.ga = true; v.gaStage = 0; }
  };

  // ---- Windows 11 (εγκατάσταση και επιφάνεια)
  A.wsnext = function () {
    var v = running(), w = v.winst; w.err = "";
    if (w.step === 5 && !w.lic) { w.err = "Πρέπει να αποδεχτείς τους όρους άδειας χρήσης."; return; }
    if (w.step === 6 && w.kind === "upgrade") { w.err = "Η αναβάθμιση δεν είναι διαθέσιμη: δεν υπάρχει προηγούμενη έκδοση των Windows στον δίσκο. Διάλεξε «Προσαρμοσμένη»."; return; }
    if (w.step === 7) { v.screen = "winstalling"; w.prog = 0; startTimer(); return; }
    if (w.step === 9) {
      if (!w.name || !w.pass) { w.err = "Γράψε όνομα και κωδικό."; return; }
      v.phase = "installed"; v.os = "win"; v.isoIn = false; v.acct = { name: w.name, user: w.name, pass: w.pass, host: "DESKTOP-PXLOWL" }; v.wg = { start: false, settings: false };
      v.screen = "windesk"; S.flags.winInstalled = 1; S.flags.loggedIn = 1; return;
    }
    w.step++;
  };
  A.wsset = function (val, el) { var w = running().winst, k = el.getAttribute("data-k"); w[k] = el.type === "checkbox" ? el.checked : val; };
  A.wlogin = function () {
    var v = running(), inp = root.querySelector(".ub-pass"), p = inp ? inp.value : "";
    if (p !== v.acct.pass) { v.loginErr = 1; toast(greekKb(p) ? "Γράφεις με ελληνικά! Άλλαξε σε αγγλικά (Alt + Shift)." : "Λάθος κωδικός."); return; }
    v.loginErr = 0; v.screen = "windesk"; v.wg = { start: false, settings: false };
  };
  A.wstart = function () { var v = running(); v.wg.start = !v.wg.start; };
  A.wsettings = function () { var v = running(); v.wg.start = false; v.wg.settings = true; S.flags.winAbout = 1; };
  A.wclosewin = function () { running().wg.settings = false; };

  // ---- μέσα στο Ubuntu
  function G() { var v = running(); return v && v.guest; }
  A.ov = function () { var g = G(); g.overview = !g.overview; g.q = ""; g.sysmenu = false; if (g.overview) S.flags.overview = 1; };
  A.open = function (id) {
    var g = G(), v = running();
    g.overview = false; g.sysmenu = false;
    if (id === "terminal" && !g.sh) { toast("Το Τερματικό το δουλεύουμε στο Εργαστήριο 10. Σήμερα: μόνο γραφικό περιβάλλον!"); return; }
    if (APPS[id] && !g.apps[id]) return;
    if (g.wins.indexOf(id) < 0) g.wins.push(id);
    g.active = id;
    S.flags["open_" + id] = 1;
    if (id === "settings" && g.settings.panel === "about") aboutSeen();
    if (v && id === "files" && g.files.path.join("/") === "") g.files.path = ["home", g.user];
    if (id === "sysmon" && g.sh) S.flags.sysmonSeen = 1;
  };
  // Τερματικό (μόνο στη VM του Εργαστηρίου 10)
  A.trun = function () {
    var g = G(), line = g.tin || ""; g.tin = "";
    if (!g.sh || g.sh.busy) return;
    SH().run(g.sh, line);
    if (g.sh.busy) startTimer();
  };
  A.tstop = function () { var g = G(); if (g.sh) SH().stop(g.sh); };
  A.tchip = function (c) { var g = G(); g.tin = c; A.trun(); };
  A.wclose = function (id) { var g = G(); g.wins = g.wins.filter(function (w) { return w !== id; }); g.active = g.wins[g.wins.length - 1] || null; };
  A.wfocus = function (id) { G().active = id; };
  A.sysmenu = function () { var g = G(); g.sysmenu = !g.sysmenu; g.overview = false; };
  A.gpower = function (m) {
    var v = running(), g = G(); g.sysmenu = false;
    if (m === "off") { A.poweroff(); return; }
    if (m === "restart") { if (g.upd && g.upd.state === "pending") { g.upd.state = "done"; S.flags.updRebooted = 1; } if (g.upd && g.upd.state === "installing") { toast("Περίμενε να τελειώσει η εγκατάσταση των ενημερώσεων!"); return; } g.wins = []; g.active = null; if (v.gaStage === 2) { v.ga = true; v.gaStage = 0; S.flags.gaReboot = 1; } v.screen = "login"; return; }
    if (m === "logout") { g.wins = []; g.active = null; v.screen = "login"; v.loginAs = null; S.flags.loggedOut = 1; }
  };
  A.pin = function (id) { var g = G(), i = g.dock.indexOf(id); if (i < 0) g.dock.push(id); else g.dock.splice(i, 1); };

  // Αρχεία
  function FS() { return G().fs; }
  A.fgo = function (p) {
    var g = G(), f = g.files, path = p ? p.split("/").filter(Boolean) : [];
    if (p === "~") path = ["home", g.user];
    else if (p && p[0] === "~") path = ["home", g.user].concat(p.slice(2).split("/").filter(Boolean));
    if (p === "__trash" || p === "__other" || p === "__ga") path = [p];
    if (g.sh && path.length && path[0].indexOf("__") !== 0 && at(FS(), path) && !SH().can(g.sh, path, 5, g.user)) { toast("Δεν έχετε τα απαραίτητα δικαιώματα για να δείτε τα περιεχόμενα του «" + path[path.length - 1] + "»."); S.flags.denied = ptext(path); return; }
    if (g.sh) S.flags["seen_" + ptext(path)] = g.sh.hist.length + 1;
    if (!g.sh && path[0] === "home" && path[1] && path[1] !== g.user && running()) { toast("Δεν έχετε τα απαραίτητα δικαιώματα για να δείτε τα περιεχόμενα του «" + path[1] + "»."); S.flags.homeDenied = path[1]; return; }
    if (!g.sh && path[0] === "root") { toast("Δεν έχετε τα απαραίτητα δικαιώματα για να δείτε τα περιεχόμενα του «root»."); S.flags.rootDenied = 1; return; }
    f.hist.push(f.path); f.path = path; f.sel = null; f.search = false; f.q = "";
    if (path[0] === "etc") S.flags.visitedEtc = 1;
    if (path.length === 0) S.flags.visitedRoot = 1;
  };
  A.fopen = function (name) {
    var g = G(), f = g.files, p = f.path.concat(name), n = at(FS(), p);
    if (f.path[0] === "__ga") { if (name === "VBoxLinuxAdditions.run") A.garun(); return; }
    if (!n) return;
    if (n.t === "d") { A.fgo(ptext(p)); return; }
    if (g.sh) {
      if (!SH().can(g.sh, p, 4, g.user)) { toast("Δεν έχετε δικαίωμα να ανοίξετε το «" + name + "» (" + SH().info(g.sh, p).perms + ")."); S.flags.openDenied = name; return; }
      if (n.tar) { S.ui.modal = { type: "arch", name: name, path: p }; S.flags.archView = name; return; }
      if (/\.sh$/i.test(name)) { S.ui.modal = { type: "sh2", name: name, path: p }; return; }
    }
    if (/\.txt$|^\./.test(name) && n.x != null && !n.sz) n.sz = 1;
    if (/\.png$/i.test(name)) { g.edit = { path: p, img: true }; A.open("editor"); return; }
    if (/\.exe$/i.test(name)) { toast("Αυτό είναι πρόγραμμα των Windows (.exe): στο Ubuntu δεν τρέχει."); return; }
    if (/\.sh$/i.test(name)) { S.ui.modal = { type: "sh", name: name, path: p }; return; }
    g.edit = { path: p }; A.open("editor");
    if (name[0] === ".") S.flags.readHidden = name;
    S.flags["read_" + name] = 1;
  };
  A.fsel = function (name) { G().files.sel = name; };
  A.fback = function () { var f = G().files; if (f.hist.length) { f.path = f.hist.pop(); f.sel = null; } };
  A.fup = function () { var f = G().files; if (f.path.length && f.path[0].indexOf("__") !== 0) { f.hist.push(f.path); f.path = f.path.slice(0, -1); f.sel = null; } };
  A.fhidden = function () { var f = G().files; f.hidden = !f.hidden; if (f.hidden) S.flags.showHidden = 1; S.ui.menu = null; };
  A.fsearch = function () { var f = G().files; f.search = !f.search; f.q = ""; };
  A.fnew = function () { S.ui.menu = null; if (!canWrite(G(), G().files.path)) { toast("Εδώ γράφει μόνο ο διαχειριστής (root). Φτιάξε φακέλους στο σπίτι σου."); return; } S.ui.modal = { type: "name", t: "Νέος φάκελος", v: "Νέος φάκελος", act: "fnewok" }; };
  A.fnewdoc = function () { S.ui.menu = null; if (!canWrite(G(), G().files.path)) { toast("Εδώ γράφει μόνο ο διαχειριστής (root)."); return; } S.ui.modal = { type: "name", t: "Νέο κενό έγγραφο", v: "Νέο έγγραφο.txt", act: "fnewdocok" }; };
  A.fnewdocok = function () {
    var g = G(), v = running(), n = (S.ui.modal.v || "").trim(), dir = at(FS(), g.files.path);
    if (!n || /\//.test(n)) return;
    if (dir.c[n]) { S.ui.modal.err = "Υπάρχει ήδη αρχείο με αυτό το όνομα."; return; }
    dir.c[n] = F("Εργασία της ημέρας: να μη χαθεί!\n"); S.ui.modal = null; g.files.sel = n;
    S.flags.newDoc = n; if (v.snaps.length) S.flags.docAfterSnap = n;
  };
  A.sh2run = function () {
    var m = S.ui.modal, g = G(); S.ui.modal = null;
    if (!SH().can(g.sh, m.path, 1, g.user)) { S.flags.guiExecDenied = 1; toast("Το «" + m.name + "» δεν μπορεί να εκτελεστεί: δεν έχει δικαίωμα εκτέλεσης (x). Ιδιότητες → Δικαιώματα, ή chmod u+x στο Τερματικό."); return; }
    S.flags.guiExec = m.name; A.open("terminal"); g.tin = ptext(m.path).replace("/home/" + g.user, "~"); A.trun();
  };
  A.sh2show = function () { var m = S.ui.modal, g = G(); S.ui.modal = null; g.edit = { path: m.path }; A.open("editor"); };
  // Ιδιότητες → Δικαιώματα (σαν το Nautilus): 9 κουτάκια rwx, αλλάζει μόνο ο ιδιοκτήτης
  A.fprops = function () {
    var g = G(), f = g.files; if (!f.sel || !g.sh) return;
    var p = f.path.concat(f.sel), inf = SH().info(g.sh, p); if (!inf) return;
    S.ui.modal = { type: "props", name: f.sel, path: p };
    S.flags["props_" + f.sel] = inf.mode.toString(8);
    if (inf.own !== g.user) S.flags.propsNotOwner = f.sel;
  };
  A.pbit = function (val, el) {
    var g = G(), m = S.ui.modal, inf = SH().info(g.sh, m.path), b = +el.getAttribute("data-b");
    if (!inf || inf.own !== g.user) return;
    var mode = val ? inf.mode | b : inf.mode & ~b;
    SH().chmod(g.sh, m.path, mode);
    S.flags.guiChmod = (S.flags.guiChmod || 0) + 1; S.flags.guiChmodAt = g.sh.hist.length;
    S.flags["guiMode_" + m.name] = mode.toString(8); S.flags["props_" + m.name] = mode.toString(8);
  };
  A.shshow = function () { var m = S.ui.modal, g = G(); S.ui.modal = null; g.edit = { path: m.path }; A.open("editor"); S.flags.shRead = 1; };
  A.shrun = function () { var m = S.ui.modal; S.ui.modal = { type: "auth", t: "Το «" + m.name + "» ζητά δικαιώματα διαχειριστή (sudo) για να τρέξει.", act: "shrunok" }; };
  A.shrunok = function () {
    if (!authOk()) return;
    var v = running(), g = G(); S.ui.modal = null;
    v.broken = true; g.wins = []; g.active = null; v.screen = "broken";
    S.flags.broke = 1; S.flags.hadSnap = v.snaps.length > 0;
  };
  A.fnewok = function () {
    var g = G(), n = (S.ui.modal.v || "").trim(), dir = at(FS(), g.files.path);
    if (!n || /\//.test(n)) return;
    if (dir.c[n]) { S.ui.modal.err = "Υπάρχει ήδη αρχείο ή φάκελος με αυτό το όνομα."; return; }
    dir.c[n] = D(); S.ui.modal = null; g.files.sel = n;
  };
  A.fren = function () { var f = G().files; if (!f.sel) return; S.ui.modal = { type: "name", t: "Μετονομασία", v: f.sel, act: "frenok" }; };
  A.frenok = function () {
    var g = G(), f = g.files, n = (S.ui.modal.v || "").trim(), dir = at(FS(), f.path);
    if (!n || n === f.sel) { S.ui.modal = null; return; }
    if (dir.c[n]) { S.ui.modal.err = "Υπάρχει ήδη αρχείο με αυτό το όνομα."; return; }
    dir.c[n] = dir.c[f.sel]; delete dir.c[f.sel]; f.sel = n; S.ui.modal = null;
  };
  A.fcut = function () { var f = G().files; if (f.sel) { if (!canWrite(G(), f.path)) { toast("Δεν έχεις δικαίωμα να μετακινήσεις αρχεία από εδώ."); return; } f.clip = { op: "cut", path: f.path.concat(f.sel) }; toast("✂ Αποκοπή: «" + f.sel + "». Πήγαινε στον προορισμό και πάτα Επικόλληση."); } };
  A.fcopy = function () { var f = G().files; if (f.sel) { f.clip = { op: "copy", path: f.path.concat(f.sel) }; toast("📋 Αντιγραφή: «" + f.sel + "». Πήγαινε στον προορισμό και πάτα Επικόλληση."); } };
  A.fpaste = function () {
    var g = G(), f = g.files, c = f.clip; S.ui.menu = null;
    if (!c) return;
    if (!canWrite(g, f.path)) { toast("Εδώ γράφει μόνο ο διαχειριστής (root)."); return; }
    var name = c.path[c.path.length - 1], src = at(FS(), c.path), dir = at(FS(), f.path);
    if (!src) { f.clip = null; return; }
    if (ptext(f.path).indexOf(ptext(c.path)) === 0) { toast("Δεν γίνεται να βάλεις έναν φάκελο μέσα στον εαυτό του!"); return; }
    var nm = name; while (dir.c[nm]) nm = nm.replace(/(\.[^.]+)?$/, " (αντίγραφο)$1");
    dir.c[nm] = clone(src);
    if (c.op === "cut") { delete at(FS(), c.path.slice(0, -1)).c[name]; f.clip = null; }
    f.sel = nm; S.flags.pasted = (S.flags.pasted || 0) + 1;
  };
  A.ftrash = function () {
    var g = G(), f = g.files; if (!f.sel) return;
    if (!canWrite(g, f.path)) { toast("Δεν έχεις δικαίωμα να σβήσεις αρχεία από εδώ."); return; }
    var dir = at(FS(), f.path);
    g.trash.push({ name: f.sel, from: f.path.slice(), n: dir.c[f.sel] }); delete dir.c[f.sel];
    toast("🗑 «" + f.sel + "» → Κάδος. Στο γραφικό περιβάλλον υπάρχει Κάδος (στο Τερματικό, με το rm, όχι!)."); f.sel = null;
  };
  A.trestore = function (i) { var g = G(), t = g.trash.splice(+i, 1)[0], dir = at(FS(), t.from) || at(FS(), ["home", g.user]); dir.c[t.name] = t.n; S.flags.restoredTrash = 1; };
  A.tempty = function () { var g = G(); if (!g.trash.length) return; S.ui.modal = { type: "confirm", t: "Να διαγραφούν οριστικά όλα τα αντικείμενα του Κάδου;", act: "temptyok" }; };
  A.temptyok = function () { var g = G(); S.flags.emptied = (S.flags.emptied || []).concat(g.trash.map(function (t) { return t.name; })); g.trash = []; S.ui.modal = null; };
  A.garun = function () {
    var v = running();
    S.ui.modal = { type: "auth", t: "Απαιτείται πιστοποίηση για να τρέξει το λογισμικό του δίσκου VBox_GAs.", act: "garunok" };
  };
  A.garunok = function () {
    if (!authOk()) return;
    var v = running(); S.ui.modal = null; v.gaStage = 3; v.gaProg = 0; startTimer();
  };
  function users(v) {
    var g = v.guest;
    if (g && g.sh) {
      var us = SH().users(g.sh);
      return Object.keys(us).filter(function (k) { return us[k].uid >= 1000 && us[k].uid < 60000; }).sort(function (a, b) { return us[a].uid - us[b].uid; })
        .map(function (k) { return { name: k === v.acct.user ? v.acct.name : k, user: k, pass: k === v.acct.user ? v.acct.pass : "\u0000", admin: us[k].groups.indexOf("sudo") >= 0, uid: us[k].uid }; });
    }
    if (!g.users) g.users = [{ name: v.acct.name, user: v.acct.user, pass: v.acct.pass, admin: true }]; return g.users; }
  function curUser(v) { var us = users(v); return us.filter(function (u) { return u.user === v.guest.user; })[0] || us[0]; }
  function homeSize(n) { return !n ? 0 : n.t === "f" ? (n.sz || 0) : Object.keys(n.c).reduce(function (t, k) { return t + homeSize(n.c[k]); }, 0); }
  function diskUsed(v) { var g = v.guest; return (g.diskBase || 10.6) + (homeSize(g.fs.c.home) + g.trash.reduce(function (t, x) { return t + homeSize(x.n); }, 0)) / 1e9; }
  function diskFree(v) { return Math.max(0, v.disk - diskUsed(v)); }
  function gbtxt(x) { return x.toFixed(1).replace(".", ","); }
  function guestNet(v) {
    return v.net === "NAT" ? { ip: "10.0.2.15", gw: "10.0.2.2", inet: true, kind: "NAT" } : v.net === "Bridged Adapter" ? { ip: "192.168.1.57", gw: "192.168.1.1", inet: true, kind: "Bridged" }
      : v.net === "Host-only Adapter" ? { ip: "192.168.56.101", gw: "—", inet: false, kind: "Host-only" } : { ip: "", gw: "—", inet: false, kind: "Internal" };
  }
  var UPDATES = [["Πυρήνας Linux (linux-image-generic)", "6.8.0-45 → 6.8.0-51", 142, true], ["Firefox", "133.0 → 134.0", 68], ["LibreOffice", "24.2.6 → 24.2.7", 96], ["Επιφάνεια εργασίας GNOME (gnome-shell)", "46.0 → 46.2", 4],
    ["Αρχεία (nautilus)", "46.2 → 46.4", 2], ["Βιβλιοθήκη C (libc6)", "2.39-0ubuntu8.3 → 8.4", 3], ["OpenSSL (ασφάλεια)", "3.0.13-0ubuntu3.4 → 3.5", 2], ["Συστήματα αρχείων (e2fsprogs)", "1.47.0-2.4 → 2.5", 1],
    ["Ήχος (pipewire)", "1.0.5 → 1.0.7", 1], ["Εκτυπωτές (cups)", "2.4.7 → 2.4.10", 1], ["Firmware συσκευών (linux-firmware)", "20240318 → 20241210", 88], ["Snap (snapd)", "2.65 → 2.66", 4]];
  function upd(v) { return v.guest.upd || { state: "done" }; }
  function osVer(v) { return upd(v).state === "done" && v.guest.upd ? { os: "Ubuntu 24.04.2 LTS", kern: "6.8.0-51-generic" } : { os: "Ubuntu 24.04.1 LTS", kern: "6.8.0-45-generic" }; }
  function greekKb(s) { return /[Ͱ-Ͽἀ-῿]/.test(s || ""); }
  function authOk() {
    var v = running(), inp = root.querySelector(".ub-auth"), cu = v.guest ? curUser(v) : { pass: v.acct.pass, admin: true, user: v.acct.user };
    if (!cu.admin) { S.ui.modal.err = "Ο χρήστης «" + cu.user + "» δεν είναι διαχειριστής: δεν μπορεί να κάνει αλλαγές για όλο το σύστημα."; S.flags.nonAdminAuth = 1; return false; }
    if (!inp || inp.value !== cu.pass) { S.ui.modal.err = inp && greekKb(inp.value) ? "Γράφεις με ελληνικά! Άλλαξε σε αγγλικά (Alt + Shift)." : "Λάθος κωδικός. Γράψε τον κωδικό του χρήστη σου."; return false; }
    return true;
  }

  // Ρυθμίσεις, App Center, Παρακολούθηση συστήματος, Επεξεργαστής
  A.updinstall = function () { S.ui.modal = { type: "auth", t: "Απαιτείται πιστοποίηση για την εγκατάσταση ενημερώσεων.", act: "updok" }; };
  A.updok = function () { if (!authOk()) return; var v = running(); S.ui.modal = null; v.guest.upd.state = "installing"; v.guest.upd.prog = 0; startTimer(); };
  A.uunlock = function () { S.ui.modal = { type: "auth", t: "Απαιτείται πιστοποίηση για αλλαγές στους χρήστες.", act: "uunlockok" }; };
  A.uunlockok = function () { if (!authOk()) return; G().usersUnlocked = true; S.ui.modal = null; };
  A.uadd = function () { if (G().sh) { toast("Σε αυτή τη VM οι χρήστες φτιάχνονται από το Τερματικό: sudo adduser <όνομα>. Μετά δες τους εδώ!"); return; } S.ui.modal = { type: "uadd", kind: "std", name: "", user: "", pass: "" }; };
  A.uaddok = function () {
    var v = running(), g = G(), m = S.ui.modal, us = users(v);
    m.name = (m.name || "").trim(); m.user = (m.user || "").trim();
    if (!m.name || !m.user || !m.pass) { m.err = "Συμπλήρωσε ονοματεπώνυμο, όνομα χρήστη και κωδικό."; return; }
    if (!/^[a-z][-a-z0-9_]*$/.test(m.user)) { m.err = "Όνομα χρήστη: μόνο μικρά λατινικά, αριθμοί, - και _ (π.χ. maria)."; return; }
    if (us.some(function (u) { return u.user === m.user; })) { m.err = "Υπάρχει ήδη χρήστης με αυτό το όνομα."; return; }
    us.push({ name: m.name, user: m.user, pass: m.pass, admin: m.kind === "admin" });
    var home = D({ ".bashrc": F("# ~/.bashrc\n") }); XDG.forEach(function (k) { home.c[k] = D(); });
    g.fs.c.home.c[m.user] = home;
    S.flags.userAdded = m.user; S.flags.userAddedAdmin = m.kind === "admin"; S.ui.modal = null;
    toast("👤 Ο χρήστης «" + m.user + "» φτιάχτηκε, με δικό του «σπίτι» /home/" + m.user + ".");
  };
  A.spanel = function (p) { G().settings.panel = p; if (p === "about") aboutSeen(); };
  function aboutSeen() { var v = running(); S.flags.aboutSeen = 1; if (v && v.guest && v.guest.upd) { if (v.guest.upd.state === "done") S.flags.aboutAfter = osVer(v).kern; else S.flags.aboutBefore = osVer(v).kern; } }
  A.dark = function (v_) { G().dark = v_ === "1"; if (G().dark) S.flags.dark = 1; };
  A.accent = function (c) { G().accent = c; S.flags.accent = 1; };
  A.wall = function (i) { G().wall = +i; S.flags.wall = 1; };
  A.res = function (r) { var v = running(); if (!v.ga && r !== "800x600" && r !== "1024x768") return; v.res = r; };
  A.install = function (id) { S.ui.modal = { type: "auth", t: "Απαιτείται πιστοποίηση για εγκατάσταση λογισμικού.", act: "installok", v: id }; };
  A.installok = function () { if (!authOk()) { if (S.flags.nonAdminAuth) S.flags.nonAdminInstall = curUser(running()).user; return; } var g = G(); g.appc.busy = S.ui.modal.v; g.appc.prog = 0; S.ui.modal = null; startTimer(); };
  A.uninstall = function (id) { var g = G(); delete g.apps[id]; g.dock = g.dock.filter(function (d) { return d !== id; }); A.wclose(id); S.flags["removed_" + id] = 1; };
  A.ptab = function (t) { G().sysmon.tab = t; };
  A.psel = function (pid) { G().sysmon.sel = +pid; };
  A.pkill = function (how) {
    var g = G();
    if (g.sh) {
      var q = shellProcs(g).filter(function (x) { return x.pid === g.sysmon.sel; })[0]; if (!q) return;
      if (q.u !== g.user || q.ref.crit) { S.flags.rootKillTried = q.n; toast("Το «" + q.n + "» είναι διεργασία του " + q.u + ": μόνο ο διαχειριστής την τερματίζει (στο Τερματικό: sudo kill " + q.pid + ")."); return; }
      if (q.ref.self) { toast("Αυτό είναι το bash του Τερματικού! Δεν το κλείνουμε 😅"); return; }
      if (q.n === "gnome-shell" || q.n === "systemd") { toast("Αυτό κρατά ζωντανή όλη την επιφάνεια εργασίας! Δεν το κλείνουμε 😅"); return; }
      if (q.frozen && how === "term") { S.flags.termTried = q.n; toast("Το «" + q.n + "» δεν απαντά στον «ευγενικό» τερματισμό (SIGTERM): έχει κολλήσει. Βίαιος τερματισμός = kill -9."); return; }
      SH().kill(g.sh, q.ref); g.sysmon.sel = null;
      S.flags.killed = (S.flags.killed || []).concat([q.n]); if (how === "kill") S.flags.killHow = "kill";
      toast("Η διεργασία «" + q.n + "» τερματίστηκε."); return;
    }
    var p = g.procs.filter(function (x) { return x.pid === g.sysmon.sel; })[0]; if (!p) return;
    if (p.u === "root") { toast("Διεργασία του συστήματος (root): μόνο ο διαχειριστής την τερματίζει."); return; }
    if (p.n === "gnome-shell") { toast("Αυτή είναι όλη η επιφάνεια εργασίας! Δεν την κλείνουμε 😅"); return; }
    if (p.frozen && how === "term") { S.flags.termTried = p.n; toast("Το «" + p.n + "» δεν απαντά στον «ευγενικό» τερματισμό: έχει κολλήσει. Δοκίμασε «Βίαιος τερματισμός»."); return; }
    g.procs = g.procs.filter(function (x) { return x !== p; }); g.sysmon.sel = null;
    S.flags.killed = (S.flags.killed || []).concat([p.n]); if (how === "kill") S.flags.killHow = "kill";
    toast("Η διεργασία «" + p.n + "» τερματίστηκε.");
  };

  // ================= χρονόμετρο (εγκαταστάσεις, πρόοδος) =================
  function stopTimer() { clearInterval(timer); timer = null; }
  function startTimer() {
    stopTimer();
    timer = setInterval(function () {
      if (!root || !root.isConnected) { stopTimer(); return; }
      var v = running(), busy = false;
      if (v && (v.screen === "installing" || v.screen === "auto")) {
        busy = true;
        var slow = crawling(v) ? 3 : 1, dur = Math.max(6, Math.min(40, 12 * (4096 / v.ram) * (2 / v.cpus))) * slow;
        v.inst.prog = Math.min(100, v.inst.prog + 100 / (dur * 5));
        if (v.ram < 2048 && v.inst.prog > 45) { v.screen = "oom"; S.flags.oom = 1; }
        else if (v.inst.prog >= 100) {
          if (v.screen === "auto") { v.acct = { name: "vboxuser", user: "vboxuser", pass: "changeme", host: v.name }; v.phase = "installed"; v.guest = guestState("vboxuser"); v.isoIn = false; v.screen = "login"; toast("Η «χωρίς επιτήρηση» εγκατάσταση τελείωσε: χρήστης vboxuser, κωδικός changeme (οι προεπιλογές του VirtualBox)."); }
          else { var i = v.inst; v.acct = { name: i.name, user: i.user, pass: i.pass, host: i.host }; v.phase = "installed"; v.guest = guestState(i.user); v.screen = "done"; }
          S.flags.installed = 1;
        }
      }
      if (v && v.screen === "winstalling") {
        busy = true;
        var wdur = Math.max(6, Math.min(30, 14 * (4096 / v.ram) * (2 / v.cpus)));
        v.winst.prog = Math.min(100, v.winst.prog + 100 / (wdur * 5));
        if (v.winst.prog >= 100) { v.screen = "wsetup"; v.winst.step = 9; }
      }
      var g = v && v.guest;
      if (v && v.gaStage === 3) { busy = true; v.gaProg = (v.gaProg || 0) + 4; if (v.gaProg >= 100) { v.gaStage = 2; toast("Τα Guest Additions εγκαταστάθηκαν. Κάνε επανεκκίνηση της VM (μενού πάνω δεξιά → Επανεκκίνηση) για να ενεργοποιηθούν."); } }
      if (g && g.upd && g.upd.state === "installing") { busy = true; g.upd.prog += 3; if (g.upd.prog >= 100) { g.upd.state = "pending"; S.flags.updInstalled = 1; toast("Οι ενημερώσεις εγκαταστάθηκαν. Για τον νέο πυρήνα χρειάζεται επανεκκίνηση."); } }
      if (g && g.sh && g.sh.busy) busy = true;
      if (g && g.appc.busy) { busy = true; g.appc.prog += 7; if (g.appc.prog >= 100) { g.apps[g.appc.busy] = 1; S.flags["inst_" + g.appc.busy] = 1; toast(APPS[g.appc.busy].ico + " Το " + APPS[g.appc.busy].name + " εγκαταστάθηκε."); g.appc.busy = null; } }
      if (!busy) stopTimer();
      save(); draw();
    }, 200);
  }

  // ================= σχεδίαση =================
  function btn(a, label, cls, v, extra) { return '<button type="button" class="' + (cls || "vb-btn") + '" data-a="' + a + '"' + (v != null ? ' data-v="' + esc(v) + '"' : "") + (extra || "") + ">" + label + "</button>"; }

  function draw() {
    if (!root || !root.isConnected) return;
    relink(S);
    var keep = document.activeElement && root.contains(document.activeElement) && document.activeElement.getAttribute("data-f");
    var caret = keep && document.activeElement.selectionStart;
    root.innerHTML = missionsHTML() + '<div class="vb-screen">' + tabsHTML() + '<div class="vb-area">' + (S.ui.tab === "vm" && running() ? vmWinHTML(running()) : managerHTML()) + "</div>" +
      (S.ui.modal ? modalHTML(S.ui.modal) : "") + (S.ui.toast ? '<div class="vb-toast">' + esc(S.ui.toast) + '<button type="button" data-a="untoast">✕</button></div>' : "") + "</div>";
    if (keep) { var el = root.querySelector('[data-f="' + keep + '"]'); if (el) { el.focus(); try { el.setSelectionRange(caret, caret); } catch (x) { /* */ } } }
    var tl = root.querySelector(".ub-tlog"); if (tl) { tl.scrollTop = tl.scrollHeight; tl.scrollLeft = 0; }
    var f = root.querySelector(".vb-autofocus"); if (f && !keep) f.focus({ preventScroll: true });
  }
  A.untoast = function () { S.ui.toast = ""; };

  // ---- αποστολές
  function missionsHTML() {
    var ans = H.answers(), all = true;
    var lis = E.missions.map(function (m, i) {
      var ok = S.ok[i]; if (!ok) all = false;
      var open = S.flags["hint" + i];
      return '<li class="' + (ok ? "ok" : "") + '"><span class="vb-dot">' + (ok ? "✓" : i + 1) + '</span><span class="vb-mt">' + esc(m.t) +
        (open ? '<small class="vb-mh">💡 ' + esc(m.hint) + "</small>" : "") + "</span>" + (ok || open || !m.hint ? "" : btn("hint", "💡", "vb-hb", i, ' title="Υπόδειξη"')) + "</li>";
    }).join("");
    var asks = (E.asks || []).map(function (q, i) {
      var v = ans[i] || "", ok = v && H.askOk(i, v, S);
      if (!ok) all = false;
      return '<label class="vb-ask"><span>' + esc(q.q) + '</span><input class="vb-in' + (ok ? " ok" : "") + '" data-ask="' + i + '" value="' + esc(v) + '" autocomplete="off" spellcheck="false"><b>' + (ok ? "✓" : "") + "</b></label>";
    }).join("");
    var n = S.ok.filter(Boolean).length;
    return '<div class="vb-mis"><div class="vb-mbox"><h4>🎯 Αποστολές <small>' + n + "/" + E.missions.length + "</small></h4><ol>" + lis + "</ol></div>" +
      (asks ? '<div class="vb-mbox"><h4>🔎 Βρες και γράψε <small>η απάντηση είναι μέσα στην προσομοίωση</small></h4>' + asks + "</div>" : "") +
      '<div class="vb-mtools">' + (H.done || all ? '<span class="vb-done">🏆 Ολοκληρώθηκε!</span>' : "") + btn("wipe", "↺ Από την αρχή", "vb-btn ghost") + "</div></div>";
  }
  A.hint = function (i) { S.flags["hint" + i] = 1; };
  A.wipe = function (v_, el) {
    if (!el.classList.contains("arm")) { el.classList.add("arm"); el.textContent = "Σίγουρα; Όλα από την αρχή"; return "nodraw"; }
    stopTimer(); S = preset(E.preset || "fresh"); H.saveAnswers([]);
  };

  function tabsHTML() {
    var v = running();
    return '<div class="vb-tabs">' + '<button type="button" class="vb-tab' + (S.ui.tab === "mgr" || !v ? " on" : "") + '" data-a="tab" data-v="mgr">🗂 Oracle VirtualBox Manager</button>' +
      (v ? '<button type="button" class="vb-tab' + (S.ui.tab === "vm" ? " on" : "") + '" data-a="tab" data-v="vm">🖥 ' + esc(v.name) + " [Running]</button>" : "") +
      '<span class="vb-host">🖥 Host: ' + esc(S.host.name) + " · " + S.host.ram / 1024 + " GB · " + S.host.cpus + " πυρήνες</span></div>";
  }

  // ---- VirtualBox Manager
  function osIco(v) { return v.iso === "win" ? "🪟" : v.iso === "ubuntu" || v.phase === "installed" ? "🐧" : "💿"; }
  function managerHTML() {
    var list = S.vms.map(function (v, i) {
      return '<button type="button" class="vb-vm' + (i === S.ui.sel && S.ui.pane !== "host" ? " on" : "") + '" data-a="sel" data-v="' + i + '"><span class="vb-vmi">' + osIco(v) + "</span><b>" + esc(v.name) + "</b><small>" +
        (v.state === "on" ? "🟢 Running" : "⚫ Powered Off") + "</small></button>";
    }).join("");
    var v = vm(), pane;
    if (S.ui.pane === "host") pane = hostPane();
    else if (!v) pane = '<div class="vb-welcome"><h3>Welcome to VirtualBox!</h3><p>Δεν υπάρχει ακόμη καμία εικονική μηχανή. Πάτα <b>New</b> για να φτιάξεις την πρώτη σου.</p></div>';
    else if (S.ui.pane === "snaps") pane = snapsPane(v);
    else pane = detailsPane(v);
    return '<div class="vb-mgr"><div class="vb-menubar"><span class="vb-mi">' + btn("menu", "File", "vb-mbtn" + (S.ui.menu === "mfile" ? " on" : ""), "mfile") + (S.ui.menu === "mfile" ? '<span class="vb-dd">' + btn("importdlg", "📥 Import Appliance…", "vb-ddi") + btn("exportdlg", "📦 Export Appliance…", "vb-ddi") + "</span>" : "") + "</span><span>Machine</span><span>Help</span></div>" +
      '<div class="vb-tool">' + btn("newvm", "✨<br>New", "vb-tb") + btn("settings", "⚙️<br>Settings", "vb-tb", null, v ? "" : " disabled") + btn("del", "🗑<br>Remove", "vb-tb", null, v ? "" : " disabled") +
      btn("clonedlg", "🐑<br>Clone", "vb-tb", null, v ? "" : " disabled") + btn("start", "▶️<br>Start", "vb-tb go", null, v ? "" : " disabled") + btn("pane", "📸<br>Snapshots", "vb-tb", "snaps", v ? "" : " disabled") + "</div>" +
      '<div class="vb-body"><div class="vb-list"><button type="button" class="vb-vm tools' + (S.ui.pane === "host" ? " on" : "") + '" data-a="pane" data-v="host"><span class="vb-vmi">🧰</span><b>Tools</b><small>ο υπολογιστής μου (host)</small></button>' + list + "</div>" +
      '<div class="vb-pane">' + pane + "</div></div></div>";
  }
  function hostPane() {
    var h = S.host;
    return '<div class="vb-sec"><h3>🖥 Ο host: το PC του εργαστηρίου</h3><table class="vb-kv">' +
      [["Υπολογιστής", h.model], ["Λειτουργικό", h.os], ["Επεξεργαστής", h.cpu], ["Πυρήνες", h.cpus], ["Μνήμη RAM", h.ram + " MB (" + h.ram / 1024 + " GB)"], ["Δίσκος", h.disk + " GB · ελεύθερα " + h.free + " GB"],
        ["Εικονικοποίηση (VT-x)", h.vtx ? "✅ Enabled" : "⛔ Disabled στο BIOS"]].map(function (r) { return "<tr><th>" + r[0] + "</th><td>" + esc(r[1]) + "</td></tr>"; }).join("") + "</table>" +
      '<p class="vb-note">Κανόνας: μια VM παίρνει <b>το πολύ τη μισή</b> RAM και τους μισούς πυρήνες του host. Αλλιώς «σέρνονται» και οι δύο.</p>' +
      btn("bios", "⚙ Επανεκκίνηση στο BIOS του host", "vb-btn") +
      ((S.host.docs || []).length ? '<h4>📂 Έγγραφα του host (εξαγωγές)</h4><table class="vb-kv">' + S.host.docs.map(function (d) { return "<tr><th>📦 " + esc(d.file) + "</th><td>" + d.size + "</td></tr>"; }).join("") + "</table>" : "") + "</div>";
  }
  function detailsPane(v) {
    function sec(t, rows) { return '<div class="vb-sec"><h4>' + t + '</h4><table class="vb-kv">' + rows.map(function (r) { return "<tr><th>" + r[0] + "</th><td>" + r[1] + "</td></tr>"; }).join("") + "</table></div>"; }
    var load = hostLoad(v);
    return '<div class="vb-pv"><div class="vb-prev ' + (v.state === "on" ? "on" : "") + '">' + (v.state === "on" ? "🖥" : "⏻") + "</div>" +
      sec("General", [["Name:", esc(v.name)], ["Operating System:", v.iso ? ISO[v.iso].ver : v.phase === "installed" ? "Ubuntu (64-bit)" : "Other/Unknown"]]) +
      sec("System", [["Base Memory:", v.ram + " MB" + (load !== "green" ? ' <span class="vb-warn ' + load + '">⚠ πολλή για αυτόν τον host</span>' : "")], ["Processors:", v.cpus], ["Boot Order:", "Floppy, Optical, Hard Disk"]]) +
      sec("Display", [["Video Memory:", v.vram + " MB"], ["Graphics Controller:", "VMSVGA"]]) +
      sec("Storage", [["IDE Secondary Device 0:", "[Optical Drive] " + (v.isoIn && v.iso ? ISO[v.iso].file : v.gaIso && v.isoIn ? GA_ISO : "Empty")], ["SATA Port 0:", v.disk ? esc(v.name) + ".vdi (Normal, " + v.disk + ",00 GB)" : "—"]]) +
      sec("Network", [["Adapter 1:", "Intel PRO/1000 MT Desktop (" + v.net + ")"], ["MAC:", v.mac || "—"]]) +
      (v.clonedFrom ? sec("Clone", [["Από:", esc(v.clonedFrom)], ["Τύπος:", v.ctype === "linked" ? "Linked clone" : "Full clone"]]) : "") +
      sec("Snapshots", [["", v.snaps.length ? v.snaps.map(function (s) { return "📸 " + esc(s.name); }).join("<br>") : "—"]]) + "</div>";
  }
  function snapsPane(v) {
    return '<div class="vb-sec"><h3>📸 Snapshots · ' + esc(v.name) + "</h3>" + '<div class="vb-snaps">' +
      v.snaps.map(function (s, i) { return '<div class="vb-snap"><span>📸 <b>' + esc(s.name) + "</b> <small>" + esc(s.when) + "</small></span>" + btn("restore", "↺ Restore", "vb-btn", i) + btn("snapdel", "🗑", "vb-btn ghost", i) + "</div>"; }).join("") +
      '<div class="vb-snap cur"><span>➡ <b>Current State</b>' + (v.state === "on" ? " <small>(τρέχει)</small>" : "") + "</span></div></div>" +
      btn("snapdlg", "📸 Take", "vb-btn") + ' <span class="vb-note">Snapshot = «φωτογραφία» όλης της VM. <b>Δεν</b> είναι αντίγραφο ασφαλείας: ζει στον ίδιο δίσκο.</span></div>';
  }

  // ---- παράθυρο της VM
  function vmWinHTML(v) {
    var m = S.ui.menu;
    function menu(id, label, items) {
      return '<span class="vb-mi"><button type="button" data-a="menu" data-v="' + id + '"' + (m === id ? ' class="on"' : "") + ">" + label + "</button>" +
        (m === id ? '<span class="vb-dd">' + items + "</span>" : "") + "</span>";
    }
    var clipItems = ["Disabled", "Host To Guest", "Guest To Host", "Bidirectional"].map(function (c) { return btn("clip", (v.clip === c ? "● " : "○ ") + c, "vb-ddi", c); }).join("");
    var bar = '<div class="vb-menubar dark">' +
      menu("machine", "Machine", btn("snapdlg", "📸 Take Snapshot…", "vb-ddi") + btn("reset", "↺ Reset", "vb-ddi") + btn("poweroff", "⏻ Power Off", "vb-ddi")) +
      menu("view", "View", '<span class="vb-ddi off">Full-screen Mode (δεξί Ctrl + F)</span><span class="vb-ddi off">Scaled Mode</span>') +
      menu("input", "Input", '<span class="vb-ddi off">Host key: δεξί Ctrl</span>') +
      menu("devices", "Devices", '<span class="vb-ddh">Optical Drives</span>' + (v.isoIn ? btn("eject", "⏏ Remove disk from virtual drive", "vb-ddi") : '<span class="vb-ddi off">(empty)</span>') +
        '<span class="vb-ddh">Shared Clipboard</span>' + clipItems + btn("insga", "💿 Insert Guest Additions CD image…", "vb-ddi")) +
      menu("help", "Help", '<span class="vb-ddi off">VirtualBox 7.1.4</span>') + "</div>";
    var crawl = crawling(v) ? '<div class="vb-crawl">🐢 Ο host «σέρνεται»: η VM πήρε ' + v.ram + " MB από τα " + S.host.ram + " MB και " + v.cpus + " από τους " + S.host.cpus + " πυρήνες. Τα Windows του εργαστηρίου δεν έχουν σχεδόν τίποτα για τον εαυτό τους.</div>" : "";
    return '<div class="vb-vmw">' + bar + crawl + '<div class="vb-display' + (v.screen === "desk" && !v.ga ? " small" : "") + '">' + screenHTML(v) + "</div>" +
      '<div class="vb-status"><span>💿' + (v.isoIn ? "●" : "") + '</span><span>🖧</span><span title="Κοινό πρόχειρο">📋 ' + (v.clip === "Disabled" ? "" : "↔") + '</span><span>📁</span><span class="vb-hk">Right Ctrl</span></div></div>';
  }

  function screenHTML(v) {
    switch (v.screen) {
      case "nomedia": return '<div class="vt-black">No bootable medium found! Please insert a bootable medium and reboot.<br><br><span class="vb-blink">_</span></div>';
      case "win11no": return '<div class="w-setup"><div class="w-card"><h2>Windows 11 Setup</h2><h3>This PC can\'t run Windows 11</h3><p>This PC doesn\'t meet the minimum system requirements to install this version of Windows.</p>' +
        '<div class="w-help"><b>🔎 Η προσομοίωση σου λέει τι λείπει:</b><ul>' + winMissing(v).map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ul>Κλείσε τη VM (Machine → Power Off), διόρθωσε στο ⚙️ Settings και ξεκίνα πάλι.</div></div></div>";
      case "wsetup": return winSetupHTML(v);
      case "winstalling": return '<div class="w-setup"><div class="w-card"><h2>Εγκατάσταση των Windows</h2><p>' + ["Αντιγραφή αρχείων των Windows", "Προετοιμασία αρχείων για εγκατάσταση", "Εγκατάσταση δυνατοτήτων", "Εγκατάσταση ενημερώσεων", "Ολοκλήρωση"][Math.min(4, Math.floor(v.winst.prog / 20))] + "…</p>" + prog(v.winst.prog) + '<p class="ub-tip">Τα Windows θέλουν περισσότερο χώρο και μνήμη από το Ubuntu: 64 GB δίσκο, 4 GB RAM, TPM 2.0.</p></div></div>';
      case "wlogin": return '<div class="w-lock"><div class="ub-clock">' + two(new Date().getHours()) + ":" + two(new Date().getMinutes()) + '</div><div class="ub-user"><div class="ub-ava w">' + esc(v.acct.name[0].toUpperCase()) + "</div><b>" + esc(v.acct.name) + '</b><input class="ub-pass vb-autofocus" type="password" placeholder="Κωδικός πρόσβασης" data-enter="wlogin">' + btn("wlogin", "→", "w-btn") + (v.loginErr ? '<p class="ub-err">Λάθος κωδικός</p>' : "") + "</div></div>";
      case "windesk": return winDeskHTML(v);
      case "broken": return '<div class="vt-black">💥 bash: /usr/lib/modules: No such file or directory<br>💥 gnome-shell: error while loading shared libraries: cannot open shared object file<br><br>Το σύστημα δεν μπορεί να συνεχίσει. Ό,τι έσβησε το script ήταν <b>αρχεία του λειτουργικού</b>.<br><br>' + btn("reset", "↺ Επανεκκίνηση", "vb-btn") + "</div>";
      case "winiso": return '<div class="vt-black">Press any key to boot from CD or DVD..<br><br>(Αυτό είναι το ISO των Windows 11! Για το Ubuntu: Devices ή Settings → Storage → το ubuntu ISO)</div>';
      case "panic": return '<div class="vt-black">[    2.418273] Kernel panic - not syncing: VFS: Unable to mount root fs on unknown-block(0,0)<br>[    2.418911] CPU: 0 PID: 1 Comm: swapper/0 Not tainted 6.8.0-45-generic<br>[    2.419102] ---[ end Kernel panic - not syncing: VFS: Unable to mount root fs ]---<br><br><span class="vb-blink">_</span>' +
        '<div class="vt-help">💡 Η VM δεν μπορεί πια να ξεκινήσει: λείπουν αρχεία του ίδιου του Linux. ' + (v.snaps.length ? "Σώσ' τη: <b>Machine → Power Off</b> → στον Manager <b>📸 Snapshots → «" + esc(v.snaps[v.snaps.length - 1].name) + "» → Restore</b> → ▶ Start." : "Δεν υπάρχει snapshot για να γυρίσεις πίσω: στην αληθινή ζωή, επανεγκατάσταση. Εδώ: «↺ Από την αρχή».") + "</div></div>";
      case "grub": return '<div class="vt-grub"><div class="vt-gt">GNU GRUB  version 2.12</div><div class="vt-gm">' +
        btn("grub", "*Try or Install Ubuntu", "vt-gi on", "inst") + '<span class="vt-gi">Ubuntu (safe graphics)</span>' + (v.phase === "installed" ? btn("grub", "Boot from next volume", "vt-gi", "hdd") : "") +
        '</div><div class="vt-gh">Πάτα στη γραμμή που θέλεις (στην αληθινή VM: βελάκια και Enter).</div></div>';
      case "auto": return '<div class="ub-inst"><div class="ub-card"><h2>Unattended installation</h2><p>Το VirtualBox εγκαθιστά μόνο του το Ubuntu, χωρίς ερωτήσεις, γιατί δεν τσέκαρες «Skip Unattended Installation».</p>' + prog(v.inst.prog) + "</div></div>";
      case "inst": return installerHTML(v);
      case "installing": return '<div class="ub-inst"><div class="ub-card"><h2>Εγκατάσταση του Ubuntu</h2><p>' +
        (["Αντιγραφή αρχείων…", "Εγκατάσταση του πυρήνα Linux…", "Ρύθμιση του χρήστη «" + esc(v.inst.user) + "»…", "Εγκατάσταση εφαρμογών…", "Ολοκλήρωση…"][Math.min(4, Math.floor(v.inst.prog / 20))]) + "</p>" + prog(v.inst.prog) +
        '<p class="ub-tip">💡 Όσο περιμένεις: η ταχύτητα εξαρτάται από τη RAM και τους πυρήνες που έδωσες στη VM.</p></div></div>';
      case "oom": return '<div class="ub-inst"><div class="ub-card err"><h2>😵 Η εγκατάσταση σταμάτησε</h2><p>Out of memory: Killed process (subiquity). Η VM έχει μόνο <b>' + v.ram + " MB</b> RAM: το Ubuntu 24.04 θέλει τουλάχιστον 2048 (καλύτερα 4096).</p><p>Κλείσε τη VM (Machine → Power Off), αύξησε τη μνήμη στο <b>Settings → System</b> και ξεκίνα πάλι.</p></div></div>";
      case "done": return '<div class="ub-inst"><div class="ub-card"><h2>✅ Η εγκατάσταση ολοκληρώθηκε</h2><p>Το Ubuntu εγκαταστάθηκε στον εικονικό δίσκο. Επανεκκίνησε για να το χρησιμοποιήσεις.</p>' + btn("restartnow", "Επανεκκίνηση τώρα", "ub-btn pri") + "</div></div>";
      case "remove": return '<div class="vt-black">Please remove the installation medium, then press ENTER:<br><br>' + btn("removeok", "⏎ ENTER", "vb-btn") + '<br><br><small>(Το VirtualBox βγάζει μόνο του το ISO από τον εικονικό οπτικό δίσκο.)</small></div>';
      case "login": return loginHTML(v);
      case "desk": return deskHTML(v);
      default: return '<div class="vt-black">VirtualBox<br><br>Starting…</div>';
    }
  }
  function prog(p) { return '<div class="ub-prog"><i style="width:' + Math.round(p) + '%"></i></div><p class="ub-pct">' + Math.round(p) + "%</p>"; }

  function installerHTML(v) {
    var i = v.inst, s = i.step, body = "";
    function radio(k, val, label, sub) { return '<label class="ub-radio' + (i[k] === val ? " on" : "") + '"><input type="radio" name="' + k + '" data-a="iset" data-k="' + k + '" value="' + esc(val) + '"' + (i[k] === val ? " checked" : "") + "><span><b>" + label + "</b>" + (sub ? "<small>" + sub + "</small>" : "") + "</span></label>"; }
    function field(k, label, type, ph) { return '<label class="ub-field"><span>' + label + '</span><input data-f="i_' + k + '" data-k="' + k + '" type="' + (type || "text") + '" value="' + esc(i[k]) + '" placeholder="' + esc(ph || "") + '"></label>'; }
    if (s === 1) body = "<h2>Καλώς ήρθατε στο Ubuntu</h2><p>Επιλέξτε γλώσσα:</p>" + radio("lang", "Ελληνικά", "Ελληνικά") + radio("lang", "English", "English") + radio("lang", "Español", "Español");
    if (s === 2) body = "<h2>Διάταξη πληκτρολογίου</h2>" + radio("kb", "Greek", "Ελληνικά (Greek)", "με Alt + Shift αλλάζεις σε αγγλικά") + radio("kb", "English (US)", "English (US)");
    if (s === 3) body = "<h2>Σύνδεση στο Internet</h2>" + radio("net", "wired", "Ενσύρματη σύνδεση", "Η VM «βλέπει» την κάρτα δικτύου NAT του VirtualBox") + radio("net", "none", "Χωρίς σύνδεση");
    if (s === 4) body = "<h2>Δοκιμή ή εγκατάσταση;</h2>" + radio("mode", "try", "Δοκιμή Ubuntu", "Τρέχει από το ISO, χωρίς αλλαγές") + radio("mode", "install", "Εγκατάσταση Ubuntu");
    if (s === 5) body = "<h2>Τύπος εγκατάστασης</h2>" + radio("type", "interactive", "Διαδραστική εγκατάσταση", "Απαντάς εσύ σε κάθε ερώτηση") + radio("type", "auto", "Αυτοματοποιημένη", "Με αρχείο ρυθμίσεων (για πολλά PC μαζί)");
    if (s === 6) body = "<h2>Εφαρμογές</h2>" + radio("apps", "default", "Προεπιλογή", "Τα βασικά: browser, Αρχεία, βοηθήματα") + radio("apps", "extended", "Εκτεταμένη επιλογή", "Και γραφείο, παιχνίδια, πολυμέσα");
    if (s === 7) body = '<h2>Βελτιστοποίηση</h2><label class="ub-check"><input type="checkbox" data-a="iset" data-k="extra" value="1"' + (i.extra ? " checked" : "") + '> Εγκατάσταση λογισμικού τρίτων (γραφικά, Wi-Fi, πολυμέσα)</label>';
    if (s === 8) body = "<h2>Πώς θέλετε να εγκαταστήσετε το Ubuntu;</h2>" + radio("disk", "erase", "Διαγραφή δίσκου και εγκατάσταση Ubuntu", "⚠ Σβήνει τον δίσκο «VBOX HARDDISK» (" + v.disk + " GB) — δηλαδή μόνο τον ΕΙΚΟΝΙΚΟ δίσκο της VM, όχι τα Windows του host!") +
      radio("disk", "manual", "Χειροκίνητη διαμέριση", "Για προχωρημένους");
    if (s === 9) body = "<h2>Δημιουργία λογαριασμού</h2>" + field("name", "Το όνομά σας", "text", "π.χ. Μαρία Παπαδοπούλου") + field("host", "Όνομα υπολογιστή", "text", "π.χ. maria-VirtualBox") +
      field("user", "Όνομα χρήστη", "text", "μικρά λατινικά, π.χ. maria") + field("pass", "Κωδικός", "password") + field("pass2", "Επιβεβαίωση κωδικού", "password") +
      '<p class="ub-tip">💡 Γράψ\' τον κάπου: θα τον ζητά το Ubuntu για εγκαταστάσεις.</p>';
    if (s === 10) body = "<h2>Επιλέξτε ζώνη ώρας</h2><label class=\"ub-field\"><span>Τοποθεσία</span><select data-a=\"iset\" data-k=\"tz\"><option value=\"\">—</option>" +
      ["Europe/Athens", "Europe/London", "America/New_York", "Asia/Tokyo"].map(function (z) { return "<option" + (i.tz === z ? " selected" : "") + ">" + z + "</option>"; }).join("") + "</select></label>";
    if (s === 11) body = "<h2>Ανασκόπηση</h2><table class=\"ub-rev\"><tr><th>Γλώσσα</th><td>" + esc(i.lang) + "</td></tr><tr><th>Πληκτρολόγιο</th><td>" + esc(i.kb) + "</td></tr><tr><th>Δίσκος</th><td>" +
      (i.disk === "erase" ? "Διαγραφή και εγκατάσταση (VBOX HARDDISK, " + v.disk + " GB)" : "Χειροκίνητα") + "</td></tr><tr><th>Χρήστης</th><td>" + esc(i.user) + "</td></tr><tr><th>Ζώνη ώρας</th><td>" + esc(i.tz) + "</td></tr></table>";
    return '<div class="ub-inst"><div class="ub-card"><div class="ub-steps">Βήμα ' + s + " από 11 · " + STEPS[s] + "</div>" + body + (i.err ? '<p class="ub-err">⚠ ' + esc(i.err) + "</p>" : "") +
      '<div class="ub-nav">' + (s > 1 ? btn("iback", "Πίσω", "ub-btn") : "<span></span>") + btn("inext", s === 11 ? "Εγκατάσταση" : "Επόμενο", "ub-btn pri") + "</div></div></div>";
  }

  function winSetupHTML(v) {
    var w = v.winst, s = w.step, body = "";
    function radio(k, val, label, sub) { return '<label class="ub-radio' + (w[k] === val ? " on" : "") + '"><input type="radio" name="w' + k + '" data-a="wsset" data-k="' + k + '" value="' + esc(val) + '"' + (w[k] === val ? " checked" : "") + "><span><b>" + label + "</b>" + (sub ? "<small>" + sub + "</small>" : "") + "</span></label>"; }
    if (s === 1) body = "<h2>Εγκατάσταση των Windows</h2><table class=\"ub-rev\"><tr><th>Γλώσσα</th><td>Ελληνικά</td></tr><tr><th>Μορφή ώρας και νομίσματος</th><td>Ελληνικά (Ελλάδα)</td></tr><tr><th>Πληκτρολόγιο</th><td>Ελληνικά</td></tr></table>";
    if (s === 2) body = "<h2>Windows 11</h2><p>Έτοιμοι για εγκατάσταση.</p>";
    if (s === 3) body = '<h2>Ενεργοποίηση των Windows</h2><label class="ub-field"><span>Κλειδί προϊόντος</span><input placeholder="XXXXX-XXXXX-XXXXX-XXXXX-XXXXX" disabled></label><p class="ub-tip">Για δοκιμαστική VM: «Δεν έχω κλειδί προϊόντος» (Επόμενο). Τα Windows θα ζητούν ενεργοποίηση αργότερα.</p>';
    if (s === 4) body = "<h2>Επιλέξτε έκδοση</h2>" + radio("ed", "Windows 11 Home", "Windows 11 Home") + radio("ed", "Windows 11 Pro", "Windows 11 Pro", "Για επαγγελματίες και εταιρείες") + radio("ed", "Windows 11 Education", "Windows 11 Education");
    if (s === 5) body = '<h2>Όροι άδειας χρήσης</h2><div class="w-lic">ΟΡΟΙ ΑΔΕΙΑΣ ΧΡΗΣΗΣ ΛΟΓΙΣΜΙΚΟΥ ΤΗΣ MICROSOFT · WINDOWS 11 … Το λογισμικό παραχωρείται με άδεια χρήσης, δεν πωλείται … (Αυτή είναι η διαφορά από το ΕΛ/ΛΑΚ του Εργαστηρίου 1!)</div><label class="ub-check"><input type="checkbox" data-a="wsset" data-k="lic" value="1"' + (w.lic ? " checked" : "") + "> Αποδέχομαι τους όρους άδειας χρήσης</label>";
    if (s === 6) body = "<h2>Τύπος εγκατάστασης</h2>" + radio("kind", "upgrade", "Αναβάθμιση", "Κρατά αρχεία και εφαρμογές από προηγούμενη έκδοση") + radio("kind", "custom", "Προσαρμοσμένη: μόνο εγκατάσταση των Windows", "Για νέο, άδειο δίσκο");
    if (s === 7) body = '<h2>Πού θέλετε να εγκαταστήσετε τα Windows;</h2><table class="ub-proc"><tr><th>Όνομα</th><th>Συνολικό μέγεθος</th><th>Ελεύθερος χώρος</th></tr><tr class="sel"><td>Μονάδα δίσκου 0 Μη εκχωρημένος χώρος</td><td>' + v.disk + ",0 GB</td><td>" + v.disk + ",0 GB</td></tr></table>";
    if (s === 9) body = '<h2>Ποιος θα χρησιμοποιεί αυτή τη συσκευή;</h2><label class="ub-field"><span>Όνομα</span><input data-f="w_name" data-k="name" value="' + esc(w.name) + '" placeholder="π.χ. mathitis"></label><label class="ub-field"><span>Κωδικός πρόσβασης</span><input data-f="w_pass" data-k="pass" type="password" value="' + esc(w.pass) + '"></label><p class="ub-tip">Τοπικός λογαριασμός, μόνο για τη δοκιμαστική VM.</p>';
    return '<div class="w-setup"><div class="w-card"><div class="ub-steps">Windows Setup · βήμα ' + Math.min(s, 8) + " από 8</div>" + body + (w.err ? '<p class="ub-err">⚠ ' + esc(w.err) + "</p>" : "") +
      '<div class="ub-nav"><span></span>' + btn("wsnext", s === 2 ? "Εγκατάσταση τώρα" : s === 3 ? "Δεν έχω κλειδί προϊόντος" : s === 9 ? "Τέλος" : "Επόμενο", "w-btn") + "</div></div></div>";
  }
  function winDeskHTML(v) {
    var g = v.wg || {};
    var start = g.start ? '<div class="w-start"><b>Καρφιτσωμένα</b><div class="w-pins">' + btn("wsettings", "⚙️<br>Ρυθμίσεις", "w-pin") + '<span class="w-pin">📁<br>Εξερεύνηση</span><span class="w-pin">🌐<br>Edge</span><span class="w-pin">🛍️<br>Store</span></div>' +
      '<div class="w-sb"><span>👤 ' + esc(v.acct.name) + "</span>" + btn("poweroff", "⏻", "w-btn") + "</div></div>" : "";
    var set = g.settings ? '<div class="w-win"><div class="w-wt"><b>⚙️ Ρυθμίσεις</b>' + btn("wclosewin", "✕", "ub-x") + '</div><div class="w-wb"><h3>Σύστημα › Πληροφορίες</h3><h4>Προδιαγραφές συσκευής</h4><table class="vb-kv">' +
      [["Όνομα συσκευής", "DESKTOP-PXLOWL"], ["Επεξεργαστής", "Intel(R) Core(TM) i5-4570 CPU @ 3.20GHz (" + v.cpus + " επεξεργαστές)"], ["Εγκατεστημένη RAM", (v.ram / 1024).toFixed(2).replace(".", ",") + " GB"],
        ["Τύπος συστήματος", "Λειτουργικό σύστημα 64 bit"], ["Κατασκευαστής · Μοντέλο", "innotek GmbH · VirtualBox"]].map(function (r) { return "<tr><th>" + r[0] + "</th><td>" + esc(r[1]) + "</td></tr>"; }).join("") +
      '</table><h4>Προδιαγραφές των Windows</h4><table class="vb-kv"><tr><th>Έκδοση</th><td>' + esc((v.winst && v.winst.ed) || "Windows 11 Pro") + "</td></tr><tr><th>Έκδοση ενημέρωσης</th><td>24H2</td></tr><tr><th>Αποθήκευση</th><td>" + v.disk + " GB</td></tr></table></div></div>" : "";
    return '<div class="w-desk">' + set + start + '<div class="w-bar">' + btn("wstart", "⊞", "w-tb") + '<span class="w-tb">🔍</span><span class="w-tb">📁</span><span class="w-tb">🌐</span>' + btn("wsettings", "⚙️", "w-tb") + "</div></div>";
  }
  function loginHTML(v) {
    var us = v.guest ? users(v) : [];
    if (us.length > 1 && !v.loginAs) return '<div class="ub-login"><div class="ub-clock">' + two(new Date().getHours()) + ":" + two(new Date().getMinutes()) + '</div><div class="ub-ulist">' +
      us.map(function (u) { return '<button type="button" data-a="pickuser" data-v="' + esc(u.user) + '"><span class="ub-ava sm">' + esc(u.name[0].toUpperCase()) + "</span>" + esc(u.name) + "</button>"; }).join("") + "</div></div>";
    if (us.length > 1) { var lu = us.filter(function (x) { return x.user === v.loginAs; })[0]; if (lu) return '<div class="ub-login"><div class="ub-clock">' + two(new Date().getHours()) + ":" + two(new Date().getMinutes()) + '</div><div class="ub-user"><div class="ub-ava">' + esc(lu.name[0].toUpperCase()) + "</div><b>" + esc(lu.name) + "</b>" +
      '<input class="ub-pass vb-autofocus" type="password" placeholder="Κωδικός" data-enter="login">' + btn("login", "Σύνδεση →", "ub-btn pri") + btn("pickuser", "← Άλλος χρήστης", "ub-btn ghost", "") + (v.loginErr ? '<p class="ub-err">Λάθος κωδικός</p>' : "") + "</div></div>"; }
    return '<div class="ub-login"><div class="ub-clock">' + two(new Date().getHours()) + ":" + two(new Date().getMinutes()) + '</div><div class="ub-user"><div class="ub-ava">' + esc((v.acct.name || "?")[0].toUpperCase()) + "</div><b>" + esc(v.acct.name) + "</b>" +
      '<input class="ub-pass vb-autofocus" type="password" placeholder="Κωδικός" data-enter="login">' + btn("login", "Σύνδεση →", "ub-btn pri") + (v.loginErr ? '<p class="ub-err">Λάθος κωδικός</p>' : "") + "</div></div>";
  }

  // ---- η επιφάνεια εργασίας GNOME
  var WALLS = ["linear-gradient(135deg,#2c001e 0%,#77216f 45%,#e95420 100%)", "linear-gradient(135deg,#0f2027,#203a43,#2c5364)", "radial-gradient(circle at 70% 30%,#ffb86b,#e95420 40%,#5e2750 90%)"];
  function appInfo(id) { var b = BASE_APPS.filter(function (x) { return x[0] === id; })[0]; return b ? { name: b[1], ico: b[2] } : APPS[id] ? { name: APPS[id].name, ico: APPS[id].ico } : { name: id, ico: "▫" }; }
  function deskHTML(v) {
    var g = v.guest, now = new Date();
    var dock = g.dock.map(function (id) { var a = appInfo(id); return '<button type="button" class="ub-di' + (g.wins.indexOf(id) >= 0 ? " run" : "") + '" data-a="open" data-v="' + id + '" title="' + esc(a.name) + '">' + a.ico + "</button>"; }).join("") +
      (v.gaIso && v.isoIn ? '<button type="button" class="ub-di" data-a="opencd" title="VBox_GAs_7.1.4">💿</button>' : "") +
      '<button type="button" class="ub-di grid" data-a="ov" title="Εμφάνιση εφαρμογών">⋮⋮⋮</button>';
    var top = '<div class="ub-top"><button type="button" class="ub-act" data-a="ov">Δραστηριότητες</button><span class="ub-time">' + ["Κυρ", "Δευ", "Τρί", "Τετ", "Πέμ", "Παρ", "Σάβ"][now.getDay()] + " " + two(now.getHours()) + ":" + two(now.getMinutes()) +
      '</span><button type="button" class="ub-tray" data-a="sysmenu">🖧 🔊 ⏻ ▾</button></div>';
    var sys = g.sysmenu ? '<div class="ub-sysm"><b>' + esc(curUser(v).name) + "</b>" + btn("open", "⚙️ Ρυθμίσεις", "ub-mi", "settings") + btn("gpower", "↪ Αποσύνδεση", "ub-mi", "logout") + btn("gpower", "↺ Επανεκκίνηση", "ub-mi", "restart") + btn("gpower", "⏻ Τερματισμός", "ub-mi", "off") + "</div>" : "";
    var deskDir = at(g.fs, ["home", g.user, xn(g, "Επιφάνεια εργασίας")]);
    var wins = g.active ? winsHTML(v) : deskDir ? '<div class="ub-dicons">' + Object.keys(deskDir.c).filter(function (k) { return k[0] !== "."; }).sort().map(function (k) {
      var n = deskDir.c[k], ico = n.t === "d" ? "📁" : /\.sh$/i.test(k) ? "📜" : /\.png$/i.test(k) ? "🖼" : n.tar ? "🗜" : "📄";
      return '<button type="button" class="ub-dic" data-a="dsel" data-v="' + esc(k) + '" data-dbl="dopen" title="Διπλό κλικ για άνοιγμα"><i>' + ico + "</i>" + esc(k) + "</button>";
    }).join("") + "</div>" : "";
    var lowsp = diskFree(v) < 2 ? '<div class="ub-notif">⚠ <b>Λίγος ελεύθερος χώρος στον δίσκο</b> · μένουν ' + gbtxt(diskFree(v)) + " GB " + btn("open", "Εξέταση", "ub-btn", "baobab") + "</div>" : "";
    if (lowsp) S.flags.lowSpaceSeen = 1;
    var updn = g.upd && g.upd.state === "avail" ? '<div class="ub-notif">🔄 <b>Υπάρχουν διαθέσιμες ενημερώσεις λογισμικού</b> · ' + UPDATES.length + " πακέτα " + btn("open", "Εμφάνιση", "ub-btn", "updater") + "</div>"
      : g.upd && g.upd.state === "pending" ? '<div class="ub-notif">↺ <b>Απαιτείται επανεκκίνηση</b> για να ολοκληρωθούν οι ενημερώσεις ' + btn("gpower", "Επανεκκίνηση", "ub-btn", "restart") + "</div>" : "";
    wins = lowsp + updn + wins;
    var ov = g.overview ? overviewHTML(g) : "";
    return '<div class="ub-desk' + (g.dark ? " dark" : "") + '" style="--acc:' + g.accent + ";background:" + WALLS[g.wall] + '">' + top + '<div class="ub-main"><div class="ub-dock">' + dock + "</div>" +
      '<div class="ub-work">' + wins + ov + "</div></div>" + sys + "</div>";
  }
  A.dsel = function () { /* ένα κλικ: απλή επιλογή · το διπλό κλικ ανοίγει (dopen) */ };
  A.dopen = function (name) {
    var g = G(), dp = ["home", g.user, xn(g, "Επιφάνεια εργασίας")], n = at(g.fs, dp.concat(name));
    if (!n) return;
    g.files.hist.push(g.files.path); g.files.path = dp; g.files.sel = name;
    if (n.t === "d") { A.open("files"); A.fgo(ptext(dp.concat(name))); return; }
    A.fopen(name);
  };
  A.opencd = function () { var g = G(); A.open("files"); g.files.hist.push(g.files.path); g.files.path = ["__ga"]; };
  function overviewHTML(g) {
    var q = norm(g.q), all = BASE_APPS.map(function (b) { return b[0]; }).concat(Object.keys(g.apps));
    var hits = all.filter(function (id) { var a = appInfo(id); return !q || norm(a.name).indexOf(q) >= 0 || norm(id).indexOf(q) >= 0 || (q === "term" && id === "terminal"); });
    return '<div class="ub-ov"><input class="ub-search vb-autofocus" data-f="ovq" placeholder="Πληκτρολογήστε για αναζήτηση…" value="' + esc(g.q) + '" data-enter="ovgo">' +
      '<div class="ub-grid">' + hits.map(function (id) { var a = appInfo(id); return '<span class="ub-gi"><button type="button" data-a="open" data-v="' + id + '"><i>' + a.ico + "</i>" + esc(a.name) + "</button>" +
        '<button type="button" class="ub-pin' + (g.dock.indexOf(id) >= 0 ? " on" : "") + '" data-a="pin" data-v="' + id + '" title="Καρφίτσωμα στο Dock">📌</button></span>'; }).join("") + "</div>" +
      '<p class="ub-ovh">Το πλήκτρο <b>Super</b> (⊞) ανοίγει αυτή την οθόνη. Γράψε τα πρώτα γράμματα και Enter. 📌 = στο Dock.</p></div>';
  }
  A.ovgo = function () { var g = G(), q = norm(g.q), all = BASE_APPS.map(function (b) { return b[0]; }).concat(Object.keys(g.apps)); var hit = all.filter(function (id) { return norm(appInfo(id).name).indexOf(q) >= 0 || norm(id).indexOf(q) >= 0; })[0]; if (hit) { S.flags.searchOpen = hit; A.open(hit); } };

  // με ανοιχτό Τερματικό: το άλλο παράθυρο αριστερά, το Τερματικό δεξιά, για να φαίνεται αμέσως τι αλλάζει κάθε εντολή
  function winsHTML(v) {
    var g = v.guest, other = g.active !== "terminal" ? g.active : g.wins.filter(function (w) { return w !== "terminal"; }).slice(-1)[0];
    if (!g.sh || g.wins.indexOf("terminal") < 0 || !other) return appWinHTML(v, g.active);
    return tabsBar(g, [other, "terminal"]) + '<div class="ub-split">' + appWinHTML(v, other, true) + appWinHTML(v, "terminal", true) + "</div>";
  }
  function tabsBar(g, on) {
    return g.wins.length > 1 ? '<div class="ub-wtabs">' + g.wins.map(function (w) { var x = appInfo(w); return '<button type="button" class="' + (on.indexOf(w) >= 0 ? "on" : "") + '" data-a="wfocus" data-v="' + w + '">' + x.ico + " " + esc(x.name) + "</button>"; }).join("") + "</div>" : "";
  }
  function appWinHTML(v, id, split) {
    var g = v.guest, a = appInfo(id), body = "";
    if (id === "terminal" && g.sh) body = termHTML(g);
    else if (id === "files") body = filesHTML(g);
    else if (id === "settings") body = settingsHTML(v);
    else if (id === "appcenter") body = appcHTML(g);
    else if (id === "sysmon") body = sysmonHTML(v);
    else if (id === "baobab") body = baobabHTML(v);
    else if (id === "updater") body = updaterHTML(v);
    else if (id === "editor") body = editorHTML(g);
    else if (id === "firefox" && !guestNet(v).inet) { S.flags.ffNoNet = 1; body = '<div class="ub-ff"><div class="ub-url">intranet.pixelowl.gr</div><div class="ub-page"><h2>🔌 Χμμ. Δεν μπορούμε να βρούμε αυτόν τον ιστότοπο.</h2><p>Ο Firefox δεν μπορεί να συνδεθεί με τον διακομιστή στο intranet.pixelowl.gr.</p><p>Αν η διεύθυνση είναι σωστή: ελέγξτε τη σύνδεση δικτύου.</p>' + btn("open", "↻ Δοκιμή ξανά", "ub-btn", "firefox") + "</div></div>"; }
    else if (id === "firefox") { var nt2 = guestNet(v); S.flags.ffOk = nt2.kind; body = '<div class="ub-ff"><div class="ub-url">🔒 intranet.pixelowl.gr</div><div class="ub-page"><h2>🦉 Pixel Owl · Intranet</h2><p>Συνδέθηκες από τη διεύθυνση <b>' + nt2.ip + "</b> (" + nt2.kind + ').</p><p>Νέα της εβδομάδας: το Kastro 2 κρασάρει στο επίπεδο 3. Ο Άρης ψάχνει τις εικόνες του…</p></div></div>'; }
    else body = '<div class="ub-appsplash"><div>' + a.ico + "</div><h2>" + esc(a.name) + "</h2><p>" + esc(APPS[id] ? APPS[id].d : "") + "</p><small>Η εφαρμογή «άνοιξε». Στην αληθινή VM εδώ θα δούλευες!</small></div>";
    var tabs = split ? "" : tabsBar(g, [id]);
    return tabs + '<div class="ub-win' + (id === "terminal" ? " ub-twin" : "") + '"><div class="ub-wt"><b>' + a.ico + " " + esc(a.name) + "</b>" + btn("wclose", "✕", "ub-x", id) + '</div><div class="ub-wb">' + body + "</div></div>";
  }

  // Αρχεία (Nautilus)
  function filesHTML(g) {
    var f = g.files, p = f.path, side = [["~", "🏠 Αρχική"], ["~/Επιφάνεια εργασίας", "🖥 Επιφάνεια εργασίας"], ["~/Έγγραφα", "📄 Έγγραφα"], ["~/Λήψεις", "⬇ Λήψεις"], ["~/Εικόνες", "🖼 Εικόνες"], ["~/Μουσική", "🎵 Μουσική"], ["~/Βίντεο", "🎬 Βίντεο"], ["__trash", "🗑 Κάδος"], ["__other", "➕ Άλλες τοποθεσίες"]];
    if (g.sh) side = side.map(function (s) { var k = s[0].slice(2); return EN[k] ? ["~/" + EN[k], s[1].split(" ")[0] + " " + EN[k]] : s; })
      .filter(function (s) { return s[0].indexOf("~/") !== 0 || at(g.fs, ["home", g.user, s[0].slice(2)]); });
    var v = running();
    if (v.gaIso && v.isoIn) side.push(["__ga", "💿 VBox_GAs_7.1.4"]);
    var cur = p[0] === "__trash" ? "__trash" : p[0] === "__other" ? "__other" : p[0] === "__ga" ? "__ga" : ptext(p).replace("/home/" + g.user, "~");
    var sideHTML = side.map(function (s) { return '<button type="button" class="' + (cur === s[0] ? "on" : "") + '" data-a="fgo" data-v="' + esc(s[0]) + '">' + s[1] + "</button>"; }).join("");
    var main, crumbs;
    if (p[0] === "__trash") {
      crumbs = "🗑 Κάδος";
      main = g.trash.length ? '<div class="ub-trash">' + g.trash.map(function (t, i) { return '<div class="ub-tr"><span>' + (t.n.t === "d" ? "📁" : "📄") + " " + esc(t.name) + " <small>από " + esc(ptext(t.from).replace("/home/" + g.user, "~")) + "</small></span>" + btn("trestore", "Επαναφορά", "ub-btn", i) + "</div>"; }).join("") + "</div>" + btn("tempty", "Άδειασμα κάδου", "ub-btn danger")
        : '<p class="ub-empty">Ο κάδος είναι άδειος</p>';
    } else if (p[0] === "__other") {
      crumbs = "Άλλες τοποθεσίες";
      main = '<div class="ub-icons">' + '<button type="button" class="ub-ic" data-a="fgo" data-v="/"><i>💽</i>Υπολογιστής<small>/ (η ρίζα)</small></button></div><p class="ub-empty">Ο «Υπολογιστής» είναι η ρίζα <b>/</b> του δέντρου: από εκεί ξεκινούν όλα.</p>';
    } else if (p[0] === "__ga") {
      crumbs = "💿 VBox_GAs_7.1.4";
      main = '<div class="ub-banner">💿 Το μέσο «VBox_GAs_7.1.4» περιέχει λογισμικό που θέλει να ξεκινήσει αυτόματα. ' + btn("garun", "Εκτέλεση λογισμικού", "ub-btn pri") + "</div>" +
        '<div class="ub-icons">' + ["autorun.sh", "VBoxLinuxAdditions.run", "VBoxWindowsAdditions.exe", "cert", "OS2"].map(function (n) { return '<button type="button" class="ub-ic" data-a="fopen" data-v="' + n + '"><i>' + (/\./.test(n) ? "⚙️" : "📁") + "</i>" + n + "</button>"; }).join("") + "</div>" +
        (v.gaStage === 3 ? '<div class="ub-banner">Εγκατάσταση VirtualBox Guest Additions… ' + prog(v.gaProg || 0) + "</div>" : v.gaStage === 2 ? '<div class="ub-banner ok">✅ Τα Guest Additions εγκαταστάθηκαν. Κάνε <b>επανεκκίνηση</b> (μενού πάνω δεξιά).</div>' : "");
    } else {
      var dir = at(g.fs, p);
      if (!dir) { f.path = ["home", g.user]; dir = at(g.fs, f.path); p = f.path; }
      crumbs = '<span class="ub-crumbs">' + (p.length ? ["/"].concat(p).map(function (seg, i) { var to = "/" + p.slice(0, i).join("/"); return '<button type="button" data-a="fgo" data-v="' + esc(i ? to : "/") + '">' + esc(i === 0 ? "💽" : seg) + "</button>"; }).join("<i>/</i>") : '<button type="button">💽 /</button>') + "</span>";
      var names = Object.keys(dir.c).filter(function (k) { return f.hidden || k[0] !== "."; }).sort(function (a, b) { var A_ = dir.c[a].t === "d", B = dir.c[b].t === "d"; return A_ !== B ? (A_ ? -1 : 1) : a.localeCompare(b, "el"); });
      var hits = null;
      if (f.search && f.q) {
        hits = []; var q = norm(f.q);
        (function walk(n, pp) { Object.keys(n.c).forEach(function (k) { if (k[0] === "." && !f.hidden) return; var c = n.c[k], np = pp.concat(k); if (norm(k).indexOf(q) >= 0) hits.push(np); if (c.t === "d" && np[0] !== "root" && !(np[0] === "home" && np[1] && np[1] !== g.user)) walk(c, np); }); })(dir, p);
        S.flags.searched = (S.flags.searched || 0) + 1;
      }
      main = hits ? '<p class="ub-empty">Αποτελέσματα για «' + esc(f.q) + "» μέσα στο " + esc(ptext(p).replace("/home/" + g.user, "~")) + ": " + hits.length + "</p>" +
        '<div class="ub-list">' + hits.map(function (hp) { var n = at(g.fs, hp); return '<button type="button" data-a="fjump" data-v="' + esc(ptext(hp)) + '">' + (n.t === "d" ? "📁" : "📄") + " <b>" + esc(hp[hp.length - 1]) + "</b> <small>" + esc(ptext(hp.slice(0, -1)).replace("/home/" + g.user, "~")) + "</small></button>"; }).join("") + "</div>"
        : names.length ? '<div class="ub-icons">' + names.map(function (k) {
          var n = dir.c[k], ico = n.t === "d" ? (XDG.indexOf(k) >= 0 || (g.sh && /^(Desktop|Documents|Downloads|Music|Pictures|Videos)$/.test(k)) ? "📂" : "📁") : /\.png$/i.test(k) ? "🖼" : /\.exe$/i.test(k) ? "⚙️" : /\.sh$/i.test(k) ? "📜" : n.tar ? "🗜" : /\.txt$/i.test(k) ? "📄" : "📃";
          var lk = locked(g, p.concat(k), n);
          return '<button type="button" class="ub-ic' + (f.sel === k ? " sel" : "") + (k[0] === "." ? " hid" : "") + '" data-a="fsel" data-v="' + esc(k) + '" data-dbl="fopen"' + (lk ? ' title="Δεν έχεις δικαίωμα πρόσβασης"' : "") + "><i>" + ico + (lk ? '<em class="ub-lock">🔒</em>' : "") + "</i>" + esc(k) + "</button>";
        }).join("") + "</div>" : '<p class="ub-empty">Ο φάκελος είναι άδειος</p>';
    }
    var normal = p[0] && p[0].indexOf("__") === 0 ? false : true;
    var tool = '<div class="ub-ftool">' + btn("fback", "←", "ub-tbn") + btn("fup", "↑", "ub-tbn") + '<div class="ub-path">' + crumbs + "</div>" +
      (normal ? btn("fsearch", "🔍", "ub-tbn" + (f.search ? " on" : "")) + '<span class="vb-mi">' + btn("menu", "⋮", "ub-tbn", "fmenu") + (S.ui.menu === "fmenu" ? '<span class="vb-dd right">' + btn("fnew", "📁 Νέος φάκελος…", "vb-ddi") + btn("fnewdoc", "📄 Νέο κενό έγγραφο…", "vb-ddi") +
        btn("fpaste", "📋 Επικόλληση" + (f.clip ? " «" + esc(f.clip.path[f.clip.path.length - 1]) + "»" : ""), "vb-ddi") + btn("fhidden", (f.hidden ? "☑" : "☐") + " Εμφάνιση κρυφών αρχείων (Ctrl+H)", "vb-ddi") + "</span>" : "") + "</span>" : "") + "</div>";
    var search = normal && f.search ? '<div class="ub-fs"><input class="vb-autofocus" data-f="fq" placeholder="Αναζήτηση σε αυτόν τον φάκελο και τους υποφακέλους…" value="' + esc(f.q) + '"></div>' : "";
    var selbar = normal && f.sel ? '<div class="ub-selbar"><b>«' + esc(f.sel) + "»</b>" + btn("fopen", "Άνοιγμα", "ub-btn", f.sel) + btn("fcut", "✂ Αποκοπή", "ub-btn") + btn("fcopy", "📋 Αντιγραφή", "ub-btn") + btn("fren", "✏ Μετονομασία", "ub-btn") + (g.sh ? btn("fprops", "ⓘ Ιδιότητες", "ub-btn") : "") + btn("ftrash", "🗑 Στον κάδο", "ub-btn danger") + "</div>"
      : normal && f.clip ? '<div class="ub-selbar">Στο πρόχειρο: <b>' + esc(f.clip.path[f.clip.path.length - 1]) + "</b> (" + (f.clip.op === "cut" ? "αποκοπή" : "αντιγραφή") + ")" + btn("fpaste", "📋 Επικόλληση εδώ", "ub-btn pri") + "</div>" : "";
    return '<div class="ub-files"><div class="ub-side">' + sideHTML + "</div><div class=\"ub-fmain\">" + tool + search + selbar + '<div class="ub-fcont">' + main + "</div></div></div>";
  }
  A.fjump = function (p) { var g = G(), arr = p.split("/").filter(Boolean); A.fgo("/" + arr.slice(0, -1).join("/")); g.files.sel = arr[arr.length - 1]; S.flags.foundBySearch = arr[arr.length - 1]; };

  function baobabHTML(v) {
    var g = v.guest, used = diskUsed(v), free = diskFree(v), home = at(g.fs, ["home", g.user]), path = g.baobab || [];
    var dir = at(home, path) || home, ks = Object.keys(dir.c).map(function (k) { return [k, homeSize(dir.c[k]), dir.c[k].t]; }).sort(function (a, b) { return b[1] - a[1]; });
    var max = Math.max(1, ks.length ? ks[0][1] : 1), trash = g.trash.reduce(function (t, x) { return t + homeSize(x.n); }, 0);
    S.flags.baobab = 1;
    return '<div class="ub-sm"><h3>📀 Ανάλυση χρήσης δίσκου</h3><div class="ub-bar"><span>/</span><i><b style="width:' + Math.round(used / v.disk * 100) + '%;background:' + (free < 2 ? "#c01c28" : "var(--acc)") + '"></b></i><span>' + gbtxt(used) + " από " + v.disk + " GB</span></div>" +
      '<p class="vb-note">Ελεύθερα: <b>' + gbtxt(free) + " GB</b> · στον Κάδο: <b>" + gbtxt(trash / 1e9) + " GB</b> (πιάνουν χώρο μέχρι να αδειάσει!)</p>" +
      '<div class="ub-crumbs">' + btn("bpath", "🏠 " + esc(g.user), "", "") + path.map(function (seg, i) { return "<i>/</i>" + btn("bpath", esc(seg), "", path.slice(0, i + 1).join("/")); }).join("") + "</div>" +
      '<table class="ub-proc">' + ks.map(function (k) { return '<tr' + (k[2] === "d" ? ' data-a="bpath" data-v="' + esc(path.concat(k[0]).join("/")) + '"' : "") + "><td>" + (k[2] === "d" ? "📁 " : "📄 ") + esc(k[0]) + '</td><td style="width:45%"><div class="ub-bar" style="grid-template-columns:1fr"><i><b style="width:' + Math.round(k[1] / max * 100) + '%"></b></i></div></td><td>' + (k[1] >= 1e8 ? gbtxt(k[1] / 1e9) + " GB" : Math.round(k[1] / 1024) + " KB") + "</td></tr>"; }).join("") + "</table></div>";
  }
  A.bpath = function (p) { var g = G(); g.baobab = p ? p.split("/") : []; if (g.baobab.length) S.flags["baobab_" + g.baobab[0]] = 1; };
  function updaterHTML(v) {
    var u = upd(v), tot = UPDATES.reduce(function (t, x) { return t + x[2]; }, 0);
    S.flags.updView = 1;
    if (!v.guest.upd || u.state === "done") return '<div class="ub-appsplash"><div>✅</div><h2>Το λογισμικό είναι ενημερωμένο</h2><p>Κανένα διαθέσιμο νέο λογισμικό.</p></div>';
    if (u.state === "installing") return '<div class="ub-sm"><h3>🔄 Εγκατάσταση ενημερώσεων…</h3>' + prog(u.prog) + '<p class="vb-note">' + esc(UPDATES[Math.min(UPDATES.length - 1, Math.floor(u.prog / 100 * UPDATES.length))][0]) + "</p></div>";
    if (u.state === "pending") return '<div class="ub-appsplash"><div>↺</div><h2>Απαιτείται επανεκκίνηση</h2><p>Ο υπολογιστής πρέπει να επανεκκινηθεί για να ολοκληρωθεί η εγκατάσταση των ενημερώσεων<br>(άλλαξε ο <b>πυρήνας</b> του Linux: ο παλιός τρέχει ακόμα στη μνήμη).</p>' + btn("gpower", "Επανεκκίνηση τώρα…", "ub-btn pri", "restart") + "</div>";
    return '<div class="ub-sm"><h3>🔄 Υπάρχει διαθέσιμο ενημερωμένο λογισμικό για αυτόν τον υπολογιστή.</h3><p>' + UPDATES.length + " ενημερώσεις · λήψη " + tot + ' MB</p><table class="ub-proc"><tr><th>Ενημέρωση</th><th>Έκδοση</th><th>Μέγεθος</th></tr>' +
      UPDATES.map(function (x) { return "<tr><td>" + esc(x[0]) + (x[3] ? " <small>↺ θέλει επανεκκίνηση</small>" : "") + "</td><td>" + esc(x[1]) + "</td><td>" + x[2] + " MB</td></tr>"; }).join("") + "</table>" +
      '<div class="ub-nav"><span class="vb-note">Οι ενημερώσεις κλείνουν κενά ασφαλείας και διορθώνουν σφάλματα.</span>' + btn("updinstall", "Εγκατάσταση τώρα", "ub-btn pri") + "</div></div>";
  }
  function editorHTML(g) {
    var e = g.edit; if (!e) return '<p class="ub-empty">Άνοιξε ένα αρχείο κειμένου από τα Αρχεία (διπλό κλικ).</p>';
    var n = at(g.fs, e.path); if (!n) return '<p class="ub-empty">Το αρχείο δεν υπάρχει πια.</p>';
    if (e.img) return '<div class="ub-appsplash"><div>🖼</div><h2>' + esc(e.path[e.path.length - 1]) + "</h2><p>Εικόνα PNG · " + Math.round(n.sz / 1024) + " KB</p></div>";
    return '<div class="ub-ed"><div class="ub-edt">' + esc(ptext(e.path).replace("/home/" + g.user, "~")) + '</div><pre>' + esc(n.x) + "</pre></div>";
  }
  function settingsHTML(v) {
    var g = v.guest, p = g.settings.panel, side = [["net", "🖧 Δίκτυο"], ["look", "🎨 Εμφάνιση"], ["disp", "🖥 Οθόνες"], ["users", "👤 Χρήστες"], ["about", "ℹ️ Σχετικά"]], body = "";
    if (p === "net") { var nt = guestNet(v); S.flags["netSeen_" + nt.kind] = 1; body = "<h3>Δίκτυο</h3><table class=\"vb-kv\"><tr><th>Ενσύρματο</th><td>" + (nt.ip ? "✅ Συνδεδεμένο · 1000 Mb/s" : "⚠ Συνδεδεμένο, αλλά χωρίς διεύθυνση (κανείς δεν μοιράζει IP εδώ)") + "</td></tr><tr><th>Διεύθυνση IPv4</th><td>" + (nt.ip || "—") +
      "</td></tr><tr><th>Προεπιλεγμένη πύλη</th><td>" + nt.gw + "</td></tr><tr><th>Internet</th><td>" + (nt.inet ? "✅ ναι" : "❌ όχι") + "</td></tr></table><p class=\"vb-note\">Η κάρτα δικτύου της VM συνδέεται όπως ορίζει το VirtualBox (Settings → Network → Attached to): " +
      { NAT: "<b>NAT</b>: ιδιωτική διεύθυνση, βγαίνει στο Internet «πίσω» από τον host.", Bridged: "<b>Bridged</b>: σαν ξεχωριστός υπολογιστής στο δίκτυο του εργαστηρίου, με δική του διεύθυνση από το router.", "Host-only": "<b>Host-only</b>: μιλά μόνο με τον host, όχι με το Internet.", Internal: "<b>Internal Network</b>: κλειστό δίκτυο μόνο ανάμεσα σε VM. Κανένα Internet, κανείς δεν δίνει διεύθυνση." }[nt.kind] + "</p>"; }
    if (p === "look") body = "<h3>Εμφάνιση</h3><div class=\"ub-two\">" + btn("dark", "☀️ Ανοιχτόχρωμο", "ub-big" + (!g.dark ? " on" : ""), "0") + btn("dark", "🌙 Σκοτεινό", "ub-big" + (g.dark ? " on" : ""), "1") + "</div><h4>Χρώμα έμφασης</h4><div class=\"ub-sw\">" +
      ["#E95420", "#3584E4", "#2EC27E", "#9141AC", "#E01B24", "#F6D32D"].map(function (c) { return '<button type="button" data-a="accent" data-v="' + c + '" style="background:' + c + '"' + (g.accent === c ? ' class="on"' : "") + "></button>"; }).join("") +
      "</div><h4>Ταπετσαρία</h4><div class=\"ub-sw wall\">" + WALLS.map(function (w, i) { return '<button type="button" data-a="wall" data-v="' + i + '" style="background:' + w + '"' + (g.wall === i ? ' class="on"' : "") + "></button>"; }).join("") + "</div>";
    if (p === "disp") body = "<h3>Οθόνες</h3><table class=\"vb-kv\"><tr><th>Οθόνη</th><td>VirtualBox Graphics Adapter</td></tr><tr><th>Ανάλυση</th><td>" +
      (v.ga ? "Αυτόματη: ακολουθεί το μέγεθος του παραθύρου της VM ✅" : "800 × 600 (4:3) · δεν αλλάζει με το παράθυρο") + "</td></tr></table>" +
      (v.ga ? "" : '<p class="vb-note">⚠ Χωρίς <b>Guest Additions</b> η οθόνη μένει μικρή. Στο παράθυρο της VM: <b>Devices → Insert Guest Additions CD image…</b></p>');
    if (p === "users") body = "<h3>Χρήστες</h3>" + (g.usersUnlocked ? btn("uadd", "➕ Προσθήκη χρήστη…", "ub-btn pri") : btn("uunlock", "🔓 Ξεκλείδωμα για αλλαγές…", "ub-btn")) +
      users(v).map(function (u) { if (g.sh) S.flags["usersSeen_" + u.user] = 1; return '<div class="ub-userrow"><div class="ub-ava sm">' + esc(u.name[0].toUpperCase()) + "</div><div><b>" + esc(u.name) + (u.user === g.user ? " (εσύ)" : "") + "</b><br><small>" + esc(u.user) + (u.uid ? " · uid " + u.uid : "") + " · " + (u.admin ? "Διαχειριστής (ομάδα sudo)" : "Τυπικός χρήστης") + "</small></div></div>"; }).join("") +
      "<p class=\"vb-note\">Ο πρώτος χρήστης της εγκατάστασης είναι <b>διαχειριστής</b>: μόνο αυτός αλλάζει πράγματα για όλο το σύστημα (εγκαταστάσεις, χρήστες). Εργαστήριο 10: sudo.</p>";
    if (p === "about") body = "<h3>Σχετικά</h3><div class=\"ub-logo\">ubuntu<sup>®</sup></div><table class=\"vb-kv\">" +
      [["Όνομα συσκευής", v.acct.host || "ubuntu-vm"], ["Μοντέλο υλικού", "innotek GmbH VirtualBox"], ["Μνήμη", gib(v.ram).replace(".", ",") + " GiB"], ["Επεξεργαστής", "Intel® Core™ i5-4570 × " + v.cpus],
        ["Χωρητικότητα δίσκου", v.disk + ",0 GB"], ["Όνομα ΛΣ", osVer(v).os], ["Έκδοση πυρήνα", "Linux " + osVer(v).kern], ["Τύπος ΛΣ", "64-bit"], ["Παραθυρικό σύστημα", "Wayland"], ["Εικονικοποίηση", "Oracle"]].map(function (r) { return "<tr><th>" + r[0] + "</th><td>" + esc(r[1]) + "</td></tr>"; }).join("") + "</table>";
    return '<div class="ub-set"><div class="ub-side">' + side.map(function (s) { return '<button type="button" class="' + (p === s[0] ? "on" : "") + '" data-a="spanel" data-v="' + s[0] + '">' + s[1] + "</button>"; }).join("") + '</div><div class="ub-sbody">' + body + "</div></div>";
  }
  function appcHTML(g) {
    var deb = "";
    if (g.sh) {
      var pk = SH().pkgs(g.sh);
      S.flags.appcDeb = 1; if (pk.some(function (x) { return x.name === "tree" && x.on; })) S.flags.appcDebTree = 1;
      deb = '<h3>📦 Πακέτα deb <small>από τα αποθετήρια του Ubuntu, με το apt στο Τερματικό</small></h3><div class="ub-apps ub-deb">' + pk.map(function (x) {
        return '<div class="ub-app"><i>' + (x.on ? "✅" : "▫️") + "</i><div><b>" + esc(x.name) + "</b><small>" + esc(x.d) + " · " + esc(x.repo) + "</small></div>" +
          (x.on ? '<span class="ub-tag ok">Εγκατεστημένο ' + esc(x.ver) + "</span>" : '<span class="ub-tag">Δεν είναι εγκατεστημένο</span>') + "</div>";
      }).join("") + '</div><p class="vb-note">Τα εργαλεία του τερματικού δεν έχουν κουμπί «Εγκατάσταση» εδώ: <code>sudo apt install …</code> Το App Center και το apt είναι δύο δρόμοι για το ίδιο πράγμα: πακέτα λογισμικού.</p>';
    }
    return '<div class="ub-appc"><h3>🛍️ App Center <small>εφαρμογές για την ομάδα της Pixel Owl</small></h3><div class="ub-apps">' + Object.keys(APPS).map(function (id) {
      var a = APPS[id], inst = g.apps[id], busy = g.appc.busy === id;
      return '<div class="ub-app"><i>' + a.ico + "</i><div><b>" + esc(a.name) + "</b><small>" + esc(a.d) + "</small></div>" +
        (busy ? '<div class="ub-mini">' + prog(g.appc.prog) + "</div>" : inst ? btn("open", "Άνοιγμα", "ub-btn", id) + btn("uninstall", "Απεγκατάσταση", "ub-btn ghost", id) : btn("install", "Εγκατάσταση", "ub-btn pri", id, g.appc.busy ? " disabled" : "")) + "</div>";
    }).join("") + "</div>" + deb + "</div>";
  }
  // Τερματικό
  var CHIPS = ["ls -l", "cd ..", "pwd", "clear", "help"];
  function termHTML(g) {
    var s = g.sh;
    var af = S.ui.modal || g.overview ? "" : " vb-autofocus";
    return '<div class="ub-term vt-lnx"><div class="vt-scr ub-tlog"><div class="vt-log">' + s.log.join("") + "</div>" +
      (s.busy ? '<div class="ub-tbusy">' + btn("tstop", "Ctrl+C", "ub-tbn") + "</div>" : '<div class="vt-line"><span class="vt-ps">' + SH().prompt(s) + '</span><input class="vt-in ub-tin' + af + '" data-f="tin" value="' + esc(g.tin || "") + '" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" aria-label="Γράψε εντολή"></div>') +
      '</div><div class="ub-tchips">' + CHIPS.map(function (c) { return btn("tchip", esc(c), "", c); }).join("") + "<span>↑↓ ιστορικό · Tab συμπλήρωση</span></div></div>";
  }
  function shellProcs(g) {
    return g.sh.procs.list.slice().sort(function (a, b) { return b.cpu - a.cpu || a.pid - b.pid; })
      .map(function (p) { return { pid: p.pid, n: p.name, u: p.user, cpu: p.cpu, mem: Math.max(1, Math.round(p.rss / 1024)), ni: p.ni || 0, frozen: !!p.stuck, stopped: p.stat[0] === "T", ref: p }; });
  }
  function niTxt(n) { return n < 0 ? "Υψηλή" : n === 0 ? "Κανονική" : n < 19 ? "Χαμηλή" : "Πολύ χαμηλή"; }
  function sysmonHTML(v) {
    var g = v.guest, sm = g.sysmon, body;
    if (g.sh) {
      var ps = shellProcs(g);
      if (ps.some(function (p) { return p.n === "gedit" && p.ni > 0; })) S.flags.sysmonNice = niTxt(ps.filter(function (p) { return p.n === "gedit" && p.ni > 0; })[0].ni);
      if (sm.tab === "proc") return '<div class="ub-sm"><div class="ub-seg">' + [["proc", "Διεργασίες"], ["res", "Πόροι"]].map(function (t) { return btn("ptab", t[1], sm.tab === t[0] ? "on" : "", t[0]); }).join("") + "</div>" +
        '<table class="ub-proc"><tr><th>Όνομα</th><th>Χρήστης</th><th>% CPU</th><th>Μνήμη</th><th>ID</th><th>Προτεραιότητα</th></tr>' + ps.map(function (p) {
          return '<tr class="' + (sm.sel === p.pid ? "sel" : "") + (p.frozen ? " frozen" : "") + '" data-a="psel" data-v="' + p.pid + '"><td>' + esc(p.n) + (p.frozen ? " <small>(δεν αποκρίνεται)</small>" : p.stopped ? " <small>(σταματημένη)</small>" : "") + "</td><td>" + esc(p.u) + "</td><td>" + p.cpu.toFixed(1) + "</td><td>" + p.mem + " MB</td><td>" + p.pid + "</td><td>" + niTxt(p.ni) + (p.ni ? " <small>(nice " + p.ni + ")</small>" : "") + "</td></tr>";
        }).join("") + "</table>" + '<div class="ub-nav">' + btn("pkill", "Τερματισμός διεργασίας", "ub-btn", "term", sm.sel ? "" : " disabled") + btn("pkill", "Βίαιος τερματισμός (Kill)", "ub-btn danger", "kill", sm.sel ? "" : " disabled") + "</div></div>";
    }
    if (sm.tab === "res") {
      var used = Math.min(v.ram * 0.95, g.procs.reduce(function (t, p) { return t + p.mem; }, 600));
      body = "<h4>Επεξεργαστής</h4>" + Array.apply(null, { length: v.cpus }).map(function (x, i) { var load = g.procs.some(function (p) { return p.frozen; }) && i === 0 ? 99 : 3 + i * 2; return '<div class="ub-bar"><span>CPU' + (i + 1) + '</span><i><b style="width:' + load + '%"></b></i><span>' + load + "%</span></div>"; }).join("") +
        '<h4>Μνήμη</h4><div class="ub-bar"><span>RAM</span><i><b style="width:' + Math.round(used / (v.ram * 0.95) * 100) + '%"></b></i><span>' + (used / 1024).toFixed(1) + " από " + gib(v.ram) + " GiB</span></div>";
    } else if (sm.tab === "fs") {
      body = '<table class="vb-kv"><tr><th>Συσκευή</th><td>/dev/sda2</td></tr><tr><th>Σημείο προσάρτησης</th><td>/</td></tr><tr><th>Μέγεθος</th><td>' + v.disk + ' GB</td></tr><tr><th>Σε χρήση</th><td>11 GB</td></tr></table>';
    } else {
      body = '<table class="ub-proc"><tr><th>Όνομα</th><th>Χρήστης</th><th>% CPU</th><th>Μνήμη</th><th>ID</th></tr>' + g.procs.map(function (p) {
        return '<tr class="' + (sm.sel === p.pid ? "sel" : "") + (p.frozen ? " frozen" : "") + '" data-a="psel" data-v="' + p.pid + '"><td>' + esc(p.n) + (p.frozen ? " <small>(δεν αποκρίνεται)</small>" : "") + "</td><td>" + esc(p.u) + "</td><td>" + p.cpu.toFixed(1) + "</td><td>" + p.mem + " MB</td><td>" + p.pid + "</td></tr>";
      }).join("") + "</table>" + '<div class="ub-nav">' + btn("pkill", "Τερματισμός διεργασίας", "ub-btn", "term", sm.sel ? "" : " disabled") + btn("pkill", "Βίαιος τερματισμός (Kill)", "ub-btn danger", "kill", sm.sel ? "" : " disabled") + "</div>";
    }
    return '<div class="ub-sm"><div class="ub-seg">' + [["proc", "Διεργασίες"], ["res", "Πόροι"], ["fs", "Συστήματα αρχείων"]].map(function (t) { return btn("ptab", t[1], sm.tab === t[0] ? "on" : "", t[0]); }).join("") + "</div>" + body + "</div>";
  }

  // ---- παράθυρα διαλόγου
  function propsHTML(m) {
    var g = G(), inf = SH().info(g.sh, m.path), n = at(g.fs, m.path);
    if (!inf || !n) return '<div class="vb-dlg ub"><p>Το αρχείο δεν υπάρχει πια.</p><div class="vb-dnav">' + btn("close", "OK", "ub-btn pri") + "</div></div>";
    var mine = inf.own === g.user, dir = n.t === "d", rows = [["Ιδιοκτήτης", inf.own, 6], ["Ομάδα", inf.grp, 3], ["Άλλοι", "όλοι οι υπόλοιποι", 0]], cols = [["Ανάγνωση", 4], ["Εγγραφή", 2], [dir ? "Είσοδος" : "Εκτέλεση", 1]];
    var grid = '<table class="ub-perm"><tr><th></th>' + cols.map(function (c) { return "<th>" + c[0] + " <small>" + "rwx"[[4, 2, 1].indexOf(c[1])] + "=" + c[1] + "</small></th>"; }).join("") + "<th>=</th></tr>" + rows.map(function (r) {
      var d = (inf.mode >> r[2]) & 7;
      return "<tr><th>" + r[0] + "<small>" + esc(r[1]) + "</small></th>" + cols.map(function (c) { var b = c[1] << r[2]; return '<td><input type="checkbox" data-a="pbit" data-b="' + b + '"' + (inf.mode & b ? " checked" : "") + (mine ? "" : " disabled") + "></td>"; }).join("") + "<td><b>" + d + "</b></td></tr>";
    }).join("") + "</table>";
    return '<div class="vb-dlg ub"><h3>ⓘ Ιδιότητες: «' + esc(m.name) + '»</h3>' +
      '<table class="vb-kv"><tr><th>Τύπος</th><td>' + (dir ? "Φάκελος" : "Αρχείο") + "</td></tr><tr><th>Θέση</th><td>" + esc(ptext(m.path.slice(0, -1))) + "</td></tr><tr><th>Ιδιοκτήτης</th><td>" + esc(inf.own) + "</td></tr><tr><th>Ομάδα</th><td>" + esc(inf.grp) + "</td></tr></table>" + grid +
      '<p class="ub-pnum"><code>' + esc(inf.perms) + "</code> = <code>chmod " + inf.mode.toString(8).padStart(3, "0") + " " + esc(m.name) + "</code></p>" +
      (mine ? '<p class="vb-note">Κάθε κλικ είναι ένα chmod. Δες το στο Τερματικό με <code>ls -l' + (dir ? "d" : "") + "</code>." + (dir ? " Σε φάκελο, x = να μπαίνεις μέσα." : "") + "</p>" : '<p class="ub-err">Δεν είστε ο ιδιοκτήτης, οπότε δεν μπορείτε να αλλάξετε τα δικαιώματα. (Μόνο ο ' + esc(inf.own) + " ή ο root: sudo chmod …)</p>") +
      '<div class="vb-dnav">' + btn("close", "Κλείσιμο", "ub-btn pri") + "</div></div>";
  }
  function archHTML(m) {
    var g = G(), n = at(g.fs, m.path), es = n && n.tar || [];
    return '<div class="vb-dlg ub wide"><h3>🗜 Διαχείριση αρχειοθηκών: «' + esc(m.name) + '»</h3><p class="vb-note">' + es.filter(function (e) { return e.node; }).length + " αρχεία · " + (n && n.gz ? "συμπιεσμένο με gzip" : "χωρίς συμπίεση") + " · " + (n ? Math.max(1, Math.round((n.sz || 0) / 1024)) : 0) + ' KB</p><div class="ub-arch">' +
      es.map(function (e) { return "<div>" + (e.node ? "📄 " : "📁 ") + esc(e.path) + "<small>" + (e.node ? e.size + " B" : "") + "</small></div>"; }).join("") + "</div>" +
      '<p class="vb-note">Το ίδιο με <code>tar -tzvf ' + esc(m.name) + "</code>. Η εξαγωγή γίνεται με <code>tar -xzvf</code>.</p><div class=\"vb-dnav\">" + btn("close", "Κλείσιμο", "ub-btn pri") + "</div></div>";
  }
  function modalHTML(m) {
    var inner = "";
    if (m.type === "props") inner = propsHTML(m);
    if (m.type === "arch") inner = archHTML(m);
    if (m.type === "sh2") inner = '<div class="vb-dlg ub"><h3>📜 «' + esc(m.name) + '»</h3><p>Είναι script: αρχείο κειμένου με εντολές. Τι θέλεις να κάνεις;</p><div class="vb-dnav">' + btn("close", "Ακύρωση", "ub-btn") + btn("sh2show", "Εμφάνιση", "ub-btn") + btn("sh2run", "▶ Εκτέλεση", "ub-btn pri") + "</div></div>";
    if (m.type === "wiz") inner = wizHTML(m);
    if (m.type === "set") inner = setHTML(m);
    if (m.type === "err") inner = '<div class="vb-dlg err"><h3>⛔ VirtualBox - Error</h3><p>' + esc(m.t) + "</p><pre>" + esc(m.d) + '</pre><div class="vb-dnav">' + btn("close", "OK", "vb-btn pri") + "</div></div>";
    if (m.type === "confirm") inner = '<div class="vb-dlg"><p>' + esc(m.t) + '</p><div class="vb-dnav">' + btn("close", "Άκυρο", "vb-btn") + btn(m.act, "OK", "vb-btn pri") + "</div></div>";
    if (m.type === "snap") inner = '<div class="vb-dlg"><h3>📸 Take Snapshot</h3><label class="vb-f"><span>Snapshot Name</span><input class="vb-autofocus" data-f="m_name" value="' + esc(m.name) + '" data-enter="snapok"></label><div class="vb-dnav">' + btn("close", "Cancel", "vb-btn") + btn("snapok", "OK", "vb-btn pri") + "</div></div>";
    if (m.type === "name") inner = '<div class="vb-dlg ub"><h3>' + esc(m.t) + '</h3><input class="vb-autofocus ub-in" data-f="m_v" value="' + esc(m.v) + '" data-enter="' + m.act + '">' + (m.err ? '<p class="ub-err">' + esc(m.err) + "</p>" : "") + '<div class="vb-dnav">' + btn("close", "Ακύρωση", "ub-btn") + btn(m.act, "OK", "ub-btn pri") + "</div></div>";
    if (m.type === "uadd") inner = '<div class="vb-dlg ub"><h3>➕ Προσθήκη χρήστη</h3><label class="vb-chk"><input type="radio" name="ukind" data-a="cset" data-k="kind" value="std"' + (m.kind === "std" ? " checked" : "") + '> <b>Τυπικός</b>: δουλεύει, αλλά δεν αλλάζει το σύστημα</label>' +
      '<label class="vb-chk"><input type="radio" name="ukind" data-a="cset" data-k="kind" value="admin"' + (m.kind === "admin" ? " checked" : "") + '> <b>Διαχειριστής</b>: εγκαθιστά, φτιάχνει χρήστες</label>' +
      '<label class="ub-field"><span>Ονοματεπώνυμο</span><input class="vb-autofocus" data-f="u_name" value="' + esc(m.name) + '"></label><label class="ub-field"><span>Όνομα χρήστη</span><input data-f="u_user" value="' + esc(m.user) + '" placeholder="π.χ. maria"></label>' +
      '<label class="ub-field"><span>Κωδικός</span><input data-f="u_pass" type="password" value="' + esc(m.pass) + '"></label>' + (m.err ? '<p class="ub-err">' + esc(m.err) + "</p>" : "") +
      '<div class="vb-dnav">' + btn("close", "Ακύρωση", "ub-btn") + btn("uaddok", "Προσθήκη", "ub-btn pri") + "</div></div>";
    if (m.type === "auth") inner = '<div class="vb-dlg ub"><h3>🔒 Απαιτείται πιστοποίηση</h3><p>' + esc(m.t) + '</p><p><b>' + esc(running().guest ? curUser(running()).name : running().acct.name) + '</b></p><input class="vb-autofocus ub-in ub-auth" type="password" placeholder="Κωδικός" data-enter="' + m.act + '">' + (m.err ? '<p class="ub-err">' + esc(m.err) + "</p>" : "") + '<div class="vb-dnav">' + btn("close", "Ακύρωση", "ub-btn") + btn(m.act, "Πιστοποίηση", "ub-btn pri") + "</div></div>";
    if (m.type === "clone") inner = '<div class="vb-dlg"><h3>🐑 Clone Virtual Machine</h3><label class="vb-f"><span>Name:</span><input class="vb-autofocus" data-f="m_cname" value="' + esc(m.name) + '"></label>' +
      '<label class="vb-f"><span>MAC Address Policy:</span><select data-a="cset" data-k="mac"><option value="keep"' + (m.mac === "keep" ? " selected" : "") + '>Include all network adapter MAC addresses</option><option value="new"' + (m.mac === "new" ? " selected" : "") + ">Generate new MAC addresses for all network adapters</option></select></label>" +
      '<label class="vb-chk"><input type="radio" name="ctype" data-a="cset" data-k="ctype" value="full"' + (m.ctype === "full" ? " checked" : "") + '> <b>Full clone</b>: πλήρες, ανεξάρτητο αντίγραφο του δίσκου</label>' +
      '<label class="vb-chk"><input type="radio" name="ctype" data-a="cset" data-k="ctype" value="linked"' + (m.ctype === "linked" ? " checked" : "") + '> <b>Linked clone</b>: μοιράζεται τον δίσκο του αρχικού (μικρό, αλλά εξαρτάται από αυτόν)</label>' +
      (m.err ? '<p class="ub-err">' + esc(m.err) + "</p>" : "") + '<div class="vb-dnav">' + btn("close", "Cancel", "vb-btn") + btn("cloneok", "Finish", "vb-btn pri") + "</div></div>";
    if (m.type === "export") inner = '<div class="vb-dlg"><h3>📦 Export Virtual Appliance</h3><p>Machine: <b>' + esc(vm().name) + '</b></p><label class="vb-f"><span>Format:</span><input disabled value="' + esc(m.fmt) + '"></label>' +
      '<label class="vb-f"><span>File:</span><input class="vb-autofocus" data-f="m_file" value="' + esc(m.file) + '"></label><p class="vb-note">Φάκελος: C:\\Users\\mathitis\\Documents. Το .ova είναι ΕΝΑ αρχείο με τις ρυθμίσεις και τον δίσκο της VM: μεταφέρεται σε άλλο PC.</p>' +
      (m.err ? '<p class="ub-err">' + esc(m.err) + "</p>" : "") + '<div class="vb-dnav">' + btn("close", "Cancel", "vb-btn") + btn("exportok", "Finish", "vb-btn pri") + "</div></div>";
    if (m.type === "import") inner = '<div class="vb-dlg"><h3>📥 Import Virtual Appliance</h3><label class="vb-f"><span>File:</span><select data-a="cset" data-k="i">' + S.host.docs.map(function (d, i) { return '<option value="' + i + '"' + (+m.i === i ? " selected" : "") + ">" + esc(d.file) + " (" + d.size + ")</option>"; }).join("") + "</select></label>" +
      '<p class="vb-note">Η εισαγωγή φτιάχνει μια νέα VM με ό,τι είχε η αρχική τη στιγμή της εξαγωγής (και νέα MAC).</p><div class="vb-dnav">' + btn("close", "Cancel", "vb-btn") + btn("importok", "Finish", "vb-btn pri") + "</div></div>";
    if (m.type === "sh") inner = '<div class="vb-dlg ub"><h3>📜 ' + esc(m.name) + '</h3><p>Θέλετε να εκτελέσετε το «' + esc(m.name) + '» ή να εμφανίσετε το περιεχόμενό του;</p><p class="ub-tip">💡 Ένας καλός τεχνικός <b>διαβάζει</b> ένα script πριν το τρέξει.</p><div class="vb-dnav">' + btn("close", "Ακύρωση", "ub-btn") + btn("shshow", "Εμφάνιση", "ub-btn") + btn("shrun", "Εκτέλεση", "ub-btn danger") + "</div></div>";
    if (m.type === "bios") inner = '<div class="vb-bios"><div class="vb-bt">Aptio Setup Utility · ' + esc(S.host.model) + '</div><div class="vb-bm"><div class="vb-bh">Advanced ▸ CPU Configuration</div>' +
      '<div class="vb-brow"><span>Intel(R) Virtualization Technology</span>' + btn("biosflip", "[" + (m.v ? "Enabled" : "Disabled") + "]", "vb-bv") + '</div><div class="vb-brow off"><span>Hyper-threading</span><span>[Disabled]</span></div><div class="vb-brow off"><span>Execute Disable Bit</span><span>[Enabled]</span></div>' +
      '<p class="vb-bhint">Κάνε κλικ στην τιμή για να την αλλάξεις. Στο αληθινό BIOS: βελάκια, Enter, και F10.</p></div><div class="vb-bf">' + btn("biossave", "F10: Save & Exit", "vb-bv") + btn("close", "Esc: Exit without saving", "vb-bv") + "</div></div>";
    return '<div class="vb-modal">' + inner + "</div>";
  }
  function slider(k, min, max, stepv, val, unit, host) {
    var pct = val / host, cls = pct > 0.75 ? "red" : pct > 0.5 ? "orange" : "green";
    return '<div class="vb-slider"><input type="range" data-f="d_' + k + '" data-k="' + k + '" min="' + min + '" max="' + max + '" step="' + stepv + '" value="' + val + '"><b class="' + cls + '">' + val + " " + unit + "</b>" +
      '<div class="vb-scale"><i class="green" style="width:50%"></i><i class="orange" style="width:25%"></i><i class="red" style="width:25%"></i></div><div class="vb-sl"><span>' + min + " " + unit + "</span><span>" + max + " " + unit + "</span></div></div>";
  }
  function wizHTML(m) {
    var d = m.d, s = m.step, h = S.host, body = "", isoOpts = '<option value=""' + (!d.iso ? " selected" : "") + ">&lt;not selected&gt;</option>" + Object.keys(ISO).map(function (k) { return '<option value="' + k + '"' + (d.iso === k ? " selected" : "") + ">" + ISO[k].file + "</option>"; }).join("");
    if (s === 1) body = '<h4>Virtual machine Name and Operating System</h4><label class="vb-f"><span>Name:</span><input class="vb-autofocus" data-f="d_name" data-k="name" value="' + esc(d.name) + '" placeholder="π.χ. Ubuntu"></label>' +
      '<label class="vb-f"><span>Folder:</span><input disabled value="C:\\Users\\mathitis\\VirtualBox VMs"></label><label class="vb-f"><span>ISO Image:</span><select data-a="dset" data-k="iso">' + isoOpts + "</select></label>" +
      '<label class="vb-f"><span>Type / Version:</span><input disabled value="' + (d.iso ? ISO[d.iso].type + " / " + ISO[d.iso].ver : "—") + '"></label>' +
      '<label class="vb-chk"><input type="checkbox" data-a="dset" data-k="skip" value="1"' + (d.skip ? " checked" : "") + "> Skip Unattended Installation</label>" +
      '<p class="vb-note">' + (d.iso && !d.skip ? "⚠ Χωρίς «Skip Unattended Installation» το VirtualBox εγκαθιστά το Ubuntu μόνο του, με χρήστη vboxuser. Στο εργαστήριο θέλουμε να δούμε την εγκατάσταση: τσέκαρέ το!" : "Το ISO είναι η «εικόνα» του DVD εγκατάστασης.") + "</p>";
    if (s === 2) body = "<h4>Hardware</h4><p>Base Memory</p>" + slider("ram", 512, h.ram, 512, d.ram, "MB", h.ram) + "<p>Processors</p>" + slider("cpus", 1, h.cpus, 1, d.cpus, "CPUs", h.cpus) +
      '<label class="vb-chk"><input type="checkbox" data-a="dset" data-k="efi" value="1"' + (d.efi ? " checked" : "") + '> Enable EFI (special OSes only)</label><p class="vb-note">Πράσινο = ασφαλές για τον host · πορτοκαλί = οριακό · κόκκινο = ο host θα «σέρνεται».</p>';
    if (s === 3) body = '<h4>Virtual Hard disk</h4><label class="vb-chk"><input type="radio" name="dmode" data-a="dset" data-k="dmode" value="new"' + (d.disk ? " checked" : "") + '> Create a Virtual Hard Disk Now</label>' +
      (d.disk ? '<p>Disk Size</p><div class="vb-slider"><input type="range" data-f="d_disk" data-k="disk" min="4" max="100" step="1" value="' + d.disk + '"><b>' + d.disk + ' GB</b></div>' +
        '<label class="vb-chk"><input type="checkbox" data-a="dset" data-k="prealloc" value="1"' + (d.prealloc ? " checked" : "") + "> Pre-allocate Full Size</label>" : "") +
      '<label class="vb-chk"><input type="radio" name="dmode" data-a="dset" data-k="dmode" value="none"' + (!d.disk ? " checked" : "") + "> Do Not Add a Virtual Hard Disk</label>" +
      '<p class="vb-note">Χωρίς «Pre-allocate» ο δίσκος (.vdi) είναι <b>δυναμικός</b>: πιάνει στον host μόνο όσα γράφονται. Ελεύθερα στον host: ' + h.free + " GB.</p>";
    if (s === 4) body = '<h4>Summary</h4><table class="vb-kv"><tr><th>Name</th><td>' + esc(d.name) + "</td></tr><tr><th>ISO Image</th><td>" + (d.iso ? ISO[d.iso].file : "—") + "</td></tr><tr><th>Skip Unattended</th><td>" + (d.skip ? "true" : "false") +
      "</td></tr><tr><th>Base Memory</th><td>" + d.ram + " MB</td></tr><tr><th>Processors</th><td>" + d.cpus + "</td></tr><tr><th>Disk</th><td>" + (d.disk ? d.disk + " GB, VDI, " + (d.prealloc ? "fixed size" : "dynamically allocated") : "κανένας") + "</td></tr></table>";
    return '<div class="vb-dlg wide"><h3>✨ Create Virtual Machine <small>' + s + "/4</small></h3>" + body + (m.err ? '<p class="ub-err">' + esc(m.err) + "</p>" : "") +
      '<div class="vb-dnav">' + btn("close", "Cancel", "vb-btn") + (s > 1 ? btn("wback", "Back", "vb-btn") : "") + (s < 4 ? btn("wnext", "Next", "vb-btn pri") : btn("wfinish", "Finish", "vb-btn pri")) + "</div></div>";
  }
  A.dset = function (val, el) {
    var m = S.ui.modal, d = m.d, k = el.getAttribute("data-k");
    if (k === "skip" || k === "efi" || k === "prealloc" || k === "isoIn" || k === "secure") d[k] = el.checked;
    else if (k === "iso") { d.iso = val || null; if (m.type === "set") d.isoIn = !!val; if (m.type === "wiz" && val === "win") { d.efi = true; d.tpm = "2.0"; d.secure = true; d.ram = Math.max(d.ram, 4096); d.cpus = Math.max(d.cpus, 2); if (d.disk) d.disk = Math.max(d.disk, 80); } }
    else if (k === "dmode") d.disk = val === "none" ? 0 : 25;
    else if (k === "net") d.net = val;
    else d[k] = val;
  };
  function setHTML(m) {
    var d = m.d, v = vm(), lock = v.state === "on", h = S.host, t = m.tab, body = "";
    var isoOpts = '<option value=""' + (!d.isoIn ? " selected" : "") + ">Empty</option>" + Object.keys(ISO).map(function (k) { return '<option value="' + k + '"' + (d.isoIn && d.iso === k ? " selected" : "") + ">" + ISO[k].file + "</option>"; }).join("");
    if (t === "system") body = "<h4>System</h4><p>Base Memory</p>" + slider("ram", 512, h.ram, 512, d.ram, "MB", h.ram) + "<p>Processors</p>" + slider("cpus", 1, h.cpus, 1, d.cpus, "CPUs", h.cpus) +
      '<label class="vb-chk"><input type="checkbox" data-a="dset" data-k="efi" value="1"' + (d.efi ? " checked" : "") + '> Enable EFI (special OSes only)</label>' +
      '<label class="vb-chk"><input type="checkbox" data-a="dset" data-k="secure" value="1"' + (d.secure ? " checked" : "") + '> Enable Secure Boot</label>' +
      '<label class="vb-f"><span>TPM Version:</span><select data-a="dset" data-k="tpm">' + [["none", "None"], ["1.2", "v1.2"], ["2.0", "v2.0"]].map(function (x) { return '<option value="' + x[0] + '"' + (d.tpm === x[0] ? " selected" : "") + ">" + x[1] + "</option>"; }).join("") + "</select></label>";
    if (t === "storage") body = (v.disk ? '<p>Μέγεθος του ' + esc(v.name) + '.vdi (μόνο μεγάλωμα)</p><div class="vb-slider"><input type="range" data-f="d_disk" data-k="disk" min="' + v.disk + '" max="200" step="1" value="' + d.disk + '"><b>' + d.disk + ' GB</b></div><p class="vb-note">Στο αληθινό VirtualBox: File → Tools → Virtual Media Manager → Size.</p>' : "") + '<h4>Storage</h4><div class="vb-tree">🖴 Controller: IDE<br>&nbsp;&nbsp;💿 Optical Drive: <select data-a="dset" data-k="iso">' + isoOpts + '</select><br>🖴 Controller: SATA<br>&nbsp;&nbsp;🗄 ' + (v.disk ? esc(v.name) + ".vdi (" + v.disk + " GB)" : "— (χωρίς δίσκο)") + "</div>";
    if (t === "network") body = '<h4>Network · Adapter 1</h4><label class="vb-f"><span>Attached to:</span><select data-a="dset" data-k="net">' + ["NAT", "Bridged Adapter", "Internal Network", "Host-only Adapter"].map(function (n) { return "<option" + (d.net === n ? " selected" : "") + ">" + n + "</option>"; }).join("") + "</select></label><label class=\"vb-f\"><span>MAC Address:</span><span><code>" + esc(d.mac || "") + "</code> " + btn("newmac", "🔄", "vb-btn") + "</span></label><p class=\"vb-note\">NAT = η VM βγαίνει στο Internet μέσω του host (Εργαστήριο 11: τα υπόλοιπα). Η MAC είναι η «ταυτότητα» της κάρτας δικτύου: δύο ίδιες στο ίδιο δίκτυο μπερδεύονται.</p>";
    if (t === "general") body = '<h4>General</h4><label class="vb-f"><span>Name:</span><input data-f="d_name" data-k="name" value="' + esc(d.name) + '"></label>';
    return '<div class="vb-dlg wide"><h3>⚙️ ' + esc(v.name) + " - Settings</h3>" + (lock ? '<p class="ub-err">⚠ Η VM τρέχει: οι περισσότερες ρυθμίσεις αλλάζουν μόνο όταν είναι κλειστή (Machine → Power Off).</p>' : "") +
      '<div class="vb-settabs">' + [["general", "General"], ["system", "System"], ["storage", "Storage"], ["network", "Network"]].map(function (x) { return btn("settab", x[1], t === x[0] ? "on" : "", x[0]); }).join("") + "</div>" +
      '<fieldset' + (lock && t !== "network" ? " disabled" : "") + ">" + body + "</fieldset>" + '<div class="vb-dnav">' + btn("close", "Cancel", "vb-btn") + btn("setok", "OK", "vb-btn pri") + "</div></div>";
  }

  // ================= έλεγχος αποστολών =================
  function check() {
    var newly = false;
    E.missions.forEach(function (m, i) { if (!S.ok[i]) { var ok = false; try { ok = !!m.check(S, api); } catch (x) { ok = false; } if (ok) { S.ok[i] = true; newly = true; toast("✔ Αποστολή " + (i + 1) + ": " + m.t); } } });
    var ans = H.answers();
    var all = E.missions.every(function (m, i) { return S.ok[i]; }) && (E.asks || []).every(function (q, i) { return ans[i] && H.askOk(i, ans[i], S); });
    if (all && !H.done) { H.done = true; H.solved(); }
    return newly;
  }

  // ================= συμβάντα =================
  function act(a, v, el) {
    if (!A[a]) return;
    if (a !== "menu") S.ui.menu = null;
    if (a !== "untoast" && a !== "hint") S.ui.toast = "";
    var r = A[a](v, el);
    if (r === "nodraw") return;
    check(); save(); draw();
  }
  function bind() {
    root.addEventListener("click", function (ev) {
      var t = ev.target.closest("[data-a]");
      if (!t || !root.contains(t)) { if (S.ui.menu && !ev.target.closest(".vb-mi")) { S.ui.menu = null; draw(); } return; }
      if (t.tagName === "SELECT" || (t.tagName === "INPUT" && (t.type === "radio" || t.type === "checkbox"))) return;
      if (t.disabled) return;
      ev.preventDefault();
      // διπλό κλικ «με το χέρι»: κάθε κλικ ξαναζωγραφίζει την οθόνη, οπότε το dblclick του browser δεν είναι αξιόπιστο
      var dbl = t.getAttribute("data-dbl"), v = t.getAttribute("data-v"), now = Date.now();
      if (dbl && lastClick && lastClick.v === v && now - lastClick.t < 450) { lastClick = null; act(dbl, v, t); return; }
      lastClick = dbl ? { v: v, t: now } : null;
      act(t.getAttribute("data-a"), v, t);
    });
    root.addEventListener("change", function (ev) {
      var t = ev.target;
      if (t.hasAttribute("data-a") && (t.tagName === "SELECT" || t.type === "radio" || t.type === "checkbox")) {
        act(t.getAttribute("data-a"), t.type === "checkbox" ? (t.checked ? "1" : "") : t.value, t);
      }
    });
    root.addEventListener("input", function (ev) {
      var t = ev.target, f = t.getAttribute("data-f");
      if (t.hasAttribute("data-ask")) { var ans = H.answers(); ans[+t.getAttribute("data-ask")] = t.value; H.saveAnswers(ans); var ok = H.askOk(+t.getAttribute("data-ask"), t.value, S); t.classList.toggle("ok", ok); t.nextElementSibling.textContent = ok ? "✓" : ""; if (ok) { check(); save(); if (H.done) draw(); } return; }
      if (!f) return;
      var k = t.getAttribute("data-k");
      if (f.indexOf("d_") === 0) { var d = S.ui.modal.d; d[k] = t.type === "range" ? +t.value : t.value; if (t.type === "range") { draw(); } return; }
      if (f.indexOf("i_") === 0) { running().inst[k] = t.value; return; }
      if (f === "m_name") { S.ui.modal.name = t.value; return; }
      if (f === "m_cname") { S.ui.modal.name = t.value; return; }
      if (f.indexOf("u_") === 0) { S.ui.modal[f.slice(2)] = t.value; return; }
      if (f === "m_file") { S.ui.modal.file = t.value; return; }
      if (f.indexOf("w_") === 0) { running().winst[k] = t.value; return; }
      if (f === "m_v") { S.ui.modal.v = t.value; return; }
      if (f === "ovq") { G().q = t.value; draw(); return; }
      if (f === "fq") { G().files.q = t.value; draw(); return; }
      if (f === "tin") { G().tin = t.value; return; }
    });
    root.addEventListener("keydown", function (ev) {
      var t = ev.target;
      if (t.classList.contains("ub-tin")) {
        var g = G(), s = g && g.sh; if (!s) return;
        if (ev.key === "Enter") { ev.preventDefault(); g.tin = t.value; act("trun"); return; }
        if (ev.key === "ArrowUp" || ev.key === "ArrowDown") { ev.preventDefault(); s.hi = Math.max(0, Math.min(s.hist.length, s.hi + (ev.key === "ArrowUp" ? -1 : 1))); t.value = g.tin = s.hist[s.hi] || ""; return; }
        if (ev.key === "Tab") { ev.preventDefault(); var n0 = s.log.length, nv = SH().complete(s, t.value); g.tin = nv; if (s.log.length !== n0) { save(); draw(); } else t.value = nv; return; }
        if ((ev.key === "l" || ev.key === "L") && ev.ctrlKey) { ev.preventDefault(); s.log = []; save(); draw(); return; }
        if ((ev.key === "c" || ev.key === "C") && ev.ctrlKey && !t.value.slice(t.selectionStart, t.selectionEnd)) { ev.preventDefault(); s.log.push("<div>" + SH().prompt(s) + " " + esc(t.value) + "^C</div>"); g.tin = ""; save(); draw(); return; }
        return;
      }
      if (ev.key === "Enter" && t.getAttribute("data-enter")) { ev.preventDefault(); act(t.getAttribute("data-enter"), null, t); return; }
      if (ev.key === "Escape" && (S.ui.modal || S.ui.menu)) { S.ui.modal = null; S.ui.menu = null; draw(); return; }
      var v = running();
      if (v && v.screen === "desk" && S.ui.tab === "vm") {
        if ((ev.key === "h" || ev.key === "H") && ev.ctrlKey && G().active === "files") { ev.preventDefault(); act("fhidden"); }
        if (ev.key === "Meta" || ev.key === "OS") { ev.preventDefault(); act("ov"); }
      }
    });
  }

  // ================= δημόσιο API =================
  var api = {
    vm: function (st, i) { return st.vms[i || 0]; },
    byName: function (st, re) { return st.vms.filter(function (v) { return re.test(v.name); })[0]; },
    node: function (v, path) { return v && v.guest ? at(v.guest.fs, path) : null; },
    home: function (v) { return v && v.guest ? ["home", v.guest.user] : []; },
    countFiles: function (n) { return countFiles(n); },
    diskFree: function (v) { return diskFree(v); },
    users: function (v) { return users(v); },
    gib: gib
  };
  window.VMSIM = {
    api: api,
    view: function (box, e, hooks) {
      stopTimer();
      E = e; H = hooks; S = load();
      S.ui.menu = null;
      box.innerHTML = '<div class="vb" tabindex="-1"></div>';
      root = box.firstChild;
      bind(); check(); draw();
      var v = running();
      if (v && (v.screen === "installing" || v.screen === "auto" || v.gaStage === 3 || (v.guest && v.guest.appc.busy))) startTimer();
    }
  };

  // ================= στυλ =================
  var css = document.createElement("style");
  css.textContent = [
    ".vb{display:grid;gap:14px;outline:none;font-family:'Segoe UI',system-ui,sans-serif}",
    ".vb-mis{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:14px;align-items:start}",
    "@media(max-width:820px){.vb-mis{grid-template-columns:1fr}}",
    ".vb-mbox{background:var(--card,#fff);color:var(--ink,#1d1b2f);border:2.5px solid var(--edge,#1d1b2f);border-radius:16px;box-shadow:4px 4px 0 var(--edge,#1d1b2f);padding:12px 14px}",
    ".vb-mbox h4{margin:0 0 8px;font-size:15px}.vb-mbox h4 small{font-weight:600;color:var(--muted,#5e5a75);margin-left:6px}",
    ".vb-mbox ol{list-style:none;margin:0;padding:0;display:grid;gap:6px}.vb-mbox li{display:flex;gap:8px;align-items:flex-start;font-size:14px;line-height:1.35}",
    ".vb-dot{flex:0 0 22px;height:22px;border-radius:50%;border:2px solid var(--edge,#1d1b2f);display:grid;place-items:center;font-size:11px;font-weight:800;background:var(--chip,#f3eee3)}",
    ".vb-mbox li.ok .vb-dot{background:#10b981;color:#fff}.vb-mbox li.ok .vb-mt{opacity:.6;text-decoration:line-through}",
    ".vb-mt{flex:1}.vb-mh{display:block;color:var(--muted,#5e5a75);font-size:12.5px;margin-top:2px}",
    ".vb-hb{border:0;background:none;cursor:pointer;font-size:14px;opacity:.7}.vb-hb:hover{opacity:1}",
    ".vb-ask{display:grid;grid-template-columns:1fr 150px 18px;gap:8px;align-items:center;font-size:13.5px;margin:6px 0}",
    ".vb-in{border:2px solid var(--edge,#1d1b2f);border-radius:10px;padding:6px 8px;font:inherit;background:var(--card,#fff);color:inherit;min-width:0}.vb-in.ok{border-color:#10b981;background:#d7f7ea;color:#065f46}",
    ".vb-mtools{grid-column:1/-1;display:flex;gap:10px;align-items:center;justify-content:flex-end}.vb-done{font-weight:800;color:#087a52;margin-right:auto}",
    ".vb-screen{position:relative;border:2.5px solid var(--edge,#1d1b2f);border-radius:16px;box-shadow:5px 5px 0 var(--edge,#1d1b2f);overflow:hidden;background:#d9dde3;color:#1d1d1d;min-height:560px;display:flex;flex-direction:column}",
    ".vb-tabs{display:flex;gap:4px;align-items:center;background:#0f3d6e;padding:6px 8px 0;flex-wrap:wrap}",
    ".vb-tab{border:0;border-radius:8px 8px 0 0;padding:7px 12px;font:600 13px 'Segoe UI',sans-serif;background:#2b5d93;color:#dfeaf7;cursor:pointer}.vb-tab.on{background:#f3f4f6;color:#111}",
    ".vb-host{margin-left:auto;color:#cfe0f3;font-size:12px;padding:0 6px 6px}",
    ".vb-area{flex:1;display:flex;flex-direction:column;min-height:0}",
    ".vb-btn{border:1px solid #8a94a3;background:linear-gradient(#fff,#e9ecf0);border-radius:4px;padding:5px 12px;font:13px 'Segoe UI',sans-serif;color:#111;cursor:pointer}.vb-btn:hover{border-color:#2b6cb0}.vb-btn.pri{background:linear-gradient(#3b82d6,#1f63b8);color:#fff;border-color:#1a56a0}.vb-btn.ghost{background:transparent}.vb-btn.arm{background:#fee2e2;border-color:#c8102e}",
    ".vb-mgr{display:flex;flex-direction:column;flex:1;background:#f3f4f6;min-height:0}",
    ".vb-menubar{display:flex;gap:16px;padding:4px 10px;font-size:13px;background:#fafafa;border-bottom:1px solid #d0d4da}.vb-menubar.dark{background:#ececec}",
    ".vb-tool{display:flex;gap:4px;padding:6px 8px;border-bottom:1px solid #d0d4da;background:#f8f9fb}",
    ".vb-tb{border:1px solid transparent;background:none;border-radius:6px;padding:4px 10px;font:12px/1.3 'Segoe UI',sans-serif;cursor:pointer;color:#111;min-width:64px}.vb-tb:hover:not([disabled]){border-color:#b6c4d6;background:#e8f0fa}.vb-tb[disabled]{opacity:.4;cursor:default}",
    ".vb-body{display:grid;grid-template-columns:230px minmax(0,1fr);flex:1;min-height:0}@media(max-width:720px){.vb-body{grid-template-columns:1fr}}",
    ".vb-list{border-right:1px solid #d0d4da;background:#fff;padding:6px;display:grid;align-content:start;gap:4px}",
    ".vb-vm{display:grid;grid-template-columns:34px 1fr;grid-template-rows:auto auto;column-gap:8px;text-align:left;border:1px solid transparent;border-radius:6px;background:none;padding:6px;cursor:pointer;font:13px 'Segoe UI',sans-serif;color:#111}",
    ".vb-vm.on{background:#cfe3fb;border-color:#7fb0ea}.vb-vmi{grid-row:1/3;font-size:24px;display:grid;place-items:center}.vb-vm small{color:#555}.vb-vm.tools{border-bottom:1px solid #e3e6ea}",
    ".vb-pane{padding:12px 16px;overflow:auto;max-height:520px}.vb-pv{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}",
    ".vb-prev{grid-row:span 2;display:grid;place-items:center;font-size:48px;background:#1b1b1b;color:#fff;border-radius:6px;min-height:140px}.vb-prev.on{background:#3a1238}",
    ".vb-sec h4,.vb-sec h3{margin:0 0 6px;color:#0f3d6e}.vb-sec{background:#fff;border:1px solid #d7dce3;border-radius:6px;padding:8px 10px}",
    ".vb-kv{border-collapse:collapse;font-size:13px;width:100%}.vb-kv th{text-align:left;font-weight:600;color:#444;padding:2px 10px 2px 0;white-space:nowrap;vertical-align:top}.vb-kv td{padding:2px 0}",
    ".vb-warn{font-size:11.5px;font-weight:700;padding:1px 6px;border-radius:4px}.vb-warn.orange{background:#ffedd5;color:#9a3412}.vb-warn.red{background:#fee2e2;color:#b91c1c}",
    ".vb-note{font-size:12.5px;color:#444;margin:8px 0}.vb-welcome{padding:30px;text-align:center;color:#333}",
    ".vb-snaps{display:grid;gap:6px;margin:8px 0}.vb-snap{display:flex;gap:8px;align-items:center;background:#f6f8fb;border:1px solid #dde2ea;border-radius:6px;padding:6px 8px}.vb-snap span{flex:1}.vb-snap.cur{background:#eef6ee}",
    ".vb-vmw{display:flex;flex-direction:column;flex:1;background:#2b2b2b;min-height:0}",
    ".vb-mi{position:relative}.vb-mi>button{border:0;background:none;font:13px 'Segoe UI',sans-serif;cursor:pointer;padding:1px 4px;border-radius:3px}.vb-mi>button.on{background:#cfe3fb}",
    ".vb-dd{position:absolute;top:100%;left:0;z-index:20;background:#fff;border:1px solid #9aa4b2;box-shadow:0 6px 18px rgba(0,0,0,.25);min-width:270px;display:grid;padding:4px 0}.vb-dd.right{left:auto;right:0}",
    ".vb-ddi{border:0;background:none;text-align:left;padding:5px 14px;font:13px 'Segoe UI',sans-serif;cursor:pointer;color:#111}.vb-ddi:hover{background:#2b6cb0;color:#fff}.vb-ddi.off{color:#888;cursor:default}.vb-ddi.off:hover{background:none;color:#888}",
    ".vb-ddh{font-size:11px;color:#666;padding:6px 14px 2px;text-transform:uppercase;letter-spacing:.04em}",
    ".vb-crawl{background:#b91c1c;color:#fff;font-size:13px;padding:6px 10px}",
    ".vb-display{flex:1;display:flex;background:#000;min-height:430px;position:relative}.vb-display>*{flex:1}",
    ".vb-display.small{padding:24px 40px;background:#111}.vb-display.small>.ub-desk{max-width:640px;max-height:480px;margin:auto;font-size:11px}",
    ".vb-status{display:flex;gap:10px;justify-content:flex-end;padding:3px 10px;background:#e8e8e8;font-size:12px}.vb-hk{border:1px solid #aaa;padding:0 6px;border-radius:3px}",
    ".vt-black{background:#000;color:#ccc;font:14px/1.5 Consolas,monospace;padding:20px}.vb-blink{animation:vbb 1s steps(1) infinite}@keyframes vbb{50%{opacity:0}}",
    ".vt-help{margin-top:24px;padding:10px 12px;border:1px dashed #666;border-radius:6px;color:#ffd166;font:13px 'Segoe UI',sans-serif;max-width:640px}.vt-help b{color:#fff}",
    ".vt-grub{background:#000;color:#ddd;font:14px Consolas,monospace;padding:30px;display:flex;flex-direction:column;align-items:center;gap:14px}.vt-gm{border:1px solid #888;width:min(520px,90%);display:grid}",
    ".vt-gi{border:0;background:none;color:#ddd;text-align:left;font:14px Consolas,monospace;padding:4px 10px;cursor:pointer}.vt-gi.on,.vt-gi:hover{background:#ddd;color:#000}.vt-gh{color:#999;font-size:12px}",
    ".ub-inst{background:#2c001e;display:grid;place-items:center;padding:20px}.ub-card{background:#fafafa;color:#222;border-radius:12px;padding:22px 26px;width:min(560px,94%);box-shadow:0 10px 40px rgba(0,0,0,.4);font-family:Ubuntu,'Segoe UI',sans-serif}",
    ".ub-card h2{margin:0 0 10px;font-weight:500}.ub-card.err{border-top:6px solid #c01c28}.ub-steps{font-size:12px;color:#777;margin-bottom:6px}",
    ".ub-radio{display:flex;gap:10px;align-items:flex-start;border:1px solid #ddd;border-radius:8px;padding:8px 10px;margin:6px 0;cursor:pointer}.ub-radio.on{border-color:#E95420;background:#fff4ee}.ub-radio small{display:block;color:#666;font-size:12px}",
    ".ub-field{display:grid;grid-template-columns:150px 1fr;gap:10px;align-items:center;margin:6px 0;font-size:13px}.ub-field input,.ub-field select{padding:6px 8px;border:1px solid #bbb;border-radius:6px;font:inherit}",
    ".ub-check{display:flex;gap:8px;align-items:center}.ub-nav{display:flex;justify-content:space-between;gap:8px;margin-top:14px}",
    ".ub-btn{border:1px solid #c0bfbc;background:#fff;color:#222;border-radius:6px;padding:6px 14px;font:13px Ubuntu,'Segoe UI',sans-serif;cursor:pointer}.ub-btn.pri{background:#E95420;border-color:#c7451a;color:#fff}.ub-btn.danger{background:#c01c28;border-color:#a51d2d;color:#fff}.ub-btn.ghost{background:transparent}.ub-btn[disabled]{opacity:.45}",
    ".ub-err{color:#c01c28;font-size:13px;margin:8px 0}.ub-tip{font-size:12.5px;color:#555}.ub-rev th{text-align:left;padding:3px 14px 3px 0;color:#555;font-weight:500}",
    ".ub-prog{height:10px;background:#ddd;border-radius:6px;overflow:hidden}.ub-prog i{display:block;height:100%;background:#E95420;transition:width .2s}.ub-pct{font-size:12px;color:#666;margin:4px 0 0}",
    ".ub-login{background:radial-gradient(circle at 50% 30%,#5e2750,#2c001e 70%);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px}",
    ".ub-clock{font-size:46px;font-weight:300}.ub-user{display:grid;justify-items:center;gap:8px}.ub-ava{width:70px;height:70px;border-radius:50%;background:#E95420;display:grid;place-items:center;font-size:30px;color:#fff}",
    ".ub-pass,.ub-in{padding:8px 12px;border-radius:8px;border:1px solid #888;font:14px 'Segoe UI',sans-serif;min-width:220px}",
    ".ub-desk{display:flex;flex-direction:column;color:#222;font-family:Ubuntu,'Segoe UI',sans-serif;position:relative;font-size:13px}",
    ".ub-top{display:flex;align-items:center;background:#000;color:#fff;padding:3px 10px;font-size:12.5px}.ub-act,.ub-tray{border:0;background:none;color:#fff;cursor:pointer;border-radius:12px;padding:2px 10px;font:inherit}.ub-act:hover,.ub-tray:hover{background:#333}.ub-time{flex:1;text-align:center}",
    ".ub-main{display:flex;flex:1;min-height:0}.ub-dock{display:flex;flex-direction:column;gap:6px;padding:8px 6px;background:rgba(0,0,0,.55)}",
    ".ub-di{width:42px;height:42px;border-radius:10px;border:0;background:rgba(255,255,255,.08);font-size:22px;cursor:pointer;position:relative}.ub-di:hover{background:rgba(255,255,255,.22)}.ub-di.run::before{content:'';position:absolute;left:-5px;top:50%;width:4px;height:4px;border-radius:50%;background:var(--acc)}.ub-di.grid{margin-top:auto;color:#fff;font-size:12px}",
    ".ub-work{flex:1;position:relative;padding:12px;display:flex;flex-direction:column;min-width:0}",
    ".ub-win{flex:1;display:flex;flex-direction:column;background:#fafafa;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.45);overflow:hidden;min-height:0}",
    ".ub-desk.dark .ub-win{background:#242424;color:#eee}.ub-desk.dark .ub-side{background:#303030}.ub-desk.dark .ub-side button{color:#eee}.ub-desk.dark .ub-ic{color:#eee}.ub-desk.dark .ub-ftool,.ub-desk.dark .ub-wt{background:#303030;color:#eee}.ub-desk.dark .vb-kv th{color:#bbb}.ub-desk.dark .ub-app,.ub-desk.dark .ub-proc tr{background:#2e2e2e;color:#eee}",
    ".ub-desk.dark .ub-tr,.ub-desk.dark .ub-list button,.ub-desk.dark .ub-crumbs button,.ub-desk.dark .ub-tbn,.ub-desk.dark .ub-fs input,.ub-desk.dark .ub-big,.ub-desk.dark .ub-seg button,.ub-desk.dark .ub-btn:not(.pri):not(.danger),.ub-desk.dark .ub-url{background:#3a3a3a;color:#eee;border-color:#555}",
    ".ub-desk.dark .ub-selbar,.ub-desk.dark .ub-banner{background:#4a2f22;border-color:#7a4a33;color:#fde8dc}.ub-desk.dark .ub-banner.ok{background:#1f3d2c;border-color:#2f6b48;color:#d6f5e3}",
    ".ub-desk.dark .ub-empty,.ub-desk.dark .ub-tr small,.ub-desk.dark .ub-list small,.ub-desk.dark .ub-app small,.ub-desk.dark .ub-edt{color:#aaa}.ub-desk.dark .ub-ftool{border-color:#444}.ub-desk.dark .ub-proc th{border-color:#555}",
    ".ub-desk.dark .ub-proc tr.sel{background:var(--acc);color:#fff}",
    ".ub-desk.dark .ub-ic:hover{background:rgba(255,255,255,.08)}.ub-desk.dark .ub-ic.sel{color:#fff}.ub-desk.dark .ub-sw button.on{border-color:#fff}",
    ".ub-wt{display:flex;align-items:center;justify-content:space-between;padding:6px 10px;background:#ebebeb}.ub-x{border:0;background:#ddd;border-radius:50%;width:24px;height:24px;cursor:pointer}",
    ".ub-wtabs{display:flex;gap:4px;margin-bottom:6px;flex-wrap:wrap}.ub-wtabs button{border:0;border-radius:8px;padding:4px 10px;background:rgba(255,255,255,.75);cursor:pointer;font:12px Ubuntu,sans-serif}.ub-wtabs button.on{background:#fff;font-weight:700}",
    ".ub-wb{flex:1;overflow:auto;min-height:0}",
    ".ub-split{flex:1;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:10px;min-height:0}.ub-split .ub-files,.ub-split .ub-set{grid-template-columns:132px minmax(0,1fr)}",
    "@media(max-width:900px){.ub-split{grid-template-columns:1fr}}",
    ".ub-twin .ub-wb{overflow:hidden;display:flex}.ub-term{flex:1;display:flex;flex-direction:column;min-height:300px;background:#300a24}",
    ".ub-term .vt-scr{flex:1;height:auto;max-height:470px;min-height:0;font-size:13px;overflow-x:hidden}.ub-term .vt-log>div{white-space:pre-wrap;word-break:break-word}.ub-term .vt-in{min-width:120px}.ub-term .vt-scr .t{font-size:12.5px}",
    ".ub-tchips{margin-top:auto;display:flex;gap:4px;flex-wrap:wrap;align-items:center;padding:5px 8px;background:#2c2c2c}.ub-tchips button{border:0;border-radius:6px;padding:2px 8px;background:#444;color:#eee;cursor:pointer;font:12px 'Ubuntu Mono',Consolas,monospace}.ub-tchips span{margin-left:auto;color:#aaa;font-size:11px}",
    ".ub-tbusy{padding:4px 0}.ub-ic i{position:relative}.ub-lock{position:absolute;right:-6px;bottom:-4px;font-size:14px;font-style:normal}",
    ".ub-deb{grid-template-columns:1fr!important}.ub-tag{font-size:12px;padding:3px 8px;border-radius:8px;background:#eee;white-space:nowrap}.ub-tag.ok{background:#d6f5e3;color:#1f6b40;font-weight:700}",
    ".ub-perm{border-collapse:collapse;margin:10px 0;font-size:13px}.ub-perm th,.ub-perm td{border:1px solid #ddd;padding:5px 9px;text-align:center}.ub-perm th small{display:block;font-weight:400;color:#777;font-size:11px}.ub-perm tr th:first-child{text-align:left}.ub-perm input{width:18px;height:18px;cursor:pointer}.ub-perm td b{font-size:16px}",
    ".ub-pnum{font-size:14px}.ub-pnum code{background:#f1ecf9;padding:2px 6px;border-radius:5px;font-size:14px}",
    ".vb-dlg.wide{max-width:560px}.ub-arch{max-height:230px;overflow:auto;border:1px solid #ddd;border-radius:8px;padding:6px 10px;font:12.5px/1.6 'Ubuntu Mono',Consolas,monospace}.ub-arch small{float:right;color:#888}",
    ".ub-files,.ub-set{display:grid;grid-template-columns:190px minmax(0,1fr);height:100%;min-height:320px}",
    ".ub-side{background:#f0f0f0;padding:8px;display:grid;align-content:start;gap:2px}.ub-side button{border:0;background:none;text-align:left;padding:6px 8px;border-radius:6px;cursor:pointer;font:13px Ubuntu,'Segoe UI',sans-serif;color:#222}.ub-side button.on{background:var(--acc);color:#fff}",
    ".ub-fmain{display:flex;flex-direction:column;min-width:0}.ub-ftool{display:flex;gap:4px;align-items:center;padding:6px;background:#f6f6f6;border-bottom:1px solid #ddd}",
    ".ub-tbn{border:1px solid #d0d0d0;background:#fff;border-radius:6px;padding:3px 9px;cursor:pointer;font:13px sans-serif}.ub-tbn.on{background:var(--acc);color:#fff}",
    ".ub-path{flex:1;min-width:0;overflow:hidden}.ub-crumbs{display:flex;gap:2px;align-items:center;flex-wrap:wrap}.ub-crumbs button{border:0;background:#e8e8e8;border-radius:5px;padding:2px 7px;cursor:pointer;font:12.5px Ubuntu,sans-serif}.ub-crumbs i{opacity:.5}",
    ".ub-fs{padding:6px}.ub-fs input{width:100%;padding:6px 10px;border-radius:8px;border:1px solid #bbb;font:13px sans-serif;box-sizing:border-box}",
    ".ub-selbar{display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:6px 8px;background:#fff4ee;border-bottom:1px solid #f3c5ad;font-size:12.5px}",
    ".ub-fcont{padding:10px;overflow:auto}.ub-icons{display:flex;flex-wrap:wrap;gap:6px}",
    ".ub-ic{width:104px;border:1px solid transparent;background:none;border-radius:8px;padding:6px 4px;cursor:pointer;display:grid;justify-items:center;gap:3px;font:12px Ubuntu,sans-serif;color:#222;word-break:break-word}.ub-ic i{font-style:normal;font-size:34px}.ub-ic:hover{background:rgba(0,0,0,.06)}.ub-ic.sel{background:var(--acc);color:#fff}.ub-ic.hid{opacity:.6}.ub-ic small{opacity:.7}",
    ".ub-empty{color:#777;font-size:13px}.ub-list{display:grid;gap:3px}.ub-list button{border:0;background:#f2f2f2;text-align:left;border-radius:6px;padding:5px 8px;cursor:pointer;font:13px sans-serif}.ub-list small{color:#777}",
    ".ub-trash{display:grid;gap:4px;margin-bottom:10px}.ub-tr{display:flex;align-items:center;gap:8px;background:#f4f4f4;border-radius:6px;padding:5px 8px}.ub-tr span{flex:1}",
    ".ub-banner{background:#fff4ee;border:1px solid #f3c5ad;border-radius:8px;padding:8px 10px;margin-bottom:10px;font-size:13px;display:grid;gap:6px}.ub-banner.ok{background:#e6f7ee;border-color:#9fe0bd}",
    ".ub-ed{display:flex;flex-direction:column;height:100%}.ub-edt{font-size:12px;color:#777;padding:6px 10px;border-bottom:1px solid #ddd}.ub-ed pre{margin:0;padding:12px;font:13px/1.5 'Ubuntu Mono',Consolas,monospace;white-space:pre-wrap}",
    ".ub-appsplash{display:grid;justify-items:center;align-content:center;gap:4px;height:100%;padding:20px;text-align:center}.ub-appsplash div{font-size:64px}",
    ".ub-sbody{padding:12px 16px;overflow:auto}.ub-two{display:flex;gap:10px}.ub-big{flex:1;border:2px solid #ccc;border-radius:10px;padding:14px;background:#fff;cursor:pointer;font:14px sans-serif}.ub-big.on{border-color:var(--acc)}",
    ".ub-sw{display:flex;gap:8px;flex-wrap:wrap}.ub-sw button{width:30px;height:30px;border-radius:50%;border:3px solid transparent;cursor:pointer}.ub-sw button.on{border-color:#222}.ub-sw.wall button{width:70px;height:44px;border-radius:8px}",
    ".ub-logo{font-size:30px;color:#E95420;font-weight:300;margin:4px 0 10px}.ub-userrow{display:flex;gap:12px;align-items:center}",
    ".ub-appc{padding:12px}.ub-apps{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:8px}.ub-app{display:grid;grid-template-columns:40px 1fr auto;gap:8px;align-items:center;background:#f3f3f3;border-radius:10px;padding:8px}.ub-app i{font-style:normal;font-size:30px}.ub-app small{display:block;color:#666;font-size:12px}.ub-mini{width:110px}",
    ".ub-sm{padding:10px}.ub-seg{display:flex;gap:4px;margin-bottom:10px}.ub-seg button{border:1px solid #ccc;background:#fff;border-radius:6px;padding:4px 10px;cursor:pointer;font:13px sans-serif}.ub-seg button.on{background:var(--acc);color:#fff;border-color:var(--acc)}",
    ".ub-proc{width:100%;border-collapse:collapse;font-size:12.5px}.ub-proc th{text-align:left;border-bottom:1px solid #ccc;padding:4px}.ub-proc td{padding:4px}.ub-proc tr[data-a]{cursor:pointer}.ub-proc tr.sel{background:var(--acc);color:#fff}.ub-proc tr.frozen td:first-child{color:#c01c28}.ub-proc tr.sel.frozen td:first-child{color:#fff}",
    ".ub-bar{display:grid;grid-template-columns:50px 1fr 120px;gap:8px;align-items:center;font-size:12px;margin:4px 0}.ub-bar i{height:10px;background:#ddd;border-radius:5px;overflow:hidden}.ub-bar b{display:block;height:100%;background:var(--acc)}",
    ".ub-ff{display:flex;flex-direction:column;height:100%}.ub-url{background:#f0f0f4;padding:6px 10px;font-size:12px;border-bottom:1px solid #ddd}.ub-page{padding:16px}",
    ".ub-ov{position:absolute;inset:0;background:rgba(20,20,20,.86);backdrop-filter:blur(3px);display:flex;flex-direction:column;align-items:center;padding:16px;gap:12px;z-index:5;overflow:auto}",
    ".ub-search{width:min(380px,90%);padding:8px 14px;border-radius:20px;border:0;font:14px sans-serif}.ub-grid{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:620px}",
    ".ub-gi{position:relative}.ub-gi>button:first-child{width:110px;border:0;background:none;color:#fff;display:grid;justify-items:center;gap:4px;padding:8px;border-radius:10px;cursor:pointer;font:12px sans-serif}.ub-gi>button:first-child:hover{background:rgba(255,255,255,.12)}.ub-gi i{font-style:normal;font-size:36px}",
    ".ub-pin{position:absolute;top:2px;right:6px;border:0;background:none;cursor:pointer;opacity:.35;font-size:12px}.ub-pin.on{opacity:1}.ub-ovh{color:#ccc;font-size:12px;text-align:center}",
    ".ub-sysm{position:absolute;top:26px;right:8px;background:#fafafa;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.4);padding:10px;display:grid;gap:2px;min-width:200px;z-index:6}.ub-mi{border:0;background:none;text-align:left;padding:6px 10px;border-radius:6px;cursor:pointer;font:13px sans-serif}.ub-mi:hover{background:#eee}",
    ".vb-modal{position:absolute;inset:0;background:rgba(0,0,0,.45);display:grid;place-items:center;z-index:30;padding:12px}",
    ".vb-dlg{background:#f3f4f6;color:#111;border:1px solid #8a94a3;border-radius:8px;box-shadow:0 12px 40px rgba(0,0,0,.4);padding:14px 18px;width:min(460px,96%);font:13px 'Segoe UI',sans-serif;max-height:94%;overflow:auto}.vb-dlg.wide{width:min(620px,96%)}",
    ".vb-dlg h3{margin:0 0 10px;color:#0f3d6e}.vb-dlg h3 small{color:#777;font-weight:400}.vb-dlg.err h3{color:#b91c1c}.vb-dlg pre{white-space:pre-wrap;background:#fff;border:1px solid #ddd;padding:8px;font:12px Consolas,monospace}.vb-dlg.ub{background:#fafafa;border-radius:14px}",
    ".vb-dnav{display:flex;justify-content:flex-end;gap:8px;margin-top:12px}",
    ".vb-f{display:grid;grid-template-columns:120px 1fr;gap:8px;align-items:center;margin:6px 0}.vb-f input,.vb-f select{padding:4px 6px;border:1px solid #8a94a3;border-radius:3px;font:inherit;min-width:0}",
    ".vb-chk{display:flex;gap:6px;align-items:center;margin:6px 0}",
    ".vb-slider{display:grid;grid-template-columns:1fr 90px;gap:4px 10px;align-items:center}.vb-slider input{width:100%}.vb-slider b{font-size:13px}.vb-slider b.green{color:#15803d}.vb-slider b.orange{color:#c2410c}.vb-slider b.red{color:#b91c1c}",
    ".vb-scale{display:flex;height:5px;border-radius:3px;overflow:hidden}.vb-scale i.green{background:#22c55e}.vb-scale i.orange{background:#f59e0b}.vb-scale i.red{background:#ef4444}.vb-sl{grid-column:1;display:flex;justify-content:space-between;font-size:11px;color:#666}",
    ".vb-settabs{display:flex;gap:4px;margin-bottom:8px}.vb-settabs button{border:1px solid #b6c0cc;background:#fff;border-radius:4px;padding:4px 10px;cursor:pointer;font:13px 'Segoe UI',sans-serif}.vb-settabs button.on{background:#cfe3fb;border-color:#7fb0ea}",
    ".vb-dlg fieldset{border:0;padding:0;margin:0}.vb-tree{background:#fff;border:1px solid #d0d4da;padding:8px;line-height:1.9}",
    ".vb-bios{width:min(640px,98%);background:#0000aa;color:#fff;font:14px Consolas,monospace;border:3px double #ccc}.vb-bt{background:#00aaaa;color:#000;padding:4px 10px}.vb-bm{padding:16px;min-height:200px}.vb-bh{color:#ffff55;margin-bottom:10px}",
    ".vb-brow{display:flex;justify-content:space-between;padding:4px 0}.vb-brow.off{color:#aaa}.vb-bv{border:0;background:#fff;color:#0000aa;font:14px Consolas,monospace;padding:1px 8px;cursor:pointer}.vb-bv:hover{background:#ffff55}",
    ".vb-bhint{color:#aaf;font-size:12px;margin-top:16px}.vb-bf{display:flex;gap:10px;padding:8px 10px;background:#00aaaa}",
    ".w-setup{background:linear-gradient(135deg,#0b3d91,#1a73e8);display:grid;place-items:center;padding:20px}.w-card{background:#fff;color:#111;width:min(560px,94%);padding:22px 26px;border-radius:8px;font:14px 'Segoe UI',sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.35)}",
    ".w-card h2{margin:0 0 10px;font-weight:400}.w-card h3{margin:6px 0;color:#b91c1c}.w-help{background:#fff7e6;border:1px solid #f5c26b;border-radius:6px;padding:8px 12px;margin-top:10px;font-size:13px}.w-help ul{margin:6px 0 6px 18px;padding:0}",
    ".w-lic{height:90px;overflow:auto;border:1px solid #ccc;padding:8px;font-size:12px;margin-bottom:8px;background:#fafafa}",
    ".w-btn{border:1px solid #0b57d0;background:#0b57d0;color:#fff;border-radius:4px;padding:6px 16px;font:13px 'Segoe UI',sans-serif;cursor:pointer}",
    ".w-lock{background:linear-gradient(160deg,#0f2b5b,#2563eb 60%,#60a5fa);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px}.ub-ava.w{background:#2563eb;border:3px solid #fff}",
    ".w-desk{position:relative;background:radial-gradient(circle at 50% 120%,#7dd3fc,#2563eb 45%,#0b1f4d 90%);display:flex;flex-direction:column;justify-content:flex-end;min-height:430px}",
    ".w-bar{display:flex;justify-content:center;gap:6px;background:rgba(243,244,246,.85);padding:5px}.w-tb{border:0;background:none;border-radius:6px;width:40px;height:36px;display:grid;place-items:center;font-size:20px;cursor:pointer}.w-tb:hover{background:rgba(0,0,0,.08)}",
    ".w-start{position:absolute;bottom:52px;left:50%;transform:translateX(-50%);width:min(460px,90%);background:rgba(243,244,246,.97);border-radius:10px;padding:16px;box-shadow:0 10px 30px rgba(0,0,0,.4);font:13px 'Segoe UI',sans-serif;color:#111}",
    ".w-pins{display:flex;gap:10px;flex-wrap:wrap;margin:10px 0}.w-pin{border:0;background:none;border-radius:8px;padding:8px;width:80px;text-align:center;font:12px 'Segoe UI',sans-serif;cursor:pointer;font-size:12px}.w-pin:hover{background:rgba(0,0,0,.06)}.w-sb{display:flex;justify-content:space-between;align-items:center;border-top:1px solid #ddd;padding-top:8px}",
    ".w-win{position:absolute;inset:16px 16px 60px;background:#f3f3f3;color:#111;border-radius:8px;box-shadow:0 10px 30px rgba(0,0,0,.4);display:flex;flex-direction:column;font:13px 'Segoe UI',sans-serif}.w-wt{display:flex;justify-content:space-between;align-items:center;padding:6px 10px}.w-wb{padding:6px 18px;overflow:auto}",
    ".ub-dicons{display:flex;flex-direction:column;flex-wrap:wrap;align-content:flex-end;gap:6px;height:100%}.ub-dic{width:96px;border:1px solid transparent;background:none;color:#fff;border-radius:8px;padding:6px 4px;cursor:pointer;display:grid;justify-items:center;gap:3px;font:12px Ubuntu,sans-serif;text-shadow:0 1px 3px #000;word-break:break-word}.ub-dic i{font-style:normal;font-size:34px}.ub-dic:hover{background:rgba(255,255,255,.15);border-color:rgba(255,255,255,.3)}",
    ".ub-ulist{display:grid;gap:8px;min-width:240px}.ub-ulist button{display:flex;gap:10px;align-items:center;border:0;background:rgba(255,255,255,.12);color:#fff;border-radius:12px;padding:8px 12px;cursor:pointer;font:15px Ubuntu,sans-serif}.ub-ulist button:hover{background:rgba(255,255,255,.22)}",
    ".ub-login .ub-btn.ghost{color:#fff;border-color:rgba(255,255,255,.45)}",
    ".ub-ava.sm{width:34px;height:34px;font-size:16px;flex:0 0 34px}.ub-userrow{margin:8px 0}",
    ".ub-notif{background:#fff4e5;color:#7a3e00;border:1px solid #f0b76b;border-radius:10px;padding:6px 10px;margin-bottom:8px;display:flex;gap:8px;align-items:center;font-size:12.5px}",
    ".vb-toast{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);background:#1d1b2f;color:#fff;padding:8px 36px 8px 14px;border-radius:10px;font-size:13px;max-width:88%;z-index:40;box-shadow:0 6px 20px rgba(0,0,0,.35)}.vb-toast button{position:absolute;right:6px;top:6px;border:0;background:none;color:#fff;cursor:pointer}"
  ].join("\n");
  document.head.appendChild(css);
})();
