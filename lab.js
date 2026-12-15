/*
  ΕΡΓΑΣΤΗΡΙΟ ΛΣ — ασκήσεις ανά εργαστήριο (κουίζ, αποστολές στο τερματικό, διαγράμματα Gantt)
  και ελεύθερος εξομοιωτής Γραμμής εντολών (Windows) και Τερματικού (Linux) με αποστολές.
  Όλα τρέχουν μέσα στον browser: τίποτα δεν αγγίζει τον πραγματικό υπολογιστή του μαθητή.

  Νέο εργαστήριο ή άσκηση: δες τη λίστα LESSONS πιο κάτω (οδηγίες ακριβώς από πάνω της).
  Αποστολές του ελεύθερου τερματικού: λίστες MISSIONS.windows / MISSIONS.linux.
  Κάθε αποστολή: id (μοναδικό), ico, title, desc, hint (η εντολή-βοήθεια), check (πότε θεωρείται ολοκληρωμένη).
*/
(function () {
  "use strict";

  var XP = 15;
  var USER = "mathitis";

  // ================= βοηθητικά =================
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function rep(ch, n) { return n > 0 ? new Array(n + 1).join(ch) : ""; }
  function pad(s, n) { s = String(s); return s.length >= n ? s : s + rep(" ", n - s.length); }
  function lpad(s, n) { s = String(s); return s.length >= n ? s : rep(" ", n - s.length) + s; }
  function commas(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function unq(s) { return s && s.length > 1 && /^(".*"|'.*')$/.test(s) ? s.slice(1, -1) : s; }
  function tokens(s) { return s.match(/"[^"]*"|'[^']*'|\S+/g) || []; }
  function bytes(s) { try { return new Blob([s]).size; } catch (e) { return s.length; } }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function has(args, f) { f = f.toLowerCase(); return args.some(function (a) { return a.toLowerCase() === f; }); }
  function glob(p) { return new RegExp("^" + p.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$", "i"); }

  var NOW = function () { return new Date(); };
  var BOOT = new Date(Date.now() - (2 * 60 + 14) * 60000);
  var OLD = new Date(2026, 9, 6, 10, 15);
  var EN_M = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  var EN_D = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  var GR_D = ["Κυρ","Δευ","Τρι","Τετ","Πεμ","Παρ","Σαβ"];
  function wdate(d) { return two(d.getDate()) + "/" + two(d.getMonth() + 1) + "/" + d.getFullYear() + "  " + two(d.getHours()) + ":" + two(d.getMinutes()); }
  function ldate(d) { d = d ? new Date(d) : OLD; return EN_M[d.getMonth()] + " " + lpad(d.getDate(), 2) + " " + two(d.getHours()) + ":" + two(d.getMinutes()); }
  function hms(d) { return two(d.getHours()) + ":" + two(d.getMinutes()) + ":" + two(d.getSeconds()); }
  function upFor() { var m = Math.floor((Date.now() - BOOT) / 60000); return Math.floor(m / 60) + ":" + two(m % 60); }

  // γραμμές εξόδου: string | {c: κλάση, s: κείμενο} | {h: html, s: κείμενο}
  function E(s) { return { c: "e", s: s }; }      // σφάλμα
  function T(s) { return { c: "t", s: "💡 " + s }; } // tip στα ελληνικά
  function G(s) { return { c: "g", s: s }; }      // επιτυχία
  function plain(it) { return typeof it === "string" ? it : it.s; }

  // ================= σύστημα αρχείων =================
  function D(c) { return { t: "d", c: c || {}, m: OLD }; }
  function F(x, sz) { return { t: "f", x: x || "", sz: sz, m: OLD }; }
  function fsize(n) { return n.t === "d" ? 4096 : n.sz != null ? n.sz : bytes(n.x); }

  function hid(n) { n.a = { h: true }; return n; }
  // τα «σκουπίδια» του %TEMP% (Εργαστήριο 7) · lock = το χρησιμοποιεί πρόγραμμα, δεν σβήνεται
  function TEMP_FILES() {
    function T_(sz, lock) { var f = F("", sz); if (lock) f.lock = 1; return f; }
    return { "~DF8C2A.tmp": T_(1048576), "setup_7f3a.tmp": T_(268435456), "vscode_update.exe": T_(98566144), "Teams_cache.dat": T_(524288000),
      "msedge_crash.dmp": T_(734003200), "gpu_cache.bin": T_(805306368), "wct4A2.tmp": T_(2097152), "dxsetup.log": T_(40960),
      "chrome_installer.log": T_(524288), "~WRS0001.tmp": T_(65536, 1), "MpCmdRun.log": T_(131072, 1), "7zS4A21": D({ "setup.ini": F("[setup]\n") }) };
  }
  var DISK_SIZE = 255362215936, DISK_FREE = 18740224000;   // δίσκος C: 237 GB με μόλις 17,4 GB ελεύθερα
  // εφαρμογές για το winget: id, όνομα, έκδοση, διαθέσιμη (για αναβάθμιση), εκδότης, φάκελος, αρχεία
  var WINGET = [
    ["7zip.7zip", "7-Zip", "24.08", "", "Igor Pavlov", "7-Zip", ["7z.exe", "7zFM.exe", "7-zip.dll"], "https://www.7-zip.org/a/7z2408-x64.exe", "1.56 MB"],
    ["VideoLAN.VLC", "VLC media player", "3.0.21", "", "VideoLAN", "VideoLAN\\VLC", ["vlc.exe"], "https://get.videolan.org/vlc/3.0.21/win64/vlc-3.0.21-win64.exe", "42.1 MB"],
    ["Notepad++.Notepad++", "Notepad++", "8.7.1", "", "Notepad++ Team", "Notepad++", ["notepad++.exe"], "https://github.com/notepad-plus-plus/notepad-plus-plus/releases/download/v8.7.1/npp.8.7.1.Installer.x64.exe", "5.47 MB"],
    ["GIMP.GIMP", "GIMP", "2.10.38", "", "The GIMP Team", "GIMP 2", ["bin\\gimp-2.10.exe"], "https://download.gimp.org/gimp/v2.10/windows/gimp-2.10.38-setup.exe", "312 MB"],
    ["Mozilla.Firefox", "Mozilla Firefox", "132.0.1", "", "Mozilla", "Mozilla Firefox", ["firefox.exe"], "https://download.mozilla.org/?product=firefox-132.0.1-msi-SSL&os=win64", "60.2 MB"]
  ];
  function winApps() {   // ήδη εγκατεστημένες: [id, όνομα, έκδοση, διαθέσιμη αναβάθμιση]
    return [["Google.Chrome", "Google Chrome", "130.0.6723.117", "131.0.6778.86"], ["Microsoft.Edge", "Microsoft Edge", "130.0.2849.80", ""],
      ["Microsoft.VisualStudioCode", "Microsoft Visual Studio Code", "1.94.2", "1.95.2"], ["Spotify.Spotify", "Spotify", "1.2.48.405", ""], ["Discord.Discord", "Discord", "1.0.9171", "1.0.9172"]];
  }
  function winServices() {
    return { audiosrv: ["Windows Audio", "STOPPED"], spooler: ["Print Spooler", "RUNNING"], wuauserv: ["Windows Update", "RUNNING"],
      windefend: ["Microsoft Defender Antivirus Service", "RUNNING"], dhcp: ["DHCP Client", "RUNNING"], themes: ["Themes", "RUNNING"] };
  }
  var STARTUP = [["OneDrive", '"C:\\Users\\' + USER + '\\AppData\\Local\\Microsoft\\OneDrive\\OneDrive.exe" /background'],
    ["Spotify", '"C:\\Users\\' + USER + '\\AppData\\Roaming\\Spotify\\Spotify.exe" --autostart --minimized'],
    ["Discord", '"C:\\Users\\' + USER + '\\AppData\\Local\\Discord\\Update.exe" --processStart Discord.exe'],
    ["Teams", '"C:\\Users\\' + USER + '\\AppData\\Local\\Microsoft\\Teams\\Update.exe" --processStart "Teams.exe"'],
    ["SecurityHealth", "%windir%\\system32\\SecurityHealthSystray.exe"]];
  var POWER = [["381b4222-f694-41f0-9685-ff5bb260df2e", "Balanced", "SCHEME_BALANCED"], ["8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c", "High performance", "SCHEME_MIN"],
    ["a1841308-3541-4fab-bc81-f71556f20b4a", "Power saver", "SCHEME_MAX"]];

  function winFS() {
    return D({
      "Program Files": D({ "Google": D({ "Chrome": D({ "chrome.exe": F("", 2874368) }) }), "Microsoft VS Code": D({ "Code.exe": F("", 158392320) }) }),
      "Users": D({
        "mathitis": D({
          "Desktop": D({ "ergasia.txt": F("Εργασία: Γράψε 3 λειτουργικά συστήματα για κινητά.\n"), "Chrome.lnk": F("", 2312) }),
          "Documents": D({ "sxolio.txt": F("Το ΛΣ είναι ο «μεσάζων» ανάμεσα στον χρήστη, τις εφαρμογές και το υλικό.\n"), "programma.txt": F("Τρίτη 16:25-18:50  Σύγχρονα Λειτουργικά Συστήματα\n") }),
          "Downloads": D({ "setup.exe": F("", 4194304), "foto.jpg": F("", 245760) }),
          "Music": D(), "Pictures": D({ "diakopes.png": F("", 1048576) }),
          "AppData": hid(D({ "Local": D({ "Temp": D(TEMP_FILES()) }), "Roaming": D() }))   // κρυφός, όπως στα αληθινά Windows
        }),
        "Public": D()
      }),
      "Windows": D({ "System32": D({ "cmd.exe": F("", 323584), "notepad.exe": F("", 360448), "calc.exe": F("", 28672), "taskmgr.exe": F("", 1527808) }), "explorer.exe": F("", 5517312) })
    });
  }

  var OS_RELEASE = 'PRETTY_NAME="Ubuntu 24.04.1 LTS"\nNAME="Ubuntu"\nVERSION_ID="24.04"\nVERSION="24.04.1 LTS (Noble Numbat)"\nVERSION_CODENAME=noble\nID=ubuntu\nID_LIKE=debian\nHOME_URL="https://www.ubuntu.com/"\n';
  function lnxFS() {
    return D({
      "bin": D({ "bash": F("", 1446024), "ls": F("", 142312), "cat": F("", 39432), "ps": F("", 137688) }),
      "etc": D({ "os-release": F(OS_RELEASE), "hostname": F("saek-pc\n"), "passwd": F("root:x:0:0:root:/root:/bin/bash\nmathitis:x:1000:1000:Mathitis:/home/mathitis:/bin/bash\n"),
        // οι κωδικοί (κρυπτογραφημένοι): μόνο ο root και η ομάδα shadow τους διαβάζουν
        "shadow": (function () { var f = F("root:*:19962:0:99999:7:::\nmathitis:$y$j9T$3kL0x9Qe1mZp7.Vt1oQ0V.$Gq8yZ0mJ6c4f0wq2R9sZbV3nP7cUuJm2kHd6xYtLr1B:20423:0:99999:7:::\n"); f.mode = oct("640"); f.grp = "shadow"; return f; })() }),
      "home": D({ "mathitis": D({
        ".bashrc": F("# ~/.bashrc\nalias ll='ls -l'\n"),
        "Desktop": D({ "ergasia.txt": F("Εργασία: Γράψε 3 διανομές Linux.\n") }),
        "Documents": D({ "sxolio.txt": F("Το ΛΣ είναι ο «μεσάζων» ανάμεσα στον χρήστη, τις εφαρμογές και το υλικό.\n"), "programma.txt": F("Τρίτη 16:25-18:50  Σύγχρονα Λειτουργικά Συστήματα\n") }),
        "Downloads": D({ "eikona.png": F("", 245760) }), "Music": D(), "Pictures": D()
      }) }),
      "boot": D({ "vmlinuz-6.8.0-45-generic": F("", 14946696), "initrd.img-6.8.0-45-generic": F("", 71303168) }),
      "dev": D({ "null": F(""), "sda": F(""), "sda1": F(""), "sda2": F(""), "tty": F(""), "urandom": F("") }),
      "media": D(), "opt": D(), "sbin": D({ "reboot": F("", 35328), "shutdown": F("", 35328) }),
      "proc": D({ "cpuinfo": F("processor\t: 0\nvendor_id\t: GenuineIntel\nmodel name\t: 11th Gen Intel(R) Core(TM) i5-11500 @ 2.70GHz\ncpu cores\t: 6\n"), "version": F("Linux version 6.8.0-45-generic (gcc 13.2.0) #45-Ubuntu SMP PREEMPT_DYNAMIC\n") }),
      "root": D(), "tmp": D(), "usr": D({ "bin": D(), "share": D() }),
      "var": D({ "log": D({ "syslog": F("Oct  6 10:15:01 saek-pc systemd[1]: Started Daily apt download activities.\n") }) })
    });
  }

  function child(node, name, ci) {
    if (!node || node.t !== "d") return null;
    if (Object.prototype.hasOwnProperty.call(node.c, name)) return { k: name, n: node.c[name] };
    if (ci) { var l = name.toLowerCase(); for (var k in node.c) if (k.toLowerCase() === l) return { k: k, n: node.c[k] }; }
    return null;
  }
  function at(s, arr) {
    var n = s.root, real = [];
    for (var i = 0; i < arr.length; i++) { var r = child(n, arr[i], s.win); if (!r) return null; n = r.n; real.push(r.k); }
    return { n: n, p: real };
  }
  function resolve(s, p) {
    var base, parts;
    p = unq(p);
    if (s.win) {
      p = p.replace(/\//g, "\\");
      if (/^[a-z]:\\?/i.test(p)) { base = []; p = p.replace(/^[a-z]:\\?/i, ""); }
      else if (p[0] === "\\") { base = []; p = p.slice(1); }
      else base = s.cwd.slice();
      parts = p.split("\\");
    } else {
      if (p === "~" || p.indexOf("~/") === 0) { base = s.home.slice(); p = p.slice(1).replace(/^\//, ""); }
      else if (p[0] === "/") { base = []; p = p.slice(1); }
      else base = s.cwd.slice();
      parts = p.split("/");
    }
    parts.forEach(function (x) { if (!x || x === ".") return; if (x === "..") { base.pop(); return; } base.push(x); });
    return base;
  }
  function canWrite(s, arr) {
    if (!s.win) {   // Linux: τα δικαιώματα (w στο αρχείο, ή στον φάκελο όπου θα μπει το νέο)
      var r = at(s, arr);
      if (r && r.n.t === "f") return !lAccess(s, r.p, 2);
      var k = arr.length - 1;
      while (k > 0 && !at(s, arr.slice(0, k))) k--;
      return !lAccess(s, at(s, arr.slice(0, k)).p, 2);
    }
    for (var i = 0; i < s.home.length; i++) if (!arr[i] || arr[i].toLowerCase() !== s.home[i].toLowerCase()) return false;
    return true;
  }
  function findDirs(s, name) {
    var hits = [], low = name.toLowerCase();
    (function walk(n, path) {
      if (path.length > 6 || path[0] === "root" || path[0] === "proc") return;
      Object.keys(n.c).forEach(function (k) {
        var c = n.c[k];
        if (c.t !== "d") return;
        if (s.win ? k.toLowerCase() === low : k === name) hits.push(path.concat(k));
        walk(c, path.concat(k));
      });
    })(s.root, []);
    // πρώτα όσα είναι μέσα στο «σπίτι» του χρήστη
    return hits.sort(function (a, b) { return (isInside(b, s.home) ? 1 : 0) - (isInside(a, s.home) ? 1 : 0) || a.length - b.length; });
  }
  function cdHelp(s, p) {
    var name = unq(p).replace(/[\\/]+$/, "").split(/[\\/]/).pop();
    var where = s.win ? pathStr(s, s.cwd) : "/" + s.cwd.join("/");
    var hits = name && name !== ".." ? findDirs(s, name) : [];
    if (hits.length) {
      var full = s.win ? pathStr(s, hits[0]) : (isInside(hits[0], s.home) ? "~/" + hits[0].slice(s.home.length).join("/") : "/" + hits[0].join("/"));
      return T("Εδώ (" + where + ") δεν υπάρχει φάκελος «" + name + "». Βρίσκεται στο " + (s.win ? full : full.replace(/^~/, "/home/" + USER)) + " → δοκίμασε: cd " + (/\s/.test(full) ? '"' + full + '"' : full));
    }
    return T("Δεν υπάρχει φάκελος «" + name + "» εδώ (" + where + "). Γράψε " + (s.win ? "dir" : "ls") + " για να δεις τι υπάρχει." + (s.win ? " Για να γυρίσεις στον φάκελό σου: cd %USERPROFILE%" : " Για να γυρίσεις στο σπίτι σου: cd"));
  }
  function pathStr(s, arr) { return s.win ? "C:\\" + arr.join("\\") : "/" + arr.join("/"); }
  function parentOf(s, arr) { var r = at(s, arr.slice(0, -1)); return r && r.n.t === "d" ? r : null; }
  function isInside(a, b) { // είναι ο a μέσα στον b (ή ίδιος);
    if (b.length > a.length) return false;
    for (var i = 0; i < b.length; i++) if (a[i].toLowerCase() !== b[i].toLowerCase()) return false;
    return true;
  }

  // ================= διεργασίες =================
  function winProcs() {
    var list = [], pid = 4;
    function P(name, mem, sess, extra) {
      var p = { pid: pid, name: name, mem: mem, sess: sess, status: "Running", prio: 8 };
      for (var k in extra) p[k] = extra[k];
      list.push(p); pid += 4 * rnd(20, 260);
    }
    P("System", 144, 0, { crit: 1 }); P("Registry", 86420, 0, { crit: 1 }); P("smss.exe", 1280, 0, { crit: 1, prio: 11 });
    P("csrss.exe", 6012, 0, { crit: 1, prio: 13 }); P("wininit.exe", 7036, 0, { crit: 1, prio: 13 }); P("csrss.exe", 7744, 1, { crit: 1, prio: 13 });
    P("services.exe", 11320, 0, { crit: 1 }); P("lsass.exe", 25008, 0, { crit: 1 });
    for (var i = 0; i < 5; i++) P("svchost.exe", rnd(6000, 32000), 0, { crit: 1 });
    P("explorer.exe", 182344, 1); P("SearchHost.exe", 98112, 1);
    for (i = 0; i < 12; i++) P("chrome.exe", i === 0 ? 312540 : rnd(28000, 240000), 1);
    for (i = 0; i < 3; i++) P("Code.exe", rnd(60000, 210000), 1);
    P("Spotify.exe", 156200, 1); P("Spotify.exe", 48300, 1); P("Discord.exe", 214880, 1);
    P("paixnidi.exe", 1845320, 1, { status: "Not Responding", stuck: 1 });
    P("cmd.exe", 5120, 1, { self: 1 }); P("conhost.exe", 18240, 1, { self: 1 });
    return { list: list, next: pid };
  }
  function lnxProcs() {
    var list = [], pid = 1;
    function P(user, name, cmd, cpu, mem, rss, extra) {
      var p = { pid: pid, user: user, name: name, cmd: cmd, cpu: cpu, mem: mem, rss: rss, vsz: Math.round(rss * 2.7) + 1024, stat: "S", tty: "?", start: "08:01", time: "0:0" + rnd(0, 9), ni: 0 };
      for (var k in extra) p[k] = extra[k];
      list.push(p); pid = pid < 3 ? pid + 1 : pid + rnd(3, 400);
    }
    P("root", "systemd", "/sbin/init splash", 0.0, 0.1, 13120, { stat: "Ss", crit: 1 });
    P("root", "kthreadd", "[kthreadd]", 0.0, 0.0, 0, { crit: 1 });
    P("root", "systemd-journal", "/usr/lib/systemd/systemd-journald", 0.0, 0.2, 31220, { stat: "Ss", crit: 1 });
    P("root", "NetworkManager", "/usr/sbin/NetworkManager --no-daemon", 0.0, 0.1, 21300, { stat: "Ssl", crit: 1 });
    P("root", "kworker/0:1H", "[kworker/0:1H-kblockd]", 0.0, 0.0, 0, { stat: "I<", crit: 1, ni: -20 });
    P(USER, "systemd", "/usr/lib/systemd/systemd --user", 0.0, 0.1, 12900, { stat: "Ss" });
    P(USER, "gnome-shell", "/usr/bin/gnome-shell", 2.1, 2.4, 389120, { stat: "Ssl" });
    P(USER, "firefox", "/usr/lib/firefox/firefox", 4.8, 3.1, 502340, { stat: "Sl" });
    for (var i = 0; i < 5; i++) P(USER, "firefox", "/usr/lib/firefox/firefox -contentproc -childID " + (i + 1) + " tab", +(Math.random() * 2).toFixed(1), +(0.6 + Math.random() * 1.4).toFixed(1), rnd(90000, 230000), { stat: "Sl" });
    for (i = 0; i < 3; i++) P(USER, "code", "/usr/share/code/code" + (i ? " --type=renderer" : ""), +(Math.random() * 1.5).toFixed(1), +(0.5 + Math.random()).toFixed(1), rnd(80000, 180000), { stat: "Sl" });
    P(USER, "spotify", "/snap/spotify/80/usr/share/spotify/spotify", 0.9, 1.2, 196400, { stat: "Sl" });
    P(USER, "tracker-miner", "/usr/libexec/tracker-miner-fs-3", 0.3, 0.6, 61200, { stat: "SNl", ni: 19 });
    P(USER, "paixnidi", "./paixnidi --level 7", 99.7, 11.4, 1845320, { stat: "R", stuck: 1, start: "09:42", time: "41:07" });
    P(USER, "bash", "bash", 0.0, 0.0, 5400, { stat: "Ss", tty: "pts/0", self: 1, start: "10:12" });
    return { list: list, next: pid };
  }
  function launch(s, name, extra) {
    var p = s.win
      ? { pid: s.procs.next, name: name, mem: rnd(12000, 90000), sess: 1, status: "Running", prio: 8 }
      : { pid: s.procs.next, user: USER, name: name, cmd: "/usr/bin/" + name, cpu: +(Math.random() * 3).toFixed(1), mem: +(0.3 + Math.random()).toFixed(1), rss: rnd(40000, 160000), stat: "Sl", tty: "pts/0", start: hms(NOW()).slice(0, 5), time: "0:00", ni: 0 };
    if (!s.win) p.vsz = p.rss * 3;
    for (var k in extra) p[k] = extra[k];
    s.procs.list.push(p); s.procs.next += s.win ? 4 * rnd(20, 200) : rnd(2, 60);
    return p;
  }
  function kill(s, p) { s.procs.list = s.procs.list.filter(function (x) { return x !== p; }); }
  function procNamed(s, n) { return s.procs.list.some(function (p) { return p.name.toLowerCase() === n; }); }

  // ================= WINDOWS =================
  var WIN_HELP = [
    ["ASSOC", "Ποιο είδος αρχείου είναι κάθε κατάληξη", "assoc .txt  ·  assoc .zip"],
    ["ATTRIB", "Δείχνει ή αλλάζει χαρακτηριστικά αρχείου (+R μόνο ανάγνωση, +H κρυφό, - για να βγει)", "attrib  ·  attrib +h mystiko.txt  ·  attrib -h -r mystiko.txt"],
    ["CALL", "Τρέχει ένα αρχείο δέσμης (.bat)", "call site.bat  (ή σκέτο: site)"],
    ["CHKDSK", "Ελέγχει τον δίσκο για λάθη (θέλει διαχειριστή)", "chkdsk"],
    ["CD", "Δείχνει ή αλλάζει τον τρέχοντα φάκελο", "cd Desktop  ·  cd ..  ·  cd \\"],
    ["CLS", "Καθαρίζει την οθόνη", "cls"],
    ["COLOR", "Αλλάζει χρώματα (φόντο + γράμματα)", "color 0a"],
    ["COPY", "Αντιγράφει αρχείο", "copy ergasia.txt antigrafo.txt"],
    ["DATE", "Δείχνει την ημερομηνία", "date /t"],
    ["DEL", "Διαγράφει αρχείο", "del hello.txt"],
    ["DIR", "Δείχνει τα αρχεία και τους φακέλους (/A και τα κρυφά, /B μόνο ονόματα)", "dir  ·  dir *.txt  ·  dir /a"],
    ["DRIVERQUERY", "Οι οδηγοί συσκευών (drivers) που είναι εγκατεστημένοι", "driverquery"],
    ["ECHO", "Εμφανίζει μήνυμα (με > το γράφει σε αρχείο)", "echo Γεια > hello.txt"],
    ["FIND", "Ψάχνει γραμμές με ένα κείμενο (σε αρχείο ή μετά από |)", 'find "P2" procs.txt  ·  tasklist | find "chrome"'],
    ["HOSTNAME","Το όνομα του υπολογιστή", "hostname"],
    ["IPCONFIG", "Ρυθμίσεις δικτύου (διεύθυνση IP)", "ipconfig"],
    ["MKDIR", "Δημιουργεί φάκελο (ή MD)", "mkdir SAEK"],
    ["MOVE", "Μετακινεί αρχείο", "move hello.txt ..\\Documents"],
    ["NET", "Υπηρεσίες και χρήστες", "net start  ·  net user"],
    ["PING", "Ελέγχει αν απαντά ένας υπολογιστής στο δίκτυο", "ping google.com"],
    ["POWERSHELL", "Το νεότερο κέλυφος των Windows (cmdlets)", "powershell"],
    ["POWERCFG", "Τα σχέδια τροφοδοσίας (ενέργειας)", "powercfg /list  ·  powercfg /setactive SCHEME_MIN"],
    ["REN", "Μετονομάζει αρχείο (με μάσκα αλλάζει καταλήξεις)", "ren hello.txt geia.txt  ·  ren *.txt *.bak"],
    ["RMDIR", "Διαγράφει φάκελο (ή RD, /S με τα περιεχόμενα)", "rd SAEK"],
    ["ROBOCOPY", "Αντιγράφει φακέλους και κρατά σύνοψη (αντίγραφα ασφαλείας)", "robocopy Pictures Backup\\Pictures /e"],
    ["SC", "Η κατάσταση μιας υπηρεσίας (service)", "sc query audiosrv"],
    ["SFC", "Ελέγχει τα αρχεία συστήματος (θέλει διαχειριστή)", "sfc /scannow"],
    ["SHUTDOWN", "Σβήσιμο / επανεκκίνηση (/S, /R, /O για Ασφαλή λειτουργία)", "shutdown /r /o"],
    ["SORT", "Ταξινομεί τις γραμμές αρχείου (/R αντίστροφα, /+N από τον χαρακτήρα N)", "sort procs.txt"],
    ["START", "Ξεκινά πρόγραμμα (/LOW, /HIGH κ.λπ. για προτεραιότητα)", "start notepad  ·  start /low notepad"],
    ["SYSTEMINFO", "Πληροφορίες για το ΛΣ και το υλικό", "systeminfo"],
    ["TAR", "Συμπίεση και αποσυμπίεση (-a -c φτιάχνει ZIP, -t δείχνει, -x βγάζει)", "tar -a -c -f ergasies.zip Documents  ·  tar -tf ergasies.zip"],
    ["TASKKILL", "Τερματίζει διεργασία (/IM όνομα ή /PID αριθμός, /F αναγκαστικά)", "taskkill /im notepad.exe"],
    ["TASKLIST", "Δείχνει τις διεργασίες που τρέχουν (/V, /FI φίλτρο)", "tasklist"],
    ["TIME", "Δείχνει την ώρα", "time /t"],
    ["TREE", "Δείχνει τους φακέλους σαν δέντρο (/F και αρχεία)", "tree"],
    ["TYPE", "Δείχνει το περιεχόμενο αρχείου κειμένου", "type ergasia.txt"],
    ["VER", "Η έκδοση των Windows", "ver"],
    ["WHOAMI", "Ποιος χρήστης είσαι", "whoami"],
    ["WMIC", "Πληροφορίες διεργασιών, εκκίνησης και δίσκων (process, startup, logicaldisk)", 'wmic process where name="notepad.exe" get name,processid,priority'],
    ["WINGET", "Εγκατάσταση εφαρμογών (search, install, list, upgrade, uninstall)", "winget search 7zip  ·  winget install 7zip.7zip"],
    ["XCOPY", "Αντιγράφει αρχεία και φακέλους (/E με τους υποφακέλους, /I ο προορισμός είναι φάκελος)", "xcopy Documents Backup\\Documents /e /i"]
  ];
  // βασική προτεραιότητα στα Windows: start /low ... /realtime  και  wmic ... call setpriority
  var WIN_PRIO = { low: 4, idle: 4, belownormal: 6, normal: 8, abovenormal: 10, high: 13, realtime: 24 };
  var WIN_PRIO_WMI = { "64": 4, "16384": 6, "32": 8, "32768": 10, "128": 13, "256": 24, idle: 4, "below normal": 6, normal: 8, "above normal": 10, "high priority": 13, realtime: 24 };
  var WIN_PRIO_NAME = { 4: "Χαμηλή (Low)", 6: "Κάτω από κανονική", 8: "Κανονική", 10: "Πάνω από κανονική", 13: "Υψηλή (High)", 24: "Πραγματικού χρόνου" };
  var WIN_CROSS = { apt: "winget", "apt-get": "winget", zip: "tar -a -c -f αρχείο.zip φάκελος", unzip: "tar -xf αρχείο.zip", systemctl: "sc query", reboot: "shutdown /r", ls: "dir", clear: "cls", pwd: "cd", ps: "tasklist", top: "tasklist", kill: "taskkill", killall: "taskkill /im", cat: "type", rm: "del", mv: "move ή ren", cp: "copy", ifconfig: "ipconfig", ip: "ipconfig", uname: "ver", free: "systeminfo", man: "help", touch: "echo. > αρχείο.txt", sudo: "(δεν υπάρχει στα Windows)", grep: "find ή findstr", nano: "notepad", df: "dir" };
  var WIN_APPS = { notepad: "notepad.exe", calc: "CalculatorApp.exe", mspaint: "mspaint.exe", chrome: "chrome.exe", explorer: "explorer.exe", code: "Code.exe", taskmgr: "Taskmgr.exe", cmd: "cmd.exe", winver: "winver.exe" };
  var CMD_COLORS = ["#0c0c0c","#0037da","#13a10e","#3a96dd","#c50f1f","#881798","#c19c00","#cccccc","#767676","#3b78ff","#16c60c","#61d6d6","#e74856","#b4009e","#f9f1a5","#f2f2f2"];

  function winApp(s, key, prio) {
    var name = WIN_APPS[key];
    var p = launch(s, name, prio ? { prio: prio } : null);
    var out = [T("Άνοιξε το " + name + " (PID " + p.pid + ")" + (prio ? " με προτεραιότητα " + prio + " · " + WIN_PRIO_NAME[prio] : "") + ". Δες το με: tasklist /fi \"imagename eq " + name + "\"")];
    if (key === "explorer" && s.flags.noExplorer) { s.flags.noExplorer = 0; out.unshift(G("Η γραμμή εργασιών και η Επιφάνεια εργασίας επέστρεψαν! 😌")); }
    return out;
  }

  function hidden(n) { return !!(n.a && n.a.h); }
  // mask: μάσκα (*.txt, test?.tmp) · all: και τα κρυφά (dir /a)
  function winDirRows(s, r, bare, mask, all) {
    var out = [];
    var isDir = r.n.t === "d";
    var names = isDir ? Object.keys(r.n.c).sort(function (a, b) { return a.toLowerCase() < b.toLowerCase() ? -1 : 1; }) : [r.p[r.p.length - 1]];
    var holder = isDir ? r.n : at(s, r.p.slice(0, -1)).n;
    names = names.filter(function (k) { return (!mask || mask.test(k)) && (all || !hidden(holder.c[k])); });
    if (mask && !names.length) return ["File Not Found"];
    if (bare) return names;
    out.push(" Volume in drive C is Windows", " Volume Serial Number is 4E2A-91B7", "", " Directory of " + pathStr(s, isDir ? r.p : r.p.slice(0, -1)), "");
    var nf = 0, nd = 0, tot = 0;
    if (isDir && r.p.length && !mask) { out.push(wdate(r.n.m) + "    <DIR>          ."); out.push(wdate(r.n.m) + "    <DIR>          .."); nd += 2; }
    names.forEach(function (k) {
      var n = holder.c[k];
      if (n.t === "d") { nd++; out.push(wdate(n.m) + "    <DIR>          " + k); }
      else { nf++; tot += fsize(n); out.push(wdate(n.m) + lpad(commas(fsize(n)), 18) + " " + k); }
    });
    out.push(lpad(nf, 16) + " File(s) " + lpad(commas(tot), 14) + " bytes");
    out.push(lpad(nd, 16) + " Dir(s)  " + lpad(commas(s.free), 15) + " bytes free");
    return out;
  }

  function winTasklist(s, args) {
    var verbose = has(args, "/v"), list = s.procs.list.slice(), filtered = false;
    for (var i = 0; i < args.length; i++) {
      if (args[i].toLowerCase() !== "/fi") continue;
      var f = unq(args[i + 1] || ""), m = f.match(/^\s*(\w+)\s+(eq|ne|gt|lt|ge|le)\s+(.+?)\s*$/i);
      if (!m) return [E("ERROR: The search filter cannot be recognized."), T("Παράδειγμα: tasklist /fi \"imagename eq chrome.exe\"")];
      var key = m[1].toLowerCase(), op = m[2].toLowerCase(), val = m[3].toLowerCase();
      filtered = true;
      list = list.filter(function (p) {
        var v = key === "imagename" ? p.name.toLowerCase() : key === "pid" ? p.pid : key === "status" ? p.status.toLowerCase() : key === "memusage" ? p.mem : key === "session" ? p.sess : null;
        if (v === null) return false;
        if (typeof v === "number") { var nv = +val; return op === "eq" ? v === nv : op === "ne" ? v !== nv : op === "gt" ? v > nv : op === "lt" ? v < nv : op === "ge" ? v >= nv : v <= nv; }
        var eq = glob(val).test(v);
        return op === "ne" ? !eq : eq;
      });
      if (key === "status" && /not ?responding/.test(val) && list.some(function (p) { return p.stuck; })) s.flags.foundStuck = 1;
    }
    if (filtered && !list.length) return ["INFO: No tasks are running which match the specified criteria."];
    if (verbose && list.some(function (p) { return p.stuck; })) s.flags.foundStuck = 1;
    var out = ["", "Image Name                     PID Session Name        Session#    Mem Usage" + (verbose ? " Status" : ""),
      "========================= ======== ================ =========== ============" + (verbose ? " ===============" : "")];
    list.forEach(function (p) {
      var row = pad(p.name, 25) + " " + lpad(p.pid, 8) + " " + pad(p.sess ? "Console" : "Services", 16) + " " + lpad(p.sess, 11) + " " + lpad(commas(p.mem) + " K", 12) + (verbose ? " " + p.status : "");
      out.push(p.stuck && verbose ? { c: "w", s: row } : row);
    });
    return out;
  }

  function winTaskkill(s, args) {
    var force = has(args, "/f"), ims = [], pids = [];
    for (var i = 0; i < args.length; i++) {
      var a = args[i].toLowerCase();
      if (a === "/im" && args[i + 1]) ims.push(unq(args[++i]).toLowerCase());
      else if (a === "/pid" && args[i + 1]) pids.push(+unq(args[++i]));
    }
    if (!ims.length && !pids.length) return [E("ERROR: Invalid syntax. Neither /FI nor /PID nor /IM were specified."), E('Type "TASKKILL /?" for usage.'), T("Παράδειγμα: taskkill /im notepad.exe  ή  taskkill /pid 1234")];
    var out = [];
    function one(p) {
      if (p.crit) { s.flags.critDenied = 1; out.push(E('ERROR: The process "' + p.name + '" with PID ' + p.pid + " could not be terminated."), E("Reason: Access is denied."), T("Είναι διεργασία του ίδιου του ΛΣ (κρίσιμη). Τα Windows δεν σε αφήνουν να την κλείσεις.")); return; }
      if (p.self) { out.push(E('ERROR: The process "' + p.name + '" with PID ' + p.pid + " could not be terminated."), E("Reason: Access is denied."), T("Θα έκλεινες το ίδιο το παράθυρο που γράφεις! 😅")); return; }
      if (p.stuck && !force) { out.push(E('ERROR: The process "' + p.name + '" with PID ' + p.pid + " could not be terminated."), E("Reason: This process can only be terminated forcefully (with /F option)."), T("Η διεργασία έχει κολλήσει και δεν «ακούει». Πρόσθεσε το /f στο τέλος.")); return; }
      kill(s, p);
      out.push(G(force ? 'SUCCESS: The process "' + p.name + '" with PID ' + p.pid + " has been terminated." : 'SUCCESS: Sent termination signal to the process "' + p.name + '" with PID ' + p.pid + "."));
      if (p.name === "explorer.exe" && !procNamed(s, "explorer.exe")) { s.flags.noExplorer = 1; out.push(T("😱 Η γραμμή εργασιών και η Επιφάνεια εργασίας εξαφανίστηκαν! Γράψε: start explorer")); }
    }
    ims.forEach(function (im) {
      var re = glob(im), found = s.procs.list.filter(function (p) { return re.test(p.name); });
      if (!found.length) { out.push(E('ERROR: The process "' + im + '" not found.')); if (!/\.exe$/.test(im) && !/\*/.test(im)) out.push(T("Χρειάζεται ολόκληρο το όνομα, π.χ. " + im + ".exe")); return; }
      found.forEach(one);
    });
    pids.forEach(function (pid) {
      var p = s.procs.list.filter(function (x) { return x.pid === pid; })[0];
      if (!p) out.push(E('ERROR: The process "' + pid + '" not found.')); else one(p);
    });
    return out;
  }

  function winTree(s, r, files) {
    var out = ["Folder PATH listing for volume Windows", "Volume serial number is 4E2A-91B7", pathStr(s, r.p).toUpperCase()];
    (function walk(n, pre, depth) {
      var keys = Object.keys(n.c).filter(function (k) { return (files || n.c[k].t === "d") && !hidden(n.c[k]); });
      var dirs = keys.filter(function (k) { return n.c[k].t === "d"; }), fl = keys.filter(function (k) { return n.c[k].t !== "d"; });
      fl.forEach(function (k) { out.push(pre + (dirs.length ? "│   " : "    ") + k); });
      if (fl.length) out.push(pre + (dirs.length ? "│" : ""));
      dirs.forEach(function (k, i) {
        var last = i === dirs.length - 1;
        out.push(pre + (last ? "└───" : "├───") + k);
        if (depth < 4) walk(n.c[k], pre + (last ? "    " : "│   "), depth + 1);
      });
    })(r.n, "", 0);
    if (out.length === 3) out.push("No subfolders exist");
    return out;
  }

  function ping(s, args) {
    var host = args.filter(function (a) { return !/^[-/]/.test(a) && !/^\d+$/.test(a); })[0];
    if (!host) return s.win ? ["", "Usage: ping [-n count] target_name"] : [E("ping: usage error: Destination address required")];
    var known = /^(localhost|127\.0\.0\.1)$/i.test(host), ok = known || /\./.test(host);
    if (!ok) return s.win ? ["Ping request could not find host " + host + ". Please check the name and try again."] : [E("ping: " + host + ": Name or service not known")];
    var h = 0; for (var i = 0; i < host.length; i++) h = (h * 31 + host.charCodeAt(i)) >>> 0;
    var ip = known ? "127.0.0.1" : /^\d+\.\d+\.\d+\.\d+$/.test(host) ? host : (142 + h % 70) + "." + (h >>> 8 & 255) + "." + (h >>> 16 & 255) + "." + (1 + (h >>> 24) % 250);
    var times = [], out = [];
    for (i = 0; i < 4; i++) times.push(known ? 0 : rnd(9, 28));
    if (s.win) {
      out.push("", "Pinging " + host + (known || host === ip ? "" : " [" + ip + "]") + " with 32 bytes of data:");
      times.forEach(function (t) { out.push("Reply from " + ip + ": bytes=32 time" + (t ? "=" + t : "<1") + "ms TTL=" + (known ? 128 : 117)); });
      var mn = Math.min.apply(0, times), mx = Math.max.apply(0, times), av = Math.round(times.reduce(function (a, b) { return a + b; }, 0) / 4);
      out.push("", "Ping statistics for " + ip + ":", "    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss),", "Approximate round trip times in milli-seconds:", "    Minimum = " + mn + "ms, Maximum = " + mx + "ms, Average = " + av + "ms");
    } else {
      out.push("PING " + host + " (" + ip + ") 56(84) bytes of data.");
      times.forEach(function (t, i) { out.push("64 bytes from " + ip + ": icmp_seq=" + (i + 1) + " ttl=" + (known ? 64 : 117) + " time=" + (t ? t + "." + rnd(0, 9) : "0.0" + rnd(3, 9)) + " ms"); });
      out.push("", "--- " + host + " ping statistics ---", "4 packets transmitted, 4 received, 0% packet loss, time 3004ms");
      out.push(T("Στο αληθινό Linux το ping συνεχίζει για πάντα, μέχρι να πατήσεις Ctrl+C."));
    }
    return { out: out, delay: 550 };
  }

  var WIN = {
    help: function (s, a) {
      if (a[0]) {
        var h = WIN_HELP.filter(function (x) { return x[0].toLowerCase() === a[0].toLowerCase(); })[0];
        return h ? [h[0] + " — " + h[1], "", "Παράδειγμα:  " + h[2]] : ["This command is not supported by the help utility."];
      }
      var out = ["For more information on a specific command, type HELP command-name"];
      WIN_HELP.forEach(function (h) { out.push(pad(h[0], 12) + h[1]); });
      out.push(T("Εδώ φαίνονται οι εντολές του εξομοιωτή. Τα αληθινά Windows έχουν πολύ περισσότερες."));
      return out;
    },
    cls: function () { return { clear: true }; },
    ver: function () { return ["", "Microsoft Windows [Version 10.0.22631.4317]"]; },
    hostname: function () { return ["SAEK-PC07"]; },
    whoami: function () { return ["saek-pc07\\" + USER]; },
    systeminfo: function (s) {
      var used = s.procs.list.reduce(function (t, p) { return t + p.mem; }, 0);
      var avail = Math.max(1200, Math.round(16183 - used / 1024 - 2900));
      var b = BOOT;
      return ["", "Host Name:                 SAEK-PC07", "OS Name:                   Microsoft Windows 11 Pro", "OS Version:                10.0.22631 N/A Build 22631",
        "OS Manufacturer:           Microsoft Corporation", "OS Configuration:          Standalone Workstation", "OS Build Type:             Multiprocessor Free",
        "Registered Owner:          " + USER, "System Boot Time:          " + two(b.getDate()) + "/" + two(b.getMonth() + 1) + "/" + b.getFullYear() + ", " + hms(b),
        "System Manufacturer:       Dell Inc.", "System Model:              OptiPlex 7090", "System Type:               x64-based PC",
        "Processor(s):              1 Processor(s) Installed.", "                           [01]: Intel64 Family 6 Model 167 Stepping 1 GenuineIntel ~2701 Mhz",
        "BIOS Version:              Dell Inc. 1.21.0, 03/12/2025", "Windows Directory:         C:\\Windows", "System Directory:          C:\\Windows\\system32",
        "System Locale:             el;Greek", "Time Zone:                 (UTC+02:00) Athens, Bucharest",
        "Total Physical Memory:     16,183 MB", "Available Physical Memory: " + commas(avail) + " MB",
        "Network Card(s):           1 NIC(s) Installed.", "                           [01]: Intel(R) Ethernet Connection (14) I219-LM",
        "                                 Connection Name: Ethernet", "                                 IP address(es)", "                                 [01]: 192.168.1.107"];
    },
    date: function (s, a) {
      var d = NOW(), txt = GR_D[d.getDay()] + " " + two(d.getDate()) + "/" + two(d.getMonth() + 1) + "/" + d.getFullYear();
      return has(a, "/t") ? [txt] : ["The current date is: " + txt, T("Στα αληθινά Windows θα σου ζητούσε νέα ημερομηνία. Γράψε date /t για να τη δεις μόνο.")];
    },
    time: function (s, a) {
      var d = NOW();
      return has(a, "/t") ? [two(d.getHours()) + ":" + two(d.getMinutes())] : ["The current time is: " + hms(d) + ",00", T("Γράψε time /t για να δεις μόνο την ώρα.")];
    },
    echo: function (s, a, seg) { var t = seg.replace(/^echo\.?\s?/i, "").replace(/\^(.)/g, "$1"); return [/^echo\.$/i.test(seg.trim()) ? "" : t === "" ? "ECHO is on." : t]; },
    color: function (s, a) {
      var c = (a[0] || "").toLowerCase();
      if (!c) { s.color = null; return []; }
      if (!/^[0-9a-f]{1,2}$/.test(c)) return [T("Δύο δεκαεξαδικά ψηφία: φόντο + γράμματα, π.χ. color 0a (μαύρο + πράσινο) ή color 1f (μπλε + άσπρο)")];
      if (c.length === 1) c = "0" + c;
      if (c[0] === c[1]) return [T("Ίδιο χρώμα σε φόντο και γράμματα; Δεν θα φαινόταν τίποτα! 😄")];
      s.color = [CMD_COLORS[parseInt(c[0], 16)], CMD_COLORS[parseInt(c[1], 16)]];
      return [];
    },
    title: function () { return []; },
    dir: function (s, a) {
      var p = a.filter(function (x) { return x[0] !== "/"; })[0], arr = p ? resolve(s, p) : s.cwd.slice(), mask = null;
      if (/[*?]/.test(arr[arr.length - 1] || "")) { mask = glob(arr.pop()); s.flags.dirMask = 1; }
      var all = a.some(function (x) { return /^\/a/i.test(x); });
      if (all) s.flags.dirAll = 1;
      var r = at(s, arr);
      if (!r) return ["File Not Found"];
      return winDirRows(s, r, has(a, "/b"), mask, all);
    },
    cd: function (s, a) {
      var p = a.filter(function (x) { return x.toLowerCase() !== "/d"; }).join(" ");
      if (!p) return [pathStr(s, s.cwd)];
      var r = at(s, resolve(s, p));
      if (!r) return [E("The system cannot find the path specified."), p.trim() === "~" ? T("Το ~ υπάρχει μόνο στο Linux. Στα Windows γράψε: cd %USERPROFILE%") : cdHelp(s, p)];
      if (r.n.t !== "d") return [E("The directory name is invalid.")];
      s.cwd = r.p; return [];
    },
    mkdir: function (s, a) {
      var out = [];
      if (!a.length) return [E("The syntax of the command is incorrect.")];
      a.forEach(function (p) {
        var arr = resolve(s, p);
        if (at(s, arr)) { out.push(E("A subdirectory or file " + unq(p) + " already exists.")); return; }
        if (!canWrite(s, arr)) { s.flags.denied = 1; out.push(E("Access is denied."), T("Εδώ δεν έχεις δικαίωμα. Φτιάξε φακέλους μέσα στον δικό σου φάκελο (C:\\Users\\" + USER + ").")); return; }
        var n = s.root;
        arr.forEach(function (x) { var r = child(n, x, true); if (!r) { n.c[x] = D(); n.c[x].m = NOW(); n = n.c[x]; } else n = r.n; });
      });
      return out;
    },
    rmdir: function (s, a) {
      var sub = has(a, "/s"), ps = a.filter(function (x) { return x[0] !== "/"; }), out = [];
      if (!ps.length) return [E("The syntax of the command is incorrect.")];
      ps.forEach(function (p) {
        var arr = resolve(s, p), r = at(s, arr);
        if (!r) { out.push(E("The system cannot find the file specified.")); return; }
        if (r.n.t !== "d") { out.push(E("The directory name is invalid.")); return; }
        if (!canWrite(s, r.p) || r.p.length <= s.home.length) { out.push(E("Access is denied.")); return; }
        if (isInside(s.cwd, r.p)) { out.push(E("The process cannot access the file because it is being used by another process."), T("Βγες πρώτα από τον φάκελο με cd ..")); return; }
        if (Object.keys(r.n.c).length && !sub) { s.flags.rdNotEmpty = 1; out.push(E("The directory is not empty."), T("Για να σβήσεις και τα περιεχόμενα: rd /s " + unq(p))); return; }
        delete parentOf(s, r.p).n.c[r.p[r.p.length - 1]];
      });
      return out;
    },
    type: function (s, a) {
      if (!a[0]) return [E("The syntax of the command is incorrect.")];
      if (/^nul$/i.test(unq(a[0]))) return [];   // type nul > κενό.txt
      var r = at(s, resolve(s, a[0]));
      if (!r) return [E("The system cannot find the file specified.")];
      if (r.n.t === "d") return [E("Access is denied.")];
      if (r.n.zip) return ["PK\u0003\u0004\u0014\u0000\b\u0000\b\u0000¦biY\u0000\u0000…", T("Είναι συμπιεσμένο αρχείο (ZIP). Δες τι έχει μέσα με: tar -tf " + unq(a[0]))];
      if (!r.n.x && r.n.sz) return ["MZ\u0090\u0003\u0004\u00ff\u00ff\u00b8@\u000e\u001f\u00ba\u000e\u00b4\t\u00cd!\u00b8\u0001L\u00cd!This program cannot be run in DOS mode.", T("Αυτό είναι πρόγραμμα ή εικόνα (δυαδικό αρχείο), όχι κείμενο. Γι' αυτό βλέπεις «κινέζικα».")];
      return r.n.x.replace(/\n$/, "").split("\n");
    },
    del: function (s, a) {
      var ps = a.filter(function (x) { return x[0] !== "/"; }), out = [];
      if (!ps.length) return [E("The syntax of the command is incorrect.")];
      ps.forEach(function (p) {
        var arr = resolve(s, p), name = arr.pop(), par = at(s, arr);
        if (!par || par.n.t !== "d") { out.push(E("The system cannot find the path specified.")); return; }
        var re = glob(name), all = Object.keys(par.n.c).filter(function (k) { return re.test(k); });
        var keys = all.filter(function (k) { return !hidden(par.n.c[k]); });
        if (!keys.length) { out.push(E("Could Not Find " + pathStr(s, par.p.concat(name)))); if (all.length) { s.flags.hidDel = 1; out.push(T("Το αρχείο είναι κρυφό (+H). Το del δεν βλέπει τα κρυφά: βγάλε πρώτα το H με attrib -h " + name)); } return; }
        if (!canWrite(s, par.p)) { s.flags.denied = 1; out.push(E("Access is denied."), T("Αρχεία του συστήματος δεν σβήνονται από απλό χρήστη: το ΛΣ προστατεύει τον εαυτό του.")); return; }
        keys.forEach(function (k) {
          var n = par.n.c[k];
          if (n.t === "d") out.push(T(k + " είναι φάκελος. Για φακέλους χρησιμοποίησε: rd " + k));
          else if (n.lock) { s.flags.lockDenied = (s.flags.lockDenied || 0) + 1; out.push(E(pathStr(s, par.p.concat(k))), E("The process cannot access the file because it is being used by another process.")); }
          else if (n.a && n.a.r) { s.flags.roDenied = 1; out.push(E(pathStr(s, par.p.concat(k))), E("Access is denied."), T("Είναι μόνο για ανάγνωση (+R). Βγάλε το R με attrib -r " + k + " και ξαναδοκίμασε.")); }
          else { s.free += fsize(n); delete par.n.c[k]; }
        });
      });
      return out;
    },
    ren: function (s, a) {
      if (a.length < 2) return [E("The syntax of the command is incorrect.")];
      if (/[*?]/.test(a[0])) {   // ren *.txt *.bak: αλλάζει την κατάληξη σε όλα
        var arr = resolve(s, a[0]), m = arr.pop(), pd = at(s, arr), ext = /^\*(\.\w+)$/.exec(unq(a[1]));
        if (!pd || !ext) return [E("The syntax of the command is incorrect."), T("Με μάσκα, το νέο όνομα γράφεται π.χ. *.bak: ren *.txt *.bak")];
        var hits = Object.keys(pd.n.c).filter(function (k) { return glob(m).test(k) && pd.n.c[k].t === "f"; });
        if (!hits.length) return [E("The system cannot find the file specified.")];
        if (!canWrite(s, pd.p)) return [E("Access is denied.")];
        hits.forEach(function (k) { var nk = k.replace(/(\.[^.]*)?$/, ext[1]); pd.n.c[nk] = pd.n.c[k]; if (nk !== k) delete pd.n.c[k]; });
        s.flags.renMask = 1;
        return [];
      }
      var r = at(s, resolve(s, a[0]));
      if (!r) return [E("The system cannot find the file specified.")];
      var par = parentOf(s, r.p), nn = unq(a[1]);
      if (/[\\/]/.test(nn)) return [E("The syntax of the command is incorrect."), T("Στο ren γράφεις μόνο το νέο όνομα, όχι διαδρομή.")];
      if (child(par.n, nn, true)) return [E("A duplicate file name exists, or the file cannot be found.")];
      if (!canWrite(s, par.p)) return [E("Access is denied.")];
      par.n.c[nn] = r.n; delete par.n.c[r.p[r.p.length - 1]]; return [];
    },
    copy: function (s, a) { return winCopyMove(s, a, false); },
    move: function (s, a) { return winCopyMove(s, a, true); },
    tree: function (s, a) {
      var p = a.filter(function (x) { return x[0] !== "/"; })[0], r = at(s, p ? resolve(s, p) : s.cwd);
      if (!r || r.n.t !== "d") return [E("Invalid path - " + (p || ""))];
      return winTree(s, r, has(a, "/f"));
    },
    tasklist: function (s, a) { return winTasklist(s, a); },
    taskkill: function (s, a) { return winTaskkill(s, a); },
    ipconfig: function (s, a) {
      var all = has(a, "/all");
      var out = ["", "Windows IP Configuration", ""];
      if (all) out.push("   Host Name . . . . . . . . . . . . : SAEK-PC07", "   Primary Dns Suffix  . . . . . . . : ", "   Node Type . . . . . . . . . . . . : Hybrid", "");
      out.push("Ethernet adapter Ethernet:", "", "   Connection-specific DNS Suffix  . : saek.local");
      if (all) out.push("   Description . . . . . . . . . . . : Intel(R) Ethernet Connection (14) I219-LM", "   Physical Address. . . . . . . . . : 8C-04-BA-3F-21-7D", "   DHCP Enabled. . . . . . . . . . . : Yes");
      out.push("   IPv4 Address. . . . . . . . . . . : 192.168.1.107", "   Subnet Mask . . . . . . . . . . . : 255.255.255.0", "   Default Gateway . . . . . . . . . : 192.168.1.1");
      if (all) out.push("   DNS Servers . . . . . . . . . . . : 192.168.1.1");
      return out;
    },
    ping: function (s, a) { return ping(s, a); },
    start: function (s, a) {
      var prio = null, rest = [];
      a.forEach(function (x) { var f = x.toLowerCase(); if (f[0] === "/") { if (WIN_PRIO[f.slice(1)]) prio = WIN_PRIO[f.slice(1)]; } else if (x !== '""') rest.push(x); });
      var k = (unq(rest[0] || "") || "cmd").toLowerCase().replace(/\.exe$/, "");
      if (/^ms-settings:/.test(k)) { s.flags.settings = k; return [T("Άνοιξαν οι Ρυθμίσεις των Windows" + (k.length > 12 ? " στη σελίδα «" + k.slice(12) + "»" : "") + ". (Ή πάτα Win + I.)")]; }
      if (k === "." || /^[a-z]:\\|\\/.test(k)) return winApp(s, "explorer");   // start . = άνοιξε τον φάκελο στην Εξερεύνηση
      if (!WIN_APPS[k]) return [E("Windows cannot find '" + rest[0] + "'. Make sure you typed the name correctly, and then try again.")];
      if (prio === 24) return winApp(s, k, 13).concat([T("Η προτεραιότητα πραγματικού χρόνου θέλει δικαιώματα διαχειριστή. Χωρίς αυτά τα Windows δίνουν High (13).")]);
      return winApp(s, k, prio);
    },
    wmic: function (s, a, seg) {
      if (/^wmic\s+startup\b/i.test(seg)) {   // ποια προγράμματα ξεκινούν μαζί με τα Windows
        s.flags.wmicStartup = 1;
        return wgTable(STARTUP.map(function (x) { return [x[0], x[1]]; }), ["Caption", "Command"]).filter(function (l, i) { return i !== 1; });
      }
      if (/^wmic\s+logicaldisk\b/i.test(seg)) {
        s.flags.wmicDisk = 1; s.diskChecks = (s.diskChecks || 0) + 1;
        return ["Caption  FreeSpace     Size", "C:       " + pad(s.free, 14) + DISK_SIZE, T("Σε bytes: διαίρεσε με 1.073.741.824 για GB. Ελεύθερα: " + (s.free / 1073741824).toFixed(1).replace(".", ",") + " GB από " + (DISK_SIZE / 1073741824).toFixed(0) + " GB.")];
      }
      if (!/^wmic\s+process\b/i.test(seg)) return [T('Ο εξομοιωτής ξέρει τα wmic process, wmic startup και wmic logicaldisk, π.χ. wmic process where name="notepad.exe" get name,processid,priority')];
      s.flags.wmic = 1;
      var list = s.procs.list.slice(), w = /\bwhere\s+\(?\s*(name|processid)\s*=\s*['"]?([^'"\s)]+)['"]?\s*\)?/i.exec(seg);
      if (w) list = list.filter(function (p) { return w[1].toLowerCase() === "name" ? p.name.toLowerCase() === w[2].toLowerCase() : p.pid === +w[2]; });
      if (w && !list.length) return ["No Instance(s) Available."];
      var call = /\bcall\s+setpriority\s+(.+?)\s*$/i.exec(seg);
      if (call) {
        var pr = WIN_PRIO_WMI[unq(call[1]).toLowerCase()];
        if (!w) return [E("ERROR: Description = Βάλε where, αλλιώς θα άλλαζες όλες τις διεργασίες!"), T('Π.χ. wmic process where name="notepad.exe" call setpriority "high priority"')];
        if (!pr) return [E("Invalid parameter value."), T('Τιμές: idle (64), "below normal" (16384), normal (32), "above normal" (32768), "high priority" (128), realtime (256)')];
        var out = [];
        list.forEach(function (p) {
          var deny = p.crit || p.self;
          if (!deny) { p.prio = pr === 24 ? 13 : pr; s.flags.setPrio = 1; } else s.flags.critDenied = 1;
          out.push("Executing (\\\\SAEK-PC07\\ROOT\\CIMV2:Win32_Process.Handle=\"" + p.pid + "\")->setpriority()", deny ? E("Method execution failed: Access denied.") : "Method execution successful.", "Out Parameters:", "instance of __PARAMETERS", "{", "\tReturnValue = " + (deny ? 2 : 0) + ";", "};");
        });
        out.push(T(list.some(function (p) { return p.crit || p.self; }) ? "Κρίσιμες διεργασίες του ΛΣ δεν αλλάζουν προτεραιότητα χωρίς δικαιώματα διαχειριστή." : "Η προτεραιότητα άλλαξε. Δες τη με: ... get name,processid,priority"));
        return out;
      }
      var COLS = { name: ["Name", function (p) { return p.name; }], processid: ["ProcessId", function (p) { return p.pid; }], priority: ["Priority", function (p) { return p.prio; }],
        sessionid: ["SessionId", function (p) { return p.sess; }], workingsetsize: ["WorkingSetSize", function (p) { return p.mem * 1024; }], status: ["Status", function () { return ""; }] };
      var g = /\bget\s+([\w,\s]+?)\s*$/i.exec(seg), cols = g ? g[1].split(",").map(function (c) { return c.trim().toLowerCase(); }).filter(Boolean) : ["name", "processid", "priority"];
      var bad = cols.filter(function (c) { return !COLS[c]; });
      if (bad.length) return ["Node - SAEK-PC07", E("ERROR:"), E("Description = Invalid query"), T("Στήλες που ξέρει ο εξομοιωτής: name, processid, priority, sessionid, workingsetsize")];
      if (cols.indexOf("priority") >= 0) s.flags.wmicPrio = 1;
      cols = cols.map(function (c) { return COLS[c]; }).sort(function (x, y) { return x[0] < y[0] ? -1 : 1; });   // το wmic βγάζει τις στήλες αλφαβητικά
      var wd = cols.map(function (c) { return list.reduce(function (m, p) { return Math.max(m, String(c[1](p)).length); }, c[0].length) + 2; });
      var rows = [cols.map(function (c, i) { return pad(c[0], wd[i]); }).join("")];
      list.forEach(function (p) { rows.push(cols.map(function (c, i) { return pad(c[1](p), wd[i]); }).join("")); });
      if (!g) rows.push(T("Διάλεξε στήλες με get, π.χ. ... get name,processid,priority"));
      return rows;
    },
    exit: function () { return [T("Στον εξομοιωτή το παράθυρο δεν κλείνει 😉 Στα αληθινά Windows το exit κλείνει τη Γραμμή εντολών.")]; }
  };
  // sort / find πάνω σε αρχείο (όχι μόνο μετά από |)
  function winLines(s, f) { var r = at(s, resolve(s, f)); return !r || r.n.t === "d" ? null : r.n.x.replace(/\n$/, "").split("\n"); }
  WIN.sort = function (s, a) {
    var f = a.filter(function (x) { return x[0] !== "/"; })[0];
    if (!f) return [T("Γράψε και αρχείο, π.χ. sort procs.txt  ή  sort /+4 procs.txt")];
    var ls = winLines(s, f);
    return ls ? FILTERS.sort(s, a, ls) : [E("The system cannot find the file specified.")];
  };
  WIN.find = function (s, a) {
    var q = a.filter(function (x) { return x[0] === '"'; })[0], f = a.filter(function (x) { return x[0] !== '"' && x[0] !== "/"; })[0];
    if (!q || !f) return [E("FIND: Parameter format not correct"), T('Π.χ. find "P2" procs.txt  ή  tasklist | find "chrome"')];
    var ls = winLines(s, f);
    if (!ls) return [E("File not found - " + f.toUpperCase())];
    var m = FILTERS.find(s, a.filter(function (x) { return x !== f; }), ls);
    return has(a, "/c") ? ["---------- " + f.toUpperCase() + ": " + m[0]] : ["", "---------- " + f.toUpperCase()].concat(m);
  };
  WIN.attrib = function (s, a) { return winAttrib(s, a); };
  WIN.xcopy = function (s, a) { return winXcopy(s, a); };
  WIN.robocopy = function (s, a) { return winRobocopy(s, a); };
  WIN.call = function (s, a) {
    var b = batFile(s, a[0]);
    return b ? runBat(s, b, a.slice(1)) : [E("The system cannot find the path specified."), T("Το call τρέχει ένα αρχείο .bat, π.χ. call site.bat")];
  };
  WIN.sfc = function (s, a) {
    if (!has(a, "/scannow") && !has(a, "/verifyonly")) return ["", "Microsoft (R) Windows (R) Resource Checker Version 6.0", "", "Scans the integrity of all protected system files and replaces incorrect versions with", "correct Microsoft versions.", "", "SFC [/SCANNOW] [/VERIFYONLY]", T("Γράψε sfc /scannow")];
    s.flags.sfc = 1;
    return ["", "You must be an administrator running a console session in order to", "use the sfc utility.",
      T("Το sfc ελέγχει τα αρχεία του ίδιου του ΛΣ και διορθώνει όσα χάλασαν. Θέλει «Γραμμή εντολών ως διαχειριστής» (δεξί κλικ → Εκτέλεση ως διαχειριστής)."),
      T("Ως διαχειριστής θα έβλεπες: Beginning system scan... Verification 100% complete. Windows Resource Protection did not find any integrity violations.")];
  };
  WIN.driverquery = function (s, a) {
    s.flags.driverquery = 1;
    return ["", "Module Name  Display Name                  Driver Type   Link Date", "============ ============================= ============= ======================"]
      .concat(DRIVERS.map(function (d) { return pad(d[0], 12) + " " + pad(d[1], 29) + " " + pad(d[2], 13) + " "; }));
  };
  WIN.powershell = function (s) {
    s.flags.powershell = 1;
    return [T("Στα αληθινά Windows ανοίγει το PowerShell (PS C:\\Users\\" + USER + ">), το νεότερο κέλυφος. Οι εντολές του λέγονται cmdlets: Get-ChildItem (dir), Set-Location (cd), Get-Content (type), Copy-Item (copy), Get-Process (tasklist), Stop-Process (taskkill)."),
      T("Τα παλιά ονόματα (dir, cd, copy…) δουλεύουν κι εκεί, σαν «ψευδώνυμα» (aliases).")];
  };
  // ---------- Εργαστήρια 6 και 7: εφαρμογές, συμπίεση, συντήρηση ----------
  function wgTable(rows, cols) {
    var wd = cols.map(function (c, i) { return rows.reduce(function (m, r) { return Math.max(m, String(r[i]).length); }, c.length) + 1; });
    var line = function (r) { return r.map(function (x, i) { return pad(x, wd[i]); }).join("").replace(/\s+$/, ""); };
    return [line(cols), new Array(wd.reduce(function (a, b) { return a + b; }, 0)).join("-")].concat(rows.map(line));
  }
  function wgFind(s, a) {   // winget install 7zip  ·  winget install --id 7zip.7zip -e
    var ix = a.indexOf("--id"), q = unq((ix >= 0 ? a[ix + 1] : a.filter(function (x) { return x[0] !== "-"; })[1]) || "").toLowerCase();
    if (!q) return { err: [E("Argument name was not recognized for the current command: ''"), T("Παράδειγμα: winget install 7zip.7zip")] };
    var all = WINGET.map(function (w) { return { id: w[0], name: w[1], ver: w[2], w: w }; })
      .concat(s.apps.filter(function (p) { return !WINGET.some(function (w) { return w[0] === p[0]; }); }).map(function (p) { return { id: p[0], name: p[1], ver: p[3] || p[2], app: p }; }));
    var hit = all.filter(function (p) { return p.id.toLowerCase() === q; });
    if (!hit.length) hit = all.filter(function (p) { return p.id.toLowerCase().indexOf(q) >= 0 || p.name.toLowerCase().indexOf(q) >= 0; });
    return { q: q, hit: hit };
  }
  function appDir(s, w) { return ["Program Files"].concat(w[5].split("\\")); }
  WIN.winget = function (s, a) {
    var cmd = (a[0] || "").toLowerCase();
    if (cmd === "search" || cmd === "find") {
      var f = wgFind(s, a); if (f.err) return f.err;
      s.flags.wgSearch = 1;
      if (!f.hit.length) return ["No package found matching input criteria."];
      return wgTable(f.hit.map(function (p) { return [p.name, p.id, p.ver, "winget"]; }), ["Name", "Id", "Version", "Source"]);
    }
    if (cmd === "install" || cmd === "add") {
      f = wgFind(s, a); if (f.err) return f.err;
      if (!f.hit.length) return ["No package found matching input criteria."];
      if (f.hit.length > 1) return ["Multiple packages found matching input criteria. Please refine the input."].concat(wgTable(f.hit.map(function (p) { return [p.name, p.id, "winget"]; }), ["Name", "Id", "Source"]), [T("Γράψε ολόκληρο το Id, π.χ. winget install " + f.hit[0].id)]);
      var p = f.hit[0];
      if (p.app || s.apps.some(function (x) { return x[0] === p.id; })) return ["Found an existing package already installed. Trying to upgrade the installed package...", "No available upgrade found.", "No newer package versions are available from the configured sources."];
      var w = p.w;
      s.apps.push([w[0], w[1], w[2], ""]);
      var dir = mkdirp(s, appDir(s, w));
      w[6].forEach(function (x) { var parts = x.split("\\"), d = parts.length > 1 ? mkdirp(s, appDir(s, w).concat(parts.slice(0, -1))) : dir; d.c[parts[parts.length - 1]] = F("", 1048576); });
      s.flags.wgInstall = (s.flags.wgInstall || []).concat([w[0]]);
      return ["Found " + w[1] + " [" + w[0] + "] Version " + w[2], "This application is licensed to you by its owner.", "Microsoft is not responsible for, nor does it grant any licenses to, third-party packages.",
        "Downloading " + w[7], "  ██████████████████████████████  " + w[8] + " / " + w[8], "Successfully verified installer hash", "Starting package install...", G("Successfully installed"),
        T("Στα αληθινά Windows εδώ βγαίνει και το παράθυρο «Έλεγχος λογαριασμού χρήστη» (UAC): ρωτά αν επιτρέπεις στην εφαρμογή να κάνει αλλαγές.")];
    }
    if (cmd === "list" || cmd === "ls") {
      var q = (a[1] || "").toLowerCase(), rows = s.apps.filter(function (x) { return !q || (x[0] + " " + x[1]).toLowerCase().indexOf(q) >= 0; });
      s.flags.wgList = 1;
      if (!rows.length) return ["No installed package found matching input criteria."];
      return wgTable(rows.map(function (x) { return [x[1], x[0], x[2], x[3], "winget"]; }), ["Name", "Id", "Version", "Available", "Source"]);
    }
    if (cmd === "upgrade" || cmd === "update") {
      var up = s.apps.filter(function (x) { return x[3]; }), tgt = a.slice(1).filter(function (x) { return x[0] !== "-"; }).map(function (x) { return unq(x).toLowerCase(); });
      if (!tgt.length && !has(a, "--all")) { s.flags.wgUpgradeList = 1; return up.length ? wgTable(up.map(function (x) { return [x[1], x[0], x[2], x[3], "winget"]; }), ["Name", "Id", "Version", "Available", "Source"]).concat([up.length + " upgrades available."]) : ["No installed package found matching input criteria."]; }
      var did = up.filter(function (x) { return has(a, "--all") || tgt.some(function (t) { return x[0].toLowerCase() === t || x[1].toLowerCase().indexOf(t) >= 0; }); });
      if (!did.length) return ["No available upgrade found."];
      var out = [];
      did.forEach(function (x) { out.push("Found " + x[1] + " [" + x[0] + "] Version " + x[3], "Starting package install...", G("Successfully installed")); x[2] = x[3]; x[3] = ""; });
      s.flags.wgUpgrade = 1;
      return out;
    }
    if (cmd === "uninstall" || cmd === "remove" || cmd === "rm") {
      f = wgFind(s, a); if (f.err) return f.err;
      var inst = f.hit.filter(function (p) { return s.apps.some(function (x) { return x[0] === p.id; }); });
      if (!inst.length) return ["No installed package found matching input criteria."];
      var id = inst[0].id, ww = WINGET.filter(function (x) { return x[0] === id; })[0];
      s.apps = s.apps.filter(function (x) { return x[0] !== id; });
      if (ww) { var pd = at(s, appDir(s, ww).slice(0, 2)); if (pd) delete at(s, ["Program Files"]).n.c[pd.p[1]]; }
      s.flags.wgUninstall = (s.flags.wgUninstall || []).concat([id]);
      return ["Found " + inst[0].name + " [" + id + "]", "Starting package uninstall...", G("Successfully uninstalled")];
    }
    return ["Windows Package Manager v1.9.25200", "Copyright (c) Microsoft Corporation. All rights reserved.", "", "The following commands are available:",
      "  install    Installs the given package", "  search     Find and show basic info of packages", "  list       Display installed packages",
      "  upgrade    Shows and performs available upgrades", "  uninstall  Uninstalls the given package", T("Παράδειγμα: winget search 7zip")];
  };

  // tar (υπάρχει στα Windows 10/11): -c φτιάχνει, -t δείχνει, -x βγάζει · -a και .zip = ZIP · -f το αρχείο · -C ο φάκελος
  function zipSize(n) {
    if (n.t === "d") return Object.keys(n.c).reduce(function (t, k) { return t + zipSize(n.c[k]); }, 0);
    return Math.round(fsize(n) * (n.x ? 0.45 : 0.97));   // το κείμενο «μαζεύει», οι εικόνες σχεδόν καθόλου
  }
  WIN.tar = function (s, a) {
    var fl = "", file = null, dirC = null, rest = [];
    for (var i = 0; i < a.length; i++) {
      var x = a[i];
      if (x === "-C" && a[i + 1]) { dirC = unq(a[++i]); continue; }
      if (/^-[a-z]+$/i.test(x)) { fl += x.slice(1); if (/f$/.test(x) && a[i + 1]) file = unq(a[++i]); continue; }
      rest.push(unq(x));
    }
    if (!file) return [E("tar: Must specify one of -c, -r, -t, -u, -x"), T("Παράδειγμα: tar -a -c -f ergasies.zip Documents")];
    var arr = resolve(s, file);
    if (/c/.test(fl)) {
      if (!rest.length) return [E("tar: no files or directories specified")];
      var entries = [], out = [];
      for (var j = 0; j < rest.length; j++) {
        var r = at(s, resolve(s, rest[j]));
        if (!r) return [E("tar: " + rest[j] + ": Couldn't visit directory")];
        (function walk(n, path) {
          entries.push([path + (n.t === "d" ? "/" : ""), n.t === "d" ? null : clone(n)]);
          if (/v/.test(fl)) out.push("a " + path);
          if (n.t === "d") Object.keys(n.c).forEach(function (k) { if (!hidden(n.c[k])) walk(n.c[k], path + "/" + k); });
        })(r.n, rest[j].replace(/[\\/]+$/, "").replace(/\\/g, "/"));
      }
      var par = parentOf(s, arr);
      if (!par) return [E("tar: Failed to open '" + file + "'")];
      if (!canWrite(s, arr)) return [E("tar: Failed to open '" + file + "': Permission denied")];
      var zip = /a/.test(fl) && /\.zip$/i.test(file);
      par.n.c[arr[arr.length - 1]] = { t: "f", x: "", sz: entries.reduce(function (t, e) { return t + (e[1] ? zipSize(e[1]) : 0); }, 0) + 22 + entries.length * 76, m: NOW(), zip: entries };
      s.flags.tarC = 1; if (zip) s.flags.tarZip = 1;
      if (/\.zip$/i.test(file) && !/a/.test(fl)) out.push(T("Χωρίς -a το tar φτιάχνει αρχείο .tar με όνομα .zip! Βάλε -a για αληθινό ZIP."));
      return out;
    }
    var z = at(s, arr);
    if (!z) return [E("tar: Error opening archive: Failed to open '" + file + "'")];
    if (!z.n.zip) return [E("tar: Error opening archive: Unrecognized archive format")];
    if (/t/.test(fl)) { s.flags.tarT = 1; return z.n.zip.map(function (e) { return e[0]; }); }
    if (/x/.test(fl)) {
      var base = dirC ? resolve(s, dirC) : s.cwd.slice(), b = at(s, base);
      if (!b || b.n.t !== "d") return [E("tar: could not chdir to '" + (dirC || "") + "'"), T("Ο φάκελος του -C πρέπει να υπάρχει: φτιάξ' τον πρώτα με md.")];
      if (!canWrite(s, base)) return [E("tar: Permission denied")];
      var outx = [];
      z.n.zip.forEach(function (e) {
        var parts = e[0].replace(/\/$/, "").split("/");
        if (!e[1]) mkdirp(s, base.concat(parts));
        else mkdirp(s, base.concat(parts.slice(0, -1))).c[parts[parts.length - 1]] = clone(e[1]);
        if (/v/.test(fl)) outx.push("x " + e[0]);
      });
      s.flags.tarX = 1;
      return outx;
    }
    return [E("tar: Must specify one of -c, -r, -t, -u, -x")];
  };

  var ASSOC = { ".txt": "txtfile", ".bat": "batfile", ".cmd": "cmdfile", ".exe": "exefile", ".zip": "CompressedFolder", ".png": "pngfile", ".jpg": "jpegfile",
    ".html": "htmlfile", ".pdf": "MSEdgePDF", ".docx": "Word.Document.12", ".mp3": "WMP11.AssocFile.MP3", ".lnk": "lnkfile", ".ini": "inifile" };
  WIN.assoc = function (s, a) {
    var x = (a[0] || "").toLowerCase();
    if (!x) return Object.keys(ASSOC).map(function (k) { return k + "=" + ASSOC[k]; });
    if (/=/.test(x)) return [E("Access is denied."), T("Την αλλαγή συσχέτισης την κάνει ο διαχειριστής. Ο χρήστης τη διαλέγει από «Άνοιγμα με…» στην Εξερεύνηση.")];
    s.flags.assoc = (s.flags.assoc || []).concat([x]);
    return ASSOC[x] ? [x + "=" + ASSOC[x]] : ["File association not found for extension " + x];
  };
  WIN.powercfg = function (s, a) {
    var c = (a[0] || "").toLowerCase(), cur = POWER.filter(function (p) { return p[0] === s.power; })[0];
    if (c === "/list" || c === "/l") { s.flags.pcList = 1; return ["", "Existing Power Schemes (* Active)", "-----------------------------------"].concat(POWER.map(function (p) { return "Power Scheme GUID: " + p[0] + "  (" + p[1] + ")" + (p[0] === s.power ? " *" : ""); })); }
    if (c === "/getactivescheme") { s.flags.pcGet = 1; return ["Power Scheme GUID: " + cur[0] + "  (" + cur[1] + ")"]; }
    if (c === "/setactive" || c === "/s") {
      var v = unq(a[1] || "").toLowerCase(), p = POWER.filter(function (x) { return x[0] === v || x[2].toLowerCase() === v; })[0];
      if (!p) return ["Invalid Parameters -- try \"/?\" for help", T("Δώσε το GUID από το powercfg /list ή ένα από τα SCHEME_MIN, SCHEME_MAX, SCHEME_BALANCED.")];
      s.power = p[0]; s.flags.pcSet = p[1]; return [];
    }
    return ["", "POWERCFG /COMMAND [ARGUMENTS]", "", "  /LIST, /L          Lists all power schemes.", "  /GETACTIVESCHEME   Retrieves the currently active power scheme.", "  /SETACTIVE, /S     Makes a power scheme active on the system."];
  };
  function svcLines(s, k) {
    var v = s.svc[k], run = v[1] === "RUNNING";
    return ["", "SERVICE_NAME: " + k, "        TYPE               : 20  WIN32_SHARE_PROCESS", "        STATE              : " + (run ? "4  RUNNING" : "1  STOPPED"),
      run ? "                                (STOPPABLE, NOT_PAUSABLE, ACCEPTS_SHUTDOWN)" : null, "        WIN32_EXIT_CODE    : 0  (0x0)", "        SERVICE_EXIT_CODE  : 0  (0x0)",
      "        CHECKPOINT         : 0x0", "        WAIT_HINT          : 0x0"].filter(function (x) { return x !== null; });
  }
  WIN.sc = function (s, a) {
    var c = (a[0] || "").toLowerCase(), k = (a[1] || "").toLowerCase();
    if (c === "query") {
      if (!k) return Object.keys(s.svc).filter(function (x) { return s.svc[x][1] === "RUNNING"; }).reduce(function (o, x) { return o.concat(svcLines(s, x)); }, []);
      if (!s.svc[k]) return ["[SC] EnumQueryServicesStatus:OpenService FAILED 1060:", "", "The specified service does not exist as an installed service."];
      s.flags["sc_" + k] = 1;
      return svcLines(s, k);
    }
    if (c === "start" || c === "stop") { s.flags.svcDenied = 1; return ["[SC] " + (c === "start" ? "StartService" : "ControlService") + ": OpenService FAILED 5:", "", E("Access is denied."), T("Για να ξεκινήσεις ή να σταματήσεις υπηρεσία χρειάζεσαι Γραμμή εντολών ως διαχειριστής (ή services.msc).")]; }
    return ["DESCRIPTION:", "        SC is a command line program used for communicating with the Service Control Manager and services.", T("Παράδειγμα: sc query audiosrv")];
  };
  WIN.net = function (s, a) {
    var c = (a[0] || "").toLowerCase();
    if (c === "start" && a[1]) { s.flags.svcDenied = 1; return ["System error 5 has occurred.", "", E("Access is denied."), T("Θέλει δικαιώματα διαχειριστή: δεξί κλικ στη Γραμμή εντολών → Εκτέλεση ως διαχειριστής.")]; }
    if (c === "start") return ["These Windows services are started:", ""].concat(Object.keys(s.svc).filter(function (k) { return s.svc[k][1] === "RUNNING"; }).map(function (k) { return "   " + s.svc[k][0]; }), ["", "The command completed successfully."]);
    if (c === "user") return ["", "User accounts for \\\\SAEK-PC07", "", "-------------------------------------------------------------------------------", "Administrator            DefaultAccount           Guest", USER, "The command completed successfully."];
    return ["The syntax of this command is:", "", "NET [ START | STOP | USER | ... ]"];
  };
  WIN.chkdsk = function (s) {
    s.flags.chkdsk = 1;
    return [E("Access Denied as you do not have sufficient privileges or the disk may be locked by another process."), E("You have to invoke this utility running in elevated mode and make sure the disk is unlocked."),
      T("Το chkdsk ελέγχει τον δίσκο για λάθη και χαλασμένους τομείς. Ως διαχειριστής: chkdsk C: /f (ο έλεγχος γίνεται στην επόμενη επανεκκίνηση).")];
  };
  var GUI_TOOLS = {
    cleanmgr: "Ανοίγει η Εκκαθάριση δίσκου: διαλέγεις τον C: και τσεκάρεις τι θα σβηστεί (Προσωρινά αρχεία, Κάδος ανακύκλωσης, Αρχεία καταγραφής…).",
    msconfig: "Ανοίγει η Ρύθμιση συστήματος: στην καρτέλα «Εκκίνηση» υπάρχει η «Ασφαλής εκκίνηση» (Safe Mode) για την επόμενη επανεκκίνηση.",
    rstrui: "Ανοίγει η Επαναφορά Συστήματος: διαλέγεις ένα σημείο επαναφοράς και το σύστημα γυρίζει σε εκείνη την κατάσταση (τα προσωπικά αρχεία δεν αλλάζουν).",
    eventvwr: "Ανοίγει η Προβολή συμβάντων: Αρχεία καταγραφής των Windows → Σύστημα / Εφαρμογή. Ψάχνεις τα κόκκινα «Σφάλμα» και «Κρίσιμο».",
    "eventvwr.msc": "Ανοίγει η Προβολή συμβάντων: Αρχεία καταγραφής των Windows → Σύστημα / Εφαρμογή. Ψάχνεις τα κόκκινα «Σφάλμα» και «Κρίσιμο».",
    "devmgmt.msc": "Ανοίγει η Διαχείριση Συσκευών: μια συσκευή με κίτρινο θαυμαστικό έχει πρόβλημα οδηγού (δεξί κλικ → Ενημέρωση προγράμματος οδήγησης).",
    "services.msc": "Ανοίγουν οι Υπηρεσίες: κάθε υπηρεσία έχει κατάσταση (Εκτελείται / Διακόπηκε) και τύπο εκκίνησης (Αυτόματα / Μη αυτόματα / Απενεργοποιημένη).",
    "diskmgmt.msc": "Ανοίγει η Διαχείριση δίσκων: οι δίσκοι και τα διαμερίσματα (C:, D: …) με το μέγεθος και τον ελεύθερο χώρο τους."
  };
  Object.keys(GUI_TOOLS).forEach(function (k) { WIN[k] = function (s) { s.flags["tool_" + k] = 1; return [T(GUI_TOOLS[k])]; }; });
  WIN.shutdown = function (s, a) {
    s.flags.shutdown = 1;
    if (has(a, "/o")) return [T("Επανεκκίνηση στις «Επιλογές εκκίνησης για προχωρημένους»: Αντιμετώπιση προβλημάτων → Επιλογές για προχωρημένους → Ρυθμίσεις εκκίνησης → 4 = Ασφαλής λειτουργία."), T("Στον εξομοιωτή δεν κλείνει τίποτα 😉")];
    if (has(a, "/a")) return [E("Unable to abort the system shutdown because no shutdown was in progress.(1116)")];
    return [T("Στα αληθινά Windows: shutdown /s = σβήσιμο, /r = επανεκκίνηση, /t 0 = τώρα, /a = ακύρωση. Στον εξομοιωτή δεν κλείνει τίποτα 😉")];
  };

  WIN.chdir = WIN.cd; WIN.md = WIN.mkdir; WIN.rd = WIN.rmdir; WIN.erase = WIN.del; WIN.rename = WIN.ren;
  Object.keys(WIN_APPS).forEach(function (k) { if (!WIN[k]) WIN[k] = function (s) { return winApp(s, k); }; });

  function winCopyMove(s, a, mv) {
    var ps = a.filter(function (x) { return x[0] !== "/"; });
    if (ps.length < 2) return [E("The syntax of the command is incorrect.")];
    var sArr = resolve(s, ps[0]);
    if (/[*?]/.test(sArr[sArr.length - 1])) {   // copy *.txt Backup
      var m = glob(sArr.pop()), sp = at(s, sArr), dd = at(s, resolve(s, ps[1]));
      var hits = sp && sp.n.t === "d" ? Object.keys(sp.n.c).filter(function (k) { return m.test(k) && sp.n.c[k].t === "f" && !hidden(sp.n.c[k]); }) : [];
      if (!hits.length) return [E("The system cannot find the file specified."), "        0 file(s) " + (mv ? "moved." : "copied.")];
      if (!dd || dd.n.t !== "d") return [E("The system cannot find the path specified."), T("Με μάσκα, ο προορισμός πρέπει να είναι φάκελος που υπάρχει. Φτιάξ' τον πρώτα με md.")];
      if (!canWrite(s, dd.p) || (mv && !canWrite(s, sp.p))) return [E("Access is denied.")];
      var lines = [];
      hits.forEach(function (k) {
        dd.n.c[k] = mv ? sp.n.c[k] : clone(sp.n.c[k]);
        if (mv) delete sp.n.c[k];
        lines.push(mv ? pathStr(s, sp.p.concat(k)) : k);
      });
      s.flags.copyMask = 1;
      return lines.concat(["        " + hits.length + " file(s) " + (mv ? "moved." : "copied.")]);
    }
    var r = at(s, sArr);
    if (!r) return [E("The system cannot find the file specified.")];
    if (r.n.t === "d" && !mv) return [E("The system cannot find the file specified."), T("Το copy αντιγράφει αρχεία. Για φακέλους στα αληθινά Windows υπάρχει το xcopy / robocopy.")];
    var dArr = resolve(s, ps[1]), d = at(s, dArr), par, name;
    if (d && d.n.t === "d") { par = d; name = r.p[r.p.length - 1]; }
    else { par = parentOf(s, dArr); name = dArr[dArr.length - 1]; if (!par) return [E("The system cannot find the path specified.")]; }
    if (!canWrite(s, par.p) || (mv && !canWrite(s, r.p))) return [E("Access is denied.")];
    var copy = r.n.t === "d" || mv ? r.n : clone(r.n);
    if (mv) delete parentOf(s, r.p).n.c[r.p[r.p.length - 1]];
    par.n.c[name] = copy;
    return ["        1 file(s) " + (mv ? "moved." : "copied.")];
  }

  // αντίγραφο αρχείου ή ολόκληρου φακέλου (με τα χαρακτηριστικά +R/+H)
  function clone(n) {
    var o;
    if (n.t !== "d") o = { t: "f", x: n.x, sz: n.sz, m: n.m, a: n.a ? { a: n.a.a, r: n.a.r, h: n.a.h, s: n.a.s } : undefined };
    else {
      var c = {};
      Object.keys(n.c).forEach(function (k) { c[k] = clone(n.c[k]); });
      o = { t: "d", c: c, m: NOW() };
    }
    if (n.mode != null) o.mode = n.mode;   // Linux: τα δικαιώματα ταξιδεύουν μαζί (π.χ. μέσα σε ένα .tar.gz)
    return o;
  }
  function mkdirp(s, arr) {
    var n = s.root;
    arr.forEach(function (x) { var r = child(n, x, true); if (!r) { n.c[x] = D(); n.c[x].m = NOW(); n = n.c[x]; } else n = r.n; });
    return n;
  }

  // xcopy πηγή προορισμός [/s] [/e] [/i]: αντιγράφει αρχεία και (με /s, /e) και τους υποφακέλους
  function winXcopy(s, a) {
    var ps = a.filter(function (x) { return x[0] !== "/"; }), sub = has(a, "/s") || has(a, "/e"), empty = has(a, "/e"), asDir = has(a, "/i");
    if (!ps.length) return [E("Invalid number of parameters"), T("Παράδειγμα: xcopy Documents Backup\\Documents /e /i")];
    var sArr = resolve(s, ps[0]), mask = null;
    if (/[*?]/.test(sArr[sArr.length - 1])) mask = glob(sArr.pop());
    var src = at(s, sArr);
    if (!src) return [E("File not found - " + unq(ps[0])), "0 File(s) copied"];
    var dArr = ps[1] ? resolve(s, ps[1]) : s.cwd.slice(), dst = at(s, dArr), single = src.n.t !== "d";
    if (dst && dst.n.t !== "d" && !single) return [E("Cannot perform a cyclic copy")];
    if (!dst && !single && !asDir) return ["Does " + pathStr(s, dArr) + " specify a file name", "or directory name on the target", "(F = file, D = directory)? ",
      T("Στα αληθινά Windows εδώ πατάς D (φάκελος). Βάλε /i στο τέλος και το xcopy το καταλαβαίνει μόνο του.")];
    if (!canWrite(s, dArr)) return [E("Access denied"), "0 File(s) copied"];
    if (isInside(dArr, sArr) && !single) return [E("Cannot perform a cyclic copy"), "0 File(s) copied"];
    var shown = unq(ps[0]).replace(/[\\/]+$/, ""), list = [];
    if (single) {
      var tgt = dst && dst.n.t === "d" ? dst.n : mkdirp(s, dArr.slice(0, -1)), nm = dst && dst.n.t === "d" ? src.p[src.p.length - 1] : dArr[dArr.length - 1];
      tgt.c[nm] = clone(src.n); list.push(shown);
    } else {
      (function walk(from, to, rel, top) {
        Object.keys(from.c).forEach(function (k) {
          var n = from.c[k];
          if (n.t === "f") { if ((!top || !mask || mask.test(k)) && !hidden(n)) { to.c[k] = clone(n); list.push(shown + "\\" + rel + k); } }
          else if (sub && (empty || Object.keys(n.c).length)) { if (!child(to, k, true)) { to.c[k] = D(); to.c[k].m = NOW(); } walk(n, child(to, k, true).n, rel + k + "\\", false); }
        });
      })(src.n, mkdirp(s, dArr), "", true);
    }
    s.flags.xcopy = 1; if (sub) s.flags.xcopySub = 1;
    return list.concat([list.length + " File(s) copied"]);
  }

  // robocopy πηγή προορισμός [μάσκα] [/e]: αντιγράφει όσα λείπουν ή άλλαξαν και βγάζει σύνοψη
  function winRobocopy(s, a) {
    var ps = a.filter(function (x) { return x[0] !== "/"; }), sub = has(a, "/e") || has(a, "/s") || has(a, "/mir");
    if (ps.length < 2) return ["", "-------------------------------------------------------------------------------", "   ROBOCOPY     ::     Robust File Copy for Windows", "-------------------------------------------------------------------------------", "",
      "               Usage :: ROBOCOPY source destination [file [file]...] [options]", T("Παράδειγμα: robocopy Pictures Backup\\Pictures /e")];
    var src = at(s, resolve(s, ps[0])), dArr = resolve(s, ps[1]), mask = glob(unq(ps[2] || "*.*").replace(/^\*\.\*$/, "*"));
    if (!src || src.n.t !== "d") return [E("ERROR 2 (0x00000002) Accessing Source Directory " + pathStr(s, resolve(s, ps[0])) + "\\"), E("The system cannot find the file specified.")];
    if (!canWrite(s, dArr)) return [E("ERROR 5 (0x00000005) Accessing Destination Directory " + pathStr(s, dArr) + "\\"), E("Access is denied.")];
    var dirs = [0, 0, 0], files = [0, 0, 0], log = [], d = new Date();
    (function walk(from, to, path, top) {
      dirs[0]++;
      var made = !to;
      if (!to) { to = mkdirp(s, path); dirs[1]++; } else dirs[2]++;
      var fl = Object.keys(from.c).filter(function (k) { return from.c[k].t === "f" && mask.test(k); });
      log.push("\t  " + (made ? "New Dir " : "        ") + lpad(fl.length, 10) + "\t" + pathStr(s, path) + "\\");
      fl.forEach(function (k) {
        var n = from.c[k], old = child(to, k, true);
        files[0]++;
        if (old && old.n.t === "f" && old.n.x === n.x && old.n.sz === n.sz) { files[2]++; return; }
        to.c[old ? old.k : k] = clone(n); files[1]++;
        log.push("\t    " + (old ? "Newer   " : "New File") + "\t\t" + lpad(fsize(n), 8) + "\t" + k);
      });
      if (sub) Object.keys(from.c).forEach(function (k) { if (from.c[k].t === "d") { var c = child(to, k, true); walk(from.c[k], c && c.n, path.concat(k), false); } });
    })(src.n, (function () { var r = at(s, dArr); return r && r.n.t === "d" ? r.n : null; })(), dArr, true);
    s.flags.robocopy = 1; s.robo = (s.robo || 0) + 1;
    var line = "------------------------------------------------------------------------------";
    function row(lbl, v) { return "   " + pad(lbl, 6) + ":" + [v[0], v[1], v[2], 0, 0, 0].map(function (x) { return lpad(x, 10); }).join(""); }
    return ["", "-------------------------------------------------------------------------------", "   ROBOCOPY     ::     Robust File Copy for Windows", "-------------------------------------------------------------------------------", "",
      "  Started : " + EN_D[d.getDay()] + ", " + d.getDate() + " " + EN_M[d.getMonth()] + " " + d.getFullYear() + " " + hms(d),
      "   Source : " + pathStr(s, src.p) + "\\", "     Dest : " + pathStr(s, dArr) + "\\", "", "    Files : " + unq(ps[2] || "*.*"), "",
      "  Options : " + unq(ps[2] || "*.*") + (sub ? " /S /E" : "") + " /DCOPY:DA /COPY:DAT /R:1000000 /W:30", "", line, ""].concat(log, ["", line, "",
      "               Total    Copied   Skipped  Mismatch    FAILED    Extras", row("Dirs", dirs), row("Files", files), "",
      T(files[2] ? "Skipped: όσα υπήρχαν ήδη ίδια στον προορισμό δεν ξαναγράφτηκαν. Γι' αυτό το robocopy είναι ιδανικό για αντίγραφα ασφαλείας." : "Ξανατρέξε την ίδια εντολή: όσα υπάρχουν ήδη θα πάνε στη στήλη Skipped.")]);
  }

  var DRIVERS = [
    ["ACPI", "Microsoft ACPI Driver", "Kernel"], ["disk", "Disk Driver", "Kernel"], ["e1dexpress", "Intel(R) PRO/1000 PCI Express", "Kernel"],
    ["HDAudBus", "Microsoft UAA Bus Driver for", "Kernel"], ["igfxn", "igfxn", "Kernel"], ["IntcAzAudAdd", "Realtek High Definition Audio", "Kernel"], ["kbdhid", "Keyboard HID Driver", "Kernel"],
    ["mouhid", "Mouse HID Driver", "Kernel"], ["Ntfs", "Ntfs", "File System"], ["stornvme", "Microsoft Standard NVM Expres", "Kernel"],
    ["Tcpip", "TCP/IP Protocol Driver", "Kernel"], ["USBXHCI", "USB xHCI Compliant Host Contr", "Kernel"], ["usbhub3", "USB Hub 3.0", "Kernel"],
    ["WdFilter", "Microsoft Defender Antivirus", "File System"], ["Wof", "Windows Overlay File System F", "File System"]
  ];

  function winAttrib(s, a) {
    var fl = a.filter(function (x) { return /^[+-][rhsa]$/i.test(x); }), ps = a.filter(function (x) { return !/^[+-][rhsa]$/i.test(x) && x[0] !== "/"; });
    var arr = ps[0] ? resolve(s, ps[0]) : s.cwd.concat("*"), name = arr.pop(), par = at(s, arr);
    if (!par || par.n.t !== "d") return [E("The system cannot find the path specified.")];
    var re = glob(name), keys = Object.keys(par.n.c).filter(function (k) { return re.test(k) && (/[*?]/.test(name) ? par.n.c[k].t === "f" : true); });
    if (!keys.length) return ["File not found - " + pathStr(s, par.p.concat(name))];
    if (fl.length && !canWrite(s, par.p)) return [E("Access denied - " + pathStr(s, par.p.concat(keys[0])))];
    if (fl.length && fl.some(function (f) { return /^[+-]s$/i.test(f); })) return [E("Access denied - " + pathStr(s, par.p.concat(keys[0]))), T("Το S (αρχείο συστήματος) το βάζει το ίδιο το ΛΣ. Δοκίμασε +R (μόνο ανάγνωση) ή +H (κρυφό).")];
    var out = [];
    keys.forEach(function (k) {
      var n = par.n.c[k];
      n.a = n.a || { a: n.t === "f" };
      if (fl.length) fl.forEach(function (f) { var on = f[0] === "+", c = f[1].toLowerCase(); n.a[c] = on; s.flags["attr" + (on ? "+" : "-") + c] = 1; });
      else out.push((n.a.a ? "A" : " ") + "    " + (n.a.s ? "S" : " ") + (n.a.h ? "H" : " ") + (n.a.r ? "R" : " ") + "        " + pathStr(s, par.p.concat(k)));
    });
    if (!fl.length) s.flags.attribShown = 1;
    return out;
  }

  // ================= LINUX =================
  var LNX_HELP = [
    ["cat", "Δείχνει το περιεχόμενο αρχείου", "cat /etc/os-release"],
    ["cd", "Αλλάζει φάκελο (σκέτο cd = πίσω στο σπίτι σου)", "cd Desktop  ·  cd ..  ·  cd ~"],
    ["clear", "Καθαρίζει την οθόνη", "clear"],
    ["cp", "Αντιγράφει αρχείο", "cp ergasia.txt antigrafo.txt"],
    ["date", "Ημερομηνία και ώρα", "date"],
    ["df", "Χώρος στους δίσκους", "df -h"],
    ["echo", "Εμφανίζει μήνυμα (με > το γράφει σε αρχείο)", "echo Γεια > hello.txt"],
    ["free", "Μνήμη RAM", "free -h"],
    ["grep", "Ψάχνει γραμμές με μια λέξη (συνήθως μετά από |)", "ps aux | grep firefox"],
    ["history", "Οι εντολές που έγραψες", "history"],
    ["ip", "Ρυθμίσεις δικτύου", "ip a"],
    ["kill", "Στέλνει σήμα σε διεργασία (-9 = αναγκαστικά, -STOP = πάγωμα, -CONT = συνέχεια)", "kill 1234  ·  kill -9 1234  ·  kill -STOP 1234"],
    ["killall", "Τερματίζει διεργασίες με βάση το όνομα", "killall firefox"],
    ["nice", "Ξεκινά πρόγραμμα με χαμηλότερη προτεραιότητα (nice 0 έως 19)", "nice -n 10 gedit &"],
    ["renice", "Αλλάζει το nice μιας διεργασίας που ήδη τρέχει", "renice -n 15 -p 1234"],
    ["sort", "Ταξινομεί γραμμές (-n αριθμητικά, -k στήλη, -r αντίστροφα)", "sort -k3 -n procs.txt"],
    ["ls", "Δείχνει αρχεία και φακέλους (-l λεπτομέρειες, -a και κρυφά)", "ls -la"],
    ["lscpu", "Πληροφορίες επεξεργαστή", "lscpu"],
    ["man", "Εγχειρίδιο εντολής", "man ls"],
    ["mkdir", "Δημιουργεί φάκελο", "mkdir saek"],
    ["mv", "Μετακινεί ή μετονομάζει", "mv hello.txt geia.txt"],
    ["ping", "Ελέγχει αν απαντά ένας υπολογιστής", "ping google.com"],
    ["ps", "Δείχνει διεργασίες (aux = όλες)", "ps aux"],
    ["pwd", "Σε ποιον φάκελο βρίσκεσαι", "pwd"],
    ["rm", "Διαγράφει αρχείο (-r και φάκελο)", "rm hello.txt"],
    ["rmdir", "Διαγράφει άδειο φάκελο", "rmdir saek"],
    ["top", "Διεργασίες ταξινομημένες κατά CPU", "top"],
    ["touch", "Δημιουργεί άδειο αρχείο", "touch notes.txt"],
    ["uname", "Πληροφορίες πυρήνα / ΛΣ", "uname -a"],
    ["uptime", "Πόση ώρα είναι ανοιχτός ο υπολογιστής", "uptime"],
    ["whoami", "Ποιος χρήστης είσαι", "whoami"],
    ["find", "Ψάχνει αρχεία με βάση το όνομα (-name) ή το είδος (-type f/d)", "find ~ -name \"*.txt\""],
    ["less", "Δείχνει μεγάλο αρχείο σελίδα-σελίδα (q για έξοδο)", "less /etc/passwd"],
    ["head", "Οι πρώτες γραμμές ενός αρχείου (-n πόσες)", "head -n 5 arxeio.txt"],
    ["tail", "Οι τελευταίες γραμμές ενός αρχείου (-n πόσες)", "tail -n 5 arxeio.txt"],
    ["wc", "Μετρά γραμμές (-l), λέξεις, χαρακτήρες", "wc -l arxeio.txt"],
    ["tree", "Δείχνει φακέλους σαν δέντρο (θέλει sudo apt install tree)", "tree Documents"],
    ["chmod", "Αλλάζει δικαιώματα (u/g/o + - r/w/x ή αριθμοί)", "chmod u+x script.sh  ·  chmod 640 arxeio.txt"],
    ["chown", "Αλλάζει ιδιοκτήτη (μόνο ο διαχειριστής)", "sudo chown maria:maria arxeio.txt"],
    ["sudo", "Τρέχει μία εντολή ως διαχειριστής (root) ή ως άλλος χρήστης (-u)", "sudo apt update  ·  sudo -u maria ls"],
    ["adduser", "Νέος χρήστης ή χρήστης σε ομάδα (με sudo)", "sudo adduser maria  ·  sudo adduser maria sudo"],
    ["groups", "Σε ποιες ομάδες ανήκει ένας χρήστης", "groups  ·  groups maria"],
    ["id", "uid, κύρια ομάδα και όλες οι ομάδες", "id maria"],
    ["apt", "Πακέτα: update, install, remove, list, search (με sudo)", "sudo apt install tree"],
    ["tar", "Αρχειοθέτηση και συμπίεση (c φτιάχνει, t δείχνει, x βγάζει, z gzip)", "tar -czvf backup.tar.gz Documents"],
    ["zip", "Συμπίεση σε .zip (-r και τους υποφακέλους)", "zip -r ergasies.zip Documents"],
    ["unzip", "Αποσυμπίεση .zip (-d σε φάκελο, -l μόνο λίστα)", "unzip ergasies.zip -d anaktisi"],
    ["hostnamectl", "Όνομα, ΛΣ, πυρήνας και υλικό (και αν είναι εικονική μηχανή)", "hostnamectl"]
  ];
  var LNX_CROSS = { dir: "ls", cls: "clear", tasklist: "ps aux", taskkill: "kill ή killall", type: "cat", ipconfig: "ip a", ver: "uname -a", systeminfo: "uname -a  και  lscpu", del: "rm", erase: "rm", copy: "cp", ren: "mv", move: "mv", md: "mkdir", rd: "rmdir", notepad: "gedit ή nano", start: "όνομα-προγράμματος &", findstr: "grep", find: "grep" };
  var LNX_APPS = { firefox: 1, gedit: 1, code: 1, nautilus: 1, "gnome-calculator": 1, libreoffice: 1 };

  // ---------- ιδιοκτήτης, ομάδα και δικαιώματα (Εργαστήριο 10) ----------
  // Κάθε κόμβος μπορεί να έχει own / grp / mode. Αν λείπουν, ισχύουν οι προεπιλογές του Ubuntu 24.04:
  // ό,τι είναι στο /home/X ανήκει στον X, όλα τα άλλα στον root · φάκελοι 755 (το «σπίτι» 750, /root 700, /tmp 1777) · αρχεία 644, προγράμματα 755.
  function oct(x) { return parseInt(x, 8); }
  function lOwn(n, p) { return n.own || (p[0] === "home" && p[1] ? p[1] : "root"); }
  function lGrp(n, p) { return n.grp || lOwn(n, p); }
  function lExe(n, k) { return !!(n.sz && !n.x && !/\.(png|jpe?g|gif|mp3|wav|pdf|zip|gz|tgz|tar|iso|ova|vdi|deb)$/i.test(k || "")); }
  function lMode(n, p) {
    if (n.mode != null) return n.mode;
    if (n.t === "d") return p.length === 2 && p[0] === "home" ? oct("750") : p.length === 1 && p[0] === "root" ? oct("700") : p.length === 1 && p[0] === "tmp" ? oct("1777") : oct("755");
    return lExe(n, p[p.length - 1]) ? oct("755") : oct("644");
  }
  function perms(n, p) {
    var m = lMode(n, p || []), r = n.t === "d" ? "d" : "-";
    for (var sh = 6; sh >= 0; sh -= 3) r += (m >> sh & 4 ? "r" : "-") + (m >> sh & 2 ? "w" : "-") + (m >> sh & 1 ? "x" : "-");
    if (m & 512) r = r.slice(0, 9) + (m & 1 ? "t" : "T");
    return r;
  }
  // χρήστες και ομάδες: s.users = { όνομα: { uid, groups: [...] } } (το πρώτο group είναι η κύρια ομάδα)
  var GIDS = { root: 0, adm: 4, cdrom: 24, sudo: 27, dip: 30, plugdev: 46, users: 100, lpadmin: 114, shadow: 42 };
  function lUsers(s) {
    if (!s.users) s.users = { root: { uid: 0, groups: ["root"] }, mathitis: { uid: 1000, groups: s.sudoer ? ["mathitis", "adm", "cdrom", "sudo", "dip", "plugdev", "users", "lpadmin"] : ["mathitis", "cdrom", "plugdev", "users"] } };
    return s.users;
  }
  function gid(s, g) { var u = lUsers(s)[g]; return GIDS[g] != null ? GIDS[g] : u ? u.uid : 1100; }
  function lWho(s) { return s.as || USER; }
  function lCan(s, n, p, bit) {   // bit: 4 = r, 2 = w, 1 = x
    var u = lWho(s);
    if (u === "root") return true;
    var m = lMode(n, p), us = lUsers(s)[u];
    if (lOwn(n, p) === u) return !!(m & (bit << 6));
    if (us && us.groups.indexOf(lGrp(n, p)) >= 0) return !!(m & (bit << 3));
    return !!(m & bit);
  }
  // x σε κάθε φάκελο του δρόμου και (αν δοθεί) bit στο τέλος → null αν επιτρέπεται (ή αν δεν υπάρχει), αλλιώς { p: πού κόπηκε }
  function lAccess(s, arr, bit) {
    var n = s.root, p = [];
    for (var i = 0; i < arr.length; i++) {
      if (!lCan(s, n, p, 1)) return { p: p.slice() };
      var r = child(n, arr[i]);
      if (!r) return null;
      n = r.n; p.push(r.k);
    }
    return bit && !lCan(s, n, p, bit) ? { p: p } : null;
  }
  // νέος κόμβος: ανήκει σε όποιον τον έφτιαξε (π.χ. στο /tmp ή με sudo)
  function stamp(s, n, p) { if (!s.win && lWho(s) !== lOwn(n, p)) { n.own = lWho(s); n.grp = lWho(s); } return n; }

  function lsName(k, n, p) {
    if (n.t === "d") return { h: '<b class="ld">' + esc(k) + "</b>", s: k };
    if (n.sz && !n.x && /\.(png|jpg)$/i.test(k)) return { h: '<b class="lp">' + esc(k) + "</b>", s: k };
    if (/\.(tar|gz|tgz|zip)$/i.test(k)) return { h: '<b class="lz">' + esc(k) + "</b>", s: k };
    if (p ? lMode(n, p) & 73 : lExe(n, k)) return { h: '<b class="lx">' + esc(k) + "</b>", s: k };
    return { h: esc(k), s: k };
  }
  function hsize(b) { return b < 1024 ? String(b) : b < 1048576 ? (b / 1024).toFixed(b < 10240 ? 1 : 0) + "K" : b < 1073741824 ? (b / 1048576).toFixed(b < 10485760 ? 1 : 0) + "M" : (b / 1073741824).toFixed(1) + "G"; }

  function lnxLs(s, a) {
    var flags = a.filter(function (x) { return /^-[a-zA-Z]+$/.test(x); }).join("");
    var long = /l/.test(flags), all = /a/.test(flags), dOnly = /d/.test(flags), hum = /h/.test(flags), rec = /R/.test(flags);
    var ps = a.filter(function (x) { return !/^-[a-zA-Z]+$/.test(x); });
    if (!ps.length) ps = ["."];
    var multi = ps.length > 1;
    var out = [];
    function listing(r, label, path) {
      var entries;
      if (r.n.t === "d" && !dOnly) {
        entries = Object.keys(r.n.c).filter(function (k) { return all || k[0] !== "."; }).sort(function (x, y) { return x.replace(/^\./, "").toLowerCase() < y.replace(/^\./, "").toLowerCase() ? -1 : 1; })
          .map(function (k) { return [k, r.n.c[k], path.concat(k)]; });
        if (all) entries = [[".", r.n, path], ["..", at(s, path.slice(0, -1)).n, path.slice(0, -1)]].concat(entries);
      } else entries = [[label, r.n, path]];
      if (long) {
        var tot = entries.reduce(function (t, e) { return t + Math.ceil(fsize(e[1]) / 4096) * 4; }, 0);
        if (r.n.t === "d" && !dOnly) out.push("total " + tot + (hum && tot ? "K" : ""));
        var wo = Math.max.apply(null, entries.map(function (e) { return lOwn(e[1], e[2]).length; })), wg = Math.max.apply(null, entries.map(function (e) { return lGrp(e[1], e[2]).length; }));
        entries.forEach(function (e) {
          var n = e[1], nm = lsName(e[0], n, e[2]);
          var pre = perms(n, e[2]) + " " + (n.t === "d" ? 2 : 1) + " " + pad(lOwn(n, e[2]), wo) + " " + pad(lGrp(n, e[2]), wg) + " " + lpad(hum ? hsize(fsize(n)) : fsize(n), hum ? 4 : 7) + " " + ldate(n.m) + " ";
          out.push({ h: esc(pre) + nm.h, s: pre + nm.s });
        });
      } else if (entries.length) {
        var parts = entries.map(function (e) { return lsName(e[0], e[1], e[2]); });
        if (s._tty === false) out = out.concat(parts);
        else out.push({ h: parts.map(function (x) { return x.h; }).join("  "), s: parts.map(function (x) { return x.s; }).join("  ") });
      }
      if (rec && r.n.t === "d" && !dOnly) entries.forEach(function (e) {
        if (e[1].t !== "d" || e[0] === "." || e[0] === "..") return;
        var lbl = (label === "." ? "." : label.replace(/\/$/, "")) + "/" + e[0];
        out.push("", lbl + ":");
        if (lAccess(s, e[2], 4) || lAccess(s, e[2], 1)) { out.push(E("ls: cannot open directory '" + lbl + "': Permission denied")); return; }
        listing({ n: e[1] }, lbl, e[2]);
      });
    }
    var plain = [];   // αρχεία (όχι φάκελοι) χωρίς -l: όλα σε μία γραμμή, πριν από τους φακέλους
    ps = ps.filter(function (p) {
      var r = at(s, resolve(s, p));
      if (long || !r || r.n.t === "d" || ps.length < 2 || lAccess(s, r.p, 0)) return true;
      plain.push(lsName(unq(p), r.n, r.p));
      return false;
    });
    if (plain.length) { if (s._tty === false) out = out.concat(plain); else out.push({ h: plain.map(function (x) { return x.h; }).join("  "), s: plain.map(function (x) { return x.s; }).join("  ") }); }
    ps.forEach(function (p, idx) {
      var arr = resolve(s, p), r = at(s, arr);
      if (plain.length && !idx) idx = 1;
      if (!r) { out.push(E("ls: cannot access '" + unq(p) + "': No such file or directory")); return; }
      if (lAccess(s, r.p, r.n.t === "d" && !dOnly ? 4 : 0)) { s.flags.lsDenied = 1; out.push(E("ls: cannot open directory '" + unq(p) + "': Permission denied")); if (lWho(s) !== USER) s.flags.lsDeniedAs = lWho(s); return; }
      if ((multi || rec) && (r.n.t === "d" && !dOnly)) { if (idx) out.push(""); out.push(unq(p) + ":"); }
      if (!r.p.length && !dOnly) s.flags.lsRoot = 1;
      listing(r, unq(p), r.p);
    });
    if (rec) s.flags.lsR = 1;
    return out;
  }

  function psRow(p) { return pad(p.user.length > 8 ? p.user.slice(0, 7) + "+" : p.user, 8) + lpad(p.pid, 8) + " " + lpad(p.cpu.toFixed(1), 4) + " " + lpad(p.mem.toFixed(1), 4) + " " + lpad(p.vsz, 7) + " " + lpad(p.rss, 6) + " " + pad(p.tty, 8) + " " + pad(p.stat, 4) + " " + pad(p.start, 5) + " " + lpad(p.time, 6) + " " + p.cmd; }
  function lnxPs(s, a, seg) {
    var opt = a.join(" ").replace(/-/g, "");
    var me = { pid: s.procs.next, user: USER, name: "ps", cmd: seg.trim(), cpu: 0, mem: 0.0, rss: 4400, vsz: 13900, stat: "R+", tty: "pts/0", start: hms(NOW()).slice(0, 5), time: "0:00", ni: 0 };
    var list = s.procs.list.concat([me]);
    // ps -o στήλες  ·  ps -l  ·  ps -p PID
    var cols = null, pp = null, longf = false, all = false;
    a.forEach(function (x, i) {
      if (/^-\w*o$/.test(x) && a[i + 1]) cols = a[i + 1];
      else if (/^-o\S+/.test(x)) cols = x.slice(2);
      if (x === "-p" && a[i + 1]) pp = a[i + 1].split(",").map(Number);
      if (/^-\w*l/.test(x)) longf = true;
      if (/^-\w*[eA]/.test(x) || /^a?ux$/.test(x)) all = true;
    });
    if (cols || longf || pp) {
      var base = pp ? list.filter(function (p) { return pp.indexOf(p.pid) >= 0; }) : all ? list : list.filter(function (p) { return p.tty === "pts/0"; });
      if (all) s.ran.psall = 1;
      if (longf && !cols) {
        s.flags.psNi = 1; s.flags.psStat = 1;
        return ["F S   UID     PID    PPID  C PRI  NI ADDR SZ WCHAN  TTY          TIME CMD"].concat(base.map(function (p) {
          var row = (p.user === "root" ? "1" : "0") + " " + p.stat[0] + " " + lpad(p.user === "root" ? 0 : 1000, 5) + " " + lpad(p.pid, 7) + " " + lpad(p.pid < 3 ? 0 : 1, 7) + " " + lpad(Math.round(p.cpu), 2) + " " + lpad(80 + p.ni, 3) + " " + lpad(p.ni, 3) + " -  " + lpad(Math.round(p.vsz / 4), 6) + " -      " + pad(p.tty, 8) + " 00:00:0" + rnd(0, 9) + " " + p.name;
          return p.stuck ? { c: "w", s: row } : row;
        }));
      }
      var PSC = { pid: ["PID", 7, "pid"], ppid: ["PPID", 7, function (p) { return p.pid < 3 ? 0 : 1; }], ni: ["NI", 3, "ni"], nice: ["NI", 3, "ni"], stat: ["STAT", 4, "stat", 1], s: ["S", 1, function (p) { return p.stat[0]; }, 1],
        comm: ["COMMAND", 0, "name"], cmd: ["CMD", 0, "cmd"], args: ["COMMAND", 0, "cmd"], command: ["COMMAND", 0, "cmd"], user: ["USER", 8, "user", 1], "%cpu": ["%CPU", 4, function (p) { return p.cpu.toFixed(1); }],
        pcpu: ["%CPU", 4, function (p) { return p.cpu.toFixed(1); }], "%mem": ["%MEM", 4, function (p) { return p.mem.toFixed(1); }], pmem: ["%MEM", 4, function (p) { return p.mem.toFixed(1); }], rss: ["RSS", 6, "rss"], tty: ["TT", 8, "tty", 1], time: ["TIME", 6, "time"] };
      var cs = (cols || "pid,tty,time,comm").split(",").map(function (c) { return c.trim().toLowerCase(); }).filter(Boolean);
      var unk = cs.filter(function (c) { return !PSC[c]; });
      if (unk.length) return [E("error: unknown user-defined format specifier \"" + unk[0] + "\""), T("Στήλες: pid, ppid, ni, stat, comm, cmd, user, %cpu, %mem, rss, tty, time")];
      if (cs.indexOf("ni") >= 0 || cs.indexOf("nice") >= 0) s.flags.psNi = 1;
      if (cs.indexOf("stat") >= 0 || cs.indexOf("s") >= 0) s.flags.psStat = 1;
      function cell(c, p, head) {
        var d = PSC[c], v = head ? d[0] : typeof d[2] === "function" ? d[2](p) : p[d[2]];
        return d[1] ? (d[3] ? pad(v, d[1]) : lpad(v, d[1])) : String(v);
      }
      return [cs.map(function (c) { return cell(c, null, true); }).join(" ")].concat(base.map(function (p) {
        var row = cs.map(function (c) { return cell(c, p); }).join(" ");
        return p.stuck ? { c: "w", s: row } : row;
      }));
    }
    if (/aux|ax|au/.test(opt)) {
      s.ran.psall = 1; s.flags.psStat = 1;
      return ["USER         PID %CPU %MEM     VSZ    RSS TTY      STAT START   TIME COMMAND"].concat(list.map(function (p) { return p.stuck ? { c: "w", s: psRow(p) } : psRow(p); }));
    }
    if (/ef/.test(opt)) {
      s.ran.psall = 1;
      return ["UID          PID    PPID  C STIME TTY          TIME CMD"].concat(list.map(function (p) { return pad(p.user, 8) + lpad(p.pid, 8) + lpad(p.pid < 3 ? 0 : 1, 8) + lpad(Math.round(p.cpu), 3) + " " + pad(p.start, 5) + " " + pad(p.tty, 8) + " 00:" + two(+p.time.split(":")[0] % 60) + ":" + p.time.split(":")[1] + " " + p.cmd; }));
    }
    var only = /e|A/.test(opt) ? list : list.filter(function (p) { return p.tty === "pts/0"; });
    if (only.length > 3) s.ran.psall = 1;
    return ["    PID TTY          TIME CMD"].concat(only.map(function (p) { return lpad(p.pid, 7) + " " + pad(p.tty, 8) + " 00:00:0" + rnd(0, 9) + " " + p.name; }));
  }

  function lnxTop(s) {
    s.ran.top = 1;
    var list = s.procs.list.slice().sort(function (x, y) { return y.cpu - x.cpu; });
    var nT = list.filter(function (p) { return p.stat[0] === "T"; }).length;
    if (nT) { s.flags.topStopped = 1; s._topT = nT; }
    var cpu = Math.min(99, list.reduce(function (t, p) { return t + p.cpu; }, 0) / 12 + 2).toFixed(1);
    var used = list.reduce(function (t, p) { return t + p.rss; }, 0) / 1024 + 1800;
    var out = ["top - " + hms(NOW()) + " up " + lpad(upFor(), 5) + ",  1 user,  load average: " + (cpu / 25).toFixed(2) + ", 0.98, 0.87",
      "Tasks: 214 total,   " + list.filter(function (p) { return p.stat[0] === "R"; }).length + " running, " + (213 - list.filter(function (p) { return p.stat[0] === "R" || p.stat[0] === "T"; }).length) + " sleeping,   " + list.filter(function (p) { return p.stat[0] === "T"; }).length + " stopped,   0 zombie",
      "%Cpu(s): " + lpad(cpu, 4) + " us,  3.1 sy,  0.0 ni, " + (96.9 - cpu).toFixed(1) + " id,  0.0 wa,  0.0 hi,  0.0 si",
      s.vm ? "MiB Mem :   3911.6 total,   1126.3 free,   1433.8 used,   1535.9 buff/cache" : "MiB Mem :  15803.6 total, " + lpad((15803.6 - used - 3371.6).toFixed(1), 8) + " free, " + lpad(used.toFixed(1), 8) + " used,   3371.6 buff/cache",
      s.vm ? "MiB Swap:   3901.0 total,   3901.0 free,      0.0 used.   2477.8 avail Mem" : "MiB Swap:   2048.0 total,   2048.0 free,      0.0 used. " + lpad((15803.6 - used).toFixed(1), 8) + " avail Mem", "",
      "    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND"];
    list.slice(0, 14).forEach(function (p) {
      var row = lpad(p.pid, 7) + " " + pad(p.user, 9) + lpad(p.ni < -19 ? "rt" : 20 + p.ni, 3) + lpad(p.ni, 4) + " " + lpad(p.vsz, 7) + " " + lpad(p.rss, 6) + " " + lpad(Math.round(p.rss / 4), 6) + " " + p.stat[0] + " " + lpad(p.cpu.toFixed(1), 5) + " " + lpad(p.mem.toFixed(1), 5) + " " + lpad(p.time + ".00", 9) + " " + p.name;
      out.push(p.stuck ? { c: "w", s: row } : row);
    });
    out.push(T("Στιγμιότυπο του top. Στο αληθινό top η λίστα ανανεώνεται συνέχεια και βγαίνεις πατώντας q."));
    return out;
  }

  function lnxKillProc(s, p, sig, out) {
    if (p.user === "root" || p.crit) { out.push(E("bash: kill: (" + p.pid + ") - Operation not permitted")); return false; }
    if (p.self) { out.push(T("Αυτό είναι το ίδιο το τερματικό (bash) που γράφεις! Δεν θα το κλείσουμε 😅")); return false; }
    if (sig === 19 || sig === 18) return lnxStopCont(s, p, sig, out);
    if (p.stuck && sig !== 9) { s.flags.triedTerm = 1; out.push(T("Η διεργασία " + p.pid + " (" + p.name + ") αγνόησε το σήμα SIGTERM, έχει κολλήσει! Δοκίμασε αναγκαστικά: kill -9 " + p.pid)); return false; }
    kill(s, p); return true;
  }
  function sigOf(a) { var m = a.filter(function (x) { return /^-(\d+|(SIG)?(KILL|TERM|STOP|CONT))$/i.test(x); })[0]; if (!m) return 15; m = m.slice(1).toUpperCase(); return /KILL/.test(m) ? 9 : /TERM/.test(m) ? 15 : /STOP/.test(m) ? 19 : /CONT/.test(m) ? 18 : +m; }
  // SIGSTOP (19): νάρκωση, κατάσταση T  ·  SIGCONT (18): αφύπνιση
  function lnxStopCont(s, p, sig, out) {
    if (sig === 19) {
      if (p.stat[0] !== "T") { p.prev = { stat: p.stat, cpu: p.cpu }; p.stat = "T" + p.stat.slice(1).replace(/[^lN<+]/g, ""); p.cpu = 0; }
      s.flags.stopped = 1;
      out.push(T("Η διεργασία " + p.pid + " (" + p.name + ") «πάγωσε» (νάρκωση, κατάσταση T). Μένει στη μνήμη αλλά δεν παίρνει επεξεργαστή. Ξύπνησέ τη με: kill -CONT " + p.pid));
    } else {
      if (p.prev) { p.stat = p.prev.stat; p.cpu = p.prev.cpu; p.prev = null; if (s.flags.stopped) s.flags.continued = 1; }
      out.push(T("Η διεργασία " + p.pid + " (" + p.name + ") ξύπνησε (αφύπνιση) και συνεχίζει από εκεί που είχε μείνει."));
    }
    return false;
  }
  // το γράμμα N (nice > 0) ή < (nice < 0) στη στήλη STAT
  function niStat(p) { var st = p.stat[0] + p.stat.slice(1).replace(/[N<]/g, ""); p.stat = p.ni > 0 ? st[0] + "N" + st.slice(1) : p.ni < 0 ? st[0] + "<" + st.slice(1) : st; }

  // το αρχείο σε μια εντολή sort (παραλείπει παραμέτρους και την τιμή του -k)
  function sortFile(a) {
    var f = null;
    a.forEach(function (x, i) { if (x[0] !== "-" && a[i - 1] !== "-k") f = x; });
    return f;
  }

  function lnxReadFile(s, p) {
    var r = at(s, resolve(s, p));
    if (!r) return { err: "No such file or directory" };
    if (r.n.t === "d") return { err: "Is a directory" };
    if (lAccess(s, r.p, 4)) { s.flags.readDenied = (s.flags.readDenied || 0) + 1; if (lWho(s) !== USER) s.flags.readDeniedAs = lWho(s); return { err: "Permission denied" }; }
    return { lines: r.n.x.replace(/\n$/, "").split("\n"), n: r.n };
  }

  var LNX = {
    help: function () {
      var out = ["GNU bash, version 5.2.21(1)-release (x86_64-pc-linux-gnu)", "Εντολές του εξομοιωτή:", ""];
      LNX_HELP.forEach(function (h) { out.push(pad(h[0], 10) + h[1]); });
      out.push(T("Για κάθε εντολή: man <εντολή>, π.χ. man ls"));
      return out;
    },
    man: function (s, a) {
      if (!a[0]) return ["What manual page do you want?", "For example, try 'man man'."];
      var h = LNX_HELP.filter(function (x) { return x[0] === a[0]; })[0];
      if (!h) return [E("No manual entry for " + a[0])];
      return [a[0].toUpperCase() + "(1)                    User Commands                    " + a[0].toUpperCase() + "(1)", "", "NAME", "       " + h[0] + " - " + h[1], "", "EXAMPLE", "       " + h[2], "", T("Στο αληθινό Linux το man ανοίγει ολόκληρο εγχειρίδιο. Βγαίνεις πατώντας q.")];
    },
    clear: function () { return { clear: true }; },
    uname: function (s, a) {
      var f = a.join("");
      if (/a/.test(f)) return ["Linux saek-pc 6.8.0-45-generic #45-Ubuntu SMP PREEMPT_DYNAMIC Fri Aug 30 12:02:04 UTC 2024 x86_64 x86_64 x86_64 GNU/Linux"];
      if (/r/.test(f)) return ["6.8.0-45-generic"];
      if (/m/.test(f)) return ["x86_64"];
      if (/n/.test(f)) return ["saek-pc"];
      return ["Linux"];
    },
    hostname: function () { return ["saek-pc"]; },
    whoami: function (s) { return [lWho(s)]; },
    id: function (s, a) {
      var name = a.filter(function (x) { return x[0] !== "-"; })[0] || lWho(s), u = lUsers(s)[name];
      if (!u) return [E("id: '" + name + "': no such user")];
      var g = u.groups.map(function (x) { return gid(s, x) + "(" + x + ")"; });
      return ["uid=" + u.uid + "(" + name + ") gid=" + g[0] + " groups=" + g.join(",")];
    },
    groups: function (s, a) {
      var names = a.filter(function (x) { return x[0] !== "-"; }), us = lUsers(s);
      if (!names.length) return [us[lWho(s)].groups.join(" ")];
      return names.map(function (n) { return us[n] ? n + " : " + us[n].groups.join(" ") : E("groups: '" + n + "': no such user"); });
    },
    date: function () { var d = NOW(); return [EN_D[d.getDay()] + " " + EN_M[d.getMonth()] + " " + lpad(d.getDate(), 2) + " " + hms(d) + (d.getTimezoneOffset() === -180 ? " EEST " : " EET ") + d.getFullYear()]; },
    echo: function (s, a, seg) {
      var t = seg.replace(/^echo\s?/, "").replace(/\s+-e\s/, " ");
      t = (t.match(/"[^"]*"|'[^']*'|\S+/g) || []).map(unq).join(" ");
      t = t.replace(/\$USER\b/g, USER).replace(/\$HOME\b/g, "/home/" + USER).replace(/\$SHELL\b/g, "/bin/bash").replace(/\$PWD\b/g, "/" + s.cwd.join("/")).replace(/\$HOSTNAME\b/g, "saek-pc");
      return [t];
    },
    pwd: function (s) { return ["/" + s.cwd.join("/")]; },
    ls: function (s, a) { return lnxLs(s, a); },
    ll: function (s, a) { return lnxLs(s, ["-l"].concat(a)); },
    cd: function (s, a) {
      var p = a[0];
      if (!p || p === "~") { s.cwd = s.home.slice(); return []; }
      var r = at(s, resolve(s, p));
      if (!r) return [E("bash: cd: " + unq(p) + ": No such file or directory"), cdHelp(s, p)];
      if (r.n.t !== "d") return [E("bash: cd: " + unq(p) + ": Not a directory")];
      if (lAccess(s, r.p, 1)) return [E("bash: cd: " + unq(p) + ": Permission denied")];
      s.cwd = r.p; return [];
    },
    mkdir: function (s, a) {
      var pFlag = has(a, "-p"), out = [];
      var ps = a.filter(function (x) { return x[0] !== "-"; });
      if (!ps.length) return [E("mkdir: missing operand"), "Try 'mkdir --help' for more information."];
      ps.forEach(function (p) {
        var arr = resolve(s, p), name = unq(p);
        if (at(s, arr)) { if (!pFlag) out.push(E("mkdir: cannot create directory '" + name + "': File exists")); return; }
        if (!canWrite(s, arr)) { out.push(E("mkdir: cannot create directory '" + name + "': Permission denied"), T("Εδώ μόνο ο διαχειριστής (root) γράφει. Φτιάξε φακέλους μέσα στο ~ (το σπίτι σου).")); return; }
        var par = parentOf(s, arr);
        if (!par && !pFlag) { out.push(E("mkdir: cannot create directory '" + name + "': No such file or directory"), T("Ο γονικός φάκελος δεν υπάρχει. Με mkdir -p φτιάχνονται όλοι μαζί.")); return; }
        var n = s.root, pp = [];
        arr.forEach(function (x) { pp.push(x); var r = child(n, x); if (!r) { n.c[x] = stamp(s, D(), pp); n.c[x].m = NOW(); n = n.c[x]; } else n = r.n; });
      });
      return out;
    },
    rmdir: function (s, a) {
      var out = [];
      a.forEach(function (p) {
        var r = at(s, resolve(s, p)), name = unq(p);
        if (!r) { out.push(E("rmdir: failed to remove '" + name + "': No such file or directory")); return; }
        if (r.n.t !== "d") { out.push(E("rmdir: failed to remove '" + name + "': Not a directory")); return; }
        if (!canWrite(s, r.p) || r.p.length <= s.home.length) { out.push(E("rmdir: failed to remove '" + name + "': Permission denied")); return; }
        if (Object.keys(r.n.c).length) { s.flags.rmdirFull = 1; out.push(E("rmdir: failed to remove '" + name + "': Directory not empty"), T("Για φάκελο με περιεχόμενα: rm -r " + name)); return; }
        delete parentOf(s, r.p).n.c[r.p[r.p.length - 1]];
      });
      return out;
    },
    touch: function (s, a) {
      var out = [];
      a.filter(function (x) { return x[0] !== "-"; }).forEach(function (p) {
        var arr = resolve(s, p), r = at(s, arr), name = unq(p);
        if (r) { r.n.m = NOW(); return; }
        var par = parentOf(s, arr);
        if (!par) { out.push(E("touch: cannot touch '" + name + "': No such file or directory")); return; }
        if (!canWrite(s, arr)) { out.push(E("touch: cannot touch '" + name + "': Permission denied")); return; }
        par.n.c[arr[arr.length - 1]] = stamp(s, F(""), par.p.concat(arr[arr.length - 1])); par.n.c[arr[arr.length - 1]].m = NOW();
      });
      if (!a.length) out.push(E("touch: missing file operand"));
      return out;
    },
    rm: function (s, a) {
      var rec = a.some(function (x) { return /^-\w*r/i.test(x); }), force = a.some(function (x) { return /^-\w*f/.test(x); }), out = [];
      var ps = a.filter(function (x) { return x[0] !== "-"; });
      if (!ps.length) return [E("rm: missing operand")];
      ps.forEach(function (p) {
        var arr = resolve(s, p), name = arr.pop(), par = at(s, arr);
        var keys = par && par.n.t === "d" ? Object.keys(par.n.c).filter(function (k) { return glob(name).test(k) && (name[0] === "." || k[0] !== "."); }) : [];
        if (!keys.length) { if (!force) out.push(E("rm: cannot remove '" + unq(p) + "': No such file or directory")); return; }
        if (!canWrite(s, par.p.concat("x"))) { out.push(E("rm: cannot remove '" + unq(p) + "': Permission denied")); return; }
        keys.forEach(function (k) {
          var n = par.n.c[k];
          if (n.t === "d" && !rec) { out.push(E("rm: cannot remove '" + k + "': Is a directory"), T("Για φακέλους: rm -r " + k)); return; }
          if (n.t === "d" && isInside(s.cwd, par.p.concat(k))) { out.push(T("Είσαι μέσα σε αυτόν τον φάκελο! Βγες πρώτα με cd ..")); return; }
          if (par.p.concat(k).length <= s.home.length) { out.push(E("rm: cannot remove '" + k + "': Permission denied")); return; }
          delete par.n.c[k];
        });
      });
      return out;
    },
    cat: function (s, a) {
      if (!a.length) return [T("Γράψε και ένα αρχείο, π.χ. cat /etc/os-release")];
      var out = [];
      a.forEach(function (p) {
        var r = lnxReadFile(s, p);
        if (r.err) { out.push(E("cat: " + unq(p) + ": " + r.err)); return; }
        if (/os-release$/.test(p)) s.ran.osrelease = 1;
        if (!r.n.x && r.n.sz) { out.push("\u007fELF\u0002\u0001\u0001\u0000\u0000\u0000\u0000\u0000\u0003\u0000>\u0000\u0001\u0000\u0000\u0000\u00a0", T("Αυτό είναι πρόγραμμα ή εικόνα (δυαδικό αρχείο), όχι κείμενο.")); return; }
        out = out.concat(r.lines);
      });
      return out;
    },
    cp: function (s, a) { return lnxCpMv(s, a, false); },
    mv: function (s, a) { return lnxCpMv(s, a, true); },
    nano: function () { return [T("Ο εξομοιωτής δεν έχει επεξεργαστή κειμένου. Γράψε σε αρχείο έτσι: echo \"κείμενο\" > αρχείο.txt")]; },
    ps: function (s, a, seg) { return lnxPs(s, a, seg); },
    top: function (s) { return lnxTop(s); },
    htop: function (s) { return lnxTop(s); },
    kill: function (s, a) {
      if (has(a, "-l")) return [" 1) SIGHUP	 2) SIGINT	 3) SIGQUIT	 4) SIGILL	 5) SIGTRAP", " 6) SIGABRT	 7) SIGBUS	 8) SIGFPE	 9) SIGKILL	10) SIGUSR1", "11) SIGSEGV	12) SIGUSR2	13) SIGPIPE	14) SIGALRM	15) SIGTERM", "16) SIGSTKFLT	17) SIGCHLD	18) SIGCONT	19) SIGSTOP	20) SIGTSTP"];
      var sig = sigOf(a), pids = a.filter(function (x) { return /^\d+$/.test(x); }), out = [];
      if (!pids.length) return [E("kill: usage: kill [-s sigspec | -n signum | -sigspec] pid | jobspec ... or kill -l [sigspec]"), T("Βρες πρώτα το PID με ps aux και μετά: kill <PID>")];
      pids.forEach(function (x) {
        var p = s.procs.list.filter(function (q) { return q.pid === +x; })[0];
        if (!p) { out.push(E("bash: kill: (" + x + ") - No such process")); return; }
        if (lnxKillProc(s, p, sig, out)) out.push(T("Η διεργασία " + p.pid + " (" + p.name + ") τερματίστηκε. Επιβεβαίωσε με ps aux."));
      });
      return out;
    },
    killall: function (s, a) {
      var sig = sigOf(a), names = a.filter(function (x) { return x[0] !== "-"; }), out = [];
      if (!names.length) return [E("Usage: killall [OPTION]... [--] NAME..."), T("Παράδειγμα: killall firefox")];
      names.forEach(function (n) {
        var found = s.procs.list.filter(function (p) { return p.name === n; });
        if (!found.length) { out.push(n + ": no process found"); return; }
        var killed = 0;
        found.forEach(function (p) {
          var tmp = [];
          if (lnxKillProc(s, p, sig, tmp)) killed++;
          else if (p.user === "root") out.push(E("killall: " + n + "(" + p.pid + "): Operation not permitted"));
          else out = out.concat(tmp);
        });
        if (killed) out.push(T(killed === 1 ? "Η διεργασία «" + n + "» τερματίστηκε." : killed + " διεργασίες «" + n + "» τερματίστηκαν."));
      });
      return out;
    },
    pkill: function (s, a) {
      var sig = sigOf(a), pat = a.filter(function (x) { return x[0] !== "-"; })[0], out = [];
      if (!pat) return [E("pkill: no matching criteria specified")];
      s.procs.list.filter(function (p) { return p.name.indexOf(pat) >= 0; }).forEach(function (p) { lnxKillProc(s, p, sig, out); });
      return out.filter(function (o) { return o.c !== "e"; });
    },
    pgrep: function (s, a) {
      var pat = a.filter(function (x) { return x[0] !== "-"; })[0];
      if (!pat) return [E("pgrep: no matching criteria specified")];
      var m = s.procs.list.filter(function (p) { return p.name.indexOf(pat) >= 0; });
      if (/firefox/.test(pat)) s.flags.countFirefox = 1;
      return has(a, "-c") ? [String(m.length)] : m.map(function (p) { return String(p.pid); });
    },
    free: function (s, a) {
      if (s.vm) {   // η εικονική μηχανή: 4096 MB που της δώσαμε (ο πυρήνας κρατά λίγα για τον εαυτό του)
        if (has(a, "-h") || has(a, "--human")) return ["               total        used        free      shared  buff/cache   available", "Mem:           3.8Gi       1.4Gi       1.1Gi        52Mi       1.5Gi       2.4Gi", "Swap:          3.8Gi          0B       3.8Gi"];
        return ["               total        used        free      shared  buff/cache   available", "Mem:         4005504     1468212     1153340       53248     1572864     2537292", "Swap:        3994620           0     3994620", T("Οι αριθμοί είναι σε KiB. Δοκίμασε free -h για πιο «ανθρώπινη» μορφή.")];
      }
      var used = s.procs.list.reduce(function (t, p) { return t + p.rss; }, 0) + 1843200, tot = 16182936, cache = 3452518, free = tot - used - cache;
      if (has(a, "-h") || has(a, "--human")) {
        var g = function (k) { return k > 1048576 ? (k / 1048576).toFixed(1) + "Gi" : Math.round(k / 1024) + "Mi"; };
        return ["               total        used        free      shared  buff/cache   available", "Mem:" + lpad(g(tot), 16) + lpad(g(used), 12) + lpad(g(free), 12) + lpad("312Mi", 12) + lpad(g(cache), 12) + lpad(g(tot - used), 12), "Swap:" + lpad("2.0Gi", 15) + lpad("0B", 12) + lpad("2.0Gi", 12)];
      }
      return ["               total        used        free      shared  buff/cache   available", "Mem:" + lpad(tot, 16) + lpad(used, 12) + lpad(free, 12) + lpad(319488, 12) + lpad(cache, 12) + lpad(tot - used, 12), "Swap:" + lpad(2097148, 15) + lpad(0, 12) + lpad(2097148, 12), T("Οι αριθμοί είναι σε KiB. Δοκίμασε free -h για πιο «ανθρώπινη» μορφή.")];
    },
    df: function (s, a) {
      if (s.vm) return has(a, "-h") ? ["Filesystem      Size  Used Avail Use% Mounted on", "tmpfs           392M  1.6M  390M   1% /run", "/dev/sda2        25G   11G   13G  46% /", "tmpfs           2.0G     0  2.0G   0% /dev/shm", "tmpfs           392M  120K  391M   1% /run/user/1000"]
        : ["Filesystem     1K-blocks     Used Available Use% Mounted on", "tmpfs             400552     1592    398960   1% /run", "/dev/sda2       25623780 10920376  13375668  46% /", "tmpfs            2002752        0   2002752   0% /dev/shm", T("Δοκίμασε df -h για μεγέθη σε G/M.")];
      if (has(a, "-h")) return ["Filesystem      Size  Used Avail Use% Mounted on", "tmpfs           1.6G  2.1M  1.6G   1% /run", "/dev/nvme0n1p2  468G  121G  324G  28% /", "tmpfs           7.8G     0  7.8G   0% /dev/shm", "/dev/nvme0n1p1  1.1G  6.1M  1.1G   1% /boot/efi"];
      return ["Filesystem     1K-blocks      Used Available Use% Mounted on", "tmpfs            1618296      2148   1616148   1% /run", "/dev/nvme0n1p2 490617784 126877236 338738320  28% /", "tmpfs            8091468         0   8091468   0% /dev/shm", "/dev/nvme0n1p1    1098632      6220   1092412   1% /boot/efi", T("Δοκίμασε df -h για μεγέθη σε G/M.")];
    },
    lscpu: function (s) {
      if (s.vm) return ["Architecture:             x86_64", "  CPU op-mode(s):         32-bit, 64-bit", "  Byte Order:             Little Endian", "CPU(s):                   2", "  On-line CPU(s) list:    0,1", "Vendor ID:                GenuineIntel",
        "  Model name:             11th Gen Intel(R) Core(TM) i5-11500 @ 2.70GHz", "    Thread(s) per core:   1", "    Core(s) per socket:   2", "    Socket(s):            1", "Virtualization features:", "  Hypervisor vendor:      KVM", "  Virtualization type:    full",
        T("Ο επεξεργαστής είναι ο αληθινός του host, αλλά η VM «βλέπει» μόνο τους 2 πυρήνες που της δώσαμε. Hypervisor vendor: έτσι μιλά το VirtualBox με το Linux.")];
      return ["Architecture:             x86_64", "  CPU op-mode(s):         32-bit, 64-bit", "  Byte Order:             Little Endian", "CPU(s):                   12", "  On-line CPU(s) list:    0-11", "Vendor ID:                GenuineIntel", "  Model name:             11th Gen Intel(R) Core(TM) i5-11500 @ 2.70GHz", "    Thread(s) per core:   2", "    Core(s) per socket:   6", "    Socket(s):            1", "    CPU max MHz:          4600.0000", "Caches (sum of all):", "  L3:                     12 MiB (1 instance)"]; },
    nproc: function (s) { return [s.vm ? "2" : "12"]; },
    uptime: function () { return [" " + hms(NOW()) + " up " + lpad(upFor(), 5) + ",  1 user,  load average: 1.12, 0.98, 0.87"]; },
    ip: function (s, a) {
      if (!a.length) return ["Usage: ip [ OPTIONS ] OBJECT { COMMAND | help }", T("Δοκίμασε: ip a")];
      if (s.vm) return ["1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000", "    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00", "    inet 127.0.0.1/8 scope host lo",
        "2: enp0s3: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP group default qlen 1000", "    link/ether 08:00:27:4e:9a:c1 brd ff:ff:ff:ff:ff:ff", "    inet 10.0.2.15/24 brd 10.0.2.255 scope global dynamic noprefixroute enp0s3", "       valid_lft 86123sec preferred_lft 86123sec",
        T("10.0.2.15 είναι η διεύθυνση που δίνει το VirtualBox σε λειτουργία NAT: η VM βγαίνει στο Internet «πίσω» από τον host.")];
      return ["1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000", "    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00", "    inet 127.0.0.1/8 scope host lo",
        "2: enp3s0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP group default qlen 1000", "    link/ether 8c:04:ba:3f:21:7d brd ff:ff:ff:ff:ff:ff", "    inet 192.168.1.107/24 brd 192.168.1.255 scope global dynamic noprefixroute enp3s0", "       valid_lft 85912sec preferred_lft 85912sec"];
    },
    ifconfig: function () { return ["Command 'ifconfig' not found, but can be installed with:", "", "sudo apt install net-tools", "", T("Τα νέα Linux χρησιμοποιούν το ip a αντί για ifconfig.")]; },
    ping: function (s, a) { return ping(s, a); },
    history: function (s) { return s.hist.map(function (h, i) { return lpad(i + 1, 5) + "  " + h; }); },
    which: function (s, a) { return a.filter(function (x) { return LNX[x] && (!PKGS[x] || pkgOn(s, x)); }).map(function (x) { return (x === "cowsay" ? "/usr/games/" : "/usr/bin/") + x; }); },
    nice: function (s, a, seg) {
      var args = a.filter(function (x) { return x !== "&"; }), n = 10, i = 0;
      if (!args.length) return ["0"];
      if (args[0] === "-n") { n = parseInt(args[1], 10); i = 2; }
      else if (/^--?\d+$/.test(args[0])) { n = args[0].indexOf("--") === 0 ? -parseInt(args[0].slice(2), 10) : parseInt(args[0].slice(1), 10); i = 1; }
      if (isNaN(n)) return [E("nice: invalid adjustment '" + (args[1] || "") + "'")];
      var cmd = args[i];
      if (!cmd) return [E("nice: a command must be given with an adjustment"), T("Παράδειγμα: nice -n 10 gedit &")];
      if (!LNX_APPS[cmd]) return [T("Στον εξομοιωτή το nice ξεκινά προγράμματα: " + Object.keys(LNX_APPS).join(", ") + ". Π.χ. nice -n 10 gedit &")];
      var out = [];
      n = Math.max(-20, Math.min(19, n));
      if (n < 0) { s.flags.niceDenied = 1; out.push(E("nice: cannot set niceness: Permission denied"), T("Μόνο ο διαχειριστής (root) δίνει αρνητικό nice, δηλαδή ΜΕΓΑΛΥΤΕΡΗ προτεραιότητα. Το πρόγραμμα ξεκίνησε με nice 0.")); n = 0; }
      var p = launch(s, cmd, { ni: n });
      niStat(p);
      if (n > 0) s.flags.niced = 1;
      out.push(/&\s*$/.test(seg) ? "[1] " + p.pid : T("Άνοιξε το " + cmd + " (PID " + p.pid + ") με nice " + n + ". Δες το με: ps -o pid,ni,comm"));
      return out;
    },
    renice: function (s, a) {
      var args = a.filter(function (x) { return !/^(-p|-n|--pid|--priority)$/.test(x); }), n = parseInt(args[0], 10), out = [];
      if (isNaN(n) || args.length < 2) return [E("renice: bad usage"), T("Παράδειγμα: renice -n 15 -p 1234  (νέο nice 15 για τη διεργασία 1234)")];
      n = Math.max(-20, Math.min(19, n));
      args.slice(1).forEach(function (x) {
        var p = s.procs.list.filter(function (q) { return q.pid === +x; })[0];
        if (!p) { out.push(E("renice: failed to get priority for " + x + " (process ID): No such process")); return; }
        if (p.user === "root" || p.crit) { out.push(E("renice: failed to set priority for " + x + " (process ID): Permission denied"), T("Είναι διεργασία του root (του ΛΣ). Δεν την αλλάζεις ως απλός χρήστης.")); return; }
        if (n < p.ni) { s.flags.reniceDenied = 1; out.push(E("renice: failed to set priority for " + x + " (process ID): Permission denied"), T("Ως απλός χρήστης μπορείς μόνο να ΑΥΞΗΣΕΙΣ το nice (να «χαμηλώσεις» την προτεραιότητα). Για το αντίθετο χρειάζεται sudo.")); return; }
        out.push(x + " (process ID) old priority " + p.ni + ", new priority " + n);
        p.ni = n; niStat(p); s.flags.reniced = 1;
      });
      return out;
    },
    sort: function (s, a) {
      var f = sortFile(a);
      if (!f) return [T("Γράψε και αρχείο, π.χ. sort -k3 -n procs.txt  ή  cat procs.txt | sort")];
      var r = lnxReadFile(s, f);
      if (r.err) return [E("sort: cannot read: " + f + ": " + r.err)];
      return FILTERS.sort(s, a.filter(function (x) { return x !== f; }), r.lines);
    },
    sudo: function (s, a, seg) { return lnxSudo(s, a, seg); },
    apt: function (s, a) { return lnxApt(s, a); },
    exit: function () { return [T("Στον εξομοιωτή το τερματικό δεν κλείνει 😉 Στο αληθινό Linux το exit κλείνει το τερματικό.")]; },
    grep: function (s, a) { var f = a.filter(function (x) { return x[0] !== "-"; }); if (f.length < 2) return [E("Usage: grep [OPTION]... PATTERNS [FILE]..."), T("Συνήθως: εντολή | grep λέξη")]; var r = lnxReadFile(s, f[1]); if (r.err) return [E("grep: " + unq(f[1]) + ": " + r.err)]; return FILTERS.grep(s, a.filter(function (x) { return x !== f[1]; }), r.lines); },
    wc: function (s, a) { var f = a.filter(function (x) { return x[0] !== "-"; })[0]; if (!f) return []; var r = lnxReadFile(s, f); if (r.err) return [E("wc: " + unq(f) + ": " + r.err)]; return [r.lines.length + " " + unq(f)]; },
    head: function (s, a) { var f = a.filter(function (x) { return x[0] !== "-" && !/^\d+$/.test(x); })[0]; var r = f && lnxReadFile(s, f); if (!r || r.err) return [E("head: cannot open '" + (f || "") + "' for reading: No such file or directory")]; return FILTERS.head(s, a, r.lines); },
    tail: function (s, a) { var f = a.filter(function (x) { return x[0] !== "-" && !/^\d+$/.test(x); })[0]; var r = f && lnxReadFile(s, f); if (!r || r.err) return [E("tail: cannot open '" + (f || "") + "' for reading: No such file or directory")]; return FILTERS.tail(s, a, r.lines); }
  };
  Object.keys(LNX_APPS).forEach(function (k) {
    LNX[k] = function (s, a, seg) {
      var p = launch(s, k), bg = /&\s*$/.test(seg);
      return bg ? ["[1] " + p.pid] : [T("Άνοιξε το " + k + " (PID " + p.pid + "). Στο αληθινό τερματικό βάλε & στο τέλος (" + k + " &), αλλιώς το τερματικό «περιμένει» μέχρι να κλείσει.")];
    };
  });

  function lnxCpMv(s, a, mv) {
    var ps = a.filter(function (x) { return x[0] !== "-"; }), cmd = mv ? "mv" : "cp";
    if (ps.length < 2) return [E(cmd + ": missing destination file operand after '" + (ps[0] || "") + "'")];
    if (ps.length > 2) {   // cp a b c φάκελος/ : ο τελευταίος πρέπει να είναι φάκελος
      var dst = ps[ps.length - 1], dd = at(s, resolve(s, dst)), fl = a.filter(function (x) { return x[0] === "-"; });
      if (!dd || dd.n.t !== "d") return [E(cmd + ": target '" + unq(dst) + "': " + (dd ? "Not a directory" : "No such file or directory"))];
      return [].concat.apply([], ps.slice(0, -1).map(function (src) { return lnxCpMv(s, fl.concat([src, dst]), mv); }));
    }
    var r = at(s, resolve(s, ps[0]));
    if (!r) return [E(cmd + ": cannot stat '" + unq(ps[0]) + "': No such file or directory")];
    if (r.n.t === "d" && !mv && !a.some(function (x) { return /^-\w*r/i.test(x); })) return [E("cp: -r not specified; omitting directory '" + unq(ps[0]) + "'")];
    var dArr = resolve(s, ps[1]), d = at(s, dArr), par, name;
    if (d && d.n.t === "d") { par = d; name = r.p[r.p.length - 1]; }
    else { par = parentOf(s, dArr); name = dArr[dArr.length - 1]; if (!par) return [E(cmd + ": cannot create regular file '" + unq(ps[1]) + "': No such file or directory")]; }
    if (!canWrite(s, par.p.concat(name)) || (mv && !canWrite(s, r.p))) return [E(cmd + ": cannot " + (mv ? "move" : "create") + " '" + unq(ps[1]) + "': Permission denied")];
    if (!mv && lAccess(s, r.p, 4)) return [E("cp: cannot open '" + unq(ps[0]) + "' for reading: Permission denied")];
    if (par.n.c[name] === r.n) return [E(cmd + ": '" + unq(ps[0]) + "' and '" + unq(ps[1]) + "' are the same file")];
    par.n.c[name] = r.n.t === "d" ? (mv ? r.n : clone(r.n)) : mv ? r.n : { t: "f", x: r.n.x, sz: r.n.sz, m: NOW(), mode: r.n.mode };
    if (!mv) { delete par.n.c[name].own; delete par.n.c[name].grp; stamp(s, par.n.c[name], par.p.concat(name)); }
    if (mv) delete parentOf(s, r.p).n.c[r.p[r.p.length - 1]];
    return [];
  }

  // ---------- Εργαστήρια 8–10: η δική σου εικονική μηχανή, sudo, χρήστες, δικαιώματα, πακέτα, συμπίεση ----------
  // Η εικονική μηχανή (s.vm): 2 πυρήνες, 4096 MB, δίσκος 25 GB, NAT, Guest Additions. Εκεί είσαι διαχειριστής (s.sudoer).
  // Στο ελεύθερο τερματικό (υπολογιστής του εργαστηρίου) το sudo αρνείται, όπως πριν.
  function vmSetup(s) {
    s.vm = 1; s.sudoer = 1; s.users = null; lUsers(s);
    [["root", "VBoxService", "/usr/sbin/VBoxService --pidfile /var/run/vboxadd-service.sh", 0.1, 18200],
     ["root", "VBoxDRMClient", "/usr/bin/VBoxDRMClient", 0.0, 6100],
     [USER, "VBoxClient", "/usr/bin/VBoxClient --clipboard", 0.0, 9800],
     [USER, "VBoxClient", "/usr/bin/VBoxClient --draganddrop", 0.0, 9100],
     [USER, "VBoxClient", "/usr/bin/VBoxClient --seamless", 0.0, 8700]].forEach(function (x) {
      s.procs.list.push({ pid: s.procs.next, user: x[0], name: x[1], cmd: x[2], cpu: x[3], mem: 0.2, rss: x[4], vsz: x[4] * 3 + 1024, stat: "Sl", tty: "?", start: "08:01", time: "0:00", ni: 0 });
      s.procs.next += rnd(2, 40);
    });
    s.procs.list.sort(function (a, b) { return a.pid - b.pid; });
  }
  function notFound(cmd) { return ["Command '" + cmd + "' not found, but can be installed with:", "", "sudo apt install " + cmd, ""]; }

  // ---- sudo: η εντολή τρέχει ως root (ή ως άλλος χρήστης με -u). Η ανακατεύθυνση > γίνεται πριν, από τον απλό χρήστη (όπως στο αληθινό bash).
  function lnxSudo(s, a, seg) {
    if (!s.sudoer) { s.flags.sudoDenied = 1; return ["[sudo] password for " + USER + ": ", E(USER + " is not in the sudoers file.  This incident will be reported."), T("Το sudo δίνει δικαιώματα διαχειριστή. Στον υπολογιστή του εργαστηρίου δεν τα έχεις 😉 Στη δική σου εικονική μηχανή όμως τα έχεις.")]; }
    var rest = seg.replace(/^\s*sudo\s*/, ""), as = "root", m = /^-u\s+(\S+)\s*(.*)$/.exec(rest);
    if (m) { as = m[1]; rest = m[2]; if (!lUsers(s)[as]) return [E("sudo: unknown user " + as), E("sudo: error initializing audit plugin sudoers_audit")]; }
    if (!rest) return [E("usage: sudo -h | -K | -k | -V"), T("Γράψε την εντολή μετά το sudo, π.χ. sudo apt update")];
    if (/^(-i|-s|su\b|bash\b)/.test(rest)) return [T("Ο εξομοιωτής δεν ανοίγει κέλυφος του root. Γράφε sudo μπροστά σε κάθε εντολή: έτσι κάνουν και οι προσεκτικοί διαχειριστές 😉")];
    var out = [], prev = s.as, res;
    if (!s.sudoAsked) { s.sudoAsked = 1; out.push("[sudo] password for " + USER + ": ", T("Στο αληθινό Ubuntu εδώ γράφεις τον ΔΙΚΟ σου κωδικό (δεν φαίνεται ούτε αστεράκι) και Enter. Για 15 λεπτά δεν θα τον ξαναζητήσει.")); }
    s.as = as; s.flags.sudo = (s.flags.sudo || 0) + 1;
    if (as !== "root") s.flags.sudoU = as;
    try { res = exec(s, rest); } finally { s.as = prev; }
    if (res && res.clear) return res;
    return out.concat(Array.isArray(res) ? res : (res && res.out) || []);
  }

  // ---- apt: [έκδοση, μέγεθος λήψης, χώρος στον δίσκο, αποθετήριο, περιγραφή]. Το htop είναι ήδη εγκατεστημένο.
  var PKGS = {
    tree: ["2.1.1-2ubuntu3", 47.1, 111, "universe", "displays an indented directory tree, in color"],
    cowsay: ["3.03+dfsg2-8", 18.6, 93.2, "universe", "configurable talking cow"],
    htop: ["3.3.0-4build1", 171, 434, "main", "interactive processes viewer"]
  };
  var PKG0 = { htop: 1 };
  function pkgOn(s, n) { return !!(s.pkgs || PKG0)[n]; }
  var APT_HEAD = ["Reading package lists... Done", "Building dependency tree... Done", "Reading state information... Done"];
  function kB(x) { return x >= 1000 ? (x / 1000).toFixed(1) + " MB" : (Math.round(x * 10) / 10) + " kB"; }
  function lnxApt(s, a) {
    var words = a.filter(function (x) { return x[0] !== "-"; }), cmd = words[0], names = words.slice(1), yes = has(a, "-y") || has(a, "--yes");
    s.pkgs = s.pkgs || { htop: 1 };
    var upg = s.upg != null ? s.upg : 23, tail = function () { return "and " + upg + " not upgraded."; };
    if (!cmd) return ["apt 2.7.14 (amd64)", "Usage: apt [options] command", "", "Most used commands:", "  list - list packages based on package names", "  search - search in package descriptions", "  show - show package details",
      "  install - install packages", "  remove - remove packages", "  update - update list of available packages", "  upgrade - upgrade the system by installing/upgrading packages"];
    if (/^(update|install|remove|purge|upgrade|full-upgrade|autoremove)$/.test(cmd) && lWho(s) !== "root") {
      s.flags.aptDenied = 1;
      return cmd === "update"
        ? [E("Reading package lists... Done"), E("E: Could not open lock file /var/lib/apt/lists/lock - open (13: Permission denied)"), E("E: Unable to lock directory /var/lib/apt/lists/"), T(s.sudoer ? "Χρειάζεται διαχειριστής: sudo apt update" : "Για εγκατάσταση προγραμμάτων χρειάζεται sudo, δηλαδή δικαιώματα διαχειριστή.")]
        : [E("E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)"), E("E: Unable to acquire the dpkg frontend lock (/var/lib/dpkg/lock-frontend), are you root?"), T(s.sudoer ? "Χρειάζεται διαχειριστής: βάλε μπροστά sudo, π.χ. sudo apt " + words.join(" ") : "Για εγκατάσταση προγραμμάτων χρειάζεται sudo, δηλαδή δικαιώματα διαχειριστή.")];
    }
    var out;
    if (cmd === "update") {
      s.flags.aptUpdate = 1;
      return ["Hit:1 http://gr.archive.ubuntu.com/ubuntu noble InRelease", "Get:2 http://gr.archive.ubuntu.com/ubuntu noble-updates InRelease [126 kB]", "Get:3 http://security.ubuntu.com/ubuntu noble-security InRelease [126 kB]",
        "Hit:4 http://gr.archive.ubuntu.com/ubuntu noble-backports InRelease", "Get:5 http://gr.archive.ubuntu.com/ubuntu noble-updates/main amd64 Packages [702 kB]", "Fetched 954 kB in 2s (477 kB/s)"]
        .concat(APT_HEAD, [upg ? upg + " packages can be upgraded. Run 'apt list --upgradable' to see them." : "All packages are up to date.", T("Το update ΔΕΝ εγκαθιστά τίποτα: κατεβάζει μόνο τη νέα «λίστα» με τα πακέτα και τις εκδόσεις τους.")]);
    }
    if (cmd === "upgrade" || cmd === "full-upgrade") {
      out = APT_HEAD.concat(["Calculating upgrade... Done"]);
      if (!upg) return out.concat(["0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded."]);
      out = out.concat(["The following packages will be upgraded:", "  firefox gnome-shell libc6 linux-firmware python3.12 snapd ... (" + upg + " πακέτα)", upg + " upgraded, 0 newly installed, 0 to remove and 0 not upgraded.", "Need to get 412 MB of archives.",
        "After this operation, 9,216 kB of additional disk space will be used."]);
      if (!yes) out.push("Do you want to continue? [Y/n] Y", T("Στο αληθινό apt εδώ πατάς Enter (ή γράφεις την εντολή με -y)."));
      s.upg = 0; s.flags.aptUpgrade = 1;
      return out.concat(["Get:1 http://gr.archive.ubuntu.com/ubuntu noble-updates/main amd64 libc6 amd64 2.39-0ubuntu8.3 [3,241 kB]", "...", "Setting up libc6:amd64 (2.39-0ubuntu8.3) ...", "...", "Processing triggers for man-db (2.12.0-4build2) ..."]);
    }
    if (cmd === "install" || cmd === "remove" || cmd === "purge") {
      out = APT_HEAD.slice();
      if (!names.length) return out.concat(["0 upgraded, 0 newly installed, 0 to remove " + tail()]);
      var bad = names.filter(function (n) { return !PKGS[n]; });
      if (bad.length) return out.concat([E("E: Unable to locate package " + bad[0]), T("Έγραψες σωστά το όνομα; Στον εξομοιωτή υπάρχουν τα πακέτα: " + Object.keys(PKGS).join(", ") + ".")]);
      if (cmd === "install") {
        var neu = names.filter(function (n) { return !s.pkgs[n]; });
        names.filter(function (n) { return s.pkgs[n]; }).forEach(function (n) { out.push(n + " is already the newest version (" + PKGS[n][0] + ")."); });
        if (!neu.length) return out.concat(["0 upgraded, 0 newly installed, 0 to remove " + tail()]);
        var dl = neu.reduce(function (t, n) { return t + PKGS[n][1]; }, 0), du = neu.reduce(function (t, n) { return t + PKGS[n][2]; }, 0);
        out.push("The following NEW packages will be installed:", "  " + neu.join(" "), "0 upgraded, " + neu.length + " newly installed, 0 to remove " + tail(), "Need to get " + kB(dl) + " of archives.", "After this operation, " + kB(du) + " of additional disk space will be used.");
        neu.forEach(function (n, i) { out.push("Get:" + (i + 1) + " http://gr.archive.ubuntu.com/ubuntu noble/" + PKGS[n][3] + " amd64 " + n + " amd64 " + PKGS[n][0] + " [" + kB(PKGS[n][1]) + "]"); });
        out.push("Fetched " + kB(dl) + " in 0s (" + kB(dl * 3.1) + "/s)");
        neu.forEach(function (n) { out.push("Selecting previously unselected package " + n + ".", "(Reading database ... 203512 files and directories currently installed.)", "Preparing to unpack .../" + n + "_" + PKGS[n][0] + "_amd64.deb ...", "Unpacking " + n + " (" + PKGS[n][0] + ") ..."); });
        neu.forEach(function (n) { out.push("Setting up " + n + " (" + PKGS[n][0] + ") ..."); s.pkgs[n] = 1; });
        s.flags.aptInstalled = (s.flags.aptInstalled || []).concat(neu);
        return out.concat(["Processing triggers for man-db (2.12.0-4build2) ..."]);
      }
      var gone = names.filter(function (n) { return s.pkgs[n]; });
      names.filter(function (n) { return !s.pkgs[n]; }).forEach(function (n) { out.push("Package '" + n + "' is not installed, so not removed"); });
      if (!gone.length) return out.concat(["0 upgraded, 0 newly installed, 0 to remove " + tail()]);
      out.push("The following packages will be REMOVED:", "  " + gone.map(function (n) { return n + (cmd === "purge" ? "*" : ""); }).join(" "), "0 upgraded, 0 newly installed, " + gone.length + " to remove " + tail(),
        "After this operation, " + kB(gone.reduce(function (t, n) { return t + PKGS[n][2]; }, 0)) + " disk space will be freed.");
      if (!yes) out.push("Do you want to continue? [Y/n] Y", T("Στο αληθινό apt εδώ πατάς Enter (ή γράφεις την εντολή με -y)."));
      out.push("(Reading database ... 203540 files and directories currently installed.)");
      gone.forEach(function (n) { out.push("Removing " + n + " (" + PKGS[n][0] + ") ..."); delete s.pkgs[n]; });
      s.flags.aptRemoved = (s.flags.aptRemoved || []).concat(gone);
      return out.concat(["Processing triggers for man-db (2.12.0-4build2) ..."]);
    }
    if (cmd === "list") {
      var inst = has(a, "--installed"), up = has(a, "--upgradable");
      out = ["Listing... Done"];
      if (up) return out.concat(upg ? ["firefox/noble-updates 1:1snap1-0ubuntu5.1 amd64 [upgradable from: 1:1snap1-0ubuntu5]", "gnome-shell/noble-updates 46.0-0ubuntu6~24.04.5 amd64 [upgradable from: 46.0-0ubuntu6~24.04.4]", "libc6/noble-updates 2.39-0ubuntu8.3 amd64 [upgradable from: 2.39-0ubuntu8.2]", T("… και άλλα " + (upg - 3) + ". Τα αναβαθμίζεις όλα μαζί με sudo apt upgrade.")] : []);
      var base = inst ? ["bash/noble,now 5.2.21-2ubuntu4 amd64 [installed]", "coreutils/noble,now 9.4-3ubuntu6 amd64 [installed]", "firefox/noble,now 1:1snap1-0ubuntu5 amd64 [installed]", "nano/noble,now 7.2-1ubuntu0.1 amd64 [installed]", "tar/noble,now 1.35+dfsg-3build1 amd64 [installed]"] : [];
      Object.keys(PKGS).forEach(function (n) {
        if (names.length && names.indexOf(n) < 0) return;
        if (inst && !s.pkgs[n]) return;
        base.push(n + "/noble" + (s.pkgs[n] ? ",now " : " ") + PKGS[n][0] + " amd64" + (s.pkgs[n] ? " [installed]" : ""));
      });
      return out.concat(base.sort());
    }
    if (cmd === "search") {
      var q = (names[0] || "").toLowerCase();
      return ["Sorting... Done", "Full Text Search... Done"].concat([].concat.apply([], Object.keys(PKGS).filter(function (n) { return n.indexOf(q) >= 0 || PKGS[n][4].toLowerCase().indexOf(q) >= 0; })
        .map(function (n) { return [n + "/noble " + PKGS[n][0] + " amd64" + (s.pkgs[n] ? " [installed]" : ""), "  " + PKGS[n][4], ""]; })));
    }
    if (cmd === "show") {
      var p = PKGS[names[0]];
      if (!p) return [E("E: No packages found")];
      return ["Package: " + names[0], "Version: " + p[0], "Priority: optional", "Section: " + (p[3] === "main" ? "utils" : p[3] + "/utils"), "Origin: Ubuntu", "Installed-Size: " + kB(p[2]), "Download-Size: " + kB(p[1]), "APT-Sources: http://gr.archive.ubuntu.com/ubuntu noble/" + p[3] + " amd64 Packages", "Description: " + p[4]];
    }
    return [E("E: Invalid operation " + cmd)];
  }

  // ---- chmod / chown / chgrp
  function chmodApply(m, spec, isDir) {
    if (/^[0-7]{3,4}$/.test(spec)) return (m & ~oct("7777")) | oct(spec);
    var ok = true;
    spec.split(",").forEach(function (part) {
      var mm = /^([ugoa]*)([+\-=])([rwxX]*)$/.exec(part);
      if (!mm) { ok = false; return; }
      var who = (mm[1] || "a").replace(/a/g, "ugo"), bits = 0, mask = 0, val = 0;
      mm[3].split("").forEach(function (c) { bits |= c === "r" ? 4 : c === "w" ? 2 : c === "x" || (c === "X" && isDir) ? 1 : 0; });
      who.split("").forEach(function (w) { var sh = w === "u" ? 6 : w === "g" ? 3 : 0; mask |= 7 << sh; val |= bits << sh; });
      if (mm[2] === "+") m |= val; else if (mm[2] === "-") m &= ~val; else m = (m & ~mask) | val;
    });
    return ok ? m : null;
  }
  function eachTarget(s, rec, files, cmd, fn) {   // fn(κόμβος, διαδρομή, όνομα) για κάθε αρχείο (και με -R για όσα έχει μέσα)
    var out = [];
    files.forEach(function (p) {
      var r = at(s, resolve(s, p));
      if (!r) { out.push(E(cmd + ": cannot access '" + unq(p) + "': No such file or directory")); return; }
      if (lAccess(s, r.p, 0)) { out.push(E(cmd + ": cannot access '" + unq(p) + "': Permission denied")); return; }
      (function walk(n, path, shown) {
        var e = fn(n, path, shown);
        if (e) out.push(e);
        if (rec && n.t === "d") Object.keys(n.c).forEach(function (k) { walk(n.c[k], path.concat(k), shown + "/" + k); });
      })(r.n, r.p, unq(p));
    });
    return out;
  }
  LNX.chmod = function (s, a) {
    var ps = a.filter(function (x) { return !/^-[Rv]+$/.test(x); });
    if (ps.length < 2) return [E("chmod: missing operand"), T("Παράδειγμα: chmod u+x script.sh  ή  chmod 755 script.sh")];
    var spec = ps[0];
    if (chmodApply(0, spec, false) == null) return [E("chmod: invalid mode: '" + spec + "'"), T("Γράμματα: u/g/o/a, μετά + - ή =, μετά r w x (π.χ. u+x, go-w). Ή τρία ψηφία (π.χ. 755, 644, 700).")];
    return eachTarget(s, a.some(function (x) { return /^-\w*R/.test(x); }), ps.slice(1), "chmod", function (n, p, shown) {
      if (lWho(s) !== "root" && lOwn(n, p) !== lWho(s)) { s.flags.chmodDenied = 1; return E("chmod: changing permissions of '" + shown + "': Operation not permitted"); }
      var before = lMode(n, p);
      n.mode = chmodApply(before, spec, n.t === "d");
      s.chmods = (s.chmods || []).concat([{ path: p.join("/"), from: before, to: n.mode, spec: spec }]);
    });
  };
  function lnxChown(s, a, cmd) {
    var ps = a.filter(function (x) { return x[0] !== "-"; }), us = lUsers(s);
    if (ps.length < 2) return [E(cmd + ": missing operand"), T(cmd === "chown" ? "Παράδειγμα: sudo chown maria:maria arxeio.txt" : "Παράδειγμα: sudo chgrp users arxeio.txt")];
    var spec = ps[0].split(":"), u = cmd === "chown" ? spec[0] : "", g = cmd === "chown" ? spec[1] : spec[0];
    if (u && !us[u]) return [E("chown: invalid user: '" + ps[0] + "'")];
    if (g && !us[g] && GIDS[g] == null) return [E(cmd + ": invalid group: '" + ps[0] + "'")];
    return eachTarget(s, a.some(function (x) { return /^-\w*R/.test(x); }), ps.slice(1), cmd, function (n, p, shown) {
      if (lWho(s) !== "root") { s.flags.chownDenied = 1; return E(cmd + ": changing " + (u ? "ownership" : "group") + " of '" + shown + "': Operation not permitted"); }
      var oldGrp = lGrp(n, p);
      if (u) n.own = u;
      n.grp = g || (u && spec.length > 1 ? us[u].groups[0] : oldGrp);   // chown maria: = και η κύρια ομάδα της · chown maria = η ομάδα μένει ίδια
      s.flags.chown = (s.flags.chown || []).concat([p.join("/")]);
    });
  }
  LNX.chown = function (s, a) { var o = lnxChown(s, a, "chown"); if (s.flags.chownDenied && lWho(s) !== "root") o.push(T("Μόνο ο διαχειριστής αλλάζει ιδιοκτήτη: sudo chown ...")); return o; };
  LNX.chgrp = function (s, a) { return lnxChown(s, a, "chgrp"); };

  // ---- χρήστες: adduser (και adduser χρήστης ομάδα), deluser, passwd
  LNX.adduser = function (s, a) {
    var names = a.filter(function (x) { return x[0] !== "-"; }), us = lUsers(s);
    if (!names.length) return [E("fatal: Only one or two names allowed."), T("Παράδειγμα: sudo adduser maria")];
    if (lWho(s) !== "root") { s.flags.adduserDenied = 1; return [E("fatal: Only root may add a user or group to the system."), T("Χρειάζεται διαχειριστής: sudo adduser " + names.join(" "))]; }
    var n = names[0];
    if (names.length > 1) {
      var g = names[1];
      if (!us[n]) return [E("fatal: The user `" + n + "' does not exist.")];
      if (GIDS[g] == null && !us[g]) return [E("fatal: The group `" + g + "' does not exist.")];
      if (us[n].groups.indexOf(g) >= 0) return ["info: The user `" + n + "' is already a member of `" + g + "'."];
      us[n].groups.push(g); s.flags.addedToGroup = n + ":" + g;
      return ["info: Adding user `" + n + "' to group `" + g + "' ..."];
    }
    if (!/^[a-z][-a-z0-9_]*$/.test(n)) return [E("fatal: Please enter a username matching the regular expression"), E("configured via the NAME_REGEX configuration variable."), T("Όνομα χρήστη: μόνο μικρά λατινικά γράμματα, αριθμοί, - και _ (π.χ. maria).")];
    if (us[n] || GIDS[n] != null) return [E("fatal: The user `" + n + "' already exists.")];
    var uid = 1 + Math.max.apply(null, Object.keys(us).map(function (k) { return us[k].uid; }));
    us[n] = { uid: uid, groups: [n, "users"] };
    var hm = at(s, ["home"]).n;
    hm.c[n] = D({ ".bashrc": F("# ~/.bashrc: executed by bash(1) for non-login shells.\n"), ".profile": F("# ~/.profile: executed by the command interpreter for login shells.\n") });
    hm.c[n].m = NOW();
    var etc = at(s, ["etc"]).n.c;
    etc.passwd.x += n + ":x:" + uid + ":" + uid + ":,,,:/home/" + n + ":/bin/bash\n";
    if (etc.shadow) etc.shadow.x += n + ":$y$j9T$Lq0mX2vR8sTnK4pC1aZe9/$0uYbN6dW3fH7kQ2rS5tV8xA1cE4gJ9mP2wZ6yB3nL7o:20444:0:99999:7:::\n";
    s.flags.newUser = n;
    return ["info: Adding user `" + n + "' ...", "info: Selecting UID/GID from range 1000 to 59999 ...", "info: Adding new group `" + n + "' (" + uid + ") ...", "info: Adding new user `" + n + "' (" + uid + ") with group `" + n + " (" + uid + ")' ...",
      "info: Creating home directory `/home/" + n + "' ...", "info: Copying files from `/etc/skel' ...", "New password: ", "Retype new password: ", "passwd: password updated successfully", "Changing the user information for " + n,
      "Enter the new value, or press ENTER for the default", "        Full Name []: ", "        Room Number []: ", "        Work Phone []: ", "        Home Phone []: ", "        Other []: ", "Is the information correct? [Y/n] ",
      "info: Adding new user `" + n + "' to supplemental / extra groups `users' ...", "info: Adding user `" + n + "' to group `users' ...",
      T("Στο αληθινό Ubuntu: γράφεις δύο φορές τον κωδικό του νέου χρήστη (δεν φαίνεται) και πατάς Enter στις ερωτήσεις για ονοματεπώνυμο και τηλέφωνα.")];
  };
  LNX.deluser = function (s, a) {
    var n = a.filter(function (x) { return x[0] !== "-"; })[0], us = lUsers(s);
    if (lWho(s) !== "root") return [E("fatal: Only root may remove a user or group from the system."), T("Χρειάζεται διαχειριστής: sudo deluser " + (n || "όνομα"))];
    if (!n || !us[n]) return [E("fatal: The user `" + (n || "") + "' does not exist.")];
    if (n === USER || n === "root") return [E("fatal: Δεν σβήνουμε τον χρήστη με τον οποίο δουλεύουμε 😉")];
    delete us[n];
    var etc = at(s, ["etc"]).n.c;
    etc.passwd.x = etc.passwd.x.split("\n").filter(function (l) { return l.indexOf(n + ":") !== 0; }).join("\n");
    var out = ["info: Removing crontab ...", "info: Removing user `" + n + "' ..."];
    if (has(a, "--remove-home")) { delete at(s, ["home"]).n.c[n]; out.unshift("info: Looking for files to backup/remove ...", "info: Removing files ..."); }
    return out.concat(["info: Done."]);
  };
  LNX.passwd = function (s, a) {
    var n = a.filter(function (x) { return x[0] !== "-"; })[0];
    if (n && n !== lWho(s) && lWho(s) !== "root") return [E("passwd: You may not view or modify password information for " + n + "."), T("Τον κωδικό άλλου χρήστη τον αλλάζει μόνο ο διαχειριστής: sudo passwd " + n)];
    if (n && !lUsers(s)[n]) return [E("passwd: user '" + n + "' does not exist")];
    return (lWho(s) === "root" ? [] : ["Changing password for " + lWho(s) + ".", "Current password: "]).concat(["New password: ", "Retype new password: ", "passwd: password updated successfully", T("Στο αληθινό Ubuntu οι κωδικοί δεν φαίνονται όσο τους γράφεις.")]);
  };
  LNX.su = function (s, a) { return ["Password: ", T("Ο εξομοιωτής δεν αλλάζει χρήστη. Για να δοκιμάσεις κάτι σαν άλλος χρήστης: sudo -u " + (a.filter(function (x) { return x !== "-"; })[0] || "maria") + " <εντολή>, π.χ. sudo -u maria ls /home/" + USER)]; };

  // ---- αναζήτηση, προβολή αρχείων, δέντρο
  LNX.find = function (s, a) {
    var start = [], name = null, iname = false, type = null, i = 0;
    while (i < a.length && a[i][0] !== "-") start.push(unq(a[i++]));
    for (; i < a.length; i++) {
      if ((a[i] === "-name" || a[i] === "-iname") && a[i + 1]) { iname = a[i] === "-iname"; name = unq(a[++i]); }
      else if (a[i] === "-type" && a[i + 1]) type = a[++i];
      else return [E("find: unknown predicate `" + a[i] + "'"), T("Ο εξομοιωτής ξέρει: find φάκελος -name \"*.txt\"  (ή -iname, χωρίς διάκριση πεζών-κεφαλαίων)  και  -type f (αρχεία) ή -type d (φάκελοι)")];
    }
    if (!start.length) start = ["."];
    var out = [], re = name != null ? new RegExp(glob(name).source, iname ? "i" : "") : null;
    start.forEach(function (st) {
      var shown = st.replace(/^~(?=\/|$)/, "/home/" + USER), r = at(s, resolve(s, st));
      if (!r) { out.push(E("find: '" + st + "': No such file or directory")); return; }
      (function walk(n, p, label) {
        var base = p.length ? p[p.length - 1] : "/";
        if ((!re || re.test(label === shown ? shown.replace(/\/+$/, "").split("/").pop() || base : base)) && (!type || (type === "d") === (n.t === "d"))) out.push(label);
        if (n.t !== "d") return;
        if (lAccess(s, p, 4) || lAccess(s, p, 1)) { out.push(E("find: '" + label + "': Permission denied")); return; }
        Object.keys(n.c).sort().forEach(function (c) { walk(n.c[c], p.concat(c), label.replace(/\/+$/, "") + "/" + c); });
      })(r.n, r.p, shown);
    });
    s.flags.find = (s.flags.find || 0) + 1;
    return out;
  };
  LNX.less = LNX.more = function (s, a) {
    var f = a.filter(function (x) { return x[0] !== "-"; })[0];
    if (!f) return [E("Missing filename (\"less --help\" for help)")];
    var r = lnxReadFile(s, f);
    if (r.err) return [E(unq(f) + ": " + r.err)];
    s.flags.less = 1;
    return r.lines.concat([T("Στο αληθινό less: βελάκια ή Space για να κυλήσεις, / για αναζήτηση, q για έξοδο.")]);
  };
  LNX.tree = function (s, a) {
    if (!pkgOn(s, "tree")) { s.flags.treeMissing = 1; return notFound("tree").concat([T(s.sudoer ? "Δεν είναι εγκατεστημένο. Εγκατάστησέ το: sudo apt install tree" : "Το tree δεν έρχεται με το Ubuntu: θέλει sudo apt install tree (Εργαστήριο 10). Μέχρι τότε: ls -R ή find")]); }
    var all = a.some(function (x) { return /^-\w*a/.test(x); }), dOnly = a.some(function (x) { return /^-\w*d/.test(x); });
    var p = a.filter(function (x) { return x[0] !== "-"; })[0] || ".", r = at(s, resolve(s, p));
    if (!r || r.n.t !== "d") return [unq(p) + "  [error opening dir]", "", "0 directories, 0 files"];
    var out = [{ h: '<b class="ld">' + esc(unq(p)) + "</b>", s: unq(p) }], nd = 0, nf = 0;
    (function walk(n, pre, path) {
      var ks = Object.keys(n.c).filter(function (k) { return (all || k[0] !== ".") && (!dOnly || n.c[k].t === "d"); }).sort(function (x, y) { return x.toLowerCase() < y.toLowerCase() ? -1 : 1; });
      ks.forEach(function (k, i) {
        var last = i === ks.length - 1, c = n.c[k], nm = lsName(k, c, path.concat(k)), br = pre + (last ? "└── " : "├── ");
        out.push({ h: esc(br) + nm.h, s: br + k });
        if (c.t !== "d") { nf++; return; }
        nd++;
        if (lAccess(s, path.concat(k), 4)) { out.push(pre + (last ? "    " : "│   ") + "[error opening dir]"); return; }
        walk(c, pre + (last ? "    " : "│   "), path.concat(k));
      });
    })(r.n, "", r.p);
    out.push("", nd + (nd === 1 ? " directory" : " directories") + (dOnly ? "" : ", " + nf + (nf === 1 ? " file" : " files")));
    s.flags.treeRan = 1;
    return out;
  };
  LNX.cowsay = function (s, a, seg) {
    if (!pkgOn(s, "cowsay")) return notFound("cowsay");
    var t = (seg.replace(/^\s*cowsay\s*/, "").match(/"[^"]*"|'[^']*'|\S+/g) || []).map(unq).join(" ") || "Μουουου!";
    s.flags.cowsay = 1;
    return [" " + rep("_", t.length + 2), "< " + t + " >", " " + rep("-", t.length + 2), "        \\   ^__^", "         \\  (oo)\\_______", "            (__)\\       )\\/\\", "                ||----w |", "                ||     ||"];
  };

  // ---- ταυτότητα του συστήματος (πώς καταλαβαίνω ότι είμαι σε εικονική μηχανή)
  LNX.hostnamectl = function (s) {
    var vm = !!s.vm;
    return [" Static hostname: saek-pc", "       Icon name: " + (vm ? "computer-vm" : "computer-desktop"), "         Chassis: " + (vm ? "vm" : "desktop"), vm ? "  Virtualization: oracle" : null, "Operating System: Ubuntu 24.04.1 LTS",
      "          Kernel: Linux 6.8.0-45-generic", "    Architecture: x86-64", " Hardware Vendor: " + (vm ? "innotek GmbH" : "Dell Inc."), "  Hardware Model: " + (vm ? "VirtualBox" : "OptiPlex 7090")].filter(function (x) { return x != null; });
  };
  LNX["systemd-detect-virt"] = function (s) { return [s.vm ? "oracle" : "none"]; };
  LNX.lsb_release = function () { return ["No LSB modules are available.", "Distributor ID: Ubuntu", "Description:    Ubuntu 24.04.1 LTS", "Release:        24.04", "Codename:       noble"]; };

  // ---- συμπίεση: tar (-c φτιάχνει, -t δείχνει, -x βγάζει, -z gzip, -v λεπτομέρειες, -f το αρχείο, -C ο φάκελος) · zip / unzip
  function isoDate(d) { d = d ? new Date(d) : OLD; return d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate()) + " " + two(d.getHours()) + ":" + two(d.getMinutes()); }
  function archEntries(s, rest, out, v, fmt) {   // [{ path, node, mode, own, grp, size, m }]
    var entries = [], lead = false;
    rest.forEach(function (src) {
      var r = at(s, resolve(s, src));
      if (!r) { out.push(E(fmt === "zip" ? "\tzip warning: name not matched: " + src : "tar: " + src + ": Cannot stat: No such file or directory")); return; }
      var nm = src.replace(/\/+$/, "").replace(/^~(?=\/|$)/, "/home/" + USER);
      if (nm[0] === "/") { lead = true; nm = nm.replace(/^\/+/, ""); }
      (function walk(n, p, name) {
        if (lAccess(s, p, 4)) { out.push(E("tar: " + name + ": Cannot open: Permission denied")); return; }
        entries.push({ path: name + (n.t === "d" ? "/" : ""), node: n.t === "d" ? null : clone(n), mode: lMode(n, p), own: lOwn(n, p), grp: lGrp(n, p), size: n.t === "d" ? 0 : fsize(n), m: n.m });
        if (v) out.push(fmt === "zip" ? "  adding: " + name + (n.t === "d" ? "/ (stored 0%)" : " (deflated " + (n.x ? 55 : 2) + "%)") : name + (n.t === "d" ? "/" : ""));
        if (n.t === "d" && (fmt !== "zip" || v !== "flat")) Object.keys(n.c).sort().forEach(function (k) { walk(n.c[k], p.concat(k), name + "/" + k); });
      })(r.n, r.p, nm);
    });
    if (lead && fmt !== "zip") out.unshift("tar: Removing leading `/' from member names");
    return entries;
  }
  function archExtract(s, entries, base, out, line) {
    entries.forEach(function (e) {
      var parts = e.path.replace(/\/$/, "").split("/"), dir = base.concat(e.node ? parts.slice(0, -1) : parts), d = s.root, pp = [];
      dir.forEach(function (x) { pp.push(x); var r = child(d, x); if (!r) { d.c[x] = stamp(s, D(), pp.slice()); d.c[x].m = NOW(); d = d.c[x]; } else d = r.n; });
      if (!e.node) d.mode = e.mode;
      else { var nf = clone(e.node); nf.mode = e.mode; d.c[parts[parts.length - 1]] = stamp(s, nf, dir.concat(parts[parts.length - 1])); }
      if (line) out.push(line(e));
    });
  }
  LNX.tar = function (s, a) {
    var fl = "", file = null, dirC = null, rest = [];
    for (var i = 0; i < a.length; i++) {
      var x = a[i];
      if (x === "-C" && a[i + 1]) { dirC = unq(a[++i]); continue; }
      if (/^--/.test(x)) continue;
      if (/^-[a-zA-Z]+$/.test(x) || (i === 0 && /^[a-zA-Z]*[ctx][a-zA-Z]*$/.test(x))) { var f = x.replace(/^-/, ""); fl += f; if (/f$/.test(f) && a[i + 1]) file = unq(a[++i]); continue; }
      rest.push(unq(x));
    }
    var mode = /c/.test(fl) ? "c" : /t/.test(fl) ? "t" : /x/.test(fl) ? "x" : null, v = /v/.test(fl), out = [];
    if (!mode) return [E("tar: You must specify one of the '-Acdtrux', '--delete' or '--test-label' options"), "Try 'tar --help' or 'tar --usage' for more information.", T("c = φτιάξε, t = δείξε τι έχει, x = βγάλε. Π.χ. tar -czvf backup.tar.gz Documents")];
    if (!file) return [E("tar: Refusing to " + (mode === "c" ? "write archive contents to" : "read archive contents from") + " terminal (missing -f option?)"), E("tar: Error is not recoverable: exiting now"), T("Το f θέλει αμέσως μετά το όνομα του αρχείου: tar -czvf backup.tar.gz Documents")];
    var arr = resolve(s, file);
    if (mode === "c") {
      if (!rest.length) return [E("tar: Cowardly refusing to create an empty archive"), "Try 'tar --help' or 'tar --usage' for more information."];
      var entries = archEntries(s, rest, out, v, "tar");
      if (!entries.length) return out.concat([E("tar: Exiting with failure status due to previous errors")]);
      var par = parentOf(s, arr);
      if (!par) return out.concat([E("tar: " + file + ": Cannot open: No such file or directory")]);
      if (!canWrite(s, arr)) return out.concat([E("tar: " + file + ": Cannot open: Permission denied")]);
      var gz = /z/.test(fl), raw = entries.reduce(function (t, e) { return t + 512 + Math.ceil(e.size / 512) * 512; }, 1024);
      var sz = gz ? Math.round(entries.reduce(function (t, e) { return t + (e.node ? zipSize(e.node) : 0); }, 0) + 120 + entries.length * 48) : Math.max(10240, Math.ceil(raw / 10240) * 10240);
      var key = arr[arr.length - 1];
      par.n.c[key] = stamp(s, { t: "f", x: "", sz: sz, m: NOW(), tar: entries, gz: gz }, par.p.concat(key));
      s.flags.tarC = (s.flags.tarC || []).concat([key]);
      if (gz) s.flags.tarGz = 1;
      if (!gz && /\.(gz|tgz)$/.test(key)) out.push(T("Το όνομα λέει .gz αλλά δεν έβαλες z: το αρχείο ΔΕΝ είναι συμπιεσμένο!"));
      return out;
    }
    var z = at(s, arr);
    if (!z) return [E("tar: " + file + ": Cannot open: No such file or directory"), E("tar: Error is not recoverable: exiting now")];
    if (lAccess(s, z.p, 4)) return [E("tar: " + file + ": Cannot open: Permission denied"), E("tar: Error is not recoverable: exiting now")];
    if (!z.n.tar) return [E("tar: This does not look like a tar archive"), E("tar: Exiting with failure status due to previous errors")];
    if (mode === "t") {
      s.flags.tarT = 1;
      return z.n.tar.map(function (e) { return v ? perms({ t: e.node ? "f" : "d", mode: e.mode }, []) + " " + e.own + "/" + e.grp + " " + lpad(e.size, 6) + " " + isoDate(e.m) + " " + e.path : e.path; });
    }
    var base = dirC ? resolve(s, dirC) : s.cwd.slice(), b = at(s, base);
    if (!b || b.n.t !== "d") return [E("tar: " + dirC + ": Cannot open: No such file or directory"), E("tar: Error is not recoverable: exiting now"), T("Ο φάκελος του -C πρέπει να υπάρχει: φτιάξ' τον πρώτα με mkdir.")];
    if (!canWrite(s, b.p.concat("\u0000"))) return [E("tar: Cannot open: Permission denied")];
    archExtract(s, z.n.tar, b.p, out, v ? function (e) { return e.path; } : null);
    s.flags.tarX = (s.flags.tarX || 0) + 1;
    return out;
  };
  LNX.zip = function (s, a) {
    var rec = a.some(function (x) { return /^-\w*r/.test(x); }), ps = a.filter(function (x) { return x[0] !== "-"; }).map(unq), out = [];
    if (ps.length < 2) return [E("zip error: Nothing to do!"), T("Παράδειγμα: zip -r ergasies.zip Documents")];
    var file = /\.zip$/i.test(ps[0]) ? ps[0] : ps[0] + ".zip", arr = resolve(s, file), par = parentOf(s, arr);
    var entries = archEntries(s, ps.slice(1), out, rec ? true : "flat", "zip");
    if (!par || !canWrite(s, arr)) return out.concat([E("zip I/O error: Permission denied"), E("zip error: Could not create output file (" + file + ")")]);
    par.n.c[arr[arr.length - 1]] = stamp(s, { t: "f", x: "", sz: entries.reduce(function (t, e) { return t + (e.node ? zipSize(e.node) : 0) + 76; }, 22), m: NOW(), zip: entries.map(function (e) { return [e.path, e.node]; }), tar: entries }, par.p.concat(arr[arr.length - 1]));
    if (!rec && entries.some(function (e) { return !e.node; })) out.push(T("Χωρίς -r το zip βάζει μόνο τον φάκελο, ΟΧΙ τα περιεχόμενά του! Γράψε: zip -r " + file + " " + ps.slice(1).join(" ")));
    s.flags.zipC = 1;
    return out;
  };
  LNX.unzip = function (s, a) {
    var ps = a.filter(function (x) { return x[0] !== "-"; }).map(unq), di = a.indexOf("-d"), dest = di >= 0 ? unq(a[di + 1] || "") : null;
    if (dest) ps = ps.filter(function (x) { return x !== dest; });
    if (!ps.length) return ["UnZip 6.00 of 20 April 2009, by Debian.", "Usage: unzip [-Z] [-opts[modifiers]] file[.zip] [list] [-x xlist] [-d exdir]", T("Παράδειγμα: unzip ergasies.zip -d anaktisi")];
    var z = at(s, resolve(s, ps[0]));
    if (!z) return ["unzip:  cannot find or open " + ps[0] + ", " + ps[0] + ".zip or " + ps[0] + ".ZIP."];
    if (!z.n.zip) return [E("  End-of-central-directory signature not found.  Either this file is not a zipfile.")];
    var entries = z.n.tar || z.n.zip.map(function (e) { return { path: e[0], node: e[1], mode: e[1] ? oct("644") : oct("755") }; });
    if (has(a, "-l")) return ["Archive:  " + ps[0], "  Length      Date    Time    Name", "---------  ---------- -----   ----"].concat(entries.map(function (e) { return lpad(e.node ? fsize(e.node) : 0, 9) + "  " + isoDate(e.m || NOW()) + "   " + e.path; }));
    var base = dest ? resolve(s, dest) : s.cwd.slice();
    if (dest && !at(s, base)) mkdirp(s, base);
    var out = ["Archive:  " + ps[0]];
    archExtract(s, entries, at(s, base).p, out, function (e) { return e.node ? "  inflating: " + e.path : "   creating: " + e.path; });
    s.flags.unzip = 1;
    return out;
  };

  // ---- scripts: ./arxeio.sh (θέλει x) ή bash arxeio.sh · κάθε γραμμή τρέχει σαν να την έγραψες εσύ
  function lnxScript(s, p, needX) {
    var r = at(s, resolve(s, p)), shown = unq(p);
    if (!r) return [E("bash: " + shown + ": No such file or directory")];
    if (r.n.t === "d") return [E("bash: " + shown + ": Is a directory")];
    if (needX && lAccess(s, r.p, 1)) { s.flags.execDenied = (s.flags.execDenied || 0) + 1; return [E("bash: " + shown + ": Permission denied"), T("Το αρχείο δεν έχει δικαίωμα εκτέλεσης (x). Δες το με ls -l και δώσ' το με chmod u+x " + r.p[r.p.length - 1])]; }
    if (lAccess(s, r.p, 4)) return [E("bash: " + shown + ": Permission denied")];
    if (r.n.sz && !r.n.x) return [T("Αυτό είναι πρόγραμμα (δυαδικό αρχείο): στον εξομοιωτή τρέχουν μόνο scripts κειμένου (.sh).")];
    if ((s._sh || 0) > 3) return [E("bash: " + shown + ": too many nested scripts")];
    s._sh = (s._sh || 0) + 1;
    var out = [];
    r.n.x.split("\n").forEach(function (l) { var t = l.trim(); if (!t || t[0] === "#") return; var res = execLine(s, t); if (!res.clear) out = out.concat(res.out); });
    s._sh--;
    s.flags.shRan = (s.flags.shRan || []).concat([r.p[r.p.length - 1]]);
    return out;
  }
  LNX.bash = LNX.sh = function (s, a) {
    var f = a.filter(function (x) { return x[0] !== "-"; })[0];
    return f ? lnxScript(s, f, false) : [T("Ο εξομοιωτής δεν ανοίγει νέο κέλυφος. Με bash arxeio.sh τρέχεις ένα script.")];
  };
  LNX["apt-get"] = LNX.apt;
  // *.txt → τα αρχεία που ταιριάζουν (όπως στο bash · αν δεν ταιριάζει κανένα, μένει όπως είναι)
  function globArg(s, t) {
    if (!/[*?]/.test(t) || /^["'-]/.test(t)) return [t];
    var i = t.lastIndexOf("/"), dir = i >= 0 ? t.slice(0, i + 1) : "", pat = t.slice(i + 1);
    if (/[*?]/.test(dir)) return [t];
    var r = at(s, resolve(s, dir || "."));
    if (!r || r.n.t !== "d") return [t];
    var re = new RegExp(glob(pat).source), m = Object.keys(r.n.c).filter(function (k) { return re.test(k) && (pat[0] === "." || k[0] !== "."); }).sort();
    return m.length ? m.map(function (k) { return dir + k; }) : [t];
  }
  // a{b,c}d → abd acd (όπως στο bash: mkdir -p site/{css,js,img})
  function braces(t) {
    if (/^["']/.test(t)) return [t];
    var m = /^(.*?)\{([^{}]*,[^{}]*)\}(.*)$/.exec(t);
    return m ? [].concat.apply([], m[2].split(",").map(function (x) { return braces(m[1] + x + m[3]); })) : [t];
  }

  // ================= φίλτρα για pipes ( | ) =================
  var FILTERS = {
    // Windows
    find: function (s, a, lines) {
      var q = a.filter(function (x) { return x[0] === '"'; })[0];
      if (!q) return [E("FIND: Parameter format not correct"), T("Η λέξη θέλει εισαγωγικά: find \"chrome\"")];
      var ci = has(a, "/i"), inv = has(a, "/v"), cnt = has(a, "/c"), w = unq(q);
      var m = lines.filter(function (l) { var hit = ci ? l.toLowerCase().indexOf(w.toLowerCase()) >= 0 : l.indexOf(w) >= 0; return inv ? !hit : hit; });
      return cnt ? [String(m.length)] : m;
    },
    findstr: function (s, a, lines) {
      var ci = has(a, "/i"), w = a.filter(function (x) { return x[0] !== "/"; }).map(unq)[0] || "";
      return lines.filter(function (l) { return ci ? l.toLowerCase().indexOf(w.toLowerCase()) >= 0 : l.indexOf(w) >= 0; });
    },
    more: function (s, a, lines) { return lines; },
    // sort: -n αριθμητικά, -k N (στήλη N), -r αντίστροφα  ·  Windows: /r, /+N (από τον χαρακτήρα N)
    sort: function (s, a, lines) {
      var num = a.some(function (x) { return /^-\w*n/.test(x); }), rev = a.some(function (x) { return /^-\w*r/.test(x) || x.toLowerCase() === "/r"; });
      var k = 0, plus = 0;
      a.forEach(function (x, i) { if (x === "-k" && a[i + 1]) k = parseInt(a[i + 1], 10); else if (/^-k\d+/.test(x)) k = parseInt(x.slice(2), 10); else if (/^\/\+\d+$/.test(x)) plus = +x.slice(2); });
      if (k) s.flags.sortK = 1;
      if (num) s.flags.sortN = 1;
      function keyOf(l) { return k ? (l.trim().split(/\s+/)[k - 1] || "") : plus ? l.slice(plus - 1) : l; }
      var r = lines.slice().sort(function (x, y) {
        var kx = keyOf(x), ky = keyOf(y);
        if (num) { var d = (parseFloat(kx) || 0) - (parseFloat(ky) || 0); if (d) return d; }
        else { kx = kx.toLowerCase(); ky = ky.toLowerCase(); if (kx !== ky) return kx < ky ? -1 : 1; }
        return x.toLowerCase() < y.toLowerCase() ? -1 : x.toLowerCase() > y.toLowerCase() ? 1 : 0;
      });
      return rev ? r.reverse() : r;
    },
    // Linux
    grep: function (s, a, lines) {
      var fl = a.filter(function (x) { return /^-[a-z]+$/i.test(x); }).join("");
      var w = a.filter(function (x) { return !/^-[a-z]+$/i.test(x); }).map(unq)[0];
      if (w == null) return [E("Usage: grep [OPTION]... PATTERNS [FILE]...")];
      var ci = /i/.test(fl), inv = /v/.test(fl), cnt = /c/.test(fl), num = /n/.test(fl), re;
      try { re = new RegExp(w, ci ? "i" : ""); } catch (e) { re = new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), ci ? "i" : ""); }
      var m = [];
      lines.forEach(function (l, i) { if (re.test(l) !== inv) m.push(num ? (i + 1) + ":" + l : l); });
      return cnt ? [String(m.length)] : m;
    },
    wc: function (s, a, lines) { return has(a, "-l") ? [String(lines.length)] : [lpad(lines.length, 7) + lpad(lines.join(" ").split(/\s+/).filter(Boolean).length, 8) + lpad(lines.join("\n").length + 1, 8)]; },
    head: function (s, a, lines) { var n = 10, i = a.indexOf("-n"); if (i >= 0) n = +a[i + 1]; else { var m = a.filter(function (x) { return /^-\d+$/.test(x); })[0]; if (m) n = -m; } return lines.slice(0, n); },
    tail: function (s, a, lines) { var n = 10, i = a.indexOf("-n"); if (i >= 0) n = +a[i + 1]; else { var m = a.filter(function (x) { return /^-\d+$/.test(x); })[0]; if (m) n = -m; } return lines.slice(-n); },
    less: function (s, a, lines) { return lines; },
    uniq: function (s, a, lines) { return lines.filter(function (l, i) { return l !== lines[i - 1]; }); }
  };
  var WIN_FILTERS = { find: 1, findstr: 1, more: 1, sort: 1 };
  var LNX_FILTERS = { grep: 1, wc: 1, head: 1, tail: 1, less: 1, more: 1, sort: 1, uniq: 1 };

  // ================= ΑΠΟΣΤΟΛΕΣ =================
  function home(s) { return s.home; }
  var MISSIONS = {
    windows: [
      { id: "w1", ico: "🪪", title: "Ταυτότητα υπολογιστή", desc: "Μάθε ποιο Λειτουργικό Σύστημα και ποια έκδοση έχει ο υπολογιστής.", hint: ["systeminfo", "ver"], check: function (s) { return s.ran.systeminfo || s.ran.ver; } },
      { id: "w2", ico: "👤", title: "Ποιος είμαι;", desc: "Βρες με ποιον λογαριασμό χρήστη είσαι συνδεδεμένος/η.", hint: ["whoami"], check: function (s) { return s.ran.whoami; } },
      { id: "w3", ico: "📂", title: "Τι έχει ο φάκελός μου;", desc: "Δες τα αρχεία και τους φακέλους του τρέχοντος φακέλου.", hint: ["dir"], check: function (s) { return s.ran.dir; } },
      { id: "w4", ico: "🚶", title: "Πήγαινε στην Επιφάνεια εργασίας", desc: "Μπες στον φάκελο Desktop.", hint: ["cd Desktop"], check: function (s) { return /^desktop$/i.test(s.cwd[s.cwd.length - 1] || ""); } },
      { id: "w5", ico: "📁", title: "Φτιάξε τον φάκελο SAEK", desc: "Δημιούργησε φάκελο με όνομα SAEK μέσα στο Desktop.", hint: ["mkdir SAEK"], check: function (s) { var r = at(s, home(s).concat("Desktop", "SAEK")); return r && r.n.t === "d"; } },
      { id: "w6", ico: "✍️", title: "Γράψε ένα αρχείο", desc: "Μέσα στον φάκελο SAEK φτιάξε το αρχείο hello.txt που να γράφει «Γεια».", hint: ["cd SAEK", "echo Γεια > hello.txt", "type hello.txt"], check: function (s) { var r = at(s, home(s).concat("Desktop", "SAEK", "hello.txt")); return r && r.n.t === "f" && r.n.x.trim(); } },
      { id: "w7", ico: "📋", title: "Όλες οι διεργασίες", desc: "Δες τη λίστα με όλες τις διεργασίες που τρέχουν τώρα.", hint: ["tasklist"], check: function (s) { return s.ran.tasklist; } },
      { id: "w8", ico: "🔢", title: "Πόσα chrome;", desc: "Μέτρησε πόσες διεργασίες chrome.exe τρέχουν. (Ένα πρόγραμμα, πολλές διεργασίες!)", hint: ['tasklist | find /c "chrome"'], check: function (s) { return s.flags.countChrome; } },
      { id: "w9", ico: "🥶", title: "Ποιος κόλλησε;", desc: "Βρες ποια διεργασία δεν αποκρίνεται (Not Responding).", hint: ['tasklist /fi "status eq not responding"', "tasklist /v"], check: function (s) { return s.flags.foundStuck; } },
      { id: "w10", ico: "💀", title: "Τερμάτισε το κολλημένο", desc: "Κλείσε αναγκαστικά τη διεργασία που κόλλησε.", hint: ["taskkill /im paixnidi.exe /f"], check: function (s) { return !procNamed(s, "paixnidi.exe"); } },
      { id: "w11", ico: "📝", title: "Άνοιξε το Σημειωματάριο", desc: "Ξεκίνα το Σημειωματάριο από τη γραμμή εντολών.", hint: ["start notepad"], check: function (s) { return procNamed(s, "notepad.exe"); } },
      { id: "w12", ico: "🌐", title: "Η διεύθυνσή μου στο δίκτυο", desc: "Βρες την IPv4 διεύθυνση του υπολογιστή.", hint: ["ipconfig"], check: function (s) { return s.ran.ipconfig; } }
    ],
    linux: [
      { id: "l1", ico: "🐧", title: "Ποιο ΛΣ τρέχει;", desc: "Μάθε ποιος πυρήνας και ποια διανομή Linux τρέχει.", hint: ["uname -a", "cat /etc/os-release"], check: function (s) { return s.ran.uname || s.ran.osrelease; } },
      { id: "l2", ico: "👤", title: "Ποιος είμαι;", desc: "Βρες με ποιον χρήστη είσαι συνδεδεμένος/η.", hint: ["whoami"], check: function (s) { return s.ran.whoami || s.ran.id; } },
      { id: "l3", ico: "📍", title: "Πού βρίσκομαι;", desc: "Εμφάνισε ολόκληρη τη διαδρομή του φακέλου που βρίσκεσαι.", hint: ["pwd"], check: function (s) { return s.ran.pwd; } },
      { id: "l4", ico: "📂", title: "Τι έχει εδώ;", desc: "Δες τα αρχεία και τους φακέλους. Μπόνους: δες και τα κρυφά!", hint: ["ls", "ls -la"], check: function (s) { return s.ran.ls || s.ran.ll; } },
      { id: "l5", ico: "📁", title: "Φτιάξε τον φάκελο saek", desc: "Δημιούργησε φάκελο με όνομα saek μέσα στο Desktop.", hint: ["cd Desktop", "mkdir saek"], check: function (s) { var r = at(s, home(s).concat("Desktop", "saek")); return r && r.n.t === "d"; } },
      { id: "l6", ico: "✍️", title: "Γράψε ένα αρχείο", desc: "Μέσα στο saek φτιάξε το αρχείο hello.txt που να γράφει «Γεια».", hint: ["cd saek", "echo Γεια > hello.txt", "cat hello.txt"], check: function (s) { var r = at(s, home(s).concat("Desktop", "saek", "hello.txt")); return r && r.n.t === "f" && r.n.x.trim(); } },
      { id: "l7", ico: "📋", title: "Όλες οι διεργασίες", desc: "Δες όλες τις διεργασίες του συστήματος, όχι μόνο του τερματικού σου.", hint: ["ps aux"], check: function (s) { return s.ran.psall; } },
      { id: "l8", ico: "🔢", title: "Πόσα firefox;", desc: "Μέτρησε πόσες διεργασίες firefox τρέχουν.", hint: ["ps aux | grep -c firefox", "pgrep -c firefox"], check: function (s) { return s.flags.countFirefox; } },
      { id: "l9", ico: "🔥", title: "Ποιος «τρώει» τον επεξεργαστή;", desc: "Βρες ποια διεργασία έχει τη μεγαλύτερη χρήση CPU.", hint: ["top"], check: function (s) { return s.ran.top; } },
      { id: "l10", ico: "💀", title: "Σκότωσε το κολλημένο", desc: "Το «paixnidi» έχει κολλήσει στο 99% CPU. Τερμάτισέ το! (Ένα απλό kill δεν φτάνει…)", hint: ["killall -9 paixnidi", "kill -9 <PID>"], check: function (s) { return !procNamed(s, "paixnidi"); } },
      { id: "l11", ico: "🧠", title: "Πόση μνήμη RAM;", desc: "Δες πόση μνήμη έχει ο υπολογιστής και πόση είναι ελεύθερη.", hint: ["free -h"], check: function (s) { return s.ran.free; } },
      { id: "l12", ico: "💾", title: "Πόσος χώρος στον δίσκο;", desc: "Δες πόσος χώρος υπάρχει στους δίσκους.", hint: ["df -h"], check: function (s) { return s.ran.df; } }
    ]
  };

  // ================= μηχανή εκτέλεσης =================
  // win: στη Γραμμή εντολών το ^ «προστατεύει» τον επόμενο χαρακτήρα (echo md a ^> b >> x.bat)
  function splitPipe(line, win) {
    var out = [], cur = "", q = null;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (win && ch === "^" && !q) { cur += ch + (line[i + 1] || ""); i++; continue; }
      if (q) { if (ch === q) q = null; cur += ch; continue; }
      if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
      if (ch === "|") { out.push(cur.trim()); cur = ""; continue; }
      cur += ch;
    }
    out.push(cur.trim());
    return out;
  }

  function findRedir(line, win) {
    var q = null;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (win && ch === "^" && !q) { i++; continue; }
      if (q) { if (ch === q) q = null; continue; }
      if (ch === '"' || ch === "'") { q = ch; continue; }
      if (ch === ">") {
        var app = line[i + 1] === ">", rest = line.slice(i + (app ? 2 : 1)).trim();
        return { cmd: line.slice(0, i).trim(), app: app, file: unq((rest.match(/^"[^"]*"|^'[^']*'|^\S+/) || [""])[0]) };
      }
    }
    return null;
  }

  // ================= αρχεία δέσμης (.bat) =================
  // «site» ή «site.bat» ή «call site.bat»: τρέχει μία-μία τις γραμμές του αρχείου, όπως το cmd
  function batFile(s, name) {
    name = unq(name || "");
    if (!name) return null;
    var tries = /\.(bat|cmd)$/i.test(name) ? [name] : [name + ".bat", name + ".cmd"];
    for (var i = 0; i < tries.length; i++) {
      var r = at(s, resolve(s, tries[i]));
      if (r && r.n.t === "f") return r;
    }
    return null;
  }
  function runBat(s, r, args) {
    s._bat = (s._bat || 0) + 1;
    if (s._bat > 3) { s._bat--; return [E("****** B A T C H   R E C U R S I O N  exceeds STACK limits ******"), T("Το .bat καλεί τον εαυτό του ξανά και ξανά!")]; }
    var name = r.p[r.p.length - 1], out = [], echoOn = true, stop = false, ran = [];
    r.n.x.split("\n").forEach(function (line) {
      if (stop) return;
      var t = line.trim().replace(/%(\d)/g, function (m, d) { return d === "0" ? name : unq(args[d - 1] || ""); });
      var quiet = t[0] === "@";
      if (quiet) t = t.slice(1).trim();
      if (!t || /^(rem\b|::)/i.test(t)) return;
      var eo = /^echo\s+(off|on)\s*$/i.exec(t);
      if (eo) { echoOn = eo[1].toLowerCase() === "on"; return; }
      if (/^pause\b/i.test(t)) { out.push("Press any key to continue . . ."); return; }
      if (/^exit\b/i.test(t)) { stop = true; return; }
      if (echoOn && !quiet) out.push("", pathStr(s, s.cwd) + ">" + t);
      ran.push(t);
      var res = execLine(s, t);
      if (!res.clear) out = out.concat(res.out);
    });
    s._bat--;
    s.flags.batRan = 1;
    s.bats = (s.bats || []).concat([{ name: name.toLowerCase(), lines: ran, echoOn: echoOn }]);
    if (echoOn && ran.length) out.push(T("Βλέπεις κάθε εντολή πριν τρέξει. Για να μη φαίνονται, βάλε πρώτη γραμμή @echo off."));
    return out;
  }

  function exec(s, seg) {
    var tk = tokens(seg), name = (tk[0] || "").toLowerCase(), args = tk.slice(1);
    if (s.win) {
      var mm = seg.match(/^(cd|chdir)([\\.].*)$/i);
      if (mm) { name = "cd"; args = [mm[2]]; }
      if (/^echo\./i.test(seg)) name = "echo";
      name = name.replace(/\.exe$/, "");
      if (/^[a-z]:$/i.test(name)) return name.toUpperCase() === "C:" ? [] : [E("The system cannot find the drive specified.")];
      if (args[0] === "/?") {
        var h = WIN_HELP.filter(function (x) { return x[0].toLowerCase() === name || (name === "md" && x[0] === "MKDIR") || (name === "rd" && x[0] === "RMDIR"); })[0];
        if (h) return [h[0] + " — " + h[1], "", "Παράδειγμα:  " + h[2]];
      }
    } else {
      if (args[0] === "--help") {
        var lh = LNX_HELP.filter(function (x) { return x[0] === name; })[0];
        if (lh) return ["Usage: " + lh[2], lh[1]];
      }
      if (/^(\.{1,2}\/|~\/|\/)/.test(tk[0] || "")) { s.ran.script = 1; return lnxScript(s, tk[0], true); }   // ./script.sh
      args = [].concat.apply([], args.map(braces));
      if (!/^(find|grep|apt|apt-get|echo|rm)$/.test(name)) args = [].concat.apply([], args.map(function (t) { return globArg(s, t); }));   // ls *.txt → ls a.txt b.txt
    }
    var table = s.win ? WIN : LNX;
    if (!name) return [];
    if (s.win && !Object.prototype.hasOwnProperty.call(table, name)) {
      var bat = batFile(s, tk[0]);
      if (bat) return runBat(s, bat, args);
    }
    if (!Object.prototype.hasOwnProperty.call(table, name)) {
      var cross = (s.win ? WIN_CROSS : LNX_CROSS)[name];
      var out = s.win ? [E("'" + tk[0] + "' is not recognized as an internal or external command,"), E("operable program or batch file.")] : [E(tk[0] + ": command not found")];
      out.push(cross ? T("Αυτή είναι εντολή " + (s.win ? "Linux" : "Windows") + "! Εδώ η αντίστοιχη είναι: " + cross) : T("Γράψε " + (s.win ? "help" : "help") + " για να δεις τις εντολές που υπάρχουν."));
      return out;
    }
    s.ran[name] = 1;
    return table[name](s, args, seg) || [];
  }

  function runLine(s, raw, view) {
    var lineTxt = raw.trim();
    echoPrompt(s, raw);
    if (!lineTxt) return finish(s, view);
    if (s.hist[s.hist.length - 1] !== lineTxt) s.hist.push(lineTxt);
    s.hi = s.hist.length;
    var res = execLine(s, lineTxt);
    if (res.clear) { s.log = []; if (view) view.log.innerHTML = ""; return finish(s, view); }
    var out = res.out, delay = res.delay;
    if (delay && out.length) {
      s.busy = true; if (view) view.line.style.visibility = "hidden";
      var idx = 0;
      (function step() {
        if (!s.busy) return;
        print(s, out[idx++]);
        if (idx < out.length) s.timer = setTimeout(step, /^(Reply|64 bytes)/.test(plain(out[idx])) ? delay : 40);
        else { s.busy = false; finish(s, view); }
      })();
      return;
    }
    out.forEach(function (o) { print(s, o); });
    finish(s, view);
  }

  // μία γραμμή εντολής (με | και > / >>) → { out, delay } ή { clear }. Την καλεί και το .bat για κάθε γραμμή του.
  function execLine(s, lineTxt) {
    // ανακατεύθυνση σε αρχείο: εντολή > αρχείο  /  εντολή >> αρχείο
    var redir = findRedir(lineTxt, s.win);
    if (redir) {
      if (!redir.file) return { out: [E(s.win ? "The syntax of the command is incorrect." : "bash: syntax error near unexpected token `newline'")] };
      lineTxt = redir.cmd;
    }

    if (s.win) lineTxt = lineTxt.replace(/%USERPROFILE%/gi, "C:\\Users\\" + USER).replace(/%HOMEPATH%/gi, "\\Users\\" + USER).replace(/%USERNAME%/gi, USER).replace(/%COMPUTERNAME%/gi, "SAEK-PC07").replace(/%CD%/gi, pathStr(s, s.cwd))
      .replace(/%TEMP%|%TMP%/gi, "C:\\Users\\" + USER + "\\AppData\\Local\\Temp").replace(/%LOCALAPPDATA%/gi, "C:\\Users\\" + USER + "\\AppData\\Local")
      .replace(/%APPDATA%/gi, "C:\\Users\\" + USER + "\\AppData\\Roaming").replace(/%WINDIR%|%SYSTEMROOT%/gi, "C:\\Windows");
    var segs = splitPipe(lineTxt, s.win), low = lineTxt.toLowerCase();
    if (s.win && /^tasklist/.test(low) && /\|\s*find(str)?\b/.test(low) && /chrome/.test(low)) s.flags.countChrome = 1;
    if (!s.win && /^ps\b/.test(low) && /\|\s*grep\b/.test(low) && /firefox/.test(low)) s.flags.countFirefox = 1;
    if (!s.win && /^ps\b/.test(low) && /\|/.test(low)) s.ran.psall = 1;

    s._tty = !(redir || segs.length > 1);   // ls σε αρχείο ή σε σωλήνα: ένα όνομα ανά γραμμή (όπως το αληθινό)
    var res = exec(s, segs[0]);
    s._tty = true;
    if (res && res.clear) return { clear: true };
    var delay = res && res.delay, out = Array.isArray(res) ? res : (res && res.out) || [];

    for (var i = 1; i < segs.length; i++) {
      var tk = tokens(segs[i]), fname = (tk[0] || "").toLowerCase();
      var ok = (s.win ? WIN_FILTERS : LNX_FILTERS)[fname];
      if (!ok) {
        out = s.win ? [E("'" + (tk[0] || "") + "' is not recognized as an internal or external command,"), E("operable program or batch file."), T("Μετά το | μπαίνει φίλτρο, π.χ. find, findstr, sort, more")] : [E((tk[0] || "") + ": command not found"), T("Μετά το | μπαίνει φίλτρο, π.χ. grep, wc -l, head, sort")];
        break;
      }
      var errs = out.filter(function (o) { return o.c === "e" || o.c === "t"; });
      out = errs.concat(FILTERS[fname](s, tk.slice(1), out.filter(function (o) { return o.c !== "e" && o.c !== "t"; }).map(plain)));
      delay = 0;
    }

    if (redir) {
      var arr = resolve(s, redir.file), par = parentOf(s, arr), msgs = out.filter(function (o) { return o.c === "e" || o.c === "t"; });
      var text = out.filter(function (o) { return o.c !== "e" && o.c !== "t"; }).map(plain).join("\n");
      if (!par) out = msgs.concat([E(s.win ? "The system cannot find the path specified." : "bash: " + redir.file + ": No such file or directory")]);
      else if (!canWrite(s, arr)) { s.flags.writeDenied = 1; out = msgs.concat([E(s.win ? "Access is denied." : "bash: " + redir.file + ": Permission denied")]); }
      else {
        var key = arr[arr.length - 1], ex = child(par.n, key, s.win);
        if (ex && ex.n.t === "d") out = [E(s.win ? "Access is denied." : "bash: " + redir.file + ": Is a directory")];
        else if (s.win && ex && ex.n.a && ex.n.a.r) { s.flags.roDenied = 1; out = msgs.concat([E("Access is denied."), T("Το " + ex.k + " είναι μόνο για ανάγνωση (+R). Βγάλε το R με attrib -r " + ex.k + " και ξαναδοκίμασε.")]); }
        else {
          var prev = ex && redir.app ? ex.n.x : "", nf = { t: "f", x: prev + (text ? text + "\n" : ""), m: NOW() };
          if (ex) { ["mode", "own", "grp"].forEach(function (k) { if (ex.n[k] != null) nf[k] = ex.n[k]; }); delete par.n.c[ex.k]; }
          else stamp(s, nf, par.p.concat(key));
          par.n.c[ex ? ex.k : key] = nf;
          out = msgs;
        }
      }
      delay = 0;
    }
    return { out: out, delay: delay };
  }

  // ================= προβολή =================
  var current = null, sims = {}, api = null, root = null;

  function promptHTML(s) {
    if (s.win) return esc("C:\\" + s.cwd.join("\\") + ">");
    var p = "/" + s.cwd.join("/"), h = "/" + s.home.join("/");
    if (p.indexOf(h) === 0) p = "~" + p.slice(h.length);
    return '<b class="pu">' + USER + "@saek-pc</b>:<b class=\"pp\">" + esc(p) + "</b>$";
  }
  function itemHTML(it) {
    if (typeof it === "string") return esc(it);
    if (it.h) return it.h;
    return '<span class="' + it.c + '">' + esc(it.s) + "</span>";
  }
  function print(s, it) {
    var html = "<div>" + (plain(it) === "" ? "&nbsp;" : itemHTML(it)) + "</div>";
    s.log.push(html);
    if (s.log.length > 700) s.log.splice(0, 200);
    if (s === current && root) { root.log.insertAdjacentHTML("beforeend", html); root.scr.scrollTop = root.scr.scrollHeight; }
  }
  function echoPrompt(s, raw) { print(s, { h: promptHTML(s) + (s.win ? "" : " ") + esc(raw), s: raw }); }

  function banner(s) {
    if (s.win) {
      ["Microsoft Windows [Version 10.0.22631.4317]", "(c) Microsoft Corporation. All rights reserved.", ""].forEach(function (l) { print(s, l); });
      print(s, T("Εξομοιωτής Γραμμής εντολών: γράψε εντολές και πάτα Enter. Ξεκίνα με help."));
    } else {
      ["Welcome to Ubuntu 24.04.1 LTS (GNU/Linux 6.8.0-45-generic x86_64)", "", " * Documentation:  https://help.ubuntu.com", ""].forEach(function (l) { print(s, l); });
      print(s, T("Εξομοιωτής τερματικού Linux: γράψε εντολές και πάτα Enter. Ξεκίνα με help."));
    }
    print(s, "");
  }

  function newSim(os) {
    var win = os === "windows";
    var s = { os: os, win: win, root: win ? winFS() : lnxFS(), cwd: win ? ["Users", USER] : ["home", USER], home: win ? ["Users", USER] : ["home", USER],
      procs: win ? winProcs() : lnxProcs(), ran: {}, flags: {}, hist: [], hi: 0, log: [], busy: false, color: null, after: missionCheck };
    if (win) { s.free = DISK_FREE; s.apps = winApps(); s.svc = winServices(); s.power = POWER[0][0]; }
    banner(s);
    return s;
  }

  function key(m) { return "lab:" + m.id; }

  function finish(s, view) {
    if (view && s === current) { view.line.style.visibility = ""; view.ps.innerHTML = promptHTML(s); applyColor(s); root.scr.scrollTop = root.scr.scrollHeight; }
    if (s.after) s.after(s);
  }

  // έλεγχος αποστολών (ελεύθερο τερματικό)
  function missionCheck(s) {
    var ms = MISSIONS[s.os], newly = [];
    ms.forEach(function (m) { if (!api.isDone(key(m)) && m.check(s)) newly.push(m); });
    newly.forEach(function (m) {
      print(s, G("✔ Αποστολή «" + m.title + "» ολοκληρώθηκε! +" + XP + " XP"));
      api.award(key(m), XP, "🎯 " + m.title + " · +" + XP + " XP");
    });
    if (newly.length) {
      if (ms.every(function (m) { return api.isDone(key(m)); })) {
        print(s, G("🏆 Ολοκλήρωσες ΟΛΕΣ τις αποστολές " + (s.win ? "Windows" : "Linux") + "! Είσαι πλέον " + (s.win ? "μάγος της Γραμμής εντολών" : "Linux ninja") + "!"));
        setTimeout(function () { api.celebrate("🏆 Όλες οι αποστολές " + (s.win ? "Windows" : "Linux") + "!"); }, 900);
      }
      selected[s.os] = null;
      renderMissions();
    }
  }

  function applyColor(s) {
    if (!root) return;
    root.scr.style.background = s.color ? s.color[0] : "";
    root.scr.style.color = s.color ? s.color[1] : "";
  }

  var selected = {};
  function renderMissions() {
    if (!root || !current || !root.list) return;
    var ms = MISSIONS[current.os], done = ms.filter(function (m) { return api.isDone(key(m)); }).length;
    var sel = selected[current.os];
    if (sel == null) { sel = ms.findIndex ? ms.findIndex(function (m) { return !api.isDone(key(m)); }) : 0; }
    root.count.textContent = done + "/" + ms.length;
    root.bar.style.width = (done / ms.length * 100) + "%";
    root.list.innerHTML = ms.map(function (m, i) {
      var ok = api.isDone(key(m)), open = i === sel;
      return '<li class="ms' + (ok ? " done" : "") + (open ? " open" : "") + '" data-i="' + i + '">' +
        '<button type="button" class="ms-row"><span class="ms-ico">' + (ok ? "✓" : m.ico) + '</span><span class="ms-t">' + esc(m.title) + '</span><span class="ms-xp">' + (ok ? "" : "+" + XP) + "</span></button>" +
        (open ? '<div class="ms-body"><p>' + esc(m.desc) + "</p>" +
          '<button type="button" class="ms-hint">💡 Θέλω βοήθεια</button>' +
          '<div class="ms-help" hidden>Δοκίμασε' + (m.hint.length > 1 ? " (μία-μία)" : "") + ":<br>" + m.hint.map(function (h) { return '<code data-cmd="' + esc(h) + '">' + esc(h) + "</code>"; }).join(" ") + "</div></div>" : "") +
        "</li>";
    }).join("");
  }

  var CHIPS = { windows: ["help", "cls", "dir", "cd ..", "tasklist", "systeminfo"], linux: ["help", "clear", "ls", "pwd", "cd ..", "ps aux"] };

  // το «παράθυρο» του τερματικού (ίδιο στο ελεύθερο τερματικό και στις ασκήσεις)
  function vtHTML(s) {
    return '<div class="vt ' + (s.win ? "vt-win" : "vt-lnx") + '">' +
      '<div class="vt-bar">' + (s.win
        ? '<span class="vt-ttl">▣ C:\\WINDOWS\\system32\\cmd.exe</span><span class="vt-ctl">─ ☐ ✕</span>'
        : '<span class="vt-dots"><i></i><i></i><i></i></span><span class="vt-ttl">' + USER + "@saek-pc: ~</span>") + "</div>" +
      '<div class="vt-scr"><div class="vt-log"></div><div class="vt-line"><span class="vt-ps"></span><input class="vt-in" type="text" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" aria-label="Γράψε εντολή"></div></div>' +
      '<div class="vt-chips">' + CHIPS[s.os].map(function (c) { return '<button type="button" data-run="' + esc(c) + '">' + esc(c) + "</button>"; }).join("") +
        '<span class="vt-keys">↑↓ ιστορικό · Tab συμπλήρωση</span></div>' +
    "</div>";
  }

  function bindVT(el) {
    root = {
      el: el, log: el.querySelector(".vt-log"), scr: el.querySelector(".vt-scr"), inp: el.querySelector(".vt-in"), ps: el.querySelector(".vt-ps"),
      line: el.querySelector(".vt-line"), list: el.querySelector(".ms-list"), count: el.querySelector("#lab-count"), bar: el.querySelector("#lab-bar")
    };
    root.log.innerHTML = current.log.join("");
    root.ps.innerHTML = promptHTML(current);
    root.line.style.visibility = current.busy ? "hidden" : "";
    applyColor(current);
    root.scr.scrollTop = root.scr.scrollHeight;
    var view = root;

    root.scr.addEventListener("click", function () {
      if (window.getSelection && String(window.getSelection())) return;
      try { view.inp.focus({ preventScroll: true }); } catch (e) { view.inp.focus(); }
    });
    root.inp.addEventListener("keydown", function (e) {
      var s = current;
      if (e.key === "c" && e.ctrlKey && !String(window.getSelection())) {
        e.preventDefault();
        if (s.busy) { s.busy = false; clearTimeout(s.timer); print(s, "^C"); finish(s, view); return; }
        echoPrompt(s, view.inp.value + "^C"); view.inp.value = ""; return;
      }
      if (e.key === "l" && e.ctrlKey) { e.preventDefault(); s.log = []; view.log.innerHTML = ""; return; }
      if (s.busy) { e.preventDefault(); return; }
      if (e.key === "Enter") { var v = view.inp.value; view.inp.value = ""; runLine(s, v, view); }
      else if (e.key === "ArrowUp") { e.preventDefault(); if (s.hi > 0) { s.hi--; view.inp.value = s.hist[s.hi] || ""; } }
      else if (e.key === "ArrowDown") { e.preventDefault(); if (s.hi < s.hist.length) { s.hi++; view.inp.value = s.hist[s.hi] || ""; } }
      else if (e.key === "Tab") { e.preventDefault(); complete(s); }
    });
    el.querySelectorAll("[data-run]").forEach(function (b) {
      b.addEventListener("click", function () { if (current.busy) return; runLine(current, b.dataset.run, view); });
    });
    return view;
  }

  // βάζει μια εντολή-βοήθεια στη γραμμή του τερματικού
  function fillCmd(c) {
    if (!root) return;
    root.inp.value = c.indexOf("<PID>") >= 0 ? c.replace("<PID>", "") : c;
    try { root.inp.focus({ preventScroll: true }); } catch (x) { root.inp.focus(); }
  }

  // ελεύθερο τερματικό με τις 12 + 12 αποστολές
  function mount(el, oses) {
    var os = oses.indexOf(store("labOS")) >= 0 ? store("labOS") : oses[0];
    if (!sims[os]) sims[os] = newSim(os);
    current = sims[os];
    var win = current.win;
    el.innerHTML =
      '<div class="lab">' +
        '<div class="lab-head">' +
          (oses.length > 1 ? '<div class="osw" role="tablist">' + oses.map(function (o) {
            return '<button type="button" role="tab" data-os="' + o + '" aria-selected="' + (o === os) + '">' + (o === "windows" ? "🪟 Windows" : "🐧 Linux") + "</button>";
          }).join("") + "</div>" : "") +
          '<span class="lab-sub">' + (win ? "Γραμμή εντολών (cmd)" : "Τερματικό (bash)") + " · εξομοιωτής για εξάσκηση</span>" +
          '<button type="button" class="btn check lab-reset" title="Ξεκινά ο υπολογιστής από την αρχή (οι αποστολές που έκανες μένουν)">↺ Επανεκκίνηση</button>' +
        "</div>" +
        '<div class="lab-grid">' + vtHTML(current) +
          '<aside class="missions sticker"><div class="ms-head"><b>🎯 Αποστολές</b><span class="pill" id="lab-count"></span></div>' +
            '<div class="xpbar"><i id="lab-bar"></i></div><ol class="ms-list"></ol>' +
            '<button type="button" class="ms-reset">↺ ξεκίνα τις αποστολές από την αρχή</button></aside>' +
        "</div>" +
      "</div>";

    bindVT(el);
    renderMissions();

    el.querySelectorAll("[data-os]").forEach(function (b) {
      b.addEventListener("click", function () { store("labOS", b.dataset.os); mount(el, oses); });
    });
    el.querySelector(".lab-reset").addEventListener("click", function () {
      clearTimeout(current.timer); sims[current.os] = newSim(current.os); mount(el, oses);
    });
    el.querySelector(".ms-reset").addEventListener("click", function () {
      if (!confirm("Να ξεκινήσουν οι αποστολές " + (current.win ? "Windows" : "Linux") + " από την αρχή; (Τα XP τους θα αφαιρεθούν)")) return;
      api.unaward(MISSIONS[current.os].map(key));
      clearTimeout(current.timer); sims[current.os] = newSim(current.os); selected[current.os] = null; mount(el, oses);
    });
    root.list.addEventListener("click", function (e) {
      var code = e.target.closest("[data-cmd]");
      if (code) { fillCmd(code.dataset.cmd); return; }
      if (e.target.closest(".ms-hint")) { var h = e.target.closest("li").querySelector(".ms-help"); h.hidden = !h.hidden; return; }
      var li = e.target.closest("li.ms");
      if (li && e.target.closest(".ms-row")) { var i = +li.dataset.i; selected[current.os] = selected[current.os] === i ? -1 : i; renderMissions(); }
    });
  }

  function complete(s) { root.inp.value = completeVal(s, root.inp.value); }
  // συμπλήρωση με Tab: επιστρέφει τη νέα γραμμή (αν ταιριάζουν πολλά, τα τυπώνει από κάτω)
  function completeVal(s, v) {
    var m = v.match(/^(.*?)(\S*)$/), before = m[1], word = m[2];
    var cands;
    if (!before.trim()) cands = Object.keys(s.win ? WIN : LNX);
    else {
      var base = word.replace(/[^\\/]*$/, ""), part = word.slice(base.length);
      var r = at(s, base ? resolve(s, base) : s.cwd);
      cands = r && r.n.t === "d" ? Object.keys(r.n.c).map(function (k) { return base + k + (r.n.c[k].t === "d" ? (s.win ? "\\" : "/") : ""); }) : [];
      word = base + part;
    }
    var hits = cands.filter(function (c) { return s.win ? c.toLowerCase().indexOf(word.toLowerCase()) === 0 : c.indexOf(word) === 0; });
    if (hits.length === 1) return before + (/\s/.test(hits[0]) ? '"' + hits[0] + '"' : hits[0]);
    if (hits.length > 1) {
      var pre = hits.reduce(function (a, b) { var i = 0; while (i < a.length && i < b.length && a[i].toLowerCase() === b[i].toLowerCase()) i++; return a.slice(0, i); });
      if (pre.length > word.length) return before + pre;
      echoPrompt(s, v); print(s, hits.join("  "));
    }
    return v;
  }

  // ================= ΧΡΟΝΟΔΡΟΜΟΛΟΓΗΣΗ (για τις ασκήσεις Gantt) =================
  // procs: [[όνομα, άφιξη, εκτέλεση, προτεραιότητα?], ...]
  // alg: fcfs | sjf | srtf | rr | prio | prio-p   (στο rr και το κβάντο q)
  // Συμβάσεις: σε ισοπαλία κερδίζει όποια ήρθε πρώτη (και μετά η μικρότερη Pi).
  // Στους αλγορίθμους με διακοπή, σε ισοπαλία συνεχίζει αυτή που ήδη τρέχει.
  // Στο Round Robin όποια φτάνει μπαίνει στην ουρά πριν από αυτήν που μόλις διακόπηκε.
  function schedule(procs, alg, q) {
    var n = procs.length, rem = procs.map(function (p) { return p[2]; }), fin = [], st = [], cells = [], ctx = [];
    var t = 0, cur = -1, left = 0, queue = [], done = 0, pre = alg === "srtf" || alg === "prio-p";
    function arrived(i) { return procs[i][1] <= t && rem[i] > 0; }
    function key(i) { return alg === "sjf" ? procs[i][2] : alg === "srtf" ? rem[i] : /^prio/.test(alg) ? procs[i][3] : procs[i][1]; }
    function best(c) { return c.reduce(function (b, i) { return b < 0 || key(i) < key(b) || (key(i) === key(b) && (procs[i][1] < procs[b][1] || (procs[i][1] === procs[b][1] && i < b))) ? i : b; }, -1); }
    for (var i = 0; i < n; i++) if (procs[i][1] === 0) queue.push(i);
    while (done < n && t < 500) {
      var c = [];
      for (i = 0; i < n; i++) if (arrived(i)) c.push(i);
      var fresh = false, snap = null;
      if (alg === "rr") {
        if (cur < 0 && queue.length) { cur = queue.shift(); left = q; fresh = true; snap = [cur].concat(queue); }
      } else if (pre) {
        var b = best(c);
        if (cur >= 0 && rem[cur] > 0 && key(cur) <= key(b)) b = cur;
        fresh = b !== cur; cur = b;
      } else if (cur < 0 && c.length) { cur = best(c); fresh = true; }
      ctx.push({ fresh: fresh, cand: c, cur: cur, queue: snap, rem: rem.slice() });
      cells.push(cur >= 0 ? cur : null);
      if (cur >= 0) {
        if (st[cur] == null) st[cur] = t;
        rem[cur]--; left--;
      }
      t++;
      if (alg === "rr") for (i = 0; i < n; i++) if (procs[i][1] === t) queue.push(i);
      if (cur >= 0 && rem[cur] === 0) { fin[cur] = t; done++; cur = -1; }
      else if (alg === "rr" && cur >= 0 && left === 0) { queue.push(cur); cur = -1; }
    }
    var wait = procs.map(function (p, i) { return fin[i] - p[1] - p[2]; });
    return { cells: cells, start: st, fin: fin, wait: wait, avg: wait.reduce(function (a, b) { return a + b; }, 0) / n, ctx: ctx };
  }

  // ================= ΑΣΚΗΣΕΙΣ ΑΝΑ ΕΡΓΑΣΤΗΡΙΟ =================
  /*
    Κάθε εργαστήριο (LESSONS) έχει λίστα ασκήσεων ex. Κοινά πεδία: id (μοναδικό), tag, title, desc, hint.
    Με label: "Επανάληψη 3–4" η καρτέλα γράφει αυτό αντί για «Εργαστήριο N» (δεν χρειάζεται num).
    Τρία είδη (type):
      "quiz"  — opts: [επιλογές για όλες], items: [{ q: ερώτηση, a: σωστή επιλογή, opts?: δικές της επιλογές, why?: εξήγηση }]
                ή αριθμητική ερώτηση: { q, num: 4.75 }
      "term"  — os: "windows" | "linux", steps: [{ t: τι κάνει, hint: [εντολές], check: function (s) {...} }],
                asks: [{ q: ερώτηση, a: [σωστές απαντήσεις: κείμενο ή /regex/] ή function (s) { return [...] } }]
      "gantt" — alg: fcfs | sjf | srtf | rr | prio | prio-p, q: κβάντο (για rr),
                procs: [["P1", άφιξη, εκτέλεση, προτεραιότητα?], ...]   (η λύση βγαίνει αυτόματα)
  */
  var EX_XP = 20;
  var PCOL = ["#4d7cfe", "#10b981", "#ffd23f", "#ff6b9d", "#a78bfa", "#ff9f43"];

  // βοηθοί για τους ελέγχους των βημάτων
  function H(s, re) { return s.hist.some(function (l) { return re.test(l); }); }
  function count(s, name) { return s.procs.list.filter(function (p) { return p.name.toLowerCase() === name; }).length; }
  function pids(s, name) { return s.procs.list.filter(function (p) { return p.name.toLowerCase() === name; }).map(function (p) { return p.pid; }); }
  function node(s, rel) { return at(s, s.home.concat(rel)); }
  function inDir(s, rel) { return isInside(s.cwd, s.home.concat(rel)); }
  function isDir(s, rel) { var r = node(s, rel); return !!(r && r.n.t === "d"); }
  function fileHas(s, rel, txt) { var r = node(s, rel); return !!(r && r.n.t === "f" && r.n.x.toLowerCase().indexOf(txt) >= 0); }
  function fileLines(s, rel) { var r = node(s, rel); return r && r.n.t === "f" ? r.n.x.replace(/\n$/, "").split("\n") : []; }
  function procs(s, name) { return s.procs.list.filter(function (p) { return p.name.toLowerCase() === name; }); }
  function cwdIs(s, arr) { return s.cwd.length === arr.length && arr.every(function (x, i) { return s.cwd[i].toLowerCase() === x.toLowerCase(); }); }
  // έγινε η εντολή re ΜΕΤΑ από το σημάδι mark (μετρά θέσεις στο ιστορικό)
  function after(s, mark, re) { return s[mark] != null && s.hist.slice(s[mark]).some(function (l) { return re.test(l); }); }
  function markOnce(s, mark, ok) { if (ok && s[mark] == null) s[mark] = s.hist.length; return ok; }
  // ο φάκελος cli_test οπουδήποτε μέσα στα Documents (π.χ. Documents\LS_Eponymo\cli_test), σχετικά με το σπίτι
  function cliTest(s) {
    var docs = node(s, ["Documents"]), hit = null;
    if (!docs || docs.n.t !== "d") return null;
    (function walk(n, rel) {
      Object.keys(n.c).forEach(function (k) {
        if (hit || n.c[k].t !== "d") return;
        if (k.toLowerCase() === "cli_test") hit = rel.concat(k);
        else if (rel.length < 4) walk(n.c[k], rel.concat(k));
      });
    })(docs.n, ["Documents"]);
    return hit;
  }
  // πλήρες όνομα ή χωρίς .exe
  function exeNames(n) { return n ? [n, n.replace(/\.exe$/i, "")] : []; }
  // το αρχείο έχει (τουλάχιστον) αυτές τις γραμμές δεδομένων, όπως κι αν είναι τα κενά
  function dataFile(s, rel, rows) {
    var ls = fileLines(s, rel).map(function (l) { return l.trim().replace(/\s+/g, " ").toLowerCase(); });
    return rows.every(function (r) { return ls.indexOf(r.toLowerCase()) >= 0; });
  }
  // δελτίο βλάβης (Εργαστήριο 7): οι 4 γραμμές Σύμπτωμα:, Αιτία:, Εργαλείο:, Λύση: με κάτι γραμμένο μετά
  function deltio(s, f) {
    var ls = fileLines(s, ["Deltia", f]).map(function (l) { return norm(l); });
    return ["συμπτωμα", "αιτια", "εργαλειο", "λυση"].every(function (k) { return ls.some(function (l) { return new RegExp("^" + k + "\\s*:\\s*\\S").test(l); }); });
  }
  // ---------- η αποστολή Kastro (Εργαστήριο 5): τα αρχεία της ιστορίας, όπως είναι στην αρχή του κεφαλαίου ch ----------
  function kas(s, rel) { return node(s, ["Documents", "PixelOwl", "Kastro"].concat(rel)); }
  function kasLines(s, f) { return fileLines(s, ["Documents", "PixelOwl", "Kastro", f]); }
  function kastro(s, ch) {
    var h = at(s, s.home).n;
    h.c.Desktop.c["SIMEIOMA.txt"] = F("Αν διαβάζεις αυτό, έφυγα βιαστικά (γρίπη...).\nΤο Kastro παραδίδεται ΑΥΡΙΟ!\nΌλα είναι στα Documents\\PixelOwl. Ξεκίνα με: tree Documents\\PixelOwl /f\nΜετά διάβασε τις ΟΔΗΓΙΕΣ στον φάκελο docs.\nΚομμάτι 1 του κωδικού: DO\n- Άρης\n");
    var kastroDir = D({
      src: D({ "main.js": F("import { Player } from './player.js';\n// Kastro v0.9 - Pixel Owl\n"), "player.js": F("export class Player { jump() {} }\n"), "enemy.js": F("export class Enemy { move() {} }\n") }),
      assets: D({ "hero.png": F("", 52480), "castle.png": F("", 131072), "door.png": F("", 20480), "music.mp3": F("", 3145728), "jump.wav": F("", 88200),
        "level1.dat": F("tiles=40x12\n"), "level2.dat": F("tiles=48x12\n"), "level3.dat": F("tiles=64x14\nboss=yes\n"), "level10.dat": F("# πειραματικό: δεν μπαίνει στο παιχνίδι\n"),
        "notes.txt": F("v0.9: διορθώθηκε το άλμα του ήρωα\nv0.8: νέο κάστρο στο επίπεδο 3\n") }),
      docs: D({ "ODIGIES.txt": F("PIXEL OWL · Kastro v0.9\nΑπαιτήσεις: Windows 10/11, 8 GB RAM, κάρτα ήχου.\n\nΠριν την παράδοση:\n 1. Τα νέα sprites είναι στα Downloads\\sprites. Θέλουμε ΜΟΝΟ τις εικόνες .png!\n 2. Το assets\\notes.txt πάει στο docs με όνομα changelog.txt\n 3. Στο config.ini γράφουμε release=yes\n 4. Αντίγραφο ασφαλείας όλου του Kastro στο Backup\\Kastro\n 5. Ένα build.bat φτιάχνει τον φάκελο παράδοσης release\\game\n\nΥ.Γ. Το dir δεν λέει πάντα όλη την αλήθεια...\n") }),
      "config.ini": F("[game]\nversion=0.9\nrelease=no\n"),
      "kleidi.txt": F("Μπράβο! Βρήκες το κρυμμένο κλειδί.\nΚομμάτι 2 του κωδικού: S\nΚομμάτι 3 = πόσα αρχεία ταιριάζουν στο assets\\level?.dat (μέτρησέ τα με ΜΙΑ εντολή dir).\nΚομμάτι 4 = πόσες εικόνες .png θα έχει το assets ΜΕΤΑ το κεφάλαιο 3.\nΟ κωδικός παράδοσης: κομμάτι1 κομμάτι2 - κομμάτι3 κομμάτι4 (π.χ. AB-12).\n")
    });
    kastroDir.c["config.ini"].a = { a: true, r: true };
    kastroDir.c["kleidi.txt"].a = { a: true, h: true };
    h.c.Documents.c.PixelOwl = D({ Kastro: kastroDir, Palia: D({ "idees.txt": F("Ιδέα: δράκος-boss στο επίπεδο 3!\n") }) });
    h.c.Downloads.c.sprites = D({ "boss.png": F("", 49152), "coin.png": F("", 6144), "dragon.png.exe": F("", 2457600) });
    if (ch >= 4) {   // ό,τι ζητούσε το κεφάλαιο 3 έχει γίνει
      var as = kastroDir.c.assets.c;
      as["boss.png"] = clone(h.c.Downloads.c.sprites.c["boss.png"]); as["coin.png"] = clone(h.c.Downloads.c.sprites.c["coin.png"]);
      kastroDir.c.docs.c["changelog.txt"] = as["notes.txt"]; delete as["notes.txt"];
      kastroDir.c["config.ini"] = F("[game]\nversion=0.9\nrelease=no\nrelease=yes\n");
      var b = clone(kastroDir); delete b.c["kleidi.txt"];
      h.c.Backup = D({ Kastro: b });
    }
    print(s, T("🦉 Αποστολή Kastro · Κεφάλαιο " + ch + ": " + ["διάβασε το σημείωμα στο Desktop.", "τι κρύβει ο φάκελος Kastro;", "ακολούθησε τις ΟΔΗΓΙΕΣ της εταιρείας.", "ώρα για το release!"][ch - 1]));
    print(s, "");
  }

  // ---------- Εργαστήρια 8–10 ----------
  // αρχείο με γραμμές «Κλειδί: τιμή» (π.χ. η κάρτα της VM)
  function keyLines(s, rel, keys) {
    var ls = fileLines(s, rel).map(norm);
    return keys.every(function (k) { return ls.some(function (l) { return new RegExp("^" + k + "\\s*:\\s*\\S").test(l); }); });
  }
  function modeOf(s, rel) { var r = node(s, rel); return r ? lMode(r.n, r.p) : 0; }
  function countFiles(r) {
    if (!r) return 0;
    return (function walk(n) { return n.t !== "d" ? 1 : Object.keys(n.c).reduce(function (t, k) { return t + walk(n.c[k]); }, 0); })(r.n);
  }
  function withUser(s, n) { var prev = s.as; s.as = "root"; LNX.adduser(s, [n]); s.as = prev; }
  function vsh(st) { var v = st && st.vms && st.vms[0]; return v && v.guest && v.guest.sh; }   // το κέλυφος της VM (vmsim, Εργαστήριο 10)
  function newUser(s) { var us = lUsers(s); return Object.keys(us).filter(function (k) { return k !== "root" && k !== USER; })[0]; }

  // ---------- η προσομοίωση VM (Εργαστήρια 8 και 9) ----------
  function vmInst(st) { return st.vms.filter(function (v) { return v.phase === "installed" && v.acct && v.acct.user !== "vboxuser"; })[0] || st.vms.filter(function (v) { return v.phase === "installed"; })[0]; }
  // πόσα αρχεία (με όνομα που ταιριάζει) έχει ένας φάκελος του σπιτιού στη VM
  function tidyCount(st, rel, re) { var v = st.vms[0], n = window.VMSIM.api.node(v, window.VMSIM.api.home(v).concat(rel)); return n && n.t === "d" ? Object.keys(n.c).filter(function (k) { return re.test(k) && n.c[k].t === "f"; }).length : 0; }
  function vmNamed(st, re) { return st.vms.filter(function (v) { return re.test(v.name); })[0]; }
  // από notepad / calc / mspaint: το πρώτο (dir = 1) ή το τελευταίο (dir = -1) που άνοιξε
  function firstLast(s, dir) {
    var l = s.procs.list.filter(function (p) { return /^(notepad|calculatorapp|mspaint)\.exe$/i.test(p.name); }).sort(function (a, b) { return (a.pid - b.pid) * dir; });
    return l[0] && l[0].name;
  }

  var LESSONS = [
    {
      id: "e1", num: 1, title: "Τι είναι το Λειτουργικό Σύστημα", short: "Τι είναι το ΛΣ", date: "2026-10-06",
      ex: [
        { id: "e1a", type: "quiz", tag: "Ζέσταμα", title: "Ποια αρμοδιότητα δουλεύει;",
          desc: "Για κάθε σενάριο διάλεξε ποια από τις 6 δουλειές του ΛΣ είναι υπεύθυνη.",
          hint: "Οι 6 δουλειές: διεργασίες & CPU, μνήμη, αρχεία, συσκευές, ασφάλεια, διεπαφή. Ρώτα τον εαυτό σου: ποιον «πόρο» χρησιμοποιεί κάθε σενάριο;",
          opts: ["Διεργασίες & CPU", "Κύρια μνήμη (RAM)", "Αρχεία & φάκελοι", "Συσκευές Ε/Ε", "Ασφάλεια & χρήστες", "Διεπαφή χρήστη"],
          items: [
            { q: "Συνδέεις ποντίκι USB και σε 3 δευτερόλεπτα δουλεύει.", a: "Συσκευές Ε/Ε", why: "Το ΛΣ βρήκε και φόρτωσε τον οδηγό (driver) της συσκευής." },
            { q: "Ακούς Spotify ενώ γράφεις στο Word.", a: "Διεργασίες & CPU", why: "Το ΛΣ μοιράζει τον επεξεργαστή στις δύο διεργασίες, με γρήγορη εναλλαγή." },
            { q: "Ο αδερφός σου δεν βλέπει τα αρχεία του λογαριασμού σου.", a: "Ασφάλεια & χρήστες", why: "Κάθε λογαριασμός έχει δικά του δικαιώματα πρόσβασης." },
            { q: "Ανοίγεις 40 καρτέλες και ο υπολογιστής «σέρνεται».", a: "Κύρια μνήμη (RAM)", why: "Κάθε καρτέλα θέλει χώρο στη μνήμη και κάποτε η RAM δεν φτάνει." },
            { q: "Αποθηκεύεις την εργασία σου στον φάκελο Έγγραφα.", a: "Αρχεία & φάκελοι", why: "Το ΛΣ οργανώνει τον δίσκο σε σύστημα αρχείων (π.χ. NTFS)." },
            { q: "Κάνεις διπλό κλικ σε ένα εικονίδιο και ανοίγει παράθυρο.", a: "Διεπαφή χρήστη", why: "Τα παράθυρα και τα εικονίδια είναι το γραφικό κέλυφος (GUI)." }
          ] },
        { id: "e1b", type: "quiz", tag: "Άσκηση", title: "Πυρήνας ή κέλυφος;",
          desc: "Για κάθε περιγραφή διάλεξε αν αφορά τον πυρήνα (kernel) ή το κέλυφος (shell) του ΛΣ.",
          hint: "Ο πυρήνας είναι η «καρδιά» που μιλά απευθείας με το υλικό. Το κέλυφος είναι αυτό που βλέπει και χρησιμοποιεί ο χρήστης: γραφικό (GUI) ή γραμμή εντολών (CLI).",
          opts: ["Πυρήνας (kernel)", "Κέλυφος (shell)"],
          items: [
            { q: "Φορτώνεται πρώτος και μένει πάντα στη μνήμη.", a: "Πυρήνας (kernel)" },
            { q: "Η Γραμμή εντολών (cmd) των Windows.", a: "Κέλυφος (shell)" },
            { q: "Έχει πλήρη πρόσβαση στο υλικό.", a: "Πυρήνας (kernel)" },
            { q: "Τα παράθυρα, τα εικονίδια και η γραμμή εργασιών.", a: "Κέλυφος (shell)" },
            { q: "Το bash στο τερματικό του Linux.", a: "Κέλυφος (shell)" },
            { q: "Εξυπηρετεί τις κλήσεις συστήματος των εφαρμογών.", a: "Πυρήνας (kernel)", why: "Οι κλήσεις συστήματος είναι ο μόνος «νόμιμος» τρόπος μιας εφαρμογής να ζητήσει κάτι από τον πυρήνα." }
          ] },
        { id: "e1c", type: "term", os: "windows", tag: "Εργαστήριο 1", title: "Η κάρτα συστήματος",
          desc: "Η κάρτα συστήματος του εργαστηρίου, αλλά αυτή τη φορά από τη Γραμμή εντολών. Τρέξε τις εντολές, βρες τα στοιχεία στην έξοδο και γράψε τα στα κουτάκια.",
          steps: [
            { t: "Δες όλα τα στοιχεία του ΛΣ και του υλικού", hint: ["systeminfo"], check: function (s) { return s.ran.systeminfo; } },
            { t: "Δες την έκδοση των Windows", hint: ["ver"], check: function (s) { return s.ran.ver; } },
            { t: "Δες το όνομα του υπολογιστή", hint: ["hostname"], check: function (s) { return s.ran.hostname; } }
          ],
          asks: [
            { q: "Όνομα υπολογιστή (Host Name)", a: ["SAEK-PC07"] },
            { q: "Λειτουργικό σύστημα (OS Name)", a: [/windows\s*11/] },
            { q: "Build του ΛΣ (ο αριθμός μετά το «Build»)", a: ["22631"] },
            { q: "Συνολική μνήμη RAM σε MB", a: [/^16[.,]?183(\s*mb)?$/] },
            { q: "Τύπος συστήματος (System Type)", a: [/^x64/] }
          ] },
        { id: "e1d", type: "term", os: "windows", tag: "Εργαστήριο 2", title: "Ίδια δουλειά, δύο κελύφη",
          desc: "Στο εργαστήριο έφτιαξες με το ποντίκι τον φάκελο gui_test και μέσα το hello.txt. Κάνε τώρα την ίδια δουλειά μόνο με εντολές: στα Έγγραφα (Documents) φτιάξε τον φάκελο cli_test με το αρχείο hello.txt που γράφει hello. Μπορείς να τον φτιάξεις και μέσα σε δικό σου φάκελο, π.χ. Documents\\LS_Eponymo\\cli_test, όπως στη διαφάνεια.",
          steps: [
            { t: "Πήγαινε στον φάκελο Documents", hint: ["cd Documents"], check: function (s) { return inDir(s, ["Documents"]); } },
            { t: "Φτιάξε τον φάκελο cli_test", hint: ["mkdir cli_test"], check: function (s) { return !!cliTest(s); } },
            { t: "Μπες μέσα και φτιάξε το hello.txt που γράφει hello", hint: ["cd cli_test", "echo hello > hello.txt"], check: function (s) { var d = cliTest(s); return !!d && fileHas(s, d.concat("hello.txt"), "hello"); } },
            { t: "Δες τι έχει ο φάκελος και τι γράφει το αρχείο", hint: ["dir", "type hello.txt"], check: function (s) { var d = cliTest(s); return !!d && fileHas(s, d.concat("hello.txt"), "hello") && H(s, /^dir\b/i) && H(s, /^type\s+.*hello\.txt/i); } }
          ] },
        { id: "e1e", type: "term", os: "linux", tag: "Εργαστήριο 3", title: "Πρώτη γνωριμία με το Linux",
          desc: "Όπως στο jslinux: δοκίμασε τις βασικές εντολές του Linux και γράψε τι βρήκες. Σε κάθε εντολή σκέψου ποια είναι η αντίστοιχη των Windows.",
          steps: [
            { t: "Δες το όνομα και την έκδοση του πυρήνα", hint: ["uname -a"], check: function (s) { return H(s, /^uname\s+-\w*a/); } },
            { t: "Δες ποια διανομή Linux είναι", hint: ["cat /etc/os-release"], check: function (s) { return s.ran.osrelease; } },
            { t: "Βρες με ποιον χρήστη είσαι συνδεδεμένος/η", hint: ["whoami"], check: function (s) { return s.ran.whoami; } },
            { t: "Βρες σε ποιον φάκελο βρίσκεσαι", hint: ["pwd"], check: function (s) { return s.ran.pwd; } }
          ],
          asks: [
            { q: "Διανομή (NAME)", a: [/ubuntu/] },
            { q: "Έκδοση πυρήνα (ο αριθμός μετά το saek-pc)", a: [/^6\.8\.0/] },
            { q: "Χρήστης", a: ["mathitis"] },
            { q: "Ο φάκελός σου (η απάντηση του pwd)", a: [/^\/home\/mathitis\/?$/] },
            { q: "Η αντίστοιχη εντολή του uname -a στα Windows", a: ["ver", "winver", "systeminfo"] }
          ] },
        { id: "e1f", type: "quiz", tag: "Άσκηση", title: "Εμπορικό ή ΕΛ/ΛΑΚ;",
          desc: "Για κάθε λογισμικό διάλεξε αν είναι εμπορικό (με άδεια χρήσης) ή Ελεύθερο Λογισμικό / Λογισμικό Ανοιχτού Κώδικα.",
          hint: "ΕΛ/ΛΑΚ: τον κώδικα τον βλέπεις, τον αλλάζεις και τον μοιράζεσαι, και συνήθως είναι δωρεάν. Εμπορικό: κλειστός κώδικας και συνήθως πληρώνεις άδεια.",
          opts: ["Εμπορικό", "ΕΛ/ΛΑΚ"],
          items: [
            { q: "Windows 11", a: "Εμπορικό" }, { q: "Ubuntu", a: "ΕΛ/ΛΑΚ" }, { q: "macOS", a: "Εμπορικό" }, { q: "Firefox", a: "ΕΛ/ΛΑΚ" },
            { q: "Microsoft Office", a: "Εμπορικό" }, { q: "7-Zip", a: "ΕΛ/ΛΑΚ" }, { q: "LibreOffice", a: "ΕΛ/ΛΑΚ" }, { q: "Adobe Photoshop", a: "Εμπορικό" }
          ] },
        { id: "e1g", type: "quiz", tag: "Ο στόχος", title: "Ποιο ΛΣ θα πρότεινες;",
          desc: "Για κάθε περίπτωση διάλεξε το ΛΣ που ταιριάζει καλύτερα. Στην τάξη μετράει η αιτιολόγηση· εδώ ελέγχεται η πιο συνηθισμένη επιλογή.",
          hint: "Σκέψου τρία πράγματα: πόσο κοστίζει, ποιο λογισμικό χρειάζεται η δουλειά, πόσο σταθερό και ασφαλές πρέπει να είναι.",
          opts: ["Windows", "macOS", "Linux"],
          items: [
            { q: "Εργαστήριο με παλιούς υπολογιστές και μηδέν budget", a: "Linux", why: "Δωρεάν και ελαφρύ (π.χ. Linux Mint, Lubuntu): τρέχει και σε παλιό υλικό." },
            { q: "Γραφίστας που δουλεύει με Final Cut", a: "macOS", why: "Το Final Cut υπάρχει μόνο σε macOS." },
            { q: "Web server για το site μιας εταιρείας", a: "Linux", why: "Σταθερό, δωρεάν, και το πιο διαδεδομένο σε web servers." },
            { q: "Λογιστήριο με ελληνικό λογιστικό πρόγραμμα", a: "Windows", why: "Τα περισσότερα ελληνικά λογιστικά προγράμματα τρέχουν μόνο σε Windows." },
            { q: "Developer που φτιάχνει παιχνίδια με DirectX", a: "Windows", why: "Το DirectX είναι της Microsoft και υπάρχει μόνο στα Windows." }
          ] },
        { id: "e1h", type: "quiz", tag: "Για το σπίτι", title: "Πέντε γενιές σε 80 χρόνια",
          desc: "Αντιστοίχισε κάθε περιγραφή με τη γενιά υπολογιστών και ΛΣ που ανήκει.",
          hint: "Λυχνίες (1945) → τρανζίστορ (1955) → ολοκληρωμένα κυκλώματα (1965) → προσωπικοί υπολογιστές (1980) → κινητά & cloud (2007).",
          opts: ["1η", "2η", "3η", "4η", "5η"],
          items: [
            { q: "Λυχνίες κενού, χωρίς ΛΣ: προγραμματισμός με διακόπτες και καλώδια", a: "1η" },
            { q: "Τρανζίστορ και ομαδική επεξεργασία (batch) με διάτρητες κάρτες", a: "2η" },
            { q: "Ολοκληρωμένα κυκλώματα, πολυπρογραμματισμός και το UNIX (1969)", a: "3η" },
            { q: "Προσωπικοί υπολογιστές: MS-DOS, Windows, Linux (1991) και το γραφικό περιβάλλον", a: "4η" },
            { q: "Κινητά και cloud: iOS, Android, εικονικές μηχανές", a: "5η" }
          ] },
        { id: "e1i", type: "term", os: "windows", tag: "Πρακτική 1", title: "Οι 6 δουλειές του ΛΣ στο cmd",
          desc: "Κάθε δουλειά του ΛΣ έχει και μια εντολή που τη «δείχνει». Τρέξε τη μία μετά την άλλη και βρες τα στοιχεία.",
          steps: [
            { t: "Διεργασίες & CPU: δες τι τρέχει τώρα", hint: ["tasklist"], check: function (s) { return s.ran.tasklist; } },
            { t: "Κύρια μνήμη: δες πόση RAM είναι ελεύθερη", hint: ["systeminfo"], check: function (s) { return s.ran.systeminfo; } },
            { t: "Αρχεία & φάκελοι: δες τι έχει ο φάκελός σου", hint: ["dir"], check: function (s) { return s.ran.dir; } },
            { t: "Συσκευές Ε/Ε: δες την κάρτα δικτύου", hint: ["ipconfig"], check: function (s) { return s.ran.ipconfig; } },
            { t: "Ασφάλεια & χρήστες: δες ποιος είσαι", hint: ["whoami"], check: function (s) { return s.ran.whoami; } }
          ],
          asks: [
            { q: "Διαθέσιμη μνήμη σε MB (Available Physical Memory)", a: function (s) {
                var used = s.procs.list.reduce(function (t, p) { return t + p.mem; }, 0);
                return [String(Math.max(1200, Math.round(16183 - used / 1024 - 2900)))];
              } },
            { q: "Διεύθυνση IPv4 του υπολογιστή", a: ["192.168.1.107"] },
            { q: "Ο χρήστης σου (όπως τον γράφει το whoami)", a: ["saek-pc07\\mathitis", "mathitis"] }
          ] },
        { id: "e1j", type: "term", os: "windows", tag: "Πρακτική 2", title: "Ο υπολογιστής στο δίκτυο",
          desc: "Το ΛΣ μιλά με την κάρτα δικτύου μέσω του οδηγού της. Δες τις ρυθμίσεις της και έλεγξε αν «απαντούν» άλλοι υπολογιστές.",
          steps: [
            { t: "Δες όλες τις ρυθμίσεις δικτύου", hint: ["ipconfig /all"], check: function (s) { return H(s, /^ipconfig\s+\/all/i); } },
            { t: "Έλεγξε αν απαντά ένας server στο ίντερνετ", hint: ["ping google.com"], check: function (s) { return H(s, /^ping\s+(-\S+\s+)*[a-z0-9-]+\.[a-z.]+/i); } },
            { t: "Κάνε ping στον ίδιο σου τον υπολογιστή", hint: ["ping localhost"], check: function (s) { return H(s, /^ping\s+(localhost|127\.0\.0\.1)/i); } }
          ],
          asks: [
            { q: "Η διεύθυνση της πύλης (Default Gateway)", a: ["192.168.1.1"] },
            { q: "Η φυσική διεύθυνση MAC (Physical Address)", a: [/^8c[-:]?04[-:]?ba[-:]?3f[-:]?21[-:]?7d$/] },
            { q: "Πόσα πακέτα χάθηκαν (Lost) στο ping;", num: 0 },
            { q: "Η IP του localhost", a: ["127.0.0.1"] }
          ] },
        { id: "e1k", type: "term", os: "windows", tag: "Πρακτική 3", title: "Ταξίδι στον δίσκο C:",
          desc: "Το ΛΣ οργανώνει τον δίσκο σε φακέλους. Πήγαινε στη «ρίζα» του δίσκου, βρες πού κρύβονται τα προγράμματα του ίδιου του ΛΣ και γύρνα πίσω στον φάκελό σου.",
          steps: [
            { t: "Πήγαινε στη ρίζα του δίσκου (C:\\)", hint: ["cd \\"], check: function (s) { return markOnce(s, "_root", s.cwd.length === 0); } },
            { t: "Μπες στον φάκελο C:\\Windows\\System32", hint: ["cd Windows\\System32"], check: function (s) { return markOnce(s, "_sys", cwdIs(s, ["Windows", "System32"])); } },
            { t: "Δες τα προγράμματα που έχει", hint: ["dir"], check: function (s) { return after(s, "_sys", /^dir\b/i); } },
            { t: "Γύρνα στον δικό σου φάκελο", hint: ["cd %USERPROFILE%"], check: function (s) { return s._sys != null && cwdIs(s, s.home); } },
            { t: "Δες τους φακέλους σου σαν δέντρο", hint: ["tree"], check: function (s) { return s.ran.tree; } }
          ],
          asks: [
            { q: "Πόσα bytes είναι το notepad.exe;", a: [/^360[.,]?448(\s*bytes)?$/] },
            { q: "Ποιο αρχείο είναι το πρόγραμμα της Διαχείρισης εργασιών;", a: ["taskmgr.exe", "taskmgr"] },
            { q: "Η πλήρης διαδρομή του φακέλου σου", a: [/^c:\\users\\mathitis\\?$/] }
          ] },
        { id: "e1l", type: "term", os: "windows", tag: "Πρακτική 4", title: "Ασφάλεια: πού δεν σε αφήνει το ΛΣ",
          desc: "Μια από τις δουλειές του ΛΣ είναι να προστατεύει τον εαυτό του. Δοκίμασε (άφοβα, είναι εξομοιωτής!) να γράψεις και να σβήσεις στα αρχεία του συστήματος, και μετά φτιάξε φάκελο εκεί που επιτρέπεται.",
          steps: [
            { t: "Προσπάθησε να φτιάξεις φάκελο μέσα στο C:\\Windows", hint: ["mkdir C:\\Windows\\test"], check: function (s) { return s.flags.denied && H(s, /^(mkdir|md)\s+.*windows/i); } },
            { t: "Προσπάθησε να σβήσεις το Σημειωματάριο του συστήματος", hint: ["del C:\\Windows\\System32\\notepad.exe"], check: function (s) { return H(s, /^(del|erase)\s+.*notepad\.exe/i) && !!at(s, ["Windows", "System32", "notepad.exe"]); } },
            { t: "Φτιάξε τον φάκελο asfaleia στην Επιφάνεια εργασίας (εκεί επιτρέπεται)", hint: ["mkdir %USERPROFILE%\\Desktop\\asfaleia"], check: function (s) { return isDir(s, ["Desktop", "asfaleia"]); } }
          ],
          asks: [
            { q: "Τι μήνυμα έδωσαν τα Windows;", a: [/^access is denied\.?$/] },
            { q: "Ποια δουλειά του ΛΣ σε σταμάτησε;", a: [/ασφαλεια/, /χρηστ/] }
          ] },
        { id: "e1m", type: "term", os: "linux", tag: "Πρακτική 5", title: "Το δέντρο φακέλων του Linux",
          desc: "Στο Linux δεν υπάρχει C:. Όλα ξεκινούν από τη ρίζα / και κάθε φάκελος έχει τη δουλειά του: /etc οι ρυθμίσεις, /home οι χρήστες, /proc πληροφορίες για το υλικό και τις διεργασίες.",
          steps: [
            { t: "Πήγαινε στη ρίζα / και δες τι έχει", hint: ["cd /", "ls"], check: function (s) { return markOnce(s, "_r", s.cwd.length === 0) && after(s, "_r", /^(ls|ll)\b/); } },
            { t: "Δες τα αρχεία ρυθμίσεων στο /etc", hint: ["ls /etc"], check: function (s) { return H(s, /^(ls|ll)\b.*\/?etc\b/) || (cwdIs(s, ["etc"]) && s.ran.ls); } },
            { t: "Δες το όνομα του υπολογιστή μέσα από αρχείο", hint: ["cat /etc/hostname"], check: function (s) { return H(s, /^cat\s+.*hostname/); } },
            { t: "Δες ποιον επεξεργαστή έχει", hint: ["cat /proc/cpuinfo"], check: function (s) { return H(s, /^cat\s+.*cpuinfo/); } }
          ],
          asks: [
            { q: "Όνομα υπολογιστή", a: ["saek-pc"] },
            { q: "Μοντέλο επεξεργαστή (model name)", a: [/i5-11500/] },
            { q: "Ο φάκελος με τις ρυθμίσεις του συστήματος", a: [/^\/?etc\/?$/] },
            { q: "Ο φάκελος με τα «σπίτια» των χρηστών", a: [/^\/?home\/?$/] }
          ] },
        { id: "e1n", type: "term", os: "linux", tag: "Πρακτική 6", title: "Ποιος είμαι και τι μου επιτρέπεται",
          desc: "Στο Linux κάθε χρήστης έχει αριθμό (uid) και δικαιώματα. Ο root είναι ο διαχειριστής. Δες τα στοιχεία σου και δοκίμασε πού σταματάς.",
          steps: [
            { t: "Δες το uid και τις ομάδες σου", hint: ["id"], check: function (s) { return s.ran.id; } },
            { t: "Προσπάθησε να δεις τον φάκελο του διαχειριστή", hint: ["ls /root"], check: function (s) { return s.flags.lsDenied; } },
            { t: "Προσπάθησε να εγκαταστήσεις πρόγραμμα ως διαχειριστής", hint: ["sudo apt install htop"], check: function (s) { return s.ran.sudo; } },
            { t: "Στο σπίτι σου όμως γράφεις: φτιάξε τον φάκελο ls_test", hint: ["cd ~", "mkdir ls_test"], check: function (s) { return isDir(s, ["ls_test"]); } }
          ],
          asks: [
            { q: "Το uid σου", num: 1000 },
            { q: "Ο χρήστης-διαχειριστής με όλα τα δικαιώματα", a: ["root"] },
            { q: "Τι απάντησε το ls /root;", a: [/permission denied/] }
          ] },
        { id: "e1o", type: "term", os: "linux", tag: "Για το σπίτι", title: "Μνήμη, δίσκος, επεξεργαστής",
          desc: "Η «κάρτα συστήματος» του Linux, μόνο με εντολές. Το -h σημαίνει «για ανθρώπους» (σε G και M αντί για bytes).",
          steps: [
            { t: "Δες τη μνήμη RAM", hint: ["free -h"], check: function (s) { return H(s, /^free\s+-\w*h/); } },
            { t: "Δες τον χώρο στους δίσκους", hint: ["df -h"], check: function (s) { return H(s, /^df\s+-\w*h/); } },
            { t: "Δες τα στοιχεία του επεξεργαστή", hint: ["lscpu"], check: function (s) { return s.ran.lscpu; } },
            { t: "Δες πόση ώρα είναι ανοιχτός ο υπολογιστής", hint: ["uptime"], check: function (s) { return s.ran.uptime; } }
          ],
          asks: [
            { q: "Συνολική RAM (free -h, στήλη total)", a: [/^15[.,]4\s*(gi|g|gib|gb)?$/] },
            { q: "Πόσοι λογικοί επεξεργαστές (CPU(s));", num: 12 },
            { q: "Μέγεθος του δίσκου / (στήλη Size)", a: [/^468\s*(g|gb)?$/] },
            { q: "Ποσοστό χρήσης του δίσκου / (Use%)", a: [/^28\s*%?$/] }
          ] }
      ]
    },
    {
      id: "e2", num: 2, title: "Κατηγορίες ΛΣ και διεργασίες", short: "Διεργασίες", date: "2026-10-13",
      ex: [
        { id: "e2a", type: "quiz", tag: "Ζέσταμα", title: "Σε ποια κατηγορία ανήκει;",
          desc: "Για κάθε σύστημα διάλεξε την κύρια κατηγορία ΛΣ που του ταιριάζει.",
          hint: "Ψάξε τη λέξη-κλειδί: «αυστηρό χρονικό όριο» → πραγματικού χρόνου, «πολλοί υπολογιστές» → κατανεμημένο, «μέσα σε συσκευή» → ενσωματωμένο, «εργασίες στη σειρά χωρίς χρήστη» → ομαδική επεξεργασία, «κβάντο και εναλλαγή» → καταμερισμός χρόνου.",
          opts: ["Ομαδικής επεξεργασίας", "Καταμερισμού χρόνου", "Πραγματικού χρόνου", "Κατανεμημένο", "Ενσωματωμένο"],
          items: [
            { q: "Ο ελεγκτής του αερόσακου ενός αυτοκινήτου", a: "Πραγματικού χρόνου", why: "Αργή απάντηση = λάθος απάντηση." },
            { q: "Το Netflix που σερβίρει ταινίες από χιλιάδες servers", a: "Κατανεμημένο" },
            { q: "Ο υπολογιστής του εργαστηρίου με Windows 11", a: "Καταμερισμού χρόνου" },
            { q: "Η νυχτερινή μισθοδοσία μιας τράπεζας", a: "Ομαδικής επεξεργασίας", why: "Οι εργασίες τρέχουν η μία μετά την άλλη, χωρίς να επεμβαίνει χρήστης." },
            { q: "Μια έξυπνη τηλεόραση (smart TV)", a: "Ενσωματωμένο" },
            { q: "Το ABS που δεν αφήνει τους τροχούς να μπλοκάρουν στο φρενάρισμα", a: "Πραγματικού χρόνου" }
          ] },
        { id: "e2b", type: "quiz", tag: "Άσκηση", title: "Πρόγραμμα ή διεργασία;",
          desc: "Πρόγραμμα = αρχείο στον δίσκο. Διεργασία = πρόγραμμα σε εκτέλεση, στη μνήμη. Διάλεξε για καθένα.",
          hint: "Θυμήσου τη συνταγή: η συνταγή στο βιβλίο είναι το πρόγραμμα, κάθε μαγείρεμα είναι μια διεργασία.",
          opts: ["Πρόγραμμα", "Διεργασία"],
          items: [
            { q: "Το αρχείο notepad.exe στον φάκελο C:\\Windows\\System32", a: "Πρόγραμμα" },
            { q: "Ένα ανοιχτό Σημειωματάριο με PID 4120", a: "Διεργασία" },
            { q: "Το setup.exe στα Downloads, που δεν το έχεις τρέξει ακόμα", a: "Πρόγραμμα" },
            { q: "Μια γραμμή στη Διαχείριση εργασιών με κατάσταση «Εκτελείται»", a: "Διεργασία" },
            { q: "Η συνταγή στο βιβλίο μαγειρικής", a: "Πρόγραμμα" },
            { q: "Ο μάγειρας που μαγειρεύει τη συνταγή αυτή τη στιγμή", a: "Διεργασία" },
            { q: "Ανοίγεις 3 φορές το Σημειωματάριο. Τι έχεις;", opts: ["1 πρόγραμμα, 1 διεργασία", "1 πρόγραμμα, 3 διεργασίες", "3 προγράμματα, 3 διεργασίες"], a: "1 πρόγραμμα, 3 διεργασίες" }
          ] },
        { id: "e2c", type: "term", os: "windows", tag: "Εργαστήριο 1", title: "1 πρόγραμμα, 3 διεργασίες",
          desc: "Άνοιξε το Σημειωματάριο τρεις φορές και δες ότι κάθε φορά γεννιέται νέα διεργασία με δικό της PID. Μετά κλείσε μία από τις τρεις με το PID της.",
          steps: [
            { t: "Άνοιξε 3 φορές το Σημειωματάριο", hint: ["start notepad"], check: function (s) {
                var n = count(s, "notepad.exe");
                s.npMax = Math.max(s.npMax || 0, n);
                s.npPids = (s.npPids || []).concat(pids(s, "notepad.exe").filter(function (p) { return (s.npPids || []).indexOf(p) < 0; }));
                return s.npMax >= 3;
              } },
            { t: "Δες μόνο τις διεργασίες notepad.exe", hint: ['tasklist /fi "imagename eq notepad.exe"'], check: function (s) { return H(s, /^tasklist\b.*notepad/i); } },
            { t: "Κλείσε ένα Σημειωματάριο με το PID του", hint: ["taskkill /pid <PID>"], check: function (s) { return s.npMax >= 3 && count(s, "notepad.exe") < s.npMax && H(s, /^taskkill\b.*\/pid/i); } }
          ],
          asks: [
            { q: "Το PID ενός από τα Σημειωματάρια", a: function (s) { return (s.npPids || []).map(String); } },
            { q: "Τα PID τους είναι ίδια ή διαφορετικά;", a: [/^διαφορετικ/] },
            { q: "Πόσα προγράμματα έτρεξες; (αριθμός)", a: ["1", "ενα"] }
          ] },
        { id: "e2d", type: "term", os: "windows", tag: "Εργαστήριο 2", title: "Πόσα chrome;",
          desc: "Ο browser είναι ένα πρόγραμμα, αλλά ανοίγει πολλές διεργασίες (για καρτέλες, πρόσθετα, γραφικά). Μέτρησέ τες και βρες ποια «τρώει» την περισσότερη μνήμη.",
          steps: [
            { t: "Δες όλες τις διεργασίες", hint: ["tasklist"], check: function (s) { return s.ran.tasklist; } },
            { t: "Μέτρησε τις διεργασίες chrome.exe", hint: ['tasklist | find /c "chrome"'], check: function (s) { return s.flags.countChrome; } },
            { t: "Δες μόνο τις chrome.exe, μαζί με τη μνήμη τους", hint: ['tasklist /fi "imagename eq chrome.exe"'], check: function (s) { return H(s, /^tasklist\b.*\/fi.*chrome/i); } }
          ],
          asks: [
            { q: "Πόσες διεργασίες chrome.exe τρέχουν;", a: function (s) { return [String(count(s, "chrome.exe"))]; } },
            { q: "Το PID της chrome.exe με την περισσότερη μνήμη (Mem Usage)", a: function (s) {
                var top = s.procs.list.filter(function (p) { return p.name === "chrome.exe"; }).sort(function (a, b) { return b.mem - a.mem; })[0];
                return top ? [String(top.pid)] : [];
              } }
          ] },
        { id: "e2e", type: "term", os: "windows", tag: "Εργαστήριο 3", title: "Ποιος κόλλησε;",
          desc: "Ένα παιχνίδι έχει κολλήσει (Not Responding). Βρες το από τη Γραμμή εντολών και τερμάτισέ το. Προσοχή: μια διεργασία που δεν «ακούει» κλείνει μόνο αναγκαστικά.",
          steps: [
            { t: "Βρες ποια διεργασία δεν αποκρίνεται", hint: ['tasklist /fi "status eq not responding"', "tasklist /v"], check: function (s) { return s.flags.foundStuck; } },
            { t: "Τερμάτισέ την αναγκαστικά", hint: ["taskkill /im paixnidi.exe /f"], check: function (s) { return !procNamed(s, "paixnidi.exe"); } }
          ],
          asks: [
            { q: "Το όνομα της διεργασίας που κόλλησε", a: ["paixnidi.exe", "paixnidi"] },
            { q: "Ποια παράμετρος του taskkill κλείνει αναγκαστικά;", a: ["/f", "f"] }
          ] },
        { id: "e2f", type: "quiz", tag: "Άσκηση", title: "Ακολούθησε τη διεργασία",
          desc: "Ο υπολογιστής έχει 1 πυρήνα. Ανοίγεις το Word, γράφεις, πατάς «Αποθήκευση» και μετά το κλείνεις. Σε ποια κατάσταση είναι η διεργασία του Word μετά από κάθε γεγονός;",
          hint: "Νέα → Έτοιμη (μπαίνει στην ουρά) → Εκτελούμενη (τη διάλεξε ο scheduler). Λήξη κβάντου: πίσω στις Έτοιμες. Αναμονή για δίσκο: Μπλοκαρισμένη. Τέλος Ε/Ε: πάλι Έτοιμη.",
          opts: ["Νέα", "Έτοιμη", "Εκτελούμενη", "Μπλοκαρισμένη", "Τερματισμένη"],
          items: [
            { q: "Διπλό κλικ στο Word: η διεργασία δημιουργείται και μπαίνει στην ουρά", a: "Έτοιμη" },
            { q: "Ο scheduler τη διαλέγει", a: "Εκτελούμενη" },
            { q: "Λήγει το κβάντο της και σειρά παίρνει το Spotify", a: "Έτοιμη" },
            { q: "Ο scheduler τη διαλέγει ξανά", a: "Εκτελούμενη" },
            { q: "Πατάς «Αποθήκευση» και περιμένει τον δίσκο", a: "Μπλοκαρισμένη" },
            { q: "Ο δίσκος τελείωσε την εγγραφή", a: "Έτοιμη", why: "Δεν παίρνει αμέσως τον επεξεργαστή: πηγαίνει πρώτα στην ουρά των Έτοιμων." },
            { q: "Κλείνεις το Word", a: "Τερματισμένη" }
          ] },
        { id: "e2g", type: "term", os: "linux", tag: "Ο στόχος", title: "Κυνήγι διεργασιών στο Linux",
          desc: "Ό,τι έκανες στα Windows, τώρα στο τερματικό του Linux: δες όλες τις διεργασίες, μέτρησε τις firefox, βρες ποια «τρώει» τον επεξεργαστή και σταμάτησέ τη. Κάνε τα βήματα με τη σειρά!",
          steps: [
            { t: "Δες όλες τις διεργασίες του συστήματος", hint: ["ps aux"], check: function (s) { return s.ran.psall; } },
            { t: "Μέτρησε τις διεργασίες firefox", hint: ["ps aux | grep -c firefox", "pgrep -c firefox"], check: function (s) { return s.flags.countFirefox; } },
            { t: "Βρες ποια διεργασία έχει τη μεγαλύτερη χρήση CPU", hint: ["top"], check: function (s) { return s.ran.top; } },
            { t: "Ζήτα της πρώτα «ευγενικά» να κλείσει (απλό kill)", hint: ["killall paixnidi", "kill <PID>"], check: function (s) { return s.flags.triedTerm; } },
            { t: "Τερμάτισέ την αναγκαστικά", hint: ["killall -9 paixnidi", "kill -9 <PID>"], check: function (s) { return !procNamed(s, "paixnidi"); } }
          ],
          asks: [
            { q: "Πόσες διεργασίες firefox τρέχουν;", a: function (s) { return [String(count(s, "firefox"))]; } },
            { q: "Ποια διεργασία «τρώει» τον επεξεργαστή;", a: ["paixnidi", "./paixnidi"] },
            { q: "Ποιο σήμα στέλνει το kill -9;", a: [/^(sig)?kill$/, "9"] }
          ] },
        { id: "e2h", type: "quiz", tag: "Πρόκληση", title: "Ποιες μεταβάσεις γίνονται;",
          desc: "Με βάση το διάγραμμα καταστάσεων, διάλεξε αν κάθε μετάβαση μπορεί να γίνει ή είναι αδύνατη.",
          hint: "Τον επεξεργαστή τον δίνει μόνο ο scheduler, και μόνο σε διεργασίες που είναι Έτοιμες. Για να μπλοκαριστεί μια διεργασία πρέπει να ζητήσει κάτι, άρα να εκτελείται.",
          opts: ["Γίνεται", "Αδύνατη"],
          items: [
            { q: "Έτοιμη → Εκτελούμενη", a: "Γίνεται" },
            { q: "Μπλοκαρισμένη → Εκτελούμενη", a: "Αδύνατη", why: "Όταν έρθει η Ε/Ε πηγαίνει πρώτα στις Έτοιμες. Τον επεξεργαστή τον δίνει μόνο ο scheduler." },
            { q: "Εκτελούμενη → Μπλοκαρισμένη", a: "Γίνεται" },
            { q: "Έτοιμη → Μπλοκαρισμένη", a: "Αδύνατη", why: "Για να μπλοκαριστεί πρέπει να ζητήσει κάτι (π.χ. δίσκο), άρα να εκτελείται." },
            { q: "Εκτελούμενη → Έτοιμη", a: "Γίνεται", why: "Συμβαίνει όταν λήξει το κβάντο της." },
            { q: "Νέα → Εκτελούμενη", a: "Αδύνατη", why: "Κάθε νέα διεργασία μπαίνει πρώτα στην ουρά των Έτοιμων." },
            { q: "Σε επεξεργαστή με 4 πυρήνες, πόσες διεργασίες μπορούν να είναι Εκτελούμενες την ίδια στιγμή;", opts: ["1", "4", "όσες θέλουν"], a: "4", why: "Μία σε κάθε πυρήνα." }
          ] },
        { id: "e2i", type: "term", os: "windows", tag: "Πρακτική 1", title: "Ποιος κρατά τη μνήμη;",
          desc: "Κάθε διεργασία έχει τον δικό της χώρο στη μνήμη (στήλη Mem Usage). Με φίλτρο βρες ποιες κρατούν πάνω από 200.000 K.",
          steps: [
            { t: "Δες μόνο τις διεργασίες με πάνω από 200.000 K μνήμη", hint: ['tasklist /fi "memusage gt 200000"'], check: function (s) { return H(s, /^tasklist\b.*memusage\s+gt/i); } },
            { t: "Δες μόνο τις διεργασίες του Discord", hint: ['tasklist /fi "imagename eq discord.exe"'], check: function (s) { return H(s, /^tasklist\b.*imagename\s+eq\s+"?discord/i); } }
          ],
          asks: [
            { q: "Πόσες διεργασίες έχουν πάνω από 200.000 K;", a: function (s) { return [String(s.procs.list.filter(function (p) { return p.mem > 200000; }).length)]; } },
            { q: "Ποια κρατά την περισσότερη μνήμη;", a: function (s) { var p = s.procs.list.slice().sort(function (a, b) { return b.mem - a.mem; })[0]; return exeNames(p && p.name); } }
          ] },
        { id: "e2j", type: "term", os: "windows", tag: "Πρακτική 2", title: "Διεργασίες του ΛΣ: μην αγγίζεις!",
          desc: "Πολλές διεργασίες δεν είναι δικές σου αλλά του ίδιου του ΛΣ (Session 0: υπηρεσίες). Μέτρησε τις svchost.exe και δοκίμασε να κλείσεις μια κρίσιμη διεργασία.",
          steps: [
            { t: "Δες μόνο τις διεργασίες του συστήματος (Session 0)", hint: ['tasklist /fi "session eq 0"'], check: function (s) { return H(s, /^tasklist\b.*session\s+eq\s+0/i); } },
            { t: "Μέτρησε τις svchost.exe", hint: ['tasklist | find /c "svchost"'], check: function (s) { return H(s, /^tasklist\b.*\|\s*find\s+\/c\s+"svchost/i); } },
            { t: "Προσπάθησε να κλείσεις το lsass.exe (τους κωδικούς των χρηστών)", hint: ["taskkill /im lsass.exe"], check: function (s) { return s.flags.critDenied; } }
          ],
          asks: [
            { q: "Πόσες svchost.exe τρέχουν;", a: function (s) { return [String(procs(s, "svchost.exe").length)]; } },
            { q: "Τι απάντησαν τα Windows στο taskkill;", a: [/access is denied/] }
          ] },
        { id: "e2k", type: "term", os: "windows", tag: "Πρακτική 3", title: "Άλλαξε προτεραιότητα",
          desc: "Όπως στη Διαχείριση εργασιών (Λεπτομέρειες → Ορισμός προτεραιότητας), αλλά με εντολές: άνοιξε το Σημειωματάριο, δες την προτεραιότητά του, ανέβασέ τη στο High και μετά κατέβασέ τη στο Idle.",
          steps: [
            { t: "Άνοιξε το Σημειωματάριο", hint: ["start notepad"], check: function (s) { return procs(s, "notepad.exe").length > 0; } },
            { t: "Δες την προτεραιότητά του", hint: ['wmic process where name="notepad.exe" get name,processid,priority'], check: function (s) { return s.flags.wmicPrio && procs(s, "notepad.exe").length > 0; } },
            { t: "Ανέβασέ τη σε High", hint: ['wmic process where name="notepad.exe" call setpriority "high priority"'], check: function (s) { return markOnce(s, "_hi", procs(s, "notepad.exe").some(function (p) { return p.prio === 13; })); } },
            { t: "Κατέβασέ τη σε Idle (χαμηλή)", hint: ['wmic process where name="notepad.exe" call setpriority idle'], check: function (s) { return s._hi != null && procs(s, "notepad.exe").some(function (p) { return p.prio === 4; }); } }
          ],
          asks: [
            { q: "Ο αριθμός της κανονικής (Normal) προτεραιότητας", num: 8 },
            { q: "Ο αριθμός της προτεραιότητας High", num: 13 },
            { q: "Ο αριθμός της προτεραιότητας Idle", num: 4 }
          ] },
        { id: "e2l", type: "term", os: "linux", tag: "Πρακτική 4", title: "Νάρκωση και αφύπνιση",
          desc: "Μια διεργασία μπορεί να «παγώσει» (νάρκωση) χωρίς να κλείσει, και μετά να συνεχίσει από εκεί που ήταν (αφύπνιση). Στο Linux αυτό γίνεται με τα σήματα STOP και CONT.",
          steps: [
            { t: "Άνοιξε τον επεξεργαστή κειμένου gedit στο παρασκήνιο", hint: ["gedit &"], check: function (s) { return procs(s, "gedit").length > 0; } },
            { t: "Βρες το PID του", hint: ["pgrep gedit"], check: function (s) { return procs(s, "gedit").length > 0 && H(s, /^(pgrep\s+gedit|ps\b)/); } },
            { t: "Νάρκωσέ τον", hint: ["kill -STOP <PID>"], check: function (s) { return markOnce(s, "_stop", procs(s, "gedit").some(function (p) { return p.stat[0] === "T"; })); } },
            { t: "Δες την κατάστασή του στη στήλη STAT", hint: ["ps -o pid,stat,comm"], check: function (s) { return after(s, "_stop", /^ps\b.*(stat|-\w*l|aux)/); } },
            { t: "Ξύπνησέ τον", hint: ["kill -CONT <PID>"], check: function (s) { return s._stop != null && s.flags.continued && procs(s, "gedit").some(function (p) { return p.stat[0] !== "T"; }); } }
          ],
          asks: [
            { q: "Το γράμμα της κατάστασης όταν έχει «παγώσει»", a: ["t"] },
            { q: "Το σήμα που την ξυπνά", a: [/^(sig)?cont$/, "18"] }
          ] },
        { id: "e2m", type: "term", os: "linux", tag: "Πρακτική 5", title: "Οι καταστάσεις στο ps",
          desc: "Η στήλη STAT δείχνει την κατάσταση κάθε διεργασίας: R = τρέχει ή είναι έτοιμη, S = περιμένει κάποιο γεγονός (μπλοκαρισμένη), T = σταματημένη. Βρες ποια τρέχει τώρα.",
          steps: [
            { t: "Δες όλες τις διεργασίες με την κατάστασή τους", hint: ["ps -eo pid,stat,comm"], check: function (s) { return s.ran.psall && s.flags.psStat; } },
            { t: "Κράτα μόνο όσες είναι σε κατάσταση R", hint: ["ps -eo pid,stat,comm | grep R"], check: function (s) { return H(s, /^ps\b.*\|\s*grep\b/); } },
            { t: "Δες τη σύνοψη στο top (γραμμή Tasks)", hint: ["top"], check: function (s) { return s.ran.top; } }
          ],
          asks: [
            { q: "Ποια διεργασία είναι σε κατάσταση R (εκτός από το ίδιο το ps);", a: ["paixnidi", "./paixnidi"] },
            { q: "Πόσες γράφει το top ως running;", a: function (s) { return [String(s.procs.list.filter(function (p) { return p.stat[0] === "R"; }).length)]; } },
            { q: "Σε ποια κατάσταση του διαγράμματος αντιστοιχεί το S;", a: [/μπλοκ/, /αναμον/] }
          ] },
        { id: "e2n", type: "term", os: "linux", tag: "Πρακτική 6", title: "Οι διεργασίες σε αρχείο",
          desc: "Ένας διαχειριστής κρατά «φωτογραφία» των διεργασιών σε αρχείο για να τη μελετήσει μετά. Το > στέλνει την έξοδο μιας εντολής σε αρχείο.",
          steps: [
            { t: "Γράψε όλες τις διεργασίες στο diergasies.txt", hint: ["ps aux > diergasies.txt"], check: function (s) { return fileHas(s, ["diergasies.txt"], "firefox"); } },
            { t: "Μέτρησε πόσες γραμμές έχει", hint: ["wc -l diergasies.txt"], check: function (s) { return H(s, /^wc\b.*diergasies/); } },
            { t: "Ψάξε μέσα του τις firefox", hint: ["grep firefox diergasies.txt"], check: function (s) { return H(s, /^grep\b.*firefox.*diergasies/) || H(s, /^cat\s+diergasies\S*\s*\|\s*grep\s+firefox/); } }
          ],
          asks: [
            { q: "Πόσες γραμμές έχει το diergasies.txt;", a: function (s) { var n = fileLines(s, ["diergasies.txt"]).length; return n ? [String(n)] : []; } },
            { q: "Γιατί είναι μία παραπάνω από τις διεργασίες;", a: [/επικεφαλ/, /τιτλ/, /header/, /πρωτη γραμμη/] }
          ] },
        { id: "e2o", type: "term", os: "windows", tag: "Για το σπίτι", title: "Η λίστα διεργασιών σε αρχείο (Windows)",
          desc: "Το ίδιο στα Windows: σώσε τη λίστα των διεργασιών σε αρχείο και ψάξε μέσα του.",
          steps: [
            { t: "Γράψε τη λίστα στο diergasies.txt", hint: ["tasklist > diergasies.txt"], check: function (s) { return fileHas(s, ["diergasies.txt"], "chrome.exe"); } },
            { t: "Μέτρησε τις γραμμές με chrome μέσα στο αρχείο", hint: ['find /c "chrome" diergasies.txt'], check: function (s) { return H(s, /^find\b.*\/c.*diergasies/i) || H(s, /^type\s+diergasies\S*\s*\|\s*find\s+\/c/i); } },
            { t: "Δες τις διεργασίες ταξινομημένες αλφαβητικά", hint: ["sort diergasies.txt"], check: function (s) { return H(s, /^sort\b.*diergasies/i) || H(s, /^type\s+diergasies\S*\s*\|\s*sort/i); } }
          ],
          asks: [
            { q: "Πόσες γραμμές με chrome έχει το αρχείο;", a: function (s) { return [String(fileLines(s, ["diergasies.txt"]).filter(function (l) { return l.indexOf("chrome") >= 0; }).length)]; } }
          ] }
      ]
    },
    {
      id: "e3", num: 3, title: "Χρονοδρομολόγηση Ι: FCFS και SJF", short: "FCFS · SJF", date: "2026-10-20",
      ex: [
        { id: "e3a", type: "quiz", tag: "Εύκολο", title: "Οι λέξεις που θα χρειαστούμε",
          desc: "Αντιστοίχισε κάθε ορισμό με τον όρο του.",
          hint: "Άφιξη = πότε ήρθε. Εκτέλεση = πόσο χρειάζεται. Αναμονή = πόσο περίμενε χωρίς να τρέχει.",
          opts: ["Χρονοδρομολογητής", "Χρόνος άφιξης", "Χρόνος εκτέλεσης", "Χρόνος αναμονής", "Διάγραμμα Gantt"],
          items: [
            { q: "Το κομμάτι του ΛΣ που αποφασίζει ποια διεργασία παίρνει τον επεξεργαστή", a: "Χρονοδρομολογητής" },
            { q: "Πότε έφτασε η διεργασία στην ουρά", a: "Χρόνος άφιξης" },
            { q: "Πόση ώρα χρειάζεται τον επεξεργαστή για να τελειώσει", a: "Χρόνος εκτέλεσης" },
            { q: "Πόση ώρα περίμενε στην ουρά χωρίς να τρέχει", a: "Χρόνος αναμονής" },
            { q: "Μια λωρίδα χρόνου που δείχνει ποια διεργασία έτρεξε πότε", a: "Διάγραμμα Gantt" },
            { q: "«Μη προεκχωρητικός» αλγόριθμος σημαίνει ότι…", opts: ["όποια διεργασία ξεκινήσει, τελειώνει", "το ΛΣ μπορεί να τη διακόψει στη μέση"], a: "όποια διεργασία ξεκινήσει, τελειώνει" }
          ] },
        { id: "e3b", type: "gantt", alg: "fcfs", tag: "Εύκολο", title: "FCFS με 3 διεργασίες",
          desc: "Όλες φτάνουν στο 0 και τρέχουν με τη σειρά P1 → P2 → P3. Χρωμάτισε το Gantt, συμπλήρωσε πότε αρχίζει και πότε τελειώνει κάθε διεργασία, την αναμονή της και τον μέσο χρόνο αναμονής.",
          hint: "Η P1 πιάνει τα πρώτα 5 κουτάκια και μετά έρχεται η P2. Αναμονή = αρχίζει − άφιξη. Μέσος όρος = άθροισμα αναμονών / 3.",
          procs: [["P1", 0, 5], ["P2", 0, 3], ["P3", 0, 2]] },
        { id: "e3c", type: "gantt", alg: "sjf", tag: "Εύκολο", title: "Τα ίδια δεδομένα με SJF",
          desc: "Τα ίδια δεδομένα, αλλά τώρα τρέχει πρώτη η πιο σύντομη. Βάλε τις διεργασίες σε σειρά από τη μικρότερη εκτέλεση στη μεγαλύτερη.",
          hint: "Ταξινόμησε κατά χρόνο εκτέλεσης, η μικρότερη πρώτη. Μετά σύγκρινε τον μέσο όρο με αυτόν της άσκησης 2.",
          procs: [["P1", 0, 5], ["P2", 0, 3], ["P3", 0, 2]] },
        { id: "e3d", type: "gantt", alg: "fcfs", tag: "Εύκολο", title: "Το φαινόμενο συνοδείας",
          desc: "Μια μεγάλη διεργασία μπαίνει πρώτη στην ουρά. Κάνε το FCFS και δες πόσο περιμένουν οι μικρές πίσω της, σαν αυτοκίνητα πίσω από φορτηγό σε στενό δρόμο. Συμβουλή: σύρε το ποντίκι για να χρωματίσεις πολλά κουτάκια μαζί.",
          hint: "Η P1 πιάνει 24 κουτάκια. Με SJF ο μέσος όρος εδώ θα ήταν μόλις 3. Πόσος βγαίνει με FCFS;",
          procs: [["P1", 0, 24], ["P2", 0, 3], ["P3", 0, 3]] },
        { id: "e3e", type: "gantt", alg: "fcfs", tag: "Μέτριο", title: "FCFS με διαφορετικές αφίξεις",
          desc: "Τώρα οι διεργασίες δεν φτάνουν όλες μαζί. Με FCFS τρέχουν με τη σειρά άφιξης. Προσοχή: αναμονή = πότε άρχισε μείον πότε ήρθε.",
          hint: "Η P2 ήρθε στο 1, αλλά ξεκινά όταν τελειώσει η P1. Η αναμονή της είναι «αρχίζει − 1».",
          procs: [["P1", 0, 4], ["P2", 1, 3], ["P3", 2, 1], ["P4", 3, 2]] },
        { id: "e3f", type: "gantt", alg: "sjf", tag: "Ο στόχος", title: "SJF με διαφορετικές αφίξεις",
          desc: "Τα ίδια δεδομένα με SJF. Κάθε φορά που ελευθερώνεται ο επεξεργαστής, διαλέγεις τη μικρότερη από όσες έχουν ήδη φτάσει.",
          hint: "Στο 0 έχει φτάσει μόνο η P1, άρα ξεκινά αυτή και δεν διακόπτεται. Στο 4 περιμένουν οι P2 (3), P3 (1) και P4 (2): ποια είναι η μικρότερη;",
          procs: [["P1", 0, 4], ["P2", 1, 3], ["P3", 2, 1], ["P4", 3, 2]] },
        { id: "e3g", type: "quiz", tag: "Μέτριο", title: "Έλεγξε τον εαυτό σου",
          desc: "Γρήγορες ερωτήσεις για ό,τι έκανες σήμερα.",
          hint: "Ξαναδές τις ασκήσεις 2, 3 και 6 (λύσεις στις διαφάνειες 9, 12 και 19): τι άλλαξε στους μέσους όρους και ποιος περίμενε περισσότερο;",
          opts: ["FCFS", "SJF"],
          items: [
            { q: "Ποιος αλγόριθμος δίνει μικρότερο μέσο χρόνο αναμονής;", a: "SJF" },
            { q: "Σε ποιον αλγόριθμο εμφανίζεται το φαινόμενο συνοδείας;", a: "FCFS" },
            { q: "Σε ποιον αλγόριθμο μια μεγάλη διεργασία κινδυνεύει να περιμένει για πάντα (λιμοκτονία);", a: "SJF" },
            { q: "Στην άσκηση 6 («SJF με διαφορετικές αφίξεις»), ποια διεργασία περίμενε περισσότερο;", opts: ["P1", "P2", "P3", "P4"], a: "P2" },
            { q: "Τι δείχνει ένα διάγραμμα Gantt;", opts: ["ποια διεργασία έτρεξε πότε", "πόση μνήμη έχει κάθε διεργασία", "πόσα προγράμματα υπάρχουν στον δίσκο"], a: "ποια διεργασία έτρεξε πότε" },
            { q: "Πώς βρίσκω την αναμονή όταν δεν υπάρχει διακοπή;", opts: ["αρχίζει − άφιξη", "τελειώνει − αρχίζει", "εκτέλεση − άφιξη"], a: "αρχίζει − άφιξη" }
          ] },
        { id: "e3h", type: "gantt", alg: "sjf", tag: "Δύσκολο", title: "Ο επεξεργαστής κάθεται",
          desc: "SJF, αλλά υπάρχει στιγμή που δεν έχει φτάσει καμία διεργασία. Τότε ο επεξεργαστής μένει άδειος: άφησε εκείνα τα κουτάκια λευκά.",
          hint: "Στο 3 τελειώνει η P1 και η επόμενη φτάνει στο 5. Στο 5 έχει φτάσει μόνο η P2: ξεκινά, ακόμα κι αν είναι μεγάλη, και δεν διακόπτεται.",
          procs: [["P1", 0, 3], ["P2", 5, 4], ["P3", 6, 1], ["P4", 6, 2]] },
        { id: "e3i", type: "gantt", alg: "sjf", tag: "Για το σπίτι", title: "SJF με 4 διεργασίες",
          desc: "Δεδομένα που θα ξαναδούμε στο Εργαστήριο 4. Λύσε τα με SJF (χωρίς διακοπή).",
          hint: "Η P1 ξεκινά στο 0 και, αφού το SJF δεν διακόπτει, κρατά ως το 7. Στο 7 περιμένουν οι P2 (4), P3 (1) και P4 (4). Σε ισοπαλία κερδίζει όποια ήρθε πρώτη.",
          procs: [["P1", 0, 7], ["P2", 2, 4], ["P3", 4, 1], ["P4", 5, 4]] },
        { id: "e3j", type: "term", os: "linux", tag: "Εύκολο", title: "Ποιος περιμένει τον επεξεργαστή;",
          desc: "Το «load average» είναι ο μέσος αριθμός διεργασιών που τρέχουν ή περιμένουν στην ουρά των Έτοιμων (στο τελευταίο 1, 5 και 15 λεπτό). Σύγκρινέ το με τους επεξεργαστές: αν είναι μικρότερο, δεν περιμένει κανείς.",
          steps: [
            { t: "Δες πόσους λογικούς επεξεργαστές έχεις", hint: ["nproc"], check: function (s) { return s.ran.nproc || s.ran.lscpu; } },
            { t: "Δες το load average", hint: ["uptime"], check: function (s) { return s.ran.uptime; } },
            { t: "Δες ποια διεργασία παίρνει τον περισσότερο χρόνο επεξεργαστή", hint: ["top"], check: function (s) { return s.ran.top; } }
          ],
          asks: [
            { q: "Πόσες διεργασίες μπορούν να εκτελούνται την ίδια στιγμή;", num: 12 },
            { q: "Load average του τελευταίου λεπτού (από το uptime)", num: 1.12 },
            { q: "Περιμένει κάποια διεργασία στην ουρά; (ναι / όχι)", a: ["οχι", "no"] },
            { q: "Ποια διεργασία «τρώει» τον επεξεργαστή;", a: ["paixnidi", "./paixnidi"] }
          ] },
        { id: "e3k", type: "term", os: "windows", tag: "Εύκολο", title: "Η σειρά άφιξης",
          desc: "Κάθε νέα διεργασία παίρνει μεγαλύτερο PID από τις προηγούμενες, άρα το PID δείχνει και τη σειρά άφιξης. Άνοιξε τρία προγράμματα το ένα μετά το άλλο και φτιάξε την «ουρά» τους, όπως στο FCFS.",
          steps: [
            { t: "Άνοιξε πρώτα το Σημειωματάριο", hint: ["start notepad"], check: function (s) { return procs(s, "notepad.exe").length > 0; } },
            { t: "Μετά την Αριθμομηχανή", hint: ["start calc"], check: function (s) { return procs(s, "calculatorapp.exe").length > 0; } },
            { t: "Και τελευταίο το Paint", hint: ["start mspaint"], check: function (s) { return procs(s, "mspaint.exe").length > 0; } },
            { t: "Δες τα PID τους στη λίστα διεργασιών", hint: ["tasklist"], check: function (s) { return ["notepad.exe", "calculatorapp.exe", "mspaint.exe"].every(function (n) { return procs(s, n).length; }) && H(s, /^tasklist\b/i) && s.hist.length > 3; } }
          ],
          asks: [
            { q: "Ποιο από τα τρία ήρθε πρώτο (το μικρότερο PID);", a: function (s) { return exeNames(firstLast(s, 1)); } },
            { q: "Με FCFS, ποιο θα έτρεχε τελευταίο;", a: function (s) { return exeNames(firstLast(s, -1)); } }
          ] },
        { id: "e3l", type: "term", os: "linux", tag: "Μέτριο", title: "FCFS και SJF με το sort",
          desc: "Γράψε τα δεδομένα της άσκησης 2 σε αρχείο, μία διεργασία ανά γραμμή: όνομα, άφιξη, εκτέλεση. Η σειρά του αρχείου είναι η σειρά του FCFS. Αν ταξινομήσεις αριθμητικά (-n) με βάση την 3η στήλη (-k3), παίρνεις τη σειρά του SJF!",
          steps: [
            { t: "Γράψε τις τρεις διεργασίες στο procs.txt", hint: ["echo P1 0 5 > procs.txt", "echo P2 0 3 >> procs.txt", "echo P3 0 2 >> procs.txt"], check: function (s) { return dataFile(s, ["procs.txt"], ["P1 0 5", "P2 0 3", "P3 0 2"]); } },
            { t: "Δες το αρχείο: αυτή είναι η σειρά του FCFS", hint: ["cat procs.txt"], check: function (s) { return dataFile(s, ["procs.txt"], ["P1 0 5"]) && H(s, /^cat\s+procs/); } },
            { t: "Ταξινόμησε κατά εκτέλεση: η σειρά του SJF", hint: ["sort -k3 -n procs.txt"], check: function (s) { return s.flags.sortK && s.flags.sortN && H(s, /sort\b.*-k\s*3/); } }
          ],
          asks: [
            { q: "Με SJF, ποια διεργασία τρέχει πρώτη;", a: ["p3"] },
            { q: "Μέσος χρόνος αναμονής με FCFS", num: 13 / 3 },
            { q: "Μέσος χρόνος αναμονής με SJF", num: 7 / 3 }
          ] },
        { id: "e3m", type: "term", os: "linux", tag: "Μέτριο", title: "Το φορτηγό στο αρχείο",
          desc: "Το φαινόμενο συνοδείας με αρχείο: P1 = 24, P2 = 3, P3 = 3, όλες στο 0. Φτιάξε το convoy.txt, δες τη σειρά FCFS και μετά τη σειρά SJF με το sort.",
          steps: [
            { t: "Γράψε τις διεργασίες στο convoy.txt", hint: ["echo P1 0 24 > convoy.txt", "echo P2 0 3 >> convoy.txt", "echo P3 0 3 >> convoy.txt"], check: function (s) { return dataFile(s, ["convoy.txt"], ["P1 0 24", "P2 0 3", "P3 0 3"]); } },
            { t: "Δες τη σειρά του FCFS", hint: ["cat convoy.txt"], check: function (s) { return H(s, /^cat\s+convoy/); } },
            { t: "Δες τη σειρά του SJF", hint: ["sort -k3 -n convoy.txt"], check: function (s) { return s.flags.sortN && H(s, /sort\b.*-k\s*3.*convoy|convoy.*\|\s*sort\b.*-k\s*3/); } },
            { t: "Μέτρησε πόσες διεργασίες έχει το αρχείο", hint: ["wc -l convoy.txt"], check: function (s) { return H(s, /^wc\b.*convoy/); } }
          ],
          asks: [
            { q: "Μέσος χρόνος αναμονής με FCFS", num: 17 },
            { q: "Μέσος χρόνος αναμονής με SJF", num: 3 },
            { q: "Πόσες φορές μικρότερη είναι η αναμονή με SJF;", a: ["5.67", "5,67", "5.7", "5,7", "17/3"] }
          ] },
        { id: "e3n", type: "term", os: "windows", tag: "Μέτριο", title: "Ο πίνακας FCFS στα Windows",
          desc: "Το ίδιο στη Γραμμή εντολών: γράψε τα δεδομένα στο fcfs.txt με echo, δες τα με type και ταξινόμησέ τα με sort. Το /+6 σημαίνει «ταξινόμησε ξεκινώντας από τον 6ο χαρακτήρα», εκεί που είναι ο χρόνος εκτέλεσης.",
          steps: [
            { t: "Γράψε τις τρεις διεργασίες στο fcfs.txt", hint: ["echo P1 0 5 > fcfs.txt", "echo P2 0 3 >> fcfs.txt", "echo P3 0 2 >> fcfs.txt"], check: function (s) { return dataFile(s, ["fcfs.txt"], ["P1 0 5", "P2 0 3", "P3 0 2"]); } },
            { t: "Δες το αρχείο", hint: ["type fcfs.txt"], check: function (s) { return H(s, /^type\s+fcfs/i); } },
            { t: "Βρες μόνο τη γραμμή της P2", hint: ['find "P2" fcfs.txt'], check: function (s) { return H(s, /find\s+"P2"/i); } },
            { t: "Ταξινόμησε κατά χρόνο εκτέλεσης (σειρά SJF)", hint: ["sort /+6 fcfs.txt"], check: function (s) { return H(s, /sort\b.*\/\+6/i); } }
          ],
          asks: [
            { q: "Η σειρά του SJF (π.χ. P1 P2 P3)", a: [/^p3\W*p2\W*p1$/] },
            { q: "Η αναμονή της P1 με SJF", num: 5 }
          ] },
        { id: "e3o", type: "term", os: "linux", tag: "Δύσκολο", title: "Βρες τους «φορτηγατζήδες»",
          desc: "Σε αληθινό σύστημα, ποιες διεργασίες κρατούν τον επεξεργαστή; Πάρε τις διεργασίες με τη χρήση CPU, ταξινόμησέ τες από τη μεγαλύτερη (sort -k2 -nr) και κράτα τις 3 πρώτες (head -3), όλα σε μία γραμμή με |.",
          steps: [
            { t: "Δες κάθε διεργασία με το %CPU της", hint: ["ps -eo pid,%cpu,comm"], check: function (s) { return H(s, /^ps\b.*-\w*o\s+\S*(%cpu|pcpu)/); } },
            { t: "Ταξινόμησε από τη μεγαλύτερη χρήση", hint: ["ps -eo pid,%cpu,comm | sort -k2 -nr"], check: function (s) { return H(s, /^ps\b.*\|\s*sort\b.*-k\s*2/) && s.flags.sortN; } },
            { t: "Κράτα μόνο τις 3 πρώτες", hint: ["ps -eo pid,%cpu,comm | sort -k2 -nr | head -3"], check: function (s) { return H(s, /^ps\b.*\|\s*sort\b.*\|\s*head\b/); } }
          ],
          asks: [
            { q: "Ποια διεργασία είναι πρώτη;", a: ["paixnidi", "./paixnidi"] },
            { q: "Με πόσο %CPU;", num: 99.7 },
            { q: "Ποια είναι δεύτερη;", a: function (s) { var l = s.procs.list.slice().sort(function (a, b) { return b.cpu - a.cpu; }); return l[1] ? [l[1].name] : []; } }
          ] }
      ]
    },
    {
      id: "e4", num: 4, title: "Χρονοδρομολόγηση ΙΙ: Round Robin, SRTF, Priority", short: "RR · SRTF · Priority", date: "2026-11-03",
      ex: [
        { id: "e4a", type: "quiz", tag: "Εύκολο", title: "Με ή χωρίς διακοπή;",
          desc: "Για κάθε αλγόριθμο διάλεξε αν μπορεί να διακόψει μια διεργασία στη μέση (προεκχωρητικός) ή όχι.",
          hint: "Χωρίς διακοπή: όποια ξεκινήσει, τελειώνει. Με διακοπή: ο Round Robin σταματά στη λήξη του κβάντου, το SRTF όταν έρθει πιο σύντομη, το Priority όταν έρθει πιο σημαντική.",
          opts: ["Χωρίς διακοπή", "Με διακοπή"],
          items: [
            { q: "FCFS", a: "Χωρίς διακοπή" }, { q: "SJF", a: "Χωρίς διακοπή" }, { q: "Round Robin", a: "Με διακοπή" },
            { q: "SRTF", a: "Με διακοπή" }, { q: "Priority (απλή μορφή)", a: "Χωρίς διακοπή" }, { q: "Priority με διακοπή", a: "Με διακοπή" },
            { q: "Ο αλγόριθμος που μπορεί να σταματήσει μια διεργασία στη μέση λέγεται…", opts: ["προεκχωρητικός", "μη προεκχωρητικός"], a: "προεκχωρητικός" }
          ] },
        { id: "e4b", type: "gantt", alg: "rr", q: 2, tag: "Εύκολο", title: "Η καυτή πατάτα",
          desc: "Το παιχνίδι της τάξης: το μπαλάκι είναι ο επεξεργαστής, οι κάρτες έχουν 5, 3 και 1 δευτερόλεπτα και κάθε παίκτης κρατά το μπαλάκι 2 δευτερόλεπτα (κβάντο). Ζωγράφισε τι έγινε.",
          hint: "Σειρά P1 → P2 → P3 και ξανά από την αρχή, μόνο όσες δεν τελείωσαν. Με διακοπή η αναμονή είναι τέλος − άφιξη − εκτέλεση.",
          procs: [["P1", 0, 5], ["P2", 0, 3], ["P3", 0, 1]] },
        { id: "e4c", type: "gantt", alg: "rr", q: 2, tag: "Εύκολο", title: "Round Robin με κβάντο 2",
          desc: "Όλες φτάνουν στο 0, με σειρά P1, P2, P3. Κβάντο = 2: κάθε διεργασία τρέχει το πολύ 2 κουτάκια και, αν δεν τελειώσει, πηγαίνει στο τέλος της ουράς.",
          hint: "P1 στο 0–2, P2 στο 2–4 (και τελειώνει), P3 στο 4–6… και συνεχίζεις κυκλικά με όσες έμειναν.",
          procs: [["P1", 0, 4], ["P2", 0, 2], ["P3", 0, 3]] },
        { id: "e4d", type: "gantt", alg: "srtf", tag: "Εύκολο", title: "SRTF: το πρώτο παράδειγμα",
          desc: "Η P1 ξεκινά μόνη της. Στο 2 φτάνει η P2, που χρειάζεται μόνο 2. Στην P1 λείπουν ακόμα 4. Ποια συνεχίζει;",
          hint: "Το SRTF τρέχει όποια έχει τον μικρότερο υπόλοιπο χρόνο: 2 < 4, άρα η P1 σταματά και συνεχίζει μετά.",
          procs: [["P1", 0, 6], ["P2", 2, 2]] },
        { id: "e4e", type: "gantt", alg: "srtf", tag: "Μέτριο", title: "SRTF με 4 διεργασίες",
          desc: "Κάθε φορά που φτάνει νέα διεργασία, σύγκρινε τον υπόλοιπο χρόνο όλων. Τρέχει η μικρότερη. Αναμονή = τέλος − άφιξη − εκτέλεση.",
          hint: "Κράτα σε χαρτί τον υπόλοιπο χρόνο κάθε διεργασίας και ενημέρωσέ τον σε κάθε άφιξη (στο 2, στο 4, στο 5). Σε ισοπαλία συνεχίζει αυτή που ήδη τρέχει.",
          procs: [["P1", 0, 7], ["P2", 2, 4], ["P3", 4, 1], ["P4", 5, 4]] },
        { id: "e4f", type: "gantt", alg: "prio", tag: "Μέτριο", title: "Priority χωρίς διακοπή",
          desc: "Όλες φτάνουν στο 0. Τρέχουν με σειρά προτεραιότητας (1 = πιο σημαντική). Καμία δεν διακόπτεται.",
          hint: "Ταξινόμησε κατά προτεραιότητα: πρώτα η 1, μετά η 2, κ.ο.κ. Αναμονή = αρχίζει − άφιξη.",
          procs: [["P1", 0, 4, 3], ["P2", 0, 3, 1], ["P3", 0, 2, 4], ["P4", 0, 1, 2]] },
        { id: "e4g", type: "gantt", alg: "prio-p", tag: "Ο στόχος", title: "Priority με διακοπή",
          desc: "Αν φτάσει πιο σημαντική διεργασία, η τρέχουσα σταματά και περιμένει να ξανάρθει η σειρά της. Αναμονή = τέλος − άφιξη − εκτέλεση.",
          hint: "Στο 1 φτάνει η P2 με προτεραιότητα 1, πιο σημαντική από την P1 (3): η P1 σταματά. Στο 2 φτάνει η P3 (2): είναι πιο σημαντική από την P2;",
          procs: [["P1", 0, 5, 3], ["P2", 1, 2, 1], ["P3", 2, 3, 2]] },
        { id: "e4h", type: "quiz", tag: "Δύσκολο", title: "Ποιος κερδίζει;",
          desc: "Τα δεδομένα της άσκησης 5 (P1: άφιξη 0, εκτέλεση 7 · P2: 2, 4 · P3: 4, 1 · P4: 5, 4) με τέσσερις αλγορίθμους. Λύσε τους στο χαρτί ή στο Excel και γράψε τον μέσο χρόνο αναμονής του καθενός.",
          hint: "Το SRTF το έλυσες στην άσκηση 5 (λύση στη διαφάνεια 17) και το SJF στην άσκηση 9 του Εργαστηρίου 3. Στο Round Robin όποια φτάνει μπαίνει στο τέλος της ουράς, πριν από αυτήν που μόλις διακόπηκε.",
          items: [
            { q: "FCFS", num: 4.75 }, { q: "SJF", num: 4 }, { q: "SRTF", num: 3 }, { q: "Round Robin (κβάντο 2)", num: 5 },
            { q: "Ποιος έχει τον μικρότερο μέσο χρόνο αναμονής;", opts: ["FCFS", "SJF", "SRTF", "Round Robin"], a: "SRTF" }
          ] },
        { id: "e4i", type: "quiz", tag: "Μέτριο", title: "Κουίζ επανάληψης",
          desc: "Οι ερωτήσεις του τέλους του εργαστηρίου, για επανάληψη πριν το τεστ.",
          hint: "Αν κολλήσεις, ξαναδές τη σύνοψη στο τέλος των σημειώσεων των Εργαστηρίων 3 και 4.",
          opts: ["FCFS", "SJF", "Round Robin", "SRTF"],
          items: [
            { q: "Ποιος αλγόριθμος εξυπηρετεί με σειρά άφιξης;", a: "FCFS" },
            { q: "Ποιος δίνει τον μικρότερο μέσο χρόνο αναμονής χωρίς διακοπή;", a: "SJF" },
            { q: "Τι είναι το κβάντο χρόνου;", opts: ["ο χρόνος που παίρνει κάθε φορά μια διεργασία στον Round Robin", "ο συνολικός χρόνος εκτέλεσης μιας διεργασίας", "ο χρόνος που περιμένει μια διεργασία στην ουρά"], a: "ο χρόνος που παίρνει κάθε φορά μια διεργασία στον Round Robin" },
            { q: "Ποιοι αλγόριθμοι διακόπτουν;", opts: ["FCFS και SJF", "Round Robin, SRTF και Priority με διακοπή", "μόνο ο Round Robin"], a: "Round Robin, SRTF και Priority με διακοπή" },
            { q: "Τι είναι η λιμοκτονία;", opts: ["μια διεργασία δεν παίρνει ποτέ τον επεξεργαστή", "ο επεξεργαστής μένει άδειος", "μια διεργασία γεμίζει όλη τη μνήμη"], a: "μια διεργασία δεν παίρνει ποτέ τον επεξεργαστή" },
            { q: "Ποια λύση υπάρχει για τη λιμοκτονία;", opts: ["η γήρανση (aging)", "μεγαλύτερο κβάντο", "περισσότερη RAM"], a: "η γήρανση (aging)" },
            { q: "Τι γίνεται με πολύ μεγάλο κβάντο στον Round Robin;", opts: ["γίνεται σαν FCFS", "γίνεται σαν SJF", "χάνεται χρόνος σε εναλλαγές"], a: "γίνεται σαν FCFS" }
          ] },
        { id: "e4j", type: "gantt", alg: "rr", q: 4, tag: "Για το σπίτι", title: "Πολύ μεγάλο κβάντο",
          desc: "Τα δεδομένα της άσκησης 3, αλλά με κβάντο 4. Λύσε το και σύγκρινε με το FCFS: τι παρατηρείς;",
          hint: "Με κβάντο 4 καμία διεργασία δεν χρειάζεται δεύτερη σειρά. Πολύ μεγάλο κβάντο = FCFS.",
          procs: [["P1", 0, 4], ["P2", 0, 2], ["P3", 0, 3]] },
        { id: "e4k", type: "term", os: "linux", tag: "Εύκολο", title: "nice: η ευγενική διεργασία",
          desc: "Στο Linux η προτεραιότητα λέγεται nice: από −20 (πιο σημαντική) έως 19 (πιο «ευγενική», αφήνει τις άλλες να περάσουν). Κανονικά είναι 0. Ξεκίνα ένα πρόγραμμα με nice 10 και δες το.",
          steps: [
            { t: "Ξεκίνα το gedit με nice 10", hint: ["nice -n 10 gedit &"], check: function (s) { return procs(s, "gedit").some(function (p) { return p.ni > 0; }); } },
            { t: "Δες τη στήλη NI των διεργασιών σου", hint: ["ps -o pid,ni,comm", "ps -l"], check: function (s) { return s.flags.psNi && procs(s, "gedit").some(function (p) { return p.ni > 0; }); } },
            { t: "Προσπάθησε να ξεκινήσεις κάτι με ΑΡΝΗΤΙΚΟ nice", hint: ["nice -n -5 firefox &"], check: function (s) { return s.flags.niceDenied; } }
          ],
          asks: [
            { q: "Το NI του gedit", a: function (s) { return procs(s, "gedit").filter(function (p) { return p.ni > 0; }).map(function (p) { return String(p.ni); }); } },
            { q: "Το PRI του gedit στο ps -l (= 80 + NI)", a: function (s) { return procs(s, "gedit").filter(function (p) { return p.ni > 0; }).map(function (p) { return String(80 + p.ni); }); } },
            { q: "Ποιος μπορεί να δώσει αρνητικό nice;", a: ["root", /διαχειρ/] }
          ] },
        { id: "e4l", type: "term", os: "linux", tag: "Μέτριο", title: "renice: χαμήλωσε το «φορτηγό»",
          desc: "Το paixnidi κρατά τον επεξεργαστή στο 99%. Δεν θέλουμε να το κλείσουμε, απλώς να αφήνει και τις άλλες να τρέχουν: ανέβασε το nice του στο 15 και δες στο top τις στήλες PR και NI. Μετά δοκίμασε να το ξαναγυρίσεις στο 0.",
          steps: [
            { t: "Βρες το PID του paixnidi", hint: ["pgrep paixnidi", "top"], check: function (s) { return H(s, /^(pgrep\s+\S*paixnidi|top|htop|ps\b)/); } },
            { t: "Άλλαξε το nice του σε 15", hint: ["renice -n 15 -p <PID>"], check: function (s) { return markOnce(s, "_rn", procs(s, "paixnidi").some(function (p) { return p.ni > 0; })); } },
            { t: "Δες τις στήλες PR και NI στο top", hint: ["top"], check: function (s) { return after(s, "_rn", /^(h?top|ps\b.*(ni|-\w*l))/); } },
            { t: "Προσπάθησε να το ξαναγυρίσεις στο 0", hint: ["renice -n 0 -p <PID>"], check: function (s) { return s.flags.reniceDenied; } }
          ],
          asks: [
            { q: "Το PR του paixnidi στο top μετά το renice (= 20 + NI)", a: function (s) { return procs(s, "paixnidi").filter(function (p) { return p.ni > 0; }).map(function (p) { return String(20 + p.ni); }); } },
            { q: "Ποια άλλη διεργασία του χρήστη σου έχει ήδη NI 19;", a: ["tracker-miner", /tracker/] },
            { q: "Γιατί δεν σε άφησε να το ξαναγυρίσεις στο 0;", a: [/root/, /sudo/, /διαχειρ/, /δικαιωμ/] }
          ] },
        { id: "e4m", type: "term", os: "windows", tag: "Εύκολο", title: "start με προτεραιότητα",
          desc: "Στα Windows μπορείς να ξεκινήσεις ένα πρόγραμμα κατευθείαν με χαμηλή ή υψηλή προτεραιότητα: start /low ή start /high. Η προτεραιότητα είναι αριθμός: όσο μεγαλύτερος, τόσο πιο σημαντική (ανάποδα από το Linux!).",
          steps: [
            { t: "Άνοιξε το Σημειωματάριο με χαμηλή προτεραιότητα", hint: ["start /low notepad"], check: function (s) { return procs(s, "notepad.exe").some(function (p) { return p.prio === 4; }); } },
            { t: "Άνοιξε την Αριθμομηχανή με υψηλή προτεραιότητα", hint: ["start /high calc"], check: function (s) { return procs(s, "calculatorapp.exe").some(function (p) { return p.prio === 13; }); } },
            { t: "Δες την προτεραιότητα του Σημειωματαρίου", hint: ['wmic process where name="notepad.exe" get name,priority'], check: function (s) { return s.flags.wmicPrio && H(s, /^wmic\b.*notepad.*priority/i); } },
            { t: "Δες την προτεραιότητα της Αριθμομηχανής", hint: ['wmic process where name="CalculatorApp.exe" get name,priority'], check: function (s) { return H(s, /^wmic\b.*calculatorapp.*priority/i); } }
          ],
          asks: [
            { q: "Η προτεραιότητα του Σημειωματαρίου (/low)", num: 4 },
            { q: "Η προτεραιότητα της Αριθμομηχανής (/high)", num: 13 },
            { q: "Στα Windows, μεγαλύτερος αριθμός σημαίνει…", a: [/^(πιο σημαντικ|μεγαλυτερ|υψηλοτερ|περισσοτερ)/] }
          ] },
        { id: "e4n", type: "term", os: "windows", tag: "Μέτριο", title: "Οι προτεραιότητες του συστήματος",
          desc: "Δεν έχουν όλες οι διεργασίες κανονική προτεραιότητα (8). Κάποιες του ίδιου του ΛΣ έχουν υψηλή, για να μην «κολλάει» ποτέ ο υπολογιστής. Βρες τις και δοκίμασε να αλλάξεις μία.",
          steps: [
            { t: "Δες τις προτεραιότητες όλων των διεργασιών", hint: ["wmic process get name,processid,priority"], check: function (s) { return H(s, /^wmic\s+process\s+get\b.*priority/i); } },
            { t: "Δες μόνο τις csrss.exe", hint: ['wmic process where name="csrss.exe" get name,priority'], check: function (s) { return H(s, /^wmic\b.*csrss.*priority/i); } },
            { t: "Προσπάθησε να ανεβάσεις την προτεραιότητα του lsass.exe", hint: ['wmic process where name="lsass.exe" call setpriority "high priority"'], check: function (s) { return s.flags.critDenied && H(s, /setpriority/i); } }
          ],
          asks: [
            { q: "Η προτεραιότητα του csrss.exe", num: 13 },
            { q: "Η προτεραιότητα του explorer.exe", num: 8 },
            { q: "Τι ReturnValue έδωσε η αλλαγή στο lsass.exe;", num: 2 }
          ] },
        { id: "e4o", type: "term", os: "linux", tag: "Μέτριο", title: "Πάγωσε μια ολόκληρη ουρά",
          desc: "Ο scheduler δίνει τον επεξεργαστή μόνο σε όσες διεργασίες είναι έτοιμες. Αν «παγώσεις» όλες τις firefox, βγαίνουν από τον ανταγωνισμό. Δες το στη γραμμή Tasks του top και μετά ξύπνησέ τες.",
          steps: [
            { t: "Πάγωσε όλες τις firefox", hint: ["killall -STOP firefox"], check: function (s) {
                var f = procs(s, "firefox"), t = s.procs.list.filter(function (p) { return p.stat[0] === "T"; }).length;
                if (f.length && f.every(function (p) { return p.stat[0] === "T"; })) { s._maxT = Math.max(s._maxT || 0, t); return true; }
                return false;
              } },
            { t: "Δες τη γραμμή Tasks στο top όσο είναι παγωμένες", hint: ["top"], check: function (s) { return s.flags.topStopped; } },
            { t: "Ξύπνησέ τες", hint: ["killall -CONT firefox"], check: function (s) { return s._maxT && procs(s, "firefox").every(function (p) { return p.stat[0] !== "T"; }); } }
          ],
          asks: [
            { q: "Πόσες «stopped» έγραψε το top;", a: function (s) { return s._topT ? [String(s._topT)] : []; } },
            { q: "Ποιο σήμα τις πάγωσε;", a: [/^(sig)?stop$/, "19"] }
          ] },
        { id: "e4p", type: "term", os: "linux", tag: "Δύσκολο", title: "Ταξινόμησε κατά προτεραιότητα",
          desc: "Βρες τη διεργασία με τη μεγαλύτερη και τη μικρότερη προτεραιότητα σε όλο το σύστημα: πάρε τη στήλη NI με ps, ταξινόμησε αριθμητικά με sort -k2 -n και κράτα τις πρώτες με head.",
          steps: [
            { t: "Δες το NI όλων των διεργασιών", hint: ["ps -eo pid,ni,comm"], check: function (s) { return s.ran.psall && s.flags.psNi; } },
            { t: "Ταξινόμησε από το μικρότερο NI (πιο σημαντική)", hint: ["ps -eo pid,ni,comm | sort -k2 -n | head -3"], check: function (s) { return H(s, /^ps\b.*ni.*\|\s*sort\b.*-k\s*2/) && s.flags.sortN; } },
            { t: "Ταξινόμησε από το μεγαλύτερο NI (πιο «ευγενική»)", hint: ["ps -eo pid,ni,comm | sort -k2 -nr | head -3"], check: function (s) { return H(s, /^ps\b.*ni.*\|\s*sort\b.*-k\s*2\b.*-\w*r|^ps\b.*ni.*\|\s*sort\b.*-\w*r\w*\b.*-k\s*2/); } }
          ],
          asks: [
            { q: "Η πιο σημαντική διεργασία (μικρότερο NI)", a: [/kworker/] },
            { q: "Το NI της", num: -20 },
            { q: "Η πιο «ευγενική» (μεγαλύτερο NI)", a: function (s) { var l = s.procs.list.slice().sort(function (a, b) { return b.ni - a.ni; }); return l[0] ? [l[0].name] : []; } }
          ] }
      ]
    },
    {
      id: "r34", label: "Επανάληψη 3–4", title: "Επανάληψη Εργαστηρίων 3 και 4: FCFS, SJF, Round Robin, SRTF, Priority", short: "Όλοι οι αλγόριθμοι", date: "2026-11-04",
      ex: [
        { id: "r34a", type: "quiz", tag: "Εύκολο", title: "Ποιος είναι ποιος;",
          desc: "Πέντε αλγόριθμοι, μία περιγραφή για τον καθένα (και μερικές παγίδες). Διάλεξε σε ποιον ταιριάζει κάθε φράση.",
          hint: "FCFS = σειρά άφιξης. SJF = η μικρότερη εκτέλεση, χωρίς διακοπή. SRTF = ο μικρότερος υπόλοιπος, με διακοπή. Round Robin = κβάντο. Priority = αριθμός σημαντικότητας.",
          opts: ["FCFS", "SJF", "SRTF", "Round Robin", "Priority"],
          items: [
            { q: "Πρώτος ήρθε, πρώτος εξυπηρετείται.", a: "FCFS", why: "Σαν την ουρά στο ταμείο." },
            { q: "Κάθε διεργασία τρέχει το πολύ ένα κβάντο και μετά πάει στο τέλος της ουράς.", a: "Round Robin", why: "Εκ περιτροπής: όλες παίρνουν σειρά." },
            { q: "Όταν αδειάσει ο επεξεργαστής, παίρνει αυτή με τη μικρότερη εκτέλεση.", a: "SJF", why: "Διαλέγει μόνο όταν αδειάσει: δεν διακόπτει." },
            { q: "Σε κάθε άφιξη συγκρίνει πόσος χρόνος λείπει από την καθεμία.", a: "SRTF", why: "Υπόλοιπος χρόνος + διακοπή = SRTF." },
            { q: "Διαλέγει με βάση έναν αριθμό σημαντικότητας.", a: "Priority", why: "Στις ασκήσεις μας 1 = πιο σημαντική." },
            { q: "Εδώ εμφανίζεται το φαινόμενο συνοδείας.", a: "FCFS", why: "Μια μεγάλη μπροστά καθυστερεί όλες τις μικρές πίσω της." },
            { q: "Δίνει τον μικρότερο μέσο χρόνο αναμονής από όλους.", a: "SRTF", why: "Οι σύντομες περνούν μπροστά ακόμα κι αν τρέχει ήδη μια μεγάλη." },
            { q: "Καμία διεργασία δεν κρατά τον επεξεργαστή για πολύ.", a: "Round Robin", why: "Το κβάντο βάζει όριο σε όλες." }
          ] },
        { id: "r34b", type: "gantt", alg: "fcfs", tag: "Εύκολο", title: "Τα ίδια δεδομένα, 1ος γύρος: FCFS",
          desc: "Στις ασκήσεις 2 έως 5 λύνεις τα ΙΔΙΑ δεδομένα με τέσσερις αλγορίθμους. Ξεκίνα με FCFS: σειρά άφιξης, χωρίς διακοπή.",
          hint: "P1 → P2 → P3 → P4, η καθεμία ως το τέλος. Αναμονή = αρχίζει − άφιξη (η P2 ήρθε στο 1).",
          procs: [["P1", 0, 6], ["P2", 1, 3], ["P3", 2, 1], ["P4", 4, 2]] },
        { id: "r34c", type: "gantt", alg: "sjf", tag: "Εύκολο", title: "2ος γύρος: SJF",
          desc: "Τα ίδια δεδομένα με SJF. Όταν αδειάζει ο επεξεργαστής, διαλέγεις τη μικρότερη εκτέλεση από όσες έχουν ήδη φτάσει.",
          hint: "Στο 0 είναι μόνη η P1 και, χωρίς διακοπή, κρατά ως το 6. Στο 6 περιμένουν P2 (3), P3 (1), P4 (2).",
          procs: [["P1", 0, 6], ["P2", 1, 3], ["P3", 2, 1], ["P4", 4, 2]] },
        { id: "r34d", type: "gantt", alg: "rr", q: 2, tag: "Μέτριο", title: "3ος γύρος: Round Robin με κβάντο 2",
          desc: "Τα ίδια δεδομένα με Round Robin, κβάντο 2. Κράτα σε χαρτί την ουρά: όποια φτάνει μπαίνει στο τέλος, πριν από αυτήν που μόλις διακόπηκε.",
          hint: "Στο 2 λήγει το κβάντο της P1 και έχουν φτάσει P2 και P3: ουρά P2, P3, P1. Αναμονή = τέλος − άφιξη − εκτέλεση.",
          procs: [["P1", 0, 6], ["P2", 1, 3], ["P3", 2, 1], ["P4", 4, 2]] },
        { id: "r34e", type: "gantt", alg: "srtf", tag: "Μέτριο", title: "4ος γύρος: SRTF",
          desc: "Τα ίδια δεδομένα με SRTF. Σε κάθε άφιξη (στο 1, στο 2, στο 4) σύγκρινε τον υπόλοιπο χρόνο όλων. Τρέχει η μικρότερη.",
          hint: "Στο 1 φτάνει η P2 (3), ενώ στην P1 λείπουν 5: διακοπή. Σε ισοπαλία συνεχίζει αυτή που ήδη τρέχει.",
          procs: [["P1", 0, 6], ["P2", 1, 3], ["P3", 2, 1], ["P4", 4, 2]] },
        { id: "r34f", type: "quiz", tag: "Μέτριο", title: "Ποιος κέρδισε τους 4 γύρους;",
          desc: "Γράψε τον μέσο χρόνο αναμονής που βρήκες σε κάθε γύρο (ασκήσεις 2 έως 5) και βγάλε συμπέρασμα.",
          hint: "Οι μέσοι όροι βγαίνουν από τους πίνακες των ασκήσεων 2 έως 5. Για την τελευταία ερώτηση κοίτα την αναμονή κάθε διεργασίας στο SJF.",
          items: [
            { q: "FCFS", num: 4.5 }, { q: "SJF", num: 3.75 }, { q: "Round Robin (κβάντο 2)", num: 4.25 }, { q: "SRTF", num: 2 },
            { q: "Ποιος έχει τον μικρότερο μέσο χρόνο αναμονής;", opts: ["FCFS", "SJF", "Round Robin", "SRTF"], a: "SRTF", why: "Διακόπτει τη μεγάλη P1 για να περάσουν οι μικρές." },
            { q: "Στο SJF ποια διεργασία περίμενε περισσότερο;", opts: ["P1", "P2", "P3", "P4"], a: "P2", why: "Περίμενε 8: την προσπέρασαν οι πιο σύντομες P3 και P4. Αν αυτό γίνεται συνέχεια, λέγεται λιμοκτονία." }
          ] },
        { id: "r34g", type: "gantt", alg: "prio", tag: "Μέτριο", title: "Priority χωρίς διακοπή, με αφίξεις",
          desc: "Τώρα οι διεργασίες δεν φτάνουν μαζί. Όταν αδειάζει ο επεξεργαστής, παίρνει η πιο σημαντική (1 = πιο σημαντική) από όσες ΕΧΟΥΝ ΦΤΑΣΕΙ. Καμία δεν διακόπτεται.",
          hint: "Στο 0 είναι μόνη η P1 και κρατά ως το 4. Στο 4 περιμένουν P2 (2), P3 (1), P4 (4).",
          procs: [["P1", 0, 4, 3], ["P2", 1, 3, 2], ["P3", 3, 2, 1], ["P4", 4, 2, 4]] },
        { id: "r34h", type: "gantt", alg: "prio-p", tag: "Ο στόχος", title: "Τα ίδια, Priority με διακοπή",
          desc: "Τα δεδομένα της άσκησης 7, αλλά τώρα όποια φτάνει πιο σημαντική σταματά αμέσως αυτή που τρέχει. Σύγκρινε μετά τον μέσο όρο με την άσκηση 7: βγαίνει μικρότερος;",
          hint: "Στο 1 η P2 (2) διακόπτει την P1 (3). Στο 3 η P3 (1) διακόπτει την P2. Αναμονή = τέλος − άφιξη − εκτέλεση.",
          procs: [["P1", 0, 4, 3], ["P2", 1, 3, 2], ["P3", 3, 2, 1], ["P4", 4, 2, 4]] },
        { id: "r34i", type: "quiz", tag: "Δύσκολο", title: "Ποιος έφτιαξε αυτό το Gantt;",
          desc: "Δεδομένα: P1 (άφιξη 0, εκτέλεση 5, προτερ. 3) · P2 (1, 3, 1) · P3 (2, 1, 2). Πέντε αλγόριθμοι έβγαλαν τα πέντε Gantt παρακάτω. Βρες ποιος έφτιαξε το καθένα.",
          hint: "Ψάξε πρώτα τα «χωρίς διακοπή»: η P1 τρέχει μονοκόμματα 0–5. Μετά τα «με διακοπή»: ποιο κόβει στο 1 και ποιο ακόμα και στο 2;",
          opts: ["FCFS", "SJF", "SRTF", "Round Robin (κβάντο 2)", "Priority με διακοπή"],
          items: [
            { q: "P1 0–1 · P2 1–2 · P3 2–3 · P2 3–5 · P1 5–9", a: "SRTF", why: "Στο 2 η P3 (1) διακόπτει την P2 (υπόλοιπο 2): μόνο ο υπόλοιπος χρόνος το εξηγεί." },
            { q: "P1 0–5 · P3 5–6 · P2 6–9", a: "SJF", why: "Χωρίς διακοπή, και στο 5 πάει πρώτα η πιο σύντομη (P3)." },
            { q: "P1 0–2 · P2 2–4 · P3 4–5 · P1 5–7 · P2 7–8 · P1 8–9", a: "Round Robin (κβάντο 2)", why: "Αλλάζει διεργασία κάθε 2, κυκλικά." },
            { q: "P1 0–1 · P2 1–4 · P3 4–5 · P1 5–9", a: "Priority με διακοπή", why: "Η P2 (1) διακόπτει στο 1, αλλά η P3 (2) ΔΕΝ τη διακόπτει στο 2." },
            { q: "P1 0–5 · P2 5–8 · P3 8–9", a: "FCFS", why: "Σκέτη σειρά άφιξης." }
          ] },
        { id: "r34j", type: "gantt", alg: "rr", q: 3, tag: "Δύσκολο", title: "Round Robin με κενό",
          desc: "Κβάντο 3. Κάποια στιγμή δεν περιμένει καμία διεργασία: άφησε εκείνα τα κουτάκια λευκά (άδειος επεξεργαστής) και συνέχισε όταν φτάσει η επόμενη.",
          hint: "Στο 6 έχουν τελειώσει P1 και P2 και η P3 φτάνει στο 8. Στο 9 φτάνει η P4: μπαίνει στην ουρά και περιμένει να λήξει το κβάντο της P3.",
          procs: [["P1", 0, 4], ["P2", 1, 2], ["P3", 8, 3], ["P4", 9, 2]] },
        { id: "r34k", type: "gantt", alg: "srtf", tag: "Δύσκολο", title: "SRTF με κενό",
          desc: "SRTF με κενό στη μέση. Πρόσεξε την άφιξη στο 7: διακόπτει ή όχι;",
          hint: "Στο 7 φτάνει η P4 (2) και η P3 τρέχει με υπόλοιπο 3: 2 < 3, άρα διακοπή. Το 4–6 μένει λευκό.",
          procs: [["P1", 0, 3], ["P2", 1, 1], ["P3", 6, 4], ["P4", 7, 2]] },
        { id: "r34l", type: "quiz", tag: "Μέτριο", title: "Οι ιδέες πίσω από τους αριθμούς",
          desc: "Ερωτήσεις θεωρίας από τα Εργαστήρια 3 και 4, σαν αυτές του τεστ.",
          hint: "Αν κολλήσεις, ξαναδές τις συνόψεις στο τέλος των διαφανειών των Εργαστηρίων 3 και 4.",
          items: [
            { q: "Ποιος τύπος αναμονής ισχύει ΠΑΝΤΑ, με ή χωρίς διακοπή;", opts: ["αρχίζει − άφιξη", "τέλος − άφιξη − εκτέλεση", "τέλος − αρχίζει"], a: "τέλος − άφιξη − εκτέλεση", why: "Χωρίς διακοπή τέλος = αρχίζει + εκτέλεση, άρα βγαίνει το ίδιο με το «αρχίζει − άφιξη»." },
            { q: "Το SRTF είναι το … με διακοπή.", opts: ["FCFS", "SJF", "Round Robin"], a: "SJF", why: "Και τα δύο διαλέγουν την πιο σύντομη. Το SRTF ξανακοιτάζει σε κάθε άφιξη." },
            { q: "Αν το κβάντο είναι μεγαλύτερο από κάθε εκτέλεση, ο Round Robin γίνεται…", opts: ["FCFS", "SJF", "SRTF"], a: "FCFS", why: "Καμία δεν χρειάζεται δεύτερη σειρά." },
            { q: "Με πολύ μικρό κβάντο τι χάνεται;", opts: ["χρόνος στις εναλλαγές", "μνήμη", "διεργασίες"], a: "χρόνος στις εναλλαγές", why: "Κάθε εναλλαγή (context switch) θέλει χρόνο για να σωθεί η μία και να φορτωθεί η άλλη." },
            { q: "Ποια μπορεί να πάθει λιμοκτονία;", opts: ["μια μεγάλη στο SJF", "όποια τρέχει στον Round Robin", "καμία, ποτέ"], a: "μια μεγάλη στο SJF", why: "Αν έρχονται συνέχεια μικρές, η μεγάλη δεν διαλέγεται ποτέ." },
            { q: "Τι κάνει η γήρανση (aging);", opts: ["ανεβάζει την προτεραιότητα όσων περιμένουν πολύ", "τερματίζει τις παλιές διεργασίες", "μεγαλώνει το κβάντο"], a: "ανεβάζει την προτεραιότητα όσων περιμένουν πολύ", why: "Έτσι κάποτε περνάει και η πιο ασήμαντη: λύνει τη λιμοκτονία." },
            { q: "Γιατί ένα αληθινό ΛΣ δεν μπορεί να κάνει ακριβώς SRTF;", opts: ["δεν ξέρει από πριν πόσο θα κρατήσει κάθε διεργασία", "δεν έχει αρκετή μνήμη", "δεν επιτρέπεται η διακοπή"], a: "δεν ξέρει από πριν πόσο θα κρατήσει κάθε διεργασία", why: "Μόνο το εκτιμά από το πώς συμπεριφέρθηκε η διεργασία ως τώρα." },
            { q: "Στα Windows, ποια είναι πιο σημαντική;", opts: ["προτεραιότητα 13", "προτεραιότητα 8", "προτεραιότητα 4"], a: "προτεραιότητα 13", why: "Στα Windows ο μεγάλος αριθμός είναι ο σημαντικός. Στο Linux (nice) ισχύει το ανάποδο." }
          ] },
        { id: "r34m", type: "term", os: "linux", tag: "Μέτριο", title: "Οι σειρές με ένα sort",
          desc: "Γράψε τα δεδομένα σε αρχείο, μία διεργασία ανά γραμμή: όνομα, άφιξη, εκτέλεση, προτεραιότητα. Με sort -k3 -n παίρνεις τη σειρά του SJF και με sort -k4 -n τη σειρά του Priority (αν έφταναν όλες μαζί).",
          steps: [
            { t: "Γράψε τις τέσσερις διεργασίες στο rev.txt", hint: ["echo P1 0 6 3 > rev.txt", "echo P2 1 3 1 >> rev.txt", "echo P3 2 1 4 >> rev.txt", "echo P4 4 2 2 >> rev.txt"], check: function (s) { return dataFile(s, ["rev.txt"], ["P1 0 6 3", "P2 1 3 1", "P3 2 1 4", "P4 4 2 2"]); } },
            { t: "Ταξινόμησε κατά εκτέλεση (3η στήλη)", hint: ["sort -k3 -n rev.txt"], check: function (s) { return s.flags.sortN && H(s, /sort\b.*-k\s*3\b.*rev|rev.*\|\s*sort\b.*-k\s*3\b/); } },
            { t: "Ταξινόμησε κατά προτεραιότητα (4η στήλη)", hint: ["sort -k4 -n rev.txt"], check: function (s) { return s.flags.sortN && H(s, /sort\b.*-k\s*4\b.*rev|rev.*\|\s*sort\b.*-k\s*4\b/); } },
            { t: "Κράτα μόνο την πιο σημαντική", hint: ["sort -k4 -n rev.txt | head -1"], check: function (s) { return H(s, /sort\b.*-k\s*4\b.*\|\s*head\b/); } }
          ],
          asks: [
            { q: "Η πιο σύντομη διεργασία (1η γραμμή του sort -k3)", a: ["p3"] },
            { q: "Η πιο σημαντική (1 = πιο σημαντική)", a: ["p2"] },
            { q: "Ποια είναι τελευταία κατά προτεραιότητα;", a: ["p3"] }
          ] },
        { id: "r34n", type: "term", os: "windows", tag: "Μέτριο", title: "Η ουρά προτεραιότητας στα Windows",
          desc: "Τα ίδια δεδομένα στη Γραμμή εντολών. Στο «P1 0 6 3» ο χρόνος εκτέλεσης είναι ο 6ος χαρακτήρας και η προτεραιότητα ο 8ος: sort /+6 για τη σειρά του SJF, sort /+8 για τη σειρά του Priority.",
          steps: [
            { t: "Γράψε τις τέσσερις διεργασίες στο rev.txt", hint: ["echo P1 0 6 3 > rev.txt", "echo P2 1 3 1 >> rev.txt", "echo P3 2 1 4 >> rev.txt", "echo P4 4 2 2 >> rev.txt"], check: function (s) { return dataFile(s, ["rev.txt"], ["P1 0 6 3", "P2 1 3 1", "P3 2 1 4", "P4 4 2 2"]); } },
            { t: "Δες το αρχείο", hint: ["type rev.txt"], check: function (s) { return H(s, /^type\s+rev/i); } },
            { t: "Η σειρά του SJF", hint: ["sort /+6 rev.txt"], check: function (s) { return H(s, /sort\b.*\/\+6/i); } },
            { t: "Η σειρά του Priority", hint: ["sort /+8 rev.txt"], check: function (s) { return H(s, /sort\b.*\/\+8/i); } }
          ],
          asks: [
            { q: "Η σειρά του SJF (π.χ. P1 P2 P3 P4)", a: [/^p3\W*p4\W*p2\W*p1$/] },
            { q: "Η σειρά του Priority", a: [/^p2\W*p4\W*p1\W*p3$/] }
          ] },
        { id: "r34o", type: "gantt", alg: "rr", q: 3, tag: "Για το σπίτι", title: "Round Robin με 5 διεργασίες",
          desc: "Η μεγάλη άσκηση για το σπίτι: πέντε διεργασίες, κβάντο 3. Γράψε σε χαρτί την ουρά σε κάθε στιγμή που κάτι αλλάζει και μετά χρωμάτισε.",
          hint: "Στο 3 λήγει το κβάντο της P1: έχουν φτάσει P2 (στο 1) και P3 (στο 3) → ουρά P2, P3, P1. Όποια φτάνει μπαίνει πριν από αυτήν που μόλις διακόπηκε.",
          procs: [["P1", 0, 5], ["P2", 1, 4], ["P3", 3, 2], ["P4", 5, 3], ["P5", 6, 1]] }
      ]
    },
    {
      id: "e5", num: 5, title: "Escape room στη Γραμμή εντολών: η αποστολή Kastro", short: "cmd · Kastro", date: "2026-11-10",
      ex: [
        { id: "e5w", type: "quiz", tag: "Εύκολο", title: "Ζέσταμα: θυμάσαι;",
          desc: "Πριν την αποστολή: οι 10 εντολές που θα χρειαστείς. Διάλεξε ποια κάνει κάθε δουλειά.",
          hint: "copy = ένα αρχείο, xcopy = ολόκληρος φάκελος. ren = όνομα, move = θέση. attrib = χαρακτηριστικά (κρυφό, μόνο ανάγνωση).",
          opts: ["dir", "cd", "tree", "type", "copy", "xcopy", "move", "ren", "del", "attrib"],
          items: [
            { q: "Δείχνει τι έχει ένας φάκελος", a: "dir" }, { q: "Αλλάζει φάκελο", a: "cd" }, { q: "Δείχνει τους φακέλους σαν δέντρο", a: "tree" },
            { q: "Δείχνει το περιεχόμενο ενός αρχείου κειμένου", a: "type" }, { q: "Αντιγράφει ένα αρχείο", a: "copy" },
            { q: "Αντιγράφει ολόκληρο φάκελο με τους υποφακέλους του", a: "xcopy" }, { q: "Πηγαίνει ένα αρχείο σε άλλο φάκελο", a: "move" },
            { q: "Αλλάζει όνομα, όχι θέση", a: "ren" }, { q: "Σβήνει αρχεία", a: "del" }, { q: "Κάνει ένα αρχείο κρυφό ή μόνο για ανάγνωση", a: "attrib" }
          ] },
        { id: "e5kastro", type: "game", os: "windows", tag: "Ο στόχος", title: "🦉 Αποστολή Kastro",
          desc: "Το escape room του εργαστηρίου, σε ομάδες: 4 κεφάλαια, ένας κωδικός παράδοσης, χρονόμετρο και πόντοι. Κάθε υπόδειξη κοστίζει 2 πόντους. Όταν τελειώσετε, δείξτε την οθόνη της νίκης στον εκπαιδευτή!",
          intro: ["Η Pixel Owl είναι μια μικρή εταιρεία που φτιάχνει παιχνίδια.", "Αύριο παραδίδει το Kastro, το πιο μεγάλο της παιχνίδι.", "Ο προγραμματιστής, ο Άρης, αρρώστησε κι έφυγε βιαστικά.",
            "Τα αρχεία είναι μισοτελειωμένα. Κάπου έχει κρύψει τον κωδικό παράδοσης.", "Η ομάδα σας είναι οι τεχνικοί που θα σώσουν το project.", "Το μόνο σας εργαλείο: η Γραμμή εντολών."],
          code: /^dos\W*35$/, codeFormat: "κομμάτι 1 · κομμάτι 2 – κομμάτι 3 · κομμάτι 4",
          chapters: [
            { title: "Το σημείωμα", icon: "📜", setup: function (s) { kastro(s, 1); },
              story: "Ο Άρης άφησε ένα σημείωμα στο Desktop. Διαβάστε το, βρείτε πού είναι το project και τι ζητά η εταιρεία πριν την παράδοση.",
              steps: [
                { t: "Διαβάστε το σημείωμα στο Desktop", hint: ["type Desktop\\SIMEIOMA.txt"], check: function (s) { return H(s, /^type\s+.*simeioma/i); } },
                { t: "Δείτε όλο το project σαν δέντρο, με τα αρχεία", hint: ["tree Documents\\PixelOwl /f"], check: function (s) { return H(s, /^tree\s+.*pixelowl.*\/f/i); } },
                { t: "Μπείτε στον φάκελο του παιχνιδιού", hint: ["cd Documents\\PixelOwl\\Kastro"], check: function (s) { return cwdIs(s, ["Users", USER, "Documents", "PixelOwl", "Kastro"]); } },
                { t: "Διαβάστε τις οδηγίες της εταιρείας", hint: ["type docs\\ODIGIES.txt"], check: function (s) { return H(s, /^type\s+.*odigies/i); } }
              ],
              asks: [
                { q: "Κομμάτι 1 του κωδικού", a: ["do"], piece: 0 },
                { q: "Πόσα αρχεία έχει ο φάκελος src;", num: 3 },
                { q: "Πόσα GB RAM θέλει το παιχνίδι;", num: 8 }
              ] },
            { title: "Τα κρυμμένα", icon: "🕵️", setup: function (s) { kastro(s, 2); },
              story: "«Το dir δεν λέει πάντα όλη την αλήθεια…» έγραφαν οι οδηγίες. Στον φάκελο Kastro κρύβεται ένα αρχείο. Βρείτε το, διαβάστε το και κάντε ό,τι λέει.",
              steps: [
                { t: "Μπείτε στο Kastro και δείτε τι κρύβει", hint: ["cd Documents\\PixelOwl\\Kastro", "dir", "dir /a"], check: function (s) { return s.flags.dirAll && cwdIs(s, ["Users", USER, "Documents", "PixelOwl", "Kastro"]); } },
                { t: "Δείτε τα χαρακτηριστικά του κρυμμένου αρχείου", hint: ["attrib kleidi.txt"], check: function (s) { return H(s, /^attrib\s+(\S+\\)?kleidi/i); } },
                { t: "Διαβάστε το", hint: ["type kleidi.txt"], check: function (s) { return H(s, /^type\s+(\S+\\)?kleidi/i); } },
                { t: "Μετρήστε με ΜΙΑ εντολή τα level?.dat του assets", hint: ["dir assets\\level?.dat"], check: function (s) { return H(s, /^dir\s+(\S+\\)?assets\\level\?\.dat/i); } }
              ],
              asks: [
                { q: "Κομμάτι 2 του κωδικού", a: ["s"], piece: 1 },
                { q: "Κομμάτι 3: πόσα αρχεία ταιριάζουν στο level?.dat;", num: 3, piece: 2 },
                { q: "Ποιο γράμμα του attrib έκρυβε το κλειδί;", a: ["h", "+h"] }
              ] },
            { title: "Σώστε το project", icon: "🛟", setup: function (s) { kastro(s, 3); },
              story: "Κάντε ό,τι ζητούν οι ΟΔΗΓΙΕΣ: φέρτε τα νέα sprites (ΜΟΝΟ τις εικόνες!), τακτοποιήστε τις σημειώσεις, γράψτε release=yes στο config.ini (που δεν σας αφήνει…) και κρατήστε αντίγραφο ασφαλείας.",
              steps: [
                { t: "Φέρτε στο assets μόνο τις εικόνες .png των Downloads\\sprites", hint: ["copy Downloads\\sprites\\*.png Documents\\PixelOwl\\Kastro\\assets"], check: function (s) { return kas(s, ["assets", "boss.png"]) && kas(s, ["assets", "coin.png"]); } },
                { t: "Το assets\\notes.txt στο docs, με όνομα changelog.txt", hint: ["move Documents\\PixelOwl\\Kastro\\assets\\notes.txt Documents\\PixelOwl\\Kastro\\docs\\changelog.txt"], check: function (s) { return kas(s, ["docs", "changelog.txt"]) && !kas(s, ["assets", "notes.txt"]); } },
                { t: "release=yes στο config.ini (αν σας αφήσει…)", hint: ["cd Documents\\PixelOwl\\Kastro", "echo release=yes >> config.ini", "attrib config.ini", "attrib -r config.ini", "echo release=yes >> config.ini"], check: function (s) { var r = kas(s, ["config.ini"]); return !!(r && /release=yes/.test(r.n.x)); } },
                { t: "Αντίγραφο ασφαλείας όλου του Kastro στο Backup\\Kastro", hint: ["cd %USERPROFILE%", "xcopy Documents\\PixelOwl\\Kastro Backup\\Kastro /e /i"], check: function (s) { return !!node(s, ["Backup", "Kastro", "src", "main.js"]); } }
              ],
              asks: [
                { q: "Ποιο αρχείο των sprites ΔΕΝ αντιγράψατε;", a: [/dragon/] },
                { q: "Κομμάτι 4: πόσες εικόνες .png έχει τώρα το assets;", num: 5, piece: 3 },
                { q: "Τι απάντησε το echo όσο το config.ini ήταν +R; (στα αγγλικά)", a: [/access is denied/] }
              ] },
            { title: "Το release", icon: "📦", setup: function (s) { kastro(s, 4); },
              story: "Τελευταίο κεφάλαιο! Ελέγξτε ότι ο υπολογιστής τρέχει το παιχνίδι και γράψτε στο Kastro ένα build.bat που φτιάχνει τον φάκελο παράδοσης release\\game (src, assets, config.ini) και γράφει το δέντρο του στο release.txt.",
              steps: [
                { t: "Στο Kastro, ελέγξτε RAM και κάρτα ήχου", hint: ["cd Documents\\PixelOwl\\Kastro", 'systeminfo | find "Total Physical Memory"', 'driverquery | find "Audio"'], check: function (s) { return H(s, /^systeminfo\b.*\|\s*find/i) && H(s, /^driverquery\b.*\|\s*find\b.*audio/i); } },
                { t: "Γράψτε το build.bat", hint: ["echo @echo off > build.bat", "echo md release\\game >> build.bat", "echo xcopy src release\\game\\src /e /i >> build.bat", "echo xcopy assets release\\game\\assets /e /i >> build.bat", "echo copy config.ini release\\game >> build.bat", "echo tree release /f ^> release.txt >> build.bat", "echo echo Etoimo! >> build.bat"], check: function (s) { var l = kasLines(s, "build.bat"); return l.some(function (x) { return /^\s*xcopy\s+src\b/i.test(x); }) && l.some(function (x) { return /^\s*xcopy\s+assets\b/i.test(x); }); } },
                { t: "Τρέξτε το", hint: ["build"], check: function (s) { return (s.bats || []).some(function (b) { return b.name === "build.bat"; }) && kas(s, ["release", "game", "src", "main.js"]) && kas(s, ["release", "game", "assets", "boss.png"]) && kas(s, ["release", "game", "config.ini"]); } },
                { t: "Δείτε το release.txt", hint: ["type release.txt"], check: function (s) { var r = kas(s, ["release.txt"]); return !!(r && /main\.js/i.test(r.n.x)) && H(s, /^type\s+release\.txt/i); } }
              ],
              asks: [
                { q: "Τρέχει το Kastro σε αυτόν τον υπολογιστή; (ναι / όχι)", a: ["ναι", "nai", "yes"] },
                { q: "Πόσα αρχεία έχει το release\\game\\assets;", num: 11 }
              ] }
          ] },
        { id: "e5m", type: "quiz", tag: "Δύσκολο", title: "Τι θα γίνει αν…;",
          desc: "Πρόβλεψε τι θα κάνει κάθε εντολή ΠΡΙΝ τη δοκιμάσεις. Μετά, αν θες, δοκίμασέ τες στο ελεύθερο τερματικό.",
          hint: "Το del σβήνει μόνο αρχεία. Το rd σβήνει μόνο άδειους φακέλους. Στο ren γράφεις μόνο το νέο όνομα. Το md φτιάχνει όλη τη διαδρομή.",
          items: [
            { q: "del *.* μέσα στο Desktop", opts: ["σβήνει όλα τα αρχεία του Desktop", "σβήνει και τους φακέλους του", "δεν κάνει τίποτα"], a: "σβήνει όλα τα αρχεία του Desktop", why: "Το del σβήνει μόνο αρχεία. Στα αληθινά Windows ρωτά πρώτα «Are you sure (Y/N)?»." },
            { q: "rd Archeio, ενώ ο Archeio έχει αρχεία", opts: ["σβήνεται με τα αρχεία", "βγάζει «The directory is not empty.»", "σβήνει μόνο τα αρχεία"], a: "βγάζει «The directory is not empty.»", why: "Το σκέτο rd σβήνει μόνο άδειους φακέλους. Θέλει rd /s." },
            { q: "md a\\b\\c, ενώ δεν υπάρχει ούτε ο a", opts: ["φτιάχνει και τους τρεις", "λάθος: δεν υπάρχει ο a", "φτιάχνει μόνο τον c"], a: "φτιάχνει και τους τρεις", why: "Το md φτιάχνει όλη τη διαδρομή μαζί." },
            { q: "ren ergasia.txt Archeio\\nea.txt", opts: ["το μετακινεί και το μετονομάζει", "βγάζει λάθος σύνταξης", "φτιάχνει τον φάκελο Archeio"], a: "βγάζει λάθος σύνταξης", why: "Στο ren γράφεις ΜΟΝΟ το νέο όνομα. Για αλλαγή θέσης χρειάζεται move." },
            { q: "xcopy Documents Backup\\Documents χωρίς /i (ο προορισμός δεν υπάρχει)", opts: ["ρωτά αν είναι αρχείο ή φάκελος (F/D)", "αντιγράφει κανονικά", "βγάζει λάθος και σταματά"], a: "ρωτά αν είναι αρχείο ή φάκελος (F/D)", why: "Το /i του λέει από πριν ότι ο προορισμός είναι φάκελος." },
            { q: "dir test?.tmp, ενώ υπάρχουν test1.tmp και test10.tmp", opts: ["δείχνει μόνο το test1.tmp", "δείχνει και τα δύο", "δεν δείχνει κανένα"], a: "δείχνει μόνο το test1.tmp", why: "Το ? ταιριάζει με ακριβώς έναν χαρακτήρα. Το 10 είναι δύο." }
          ] },
        { id: "e5n", type: "quiz", tag: "Εύκολο", title: "Από το cmd στο PowerShell",
          desc: "Στο PowerShell οι εντολές λέγονται cmdlets και γράφονται «Ρήμα-Ουσιαστικό». Βρες ποιο cmdlet κάνει τη δουλειά κάθε παλιάς εντολής.",
          hint: "Get = πάρε/δείξε, Set = όρισε, Copy = αντίγραψε, Remove = σβήσε, Stop = σταμάτα. ChildItem = τα περιεχόμενα ενός φακέλου, Content = το περιεχόμενο αρχείου.",
          opts: ["Get-ChildItem", "Set-Location", "Get-Content", "Copy-Item", "Remove-Item", "Get-Process", "Stop-Process"],
          items: [
            { q: "dir", a: "Get-ChildItem" }, { q: "cd", a: "Set-Location" }, { q: "type", a: "Get-Content" }, { q: "copy", a: "Copy-Item" },
            { q: "del", a: "Remove-Item" }, { q: "tasklist", a: "Get-Process" }, { q: "taskkill", a: "Stop-Process" }
          ] },
        { id: "e5o", type: "term", os: "windows", tag: "Για το σπίτι", title: "Το backup.bat",
          desc: "Ένα .bat που κάνει αντίγραφο ασφαλείας με ένα «κλικ»: τα Documents με xcopy, τις Εικόνες με robocopy, και στο τέλος δείχνει το δέντρο. Γράψ' το στον φάκελό σου (C:\\Users\\mathitis) και τρέξ' το δύο φορές.",
          steps: [
            { t: "Γράψε το backup.bat με @echo off, xcopy, robocopy και tree", hint: ["echo @echo off > backup.bat", "echo xcopy Documents Backup\\Documents /e /i /y >> backup.bat", "echo robocopy Pictures Backup\\Pictures /e >> backup.bat", "echo tree Backup /f >> backup.bat"], check: function (s) { var l = fileLines(s, ["backup.bat"]); return l.some(function (x) { return /^\s*xcopy\b/i.test(x); }) && l.some(function (x) { return /^\s*robocopy\b/i.test(x); }); } },
            { t: "Τρέξ' το", hint: ["backup"], check: function (s) { return (s.bats || []).some(function (b) { return b.name === "backup.bat"; }) && !!node(s, ["Backup", "Documents", "sxolio.txt"]) && !!node(s, ["Backup", "Pictures", "diakopes.png"]); } },
            { t: "Τρέξ' το ξανά και δες τι κάνει τώρα το robocopy", hint: ["backup"], check: function (s) { return (s.bats || []).filter(function (b) { return b.name === "backup.bat"; }).length >= 2; } }
          ],
          asks: [
            { q: "Πόσα αρχεία έχει συνολικά ο φάκελος Backup;", num: 3 },
            { q: "Στο 2ο τρέξιμο, πόσα αρχεία ΑΝΤΕΓΡΑΨΕ (Copied) το robocopy;", num: 0 }
          ] }
      ]
    },
    {
      id: "e6", num: 6, title: "Τα Windows με γραφικό περιβάλλον", short: "Windows GUI", date: "2026-11-24",
      ex: [
        { id: "e6a", type: "quiz", tag: "Εύκολο", title: "Από τα Windows 1.0 στα 11",
          desc: "Κάθε έκδοση των Windows έφερε κάτι που χρησιμοποιούμε ακόμα. Βρες ποια έκδοση έφερε το καθένα.",
          hint: "Η σειρά: 1.0 (1985) → 3.1 (1992) → 95 → XP (2001) → 7 (2009) → 10 (2015) → 11 (2021). Οι χρονιές μέσα στις φράσεις βοηθούν.",
          opts: ["Windows 1.0", "Windows 3.1", "Windows 95", "Windows XP", "Windows 7", "Windows 10", "Windows 11"],
          items: [
            { q: "Το πρώτο γραφικό περιβάλλον της Microsoft, «πάνω» στο MS-DOS (1985)", a: "Windows 1.0", why: "Παράθυρα δίπλα-δίπλα, χωρίς να μπορούν να επικαλύπτονται." },
            { q: "Η πρώτη μεγάλη επιτυχία, με τη Διαχείριση προγραμμάτων (1992)", a: "Windows 3.1", why: "Γραμματοσειρές TrueType και πολυμέσα." },
            { q: "Πρώτη φορά κουμπί Έναρξη και γραμμή εργασιών (1995)", a: "Windows 95", why: "Το «Start» που κρατάμε ακόμα." },
            { q: "Τα πρώτα Windows για το σπίτι χωρίς MS-DOS από κάτω, με πυρήνα NT (2001)", a: "Windows XP", why: "Πιο σταθερά, με λογαριασμούς χρηστών." },
            { q: "Καρφίτσωμα στη γραμμή εργασιών και «κούμπωμα» παραθύρων στις άκρες, Aero Snap (2009)", a: "Windows 7", why: "Σέρνεις ένα παράθυρο στην άκρη και πιάνει τη μισή οθόνη." },
            { q: "Εικονικές επιφάνειες εργασίας στην Προβολή εργασιών (2015)", a: "Windows 10", why: "Win + Tab: πολλές «οθόνες» για διαφορετικές δουλειές." },
            { q: "Κεντραρισμένη Έναρξη και Snap layouts (2021)", a: "Windows 11", why: "Win + Z: έτοιμες διατάξεις για 2, 3 ή 4 παράθυρα." }
          ] },
        { id: "e6b", type: "quiz", tag: "Εύκολο", title: "Συντομεύσεις που σώζουν χρόνο",
          desc: "Ο τεχνικός δουλεύει με το πληκτρολόγιο. Βρες τι κάνει κάθε συντόμευση (δοκίμασέ τες και στον υπολογιστή του εργαστηρίου).",
          hint: "E = Explorer, D = Desktop, L = Lock, V = το πρόχειρο (Clipboard), Z = Snap layouts. Το Tab αλλάζει: με Alt παράθυρο, με Win επιφάνεια.",
          opts: ["Εξερεύνηση αρχείων", "Εμφάνιση επιφάνειας εργασίας", "Εναλλαγή παραθύρων", "Προβολή εργασιών (εικονικές επιφάνειες)", "Snap layouts", "Στιγμιότυπο οθόνης", "Κλείδωμα υπολογιστή", "Ιστορικό προχείρου"],
          items: [
            { q: "Win + E", a: "Εξερεύνηση αρχείων" }, { q: "Win + D", a: "Εμφάνιση επιφάνειας εργασίας" }, { q: "Alt + Tab", a: "Εναλλαγή παραθύρων" },
            { q: "Win + Tab", a: "Προβολή εργασιών (εικονικές επιφάνειες)" }, { q: "Win + Z", a: "Snap layouts" }, { q: "Win + Shift + S", a: "Στιγμιότυπο οθόνης" },
            { q: "Win + L", a: "Κλείδωμα υπολογιστή", why: "Πάντα όταν σηκώνεσαι από τον υπολογιστή!" }, { q: "Win + V", a: "Ιστορικό προχείρου" }
          ] },
        { id: "e6c", type: "quiz", tag: "Εύκολο", title: "Τι είναι αυτό το αρχείο;",
          desc: "Η κατάληξη (μετά την τελευταία τελεία) λέει στα Windows τι είδους είναι ένα αρχείο και με ποιο πρόγραμμα ανοίγει.",
          hint: "Κοίτα μόνο ό,τι υπάρχει μετά την ΤΕΛΕΥΤΑΙΑ τελεία.",
          opts: ["κείμενο", "εικόνα", "πρόγραμμα", "συμπιεσμένο", "αρχείο δέσμης", "ιστοσελίδα", "έγγραφο Word", "ήχος"],
          items: [
            { q: "ergasia.txt", a: "κείμενο" }, { q: "diakopes.png", a: "εικόνα" }, { q: "setup.exe", a: "πρόγραμμα" }, { q: "ergasies.zip", a: "συμπιεσμένο" },
            { q: "site.bat", a: "αρχείο δέσμης" }, { q: "index.html", a: "ιστοσελίδα" }, { q: "biografiko.docx", a: "έγγραφο Word" }, { q: "tragoudi.mp3", a: "ήχος" },
            { q: "Γιατί είναι ύποπτο το ergasia.pdf.exe;", opts: ["είναι πρόγραμμα που παριστάνει το PDF", "είναι PDF με δύο καταλήξεις", "είναι χαλασμένο αρχείο"], a: "είναι πρόγραμμα που παριστάνει το PDF", why: "Με κρυμμένες τις καταλήξεις φαίνεται «ergasia.pdf». Γι' αυτό ανάβουμε την «Εμφάνιση επεκτάσεων ονομάτων αρχείων»." }
          ] },
        { id: "e6d", type: "term", os: "windows", tag: "Εύκολο", title: "Καταλήξεις και συσχετίσεις",
          desc: "Το assoc δείχνει τι είδος αρχείου είναι κάθε κατάληξη για τα Windows. Αλλάζοντας την κατάληξη αλλάζει μόνο το πρόγραμμα που θα το ανοίξει, όχι το περιεχόμενο!",
          steps: [
            { t: "Δες τι είναι το .txt και το .zip για τα Windows", hint: ["assoc .txt", "assoc .zip"], check: function (s) { var a = s.flags.assoc || []; return a.indexOf(".txt") >= 0 && a.indexOf(".zip") >= 0; } },
            { t: "Φτιάξε αντίγραφο του ergasia.txt με όνομα eikona.jpg", hint: ["copy Desktop\\ergasia.txt Desktop\\eikona.jpg"], check: function (s) { return !!node(s, ["Desktop", "eikona.jpg"]); } },
            { t: "Δες το περιεχόμενο της «εικόνας»", hint: ["type Desktop\\eikona.jpg"], check: function (s) { return H(s, /^type\s+.*eikona\.jpg/i); } }
          ],
          asks: [
            { q: "Τι γράφει το assoc για το .txt;", a: ["txtfile", ".txt=txtfile"] },
            { q: "Τι είδος είναι το .zip για τα Windows;", a: ["compressedfolder", ".zip=compressedfolder"] },
            { q: "Άλλαξε το περιεχόμενο με τη νέα κατάληξη; (ναι / όχι)", a: ["οχι", "oxi", "no"] }
          ] },
        { id: "e6e", type: "term", os: "windows", tag: "Μέτριο", title: "Ο κρυφός φάκελος AppData",
          desc: "Στον φάκελο κάθε χρήστη υπάρχει ο ΚΡΥΦΟΣ AppData: εκεί κρατούν οι εφαρμογές ρυθμίσεις και προσωρινά αρχεία. Στην Εξερεύνηση φαίνεται με Προβολή → Εμφάνιση → Κρυφά στοιχεία, στη Γραμμή εντολών με dir /a.",
          steps: [
            { t: "Στον φάκελό σου, δες τι φαίνεται με σκέτο dir", hint: ["dir"], check: function (s) { return H(s, /^dir\s*$/i); } },
            { t: "Δες και τα κρυφά", hint: ["dir /a"], check: function (s) { return s.flags.dirAll; } },
            { t: "Δες τα χαρακτηριστικά του AppData", hint: ["attrib AppData"], check: function (s) { return H(s, /^attrib\s+appdata/i); } },
            { t: "Μπες στο AppData\\Local και δες τι έχει", hint: ["cd AppData\\Local", "dir"], check: function (s) { return cwdIs(s, ["Users", USER, "AppData", "Local"]) && H(s, /^dir\b/i); } }
          ],
          asks: [
            { q: "Ποιος φάκελος φάνηκε μόνο με dir /a;", a: ["appdata"] },
            { q: "Το γράμμα του attrib που τον κάνει κρυφό", a: ["h", "+h"] },
            { q: "Ποιος φάκελος είναι μέσα στο AppData\\Local;", a: ["temp"] }
          ] },
        { id: "e6f", type: "quiz", tag: "Μέτριο", title: "Ψάξε σαν επαγγελματίας",
          desc: "Στο κουτί αναζήτησης της Εξερεύνησης μπορείς να γράψεις φίλτρα. Βρες ποιο φίλτρο κάνει κάθε δουλειά.",
          hint: "kind: = είδος, size: = μέγεθος, datemodified: = ημερομηνία αλλαγής, name: = όνομα, ext: = κατάληξη. Το * είναι η γνωστή μάσκα.",
          opts: ["kind:picture", "*.pdf", "size:>100MB", "datemodified:this week", "name:ergasia", "ext:.docx"],
          items: [
            { q: "Όλες οι εικόνες", a: "kind:picture" }, { q: "Όλα τα PDF", a: "*.pdf" }, { q: "Αρχεία πάνω από 100 MB", a: "size:>100MB" },
            { q: "Ό,τι άλλαξε αυτή την εβδομάδα", a: "datemodified:this week" }, { q: "Αρχεία με το «ergasia» στο όνομα", a: "name:ergasia" }, { q: "Μόνο έγγραφα Word", a: "ext:.docx" },
            { q: "Πού ανάβουν οι καταλήξεις στα Windows 11;", opts: ["Προβολή → Εμφάνιση → Επεκτάσεις ονομάτων αρχείων", "Ρυθμίσεις → Σύστημα → Οθόνη", "Δεξί κλικ → Ιδιότητες"], a: "Προβολή → Εμφάνιση → Επεκτάσεις ονομάτων αρχείων" }
          ] },
        { id: "e6g", type: "term", os: "windows", tag: "Μέτριο", title: "ZIP από τη Γραμμή εντολών",
          desc: "Τα Windows 10 και 11 έχουν το tar: -a -c φτιάχνει ZIP (create), -t δείχνει τι έχει μέσα, -x τα βγάζει (extract), -f λέει ποιο αρχείο, -C σε ποιον φάκελο. Ό,τι κάνει το «Αποστολή προς → Συμπιεσμένος φάκελος», από τη Γραμμή εντολών.",
          steps: [
            { t: "Συμπίεσε τον φάκελο Documents στο ergasies.zip", hint: ["tar -a -c -f ergasies.zip Documents"], check: function (s) { var r = node(s, ["ergasies.zip"]); return !!(r && r.n.zip) && s.flags.tarZip; } },
            { t: "Δες το μέγεθός του", hint: ["dir ergasies.zip"], check: function (s) { return H(s, /^dir\s+ergasies\.zip/i); } },
            { t: "Δες τι έχει μέσα", hint: ["tar -tf ergasies.zip"], check: function (s) { return s.flags.tarT; } },
            { t: "Βγάλ' τα σε νέο φάκελο Anoigma", hint: ["md Anoigma", "tar -xf ergasies.zip -C Anoigma"], check: function (s) { return !!node(s, ["Anoigma", "Documents", "sxolio.txt"]); } }
          ],
          asks: [
            { q: "Πόσα αρχεία έχει το ZIP;", num: 2 },
            { q: "Ποια παράμετρος του tar φτιάχνει (create);", a: ["-c", "c"] },
            { q: "Ποια βγάζει τα αρχεία (extract);", a: ["-x", "x"] }
          ] },
        { id: "e6h", type: "quiz", tag: "Μέτριο", title: "ZIP και 7-Zip: τι ισχύει;",
          desc: "Ερωτήσεις για τη συμπίεση αρχείων.",
          hint: "Η συμπίεση βρίσκει επαναλήψεις και τις γράφει πιο σύντομα. Ό,τι είναι ήδη συμπιεσμένο (jpg, mp3, mp4) δεν μικραίνει πολύ.",
          items: [
            { q: "Η συμπίεση ZIP χαλάει την ποιότητα των αρχείων;", opts: ["όχι, βγαίνουν ακριβώς ίδια", "ναι, λίγο"], a: "όχι, βγαίνουν ακριβώς ίδια", why: "Είναι συμπίεση χωρίς απώλειες." },
            { q: "Ποιο μικραίνει περισσότερο σε ZIP;", opts: ["ένα αρχείο κειμένου .txt", "μια φωτογραφία .jpg"], a: "ένα αρχείο κειμένου .txt", why: "Το .jpg είναι ήδη συμπιεσμένο." },
            { q: "Η μορφή .7z, σε σχέση με το .zip…", opts: ["συνήθως συμπιέζει περισσότερο", "συμπιέζει πάντα λιγότερο", "είναι το ίδιο"], a: "συνήθως συμπιέζει περισσότερο" },
            { q: "Τα Windows ανοίγουν ένα .zip χωρίς άλλο πρόγραμμα;", opts: ["ναι, σαν φάκελο", "όχι, θέλουν 7-Zip"], a: "ναι, σαν φάκελο" },
            { q: "Θέλεις ZIP με κωδικό πρόσβασης. Τι χρησιμοποιείς;", opts: ["7-Zip με κρυπτογράφηση AES-256", "Αποστολή προς → Συμπιεσμένος φάκελος", "δεν γίνεται"], a: "7-Zip με κρυπτογράφηση AES-256", why: "Η ενσωματωμένη συμπίεση των Windows δεν βάζει κωδικό." },
            { q: "Πώς ανοίγεις όλα τα αρχεία ενός ZIP στα Windows;", opts: ["δεξί κλικ → Εξαγωγή όλων", "διπλό κλικ → Διαγραφή"], a: "δεξί κλικ → Εξαγωγή όλων" }
          ] },
        { id: "e6i", type: "term", os: "windows", tag: "Μέτριο", title: "Εγκατάσταση με winget",
          desc: "Το winget είναι ο «διαχειριστής πακέτων» των Windows: βρίσκει, κατεβάζει από επίσημη πηγή και εγκαθιστά εφαρμογές με μία εντολή. Ό,τι το apt στο Linux, που θα δούμε αργότερα.",
          steps: [
            { t: "Ψάξε το 7-Zip", hint: ["winget search 7zip"], check: function (s) { return s.flags.wgSearch; } },
            { t: "Εγκατάστησέ το με το Id του", hint: ["winget install 7zip.7zip"], check: function (s) { return (s.flags.wgInstall || []).indexOf("7zip.7zip") >= 0; } },
            { t: "Δες ότι εγκαταστάθηκε", hint: ["winget list 7zip"], check: function (s) { return s.flags.wgList; } },
            { t: "Δες τα αρχεία του στο Program Files", hint: ['dir "C:\\Program Files\\7-Zip"'], check: function (s) { return H(s, /^dir\s+"?c:\\program files\\7-zip/i); } }
          ],
          asks: [
            { q: "Η έκδοση του 7-Zip", a: ["24.08"] },
            { q: "Το Id του πακέτου", a: ["7zip.7zip"] },
            { q: "Ποιο παράθυρο θα ζητούσε άδεια στα αληθινά Windows;", a: [/uac|ελεγχος λογαριασμου/] }
          ] },
        { id: "e6j", type: "term", os: "windows", tag: "Μέτριο", title: "Ενημερώσεις και απεγκατάσταση",
          desc: "Οι παλιές εκδόσεις έχουν κενά ασφαλείας. Το winget upgrade δείχνει ποιες εφαρμογές έχουν νεότερη έκδοση και το winget upgrade --all τις ενημερώνει όλες. Το winget uninstall σβήνει μια εφαρμογή σωστά (όχι σβήνοντας τον φάκελό της!).",
          steps: [
            { t: "Δες ποιες εφαρμογές έχουν ενημέρωση", hint: ["winget upgrade"], check: function (s) { return s.flags.wgUpgradeList; } },
            { t: "Ενημέρωσέ τες όλες", hint: ["winget upgrade --all"], check: function (s) { return s.flags.wgUpgrade && !s.apps.some(function (x) { return x[3]; }); } },
            { t: "Εγκατάστησε το VLC", hint: ["winget install VideoLAN.VLC"], check: function (s) { return (s.flags.wgInstall || []).indexOf("VideoLAN.VLC") >= 0; } },
            { t: "Απεγκατάστησέ το", hint: ["winget uninstall VideoLAN.VLC"], check: function (s) { return (s.flags.wgUninstall || []).indexOf("VideoLAN.VLC") >= 0; } }
          ],
          asks: [
            { q: "Πόσες ενημερώσεις ήταν διαθέσιμες;", num: 3 },
            { q: "Σε ποια έκδοση πήγε το Visual Studio Code;", a: ["1.95.2"] }
          ] },
        { id: "e6k", type: "quiz", tag: "Εύκολο", title: "Ασφάλεια Windows",
          desc: "Μικρές αποφάσεις που κρατούν τον υπολογιστή ασφαλή.",
          hint: "Ασφάλεια Windows = Microsoft Defender (antivirus) + Τείχος προστασίας. Και οι ενημερώσεις κλείνουν «τρύπες».",
          items: [
            { q: "Από πού κατεβάζεις ένα πρόγραμμα με ασφάλεια;", opts: ["από την επίσημη σελίδα, το Microsoft Store ή με winget", "από όποιο site βγει πρώτο", "από συνημμένο σε email"], a: "από την επίσημη σελίδα, το Microsoft Store ή με winget" },
            { q: "Τι κάνει το Τείχος προστασίας (firewall);", opts: ["ελέγχει ποιες συνδέσεις δικτύου επιτρέπονται", "σβήνει ιούς", "επιταχύνει το Internet"], a: "ελέγχει ποιες συνδέσεις δικτύου επιτρέπονται" },
            { q: "Ποιο antivirus έχουν ενσωματωμένο τα Windows;", opts: ["Microsoft Defender", "7-Zip", "Windows Update"], a: "Microsoft Defender" },
            { q: "Γιατί χρειάζονται οι ενημερώσεις (Windows Update);", opts: ["κλείνουν κενά ασφαλείας", "αλλάζουν μόνο την εμφάνιση", "δεν χρειάζονται"], a: "κλείνουν κενά ασφαλείας" },
            { q: "Πετάγεται παράθυρο UAC για πρόγραμμα που ΔΕΝ ξεκίνησες εσύ. Τι κάνεις;", opts: ["πατάς Όχι", "πατάς Ναι για να φύγει"], a: "πατάς Όχι", why: "Κάτι προσπαθεί να αλλάξει το σύστημα χωρίς να το ζητήσεις." },
            { q: "Πού κάνεις γρήγορη σάρωση για ιούς;", opts: ["Ασφάλεια Windows → Προστασία από ιούς και απειλές", "Πίνακας ελέγχου → Ήχος"], a: "Ασφάλεια Windows → Προστασία από ιούς και απειλές" }
          ] },
        { id: "e6l", type: "term", os: "windows", tag: "Ο στόχος", title: "Οργάνωσε, συμπίεσε, παράδωσε",
          desc: "Το παραδοτέο της ημέρας: φάκελος Ergasia6 με υποφακέλους Keimena και Eikones, τα σωστά αρχεία στη θέση τους, και όλα μαζί σε ένα Ergasia6.zip.",
          steps: [
            { t: "Φτιάξε τον Ergasia6 με τους Keimena και Eikones", hint: ["md Ergasia6\\Keimena Ergasia6\\Eikones"], check: function (s) { return isDir(s, ["Ergasia6", "Keimena"]) && isDir(s, ["Ergasia6", "Eikones"]); } },
            { t: "Βάλε στα Keimena το ergasia.txt και όλα τα .txt των Documents", hint: ["copy Desktop\\ergasia.txt Ergasia6\\Keimena", "copy Documents\\*.txt Ergasia6\\Keimena"], check: function (s) { return ["ergasia.txt", "sxolio.txt", "programma.txt"].every(function (f) { return node(s, ["Ergasia6", "Keimena", f]); }); } },
            { t: "Βάλε στα Eikones την εικόνα από τις Εικόνες", hint: ["copy Pictures\\diakopes.png Ergasia6\\Eikones"], check: function (s) { return !!node(s, ["Ergasia6", "Eikones", "diakopes.png"]); } },
            { t: "Δες το δέντρο με τα αρχεία", hint: ["tree Ergasia6 /f"], check: function (s) { return H(s, /^tree\s+ergasia6\b.*\/f/i); } },
            { t: "Φτιάξε το Ergasia6.zip και δες τι έχει μέσα", hint: ["tar -a -c -f Ergasia6.zip Ergasia6", "tar -tf Ergasia6.zip"], check: function (s) { var r = node(s, ["Ergasia6.zip"]); return !!(r && r.n.zip && r.n.zip.some(function (e) { return /eikones\/diakopes\.png$/i.test(e[0]); })) && s.flags.tarT; } }
          ],
          asks: [
            { q: "Πόσα αρχεία (όχι φάκελοι) έχει το Ergasia6.zip;", a: function (s) { var r = node(s, ["Ergasia6.zip"]); return r && r.n.zip ? [String(r.n.zip.filter(function (e) { return e[1]; }).length)] : ["4"]; } },
            { q: "Ποια εντολή δείχνει τι έχει μέσα ένα ZIP;", a: [/^tar\s+-?\w*t/] }
          ] }
      ]
    },
    {
      id: "e7", num: 7, title: "Συντήρηση, βλάβες και βελτιστοποίηση Windows", short: "Βλάβες · ΤΝ", date: "2026-12-01",
      ex: [
        { id: "e7a", type: "quiz", tag: "Εύκολο", title: "Σύμπτωμα → πιθανή αιτία",
          desc: "Ο τεχνικός ξεκινά από αυτό που βλέπει ο χρήστης. Για κάθε σύμπτωμα διάλεξε την πιο πιθανή αιτία.",
          hint: "Συσκευή που δεν δουλεύει → οδηγός. Παράθυρα που ανοίγουν μόνα τους → κακόβουλο. Αργό ξεκίνημα → εκκίνηση.",
          opts: ["οδηγός συσκευής", "κακόβουλο λογισμικό", "γεμάτος δίσκος", "πολλές εφαρμογές εκκίνησης", "κατεστραμμένα αρχεία συστήματος", "ενημέρωση που δεν ολοκληρώθηκε"],
          items: [
            { q: "Ο εκτυπωτής δεν τυπώνει μετά τη σύνδεση σε νέο υπολογιστή", a: "οδηγός συσκευής" },
            { q: "Ανοίγουν μόνα τους παράθυρα με διαφημίσεις", a: "κακόβουλο λογισμικό" },
            { q: "Δεν αποθηκεύονται αρχεία και ο δίσκος C: φαίνεται κόκκινος", a: "γεμάτος δίσκος" },
            { q: "Ο υπολογιστής κάνει 5 λεπτά να ανοίξει", a: "πολλές εφαρμογές εκκίνησης" },
            { q: "Μπλε οθόνη, και το sfc βρίσκει προβλήματα", a: "κατεστραμμένα αρχεία συστήματος" },
            { q: "Σε κάθε εκκίνηση γράφει «Αναίρεση αλλαγών…»", a: "ενημέρωση που δεν ολοκληρώθηκε" }
          ] },
        { id: "e7b", type: "quiz", tag: "Εύκολο", title: "Πρόβλημα → εργαλείο",
          desc: "Για κάθε πρόβλημα, ποιο εργαλείο των Windows ανοίγεις πρώτο;",
          hint: "Εφαρμογές → Διαχείριση Εργασιών. Συσκευές → Διαχείριση Συσκευών. «Τι έγινε;» → Προβολή συμβάντων. «Γύρνα πίσω» → Επαναφορά Συστήματος.",
          opts: ["Διαχείριση Εργασιών", "Διαχείριση Συσκευών", "Προβολή συμβάντων", "Επαναφορά Συστήματος", "Ασφαλής λειτουργία", "Εκκαθάριση δίσκου"],
          items: [
            { q: "Κλείσε μια εφαρμογή που «δεν αποκρίνεται»", a: "Διαχείριση Εργασιών" },
            { q: "Μια συσκευή έχει κίτρινο θαυμαστικό", a: "Διαχείριση Συσκευών" },
            { q: "Μάθε τι έγινε λίγο πριν από μια μπλε οθόνη", a: "Προβολή συμβάντων" },
            { q: "Γύρνα το σύστημα όπως ήταν χθες, πριν από μια κακή εγκατάσταση", a: "Επαναφορά Συστήματος" },
            { q: "Τα Windows κολλάνε στην εκκίνηση: ξεκίνα με τα ελάχιστα", a: "Ασφαλής λειτουργία" },
            { q: "Ελευθέρωσε χώρο από προσωρινά αρχεία", a: "Εκκαθάριση δίσκου" },
            { q: "Σταμάτα εφαρμογές που ανοίγουν μόνες τους με τα Windows", a: "Διαχείριση Εργασιών", why: "Καρτέλα «Εκκίνηση» (Startup apps)." }
          ] },
        { id: "e7c", type: "term", os: "windows", tag: "Εύκολο", title: "Σταθμός 1: κολλάει μια εφαρμογή",
          desc: "Ο χρήστης λέει «πάγωσε το παιχνίδι και δεν κλείνει». Βρες ποια διεργασία δεν αποκρίνεται και κλείσ' την.",
          steps: [
            { t: "Βρες ποια διεργασία δεν αποκρίνεται", hint: ['tasklist /fi "status eq not responding"'], check: function (s) { return s.flags.foundStuck; } },
            { t: "Προσπάθησε να την κλείσεις κανονικά", hint: ["taskkill /im paixnidi.exe"], check: function (s) { return H(s, /^taskkill\b(?!.*\/f).*paixnidi/i); } },
            { t: "Κλείσ' την αναγκαστικά", hint: ["taskkill /im paixnidi.exe /f"], check: function (s) { return !procNamed(s, "paixnidi.exe"); } },
            { t: "Άνοιξε και τη Διαχείριση Εργασιών", hint: ["start taskmgr"], check: function (s) { return procNamed(s, "taskmgr.exe"); } }
          ],
          asks: [
            { q: "Ποια εφαρμογή δεν αποκρινόταν;", a: ["paixnidi.exe", "paixnidi"] },
            { q: "Ποια παράμετρος χρειάστηκε για να κλείσει;", a: ["/f"] },
            { q: "Η συντόμευση που ανοίγει κατευθείαν τη Διαχείριση Εργασιών", a: [/ctrl\W*shift\W*esc/] }
          ] },
        { id: "e7d", type: "term", os: "windows", tag: "Μέτριο", title: "Σταθμός 2: αργεί να ανοίξει",
          desc: "«Κάνει 5 λεπτά να ανοίξει!» Δες πότε ξεκίνησε το σύστημα και ποια προγράμματα ανοίγουν μόνα τους μαζί του. Κάθε τέτοιο πρόγραμμα καθυστερεί την εκκίνηση.",
          steps: [
            { t: "Δες πότε ξεκίνησε το σύστημα", hint: ['systeminfo | find "Boot Time"'], check: function (s) { return H(s, /^systeminfo\b.*\|\s*find\b.*boot/i); } },
            { t: "Δες ποια προγράμματα ξεκινούν μαζί με τα Windows", hint: ["wmic startup get caption,command"], check: function (s) { return s.flags.wmicStartup; } },
            { t: "Άνοιξε τη Διαχείριση Εργασιών (εκεί τα απενεργοποιείς)", hint: ["start taskmgr"], check: function (s) { return procNamed(s, "taskmgr.exe"); } }
          ],
          asks: [
            { q: "Πόσα προγράμματα ξεκινούν μαζί με τα Windows;", num: 5 },
            { q: "Ποιο από αυτά ΔΕΝ πρέπει να απενεργοποιήσεις;", a: ["securityhealth", /security/] },
            { q: "Σε ποια καρτέλα της Διαχείρισης Εργασιών τα απενεργοποιείς;", a: [/εκκινηση|startup/] }
          ] },
        { id: "e7e", type: "term", os: "windows", tag: "Μέτριο", title: "Σταθμός 3: γέμισε ο δίσκος",
          desc: "«Δεν με αφήνει να αποθηκεύσω!» Μέτρησε τον ελεύθερο χώρο, σβήσε τα προσωρινά αρχεία του %TEMP% και ξαναμέτρησε. Ό,τι κάνει η Εκκαθάριση δίσκου, με το χέρι.",
          steps: [
            { t: "Δες πόσος χώρος είναι ελεύθερος", hint: ["wmic logicaldisk get caption,freespace,size"], check: function (s) { return markOnce(s, "_e7a", !!s.diskChecks); } },
            { t: "Δες τα προσωρινά αρχεία", hint: ["dir %TEMP%"], check: function (s) { return H(s, /^dir\s+%temp%/i); } },
            { t: "Σβήσ' τα όλα", hint: ["del /q %TEMP%\\*"], check: function (s) { return s.flags.lockDenied && s.free > DISK_FREE; } },
            { t: "Ξαναμέτρησε τον ελεύθερο χώρο", hint: ["wmic logicaldisk get caption,freespace,size"], check: function (s) { return s.diskChecks >= 2 && s.free > DISK_FREE; } }
          ],
          asks: [
            { q: "Πόσα GB ήταν ελεύθερα στην αρχή;", num: 17.5 },
            { q: "Πόσα αρχεία ΔΕΝ σβήστηκαν;", num: 2 },
            { q: "Γιατί δεν σβήστηκαν;", a: [/χρησιμοποι|ανοιχτ|σε χρηση|used|another process|προγραμμα/] }
          ] },
        { id: "e7f", type: "term", os: "windows", tag: "Μέτριο", title: "Σταθμός 4: δεν έχει ήχο",
          desc: "«Δεν ακούγεται τίποτα!» Το ηχείο είναι συνδεδεμένο. Έλεγξε τον οδηγό της κάρτας ήχου και την υπηρεσία Windows Audio (audiosrv).",
          steps: [
            { t: "Βρες τον οδηγό ήχου", hint: ['driverquery | find "Audio"'], check: function (s) { return H(s, /^driverquery\b.*\|\s*find\b.*audio/i); } },
            { t: "Δες την κατάσταση της υπηρεσίας ήχου", hint: ["sc query audiosrv"], check: function (s) { return s.flags.sc_audiosrv; } },
            { t: "Προσπάθησε να την ξεκινήσεις", hint: ["net start audiosrv"], check: function (s) { return s.flags.svcDenied; } },
            { t: "Άνοιξε τη Διαχείριση Συσκευών", hint: ["devmgmt.msc"], check: function (s) { return s.flags["tool_devmgmt.msc"]; } }
          ],
          asks: [
            { q: "Σε ποια κατάσταση είναι η υπηρεσία ήχου; (στα αγγλικά)", a: ["stopped"] },
            { q: "Ποια εταιρεία έφτιαξε τον οδηγό ήχου;", a: ["realtek"] },
            { q: "Τι χρειάζεται για να την ξεκινήσεις;", a: [/διαχειρ|admin/] }
          ] },
        { id: "e7g", type: "quiz", tag: "Μέτριο", title: "Διαβάζοντας την Προβολή συμβάντων",
          desc: "Η Προβολή συμβάντων (eventvwr) είναι το «ημερολόγιο» των Windows: ό,τι έγινε, με ώρα, πηγή και αναγνωριστικό. Μάθε να διαβάζεις τα πιο συνηθισμένα.",
          hint: "Επίπεδα από το πιο σοβαρό: Κρίσιμο → Σφάλμα → Προειδοποίηση → Πληροφορίες.",
          items: [
            { q: "Ποιο επίπεδο είναι το πιο σοβαρό;", opts: ["Κρίσιμο", "Σφάλμα", "Προειδοποίηση", "Πληροφορίες"], a: "Κρίσιμο" },
            { q: "Kernel-Power, αναγνωριστικό 41: «Το σύστημα επανεκκινήθηκε χωρίς να τερματιστεί σωστά»", opts: ["κόπηκε το ρεύμα ή κόλλησε και κλείστηκε από το κουμπί", "ολοκληρώθηκε κανονικά μια ενημέρωση", "συνδέθηκε νέο ποντίκι"], a: "κόπηκε το ρεύμα ή κόλλησε και κλείστηκε από το κουμπί" },
            { q: "Disk, αναγνωριστικό 7: «Η συσκευή έχει κατεστραμμένο μπλοκ»", opts: ["ο δίσκος αρχίζει να χαλάει: αντίγραφο ασφαλείας τώρα!", "γέμισε ο δίσκος", "λείπει ο οδηγός ήχου"], a: "ο δίσκος αρχίζει να χαλάει: αντίγραφο ασφαλείας τώρα!" },
            { q: "Πού βρίσκεις τα σφάλματα των εφαρμογών;", opts: ["Αρχεία καταγραφής των Windows → Εφαρμογή", "Αρχεία καταγραφής των Windows → Ασφάλεια", "Αρχεία καταγραφής των Windows → Εγκατάσταση"], a: "Αρχεία καταγραφής των Windows → Εφαρμογή" },
            { q: "Μία Προειδοποίηση μία φορά τον μήνα…", opts: ["συνήθως δεν είναι ανησυχητική", "θέλει αμέσως επανεγκατάσταση"], a: "συνήθως δεν είναι ανησυχητική", why: "Μετρά αν επαναλαμβάνεται και αν συμπίπτει με τη βλάβη." }
          ] },
        { id: "e7h", type: "term", os: "windows", tag: "Εύκολο", title: "Σχέδιο τροφοδοσίας",
          desc: "Το σχέδιο τροφοδοσίας ορίζει αν ο υπολογιστής «τρέχει» στο φουλ ή κάνει οικονομία. Ισορροπημένο είναι το συνηθισμένο, Υψηλές επιδόσεις για βαριά δουλειά, Εξοικονόμηση για τη μπαταρία του φορητού.",
          steps: [
            { t: "Δες τα σχέδια και ποιο είναι ενεργό (*)", hint: ["powercfg /list"], check: function (s) { return s.flags.pcList; } },
            { t: "Ενεργοποίησε τις Υψηλές επιδόσεις", hint: ["powercfg /setactive SCHEME_MIN"], check: function (s) { return s.flags.pcSet === "High performance"; } },
            { t: "Έλεγξε ποιο είναι τώρα ενεργό", hint: ["powercfg /getactivescheme"], check: function (s) { return s.flags.pcGet && s.flags.pcSet; } }
          ],
          asks: [
            { q: "Ποιο σχέδιο ήταν ενεργό στην αρχή; (στα αγγλικά)", a: ["balanced"] },
            { q: "Το «ψευδώνυμο» του High performance", a: ["scheme_min"] },
            { q: "Σε φορητό, ποιο σχέδιο κρατά περισσότερο τη μπαταρία; (στα αγγλικά)", a: ["power saver", "powersaver"] }
          ] },
        { id: "e7i", type: "term", os: "windows", tag: "Μέτριο", title: "Τα εργαλεία της «βαριάς» επισκευής",
          desc: "Όταν τα απλά δεν φτάνουν: sfc (αρχεία συστήματος), chkdsk (δίσκος), msconfig (Ασφαλής εκκίνηση), rstrui (Επαναφορά Συστήματος) και shutdown /r /o (επανεκκίνηση στις επιλογές για προχωρημένους).",
          steps: [
            { t: "Δοκίμασε τον έλεγχο αρχείων συστήματος και δίσκου", hint: ["sfc /scannow", "chkdsk"], check: function (s) { return s.flags.sfc && s.flags.chkdsk; } },
            { t: "Άνοιξε τη Ρύθμιση συστήματος", hint: ["msconfig"], check: function (s) { return s.flags.tool_msconfig; } },
            { t: "Άνοιξε την Επαναφορά Συστήματος", hint: ["rstrui"], check: function (s) { return s.flags.tool_rstrui; } },
            { t: "Ζήτα επανεκκίνηση στις επιλογές για προχωρημένους", hint: ["shutdown /r /o"], check: function (s) { return H(s, /^shutdown\b.*\/o/i); } }
          ],
          asks: [
            { q: "Τι χρειάζονται και το sfc και το chkdsk;", a: [/διαχειρ|admin/] },
            { q: "Σε ποια καρτέλα του msconfig είναι η Ασφαλής εκκίνηση;", a: [/εκκινηση|boot/] },
            { q: "Σβήνει η Επαναφορά Συστήματος τα προσωπικά σου αρχεία; (ναι / όχι)", a: ["οχι", "oxi", "no"] }
          ] },
        { id: "e7j", type: "quiz", tag: "Μέτριο", title: "Η ΤΝ ως βοηθός του τεχνικού",
          desc: "Ένα chatbot (ChatGPT, Copilot, Claude…) βοηθά πολύ στη διάγνωση, αν ρωτάς σωστά και ελέγχεις την απάντηση.",
          hint: "Καλή ερώτηση = έκδοση Windows + τι ακριβώς γίνεται + το μήνυμα σφάλματος + τι άλλαξε πριν. Και ποτέ μην τρέχεις εντολή που δεν καταλαβαίνεις.",
          items: [
            { q: "Ποια ερώτηση θα φέρει την πιο χρήσιμη απάντηση;", opts: ["«Windows 11: το Word κλείνει μόλις ανοίξω .docx, με σφάλμα 0xc0000142. Τι να ελέγξω;»", "«Δεν δουλεύει το Word, βοήθεια»", "«Τι έχει ο υπολογιστής μου;»"], a: "«Windows 11: το Word κλείνει μόλις ανοίξω .docx, με σφάλμα 0xc0000142. Τι να ελέγξω;»" },
            { q: "Η ΤΝ προτείνει μια εντολή που δεν καταλαβαίνεις. Τι κάνεις;", opts: ["ρωτάς τι κάνει κάθε κομμάτι και ελέγχεις πριν την τρέξεις", "την τρέχεις αμέσως ως διαχειριστής"], a: "ρωτάς τι κάνει κάθε κομμάτι και ελέγχεις πριν την τρέξεις" },
            { q: "Τι ΔΕΝ γράφεις ποτέ σε ένα chatbot;", opts: ["κωδικούς πρόσβασης και προσωπικά δεδομένα", "το μήνυμα σφάλματος", "την έκδοση των Windows"], a: "κωδικούς πρόσβασης και προσωπικά δεδομένα" },
            { q: "Η ΤΝ λέει «τρέξε format C: για να φύγει ο ιός».", opts: ["σταματάς: σβήνει όλο τον δίσκο", "το κάνεις, αφού το είπε"], a: "σταματάς: σβήνει όλο τον δίσκο" },
            { q: "Η απάντηση αναφέρει μενού που δεν υπάρχει στα δικά σου Windows.", opts: ["μπορεί να μιλά για άλλη έκδοση ή να «επινοεί»: ελέγχεις σε επίσημη πηγή", "τα Windows σου είναι χαλασμένα"], a: "μπορεί να μιλά για άλλη έκδοση ή να «επινοεί»: ελέγχεις σε επίσημη πηγή" },
            { q: "Ποια πληροφορία βοηθά περισσότερο την ΤΝ;", opts: ["η έκδοση των Windows (winver) και τι άλλαξε πριν τη βλάβη", "το χρώμα της ταπετσαρίας"], a: "η έκδοση των Windows (winver) και τι άλλαξε πριν τη βλάβη" }
          ] },
        { id: "e7k", type: "term", os: "windows", tag: "Ο στόχος", title: "Δελτία βλάβης",
          desc: "Το παραδοτέο: δύο δελτία βλάβης για δύο σταθμούς, σε αρχεία κειμένου μέσα στον φάκελο Deltia. Κάθε δελτίο έχει τέσσερις γραμμές: Σύμπτωμα:, Αιτία:, Εργαλείο:, Λύση:.",
          steps: [
            { t: "Φτιάξε τον φάκελο Deltia", hint: ["md Deltia"], check: function (s) { return isDir(s, ["Deltia"]); } },
            { t: "Γράψε το 1ο δελτίο (π.χ. για τον σταθμό 2) στο deltio1.txt", hint: ["echo Σύμπτωμα: κάνει 5 λεπτά να ανοίξει > Deltia\\deltio1.txt", "echo Αιτία: 5 προγράμματα ξεκινούν μαζί με τα Windows >> Deltia\\deltio1.txt", "echo Εργαλείο: wmic startup, Διαχείριση Εργασιών - Εκκίνηση >> Deltia\\deltio1.txt", "echo Λύση: απενεργοποίηση Spotify, Discord, Teams >> Deltia\\deltio1.txt"], check: function (s) { return deltio(s, "deltio1.txt"); } },
            { t: "Γράψε το 2ο δελτίο για άλλον σταθμό στο deltio2.txt", hint: ["echo Σύμπτωμα: ... > Deltia\\deltio2.txt", "echo Αιτία: ... >> Deltia\\deltio2.txt", "echo Εργαλείο: ... >> Deltia\\deltio2.txt", "echo Λύση: ... >> Deltia\\deltio2.txt"], check: function (s) { return deltio(s, "deltio2.txt"); } },
            { t: "Δες και τα δύο", hint: ["type Deltia\\deltio1.txt", "type Deltia\\deltio2.txt"], check: function (s) { return H(s, /^type\s+.*deltio1/i) && H(s, /^type\s+.*deltio2/i); } }
          ],
          asks: [
            { q: "Πόσες γραμμές έχει κάθε δελτίο;", num: 4 },
            { q: "Με ποιο σύμβολο ΠΡΟΣΘΕΤΕΙΣ γραμμή στο τέλος ενός αρχείου;", a: [">>"] }
          ] }
      ]
    },
    {
      id: "e8", num: 8, title: "VirtualBox και Ubuntu (προσομοίωση)", short: "VirtualBox · Ubuntu", date: "2026-12-08",
      ex: [
        { id: "e8a", type: "quiz", tag: "Εύκολο", title: "Host, guest και hypervisor",
          desc: "Μια εικονική μηχανή (VM) είναι ένας «υπολογιστής μέσα στον υπολογιστή». Αντιστοίχισε κάθε περιγραφή με τον σωστό όρο.",
          hint: "Host = ο αληθινός υπολογιστής. Guest = το ΛΣ μέσα στη VM. Hypervisor = το πρόγραμμα που τα «μοιράζει» (το VirtualBox).",
          opts: ["host", "guest", "hypervisor", "εικονική μηχανή (VM)", "εικονικός δίσκος (VDI)", "snapshot"],
          items: [
            { q: "Ο αληθινός υπολογιστής του εργαστηρίου, με τα Windows του", a: "host" },
            { q: "Το Ubuntu που τρέχει μέσα σε ένα παράθυρο", a: "guest" },
            { q: "Το πρόγραμμα που μοιράζει CPU, RAM και δίσκο στις VM (π.χ. VirtualBox)", a: "hypervisor" },
            { q: "Ένας ολόκληρος «υπολογιστής» φτιαγμένος από λογισμικό", a: "εικονική μηχανή (VM)" },
            { q: "Ένα αρχείο του host που η VM το βλέπει σαν σκληρό δίσκο", a: "εικονικός δίσκος (VDI)" },
            { q: "Η «φωτογραφία» της VM σε μια στιγμή, για να γυρίσεις εκεί αργότερα", a: "snapshot" }
          ] },
        { id: "e8vm", type: "vm", preset: "fresh", tag: "Ο στόχος", title: "💻 Η πρώτη σου VM",
          desc: "Ένας «υπολογιστής μέσα στον υπολογιστή», στο site: VirtualBox πάνω σε ένα παλιό PC του εργαστηρίου (8 GB RAM, 4 πυρήνες). Φτιάξε μια εικονική μηχανή, εγκατάστησε το Ubuntu και ετοίμασέ τη για δουλειά. Όλα με κλικ, όπως στο αληθινό VirtualBox.",
          missions: [
            { t: "Δες τι «υλικό» έχει ο host", hint: "Αριστερά, πάνω-πάνω: 🧰 Tools. Host = ο αληθινός υπολογιστής πάνω στον οποίο τρέχει το VirtualBox.", check: function (st) { return st.flags.hostSeen; } },
            { t: "Νέα VM με το ISO του Ubuntu και «Skip Unattended Installation»", hint: "✨ New → όνομα (π.χ. Ubuntu) → ISO Image: ubuntu-24.04.1-desktop-amd64.iso → τσέκαρε Skip Unattended Installation.", check: function (st) { return st.vms.some(function (v) { return v.iso === "ubuntu" && v.skip; }); } },
            { t: "RAM και επεξεργαστές στο «πράσινο»: τουλάχιστον 2048 MB, το πολύ τα μισά του host", hint: "4096 MB και 2 CPUs. Αν την έφτιαξες αλλιώς: ⚙️ Settings → System (με τη VM κλειστή).", check: function (st) { return st.vms.some(function (v) { return v.iso === "ubuntu" && v.ram >= 2048 && v.ram <= st.host.ram / 2 && v.cpus <= st.host.cpus / 2; }); } },
            { t: "Δίσκος VDI τουλάχιστον 25 GB, δυναμικός", hint: "Create a Virtual Hard Disk Now · 25 GB · ΧΩΡΙΣ «Pre-allocate Full Size».", check: function (st) { return st.vms.some(function (v) { return v.disk >= 25 && !v.prealloc; }); } },
            { t: "Εγκατάσταση του Ubuntu, βήμα-βήμα", hint: "▶ Start → Try or Install Ubuntu → Επόμενο σε κάθε βήμα. Στον δίσκο «Διαγραφή δίσκου»: σβήνει μόνο τον ΕΙΚΟΝΙΚΟ δίσκο. Γράψε κάπου τον κωδικό σου!", check: function (st) { return st.vms.some(function (v) { return v.phase === "installed" && v.acct && v.acct.user !== "vboxuser"; }); } },
            { t: "Σύνδεση στο Ubuntu με τον χρήστη σου", hint: "Μετά την «Επανεκκίνηση τώρα»: ο κωδικός που έδωσες στο βήμα «Λογαριασμός».", check: function (st) { return st.flags.loggedIn; } },
            { t: "Guest Additions: η οθόνη να γεμίζει το παράθυρο", hint: "Στο παράθυρο της VM: Devices → Insert Guest Additions CD image… → Αρχεία → 💿 VBox_GAs → Εκτέλεση λογισμικού → κωδικός → επανεκκίνηση (μενού πάνω δεξιά).", check: function (st) { return st.vms.some(function (v) { return v.ga; }); } },
            { t: "Κοινό πρόχειρο: Bidirectional", hint: "Στο παράθυρο της VM: Devices → Shared Clipboard → Bidirectional.", check: function (st) { return st.vms.some(function (v) { return v.ga && v.clip === "Bidirectional"; }); } },
            { t: "Snapshot «Καθαρή εγκατάσταση»", hint: "Machine → Take Snapshot… (ή στο Manager: 📸 Snapshots → Take).", check: function (st) { return st.vms.some(function (v) { return v.phase === "installed" && v.snaps.some(function (s) { return /καθαρ/.test(norm(s.name)); }); }); } }
          ],
          asks: [
            { q: "Πόση μνήμη δείχνει το Ubuntu (Ρυθμίσεις → Σχετικά), σε GiB;", a: function (st) { var v = vmInst(st); return v ? [window.VMSIM.api.gib(v.ram)] : []; } },
            { q: "Πόσους επεξεργαστές βλέπει το Ubuntu; (το «× N»)", a: function (st) { var v = vmInst(st); return v ? [String(v.cpus)] : []; } },
            { q: "Το «Μοντέλο υλικού» στα Σχετικά", a: [/virtualbox/] }
          ] },
        { id: "e8snap", type: "vm", preset: "snap", tag: "Μέτριο", title: "📸 Σπάσε και σώσε",
          desc: "Ο Άρης βρήκε ένα script που «επιταχύνει» το Ubuntu. Πριν το δοκιμάσεις, πάρε snapshot. Μετά χάλασέ τη, σώσ' τη και δες τι χάνεται στην επαναφορά. Ο κωδικός είναι owl.",
          missions: [
            { t: "Ξεκίνα τη VM «Ubuntu · Πειράματα» και συνδέσου (κωδικός: owl)", hint: "▶ Start → owl → Enter.", check: function (st) { return st.flags.loggedIn; } },
            { t: "Πάρε snapshot με όνομα «Πριν το πείραμα»", hint: "Στο παράθυρο της VM: Machine → Take Snapshot…", check: function (st) { return st.vms[0].snaps.some(function (s) { return /πειραμα/.test(norm(s.name)); }); } },
            { t: "Μετά το snapshot: φτιάξε στα Έγγραφα το αρχείο ergasia.txt", hint: "Αρχεία → Έγγραφα → ⋮ → Νέο κενό έγγραφο… → ergasia.txt", check: function (st) { return /ergasia/.test(st.flags.docAfterSnap || ""); } },
            { t: "Διάβασε ΠΡΩΤΑ τι κάνει το script του Άρη", hint: "Το script είναι στην Επιφάνεια εργασίας: κλείσε τα παράθυρα και θα το δεις πάνω δεξιά στην ταπετσαρία (ή 📁 Αρχεία → Επιφάνεια εργασίας). Διπλό κλικ στο katharisma_tou_ari.sh → «Εμφάνιση».", check: function (st) { return st.flags.shRead; } },
            { t: "Τρέξ' το (ναι, θα χαλάσει τη VM!)", hint: "Διπλό κλικ στο script → «Εκτέλεση» → κωδικός. Μετά Επανεκκίνηση: τι βλέπεις;", check: function (st) { return st.flags.broke; } },
            { t: "Σώσε τη VM: επαναφορά στο snapshot και σύνδεση", hint: "Machine → Power Off → στο Manager: 📸 Snapshots → «Πριν το πείραμα» → Restore → ▶ Start → owl.", check: function (st) { return st.flags.restored && st.flags.loginAfterRestore; } }
          ],
          asks: [
            { q: "Ποιον φάκελο σβήνει πρώτο το script; (άνοιξέ το με «Εμφάνιση», όχι «Εκτέλεση»)", a: ["/boot", "boot"] },
            { q: "Υπάρχει το ergasia.txt μετά την επαναφορά; (ναι / όχι)", a: ["οχι", "oxi", "no"] },
            { q: "Άρα, είναι το snapshot αντίγραφο ασφαλείας; (ναι / όχι)", a: ["οχι", "oxi", "no"] }
          ] },
        { id: "e8clone", type: "vm", preset: "clone", tag: "Μέτριο", title: "🐑 Κλώνος και .ova",
          desc: "Η Μαρία ξεκινά στην Pixel Owl και θέλει μια VM ίδια με του Άρη. Δύο τρόποι: κλώνος στο ίδιο PC, ή εξαγωγή σε ένα αρχείο .ova που ανοίγει σε οποιοδήποτε VirtualBox.",
          missions: [
            { t: "Πλήρης κλώνος (Full clone) της VM του Άρη, με όνομα που περιέχει «Maria», και νέες MAC", hint: "Διάλεξε τη VM → 🐑 Clone → όνομα π.χ. «Ubuntu · Maria» → MAC Address Policy: Generate new… → Full clone → Finish.", check: function (st) { return st.vms.some(function (v) { return v.clonedFrom && /maria|μαρια/.test(norm(v.name)) && v.ctype === "full" && v.macNew; }); } },
            { t: "Ξεκίνα τον κλώνο και συνδέσου", hint: "Ο κλώνος έχει ό,τι είχε ο αρχικός: τον ίδιο χρήστη και τον ίδιο κωδικό (owl).", check: function (st) { return !!st.flags.loginClone; } },
            { t: "Σύγκρινε τη MAC του αρχικού και του κλώνου", hint: "Για καθεμία: ⚙️ Settings → Network → MAC Address (ή δες τη στις λεπτομέρειες, δεξιά).", check: function (st) { var seen = st.flags.macSeen || []; return seen.length >= 2 && st.vms.some(function (v) { return v.clonedFrom && seen.indexOf(v.name) >= 0; }); } },
            { t: "Εξαγωγή της VM του Άρη σε .ova", hint: "Διάλεξε τη VM του Άρη → File → Export Appliance… → Finish.", check: function (st) { return !!st.flags.exported; } },
            { t: "Εισαγωγή του .ova ως νέα VM", hint: "File → Import Appliance… → το .ova → Finish.", check: function (st) { return !!st.flags.imported; } }
          ],
          asks: [
            { q: "Με ποιον κωδικό μπήκες στον κλώνο;", a: ["owl"] },
            { q: "Ποιο αρχείο υπήρχε στα Έγγραφα του κλώνου;", a: [/project_kastro/] },
            { q: "Πόσο μεγάλο βγήκε το .ova (σε GB);", num: 4.6 }
          ] },
        { id: "e8win", type: "vm", preset: "win", tag: "Δύσκολο", title: "🪟 Windows 11 σε VM",
          desc: "Η Pixel Owl θέλει να δοκιμάζει το Kastro και στα Windows 11. Κάποιος έφτιαξε ήδη μια VM… με λάθος ρυθμίσεις. Τα Windows 11 είναι πολύ πιο απαιτητικά από το Ubuntu: βρες τι λείπει, διόρθωσέ το και εγκατάστησέ τα.",
          missions: [
            { t: "Ξεκίνα τη VM «Windows 11 · Δοκιμή» και δες τι λέει", hint: "▶ Start. Η εγκατάσταση των Windows ελέγχει πρώτα τις απαιτήσεις.", check: function (st) { return !!st.flags.winNoFirst; } },
            { t: "Μνήμη και επεξεργαστές για Windows 11", hint: "Power Off → ⚙️ Settings → System: 4096 MB και 2 CPUs (τα μισά του host, ακριβώς στο όριο).", check: function (st) { var v = st.vms[0]; return v.ram >= 4096 && v.cpus >= 2 && v.ram <= st.host.ram / 2 && v.cpus <= st.host.cpus / 2; } },
            { t: "UEFI, Secure Boot και TPM 2.0", hint: "⚙️ Settings → System: Enable EFI, Enable Secure Boot, TPM Version: v2.0.", check: function (st) { var v = st.vms[0]; return v.efi && v.secure && v.tpm === "2.0"; } },
            { t: "Δίσκος τουλάχιστον 64 GB", hint: "⚙️ Settings → Storage → μέγεθος του .vdi (π.χ. 80 GB).", check: function (st) { return st.vms[0].disk >= 64; } },
            { t: "Εγκατάστησε τα Windows 11", hint: "▶ Start → Επόμενο → Εγκατάσταση τώρα → Δεν έχω κλειδί → Pro → αποδοχή όρων → Προσαρμοσμένη → Μονάδα 0 → λογαριασμός.", check: function (st) { return st.flags.winInstalled; } },
            { t: "Δες τις Πληροφορίες συστήματος στα Windows", hint: "⊞ (Έναρξη) → ⚙️ Ρυθμίσεις.", check: function (st) { return st.flags.winAbout; } }
          ],
          asks: [
            { q: "Πόσες απαιτήσεις έλειπαν την πρώτη φορά;", num: 6 },
            { q: "Πόσο δίσκο θέλουν τουλάχιστον τα Windows 11 (GB);", num: 64 },
            { q: "Πόση RAM δείχνουν οι Πληροφορίες των Windows (GB);", a: function (st) { var v = st.vms[0]; return [String(v.ram / 1024), (v.ram / 1024).toFixed(2)]; } }
          ] },
        { id: "e8faults", type: "vm", preset: "faults", tag: "Μέτριο", title: "🔧 Σταθμοί βλαβών",
          desc: "Τέσσερις VM του εργαστηρίου «δεν δουλεύουν». Για καθεμία: σύμπτωμα → αιτία → λύση, όπως ο τεχνικός του Εργαστηρίου 7. Ξεκίνα πάντα δοκιμάζοντας ▶ Start, για να δεις το σύμπτωμα.",
          missions: [
            { t: "Σταθμός 1: καμία VM δεν ξεκινά. Διάβασε το σφάλμα και διόρθωσέ το στο BIOS του host", hint: "Το σφάλμα λέει «VT-x is disabled in the BIOS». 🧰 Tools → Επανεκκίνηση στο BIOS → Intel Virtualization Technology → Enabled → F10.", check: function (st) { return st.flags.vtxError && st.host.vtx; } },
            { t: "Σταθμός 2: «No bootable medium found!». Βάλε το ISO και φτάσε στο μενού εγκατάστασης", hint: "Machine → Power Off → ⚙️ Settings → Storage → Optical Drive: το ubuntu ISO → ▶ Start.", check: function (st) { var v = vmNamed(st, /Σταθμός 2/); return !!(st.flags.noMedia && v && v.state === "on" && v.isoIn && v.iso === "ubuntu" && v.screen !== "nomedia"); } },
            { t: "Σταθμός 3: ο host «σέρνεται». Δώσε στη VM λογικούς πόρους και ξεκίνα τη", hint: "Power Off → ⚙️ Settings → System: το πολύ 4096 MB και 2 CPUs (στο πράσινο) → ▶ Start.", check: function (st) { var v = vmNamed(st, /Σταθμός 3/); return !!(v && v.state === "on" && v.ram <= st.host.ram / 2 && v.cpus <= st.host.cpus / 2); } },
            { t: "Σταθμός 4: η VM του Άρη βγάζει «Kernel panic». Γύρνα την στο snapshot και ξεκίνα τη", hint: "Power Off → 📸 Snapshots → «Πριν το πείραμα» → Restore → ▶ Start.", check: function (st) { var v = vmNamed(st, /Σταθμός 4/); return !!(st.flags.sawPanic && st.flags.restored && v && v.state === "on" && !v.broken && (v.screen === "login" || v.screen === "desk")); } }
          ],
          asks: [
            { q: "Σταθμός 1: ο κωδικός του σφάλματος για το VT-x (VERR_…)", a: [/verr_vmx_msr_all_vmx_disabled/] },
            { q: "Σταθμός 3: πόση RAM (MB) είχε η VM στην αρχή;", num: 7168 },
            { q: "Σταθμός 4: το όνομα του snapshot", a: [/πειραμα/] }
          ] }
      ]
    },
    {
      id: "e9", num: 9, title: "Το Ubuntu με γραφικό περιβάλλον", short: "Ubuntu · GNOME", date: "2026-12-15",
      ex: [
        { id: "e9desk", type: "vm", preset: "desk", tag: "Ο στόχος", title: "🖥 Πρώτη μέρα στην Pixel Owl",
          desc: "Πρώτη μέρα στη δουλειά: η Pixel Owl σού δίνει μια VM με Ubuntu. Στήσε τον σταθμό εργασίας σου μόνο με το γραφικό περιβάλλον (GNOME): Αρχεία, Ρυθμίσεις, App Center, Παρακολούθηση συστήματος. Ο κωδικός σου είναι owl.",
          missions: [
            { t: "Ξεκίνα τη VM «Ubuntu · Pixel Owl» και συνδέσου (κωδικός: owl)", hint: "Στο VirtualBox Manager: ▶ Start. Στην οθόνη σύνδεσης: owl και Enter.", check: function (st) { return st.flags.loggedIn; } },
            { t: "Διάβασε τις ΟΔΗΓΙΕΣ στην Επιφάνεια εργασίας", hint: "📁 Αρχεία (στο Dock) → Επιφάνεια εργασίας → διπλό κλικ στο ODIGIES.txt.", check: function (st) { return st.flags["read_ODIGIES.txt"]; } },
            { t: "Βρες μια εφαρμογή από τις Δραστηριότητες, με αναζήτηση", hint: "«Δραστηριότητες» πάνω αριστερά (ή το πλήκτρο Super ⊞) → γράψε π.χ. «ρυθ» → Enter.", check: function (st) { return !!st.flags.searchOpen; } },
            { t: "Σκοτεινό θέμα για όλη την ομάδα", hint: "⚙️ Ρυθμίσεις → 🎨 Εμφάνιση → 🌙 Σκοτεινό.", check: function (st) { var v = st.vms[0]; return !!(v.guest && v.guest.dark); } },
            { t: "Εγκατάστησε το GIMP και το Godot από το App Center", hint: "🛍️ App Center → Εγκατάσταση → ο κωδικός σου (owl). Το Ubuntu ζητά κωδικό γιατί εγκαθιστά για όλο το σύστημα.", check: function (st) { var g = st.vms[0].guest; return !!(g && g.apps.gimp && g.apps.godot); } },
            { t: "Στα Έγγραφα: φάκελος Kastro2 με υποφακέλους assets και src", hint: "Αρχεία → Έγγραφα → ⋮ → Νέος φάκελος «Kastro2» → διπλό κλικ μέσα → Νέος φάκελος «assets», «src».", check: function (st) { var v = st.vms[0], h = window.VMSIM.api.home(v); return ["assets", "src"].every(function (d) { var n = window.VMSIM.api.node(v, h.concat(["Έγγραφα", "Kastro2", d])); return n && n.t === "d"; }); } },
            { t: "Βρες τις χαμένες εικόνες του Kastro και μετακίνησέ τες στο Kastro2/assets", hint: "Στα Αρχεία, στην Αρχική: 🔍 → γράψε «png». Βρήκες τον φάκελο; Αποκοπή → πήγαινε στο Kastro2/assets → ⋮ → Επικόλληση.", check: function (st) { var v = st.vms[0], h = window.VMSIM.api.home(v); return window.VMSIM.api.countFiles(window.VMSIM.api.node(v, h.concat(["Έγγραφα", "Kastro2", "assets"]))) >= 4; } },
            { t: "Βρες το ΚΡΥΦΟ σημείωμα στο σπίτι σου και διάβασέ το", hint: "Αρχεία → Αρχική → ⋮ → Εμφάνιση κρυφών αρχείων (Ctrl + H). Κρυφό = το όνομα ξεκινά με τελεία.", check: function (st) { return st.flags.readHidden === ".simeioma.txt"; } },
            { t: "Το παιχνίδι kastro2 κόλλησε: τερμάτισέ το", hint: "📊 Παρακολούθηση συστήματος (από τις Δραστηριότητες) → Διεργασίες → kastro2 → Τερματισμός… και αν δεν ακούει, Βίαιος τερματισμός.", check: function (st) { return (st.flags.killed || []).indexOf("kastro2") >= 0; } },
            { t: "Σβήσε τον άδειο πια φάκελο palia (Λήψεις) και άδειασε τον Κάδο", hint: "Αρχεία → Λήψεις → palia → 🗑 Στον κάδο → 🗑 Κάδος → Άδειασμα κάδου. Πρώτα όμως πάρε τις εικόνες!", check: function (st) { var v = st.vms[0], h = window.VMSIM.api.home(v); return !window.VMSIM.api.node(v, h.concat(["Λήψεις", "palia"])) && (st.flags.emptied || []).indexOf("palia") >= 0; } },
            { t: "Ρίξε μια ματιά στη ρίζα του Linux: τον φάκελο etc", hint: "Αρχεία → ➕ Άλλες τοποθεσίες → Υπολογιστής (η ρίζα /) → etc.", check: function (st) { return st.flags.visitedEtc; } }
          ],
          asks: [
            { q: "Ο κωδικός της ημέρας (από το κρυφό σημείωμα)", a: [/owl\W*42/] },
            { q: "Πόσες εικόνες .png είχε ο φάκελος των εικόνων;", num: 4 },
            { q: "Ποιος τερματισμός έκλεισε το kastro2; (ευγενικός / βίαιος)", a: [/βιαι|kill/] },
            { q: "Στο Linux, σε ποιον φάκελο της ρίζας είναι οι ρυθμίσεις του συστήματος;", a: ["/etc", "etc", "/etc/"] }
          ] },
        { id: "e9disk", type: "vm", preset: "full", tag: "Μέτριο", title: "🧹 Ο δίσκος γέμισε",
          desc: "Το Kastro δεν αποθηκεύει: ο δίσκος της VM γέμισε. Βρες τι πιάνει τον χώρο με την «Ανάλυση χρήσης δίσκου» και κάνε χώρο, χωρίς να σβήσεις ό,τι χρειάζεται η ομάδα. Ο κωδικός είναι owl.",
          missions: [
            { t: "Ξεκίνα τη VM και συνδέσου (κωδικός: owl)", hint: "▶ Start → owl → Enter. Διάβασε και το SIMEIOMA στην Επιφάνεια εργασίας.", check: function (st) { return st.flags.loggedIn; } },
            { t: "Άνοιξε την Ανάλυση χρήσης δίσκου", hint: "Πάτα «Εξέταση» στην ειδοποίηση, ή Δραστηριότητες → «ανάλυση».", check: function (st) { return st.flags.baobab; } },
            { t: "Βρες ποιος φάκελος πιάνει τον περισσότερο χώρο και δες τι έχει μέσα", hint: "Η μεγαλύτερη μπάρα είναι πρώτη. Κλικ πάνω της για να δεις τι έχει μέσα.", check: function (st) { return st.flags["baobab_Λήψεις"]; } },
            { t: "Στον Κάδο: το ISO, το trailer και το παλιό backup", hint: "Αρχεία → Λήψεις → επιλογή → 🗑 Στον κάδο (ένα-ένα).", check: function (st) { var v = st.vms[0], h = window.VMSIM.api.home(v); return ["ubuntu-24.04.1-desktop-amd64.iso", "Kastro_trailer_4K.mp4", "palia_backup.zip"].every(function (f) { return !window.VMSIM.api.node(v, h.concat(["Λήψεις", f])); }); } },
            { t: "Άδειασε τον Κάδο", hint: "Αρχεία → 🗑 Κάδος → Άδειασμα κάδου. Μέχρι τότε, τα αρχεία πιάνουν ακόμα χώρο!", check: function (st) { return st.vms[0].guest.trash.length === 0 && (st.flags.emptied || []).indexOf("ubuntu-24.04.1-desktop-amd64.iso") >= 0; } },
            { t: "Πάνω από 10 GB ελεύθερα, και το βίντεο του μαθήματος στη θέση του", hint: "Ξαναδές την Ανάλυση χρήσης δίσκου. Το Βίντεο/mathima_08_virtualbox.mp4 πρέπει να υπάρχει.", check: function (st) { var v = st.vms[0], h = window.VMSIM.api.home(v); return window.VMSIM.api.diskFree(v) >= 10 && !!window.VMSIM.api.node(v, h.concat(["Βίντεο", "mathima_08_virtualbox.mp4"])); } }
          ],
          asks: [
            { q: "Πόσα GB ήταν ελεύθερα στην αρχή;", num: 0.1 },
            { q: "Ποιος φάκελος έπιανε τον περισσότερο χώρο;", a: ["λήψεις", "downloads"] },
            { q: "Πόσα GB είναι ελεύθερα στο τέλος;", a: function (st) { return [window.VMSIM.api.diskFree(st.vms[0]).toFixed(1)]; } }
          ] },
        { id: "e9users", type: "vm", preset: "users", tag: "Μέτριο", title: "👥 Νέος συνάδελφος",
          desc: "Η Μαρία ξεκινά στην Pixel Owl και θα δουλεύει στην ίδια VM. Φτιάξε της λογαριασμό από τις Ρυθμίσεις και δες τι μπορεί και τι δεν μπορεί να κάνει ένας τυπικός χρήστης. Ο κωδικός σου είναι owl.",
          missions: [
            { t: "Ξεκίνα τη VM και συνδέσου (κωδικός: owl)", hint: "▶ Start → owl → Enter.", check: function (st) { return st.flags.loggedIn; } },
            { t: "Πρόσθεσε τη Μαρία ως ΤΥΠΙΚΟ χρήστη", hint: "⚙️ Ρυθμίσεις → 👤 Χρήστες → 🔓 Ξεκλείδωμα (owl) → ➕ Προσθήκη χρήστη → Τυπικός, όνομα χρήστη π.χ. maria, δικός της κωδικός.", check: function (st) { return window.VMSIM.api.users(st.vms[0]).some(function (u) { return !u.admin; }); } },
            { t: "Αποσυνδέσου και συνδέσου ως Μαρία", hint: "Μενού πάνω δεξιά → ↪ Αποσύνδεση → διάλεξε τη Μαρία → ο κωδικός που της έδωσες.", check: function (st) { return window.VMSIM.api.users(st.vms[0]).some(function (u) { return !u.admin && st.flags["user_" + u.user]; }); } },
            { t: "Ως Μαρία, προσπάθησε να ανοίξεις το σπίτι του mathitis", hint: "Αρχεία → ➕ Άλλες τοποθεσίες → Υπολογιστής → home → mathitis.", check: function (st) { return st.flags.homeDenied === "mathitis"; } },
            { t: "Ως Μαρία, προσπάθησε να εγκαταστήσεις μια εφαρμογή", hint: "🛍️ App Center → Εγκατάσταση… τι απαντά;", check: function (st) { return !!st.flags.nonAdminInstall; } }
          ],
          asks: [
            { q: "Τι τύπου λογαριασμό έχει ο mathitis;", a: [/διαχειρ|admin/] },
            { q: "Μπόρεσε η Μαρία να εγκαταστήσει εφαρμογή; (ναι / όχι)", a: ["οχι", "oxi", "no"] },
            { q: "Σε ποιον φάκελο είναι το «σπίτι» της Μαρίας;", a: function (st) { var u = window.VMSIM.api.users(st.vms[0]).filter(function (x) { return !x.admin; })[0]; return u ? ["/home/" + u.user, "/home/" + u.user + "/"] : []; } }
          ] },
        { id: "e9net", type: "vm", preset: "net", tag: "Μέτριο", title: "🌐 Η VM δεν έχει Internet",
          desc: "«Ο Firefox δεν ανοίγει τίποτα!» Βρες γιατί η VM δεν έχει Internet, διόρθωσέ το στο VirtualBox και δες πώς αλλάζει η διεύθυνσή της ανάλογα με το είδος του δικτύου. Ο κωδικός είναι owl.",
          missions: [
            { t: "Ξεκίνα τη VM και συνδέσου (κωδικός: owl)", hint: "▶ Start → owl → Enter.", check: function (st) { return st.flags.loggedIn; } },
            { t: "Άνοιξε τον Firefox: τι βλέπεις;", hint: "🦊 στο Dock.", check: function (st) { return st.flags.ffNoNet; } },
            { t: "Δες στις Ρυθμίσεις → Δίκτυο τι διεύθυνση έχει η VM", hint: "⚙️ Ρυθμίσεις → 🖧 Δίκτυο.", check: function (st) { return st.flags.netSeen_Internal; } },
            { t: "Διόρθωσέ το: δίκτυο NAT στο VirtualBox, και ξαναδοκίμασε τον Firefox", hint: "Καρτέλα 🗂 Manager → ⚙️ Settings → Network → Attached to: NAT → OK. Μετά, στη VM: Firefox → ↻ Δοκιμή ξανά.", check: function (st) { return st.flags.ffOk === "NAT"; } },
            { t: "Δοκίμασε και Bridged: τι διεύθυνση παίρνει τώρα η VM;", hint: "Settings → Network → Bridged Adapter → και πάλι Ρυθμίσεις → Δίκτυο μέσα στο Ubuntu.", check: function (st) { return st.flags.netSeen_Bridged; } }
          ],
          asks: [
            { q: "Τι ήταν ρυθμισμένο στην αρχή; (Attached to)", a: [/internal/] },
            { q: "Η διεύθυνση IPv4 με NAT", a: ["10.0.2.15"] },
            { q: "Η διεύθυνση IPv4 με Bridged", a: ["192.168.1.57"] }
          ] },
        { id: "e9tidy", type: "vm", preset: "tidy", tag: "Εύκολο", title: "📂 Τακτοποίηση των Λήψεων",
          desc: "Οι Λήψεις της ομάδας είναι χάος: εικόνες, μουσική, έγγραφα και προγράμματα των Windows, όλα μαζί. Βάλε το καθένα στη θέση του, μόνο με τα Αρχεία. Ο κωδικός είναι owl.",
          missions: [
            { t: "Ξεκίνα τη VM, συνδέσου (owl) και διάβασε τις ΟΔΗΓΙΕΣ", hint: "Οι ΟΔΗΓΙΕΣ είναι στην Επιφάνεια εργασίας: διπλό κλικ στο εικονίδιο πάνω δεξιά.", check: function (st) { return st.flags["read_ODIGIES.txt"]; } },
            { t: "Οι 3 εικόνες .png σε νέο φάκελο Εικόνες/Kastro", hint: "Αρχεία → Εικόνες → ⋮ → Νέος φάκελος «Kastro». Μετά Λήψεις → κάθε .png → ✂ Αποκοπή → Εικόνες/Kastro → Επικόλληση.", check: function (st) { return tidyCount(st, ["Εικόνες", "Kastro"], /\.png$/) >= 3 && tidyCount(st, ["Λήψεις"], /\.png$/) === 0; } },
            { t: "Τα 2 .mp3 στη Μουσική", hint: "Λήψεις → .mp3 → ✂ Αποκοπή → Μουσική → Επικόλληση.", check: function (st) { return tidyCount(st, ["Μουσική"], /\.mp3$/) >= 2 && tidyCount(st, ["Λήψεις"], /\.mp3$/) === 0; } },
            { t: "Τα .pdf και .txt στα Έγγραφα", hint: "Το ίδιο, με προορισμό τα Έγγραφα.", check: function (st) { return tidyCount(st, ["Έγγραφα"], /\.(pdf|txt)$/) >= 4 && tidyCount(st, ["Λήψεις"], /\.(pdf|txt)$/) === 0; } },
            { t: "Το «Χωρίς τίτλο 1.txt» να λέγεται simeioseis.txt", hint: "Επιλογή → ✏ Μετονομασία.", check: function (st) { var v = st.vms[0], h = window.VMSIM.api.home(v); return !!window.VMSIM.api.node(v, h.concat(["Έγγραφα", "simeioseis.txt"])); } },
            { t: "Τα .exe των Windows στον Κάδο, και οι Λήψεις άδειες", hint: "Επιλογή → 🗑 Στον κάδο. Τα .exe είναι προγράμματα των Windows: στο Ubuntu δεν τρέχουν.", check: function (st) { var v = st.vms[0], n = window.VMSIM.api.node(v, window.VMSIM.api.home(v).concat(["Λήψεις"])); return !!n && Object.keys(n.c).length === 0; } }
          ],
          asks: [
            { q: "Πόσα αρχεία είχαν οι Λήψεις στην αρχή;", num: 10 },
            { q: "Γιατί πήγαν στον Κάδο τα .exe;", a: [/windows|δεν τρεχ|δεν λειτουργ|δεν δουλ/] },
            { q: "Πού είναι τώρα το simeioseis.txt; (ο φάκελος)", a: ["έγγραφα", "εγγραφα", "~/έγγραφα", "/home/mathitis/έγγραφα"] }
          ] },
        { id: "e9update", type: "vm", preset: "update", tag: "Εύκολο", title: "🔄 Ενημερώσεις",
          desc: "Το Ubuntu λέει ότι υπάρχουν ενημερώσεις. Δες την έκδοση πριν, εγκατάστησέ τες σαν διαχειριστής και δες τι άλλαξε. Οι ενημερώσεις είναι η πρώτη άμυνα κάθε υπολογιστή. Ο κωδικός είναι owl.",
          missions: [
            { t: "Ξεκίνα τη VM και συνδέσου (κωδικός: owl)", hint: "▶ Start → owl → Enter.", check: function (st) { return st.flags.loggedIn; } },
            { t: "Πριν: δες την έκδοση του Ubuntu και του πυρήνα", hint: "⚙️ Ρυθμίσεις → ℹ️ Σχετικά: «Όνομα ΛΣ» και «Έκδοση πυρήνα».", check: function (st) { return !!st.flags.aboutBefore; } },
            { t: "Άνοιξε την Ενημέρωση λογισμικού", hint: "Πάτα «Εμφάνιση» στην ειδοποίηση, ή Δραστηριότητες → «ενημ».", check: function (st) { return st.flags.updView; } },
            { t: "Εγκατάστησε τις ενημερώσεις", hint: "«Εγκατάσταση τώρα» → ο κωδικός σου (owl).", check: function (st) { return st.flags.updInstalled; } },
            { t: "Κάνε την επανεκκίνηση που ζητά", hint: "«Επανεκκίνηση τώρα» ή μενού πάνω δεξιά → Επανεκκίνηση.", check: function (st) { return st.flags.updRebooted; } },
            { t: "Μετά: δες ξανά τα Σχετικά. Τι άλλαξε;", hint: "Συνδέσου ξανά → ⚙️ Ρυθμίσεις → ℹ️ Σχετικά.", check: function (st) { return !!st.flags.aboutAfter; } }
          ],
          asks: [
            { q: "Πόσες ενημερώσεις υπήρχαν;", num: 12 },
            { q: "Ποια ενημέρωση ήθελε επανεκκίνηση;", a: [/πυρην|kernel|linux/] },
            { q: "Η νέα έκδοση του πυρήνα", a: [/6\.8\.0-51/] }
          ] },
        { id: "e9b", type: "quiz", tag: "Εύκολο", title: "Το δέντρο καταλόγων",
          desc: "Στο Linux δεν υπάρχουν C: και D:. Όλα ξεκινούν από μία ρίζα, τη / (κάθετο). Πού βρίσκεται το καθένα;",
          hint: "home = σπίτια χρηστών, etc = ρυθμίσεις, bin = εντολές, var = όσα αλλάζουν (log), tmp = προσωρινά, dev = συσκευές.",
          opts: ["/", "/home", "/etc", "/bin", "/var", "/tmp", "/dev"],
          items: [
            { q: "Η ρίζα: από εδώ ξεκινούν όλα (σαν το C:\\)", a: "/" },
            { q: "Τα «σπίτια» των χρηστών (σαν το C:\\Users)", a: "/home" },
            { q: "Τα αρχεία ρυθμίσεων του συστήματος", a: "/etc" },
            { q: "Τα βασικά προγράμματα-εντολές (ls, cat, bash)", a: "/bin" },
            { q: "Αρχεία που αλλάζουν συνέχεια, π.χ. καταγραφές (log)", a: "/var" },
            { q: "Προσωρινά αρχεία· σβήνονται στην επανεκκίνηση", a: "/tmp" },
            { q: "Οι συσκευές, σαν αρχεία (δίσκοι, USB)", a: "/dev" }
          ] }
      ]
    },
    {
      id: "e10", num: 10, title: "Δικαιώματα, χρήστες, πακέτα, διεργασίες, συμπίεση", short: "Δικαιώματα · apt", date: "2026-12-22",
      ex: [
        { id: "e10a", type: "quiz", tag: "Εύκολο", title: "Διαβάζω τα δικαιώματα",
          desc: "Το ls -l ξεκινά κάθε γραμμή με 10 χαρακτήρες: το είδος (d ή -) και τρεις τριάδες rwx για τον ιδιοκτήτη (u), την ομάδα (g) και τους άλλους (o). Διάβασε τη γραμμή:  -rwxr-x---  1 maria web  2048 Dec 22 10:15 build.sh",
          hint: "r = διάβασμα, w = γράψιμο, x = εκτέλεση, - = όχι. Η 1η τριάδα είναι του ιδιοκτήτη (maria), η 2η της ομάδας (web), η 3η όλων των άλλων.",
          items: [
            { q: "Τι είναι το build.sh;", opts: ["αρχείο", "φάκελος"], a: "αρχείο", why: "Ξεκινά με -. Οι φάκελοι ξεκινούν με d." },
            { q: "Ποιος είναι ο ιδιοκτήτης;", opts: ["maria", "web", "root"], a: "maria" },
            { q: "Ποια είναι η ομάδα;", opts: ["web", "maria", "users"], a: "web" },
            { q: "Τι μπορεί να κάνει η maria;", opts: ["να το διαβάσει, να το αλλάξει και να το τρέξει", "μόνο να το διαβάσει", "τίποτα"], a: "να το διαβάσει, να το αλλάξει και να το τρέξει" },
            { q: "Τι μπορεί να κάνει ένα μέλος της ομάδας web;", opts: ["να το διαβάσει και να το τρέξει, όχι να το αλλάξει", "τα πάντα", "τίποτα"], a: "να το διαβάσει και να το τρέξει, όχι να το αλλάξει" },
            { q: "Τι μπορεί να κάνει οποιοσδήποτε άλλος;", opts: ["τίποτα", "μόνο να το διαβάσει", "μόνο να το τρέξει"], a: "τίποτα" },
            { q: "Και ο root;", opts: ["τα πάντα: τον root δεν τον σταματούν τα δικαιώματα", "τίποτα, γιατί είναι «άλλος»"], a: "τα πάντα: τον root δεν τον σταματούν τα δικαιώματα" }
          ] },
        { id: "e10b", type: "quiz", tag: "Μέτριο", title: "Από γράμματα σε αριθμούς",
          desc: "r = 4, w = 2, x = 1. Κάθε τριάδα γίνεται ένα ψηφίο: rwx = 4+2+1 = 7, r-x = 4+1 = 5, r-- = 4, --- = 0. Γράψε τον αριθμό για κάθε σειρά δικαιωμάτων.",
          hint: "Τρεις τριάδες → τρία ψηφία. rw- = 4+2 = 6.",
          items: [
            { q: "rwxr-xr-x (προγράμματα, φάκελοι)", num: 755 },
            { q: "rw-r--r-- (κανονικό αρχείο)", num: 644 },
            { q: "rwx------ (ιδιωτικός φάκελος)", num: 700 },
            { q: "rw------- (ιδιωτικό αρχείο)", num: 600 },
            { q: "rwxr-x--- (το «σπίτι» σου στο Ubuntu)", num: 750 },
            { q: "Το chmod 640 δίνει…", opts: ["rw-r-----", "rw-rw----", "rwxr-----"], a: "rw-r-----" }
          ] },
        { id: "e10perm", type: "vm", preset: "perm", tag: "Μέτριο", title: "🔐 Δικαιώματα: με κλικ και με chmod",
          desc: "Η VM της Pixel Owl τρέχει ήδη, με το 🖥️ Τερματικό στο Dock. Άνοιξέ το μαζί με τα Αρχεία: μπαίνουν δίπλα-δίπλα και ό,τι αλλάζει το ένα φαίνεται αμέσως στο άλλο. Ο Άρης άφησε ένα script που «δεν τρέχει», και τα μυστικά της ομάδας τα διαβάζουν όλοι. Ο κωδικός σου είναι owl.",
          missions: [
            { t: "Διπλό κλικ στο geia.sh της Επιφάνειας εργασίας → ▶ Εκτέλεση. Τρέχει;", hint: "Κλείσε τα παράθυρα (✕) για να φανεί η Επιφάνεια εργασίας. Ή: Αρχεία → Desktop → διπλό κλικ στο geia.sh.", check: function (st) { return !!st.flags.guiExecDenied; } },
            { t: "Άνοιξε το Τερματικό και δες τα δικαιώματά του", hint: "🖥️ στο Dock → cd Desktop → ls -l", check: function (st) { var s = vsh(st); return !!s && H(s, /^ls\s+-\w*l/); } },
            { t: "Δώσε δικαίωμα εκτέλεσης στον ιδιοκτήτη και τρέξ' το", hint: "chmod u+x geia.sh → ./geia.sh (ή ξανά διπλό κλικ → Εκτέλεση)", check: function (st) { var s = vsh(st); return !!s && (s.flags.shRan || []).indexOf("geia.sh") >= 0; } },
            { t: "Αρχεία → geia.sh → ⓘ Ιδιότητες: φαίνεται η αλλαγή;", hint: "Ένα κλικ στο geia.sh (στα Αρχεία) → ⓘ Ιδιότητες. Δες το κουτάκι «Εκτέλεση» του Ιδιοκτήτη.", check: function (st) { return parseInt(st.flags["props_geia.sh"] || "0", 8) & 64; } },
            { t: "Κάνε το Documents/mystika.txt ιδιωτικό (600) ΜΟΝΟ με κλικ", hint: "Αρχεία → Documents → mystika.txt → ⓘ Ιδιότητες → βγάλε την Ανάγνωση από Ομάδα και Άλλους.", check: function (st) { var s = vsh(st); return !!s && st.flags["guiMode_mystika.txt"] === "600" && (modeOf(s, ["Documents", "mystika.txt"]) & 511) === 384; } },
            { t: "Επιβεβαίωσε στο Τερματικό ότι άλλαξε", hint: "ls -l ~/Documents", check: function (st) { var s = vsh(st); return !!s && st.flags["guiMode_mystika.txt"] === "600" && s.hist.slice(st.flags.guiChmodAt || 0).some(function (l) { return /^ls\s+-\w*l/.test(l); }); } },
            { t: "Φτιάξε τον φάκελο idiotiko (στο σπίτι σου) που μπαίνεις ΜΟΝΟ εσύ: 700", hint: "Με κλικ: Αρχεία → Αρχική → ⋮ → Νέος φάκελος → ⓘ Ιδιότητες. Ή: cd ~ → mkdir idiotiko → chmod 700 idiotiko", check: function (st) { var s = vsh(st); return !!s && isDir(s, ["idiotiko"]) && (modeOf(s, ["idiotiko"]) & 511) === 448; } }
          ],
          asks: [
            { q: "Τα δικαιώματα του geia.sh στην αρχή (10 χαρακτήρες)", a: ["-rw-r--r--"] },
            { q: "Ο αριθμός chmod του geia.sh μετά το u+x", num: 744 },
            { q: "Ποιος εκτός από σένα διαβάζει πια το mystika.txt;", a: [/root|διαχειρ|admin/] }
          ] },
        { id: "e10sudo", type: "vm", preset: "sudo", tag: "Μέτριο", title: "👑 sudo: η νέα συνάδελφος",
          desc: "Η Μαρία ξεκινά αύριο στην Pixel Owl. Ως διαχειριστής της VM, φτιάξε της λογαριασμό από το Τερματικό και δώσε της το πρόγραμμα της ομάδας. Δες πώς αλλάζουν οι Ρυθμίσεις και τα Αρχεία με κάθε εντολή. Το sudo ζητά τον ΔΙΚΟ σου κωδικό (owl).",
          missions: [
            { t: "Ποιος είσαι; Και ποιος γίνεσαι με sudo;", hint: "Στο Τερματικό: whoami → sudo whoami", check: function (st) { var s = vsh(st); return !!s && H(s, /^whoami/) && H(s, /^sudo\s+whoami/); } },
            { t: "Αρχεία → ➕ Άλλες τοποθεσίες → Υπολογιστής → etc: ανοίγει το shadow;", hint: "Το 🔒 πάνω στο εικονίδιο λέει ότι δεν έχεις δικαίωμα. Δοκίμασε διπλό κλικ.", check: function (st) { return st.flags.openDenied === "shadow"; } },
            { t: "Διάβασέ το από το Τερματικό, ως διαχειριστής", hint: "cat /etc/shadow (τι λέει;) → sudo cat /etc/shadow", check: function (st) { var s = vsh(st); return !!s && H(s, /^sudo\s+cat\s+\/etc\/shadow/); } },
            { t: "Φτιάξε τη χρήστρια maria από το Τερματικό", hint: "Πρώτα χωρίς sudo: adduser maria. Μετά: sudo adduser maria", check: function (st) { var s = vsh(st); return !!s && !!lUsers(s).maria; } },
            { t: "Βρες τη στις ⚙️ Ρυθμίσεις → 👤 Χρήστες", hint: "⚙️ στο Dock → 👤 Χρήστες. Εμφανίστηκε μόνη της!", check: function (st) { return !!st.flags.usersSeen_maria; } },
            { t: "Αρχεία → Υπολογιστής → home → maria: μπαίνεις;", hint: "Άλλες τοποθεσίες → Υπολογιστής → home → διπλό κλικ στο maria. Δες και ls -l /home στο Τερματικό.", check: function (st) { return st.flags.denied === "/home/maria"; } },
            { t: "Δώσε στη maria ένα αντίγραφο του programma.txt στο /tmp", hint: "cp ~/Documents/programma.txt /tmp/ → sudo chown maria:maria /tmp/programma.txt", check: function (st) { var s = vsh(st), r = s && at(s, ["tmp", "programma.txt"]); return !!r && r.n.own === "maria" && lGrp(r.n, r.p) === "maria"; } },
            { t: "Αρχεία → /tmp → programma.txt → ⓘ Ιδιότητες: αλλάζουν τα κουτάκια;", hint: "Υπολογιστής → tmp → ένα κλικ στο programma.txt → ⓘ Ιδιότητες.", check: function (st) { return st.flags.propsNotOwner === "programma.txt"; } }
          ],
          asks: [
            { q: "Τι απαντά το sudo whoami;", a: ["root"] },
            { q: "Η ομάδα (group) του /etc/shadow", a: ["shadow"] },
            { q: "Το uid της maria", a: function (st) { var s = vsh(st), u = s && lUsers(s).maria; return u ? [String(u.uid)] : []; } },
            { q: "Τι λογαριασμός είναι η maria στις Ρυθμίσεις;", a: [/τυπικ|standard/] }
          ] },
        { id: "e10apt", type: "vm", preset: "apt", tag: "Μέτριο", title: "📦 Πακέτα: App Center και apt",
          desc: "Δύο δρόμοι για το ίδιο πράγμα: το 🛍️ App Center με κλικ και το apt στο Τερματικό. Και τα δύο φέρνουν πακέτα από τα αποθετήρια (repositories) και θέλουν δικαιώματα διαχειριστή. Ο κωδικός είναι owl.",
          missions: [
            { t: "Δοκίμασε το tree στο Τερματικό", hint: "tree", check: function (st) { var s = vsh(st); return !!s && !!s.flags.treeMissing; } },
            { t: "Ψάξ' το στο 🛍️ App Center (κάτω: «Πακέτα deb»)", hint: "🛍️ στο Dock → κατέβα στα Πακέτα deb.", check: function (st) { return !!st.flags.appcDeb; } },
            { t: "Ενημέρωσε τη λίστα των πακέτων και εγκατάστησε το tree", hint: "sudo apt update → sudo apt install tree", check: function (st) { var s = vsh(st); return !!s && !!s.flags.aptUpdate && pkgOn(s, "tree"); } },
            { t: "Ξανακοίτα το App Center: τι άλλαξε;", hint: "Κλικ στην καρτέλα 🛍️ App Center πάνω από τα παράθυρα.", check: function (st) { return !!st.flags.appcDebTree; } },
            { t: "Δοκίμασε το tree στα Documents", hint: "tree Documents", check: function (st) { var s = vsh(st); return !!s && !!s.flags.treeRan; } },
            { t: "Το GIMP όμως με κλικ, από το App Center", hint: "App Center → GIMP → Εγκατάσταση → owl.", check: function (st) { return !!st.flags.inst_gimp; } },
            { t: "cowsay: εγκατάσταση, να μιλήσει η αγελάδα, αφαίρεση", hint: 'sudo apt install cowsay → cowsay "Γεια από την Pixel Owl!" → sudo apt remove cowsay', check: function (st) { var s = vsh(st); return !!s && !!s.flags.cowsay && (s.flags.aptRemoved || []).indexOf("cowsay") >= 0; } }
          ],
          asks: [
            { q: "Πόσα πακέτα μπορούν να αναβαθμιστούν (μετά το update);", num: 23 },
            { q: "Η έκδοση του tree που εγκαταστάθηκε", a: [/^2\.1\.1/] },
            { q: "Από ποιο αποθετήριο ήρθε (main ή universe);", a: ["universe"] }
          ] },
        { id: "e10proc", type: "vm", preset: "proc", tag: "Μέτριο", title: "🐢 Το κολλημένο παιχνίδι",
          desc: "Η VM σέρνεται! Κάποιο πρόγραμμα έχει κολλήσει και «τρώει» τον επεξεργαστή. Βρες το και κλείσ' το με την Παρακολούθηση συστήματος ΚΑΙ με το Τερματικό, και άνοιξε ένα πρόγραμμα με χαμηλότερη προτεραιότητα (Εργαστήρια 2–4).",
          missions: [
            { t: "Άνοιξε την 📊 Παρακολούθηση συστήματος: ποιο πρόγραμμα «τρώει» τον επεξεργαστή;", hint: "📊 στο Dock. Η λίστα είναι ταξινομημένη κατά % CPU.", check: function (st) { return !!st.flags.sysmonSeen; } },
            { t: "Επίλεξέ το και πάτα «Τερματισμός διεργασίας». Κλείνει;", hint: "Κλικ στη γραμμή του → Τερματισμός διεργασίας.", check: function (st) { return st.flags.termTried === "paixnidi"; } },
            { t: "Βρες το και στο Τερματικό, με το PID του", hint: "top  ή  ps aux | grep paixnidi", check: function (st) { var s = vsh(st); return !!s && (s.ran.top || H(s, /^ps\b.*\|\s*grep\b.*paixnidi/)); } },
            { t: "Τερμάτισέ το αναγκαστικά, και δες να χάνεται από την Παρακολούθηση", hint: "kill <PID> (το αγνοεί!) → kill -9 <PID>", check: function (st) { var s = vsh(st); return !!s && !procs(s, "paixnidi").length; } },
            { t: "Δοκίμασε να τερματίσεις το NetworkManager (είναι του root)", hint: "Παρακολούθηση → NetworkManager → Τερματισμός. Ή στο Τερματικό: kill <PID του>.", check: function (st) { var s = vsh(st); return !!st.flags.rootKillTried || (!!s && s.log.join("").indexOf("Operation not permitted") >= 0); } },
            { t: "Άνοιξε το gedit με χαμηλή προτεραιότητα και βρες το στην Παρακολούθηση", hint: "nice -n 10 gedit & → Παρακολούθηση: στήλη Προτεραιότητα.", check: function (st) { var s = vsh(st); return !!s && !!s.flags.niced && !!st.flags.sysmonNice; } }
          ],
          asks: [
            { q: "Πόσο %CPU έτρωγε το paixnidi;", num: 99.7 },
            { q: "Ποιο σήμα το έκλεισε τελικά; (αριθμός)", num: 9 },
            { q: "Τι γράφει η Παρακολούθηση στην Προτεραιότητα του gedit;", a: [/χαμηλ|low/] }
          ] },
        { id: "e10tar", type: "vm", preset: "tar", tag: "Μέτριο", title: "🗜 Αντίγραφο ασφαλείας… και ατύχημα",
          desc: "Ο φάκελος Documents έχει όλο το Kastro 2. Πάρε αντίγραφο με tar, και μετά… γίνεται το ατύχημα που γίνεται σε κάθε εταιρεία. Το tar μαζεύει πολλά αρχεία σε ένα και το z το συμπιέζει: c = φτιάξε, t = δείξε, x = βγάλε, v = δείξε τι κάνεις, f = το όνομα (αμέσως μετά).",
          missions: [
            { t: "Φτιάξε συμπιεσμένο αντίγραφο του Documents", hint: "tar -czvf backup.tar.gz Documents", check: function (st) { var s = vsh(st), r = s && node(s, ["backup.tar.gz"]); return !!(r && r.n.tar && r.n.gz); } },
            { t: "Βρες το στα Αρχεία και άνοιξέ το (διπλό κλικ)", hint: "Αρχεία → Αρχική → διπλό κλικ στο 🗜 backup.tar.gz.", check: function (st) { return !!st.flags.archView; } },
            { t: "Ουπς! Στα Αρχεία: το Documents στον Κάδο, και άδειασμα του Κάδου", hint: "Ένα κλικ στο Documents → 🗑 Στον κάδο → 🗑 Κάδος → Άδειασμα κάδου. (Στο Τερματικό, rm -r = χωρίς Κάδο!)", check: function (st) { var s = vsh(st); return !!s && !node(s, ["Documents"]) && (st.flags.emptied || []).indexOf("Documents") >= 0; } },
            { t: "Σώσε τη μέρα: βγάλε το αντίγραφο στη θέση του", hint: "cd ~ → tar -xzvf backup.tar.gz", check: function (st) { var s = vsh(st); return !!s && isDir(s, ["Documents", "Kastro2"]) && !!s.flags.tarX; } },
            { t: "Έλεγξε στα Αρχεία ότι γύρισε και ο Kastro2", hint: "Αρχεία → Documents → Kastro2.", check: function (st) { var s = vsh(st); if (!s) return false; var i = -1; s.hist.forEach(function (l, k) { if (/^tar\s+-?\w*x/.test(l)) i = k; }); return i >= 0 && (st.flags["seen_/home/mathitis/Documents/Kastro2"] || 0) >= i + 2; } }
          ],
          asks: [
            { q: "Πόσα αρχεία (όχι φάκελοι) έχει το αντίγραφο;", a: function (st) { var s = vsh(st), r = s && node(s, ["backup.tar.gz"]); return r && r.n.tar ? [String(r.n.tar.filter(function (e) { return e.node; }).length)] : []; } },
            { q: "Τι σημαίνει το x στο tar -xzvf;", a: [/εξαγ|βγαλ|βγαζ|αποσυμπ|extract|ανοιγ/] },
            { q: "Γιατί σώθηκε η μέρα; Πού ήταν το αντίγραφο;", a: [/home|σπιτι|αρχικ|εξω|εκτος|backup|~/] }
          ] },
        { id: "e10k", type: "quiz", tag: "Εύκολο", title: "Βοήθεια από την κοινότητα",
          desc: "Το Linux δεν έχει «τηλέφωνο υποστήριξης»: έχει κάτι καλύτερο, εκατομμύρια χρήστες που απαντούν. Και εδώ μετράει να ρωτάς σωστά (θυμήσου την ΤΝ του Εργαστηρίου 7).",
          hint: "Πρώτα man και αναζήτηση, μετά ερώτηση με έκδοση, εντολή και ακριβές μήνυμα. Ποτέ «τυφλά» sudo σε εντολή από το Internet.",
          items: [
            { q: "Το site ερωταπαντήσεων για το Ubuntu", opts: ["Ask Ubuntu (askubuntu.com)", "Microsoft Learn", "το Facebook"], a: "Ask Ubuntu (askubuntu.com)" },
            { q: "Πριν ρωτήσεις…", opts: ["κοιτάς man / --help και ψάχνεις αν έχει ήδη απαντηθεί", "γράφεις κατευθείαν νέα ερώτηση"], a: "κοιτάς man / --help και ψάχνεις αν έχει ήδη απαντηθεί" },
            { q: "Τι βάζεις σε μια καλή ερώτηση;", opts: ["έκδοση (lsb_release -a), την εντολή, το ΑΚΡΙΒΕΣ μήνυμα σφάλματος, τι δοκίμασες", "«δεν δουλεύει, βοήθεια!»"], a: "έκδοση (lsb_release -a), την εντολή, το ΑΚΡΙΒΕΣ μήνυμα σφάλματος, τι δοκίμασες" },
            { q: "Μια απάντηση λέει: sudo chmod -R 777 /", opts: ["δεν το τρέχεις ποτέ: δίνει τα πάντα σε όλους και «σπάει» το σύστημα", "το τρέχεις, λύνει όλα τα προβλήματα δικαιωμάτων"], a: "δεν το τρέχεις ποτέ: δίνει τα πάντα σε όλους και «σπάει» το σύστημα" },
            { q: "Μια απάντηση λέει: curl … | sudo bash από άγνωστο site", opts: ["όχι χωρίς να διαβάσεις τι κάνει: τρέχει άγνωστο κώδικα ως root", "ναι, αφού έχει πολλά likes"], a: "όχι χωρίς να διαβάσεις τι κάνει: τρέχει άγνωστο κώδικα ως root" },
            { q: "Η επίσημη τεκμηρίωση του Ubuntu", opts: ["help.ubuntu.com", "ένα τυχαίο βίντεο"], a: "help.ubuntu.com" }
          ] },
        { id: "e10l", type: "vm", preset: "goal", tag: "Ο στόχος", title: "Χρήστης, ιδιωτικός φάκελος, αντίγραφο",
          desc: "Το παραδοτέο, όλα μαζί στη VM: ένας δεύτερος χρήστης, ένας ιδιωτικός φάκελος (700), ένα .tar.gz αντίγραφό του που διαβάζεις μόνο εσύ (600), και η «απόδειξη» στο ergasia10.txt. Με εντολές ή με κλικ, όπως θες. Ο κωδικός είναι owl.",
          missions: [
            { t: "Φτιάξε έναν δεύτερο χρήστη (όποιο όνομα θες)", hint: "sudo adduser nikos", check: function (st) { var s = vsh(st); return !!s && !!newUser(s); } },
            { t: "Ο idiotiko με τουλάχιστον ένα αρχείο, μόνο για σένα (700)", hint: 'mkdir idiotiko → echo "σημειώσεις" > idiotiko/simeioseis.txt → chmod 700 idiotiko', check: function (st) { var s = vsh(st), r = s && node(s, ["idiotiko"]); return !!r && r.n.t === "d" && countFiles(r) > 0 && (modeOf(s, ["idiotiko"]) & 511) === 448; } },
            { t: "Αντίγραφό του στο backup_idiotiko.tar.gz", hint: "tar -czvf backup_idiotiko.tar.gz idiotiko", check: function (st) { var s = vsh(st), r = s && node(s, ["backup_idiotiko.tar.gz"]); return !!(r && r.n.tar && r.n.gz && r.n.tar.some(function (e) { return e.node; })); } },
            { t: "Κάνε και το αντίγραφο ιδιωτικό (600)", hint: "chmod 600 backup_idiotiko.tar.gz (ή ⓘ Ιδιότητες στα Αρχεία)", check: function (st) { var s = vsh(st); return !!s && (modeOf(s, ["backup_idiotiko.tar.gz"]) & 511) === 384; } },
            { t: "Γράψε την «απόδειξη» στο ergasia10.txt", hint: "cd ~ → ls -l > ergasia10.txt → ls -l /home >> ergasia10.txt", check: function (st) {
              var s = vsh(st); if (!s) return false;
              var ls = fileLines(s, ["ergasia10.txt"]), u = newUser(s);
              return ls.some(function (l) { return /^drwx------ .* idiotiko$/.test(l); }) && ls.some(function (l) { return /^-rw------- .* backup_idiotiko\.tar\.gz$/.test(l); }) && !!u && ls.some(function (l) { return /^d/.test(l) && new RegExp(" " + u + "$").test(l); }); } }
          ],
          asks: [
            { q: "Ποιος εκτός από σένα μπορεί να ανοίξει το backup_idiotiko.tar.gz;", a: [/root|διαχειρ|admin/] },
            { q: "Ο αριθμός chmod για το αντίγραφο", num: 600 }
          ] }
      ]
    },
    {
      id: "e11", num: 11, title: "Εικονικοποίηση σε βάθος: το μηχανοστάσιο", short: "Hypervisors · cloud", date: "2027-01-12",
      ex: [
        { id: "e11a", type: "quiz", tag: "Εύκολο", title: "Τύπου 1 ή Τύπου 2;",
          desc: "Τύπου 1 (bare metal): ο hypervisor ΕΙΝΑΙ το λειτουργικό του server, πάνω στο υλικό. Τύπου 2 (hosted): ένα πρόγραμμα που τρέχει πάνω σε Windows, macOS ή Linux. Πού ανήκει το καθένα;",
          hint: "Ρώτα: «από κάτω του υπάρχει άλλο λειτουργικό;» Αν ναι, είναι Τύπου 2. Τα προγράμματα που κατεβάζεις στο PC σου είναι Τύπου 2. Αυτά που μπαίνουν από USB σε άδειο server είναι Τύπου 1.",
          opts: ["Τύπου 1", "Τύπου 2"],
          items: [
            { q: "VMware ESXi: μπαίνει από USB σε άδειο server", a: "Τύπου 1" },
            { q: "Oracle VirtualBox: το κατεβάζεις στα Windows σου", a: "Τύπου 2" },
            { q: "Proxmox VE: εγκατάσταση που σβήνει όλο τον δίσκο του server", a: "Τύπου 1" },
            { q: "VMware Workstation Pro: πρόγραμμα για Windows και Linux", a: "Τύπου 2" },
            { q: "Microsoft Hyper-V Server: τρέχει κατευθείαν στο υλικό", a: "Τύπου 1" },
            { q: "Parallels Desktop: πρόγραμμα για Mac", a: "Τύπου 2" },
            { q: "Οι server του cloud (AWS, Azure, Google Cloud): χιλιάδες VM σε κάθε αίθουσα", a: "Τύπου 1", why: "Στο cloud κάθε δευτερόλεπτο και κάθε watt μετράει: κανένα περιττό λειτουργικό «από κάτω»." },
            { q: "Πιο γρήγορος, γιατί δεν υπάρχει ενδιάμεσο λειτουργικό", a: "Τύπου 1" },
            { q: "Ιδανικός για δοκιμές στο laptop ενός μαθητή", a: "Τύπου 2" }
          ] },
        { id: "e11room", type: "dc", preset: "p2v", tag: "Ο στόχος", title: "🏭 Μετακόμιση στο μηχανοστάσιο",
          desc: "Η Pixel Owl έχει 4 παλιούς server: ένας για κάθε δουλειά, που κάθεται σχεδόν όλη μέρα και καίει ρεύμα. Ήρθε ένας νέος server. Βάλε πάνω του έναν hypervisor Τύπου 1 (Proxmox VE), μετάφερε τους 4 παλιούς σε VM και σβήσε τους. Καμία υπηρεσία δεν πρέπει να «πέσει»!",
          missions: [
            { t: "Μέτρησε τους 4 παλιούς server: πόση RAM και CPU χρησιμοποιούν στ' αλήθεια;", hint: "🏭 Αίθουσα server → «ℹ Στοιχεία» σε κάθε παλιό server. Κοίτα το «χρησιμοποιεί» και το «μέγιστο».", check: function (st) { return (st.flags.inspect || []).length >= 4; } },
            { t: "Εγκατάστησε τον Proxmox VE στον νέο SRV-NEW (Τύπου 1: κατευθείαν στο υλικό)", hint: "SRV-NEW → 💿 Βάλε το USB → Install (Graphical) → I agree → δίσκος /dev/sda → κωδικός (γράψ' τον κάπου!) → IP ελεύθερη, π.χ. 192.168.1.10/24 → Install → Reboot.", check: function (st) { return !!st.flags.installed; } },
            { t: "Άνοιξε την κονσόλα web από τον browser και συνδέσου ως root", hint: "Η διεύθυνση γράφεται στην οθόνη του server: 🌐 Browser → https://192.168.1.10:8006 → «Συνέχεια» στην προειδοποίηση → root και ο κωδικός της εγκατάστασης.", check: function (st) { return !!st.flags.login; } },
            { t: "Μετάτρεψε (P2V) και τους 4 παλιούς server σε VM", hint: "🖥 Create VM → Name (π.χ. web) → OS: 🔄 Μετατροπή φυσικού server → διάλεξε server → Next ως το Finish. Τέσσερις φορές.", check: function (st) { return window.DCSIM.api.OLD.every(function (o) { return st.vms.some(function (v) { return v.svc === o.id; }); }); } },
            { t: "Ξεκίνα και τις 4 VM, με RAM αρκετή (όσο το «μέγιστο» του server) αλλά όχι σπατάλη", hint: "▶ Start. Αν «δεν φτάνει η μνήμη»: Hardware → Memory → Edit. Τα παλιά μηχανήματα είχαν πολύ περισσότερη RAM από όση χρειάζονταν: 2048 · 12288 · 3072 · 6144 MiB φτάνουν.", check: function (st) { var P = window.DCSIM.api.PEAK; return window.DCSIM.api.OLD.every(function (o) { return st.vms.some(function (v) { return v.svc === o.id && v.state === "running" && v.ram >= P[o.id]; }); }); } },
            { t: "Σβήσε τους 4 παλιούς server, με όλες τις υπηρεσίες σε λειτουργία", hint: "🏭 Αίθουσα → ⏻ Σβήσε σε κάθε παλιό, ΑΦΟΥ τρέχει η VM του (αλλιώς η υπηρεσία πέφτει). Οι υπηρεσίες πρέπει να γράφουν «λειτουργεί».", check: function (st) { var a = window.DCSIM.api; return a.OLD.every(function (o) { return !a.machine(st, o.id).on && a.svc(st, o.id) === "up"; }); } }
          ],
          asks: [
            { q: "Πόσα watt έκαιγαν μαζί οι 4 παλιοί server;", num: 780 },
            { q: "Σε ποια θύρα (port) ανοίγει η κονσόλα web του Proxmox;", a: ["8006"] },
            { q: "Πόσα € τον χρόνο γλιτώνει τώρα η Pixel Owl; (όταν σβήσουν όλοι οι παλιοί)", a: function (st) { var a = window.DCSIM.api; return a.OLD.every(function (o) { return !a.machine(st, o.id).on; }) ? [String(a.euros(st.w0) - a.euros(a.watts(st)))] : []; } }
          ] },
        { id: "e11net", type: "dc", preset: "intnet", tag: "Μέτριο", title: "🔌 Δύο VM, ένα κλειστό δίκτυο",
          desc: "Ο έλεγχος ασφαλείας βρήκε ότι η βάση των παικτών (VM db) φαίνεται από το Internet! Φτιάξε ένα κλειστό δίκτυο (bridge χωρίς φυσική θύρα): η db θα μιλά ΜΟΝΟ με την ιστοσελίδα (VM web), και η web θα κρατά και το Internet. Ο κωδικός του root είναι owl.",
          missions: [
            { t: "Συνδέσου στην κονσόλα web (root / owl)", hint: "🌐 Browser: η διεύθυνση είναι ήδη γραμμένη. Γράψε τον κωδικό owl και Login.", check: function (st) { return !!st.flags.login; } },
            { t: "Στον pve1: νέο Linux Bridge vmbr1 χωρίς φυσική θύρα, ενεργό", hint: "Αριστερά pve1 → Network → ➕ Create › Linux Bridge → Name vmbr1, Bridge ports ΚΕΝΟ → Create → Apply Configuration.", check: function (st) { var b = window.DCSIM.api.bridge(st, "pve1", "vmbr1"); return !!(b && !b.ports && b.applied); } },
            { t: "Η web παίρνει δεύτερη κάρτα δικτύου στο vmbr1 (κρατά και την net0 για το Internet)", hint: "100 (web) → Hardware → ➕ Add › Network Device → Bridge: vmbr1 → Add.", check: function (st) { var v = window.DCSIM.api.vm(st, "web"); return v.nets.some(function (n) { return n.br === "vmbr1"; }) && v.nets.some(function (n) { return n.br === "vmbr0"; }); } },
            { t: "Η db ΜΟΝΟ στο vmbr1: καμία κάρτα της στο vmbr0", hint: "101 (db) → Hardware → Network Device (net0) → Edit → Bridge: vmbr1.", check: function (st) { var v = window.DCSIM.api.vm(st, "db"); return v.nets.length > 0 && v.nets.every(function (n) { return n.br === "vmbr1"; }); } },
            { t: "Διευθύνσεις στο κλειστό δίκτυο: web 10.10.10.1/24, db 10.10.10.2/24", hint: "Στο vmbr1 δεν υπάρχει DHCP. Σε κάθε VM: Cloud-Init → IP Config της κάρτας στο vmbr1 → Edit → Static → 10.10.10.1/24 (web) και 10.10.10.2/24 (db).", check: function (st) { var a = window.DCSIM.api; function has(n, ip) { return a.vm(st, n).nets.some(function (x) { return x.br === "vmbr1" && x.ip.split("/")[0] === ip; }); } return has("web", "10.10.10.1") && has("db", "10.10.10.2"); } },
            { t: "Από την κονσόλα της web: ping στη db (10.10.10.2) με επιτυχία", hint: "100 (web) → >_ Console → γράψε ping 10.10.10.2 και Enter. 0% packet loss = μιλάνε!", check: function (st) { return (st.flags.pings || []).some(function (p) { return p.from === "web" && p.to === "10.10.10.2" && p.r === "ok"; }); } },
            { t: "Από την κονσόλα της db: ping στο 8.8.8.8 που ΑΠΟΤΥΓΧΑΝΕΙ (η db δεν βλέπει το Internet)", hint: "101 (db) → >_ Console → ping 8.8.8.8. Το «Network is unreachable» εδώ είναι ΚΑΛΟ νέο.", check: function (st) { return (st.flags.pings || []).some(function (p) { return p.from === "db" && p.alone && p.r !== "ok" && !/^10\./.test(p.to); }); } }
          ],
          asks: [
            { q: "Με ποια εντολή βλέπεις τις διευθύνσεις μιας VM μέσα από την κονσόλα της;", a: ["ip a", "ip addr", "ip address"] },
            { q: "Πώς λέγεται μέσα στη VM web η δεύτερη κάρτα της (net1);", a: ["ens19"] },
            { q: "Τι απάντησε το ping της db προς το 8.8.8.8;", a: [/unreachable|απροσιτ/] }
          ] },
        { id: "e11ha", type: "dc", preset: "ha", tag: "Δύσκολο", title: "🔥 Ο server έπεσε!",
          desc: "Η Pixel Owl μεγάλωσε: cluster με δύο κόμβους (pve1, pve2) και κοινό δίσκο (NAS). Σήμερα: μια VM με χαλασμένο δίσκο, συντήρηση στον pve1 χωρίς να το καταλάβει κανείς, και μια δοκιμή «τι γίνεται αν κοπεί το ρεύμα». Ο κωδικός του root είναι owl.",
          missions: [
            { t: "Συνδέσου και δες το cluster (Datacenter → Summary)", hint: "🌐 Browser → owl → Login. Αριστερά, πάνω-πάνω: 🗄 Datacenter.", check: function (st) { return !!(st.flags.login && st.flags.dcSum); } },
            { t: "Η VM shop δεν ξεκινά: επανέφερέ τη από το backup της χθεσινής νύχτας και ξεκίνα τη", hint: "Δες πρώτα το κόκκινο task κάτω (κλικ = log). Μετά 104 (shop) → Backup → ↺ Restore (11/01 23:00) → Yes → ▶ Start.", check: function (st) { var v = window.DCSIM.api.vm(st, "shop"); return (st.flags.restored || []).indexOf(104) >= 0 && v.state === "running"; } },
            { t: "Συντήρηση στον pve1: μετακίνησε ΖΩΝΤΑΝΑ τις web, db και build στον pve2", hint: "Σε κάθε VM του pve1: ⇆ Migrate → Target: pve2 → Migrate. Μην τις σβήσεις: με τη VM σε λειτουργία, η μετακίνηση γίνεται «online».", check: function (st) { var a = window.DCSIM.api; return ["web", "db", "build"].every(function (n) { var v = a.vm(st, n); return v.node === "pve2" && v.live && v.state === "running"; }); } },
            { t: "Κλείσε τον pve1, χωρίς να σταματήσει καμία VM", hint: "pve1 → ⏻ Shutdown (ή στην Αίθουσα). Η κονσόλα «χάνεται»; Ήσουν συνδεδεμένος στον pve1: άνοιξε https://192.168.1.11:8006 (ο pve2).", check: function (st) { var a = window.DCSIM.api; return st.flags.nodeOff_pve1 && !a.nodeOn(st, "pve1") && st.vms.every(function (v) { return v.state === "running"; }); } },
            { t: "Ο τεχνικός άλλαξε τον ανεμιστήρα: άναψε ξανά τον pve1", hint: "🏭 Αίθουσα → SRV-PVE1 → ⏻ Άναψε.", check: function (st) { return st.flags.nodeBack_pve1 && window.DCSIM.api.nodeOn(st, "pve1"); } },
            { t: "Βάλε τη web και τη db στο High Availability (HA)", hint: "Datacenter → HA → ➕ Add → 100 (web) → Add. Ξανά για το 101 (db).", check: function (st) { return st.ha.indexOf(100) >= 0 && st.ha.indexOf(101) >= 0; } },
            { t: "Δοκιμή: βγάλε το καλώδιο ρεύματος του κόμβου όπου τρέχουν. Η web και η db πρέπει να ξεκινήσουν μόνες τους στον άλλο", hint: "🏭 Αίθουσα → SRV-PVE2 → 🔌 Βγάλε το καλώδιο. Μετά δες στην κονσόλα (του pve1!) πού τρέχουν.", check: function (st) { var m = st.flags.haMoved || []; return m.indexOf("web") >= 0 && m.indexOf("db") >= 0; } }
          ],
          asks: [
            { q: "Πόσα ms «πάγωσε» η web στη ζωντανή μετακίνηση; (Tasks → το log του Migrate)", a: function (st) { var v = window.DCSIM.api.vm(st, "web"); return v && v.mdown ? [String(v.mdown), v.mdown + " ms", v.mdown + "ms"] : []; } },
            { q: "Ποιες VM ΔΕΝ ξεκίνησαν μόνες τους μετά το κόψιμο του ρεύματος; (μία είναι αρκετή)", a: function (st) { return st.flags.haLost || []; } }
          ] },
        { id: "e11b", type: "quiz", tag: "Εύκολο", title: "Γιατί εικονικοποίηση; Και τι είναι το cloud;",
          desc: "Μια εταιρεία δεν «παίζει» με VM: κερδίζει χρήματα και ησυχία. Αντιστοίχισε κάθε σενάριο με το όφελος ή το είδος cloud που περιγράφει.",
          hint: "IaaS = νοικιάζεις VM (εσύ βάζεις ΛΣ). PaaS = νοικιάζεις έτοιμη πλατφόρμα για τον κώδικά σου. SaaS = χρησιμοποιείς έτοιμη εφαρμογή στον browser.",
          opts: ["εξοικονόμηση υλικού", "απομόνωση", "ανάκαμψη", "δοκιμές", "IaaS", "PaaS", "SaaS"],
          items: [
            { q: "4 παλιοί server γίνονται 4 VM σε έναν: λιγότερο ρεύμα, λιγότερος χώρος", a: "εξοικονόμηση υλικού" },
            { q: "Ένας ιός στη VM του site δεν φτάνει στη VM της βάσης", a: "απομόνωση" },
            { q: "Ο δίσκος χάλασε: restore από backup και η VM ξαναδουλεύει σε 5 λεπτά", a: "ανάκαμψη" },
            { q: "Δοκιμάζεις τη νέα έκδοση του Kastro σε κλώνο, πριν τη δουν οι παίκτες", a: "δοκιμές" },
            { q: "Νοικιάζεις με την ώρα μια VM με 4 πυρήνες σε έναν πάροχο cloud", a: "IaaS" },
            { q: "Ανεβάζεις μόνο τον κώδικα του site και ο πάροχος φροντίζει server και ΛΣ", a: "PaaS" },
            { q: "Γράφεις στο Gmail ή στο Google Docs, χωρίς να εγκαταστήσεις τίποτα", a: "SaaS" }
          ] }
      ]
    }
  ];

  var ALG = { fcfs: "FCFS", sjf: "SJF", srtf: "SRTF", rr: "Round Robin", prio: "Priority", "prio-p": "Priority με διακοπή" };
  function preemptive(e) { return e.alg === "srtf" || e.alg === "rr" || e.alg === "prio-p"; }

  function today() { var t = new Date(); t.setHours(0, 0, 0, 0); return t; }
  function parseDate(d) { var p = d.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function norm(s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim(); }
  function exKey(e) { return "sls:" + e.id; }
  function isDone(e) { return api.isDone(exKey(e)); }
  function work(e, v) {
    if (v !== undefined) { store("sls:w:" + e.id, JSON.stringify(v)); return v; }
    try { return JSON.parse(store("sls:w:" + e.id)) || {}; } catch (x) { return {}; }
  }
  // αριθμός με κόμμα ή τελεία (ή κλάσμα 13/3). Με 2 δεκαδικά γίνεται δεκτή η στρογγυλοποίηση.
  function numOk(v, target) {
    var s = String(v == null ? "" : v).trim().replace(/\s/g, "").replace(",", "."), x, frac = /^(-?\d+)\/(\d+)$/.exec(s);
    if (frac) x = +frac[1] / +frac[2];
    else if (/^-?\d+(\.\d+)?$/.test(s)) x = +s;
    else return false;
    if (frac || Math.abs(target - Math.round(target)) < 1e-9) return Math.abs(x - target) < 1e-6;
    var d = (s.split(".")[1] || "").length;
    return d > 0 && Math.abs(x - target) <= 0.5 * Math.pow(10, -d) + 1e-9;
  }

  var L = { lesson: null, idx: 0, el: null, oses: null, ex: null, brush: 0 }, exSims = {};
  function curLesson() { return LESSONS.filter(function (l) { return l.id === L.lesson; })[0]; }
  function defaultLesson() {
    var saved = store("sls:lesson");
    if (saved === "free" || LESSONS.some(function (l) { return l.id === saved; })) return saved;
    var t = today(), best = LESSONS[0].id;
    LESSONS.forEach(function (l) { if (parseDate(l.date) <= t) best = l.id; });
    return best;
  }
  function firstOpen(l) { var i = l.ex.findIndex(function (x) { return !isDone(x); }); return i < 0 ? 0 : i; }
  function typeLabel(e) { return e.type === "dc" ? "🏭 προσομοίωση" : e.type === "vm" ? "💻 προσομοίωση" : e.type === "game" ? "🎮 παιχνίδι" : e.type === "quiz" ? "❓ κουίζ" : e.type === "gantt" ? "📊 Gantt" : e.os === "linux" ? "🐧 bash" : "🪟 cmd"; }
  function lname(l) { return l.label || "Εργαστήριο " + l.num; }   // label: π.χ. «Επανάληψη 3–4» αντί για «Εργαστήριο N»
  function lessonDone(l) { return l.ex.filter(isDone).length; }

  function render(el, oses, theApi) {
    api = theApi; L.el = el; L.oses = oses;
    if (!L.lesson) { L.lesson = defaultLesson(); var l0 = curLesson(); if (l0) L.idx = firstOpen(l0); }
    var t = today(), freeDone = MISSIONS.windows.concat(MISSIONS.linux).filter(function (m) { return api.isDone(key(m)); }).length;
    el.innerHTML =
      '<div class="sl">' +
        '<div class="py-lessons" role="tablist">' +
          LESSONS.map(function (l) {
            return '<button type="button" role="tab" data-lesson="' + l.id + '" aria-selected="' + (L.lesson === l.id) + '">' +
              "<b>" + esc(lname(l)) + "</b><span>" + esc(l.short) + (parseDate(l.date) > t ? " · 🔜" : "") + "</span><i>" + lessonDone(l) + "/" + l.ex.length + "</i></button>";
          }).join("") +
          '<button type="button" role="tab" data-lesson="free" aria-selected="' + (L.lesson === "free") + '"><b>🧪 Ελεύθερο</b><span>τερματικό & αποστολές</span><i>' + freeDone + "/" + (MISSIONS.windows.length + MISSIONS.linux.length) + "</i></button>" +
        "</div>" +
        '<div class="sl-body"></div>' +
      "</div>";
    el.querySelector(".py-lessons").addEventListener("click", function (e) {
      var b = e.target.closest("[data-lesson]");
      if (!b) return;
      L.lesson = b.dataset.lesson; store("sls:lesson", L.lesson);
      var l = curLesson(); L.idx = l ? firstOpen(l) : 0;
      render(el, oses, api);
    });
    showLesson();
  }

  function showLesson() {
    var body = L.el.querySelector(".sl-body"), l = curLesson();
    L.ex = null;
    if (!l) { mount(body, L.oses); return; }
    body.innerHTML = '<div class="py-grid"><div class="py-main"><div class="py-task sticker"></div><div class="sl-work"></div></div><aside class="missions sticker py-list"></aside></div>';
    body.querySelector(".py-list").addEventListener("click", function (e) {
      var li = e.target.closest("li.ms");
      if (!li) return;
      L.idx = +li.dataset.i; renderList(); loadEx();
      body.querySelector(".py-task").scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
    renderList(); loadEx();
  }

  function renderList() {
    var l = curLesson(), box = L.el.querySelector(".py-list");
    if (!l || !box) return;
    var done = lessonDone(l);
    box.innerHTML = '<div class="ms-head"><b>🎯 ' + esc(lname(l)) + '</b><span class="pill">' + done + "/" + l.ex.length + "</span></div>" +
      '<div class="py-ltitle">' + esc(l.title) + "</div>" +
      '<div class="xpbar"><i style="width:' + (done / l.ex.length * 100) + '%"></i></div>' +
      '<ol class="ms-list">' + l.ex.map(function (e, i) {
        var ok = isDone(e);
        return '<li class="ms' + (ok ? " done" : "") + (i === L.idx ? " open" : "") + '" data-i="' + i + '"><button type="button" class="ms-row">' +
          '<span class="ms-ico">' + (ok ? "✓" : i + 1) + '</span><span class="ms-t">' + esc(e.title) + '<small class="py-tag">' + esc(e.tag) + " · " + typeLabel(e) + "</small></span>" +
          '<span class="ms-xp">' + (ok ? "" : "+" + EX_XP) + "</span></button></li>";
      }).join("") + "</ol>";
    var tab = L.el.querySelector('[data-lesson="' + l.id + '"] i');
    if (tab) tab.textContent = done + "/" + l.ex.length;
  }

  function paintTask() {
    var e = L.ex, l = curLesson(), task = L.el.querySelector(".py-task");
    if (!e || !task) return;
    task.innerHTML =
      '<div class="top" style="display:flex;gap:8px;flex-wrap:wrap"><span class="pill">' + esc(lname(l)) + '</span><span class="pill new">' + esc(e.tag) + "</span>" +
        (e.type === "gantt" ? '<span class="pill warn">' + ALG[e.alg] + (e.alg === "rr" ? " · κβάντο " + e.q : "") + "</span>" : "") +
        '<span class="pill">+' + EX_XP + " XP</span>" + (isDone(e) ? '<span class="pill ok">✓ Λύθηκε</span>' : "") + "</div>" +
      "<h3>" + esc(e.title) + "</h3><p>" + esc(e.desc) + "</p>" + refHTML(e);
  }

  // ---------- πού βρίσκεται η θεωρία κάθε άσκησης στις διαφάνειες ----------
  // DECKS: όνομα και PDF στο site (null = δεν έχει ανέβει ακόμα)  ·  REFS: άσκηση → [deck, [διαφάνειες]]
  var DECKS = {
    "1t": ["Θεωρία 1", "files/markopoulo/sls-01-theoria.pdf"], "1p": ["Πρακτικό 1", "files/markopoulo/sls-01-praktiko.pdf"],
    "2t": ["Θεωρία 2", "files/markopoulo/sls-02-theoria.pdf"], "2p": ["Πρακτικό 2", "files/markopoulo/sls-02-praktiko.pdf"],
    "3": ["Εργαστήριο 3", "files/markopoulo/sls-03-fcfs-sjf.pdf?v=2"], "4": ["Εργαστήριο 4", "files/markopoulo/sls-04-rr-srtf-priority.pdf"],
    "5": ["Εργαστήριο 5", "files/markopoulo/sls-05-cmd.pdf"],
    "6": ["Εργαστήριο 6", "files/markopoulo/sls-06-windows-gui.pdf"], "7": ["Εργαστήριο 7", "files/markopoulo/sls-07-vlaves.pdf"],
    "8": ["Εργαστήριο 8", "files/markopoulo/sls-08-virtualbox-ubuntu.pdf"], "9": ["Εργαστήριο 9", "files/markopoulo/sls-09-ubuntu-gnome.pdf"],
    "10": ["Εργαστήριο 10", "files/markopoulo/sls-10-dikaiomata-apt.pdf"],
    "11": ["Εργαστήριο 11", "files/markopoulo/sls-11-eikonikopoiisi.pdf"]
  };
  var REFS = {
    e1a: ["1t", [6, 9]], e1b: ["1t", [7]], e1c: ["1p", [6]], e1d: ["1p", [10]], e1e: ["1p", [16]], e1f: ["1t", [10, 11]], e1g: ["1t", [13, 14]], e1h: ["1t", [8]],
    e1i: ["1p", [8]], e1j: ["1p", [9]], e1k: ["1p", [11]], e1l: ["1p", [12]], e1m: ["1p", [17]], e1n: ["1p", [18]], e1o: ["1p", [19]],
    e2a: ["2t", [6, 7]], e2b: ["2t", [8]], e2c: ["2p", [4, 13]], e2d: ["2p", [5, 6]], e2e: ["2p", [6, 13]], e2f: ["2t", [10, 12]], e2g: ["2p", [16, 17]], e2h: ["2t", [10, 15]],
    e2i: ["2p", [6]], e2j: ["2p", [14]], e2k: ["2p", [10]], e2l: ["2p", [12, 17]], e2m: ["2p", [16]], e2n: ["2p", [15]], e2o: ["2p", [15]],
    e3a: ["3", [3]], e3b: ["3", [6, 8]], e3c: ["3", [10, 11]], e3d: ["3", [13]], e3e: ["3", [15, 16]], e3f: ["3", [15, 18]], e3g: ["3", [20]], e3h: ["3", [22]], e3i: ["3", [24]],
    e3j: ["3", [26]], e3k: ["3", [26]], e3l: ["3", [28]], e3m: ["3", [28]], e3n: ["3", [30]], e3o: ["3", [31]],
    e4a: ["4", [3]], e4b: ["4", [5, 6, 7, 8]], e4c: ["4", [6, 7, 10]], e4d: ["4", [13, 14]], e4e: ["4", [13, 16]], e4f: ["4", [18, 19]], e4g: ["4", [21, 22]], e4h: ["4", [24]], e4i: ["4", [26]], e4j: ["4", [12, 28]],
    e4k: ["4", [30]], e4l: ["4", [30]], e4m: ["4", [32]], e4n: ["4", [32]], e4o: ["4", [34]], e4p: ["4", [34]],
    r34a: ["4", [3, 37]], r34b: ["3", [6, 15]], r34c: ["3", [10, 15]], r34d: ["4", [6, 7]], r34e: ["4", [13]], r34f: ["4", [24, 25]], r34g: ["4", [18]], r34h: ["4", [21]],
    r34i: ["4", [3, 25]], r34j: ["4", [6, 7]], r34k: ["4", [13]], r34l: ["4", [26, 27]], r34m: ["3", [28]], r34n: ["3", [30]], r34o: ["4", [6, 7]],
    e5w: ["5", [4]], e5kastro: ["5", [6, 7, 8, 9, 10]], e5m: ["5", [12]], e5n: ["5", [14]], e5o: ["5", [15]],
    e6a: ["6", [3]], e6b: ["6", [5]], e6c: ["6", [7]], e6d: ["6", [7]], e6e: ["6", [9]], e6f: ["6", [9]], e6g: ["6", [12]], e6h: ["6", [12]],
    e6i: ["6", [16]], e6j: ["6", [16]], e6k: ["6", [18]], e6l: ["6", [20]],
    e7a: ["7", [3]], e7b: ["7", [5]], e7c: ["7", [7]], e7d: ["7", [7]], e7e: ["7", [7]], e7f: ["7", [7]], e7g: ["7", [10]], e7h: ["7", [12]],
    e7i: ["7", [13]], e7j: ["7", [15]], e7k: ["7", [17]],
    e8a: ["8", [3]], e8vm: ["8", [5, 6, 7, 8]], e8snap: ["8", [9]], e8clone: ["8", [10]], e8win: ["8", [11]], e8faults: ["8", [12]],
    e9desk: ["9", [3, 4, 5, 6, 7]], e9disk: ["9", [8]], e9users: ["9", [9]], e9net: ["9", [10]], e9tidy: ["9", [11]], e9update: ["9", [12]], e9b: ["9", [5]],
    e10a: ["10", [3]], e10b: ["10", [5]], e10perm: ["10", [5]], e10sudo: ["10", [8, 10]], e10apt: ["10", [13]], e10proc: ["10", [15]], e10tar: ["10", [17]], e10k: ["10", [19]], e10l: ["10", [21]],
    e11a: ["11", [3, 12]], e11room: ["11", [4, 5]], e11net: ["11", [6, 7]], e11ha: ["11", [8, 9]], e11b: ["11", [4, 10, 13]]
  };
  function refHTML(e) {
    var r = REFS[e.id], d = r && DECKS[r[0]];
    if (!d) return "";
    var pages = r[1].map(function (n) {
      return d[1] ? '<a href="' + d[1] + "#page=" + n + '" target="_blank" rel="noopener">' + n + "</a>" : String(n);
    }).join(", ");
    return '<div class="sl-ref">📖 Στις διαφάνειες: <b>' + esc(d[0]) + "</b> · " + (r[1].length > 1 ? "διαφάνειες " : "διαφάνεια ") + pages + "</div>";
  }

  function loadEx() {
    var l = curLesson(), e = l.ex[L.idx] || l.ex[0], box = L.el.querySelector(".sl-work");
    L.ex = e;
    paintTask();
    var grid = L.el.querySelector(".py-grid");
    if (grid) grid.classList.toggle("kg-wide", e.type === "game" || e.type === "vm" || e.type === "dc");   // το παιχνίδι και οι προσομοιώσεις πιάνουν όλο το πλάτος
    if (e.type === "game") gameView(box, e);
    else if (e.type === "vm") vmView(box, e);
    else if (e.type === "dc") dcView(box, e);
    else if (e.type === "quiz") quizView(box, e);
    else if (e.type === "gantt") ganttView(box, e);
    else termView(box, e);
  }

  // προσομοίωση VirtualBox + Ubuntu (Εργαστήρια 8 και 9): όλη η λογική είναι στο vmsim.js
  // άσκηση { type: "vm", preset: "fresh" | "faults" | "desk", missions: [{ t, hint, check(st, api) }], asks: [...] }
  function vmView(box, e) {
    if (!window.VMSIM) { box.innerHTML = '<div class="sticker sl-card">Η προσομοίωση δεν φόρτωσε. Ανανέωσε τη σελίδα (Ctrl + F5).</div>'; return; }
    window.VMSIM.view(box, e, {
      done: isDone(e),
      solved: function () { solved(e); },
      askOk: function (i, v, st) { return askOk(e, st, i, v); },
      answers: function () { return work(e).a || []; },
      saveAnswers: function (a) { var w = work(e); w.a = a; work(e, w); }
    });
  }

  // προσομοίωση «μηχανοστάσιο» με Proxmox VE (Εργαστήριο 11): όλη η λογική είναι στο dcsim.js
  // άσκηση { type: "dc", preset: "p2v" | "intnet" | "ha", missions: [{ t, hint, check(st, api) }], asks: [...] }
  function dcView(box, e) {
    if (!window.DCSIM) { box.innerHTML = '<div class="sticker sl-card">Η προσομοίωση δεν φόρτωσε. Ανανέωσε τη σελίδα (Ctrl + F5).</div>'; return; }
    window.DCSIM.view(box, e, {
      done: isDone(e),
      solved: function () { solved(e); },
      askOk: function (i, v, st) { return askOk(e, st, i, v); },
      answers: function () { return work(e).a || []; },
      saveAnswers: function (a) { var w = work(e); w.a = a; work(e, w); }
    });
  }

  // όταν λυθεί μια άσκηση
  function solved(e) {
    if (isDone(e)) return;
    api.award(exKey(e), EX_XP, "🎯 " + e.title + " · +" + EX_XP + " XP");
    var l = LESSONS.filter(function (x) { return x.ex.indexOf(e) >= 0; })[0];
    if (l && l.ex.every(isDone)) setTimeout(function () { api.celebrate("🏆 Ολοκλήρωσες όλες τις ασκήσεις: " + lname(l) + "!"); }, 900);
    if (L.ex === e) { renderList(); paintTask(); }
  }

  function toolsHTML(e, check) {
    return '<div class="sl-hint" hidden>💡 ' + esc(e.hint || "") + "</div>" +
      '<div class="sl-tools">' + (check ? '<button type="button" class="btn py-checkbtn" data-act="check">✔ Έλεγχος</button>' : "") +
        (e.hint ? '<button type="button" class="btn check" data-act="hint">💡 Υπόδειξη</button>' : "") +
        '<button type="button" class="btn check" data-act="reset" title="Σβήνει τις απαντήσεις σου">↺ Από την αρχή</button></div>' +
      '<div class="sl-out" aria-live="polite"></div>';
  }
  function toggleHint(card, btn) {
    var h = card.querySelector(".sl-hint");
    h.hidden = !h.hidden;
    btn.textContent = h.hidden ? "💡 Υπόδειξη" : "🙈 Κρύψε την υπόδειξη";
  }
  function outHTML(lines) { return lines.map(function (x) { return '<div class="' + x.c + '">' + esc(x.s) + "</div>"; }).join(""); }

  // ---------- κουίζ ----------
  var GR = "αβγδεζηθικλμνξοπ";
  function quizView(box, e) {
    var w = work(e), sel = w.sel || [];
    box.innerHTML = '<div class="sticker sl-card"><ol class="sl-quiz">' + e.items.map(function (it, i) {
      var opts = it.opts || e.opts;
      return '<li data-i="' + i + '"><div class="sl-q"><b>' + GR[i] + ".</b> " + esc(it.q) + "</div>" +
        (it.num != null
          ? '<div class="sl-ask"><span>Μέσος χρόνος αναμονής =</span><input class="sl-in" data-num inputmode="decimal" autocomplete="off" value="' + esc(sel[i] || "") + '" aria-label="' + esc(it.q) + '"></div>'
          : '<div class="sl-opts">' + opts.map(function (o) { return '<button type="button" class="sl-opt" data-o="' + esc(o) + '" aria-pressed="' + (sel[i] === o) + '">' + esc(o) + "</button>"; }).join("") + "</div>") +
        '<div class="sl-why" hidden></div></li>';
    }).join("") + "</ol>" + toolsHTML(e, true) + "</div>";
    var card = box.firstChild, out = card.querySelector(".sl-out");
    function save() { w.sel = sel; work(e, w); }
    card.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-o]");
      if (b) {
        var li = b.closest("li"), i = +li.dataset.i;
        sel[i] = b.dataset.o; save();
        li.querySelectorAll("[data-o]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
        li.classList.remove("ok", "bad");
        return;
      }
      var a = ev.target.closest("[data-act]");
      if (!a) return;
      if (a.dataset.act === "hint") toggleHint(card, a);
      else if (a.dataset.act === "reset") { if (!sel.length || confirm("Να σβηστούν οι απαντήσεις σου;")) { w.sel = []; work(e, w); quizView(box, e); } }
      else if (a.dataset.act === "check") {
        var right = 0, empty = 0;
        e.items.forEach(function (it, i) {
          var li = card.querySelector('li[data-i="' + i + '"]'), v = sel[i];
          var ok = it.num != null ? numOk(v, it.num) : v === it.a;
          if (v == null || v === "") empty++;
          if (ok) right++;
          li.classList.toggle("ok", ok);
          li.classList.toggle("bad", !ok && v != null && v !== "");
          var why = li.querySelector(".sl-why");
          why.hidden = !(ok && it.why);
          if (ok && it.why) why.textContent = "✓ " + it.why;
        });
        var n = e.items.length, lines;
        if (right === n) lines = [{ c: "good big", s: "🎉 Σωστό! Όλες οι απαντήσεις είναι σωστές (" + n + "/" + n + ")" }];
        else {
          lines = [{ c: "bad big", s: "🧪 Σωστές " + right + " από " + n + ". Συνέχισε, είσαι κοντά!" }];
          if (empty) lines.push({ c: "tip", s: "Δεν απάντησες σε " + (empty === 1 ? "1 ερώτηση" : empty + " ερωτήσεις") + "." });
          if (n - right - empty > 0) lines.push({ c: "tip", s: "Όσες έχουν κόκκινο περίγραμμα θέλουν άλλη απάντηση." + (e.hint ? " Αν κολλήσεις, πάτα 💡 Υπόδειξη." : "") });
        }
        out.innerHTML = outHTML(lines);
        if (right === n) solved(e);
      }
    });
    card.addEventListener("input", function (ev) {
      var inp = ev.target.closest("[data-num]");
      if (!inp) return;
      var li = inp.closest("li");
      sel[+li.dataset.i] = inp.value; save();
      li.classList.remove("ok", "bad");
    });
  }

  // ---------- διάγραμμα Gantt ----------
  var gDrag = null;
  document.addEventListener("pointerup", function () { gDrag = null; });
  document.addEventListener("pointercancel", function () { gDrag = null; });

  function ganttView(box, e) {
    var P = e.procs, n = P.length, sol = schedule(P, e.alg, e.q), T = sol.cells.length, pre = preemptive(e), hasPrio = /^prio/.test(e.alg);
    var w = work(e);
    if (!w.g || w.g.length !== T) w.g = sol.cells.map(function () { return null; });
    w.v = w.v || {};
    if (L.brush >= n) L.brush = 0;
    var cols = "grid-template-columns:repeat(" + T + ",minmax(30px,1fr))";
    function pname(i) { return '<span class="sl-p" style="--pc:' + PCOL[i] + '"><i></i>' + esc(P[i][0]) + "</span>"; }
    function inp(f, label) { return '<input class="sl-in" data-f="' + f + '" inputmode="decimal" autocomplete="off" value="' + esc(w.v[f] || "") + '" aria-label="' + esc(label) + '">'; }
    var axis = "";
    for (var t = 0; t < T; t++) axis += "<span>" + t + "</span>";
    axis += '<span class="end">' + T + "</span>";

    box.innerHTML = '<div class="sticker sl-card">' +
      '<div class="sl-lbl">Δεδομένα' + (e.alg === "rr" ? ' <span class="pill warn">κβάντο = ' + e.q + "</span>" : "") + (hasPrio ? ' <span class="pill">προτεραιότητα 1 = πιο σημαντική</span>' : "") + "</div>" +
      '<div class="sl-scroll"><table class="sl-tab"><thead><tr><th>Διεργασία</th><th>Άφιξη</th><th>Εκτέλεση</th>' + (hasPrio ? "<th>Προτερ.</th>" : "") + "</tr></thead><tbody>" +
        P.map(function (p, i) { return "<tr><td>" + pname(i) + "</td><td>" + p[1] + "</td><td>" + p[2] + "</td>" + (hasPrio ? "<td>" + p[3] + "</td>" : "") + "</tr>"; }).join("") +
      "</tbody></table></div>" +
      '<div class="sl-lbl">Διάγραμμα Gantt <small>διάλεξε διεργασία και πάτα τα κουτάκια (με το ποντίκι μπορείς και να σύρεις)</small></div>' +
      '<div class="sl-brush" role="group" aria-label="Διεργασία για χρωμάτισμα">' +
        P.map(function (p, i) { return '<button type="button" data-b="' + i + '" style="--pc:' + PCOL[i] + '" aria-pressed="' + (L.brush === i) + '">' + esc(p[0]) + "</button>"; }).join("") +
        '<button type="button" class="sl-eraser" data-b="-1" aria-pressed="' + (L.brush === -1) + '">⌫ Σβήστρα</button>' +
        '<button type="button" class="sl-clear" data-act="clear">✕ Άδειασμα</button>' +
      "</div>" +
      '<div class="sl-gwrap"><div class="sl-gin" style="min-width:' + (T * 30) + 'px">' +
        '<div class="sl-gantt" style="' + cols + '">' + sol.cells.map(function (c, t) { return '<div class="sl-c" data-t="' + t + '" role="button" aria-label="Κουτάκι ' + t + "→" + (t + 1) + '"></div>'; }).join("") + "</div>" +
        '<div class="sl-axis" style="' + cols + '">' + axis + "</div>" +
      "</div></div>" +
      '<div class="sl-lbl">Πίνακας χρόνων</div>' +
      '<div class="sl-scroll"><table class="sl-tab"><thead><tr><th>Διεργασία</th>' + (pre ? "" : "<th>Αρχίζει</th>") + "<th>Τελειώνει</th><th>Αναμονή<small>" + (pre ? "τέλος − άφιξη − εκτέλεση" : "αρχίζει − άφιξη") + "</small></th></tr></thead><tbody>" +
        P.map(function (p, i) {
          return "<tr><td>" + pname(i) + "</td>" + (pre ? "" : "<td>" + inp(i + "s", p[0] + " αρχίζει") + "</td>") + "<td>" + inp(i + "f", p[0] + " τελειώνει") + "</td><td>" + inp(i + "w", p[0] + " αναμονή") + "</td></tr>";
        }).join("") +
      "</tbody></table></div>" +
      '<div class="sl-ask sl-avg"><span><b>Μέσος χρόνος αναμονής</b> =</span>' + inp("avg", "Μέσος χρόνος αναμονής") + "</div>" +
      toolsHTML(e, true) + "</div>";

    var card = box.firstChild, g = card.querySelector(".sl-gantt"), out = card.querySelector(".sl-out"), skipClick = false;
    function save() { work(e, w); }
    function paint(t) {
      var c = g.children[t], v = w.g[t];
      c.style.background = v == null ? "" : PCOL[v];
      c.textContent = v == null ? "" : P[v][0];
      c.classList.toggle("on", v != null);
    }
    function set(t, v) { if (w.g[t] === v) return; w.g[t] = v; paint(t); g.children[t].classList.remove("bad"); save(); }
    function pick(t) { var b = L.brush; return b >= 0 && w.g[t] !== b ? b : null; }
    for (var k = 0; k < T; k++) paint(k);

    g.addEventListener("pointerdown", function (ev) {
      var c = ev.target.closest(".sl-c");
      skipClick = ev.pointerType === "mouse";
      if (!c || !skipClick) return;
      ev.preventDefault();
      var t = +c.dataset.t;
      gDrag = { g: g, v: pick(t) };
      set(t, gDrag.v);
    });
    g.addEventListener("pointerover", function (ev) {
      var c = ev.target.closest(".sl-c");
      if (c && gDrag && gDrag.g === g && (ev.buttons & 1)) set(+c.dataset.t, gDrag.v);
    });
    g.addEventListener("click", function (ev) {
      if (skipClick) { skipClick = false; return; }
      var c = ev.target.closest(".sl-c");
      if (c) { var t = +c.dataset.t; set(t, pick(t)); }
    });
    card.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-b]");
      if (b) {
        L.brush = +b.dataset.b;
        card.querySelectorAll("[data-b]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
        return;
      }
      var a = ev.target.closest("[data-act]");
      if (!a) return;
      if (a.dataset.act === "hint") toggleHint(card, a);
      else if (a.dataset.act === "clear") { for (var t = 0; t < T; t++) set(t, null); }
      else if (a.dataset.act === "reset") {
        if (confirm("Να σβηστούν το Gantt και ο πίνακας;")) { work(e, {}); ganttView(box, e); }
      }
      else if (a.dataset.act === "check") out.innerHTML = outHTML(checkGantt(e, sol, w, card));
    });
    card.addEventListener("input", function (ev) {
      var i = ev.target.closest("[data-f]");
      if (!i) return;
      w.v[i.dataset.f] = i.value; save();
      i.classList.remove("ok", "bad");
    });
  }

  function checkGantt(e, sol, w, card) {
    var P = e.procs, pre = preemptive(e), lines = [], ok = true;
    var cells = card.querySelectorAll(".sl-c");
    cells.forEach(function (c) { c.classList.remove("bad"); });
    var bad = -1;
    for (var t = 0; t < sol.cells.length; t++) if (w.g[t] !== sol.cells[t]) { bad = t; break; }
    if (bad >= 0) {
      ok = false;
      cells[bad].classList.add("bad");
      lines.push({ c: "bad", s: "✘ Gantt: το κουτάκι " + bad + "→" + (bad + 1) + " δεν είναι σωστό (" + (w.g[bad] == null ? "είναι άδειο" : "έβαλες " + P[w.g[bad]][0]) + ")." });
      lines.push({ c: "tip", s: "💡 " + whyAt(e, sol, bad) });
    } else lines.push({ c: "good", s: "✔ Το διάγραμμα Gantt είναι σωστό." });

    var fields = pre ? [["f", "τέλος", sol.fin], ["w", "αναμονή", sol.wait]] : [["s", "αρχίζει", sol.start], ["f", "τέλος", sol.fin], ["w", "αναμονή", sol.wait]];
    var empty = 0, wrong = [], wrongKinds = {};
    P.forEach(function (p, i) {
      fields.forEach(function (f) {
        var el = card.querySelector('[data-f="' + i + f[0] + '"]'), v = w.v[i + f[0]];
        el.classList.remove("ok", "bad");
        if (v == null || String(v).trim() === "") { empty++; return; }
        if (numOk(v, f[2][i])) el.classList.add("ok");
        else { el.classList.add("bad"); wrong.push(p[0] + " " + f[1]); wrongKinds[f[0]] = 1; }
      });
    });
    if (empty || wrong.length) ok = false;
    if (empty) lines.push({ c: "bad", s: "✘ Συμπλήρωσε όλο τον πίνακα (λείπουν " + empty + " κουτάκια)." });
    if (wrong.length) {
      lines.push({ c: "bad", s: "✘ Λάθος στον πίνακα: " + wrong.slice(0, 4).join(", ") + (wrong.length > 4 ? " και άλλα " + (wrong.length - 4) : "") + "." });
      if (wrongKinds.s) lines.push({ c: "tip", s: "💡 Αρχίζει = η στιγμή που η διεργασία εμφανίζεται πρώτη φορά στο Gantt." });
      if (wrongKinds.f) lines.push({ c: "tip", s: "💡 Τελειώνει = η στιγμή που κλείνει το τελευταίο της κουτάκι στο Gantt." });
      if (wrongKinds.w) lines.push({ c: "tip", s: "💡 Αναμονή = " + (pre ? "τέλος − άφιξη − εκτέλεση." : "αρχίζει − άφιξη.") });
    }
    if (!empty && !wrong.length) lines.push({ c: "good", s: "✔ Ο πίνακας είναι σωστός." });

    var avgEl = card.querySelector('[data-f="avg"]'), av = w.v.avg;
    avgEl.classList.remove("ok", "bad");
    if (av == null || String(av).trim() === "") { ok = false; lines.push({ c: "bad", s: "✘ Λείπει ο μέσος χρόνος αναμονής." }); }
    else if (numOk(av, sol.avg)) { avgEl.classList.add("ok"); lines.push({ c: "good", s: "✔ Ο μέσος όρος είναι σωστός." }); }
    else {
      ok = false; avgEl.classList.add("bad");
      lines.push({ c: "bad", s: "✘ Ο μέσος όρος δεν είναι σωστός." });
      lines.push({ c: "tip", s: "💡 Πρόσθεσε τις αναμονές και διαίρεσε με το πλήθος των διεργασιών (" + P.length + "). Αν δεν βγαίνει ακριβής, γράψε 2 δεκαδικά (π.χ. 4,33)." });
    }
    lines.unshift(ok ? { c: "good big", s: "🎉 Σωστό! Gantt, πίνακας και μέσος όρος, όλα σωστά." } : { c: "bad big", s: "🧪 Σχεδόν! Δες τι χρειάζεται διόρθωση:" });
    if (ok) solved(e);
    return lines;
  }

  // εξήγηση για το πρώτο λάθος κουτάκι
  function whyAt(e, sol, t) {
    var P = e.procs, cx = sol.ctx[t], when = "Τη στιγμή " + t;
    function nm(i) { return P[i][0]; }
    if (cx.cur < 0) return when + " δεν περιμένει καμία διεργασία: όσες ήρθαν έχουν τελειώσει και η επόμενη δεν έχει φτάσει. Ο επεξεργαστής μένει άδειος, άφησε το κουτάκι λευκό.";
    if (e.alg === "rr") {
      if (!cx.fresh) return "Η " + nm(cx.cur) + " πήρε τον επεξεργαστή και τον κρατά μέχρι να λήξει το κβάντο (" + e.q + ") ή να τελειώσει.";
      return when + " η ουρά είναι: " + cx.queue.map(nm).join(" → ") + ". Τον επεξεργαστή τον παίρνει η πρώτη της ουράς. Όποια δεν τελειώνει στο κβάντο της πάει στο τέλος της ουράς, πίσω από όσες ήρθαν στο μεταξύ.";
    }
    if (e.alg === "srtf" || e.alg === "prio-p") {
      var lst = cx.cand.map(function (i) { return nm(i) + " (" + (e.alg === "srtf" ? "υπόλοιπο " + cx.rem[i] : "προτεραιότητα " + P[i][3]) + ")"; }).join(", ");
      return when + " έχουν φτάσει και δεν έχουν τελειώσει: " + lst + ". " + (e.alg === "srtf"
        ? "Το SRTF τρέχει όποια έχει τον μικρότερο υπόλοιπο χρόνο (σε ισοπαλία συνεχίζει αυτή που ήδη τρέχει)."
        : "Τρέχει η πιο σημαντική (μικρότερος αριθμός). Αν φτάσει πιο σημαντική, η τρέχουσα σταματά.");
    }
    if (!cx.fresh) return when + " τρέχει η " + nm(cx.cur) + " και το " + ALG[e.alg] + " δεν διακόπτει: συνεχίζει μέχρι να τελειώσει.";
    var desc = { fcfs: function (i) { return "άφιξη " + P[i][1]; }, sjf: function (i) { return "εκτέλεση " + P[i][2]; }, prio: function (i) { return "προτεραιότητα " + P[i][3]; } }[e.alg];
    var rule = { fcfs: "Το FCFS διαλέγει όποια ήρθε πρώτη.", sjf: "Το SJF διαλέγει αυτή με τη μικρότερη εκτέλεση (σε ισοπαλία, όποια ήρθε πρώτη).", prio: "Διαλέγεις την πιο σημαντική (μικρότερος αριθμός)." }[e.alg];
    return when + " ο επεξεργαστής είναι ελεύθερος. Έχουν φτάσει και περιμένουν: " + cx.cand.map(function (i) { return nm(i) + " (" + desc(i) + ")"; }).join(", ") + ". " + rule;
  }

  // ---------- αποστολές στο τερματικό ----------
  function exSim(e, keep) {
    var s = newSim(e.os);
    if (e.setup) e.setup(s);   // άσκηση με δικά της αρχεία (π.χ. η αποστολή Kastro)
    s.stepOk = keep || [];
    s.after = function (s) { termAfter(e, s); };
    return s;
  }
  function askOk(e, s, i, v) {
    if (e.asks[i].num != null) return numOk(v, e.asks[i].num);
    var a = e.asks[i].a, list = typeof a === "function" ? a(s) : a, val = norm(v);
    if (!val) return false;
    return list.some(function (x) {
      if (x instanceof RegExp) return x.test(val);
      var y = norm(x);
      return y === val || y.replace(/[\s.,]/g, "") === val.replace(/[\s.,]/g, "");
    });
  }
  function termAfter(e, s) {
    var newly = [];
    e.steps.forEach(function (st, i) { if (!s.stepOk[i] && st.check(s)) { s.stepOk[i] = true; newly.push(i); } });
    newly.forEach(function (i) { print(s, G("✔ Βήμα " + (i + 1) + ": " + e.steps[i].t)); });
    if (newly.length && L.ex === e && s === current) paintSteps(e, s);
    termTry(e, s);
  }
  function termTry(e, s) {
    if (isDone(e) || !e.steps.every(function (st, i) { return s.stepOk[i]; })) return;
    var ans = work(e).a || [];
    if (!(e.asks || []).every(function (q, i) { return askOk(e, s, i, ans[i]); })) {
      if (!s.askNag) { s.askNag = 1; print(s, T("Έκανες όλα τα βήματα! Συμπλήρωσε τώρα και τις απαντήσεις στα κουτάκια πάνω από το τερματικό.")); }
      return;
    }
    print(s, G("🏆 Η άσκηση «" + e.title + "» ολοκληρώθηκε! +" + EX_XP + " XP"));
    solved(e);
  }
  function paintSteps(e, s) {
    var ol = L.el.querySelector(".sl-st");
    if (!ol) return;
    var all = isDone(e);
    ol.innerHTML = e.steps.map(function (st, i) {
      var ok = all || s.stepOk[i];
      return '<li class="' + (ok ? "ok" : "") + '"><span class="sl-dot">' + (ok ? "✓" : i + 1) + '</span><span class="sl-stt"><span class="sl-tx">' + esc(st.t) + "</span>" +
        '<button type="button" class="ms-hint" data-h aria-label="Βοήθεια για το βήμα ' + (i + 1) + '">💡</button>' +
        '<span class="ms-help" hidden>Δοκίμασε' + (st.hint.length > 1 ? " (μία-μία)" : "") + ": " + st.hint.map(function (h) { return '<code data-cmd="' + esc(h) + '">' + esc(h) + "</code>"; }).join(" ") + "</span></span></li>";
    }).join("");
  }
  function termView(box, e) {
    var s = exSims[e.id] || (exSims[e.id] = exSim(e)), w = work(e), ans = w.a || [], done = isDone(e);
    current = s;
    box.innerHTML = '<div class="sticker sl-card"><div class="sl-lbl">Βήματα <small>' + (e.os === "linux" ? "στο τερματικό Linux" : "στη Γραμμή εντολών των Windows") + "</small></div><ol class=\"sl-st\"></ol>" +
      (e.asks ? '<div class="sl-lbl">Βρες και γράψε <small>η απάντηση βρίσκεται στην έξοδο των εντολών</small></div><div class="sl-asks">' + e.asks.map(function (q, i) {
        var ok = askOk(e, s, i, ans[i]) || (done && ans[i]);
        return '<label class="sl-ask"><span>' + esc(q.q) + '</span><input class="sl-in sl-wide' + (ok ? " ok" : "") + '" data-ask="' + i + '" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc(ans[i] || "") + '"><b class="sl-mark">' + (ok ? "✓" : "") + "</b></label>";
      }).join("") + "</div>" : "") +
      "</div>" +
      '<div class="sl-term">' + vtHTML(s) + "</div>" +
      '<div class="sl-tools"><button type="button" class="btn check" data-act="restart" title="Ο υπολογιστής ξεκινά από την αρχή· τα βήματα που έκανες μένουν">↺ Επανεκκίνηση υπολογιστή</button></div>';
    paintSteps(e, s);
    bindVT(box.querySelector(".sl-term"));
    var card = box.firstChild;
    card.addEventListener("click", function (ev) {
      var code = ev.target.closest("[data-cmd]");
      if (code) { fillCmd(code.dataset.cmd); return; }
      var h = ev.target.closest("[data-h]");
      if (h) { var help = h.parentNode.querySelector(".ms-help"); help.hidden = !help.hidden; }
    });
    card.addEventListener("input", function (ev) {
      var inp = ev.target.closest("[data-ask]");
      if (!inp) return;
      var i = +inp.dataset.ask, wk = work(e), sim = exSims[e.id];
      wk.a = wk.a || []; wk.a[i] = inp.value; work(e, wk);
      var ok = askOk(e, sim, i, inp.value);
      inp.classList.toggle("ok", ok);
      inp.parentNode.querySelector(".sl-mark").textContent = ok ? "✓" : "";
      if (ok) termTry(e, sim);
    });
    box.querySelector('[data-act="restart"]').addEventListener("click", function () {
      clearTimeout(s.timer);
      exSims[e.id] = exSim(e, s.stepOk.slice());
      termView(box, e);
    });
  }

  // ================= ΠΑΙΧΝΙΔΙ (escape room) =================
  // type: "game" — intro: [γραμμές ιστορίας], chapters: [{ title, icon, story, setup, steps, asks }], code: /regex/ (ο κωδικός παράδοσης)
  // Στα asks, piece: N = η απάντηση είναι το κομμάτι N του κωδικού (γεμίζει το «σακίδιο»).
  // Πόντοι: +10 κάθε κεφάλαιο, +20 η παράδοση, −2 κάθε υπόδειξη, −1 κάθε λάθος κωδικός. Η κατάσταση μένει στον browser της ομάδας.
  // brand: τα κείμενα της οθόνης (λείπουν = της αποστολής Kastro) · dashAt: πριν από ποιο κομμάτι μπαίνει η παύλα του κωδικού
  var G_PTS = { chapter: 10, vault: 20, hint: 2, wrong: 1 }, gSims = {}, GV = null;
  var G_BRAND = { ava: "🦉", logo: "PIXEL OWL", sub: "αποστολή Kastro", hero: "🏰", kick: "Escape room στη Γραμμή εντολών", name: "ΑΠΟΣΤΟΛΗ KASTRO",
    win: "ΤΟ KASTRO ΠΑΡΑΔΟΘΗΚΕ!", winText: "έσωσε την Pixel Owl.", cheer: "🏆 Το Kastro παραδόθηκε!" };
  function gB(e, k) { return (e.brand && e.brand[k]) || G_BRAND[k]; }
  function gDash(e, i) { return i === (e.dashAt == null ? 2 : e.dashAt) ? '<i class="kg-dash">–</i>' : ""; }
  function gState(e, v) {
    var k = "sls:game:" + e.id, st;
    if (v !== undefined) { store(k, JSON.stringify(v)); return v; }
    try { st = JSON.parse(store(k)) || {}; } catch (x) { st = {}; }
    st.ok = st.ok || e.chapters.map(function () { return []; });
    st.ans = st.ans || e.chapters.map(function () { return []; });
    st.done = st.done || e.chapters.map(function () { return false; });
    st.seen = st.seen || [];
    st.hints = st.hints || {};
    st.wrong = st.wrong || 0;
    st.cur = st.cur || 0;
    return st;
  }
  function gScore(st) {
    return Math.max(0, st.done.filter(Boolean).length * G_PTS.chapter + (st.won ? G_PTS.vault : 0) - Object.keys(st.hints).length * G_PTS.hint - st.wrong * G_PTS.wrong);
  }
  function gClock(st) {
    if (!st.t0) return "00:00";
    var sec = Math.max(0, Math.floor(((st.t1 || Date.now()) - st.t0) / 1000));
    return (sec >= 3600 ? Math.floor(sec / 3600) + ":" : "") + two(Math.floor(sec / 60) % 60) + ":" + two(sec % 60);
  }
  function gAskOk(ch, c, i, v) { return askOk(ch, gSims[GV.e.id + ":" + c] || {}, i, v); }
  function gPieces(e, st) {   // τα κομμάτια του κωδικού: [τιμή ή null]
    var out = [];
    e.chapters.forEach(function (ch, c) {
      (ch.asks || []).forEach(function (q, i) {
        if (q.piece == null) return;
        var v = st.ans[c][i];
        out[q.piece] = v && askOk(ch, {}, i, v) ? (q.num != null ? String(q.num) : String(v).trim().toUpperCase()) : null;
      });
    });
    return out;
  }
  function gSim(e, c, fresh) {
    var key = e.id + ":" + c;
    if (!fresh && gSims[key]) return gSims[key];
    var s = newSim(e.os || "windows"), ch = e.chapters[c];
    if (ch.setup) ch.setup(s);
    s.stepOk = (gState(e).ok[c] || []).slice();
    s.after = function (s) { gAfter(e, c, s); };
    return (gSims[key] = s);
  }
  function gAfter(e, c, s) {
    var ch = e.chapters[c], newly = [];
    ch.steps.forEach(function (x, i) { if (!s.stepOk[i] && x.check(s)) { s.stepOk[i] = true; newly.push(i); } });
    if (!newly.length) return;
    newly.forEach(function (i) { print(s, G("✔ Στόχος " + (i + 1) + ": " + ch.steps[i].t)); });
    var st = gState(e); st.ok[c] = s.stepOk.slice(); gState(e, st);
    if (GV && GV.e === e && GV.c === c) { gGoals(); gCheck(); }
  }
  // ολοκληρώθηκε το κεφάλαιο; (όλοι οι στόχοι και όλα τα ερωτήματα)
  function gCheck() {
    var e = GV.e, c = GV.c, ch = e.chapters[c], st = gState(e);
    if (st.done[c]) return;
    if (!ch.steps.every(function (x, i) { return st.ok[c][i]; })) return;
    if (!(ch.asks || []).every(function (q, i) { return gAskOk(ch, c, i, st.ans[c][i]); })) {
      var s = gSims[e.id + ":" + c];
      if (s && !s.askNag) { s.askNag = 1; print(s, T("Όλοι οι στόχοι έγιναν! Συμπληρώστε τώρα τα ερωτήματα πάνω από το τερματικό.")); }
      return;
    }
    st.done[c] = true; gState(e, st);
    gDraw();
  }

  function gameView(box, e) {
    clearInterval(GV && GV.timer);
    GV = { e: e, box: box, c: gState(e).cur };
    GV.timer = setInterval(function () {
      var el = GV && GV.box.querySelector(".kg-clock");
      if (!el) { clearInterval(GV && GV.timer); return; }
      el.textContent = gClock(gState(GV.e));
    }, 1000);
    gDraw();
  }
  function gHud(e, st) {
    var p = gPieces(e, st), slots = p.map(function (v, i) {
      return gDash(e, i) + '<span class="kg-slot' + (v ? " on" : "") + '" title="Κομμάτι ' + (i + 1) + '">' + (v ? esc(v) : "?") + "</span>";
    }).join("");
    return '<div class="kg-hud"><div class="kg-logo"><span>' + gB(e, "ava") + "</span><b>" + esc(gB(e, "logo")) + "</b><small>" + esc(gB(e, "sub")) + "</small></div>" +
      (st.team ? '<div class="kg-chip">👥 ' + esc(st.team) + "</div>" : "") +
      '<div class="kg-chip">⏱ <b class="kg-clock">' + gClock(st) + '</b></div><div class="kg-chip">⭐ <b>' + gScore(st) + "</b></div>" +
      '<div class="kg-bag" title="Ο κωδικός παράδοσης">🔑 ' + slots + "</div></div>";
  }
  function gMap(e, st) {
    var all = st.done.every(Boolean);
    return '<div class="kg-map">' + e.chapters.map(function (ch, c) {
      var open = c === 0 || st.done[c - 1], cls = st.done[c] ? "done" : open ? "open" : "lock";
      return '<button type="button" class="kg-node ' + cls + (GV.screen === "chap" && GV.c === c ? " here" : "") + '" data-node="' + c + '"' + (open ? "" : " disabled") + ">" +
        '<span class="kg-ico">' + (st.done[c] ? "✓" : open ? ch.icon : "🔒") + "</span><small>Κεφ. " + (c + 1) + "</small><b>" + esc(ch.title) + "</b></button>";
    }).join('<i class="kg-path"></i>') + '<i class="kg-path"></i>' +
      '<button type="button" class="kg-node vault ' + (st.won ? "done" : all ? "open" : "lock") + (GV.screen === "vault" ? " here" : "") + '" data-node="vault"' + (all ? "" : " disabled") + ">" +
      '<span class="kg-ico">' + (st.won ? "🏆" : all ? "🔐" : "🔒") + "</span><small>Τέλος</small><b>Η παράδοση</b></button></div>";
  }
  function gDraw() {
    var e = GV.e, st = gState(e), box = GV.box, html;
    GV.screen = !st.t0 ? "intro" : st.won ? "win" : GV.c === "vault" ? "vault" : "chap";
    if (GV.screen === "intro") {
      html = '<div class="kg-intro"><div class="kg-castle" aria-hidden="true">' + gB(e, "hero") + '</div><div class="kg-kick">' + esc(gB(e, "kick")) + '</div><h3 class="kg-title">' + esc(gB(e, "name")) + "</h3>" +
        '<div class="kg-story">' + e.intro.map(function (l, i) { return '<p style="--d:' + (0.3 + i * 0.7) + 's">' + esc(l) + "</p>"; }).join("") + "</div>" +
        '<ul class="kg-rules"><li>🗺 <b>' + e.chapters.length + ' κεφάλαια</b> και η παράδοση</li><li>🔑 κάθε κεφάλαιο κρύβει <b>κομμάτια του κωδικού</b></li><li>⏱ το χρονόμετρο ξεκινά τώρα</li><li>💡 κάθε υπόδειξη: <b>−' + G_PTS.hint + " πόντοι</b></li></ul>" +
        '<div class="kg-start"><input class="kg-team" maxlength="24" placeholder="Όνομα ομάδας" aria-label="Όνομα ομάδας" value="' + esc(st.team || "") + '"><button type="button" class="kg-btn" data-g="start">▶ Ξεκινάμε!</button></div></div>';
    } else if (GV.screen === "win") {
      html = gHud(e, st) + '<div class="kg-win"><div class="kg-trophy" aria-hidden="true">🏆</div><h3>' + esc(gB(e, "win")) + '</h3><p>Η ομάδα <b>' + esc(st.team || "χωρίς όνομα") + "</b> " + esc(gB(e, "winText")) + "</p>" +
        '<div class="kg-stats"><div><small>Χρόνος</small><b>' + gClock(st) + '</b></div><div><small>Πόντοι</small><b>⭐ ' + gScore(st) + '</b></div><div><small>Υποδείξεις</small><b>💡 ' + Object.keys(st.hints).length +
        '</b></div><div><small>Λάθος κωδικοί</small><b>❌ ' + st.wrong + "</b></div></div>" +
        '<p class="kg-note">📸 Δείξτε αυτή την οθόνη στον εκπαιδευτή.</p><button type="button" class="kg-btn ghost" data-g="again">↺ Νέο παιχνίδι</button></div>';
    } else if (GV.screen === "vault") {
      var p = gPieces(e, st);
      html = gHud(e, st) + gMap(e, st) + '<div class="kg-vault' + (GV.shake ? " shake" : "") + '"><div class="kg-safe" aria-hidden="true">🔐</div><h3>Η παράδοση</h3>' +
        "<p>Ενώστε τα κομμάτια σας: <b>" + esc(e.codeFormat) + "</b></p>" +
        '<div class="kg-bag big">' + p.map(function (v, i) { return gDash(e, i) + '<span class="kg-slot on">' + esc(v || "?") + "</span>"; }).join("") + "</div>" +
        '<div class="kg-start"><input class="kg-code" maxlength="16" placeholder="Ο κωδικός" aria-label="Ο κωδικός παράδοσης" autocomplete="off" spellcheck="false"><button type="button" class="kg-btn" data-g="open">🔓 Άνοιξε</button></div>' +
        '<p class="kg-err">' + (GV.shake ? "❌ Λάθος κωδικός! −" + G_PTS.wrong + " πόντος. Ξαναμετρήστε τα κομμάτια σας." : "&nbsp;") + "</p></div>";
      GV.shake = false;
    } else {
      var c = GV.c, ch = e.chapters[c], s = gSim(e, c);
      current = s;
      html = gHud(e, st) + gMap(e, st) +
        '<div class="kg-chap"><div class="kg-head"><span class="kg-big">' + ch.icon + "</span><div><small>ΚΕΦΑΛΑΙΟ " + (c + 1) + " / " + e.chapters.length + "</small><h3>" + esc(ch.title) + "</h3></div></div>" +
        '<div class="kg-msg"><span class="kg-ava" aria-hidden="true">' + gB(e, "ava") + "</span><p>" + esc(ch.story) + "</p></div>" +
        '<div class="kg-cols"><div class="kg-box"><h4>🎯 Στόχοι</h4><ol class="kg-goals"></ol></div>' +
        '<div class="kg-box"><h4>🔎 Ερωτήματα <small>η απάντηση είναι στην έξοδο των εντολών</small></h4>' + (ch.asks || []).map(function (q, i) {
          var v = st.ans[c][i] || "", ok = v && gAskOk(ch, c, i, v);
          return '<label class="kg-q' + (q.piece != null ? " key" : "") + '"><span>' + (q.piece != null ? "🔑 " : "") + esc(q.q) + "</span>" +
            '<input class="kg-in' + (ok ? " ok" : "") + '" data-q="' + i + '" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc(v) + '"><b class="kg-mark">' + (ok ? "✓" : "") + "</b></label>";
        }).join("") + "</div></div>" +
        '<div class="kg-term">' + vtHTML(s) + "</div>" +
        '<div class="kg-tools"><button type="button" class="kg-btn ghost" data-g="reset" title="Τα αρχεία του κεφαλαίου ξαναστήνονται από την αρχή· οι στόχοι που πετύχατε μένουν">↺ Ξαναστήσε τα αρχεία</button>' +
        '<button type="button" class="kg-btn ghost" data-g="restart">⏹ Νέα ομάδα</button></div></div>' +
        (st.done[c] && st.seen.indexOf(c) < 0 ? gDoneCard(e, st, c) : "");
    }
    box.innerHTML = '<div class="kg kg-' + GV.screen + '">' + html + "</div>";
    gBind();
    if (GV.screen === "chap") { gGoals(); bindVT(box.querySelector(".kg-term")); }
    var f = box.querySelector(".kg-team, .kg-code");
    if (f) try { f.focus({ preventScroll: true }); } catch (x) { /* */ }
  }
  function gDoneCard(e, st, c) {
    var ch = e.chapters[c], got = (ch.asks || []).filter(function (q) { return q.piece != null; }).map(function (q) { return gPieces(e, st)[q.piece]; });
    var last = c === e.chapters.length - 1;
    return '<div class="kg-over"><div class="kg-card"><div class="kg-big">' + ch.icon + "</div><h3>Κεφάλαιο " + (c + 1) + " · ολοκληρώθηκε!</h3>" +
      '<p class="kg-plus">+' + G_PTS.chapter + " ⭐</p>" +
      (got.length ? "<p>Βρήκατε " + (got.length > 1 ? "τα κομμάτια" : "το κομμάτι") + ' του κωδικού:</p><div class="kg-bag big">' + got.map(function (v) { return '<span class="kg-slot on pop">' + esc(v) + "</span>"; }).join("") + "</div>" : "") +
      '<button type="button" class="kg-btn" data-g="next">' + (last ? "🔐 Στην παράδοση!" : "Κεφάλαιο " + (c + 2) + " ▶") + "</button></div></div>";
  }
  function gGoals() {
    var e = GV.e, c = GV.c, ch = e.chapters[c], st = gState(e), ol = GV.box.querySelector(".kg-goals");
    if (!ol) return;
    ol.innerHTML = ch.steps.map(function (x, i) {
      var ok = st.ok[c][i], used = st.hints[c + ":" + i];
      return '<li class="' + (ok ? "ok" : "") + '"><span class="kg-dot">' + (ok ? "✓" : i + 1) + '</span><span class="kg-gt"><span class="kg-gtx">' + esc(x.t) + "</span>" +
        (used ? '<span class="kg-help">' + x.hint.map(function (h) { return '<code data-cmd="' + esc(h) + '">' + esc(h) + "</code>"; }).join(" ") + "</span>" : "") + "</span>" +
        (ok || used ? "" : '<button type="button" class="kg-hint" data-hint="' + i + '">💡 −' + G_PTS.hint + "</button>") + "</li>";
    }).join("");
  }
  function gBind() {
    var e = GV.e, box = GV.box, root_ = box.firstChild;
    root_.addEventListener("click", function (ev) {
      var t = ev.target, st = gState(e);
      var cmd = t.closest("[data-cmd]");
      if (cmd) { fillCmd(cmd.dataset.cmd); return; }
      var hb = t.closest("[data-hint]");
      if (hb) {   // 1ο κλικ: «Σίγουρα;» · 2ο κλικ: ανοίγει η υπόδειξη και χάνονται πόντοι
        if (!hb.classList.contains("arm")) { hb.classList.add("arm"); hb.textContent = "Σίγουρα; −" + G_PTS.hint + " ⭐"; setTimeout(function () { if (hb.isConnected) { hb.classList.remove("arm"); hb.textContent = "💡 −" + G_PTS.hint; } }, 3500); return; }
        st.hints[GV.c + ":" + hb.dataset.hint] = 1; gState(e, st);
        box.querySelector(".kg-hud").outerHTML = gHud(e, st);
        gGoals(); return;
      }
      var node = t.closest("[data-node]");
      if (node && !node.disabled) { GV.c = node.dataset.node === "vault" ? "vault" : +node.dataset.node; if (GV.c !== "vault") { st.cur = GV.c; gState(e, st); } gDraw(); return; }
      var b = t.closest("[data-g]");
      if (!b) return;
      var act = b.dataset.g;
      if (act === "start") {
        st.team = (box.querySelector(".kg-team").value || "").trim().slice(0, 24) || "Ομάδα χωρίς όνομα";
        st.t0 = Date.now(); gState(e, st); GV.c = 0; gDraw();
      } else if (act === "next") {
        if (st.seen.indexOf(GV.c) < 0) st.seen.push(GV.c);
        var nextC = GV.c + 1;
        GV.c = nextC < e.chapters.length ? nextC : "vault";
        if (GV.c !== "vault") st.cur = GV.c;
        gState(e, st); gDraw();
      } else if (act === "reset") {
        clearTimeout((gSims[e.id + ":" + GV.c] || {}).timer);
        gSim(e, GV.c, true); gDraw();
      } else if (act === "open") {
        var v = norm(box.querySelector(".kg-code").value);
        if (!v) return;
        if (e.code.test(v)) {
          st.won = true; st.t1 = Date.now(); gState(e, st); gDraw();
          solved(e); api.celebrate(gB(e, "cheer") + " Ομάδα " + st.team + " · " + gClock(st) + " · " + gScore(st) + " ⭐");
        } else { st.wrong++; gState(e, st); GV.shake = true; gDraw(); }
      } else if (act === "again" || act === "restart") {
        if (!b.classList.contains("arm")) { b.classList.add("arm"); b.textContent = "Σίγουρα; Όλα από την αρχή"; return; }
        store("sls:game:" + e.id, ""); Object.keys(gSims).forEach(function (k) { if (k.indexOf(e.id + ":") === 0) delete gSims[k]; });
        GV.c = 0; gDraw();
      }
    });
    root_.addEventListener("input", function (ev) {
      var inp = ev.target.closest("[data-q]");
      if (!inp) return;
      var st = gState(e), c = GV.c, i = +inp.dataset.q, ch = e.chapters[c];
      st.ans[c][i] = inp.value; gState(e, st);
      var ok = gAskOk(ch, c, i, inp.value);
      inp.classList.toggle("ok", ok);
      inp.parentNode.querySelector(".kg-mark").textContent = ok ? "✓" : "";
      if (ch.asks[i].piece != null) box.querySelector(".kg-hud").outerHTML = gHud(e, gState(e));
      if (ok) gCheck();
    });
    root_.addEventListener("keydown", function (ev) {
      if (ev.key !== "Enter") return;
      if (ev.target.classList.contains("kg-team")) root_.querySelector('[data-g="start"]').click();
      if (ev.target.classList.contains("kg-code")) root_.querySelector('[data-g="open"]').click();
    });
  }

  // ================= το τερματικό ΜΕΣΑ στην προσομοίωση VirtualBox (vmsim.js, Εργαστήριο 10) =================
  // Το vmsim κρατά ένα κέλυφος (sim) στο guest.sh και τα Αρχεία δουλεύουν πάνω στο ίδιο s.root:
  // ό,τι αλλάζει η εντολή φαίνεται αμέσως στο γραφικό περιβάλλον, και το αντίστροφο.
  function reviveDates(n) {
    if (!n) return;
    if (typeof n.m === "string") n.m = new Date(n.m);
    if (n.tar) n.tar.forEach(function (e) { if (typeof e.m === "string") e.m = new Date(e.m); if (e.node) reviveDates(e.node); });
    if (n.t === "d") for (var k in n.c) reviveDates(n.c[k]);
  }
  var SHELL = {
    create: function (fn) {
      var s = newSim("linux");
      vmSetup(s); s.after = null;
      if (fn) fn(s, { D: D, F: F, oct: oct, home: at(s, s.home).n, launch: function (name, extra) { return launch(s, name, extra); } });
      return s;
    },
    revive: function (s) { reviveDates(s.root); s.busy = false; s.after = null; s.as = null; return s; },   // μετά το JSON του localStorage
    run: function (s, line) { runLine(s, line, null); },
    stop: function (s) { if (s.busy) { clearTimeout(s.timer); s.busy = false; print(s, "^C"); } },
    prompt: function (s) { return promptHTML(s); },
    complete: function (s, v) { return completeVal(s, v); },
    // μπορεί ο χρήστης who να κάνει bits (4 r, 2 w, 1 x · π.χ. 5 = r και x) στο path;
    can: function (s, path, bits, who) {
      var prev = s.as; s.as = who || USER;
      try { return [4, 2, 1].every(function (b) { return !(bits & b) || !lAccess(s, path, b); }); } finally { s.as = prev; }
    },
    info: function (s, path) { var r = at(s, path); return r ? { perms: perms(r.n, r.p), mode: lMode(r.n, r.p) & 511, own: lOwn(r.n, r.p), grp: lGrp(r.n, r.p) } : null; },
    chmod: function (s, path, mode) { var r = at(s, path); if (r) r.n.mode = mode; },
    users: function (s) { return lUsers(s); },
    pkgs: function (s) { return Object.keys(PKGS).map(function (k) { return { name: k, ver: PKGS[k][0], repo: PKGS[k][3], d: PKGS[k][4], on: pkgOn(s, k) }; }); },
    kill: function (s, p) { kill(s, p); },
    user: USER
  };

  window.LAB = {
    shell: SHELL,
    render: render,
    missions: MISSIONS,
    lessons: LESSONS,
    _test: { newSim: newSim, run: function (s, line) { current = s; runLine(s, line, null); }, setApi: function (a) { api = a; }, schedule: schedule, numOk: numOk, askOk: askOk, vmSetup: vmSetup }
  };
})();
