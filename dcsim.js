/*
  ΠΡΟΣΟΜΟΙΩΣΗ «ΜΗΧΑΝΟΣΤΑΣΙΟ» με hypervisor Τύπου 1 (Proxmox VE) στον browser · Εργαστήριο 11 του Μαρκοπούλου.
  Η αίθουσα server της Pixel Owl: παλιοί φυσικοί server, ένας νέος «γυμνός» server όπου εγκαθίσταται ο Proxmox VE
  (κατευθείαν στο υλικό, χωρίς Windows από κάτω), η κονσόλα web (https://IP:8006) με Create VM / P2V, Hardware,
  Cloud-Init, Network (Linux Bridge), Migrate, Backup / Restore, HA, και μια μικρή κονσόλα σε κάθε VM (ip a, ping).

  Χρήση από το lab.js: άσκηση { type: "dc", preset: "p2v" | "intnet" | "ha", missions: [{ t, hint, check(st, api) }], asks: [...] }
  και DCSIM.view(box, e, hooks) · hooks: { done, solved(), askOk(i, v, st), answers(), saveAnswers(arr) } (ίδια με το VMSIM).
  Η κατάσταση κάθε άσκησης μένει στον browser (localStorage «dc:<id>»).
  Χρησιμοποιεί και τα στυλ .vb-* του vmsim.js (αποστολές, κουμπιά, παράθυρα διαλόγου): το vmsim.js φορτώνεται πρώτο.
*/
(function () {
  "use strict";

  // ================= βοηθητικά =================
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (x) { return null; } }
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function clock() { var d = new Date(); return two(d.getHours()) + ":" + two(d.getMinutes()) + ":" + two(d.getSeconds()); }
  function today() { var d = new Date(); return two(d.getDate()) + "/" + two(d.getMonth() + 1) + " " + two(d.getHours()) + ":" + two(d.getMinutes()); }
  function gb(mb) { var g = mb / 1024; return (g % 1 ? g.toFixed(1) : String(g)).replace(".", ",") + " GB"; }
  function gib(mb) { return (mb / 1024).toFixed(2) + " GiB"; }
  function ext(a, b) { for (var k in b) a[k] = b[k]; return a; }
  function ipOnly(c) { return String(c || "").split("/")[0]; }
  function net24(ip) { return ipOnly(ip).split(".").slice(0, 3).join("."); }
  function isIP(s) { return /^(\d{1,3}\.){3}\d{1,3}$/.test(s); }

  var EUR = 0.20;          // €/kWh
  var HV_RAM = 4096;       // τόση RAM κρατά ο ίδιος ο Proxmox
  var GW = "192.168.1.1";
  var OLD = [
    { id: "web", name: "SRV-WEB", year: 2015, model: "HP ProLiant DL120 G9", role: "Η ιστοσελίδα pixelowl.gr", os: "Ubuntu Server 18.04", cores: 4, ram: 8192, used: 1600, peak: 2048, cpu: 6, disk: 120, watts: 170, ip: "192.168.1.20" },
    { id: "build", name: "SRV-BUILD", year: 2016, model: "Dell PowerEdge R430", role: "Τα builds των παιχνιδιών (Kastro)", os: "Ubuntu Server 20.04", cores: 8, ram: 32768, used: 9300, peak: 12288, cpu: 14, disk: 500, watts: 260, ip: "192.168.1.21" },
    { id: "files", name: "SRV-FILES", year: 2014, model: "Fujitsu Primergy TX140", role: "Τα κοινόχρηστα αρχεία της ομάδας", os: "Windows Server 2012 R2", cores: 4, ram: 16384, used: 2100, peak: 3072, cpu: 3, disk: 1000, watts: 150, ip: "192.168.1.22" },
    { id: "db", name: "SRV-DB", year: 2017, model: "Lenovo ThinkSystem ST250", role: "Η βάση των παικτών (λογαριασμοί, σκορ)", os: "Debian 10", cores: 4, ram: 16384, used: 5800, peak: 6144, cpu: 9, disk: 250, watts: 200, ip: "192.168.1.23" }
  ];
  var SVC = { web: "🌐 Ιστοσελίδα", build: "🎮 Builds", files: "📁 Αρχεία", db: "🗄 Βάση παικτών", shop: "🛒 Κατάστημα" };
  var PEAK = { web: 2048, build: 12288, files: 3072, db: 6144, shop: 2048 };
  var ISOS = ["ubuntu-24.04.1-live-server-amd64.iso", "debian-12.8.0-amd64-netinst.iso"];

  // ================= αρχικές καταστάσεις (presets) =================
  function nodeM(id, ip, o) {
    return ext({ id: id, kind: "node", name: "SRV-" + id.toUpperCase(), year: 2026, model: "Dell PowerEdge R660xs", cores: 16, ram: 65536, disk: 2000, on: true,
      hv: { host: id, ip: ip, pass: "owl", bridges: [{ id: "vmbr0", ports: "eno1", cidr: ip + "/24", comment: "LAN · Internet", applied: true }] } }, o || {});
  }
  function mkvm(vmid, name, node, ram, cores, o) {
    return ext({ vmid: vmid, name: name, node: node, ram: ram, cores: cores, disk: 32, os: "Ubuntu 24.04", state: "running", nets: [{ br: "vmbr0", ip: "dhcp" }], svc: name, con: [] }, o || {});
  }
  function preset(name) {
    var st = { room: [], vms: [], backups: [], ha: [], tasks: [], cluster: null, storage: ["local", "local-lvm"],
      br: { url: "", page: "blank", node: null, cert: false, login: false, user: "root", pass: "" },
      ui: { tab: "room", sel: "dc", vtab: "summary", modal: null, toast: "", scr: null }, ok: [], flags: {} };
    if (name === "p2v") {
      OLD.forEach(function (o) { st.room.push(ext(clone(o), { kind: "old", on: true })); });
      st.room.push({ id: "new", kind: "bare", name: "SRV-NEW", year: 2026, model: "Dell PowerEdge R660xs", cores: 16, ram: 65536, disk: 2000, on: false });
    } else if (name === "intnet") {
      st.room.push(nodeM("pve1", "192.168.1.10"));
      st.vms.push(mkvm(100, "web", "pve1", 4096, 2), mkvm(101, "db", "pve1", 8192, 2, { os: "Debian 12" }));
      st.br.url = "https://192.168.1.10:8006"; st.br.page = "login"; st.br.node = "pve1"; st.br.cert = true;
    } else if (name === "ha") {
      st.cluster = "pixelowl"; st.storage = ["local", "local-lvm", "nas"];
      st.room.push(nodeM("pve1", "192.168.1.10"), nodeM("pve2", "192.168.1.11"),
        { id: "nas", kind: "nas", name: "NAS-01", year: 2025, model: "Synology RS1221+", disk: 32000, on: true });
      st.vms.push(mkvm(100, "web", "pve1", 4096, 2), mkvm(101, "db", "pve1", 8192, 4, { os: "Debian 12" }), mkvm(102, "build", "pve1", 16384, 8),
        mkvm(103, "files", "pve2", 4096, 2, { os: "Windows Server 2022" }), mkvm(104, "shop", "pve2", 4096, 2, { state: "error", err: "io-error" }));
      st.vms.forEach(function (v) { v.store = "nas"; var b = clone(v); b.state = "stopped"; delete b.err; b.con = [];
        st.backups.push({ vmid: v.vmid, name: v.name, when: "11/01 23:00", store: "nas", size: (1.2 + v.vmid % 7 * 0.6).toFixed(1).replace(".", ",") + " GB", data: b }); });
      st.tasks.push({ t: "08:02:11", node: "pve2", desc: "VM 104 (shop) - Start", st: "Error: start failed: QEMU exited with code 1",
        log: ["start VM 104: UPID:pve2:0003A1F2:qmstart:104:root@pam:", "kvm: -drive file=/mnt/pve/nas/images/104/vm-104-disk-0.qcow2: Could not read qcow2 header: Input/output error",
          "TASK ERROR: start failed: QEMU exited with code 1", "", "(Ο δίσκος της VM χάλασε μετά από μια κακή ενημέρωση το πρωί. Υπάρχει backup της χθεσινής νύχτας στο nas.)"] });
      st.br.url = "https://192.168.1.10:8006"; st.br.page = "login"; st.br.node = "pve1"; st.br.cert = true;
    }
    st.w0 = watts(st);
    return st;
  }

  // ================= κατάσταση της τρέχουσας άσκησης =================
  var S, E, H, root, timer = null;
  function key() { return "dc:" + E.id; }
  function save() { store(key(), JSON.stringify(S)); }
  function load() {
    try { var s = JSON.parse(store(key())); if (s && s.room) return s; } catch (x) { /* */ }
    return preset(E.preset || "p2v");
  }
  function toast(t) { S.ui.toast = t; }
  function M(id, st) { return (st || S).room.filter(function (m) { return m.id === id; })[0] || null; }
  function nodes(st) { return (st || S).room.filter(function (m) { return m.kind === "node"; }); }
  function nodeOn(id, st) { var m = M(id, st); return !!(m && m.kind === "node" && m.on); }
  function V(id, st) { return (st || S).vms.filter(function (v) { return v.vmid === +id; })[0] || null; }
  function host(id) { var m = M(id); return m ? (m.hv ? m.hv.host : m.name) : id; }
  function vmsOn(nid, st) { return (st || S).vms.filter(function (v) { return v.node === nid; }); }
  function usedRam(nid, except) { return vmsOn(nid).filter(function (v) { return v.state === "running" && v !== except; }).reduce(function (t, v) { return t + v.ram; }, 0); }
  function freeRam(nid, except) { var m = M(nid); return m.ram - HV_RAM - usedRam(nid, except); }
  function bridge(nid, b) { var m = M(nid); return m && m.hv ? m.hv.bridges.filter(function (x) { return x.id === b; })[0] || null : null; }
  function task(node, desc, st, log) { S.tasks.unshift({ t: clock(), node: node, desc: desc, st: st === true ? "OK" : st, log: log || [] }); if (S.tasks.length > 40) S.tasks.length = 40; }
  function nextId() { var id = 100; while (V(id)) id++; return id; }

  // ---- ρεύμα και υπηρεσίες
  function wattsOf(m, st) {
    if (!m.on) return 0;
    if (m.kind === "old") return m.watts;
    if (m.kind === "nas") return 45;
    if (m.kind === "bare") return 110;
    return 110 + 15 * vmsOn(m.id, st).filter(function (v) { return v.state === "running"; }).length;
  }
  function watts(st) { return st.room.reduce(function (t, m) { return t + wattsOf(m, st); }, 0); }
  function euros(w) { return Math.round(w * 24 * 365 / 1000 * EUR); }
  function svcList(st) {
    var ids = [];
    st.room.forEach(function (m) { if (m.kind === "old" && ids.indexOf(m.id) < 0) ids.push(m.id); });
    st.vms.forEach(function (v) { if (SVC[v.svc] && ids.indexOf(v.svc) < 0) ids.push(v.svc); });
    return ids;
  }
  // "up" | "down" | "conflict" (ίδια IP σε δύο μηχανήματα) | "slow" (λίγη RAM)
  function svc(st, id) {
    var phys = M(id, st), live = phys && phys.kind === "old" && phys.on;
    var vm = st.vms.filter(function (v) { return v.svc === id && v.state === "running" && nodeOn(v.node, st); })[0];
    if (live && vm) return "conflict";
    if (live) return "up";
    if (!vm) return "down";
    return vm.ram < (PEAK[id] || 0) ? "slow" : "up";
  }

  // ---- δίκτυο: οι διευθύνσεις και το ping
  function eip(v, i) {
    var n = v.nets[i], b = n && bridge(v.node, n.br);
    if (!b || !b.applied) return null;
    if (n.ip === "dhcp") return b.ports ? "192.168.1." + (140 + (v.vmid - 100) * 3) + "/24" : null;
    return n.ip;
  }
  function ifaces(v) {
    return v.nets.map(function (n, i) { var b = bridge(v.node, n.br); return { dev: "ens" + (18 + i), i: i, br: n.br, b: b, ip: eip(v, i) }; });
  }
  function ping(v, target) {
    var ifs = ifaces(v).filter(function (x) { return x.ip && x.b && x.b.applied; });
    var up = ifs.filter(function (x) { return x.b.ports; });
    if (!ifs.length) return { r: "nonet" };
    if (!isIP(target)) return up.length ? { r: "ok", ip: target === "pixelowl.gr" ? "192.168.1.20" : "142.250.187.110", ms: 14 } : { r: "dns" };
    if (target === "8.8.8.8" || target === "1.1.1.1") return up.length ? { r: "ok", ms: 12 } : { r: "nonet" };
    var near = ifs.filter(function (x) { return net24(x.ip) === net24(target); });
    if (!near.length) return up.length ? { r: "timeout" } : { r: "nonet" };
    for (var k = 0; k < near.length; k++) {
      var x = near[k];
      if (ipOnly(x.ip) === target) return { r: "ok", ms: 0.03 };
      if (x.b.ports) {
        if (target === GW) return { r: "ok", ms: 0.6 };
        if (nodes().some(function (m) { return m.on && m.hv.ip === target; })) return { r: "ok", ms: 0.2 };
        if (S.room.some(function (m) { return m.kind === "old" && m.on && m.ip === target; })) return { r: "ok", ms: 0.5 };
      }
      var hit = S.vms.filter(function (w) {
        if (w === v || w.state !== "running" || !nodeOn(w.node)) return false;
        return ifaces(w).some(function (y) { return y.ip && ipOnly(y.ip) === target && (x.b.ports && y.b.ports || (y.br === x.br && w.node === v.node)); });
      })[0];
      if (hit) return { r: "ok", ms: hit.node === v.node ? 0.4 : 0.9 };
    }
    return { r: "unreach", src: ipOnly(near[0].ip) };
  }

  // ================= ενέργειες =================
  var A = {};
  A.tab = function (v) { S.ui.tab = v; };
  A.untoast = function () { S.ui.toast = ""; };
  A.close = function () { S.ui.modal = null; };
  A.hint = function (i) { S.flags["hint" + i] = 1; };
  A.wipe = function (v_, el) {
    if (!el.classList.contains("arm")) { el.classList.add("arm"); el.textContent = "Σίγουρα; Όλα από την αρχή"; return "nodraw"; }
    stopTimer(); S = preset(E.preset || "p2v"); H.saveAnswers([]);
  };

  // ---- αίθουσα
  A.info = function (id) {
    S.ui.modal = { type: "info", id: id };
    var m = M(id);
    if (m && m.kind === "old") { var f = S.flags.inspect = S.flags.inspect || []; if (f.indexOf(id) < 0) f.push(id); }
  };
  A.screen = function (id) { S.ui.scr = id; S.ui.tab = "screen"; };
  A.power = function (id) {
    var m = M(id);
    if (m.unplugged) { toast("Το καλώδιο ρεύματος είναι έξω! Βάλ' το πρώτα (🔌)."); return; }
    if (m.kind === "node" && m.on) { nodeDown(m, "shutdown"); return; }
    m.on = !m.on;
    if (m.kind === "node" && m.on) { task(m.id, "Start node " + m.hv.host, true, ["Ο κόμβος ξεκίνησε. Οι VM του μένουν σβηστές μέχρι να τις ξεκινήσεις (ή να είναι «Start at boot»)."]); S.flags["nodeBack_" + m.id] = S.flags["nodeOff_" + m.id] ? 1 : 0; toast("⏻ Ο " + m.hv.host + " άναψε."); return; }
    if (m.kind === "old") {
      if (!m.on) {
        var s = svc(S, m.id);
        if (s === "down") { S.flags.outage = (S.flags.outage || 0) + 1; toast("📞 Τηλεφωνεί ο Άρης: «Έπεσε " + SVC[m.id].replace(/^\S+\s/, "η υπηρεσία ") + "! Οι παίκτες δεν μπαίνουν!» Ο " + m.name + " σβήστηκε πριν τρέχει η VM του."); }
        else toast("⏻ Ο " + m.name + " σβήστηκε. " + SVC[m.id] + ": τη σερβίρει πια η VM." + (s === "slow" ? " (Προσοχή: η VM έχει λίγη RAM!)" : ""));
      } else toast("⏻ Ο " + m.name + " άναψε.");
    }
  };
  A.cable = function (id) {
    var m = M(id);
    if (m.unplugged) { m.unplugged = false; toast("🔌 Το καλώδιο μπήκε. Πάτα ⏻ για να ανάψει."); return; }
    m.unplugged = true;
    if (m.on) nodeDown(m, "crash");
  };
  function nodeDown(m, how) {
    var lost = [], moved = [];
    vmsOn(m.id).forEach(function (v) {
      if (v.state !== "running") return;
      if (how === "crash" && S.ha.indexOf(v.vmid) >= 0) {
        var to = nodes().filter(function (n) { return n !== m && n.on && freeRam(n.id) >= v.ram; })[0];
        if (to) { v.node = to.id; moved.push(v); return; }
      }
      v.state = "stopped"; lost.push(v);
    });
    m.on = false; S.flags["nodeOff_" + m.id] = 1;
    if (how === "crash") {
      S.flags.crash = m.id;
      task(m.id, "Node " + m.hv.host + " - offline", "Error: node lost (no quorum vote)", ["corosync: " + m.hv.host + " left the cluster", "Ο κόμβος δεν απαντά: το ρεύμα του κόπηκε."]);
      moved.forEach(function (v) { task(v.node, "HA " + v.vmid + " (" + v.name + ") - recovery", true, ["fencing " + m.hv.host + ": OK (ο χαμένος κόμβος «αποκλείστηκε» για να μη γράφουν δύο στον ίδιο δίσκο)", "recover service 'vm:" + v.vmid + "' from fenced node '" + m.hv.host + "' to node '" + host(v.node) + "'", "service 'vm:" + v.vmid + "' started", "Ο δίσκος της είναι στο κοινό nas: τον βρίσκει ο άλλος κόμβος αμέσως."]); });
      S.flags.haMoved = moved.map(function (v) { return v.name; }); S.flags.haLost = lost.map(function (v) { return v.name; });
      toast("🔥 Ο " + m.hv.host + " έπεσε απότομα! " + (moved.length ? "HA: " + moved.map(function (v) { return v.name; }).join(", ") + " ξαναξεκίνησ" + (moved.length > 1 ? "αν" : "ε") + " στον άλλο κόμβο. " : "") + (lost.length ? "Σβήστηκαν: " + lost.map(function (v) { return v.name; }).join(", ") + "." : ""));
    } else {
      lost.forEach(function (v) { task(m.id, "VM " + v.vmid + " (" + v.name + ") - Shutdown", true); });
      task(m.id, "Shutdown node " + m.hv.host, true, lost.length ? ["Σβήστηκαν πρώτα οι VM του: " + lost.map(function (v) { return v.name; }).join(", ")] : ["Καμία VM δεν έτρεχε εδώ: καμία διακοπή υπηρεσίας."]);
      toast("⏻ Ο " + m.hv.host + " σβήστηκε." + (lost.length ? " Μαζί του σταμάτησαν: " + lost.map(function (v) { return v.name; }).join(", ") + "! (Έπρεπε πρώτα Migrate.)" : ""));
    }
  }
  A.usb = function (id) {
    var m = M(id);
    m.on = true; m.inst = { step: 0, prog: 0, disk: "", fs: "ext4", country: "Greece", tz: "Europe/Athens", kb: "U.S. English", pass: "", pass2: "", mail: "", fqdn: "pve1.pixelowl.local", ip: "", gw: GW, dns: GW, err: "" };
    S.ui.scr = id; S.ui.tab = "screen";
  };

  // ---- εγκατάσταση του Proxmox VE
  function I() { var m = M(S.ui.scr); return m && m.inst; }
  var ISTEPS = ["", "Άδεια χρήσης", "Δίσκος", "Τοποθεσία", "Κωδικός", "Δίκτυο", "Σύνοψη"];
  A.iboot = function (v) {
    if (v === "rescue") { toast("Rescue Boot = εκκίνηση ενός ΗΔΗ εγκατεστημένου συστήματος. Ο δίσκος είναι άδειος: διάλεξε Install."); return; }
    I().step = 1;
  };
  A.iset = function (v, el) { I()[el.getAttribute("data-k")] = v; };
  A.iback = function () { var i = I(); i.err = ""; i.step = Math.max(1, i.step - 1); };
  A.inext = function () {
    var i = I(); i.err = "";
    if (i.step === 2 && !i.disk) { i.err = "Διάλεξε τον δίσκο όπου θα μπει ο Proxmox VE."; return; }
    if (i.step === 4) {
      if ((i.pass || "").length < 5) { i.err = "Ο κωδικός θέλει τουλάχιστον 5 χαρακτήρες."; return; }
      if (i.pass !== i.pass2) { i.err = "Οι δύο κωδικοί δεν ταιριάζουν."; return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.mail || "")) { i.err = "Γράψε ένα email (εκεί έρχονται οι ειδοποιήσεις, π.χ. admin@pixelowl.gr)."; return; }
    }
    if (i.step === 5) {
      var ip = ipOnly(i.ip), fq = (i.fqdn || "").trim();
      if (!/^[a-z0-9-]+\.[a-z0-9.-]+$/i.test(fq)) { i.err = "Το Hostname πρέπει να είναι πλήρες όνομα (FQDN), π.χ. pve1.pixelowl.local"; return; }
      if (!/^(\d{1,3}\.){3}\d{1,3}\/\d{1,2}$/.test((i.ip || "").trim())) { i.err = "Η IP γράφεται μαζί με τη μάσκα (CIDR), π.χ. 192.168.1.10/24"; return; }
      if (net24(ip) !== "192.168.1") { i.err = "Η IP πρέπει να είναι στο δίκτυο της εταιρείας: 192.168.1.x (αλλιώς ο router δεν τη βλέπει)."; return; }
      var last = +ip.split(".")[3];
      if (!(last > 1 && last < 255)) { i.err = "Το τελευταίο νούμερο θέλει 2 έως 254."; return; }
      if (ip === GW) { i.err = "Η 192.168.1.1 είναι ο router (gateway). Διάλεξε άλλη."; return; }
      var clash = S.room.filter(function (m) { return m.kind === "old" && m.ip === ip; })[0];
      if (clash) { i.err = "Η " + ip + " ανήκει ήδη στον " + clash.name + ": δύο μηχανήματα με την ίδια IP «τσακώνονται». Διάλεξε ελεύθερη, π.χ. 192.168.1.10"; return; }
    }
    if (i.step === 6) { i.step = 7; i.prog = 0; startTimer(); return; }
    i.step++;
  };
  A.ireboot = function () {
    var m = M(S.ui.scr), i = m.inst, hn = i.fqdn.trim().split(".")[0].toLowerCase(), ip = ipOnly(i.ip);
    m.kind = "node"; m.on = true;
    m.hv = { host: hn, ip: ip, pass: i.pass, bridges: [{ id: "vmbr0", ports: "eno1", cidr: i.ip.trim(), comment: "LAN · Internet", applied: true }] };
    delete m.inst;
    S.flags.installed = 1;
    task(m.id, "Proxmox VE installed on " + hn, true, ["Εγκατάσταση στο /dev/sda (" + i.fs + ")", "Διεύθυνση διαχείρισης: https://" + ip + ":8006/"]);
  };

  // ---- browser
  A.go = function () {
    var inp = root.querySelector('[data-m="B.url"]'); if (inp) S.br.url = inp.value;
    var u = (S.br.url || "").trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, ""), hp = u.split(":"), h = hp[0], port = hp[1] || "";
    var m = nodes().filter(function (n) { return n.hv.ip === h || n.hv.host === h.split(".")[0]; })[0];
    S.br.login = false; S.br.pass = "";
    if (!h) { S.br.page = "blank"; return; }
    if (!m || !m.on) { S.br.page = "noconn"; S.br.why = m ? "off" : "none"; return; }
    if (port !== "8006") { S.br.page = "noconn"; S.br.why = "port"; return; }
    S.br.node = m.id; S.br.page = S.br.cert ? "login" : "cert";
  };
  A.certok = function () { S.br.cert = true; S.br.page = "login"; S.flags.cert = 1; };
  A.login = function () {
    var m = M(S.br.node), p = root.querySelector('[data-m="B.pass"]'), u = root.querySelector('[data-m="B.user"]');
    var pass = p ? p.value : "", user = u ? u.value.trim() : "root";
    if (user !== "root" || pass !== m.hv.pass) { S.br.err = "Login failed. Please try again (χρήστης root και ο κωδικός της εγκατάστασης)."; return; }
    S.br.err = ""; S.br.login = true; S.br.page = "pve"; S.flags.login = 1;
  };
  A.logout = function () { S.br.login = false; S.br.page = "login"; };

  // ---- κονσόλα web: επιλογές
  A.sel = function (v) {
    S.ui.sel = v; S.ui.vtab = "summary";
    if (v === "dc") S.flags.dcSum = 1;
  };
  A.vtab = function (v) { S.ui.vtab = v; if (S.ui.sel === "dc" && v === "summary") S.flags.dcSum = 1; };
  function selVM() { return S.ui.sel.indexOf("vm:") === 0 ? V(S.ui.sel.slice(3)) : null; }
  function selNode() { return S.ui.sel.indexOf("node:") === 0 ? M(S.ui.sel.slice(5)) : null; }

  // ---- VM: εκκίνηση / τερματισμός
  function startVM(v) {
    if (!nodeOn(v.node)) { toast("Ο κόμβος " + host(v.node) + " είναι σβηστός."); return false; }
    if (v.state === "running") return true;
    if (v.state === "error" || v.err) {
      task(v.node, "VM " + v.vmid + " (" + v.name + ") - Start", "Error: start failed: QEMU exited with code 1", ["kvm: vm-" + v.vmid + "-disk-0: Could not read qcow2 header: Input/output error", "TASK ERROR: start failed: QEMU exited with code 1", "", "Ο δίσκος της VM είναι χαλασμένος. Λύση: Backup → Restore από ένα καλό αντίγραφο."]);
      toast("❌ Η " + v.name + " δεν ξεκινά: ο δίσκος της είναι χαλασμένος. Δες το Task log (κάτω) και το Backup της VM."); return false;
    }
    var bad = v.nets.filter(function (n) { var b = bridge(v.node, n.br); return !b || !b.applied; })[0];
    if (bad) { task(v.node, "VM " + v.vmid + " (" + v.name + ") - Start", "Error: bridge '" + bad.br + "' does not exist", ["TASK ERROR: bridge '" + bad.br + "' does not exist", "Το bridge φτιάχτηκε αλλά δεν ενεργοποιήθηκε: " + host(v.node) + " → Network → Apply Configuration."]); toast("❌ Το bridge " + bad.br + " δεν υπάρχει ακόμα: Apply Configuration στο Network του κόμβου."); return false; }
    var free = freeRam(v.node, v);
    if (v.ram > free) {
      task(v.node, "VM " + v.vmid + " (" + v.name + ") - Start", "Error: not enough memory", ["start failed: not enough memory on node '" + host(v.node) + "'", "χρειάζεται: " + gib(v.ram) + " · ελεύθερη: " + gib(Math.max(0, free)) + " (" + gib(HV_RAM) + " κρατά ο ίδιος ο Proxmox)", "TASK ERROR: start failed"]);
      toast("❌ Δεν φτάνει η RAM του " + host(v.node) + " για τη " + v.name + ": ζητά " + gb(v.ram) + ", ελεύθερα " + gb(Math.max(0, free)) + ". Μίκρυνε τη Memory κάποιων VM (Hardware → Memory)."); return false;
    }
    v.state = "running";
    task(v.node, "VM " + v.vmid + " (" + v.name + ") - Start", true, ["start VM " + v.vmid, "TASK OK"]);
    var ph = M(v.svc);
    if (ph && ph.kind === "old" && ph.on) toast("⚠ Ο " + ph.name + " και η VM " + v.vmid + " έχουν την ίδια IP (" + ph.ip + "): σύγκρουση! Τώρα που τρέχει η VM, σβήσε τον παλιό server.");
    else if (v.ram < (PEAK[v.svc] || 0)) toast("⚠ Η " + v.name + " ξεκίνησε, αλλά " + gb(v.ram) + " δεν φτάνουν: η υπηρεσία της θέλει έως " + gb(PEAK[v.svc]) + ". Θα «σέρνεται».");
    else toast("▶ Η VM " + v.vmid + " (" + v.name + ") ξεκίνησε.");
    return true;
  }
  A.start = function () { var v = selVM(); if (v) startVM(v); };
  A.shutdown = function () {
    var v = selVM(); if (!v || v.state !== "running") return;
    v.state = "stopped"; task(v.node, "VM " + v.vmid + " (" + v.name + ") - Shutdown", true);
    if (v.svc && SVC[v.svc] && svc(S, v.svc) === "down") toast("⏻ Η " + v.name + " σβήστηκε: " + SVC[v.svc] + " είναι εκτός λειτουργίας!");
  };

  // ---- Create VM (και P2V)
  var WSTEPS = ["General", "OS", "Disks", "CPU", "Memory", "Network", "Confirm"];
  A.create = function () {
    var on = nodes().filter(function (n) { return n.on; });
    if (!on.length) { toast("Κανένας κόμβος σε λειτουργία."); return; }
    var n0 = selNode() && selNode().on ? selNode() : (selVM() && nodeOn(selVM().node) ? M(selVM().node) : on[0]);
    S.ui.modal = { type: "wiz", step: 0, err: "", d: { node: n0.id, vmid: nextId(), name: "", src: "iso", iso: ISOS[0], p2v: "", disk: 32, cores: 2, ram: 2048, br: "vmbr0", start: false } };
  };
  A.wset = function (v, el) {
    var d = S.ui.modal.d, k = el.getAttribute("data-k");
    d[k] = /^(disk|cores|ram|vmid)$/.test(k) ? +v : k === "start" ? !!v : v;
    if (k === "p2v" || (k === "src" && v === "p2v" && d.p2v)) { var o = M(d.p2v); if (o) { d.name = d.name || o.id; d.disk = o.disk; d.cores = o.cores; d.ram = o.ram; d.os = o.os; } }
  };
  A.wstep = function (v) { var m = S.ui.modal; if (+v < m.step) { m.step = +v; m.err = ""; } };
  A.wback = function () { var m = S.ui.modal; m.err = ""; m.step = Math.max(0, m.step - 1); };
  A.wnext = function () {
    var m = S.ui.modal, d = m.d; m.err = "";
    if (m.step === 0) {
      d.name = (d.name || "").trim();
      if (!d.name) { m.err = "Γράψε όνομα (Name) για τη VM."; return; }
      if (!/^[a-zA-Z0-9][a-zA-Z0-9.-]*$/.test(d.name)) { m.err = "Το όνομα θέλει λατινικά γράμματα, αριθμούς, - και . (π.χ. web)."; return; }
      if (V(d.vmid)) { m.err = "Το VM ID " + d.vmid + " υπάρχει ήδη."; return; }
    }
    if (m.step === 1 && d.src === "p2v") {
      var o = M(d.p2v);
      if (!o) { m.err = "Διάλεξε ποιον φυσικό server θα μετατρέψεις."; return; }
      if (!o.on) { m.err = "Ο " + o.name + " είναι σβηστός: το εργαλείο μετατροπής αντιγράφει τον δίσκο του ενώ τρέχει. Άναψέ τον στην Αίθουσα."; return; }
      var had = S.vms.filter(function (v) { return v.svc === o.id; })[0];
      if (had) { m.err = "Ο " + o.name + " έχει ήδη γίνει η VM " + had.vmid + " (" + had.name + ")."; return; }
    }
    if (m.step === 2) {
      if (!(d.disk >= 8)) { m.err = "Δίσκος τουλάχιστον 8 GB."; return; }
      if (d.src === "p2v" && d.disk < M(d.p2v).disk) { m.err = "Ο δίσκος της VM πρέπει να χωρά όλο τον δίσκο του " + M(d.p2v).name + ": τουλάχιστον " + M(d.p2v).disk + " GB."; return; }
    }
    if (m.step === 3 && !(d.cores >= 1 && d.cores <= 16)) { m.err = "Cores: από 1 έως 16 (όσοι οι πυρήνες του κόμβου)."; return; }
    if (m.step === 4 && !(d.ram >= 512 && d.ram <= 65536)) { m.err = "Memory: από 512 έως 65536 MiB."; return; }
    if (m.step === 5 && !bridge(d.node, d.br)) { m.err = "Διάλεξε bridge."; return; }
    if (m.step === 6) { finishWiz(); return; }
    m.step++;
  };
  function finishWiz() {
    var d = S.ui.modal.d, o = d.src === "p2v" ? M(d.p2v) : null;
    var v = mkvm(d.vmid, d.name, d.node, d.ram, d.cores, { disk: d.disk, state: "stopped", os: o ? o.os : /debian/.test(d.iso) ? "Debian 12" : "Ubuntu 24.04", nets: [{ br: d.br, ip: o ? o.ip + "/24" : "dhcp" }], svc: o ? o.id : d.name });
    if (o) v.from = o.id;
    S.vms.push(v); S.ui.modal = null; S.ui.sel = "vm:" + v.vmid; S.ui.vtab = "summary";
    task(d.node, "VM " + v.vmid + " - Create", true, ["create VM " + v.vmid + ": " + d.cores + " cores, " + d.ram + " MiB, " + d.disk + " GB στο local-lvm, net0 στο " + d.br]);
    if (o) {
      S.flags.p2v = (S.flags.p2v || []).concat([o.id]);
      task(d.node, "P2V " + o.name + " → VM " + v.vmid, true, ["Σύνδεση στον " + o.name + " (" + o.ip + ")…", "Αντιγραφή δίσκου " + o.disk + " GB → vm-" + v.vmid + "-disk-0 … 100%", "Οδηγοί για εικονικό υλικό (VirtIO): OK", "Η κάρτα δικτύου κρατά την ίδια IP: " + o.ip, "Ο φυσικός server ΔΕΝ πειράχτηκε: τρέχει ακόμα."]);
      toast("🔄 Ο " + o.name + " αντιγράφηκε στη VM " + v.vmid + " (" + v.name + "). Κράτησε και την IP του (" + o.ip + ").");
    } else toast("✨ Η VM " + v.vmid + " (" + v.name + ") φτιάχτηκε.");
    if (d.start) startVM(v);
  }

  // ---- Hardware
  A.hwedit = function (k) {
    var v = selVM(); if (!v) return;
    if (k === "ram") S.ui.modal = { type: "ram", vmid: v.vmid, val: v.ram };
    else if (k === "cores") S.ui.modal = { type: "cores", vmid: v.vmid, val: v.cores };
  };
  A.ramok = function () {
    var m = S.ui.modal, v = V(m.vmid), val = +m.val;
    if (!(val >= 512 && val <= 65536)) { m.err = "Από 512 έως 65536 MiB."; return; }
    if (v.state === "running" && val !== v.ram) {
      if (val > v.ram && val - v.ram > freeRam(v.node)) { m.err = "Δεν υπάρχει τόση ελεύθερη RAM στον κόμβο."; return; }
      v.ram = val; S.ui.modal = null; task(v.node, "VM " + v.vmid + " - Config", true, ["memory: " + val]);
      toast("Memory = " + val + " MiB. Η VM τρέχει: η αλλαγή ισχύει αμέσως (memory hotplug)."); return;
    }
    v.ram = val; S.ui.modal = null; task(v.node, "VM " + v.vmid + " - Config", true, ["memory: " + val]);
  };
  A.coresok = function () {
    var m = S.ui.modal, v = V(m.vmid), val = +m.val;
    if (!(val >= 1 && val <= 16)) { m.err = "Από 1 έως 16."; return; }
    v.cores = val; S.ui.modal = null; task(v.node, "VM " + v.vmid + " - Config", true, ["cores: " + val]);
  };
  A.netdlg = function (i) {
    var v = selVM(); if (!v) return;
    i = i === "new" ? -1 : +i;
    if (i < 0 && v.nets.length >= 4) { toast("Εδώ φτάνουν ως 4 κάρτες."); return; }
    S.ui.modal = { type: "net", vmid: v.vmid, i: i, br: i >= 0 ? v.nets[i].br : (M(v.node).hv.bridges[0] || {}).id };
  };
  A.netok = function () {
    var m = S.ui.modal, v = V(m.vmid), b = bridge(v.node, m.br);
    if (!b) { m.err = "Διάλεξε bridge."; return; }
    if (v.state === "running" && !b.applied) { m.err = "hotplug problem: bridge '" + m.br + "' does not exist. Πρώτα Apply Configuration στο Network του κόμβου."; return; }
    if (m.i < 0) { v.nets.push({ br: m.br, ip: "dhcp" }); task(v.node, "VM " + v.vmid + " - Config", true, ["net" + (v.nets.length - 1) + ": virtio, bridge=" + m.br]); toast("Νέα κάρτα net" + (v.nets.length - 1) + " στο " + m.br + ". Μέσα στη VM λέγεται ens" + (17 + v.nets.length) + "."); }
    else { v.nets[m.i].br = m.br; task(v.node, "VM " + v.vmid + " - Config", true, ["net" + m.i + ": virtio, bridge=" + m.br]); }
    S.ui.modal = null;
  };
  A.netdel = function (i) {
    var v = selVM(); i = +i;
    S.ui.modal = { type: "confirm", t: "Να αφαιρεθεί η κάρτα net" + i + " (" + v.nets[i].br + ") από τη VM " + v.vmid + ";", act: "netdelok", v: i };
  };
  A.netdelok = function () { var v = selVM(), i = +S.ui.modal.v; v.nets.splice(i, 1); S.ui.modal = null; task(v.node, "VM " + v.vmid + " - Config", true, ["delete: net" + i]); };
  A.ipdlg = function (i) { var v = selVM(), n = v.nets[+i]; S.ui.modal = { type: "ip", vmid: v.vmid, i: +i, mode: n.ip === "dhcp" ? "dhcp" : "static", ip: n.ip === "dhcp" ? "" : n.ip }; };
  A.ipset = function (v) { S.ui.modal.mode = v; };
  A.ipok = function () {
    var m = S.ui.modal, v = V(m.vmid), inp = root.querySelector('[data-m="M.ip"]'); if (inp) m.ip = inp.value;
    var ip = (m.ip || "").trim();
    if (m.mode === "static") {
      if (!/^(\d{1,3}\.){3}\d{1,3}\/\d{1,2}$/.test(ip)) { m.err = "Γράψε IP με μάσκα (CIDR), π.χ. 10.10.10.1/24"; return; }
      var dup = S.vms.filter(function (w) { return w !== v && w.nets.some(function (n) { return ipOnly(n.ip) === ipOnly(ip); }); })[0];
      if (dup) { m.err = "Η " + ipOnly(ip) + " ανήκει ήδη στη VM " + dup.vmid + " (" + dup.name + ")."; return; }
    }
    v.nets[m.i].ip = m.mode === "dhcp" ? "dhcp" : ip;
    S.ui.modal = null;
    task(v.node, "VM " + v.vmid + " - Cloud-Init", true, ["ipconfig" + m.i + ": " + (m.mode === "dhcp" ? "ip=dhcp" : "ip=" + ip)]);
    toast("ipconfig" + m.i + " = " + (m.mode === "dhcp" ? "DHCP" : ip) + ". Η VM το βλέπει αμέσως (στο αληθινό Proxmox: στην επόμενη εκκίνηση).");
  };

  // ---- Network του κόμβου (Linux Bridge)
  A.brdlg = function () { var n = selNode(), id = 1; while (bridge(n.id, "vmbr" + id)) id++; S.ui.modal = { type: "br", node: n.id, name: "vmbr" + id, ports: "", cidr: "", comment: "" }; };
  A.brok = function () {
    var m = S.ui.modal, n = M(m.node);
    ["name", "ports", "cidr", "comment"].forEach(function (k) { var el = root.querySelector('[data-m="M.' + k + '"]'); if (el) m[k] = el.value; });
    var name = (m.name || "").trim(), ports = (m.ports || "").trim();
    if (!/^vmbr\d{1,4}$/.test(name)) { m.err = "Το όνομα ενός bridge είναι vmbrN, π.χ. vmbr1."; return; }
    if (bridge(n.id, name)) { m.err = "Υπάρχει ήδη " + name + "."; return; }
    if (ports && ports !== "eno1") { m.err = "Ο κόμβος έχει μία κάρτα δικτύου: eno1. Για εσωτερικό δίκτυο άφησε το Bridge ports ΚΕΝΟ."; return; }
    if (ports === "eno1") { m.err = "Η eno1 ανήκει ήδη στο vmbr0. Για εσωτερικό (κλειστό) δίκτυο άφησε το Bridge ports κενό."; return; }
    n.hv.bridges.push({ id: name, ports: "", cidr: (m.cidr || "").trim(), comment: (m.comment || "").trim(), applied: false });
    S.ui.modal = null;
    toast("Το " + name + " φτιάχτηκε, αλλά είναι ακόμα «pending». Πάτα Apply Configuration για να ενεργοποιηθεί.");
  };
  A.brapply = function () {
    var n = selNode(), p = n.hv.bridges.filter(function (b) { return !b.applied; });
    if (!p.length) { toast("Δεν υπάρχουν αλλαγές σε αναμονή."); return; }
    p.forEach(function (b) { b.applied = true; });
    task(n.id, "Apply network configuration", true, ["ifreload -a", p.map(function (b) { return b.id + ": up (χωρίς φυσική θύρα = κλειστό δίκτυο μόνο για VM)"; }).join("\n")]);
    toast("✔ Apply Configuration: " + p.map(function (b) { return b.id; }).join(", ") + " ενεργό.");
  };
  A.brdel = function (id) {
    var n = selNode();
    if (id === "vmbr0") { toast("Το vmbr0 είναι η σύνδεση του κόμβου με το LAN: αν το σβήσεις, χάνεις και την κονσόλα web!"); return; }
    if (S.vms.some(function (v) { return v.node === n.id && v.nets.some(function (x) { return x.br === id; }); })) { toast("Κάποια VM χρησιμοποιεί ακόμα το " + id + "."); return; }
    n.hv.bridges = n.hv.bridges.filter(function (b) { return b.id !== id; });
  };

  // ---- κόμβος: τερματισμός από την κονσόλα web
  A.nodeshut = function () { var n = selNode(); if (!n || !n.on) return; S.ui.modal = { type: "confirm", t: "Τερματισμός του κόμβου " + n.hv.host + ";" + (vmsOn(n.id).some(function (v) { return v.state === "running"; }) ? " Οι VM που τρέχουν πάνω του θα ΣΒΗΣΤΟΥΝ." : ""), act: "nodeshutok", v: n.id }; };
  A.nodeshutok = function () { var n = M(S.ui.modal.v); S.ui.modal = null; nodeDown(n, "shutdown"); };

  // ---- Migrate
  A.migdlg = function () {
    var v = selVM(); if (!v) return;
    var others = nodes().filter(function (n) { return n.id !== v.node; });
    if (!others.length) { toast("Το Migrate θέλει cluster με δεύτερο κόμβο. Εδώ υπάρχει μόνο ο " + host(v.node) + "."); return; }
    S.ui.modal = { type: "mig", vmid: v.vmid, target: others[0].id };
  };
  A.migok = function () {
    var m = S.ui.modal, v = V(m.vmid), t = M(m.target);
    if (!t.on) { m.err = "Ο " + t.hv.host + " είναι σβηστός."; return; }
    if (v.state === "running" && v.ram > freeRam(t.id)) { m.err = "Ο " + t.hv.host + " δεν έχει " + gb(v.ram) + " ελεύθερη RAM."; return; }
    var from = host(v.node), live = v.state === "running", ms = 28 + (v.vmid * 7) % 31;
    v.node = t.id;
    if (live) { v.live = true; v.mdown = ms; }
    S.ui.modal = null; S.ui.sel = "vm:" + v.vmid;
    task(t.id, "VM " + v.vmid + " (" + v.name + ") - Migrate", true, live ? ["starting migration of VM " + v.vmid + " to node '" + t.hv.host + "' (" + t.hv.ip + ")", "δίσκος: στο κοινό nas, δεν χρειάζεται αντιγραφή",
      "migration active, transferred " + (v.ram / 1024 * 0.4).toFixed(1) + " GiB of " + (v.ram / 1024).toFixed(1) + " GiB RAM", "migration active, transferred " + (v.ram / 1024 * 0.9).toFixed(1) + " GiB of " + (v.ram / 1024).toFixed(1) + " GiB RAM",
      "migration status: completed", "average migration speed: 412 MiB/s - downtime " + ms + " ms", "migration finished successfully (duration 00:00:" + two(6 + v.ram / 2048 | 0) + ")"]
      : ["Offline migration: η VM ήταν σβηστή", "αλλαγή κόμβου " + from + " → " + t.hv.host, "TASK OK"]);
    toast(live ? "⇆ Η " + v.name + " πέρασε ΖΩΝΤΑΝΑ στον " + t.hv.host + ": «πάγωσε» μόνο " + ms + " ms, κανείς δεν το κατάλαβε." : "⇆ Η " + v.name + " (σβηστή) πήγε στον " + t.hv.host + ".");
  };

  // ---- Backup / Restore
  A.bkdlg = function () { var v = selVM(); S.ui.modal = { type: "bk", vmid: v.vmid, store: S.storage.indexOf("nas") >= 0 ? "nas" : "local", mode: "snapshot" }; };
  A.bkok = function () {
    var m = S.ui.modal, v = V(m.vmid);
    if (v.state === "error") { m.err = "Ο δίσκος της VM είναι χαλασμένος: ένα νέο backup θα αντέγραφε το χάλασμα. Κάνε Restore από το παλιό."; return; }
    var b = clone(v); b.state = "stopped"; b.con = [];
    S.backups.push({ vmid: v.vmid, name: v.name, when: today(), store: m.store, size: (1 + v.disk / 40).toFixed(1).replace(".", ",") + " GB", data: b });
    S.ui.modal = null;
    task(v.node, "VM " + v.vmid + " - Backup", true, ["INFO: starting new backup job: vzdump " + v.vmid + " --storage " + m.store + " --mode " + m.mode, "INFO: creating archive 'vzdump-qemu-" + v.vmid + ".vma.zst'", "INFO: Finished Backup of VM " + v.vmid]);
    toast("💾 Backup της " + v.name + " στο " + m.store + ".");
  };
  A.restore = function (i) {
    var b = S.backups[+i], v = V(b.vmid);
    if (v && v.state === "running") { toast("Σβήσε πρώτα τη VM (Shutdown) και μετά Restore."); return; }
    S.ui.modal = { type: "confirm", t: "Restore της VM " + b.vmid + " από το backup της " + b.when + "; Ο τωρινός δίσκος της θα αντικατασταθεί. Ό,τι άλλαξε μετά τις " + b.when + " χάνεται.", act: "restoreok", v: i };
  };
  A.restoreok = function () {
    var b = S.backups[+S.ui.modal.v], v = V(b.vmid), d = clone(b.data);
    if (v) { d.node = v.node; for (var k in d) v[k] = d[k]; delete v.err; v.state = "stopped"; }
    else { d.node = nodes().filter(function (n) { return n.on; })[0].id; S.vms.push(d); v = d; }
    S.ui.modal = null; S.flags.restored = (S.flags.restored || []).concat([b.vmid]);
    task(v.node, "VM " + b.vmid + " - Restore", true, ["restore vma archive: vzdump-qemu-" + b.vmid + " (" + b.when + ")", "new volume 'vm-" + b.vmid + "-disk-0'", "TASK OK"]);
    toast("↺ Η VM " + b.vmid + " (" + b.name + ") γύρισε όπως ήταν στις " + b.when + ". Τώρα ▶ Start.");
  };

  // ---- HA
  A.hadlg = function () {
    var free = S.vms.filter(function (v) { return S.ha.indexOf(v.vmid) < 0; });
    if (!nodes().filter(function (n) { return n.on; }).length || nodes().length < 2) { toast("Το HA θέλει cluster με τουλάχιστον δύο κόμβους."); return; }
    if (!free.length) { toast("Όλες οι VM είναι ήδη στο HA."); return; }
    S.ui.modal = { type: "ha", vmid: free[0].vmid };
  };
  A.haok = function () { var id = +S.ui.modal.vmid; if (S.ha.indexOf(id) < 0) S.ha.push(id); S.ui.modal = null; task(M(S.br.node) ? S.br.node : "pve1", "HA Resource vm:" + id + " - Add", true, ["vm:" + id + " · state: started · max_restart 1 · max_relocate 1"]); };
  A.hadel = function (id) { S.ha = S.ha.filter(function (x) { return x !== +id; }); };

  // ---- Task log
  A.tasklog = function (i) { S.ui.modal = { type: "log", i: +i }; S.flags.logSeen = 1; };

  // ---- κονσόλα μέσα στη VM
  A.cmd = function (id, el) {
    var v = V(id), line = (el.value || "").trim(); el.value = "";
    if (v.state !== "running") return;
    var out = v.con, p = "root@" + v.name + ":~# ";
    out.push(p + line);
    var w = line.split(/\s+/), c = w[0];
    if (!line) { /* */ }
    else if (c === "clear") v.con = [];
    else if (c === "help") out.push("Εντολές εδώ: ip a · ping ΔΙΕΥΘΥΝΣΗ · hostname · clear");
    else if (c === "hostname") out.push(v.name);
    else if (c === "ip" && /^a(ddr(ess)?)?$/.test(w[1] || "")) {
      out.push("1: lo: <LOOPBACK,UP> mtu 65536", "    inet 127.0.0.1/8 scope host lo");
      ifaces(v).forEach(function (x, k) {
        out.push((k + 2) + ": " + x.dev + ": <BROADCAST,MULTICAST,UP> mtu 1500   (net" + x.i + " → " + x.br + ")", "    link/ether bc:24:11:" + two(v.vmid % 100) + ":" + two(x.i * 11) + ":5e");
        out.push(x.ip ? "    inet " + x.ip + " scope global " + x.dev : "    (χωρίς διεύθυνση IPv4" + (x.b && !x.b.ports && v.nets[x.i].ip === "dhcp" ? ": σε κλειστό bridge δεν υπάρχει DHCP, βάλε στατική στο Cloud-Init" : "") + ")");
      });
      S.flags.ipa = 1;
    } else if (c === "ping") {
      var t = w.filter(function (x, k) { return k > 0 && x[0] !== "-" && !/^\d+$/.test(x); })[0];
      if (!t) out.push("ping: usage error: Destination address required");
      else {
        var r = ping(v, t), rec = S.flags.pings = S.flags.pings || [];
        rec.push({ from: v.name, to: t, r: r.r, alone: v.nets.every(function (n) { var b = bridge(v.node, n.br); return b && !b.ports; }) });
        if (rec.length > 30) rec.shift();
        if (r.r === "ok") {
          var ip = r.ip || t; out.push("PING " + t + " (" + ip + ") 56(84) bytes of data.");
          for (var k = 1; k <= 4; k++) out.push("64 bytes from " + ip + ": icmp_seq=" + k + " ttl=" + (r.ms > 5 ? 117 : 64) + " time=" + (r.ms * (0.9 + k * 0.05)).toFixed(r.ms < 1 ? 3 : 1) + " ms");
          out.push("--- " + t + " ping statistics ---", "4 packets transmitted, 4 received, 0% packet loss");
        } else if (r.r === "nonet") out.push("ping: connect: Network is unreachable");
        else if (r.r === "dns") out.push("ping: " + t + ": Temporary failure in name resolution");
        else if (r.r === "timeout") out.push("PING " + t + " 56(84) bytes of data.", "--- " + t + " ping statistics ---", "4 packets transmitted, 0 received, 100% packet loss");
        else { out.push("PING " + t + " 56(84) bytes of data."); for (var j = 1; j <= 3; j++) out.push("From " + r.src + " icmp_seq=" + j + " Destination Host Unreachable"); out.push("--- " + t + " ping statistics ---", "4 packets transmitted, 0 received, +3 errors, 100% packet loss"); }
      }
    } else out.push(c + ": command not found   (εδώ: help, ip a, ping)");
    if (v.con.length > 60) v.con.splice(0, v.con.length - 60);
  };

  // ================= χρονόμετρο (εγκατάσταση) =================
  function stopTimer() { clearInterval(timer); timer = null; }
  function startTimer() {
    stopTimer();
    timer = setInterval(function () {
      if (!root || !root.isConnected) { stopTimer(); return; }
      var m = S.ui.scr && M(S.ui.scr), i = m && m.inst;
      if (!i || i.step !== 7) { stopTimer(); return; }
      i.prog = Math.min(100, i.prog + 4);
      if (i.prog >= 100) { i.step = 8; stopTimer(); }
      save(); draw();
    }, 180);
  }

  // ================= σχεδίαση =================
  function btn(a, label, cls, v, extra) { return '<button type="button" class="' + (cls || "vb-btn") + '" data-a="' + a + '"' + (v != null ? ' data-v="' + esc(v) + '"' : "") + (extra || "") + ">" + label + "</button>"; }
  function inp(m, val, extra) { return '<input data-m="' + m + '" value="' + esc(val) + '" autocomplete="off" spellcheck="false"' + (extra || "") + ">"; }

  function draw() {
    if (!root || !root.isConnected) return;
    var a = document.activeElement, keep = a && root.contains(a) && a.getAttribute("data-m"), caret = keep && a.selectionStart;
    var keepCon = a && root.contains(a) && a.getAttribute("data-con");
    root.innerHTML = missionsHTML() + '<div class="vb-screen dc-screen">' + tabsHTML() + '<div class="vb-area">' +
      (S.ui.tab === "web" ? browserHTML() : S.ui.tab === "screen" && S.ui.scr ? screenHTML() : roomHTML()) + "</div>" +
      (S.ui.modal ? modalHTML(S.ui.modal) : "") + (S.ui.toast ? '<div class="vb-toast">' + esc(S.ui.toast) + '<button type="button" data-a="untoast">✕</button></div>' : "") + "</div>";
    if (keep) { var el = root.querySelector('[data-m="' + keep + '"]'); if (el) { el.focus(); try { el.setSelectionRange(caret, caret); } catch (x) { /* */ } } }
    else if (keepCon) { var c = root.querySelector('[data-con="' + keepCon + '"]'); if (c) c.focus(); }
    var f = root.querySelector(".dc-autofocus"); if (f && !keep && !keepCon) f.focus();
    var log = root.querySelector(".dc-con pre"); if (log) log.scrollTop = log.scrollHeight;
  }

  // ---- αποστολές (ίδια εμφάνιση με το vmsim)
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

  function tabsHTML() {
    var sm = S.ui.scr && M(S.ui.scr);
    return '<div class="vb-tabs dc-tabs">' + btn("tab", "🏭 Αίθουσα server", "vb-tab" + (S.ui.tab === "room" ? " on" : ""), "room") +
      (sm ? btn("tab", "🖥 Οθόνη: " + esc(sm.hv ? sm.hv.host : sm.name), "vb-tab" + (S.ui.tab === "screen" ? " on" : ""), "screen") : "") +
      btn("tab", "🌐 Browser" + (S.br.url ? ": " + esc(S.br.url.replace(/^https?:\/\//, "")) : ""), "vb-tab" + (S.ui.tab === "web" ? " on" : ""), "web") +
      '<span class="vb-host">⚡ ' + watts(S) + " W</span></div>";
  }

  // ---- η αίθουσα
  function roomHTML() {
    var w = watts(S), ids = svcList(S);
    var svcs = ids.map(function (id) {
      var s = svc(S, id), lab = { up: "λειτουργεί", down: "ΕΚΤΟΣ", conflict: "σύγκρουση IP", slow: "αργεί: λίγη RAM" }[s];
      return '<span class="dc-svc ' + s + '">' + SVC[id] + " · " + lab + "</span>";
    }).join("");
    var cards = S.room.map(function (m) {
      var led = m.unplugged ? "cut" : m.on ? "on" : "off", body, acts = [btn("info", "ℹ Στοιχεία", "vb-btn", m.id)];
      if (m.kind === "old") {
        body = "<small>" + esc(m.model) + " · " + m.year + "</small><b>" + esc(m.role) + "</b><span>" + esc(m.os) + " · " + m.cores + " πυρήνες · " + gb(m.ram) + "</span>" +
          '<div class="dc-cpu"><i style="width:' + (m.on ? m.cpu : 0) + '%"></i></div><span class="dc-mut">CPU ' + (m.on ? m.cpu : 0) + "% · IP " + m.ip + "</span>";
        acts.push(btn("power", m.on ? "⏻ Σβήσε" : "⏻ Άναψε", "vb-btn", m.id), btn("screen", "🖥 Οθόνη", "vb-btn", m.id));
      } else if (m.kind === "bare") {
        body = "<small>" + esc(m.model) + " · " + m.year + "</small><b>Νέος server, χωρίς λειτουργικό</b><span>" + m.cores + " πυρήνες · " + gb(m.ram) + " · δίσκος " + m.disk / 1000 + " TB</span>" +
          '<span class="dc-mut">' + (m.on ? "Εγκατάσταση σε εξέλιξη…" : "Περιμένει το USB με τον Proxmox VE") + "</span>";
        acts.push(m.on ? btn("screen", "🖥 Οθόνη", "vb-btn pri", m.id) : btn("usb", "💿 Βάλε το USB του Proxmox VE και άναψε", "vb-btn pri", m.id));
      } else if (m.kind === "node") {
        var vs = vmsOn(m.id), run = vs.filter(function (v) { return v.state === "running"; });
        body = "<small>" + esc(m.model) + " · " + m.year + "</small><b>Proxmox VE · " + esc(m.hv.host) + "</b><span>Hypervisor Τύπου 1 · " + m.cores + " πυρήνες · " + gb(m.ram) + "</span>" +
          '<div class="dc-cpu"><i style="width:' + (m.on ? Math.round((usedRam(m.id) + HV_RAM) / m.ram * 100) : 0) + '%"></i></div><span class="dc-mut">' +
          (m.on ? "RAM σε χρήση " + gb(usedRam(m.id) + HV_RAM) + " · VM: " + (run.length ? run.map(function (v) { return v.name; }).join(", ") : "καμία") : m.unplugged ? "ΧΩΡΙΣ ΡΕΥΜΑ" : "σβηστός") + " · IP " + m.hv.ip + "</span>";
        acts.push(btn("power", m.on ? "⏻ Σβήσε" : "⏻ Άναψε", "vb-btn", m.id), btn("screen", "🖥 Οθόνη", "vb-btn", m.id));
        if (S.cluster) acts.push(btn("cable", m.unplugged ? "🔌 Βάλε το καλώδιο" : "🔌 Βγάλε το καλώδιο", "vb-btn" + (m.unplugged ? " pri" : ""), m.id));
      } else {
        body = "<small>" + esc(m.model) + " · " + m.year + "</small><b>NAS · κοινή αποθήκευση</b><span>" + m.disk / 1000 + " TB · οι δίσκοι των VM και τα backup</span><span class=\"dc-mut\">Το βλέπουν και οι δύο κόμβοι</span>";
      }
      return '<div class="dc-srv k-' + m.kind + (m.on ? "" : " k-off") + '"><div class="dc-sh"><i class="dc-led ' + led + '"></i><b>' + esc(m.kind === "node" ? m.name + " · " + m.hv.host : m.name) + '</b><span class="dc-w">' + wattsOf(m, S) + " W</span></div>" +
        '<div class="dc-sb">' + body + '</div><div class="dc-sa">' + acts.join("") + "</div></div>";
    }).join("");
    return '<div class="dc-room"><div class="dc-dash"><div><small>Κατανάλωση τώρα</small><b>' + w + " W</b><span>≈ " + euros(w) + " € τον χρόνο</span></div>" +
      "<div><small>Στην αρχή</small><b>" + S.w0 + " W</b><span>≈ " + euros(S.w0) + " € τον χρόνο</span></div>" +
      "<div><small>Εξοικονόμηση</small><b>" + Math.max(0, euros(S.w0) - euros(w)) + " €</b><span>τον χρόνο (" + EUR.toFixed(2).replace(".", ",") + " €/kWh)</span></div></div>" +
      (svcs ? '<div class="dc-svcs"><small>Υπηρεσίες της Pixel Owl:</small> ' + svcs + "</div>" : "") +
      '<div class="dc-rack">' + cards + "</div></div>";
  }

  // ---- η οθόνη ενός μηχανήματος (και ο installer)
  function screenHTML() {
    var m = M(S.ui.scr);
    if (!m.on) return '<div class="dc-tty">' + (m.unplugged ? "(χωρίς ρεύμα)" : "(το μηχάνημα είναι σβηστό)") + "</div>";
    if (m.kind === "old") return '<div class="dc-tty">' + esc(m.os) + " " + esc(m.id) + " tty1\n\n" + esc("srv-" + m.id) + ' login: <span class="vb-blink">_</span>' +
      '<div class="vt-help">Ο ' + esc(m.name) + " κάνει <b>μία</b> δουλειά: " + esc(m.role.toLowerCase()) + ". Ο επεξεργαστής του δουλεύει στο <b>" + m.cpu + "%</b>: τον υπόλοιπο χρόνο κάθεται και καίει ρεύμα.</div></div>";
    if (m.kind === "nas") return '<div class="dc-tty">NAS-01 · DSM</div>';
    if (m.kind === "node") return '<div class="dc-tty">' +
      "------------------------------------------------------------------------------\n\nWelcome to the Proxmox Virtual Environment. Please use your web browser to\nconfigure this server - connect to:\n\n  <b>https://" + esc(m.hv.ip) + ":8006/</b>\n\n------------------------------------------------------------------------------\n\n" +
      esc(m.hv.host) + ' login: <span class="vb-blink">_</span><div class="vt-help">Ο Proxmox VE <b>δεν</b> έχει γραφικό περιβάλλον στην οθόνη του server. Όλα γίνονται από <b>άλλον</b> υπολογιστή, με τον browser: καρτέλα <b>🌐 Browser</b> πάνω.</div></div>';
    return installerHTML(m);
  }
  function installerHTML(m) {
    var i = m.inst;
    if (i.step === 0) return '<div class="vt-grub"><div style="font-size:20px;color:#e57000">PROXMOX</div><div>Proxmox VE 8.3 (iso release 1) - https://www.proxmox.com/</div><div class="vt-gm">' +
      btn("iboot", "Install Proxmox VE (Graphical)", "vt-gi on", "gui") + btn("iboot", "Install Proxmox VE (Terminal UI)", "vt-gi", "tui") + btn("iboot", "Advanced Options › Rescue Boot", "vt-gi", "rescue") +
      '</div><div class="vt-gh">Εκκίνηση από το USB του Proxmox VE</div></div>';
    var body = "", nav = true, title = ISTEPS[i.step] || "";
    function f(lab, k, extra) { return '<label class="ub-field"><span>' + lab + "</span>" + inp("I." + k, i[k], extra) + "</label>"; }
    if (i.step === 1) body = '<div class="w-lic">END USER LICENSE AGREEMENT (EULA)\n\nΤο Proxmox VE είναι ελεύθερο λογισμικό (GNU AGPL v3). Μπορείς να το χρησιμοποιείς δωρεάν· η εταιρεία πουλά προαιρετικά συνδρομή υποστήριξης.</div><p class="ub-tip">Πάτα «I agree» για να συνεχίσεις.</p>';
    else if (i.step === 2) body = '<p>Target Harddisk</p><label class="ub-radio' + (i.disk ? " on" : "") + '"><input type="radio" data-a="iset" data-k="disk" value="/dev/sda"' + (i.disk ? " checked" : "") + '> <span>/dev/sda · 2.0 TB · PERC H355 (RAID 1)<small>ο δίσκος του νέου server</small></span></label>' +
      '<label class="ub-field"><span>Filesystem</span><select data-a="iset" data-k="fs">' + ["ext4", "xfs", "zfs (RAID1)"].map(function (x) { return "<option" + (i.fs === x ? " selected" : "") + ">" + x + "</option>"; }).join("") + "</select></label>" +
      '<div class="dc-warn">⚠ <b>Όλος ο δίσκος σβήνεται.</b> Ο Proxmox VE γίνεται το ΜΟΝΑΔΙΚΟ λειτουργικό του server: δεν υπάρχουν Windows ή Linux «από κάτω». Αυτό είναι ένας hypervisor <b>Τύπου 1</b> (bare metal).</div>';
    else if (i.step === 3) body = '<label class="ub-field"><span>Country</span><select data-a="iset" data-k="country"><option>Greece</option><option>Cyprus</option></select></label>' +
      '<label class="ub-field"><span>Time zone</span><select data-a="iset" data-k="tz"><option>Europe/Athens</option><option>Europe/Nicosia</option></select></label>' +
      '<label class="ub-field"><span>Keyboard Layout</span><select data-a="iset" data-k="kb">' + ["U.S. English", "Greek"].map(function (x) { return "<option" + (i.kb === x ? " selected" : "") + ">" + x + "</option>"; }).join("") + "</select></label>";
    else if (i.step === 4) body = f("Password", "pass", ' type="password" class="dc-autofocus"') + f("Confirm", "pass2", ' type="password"') + f("Email", "mail", ' placeholder="admin@pixelowl.gr"') +
      '<p class="ub-tip">Ο κωδικός είναι του <b>root</b> (διαχειριστής). Με αυτόν θα μπαίνεις στην κονσόλα web. Γράψ\' τον κάπου!</p>';
    else if (i.step === 5) body = '<label class="ub-field"><span>Management Interface</span><select><option>eno1 (Broadcom BCM5720, 1 Gbit)</option></select></label>' +
      f("Hostname (FQDN)", "fqdn") + f("IP Address (CIDR)", "ip", ' placeholder="192.168.1.10/24" class="dc-autofocus"') + f("Gateway", "gw") + f("DNS Server", "dns") +
      '<p class="ub-tip">Ένας server θέλει <b>σταθερή</b> IP, που δεν την έχει άλλο μηχάνημα. Πιασμένες: router .1 · ' + OLD.map(function (o) { return o.name + " ." + o.ip.split(".")[3]; }).join(" · ") + ".</p>";
    else if (i.step === 6) body = '<table class="ub-rev">' + [["Filesystem", i.fs], ["Disk", "/dev/sda (2.0 TB)"], ["Country", i.country], ["Time zone", i.tz], ["Keyboard", i.kb], ["Email", i.mail], ["Hostname", i.fqdn], ["IP CIDR", i.ip], ["Gateway", i.gw]].map(function (r) { return "<tr><th>" + r[0] + "</th><td>" + esc(r[1]) + "</td></tr>"; }).join("") + "</table>";
    else if (i.step === 7) { nav = false; title = "Εγκατάσταση…"; body = '<div class="ub-prog"><i style="width:' + i.prog + '%"></i></div><p class="ub-pct">' + i.prog + "% · " + (i.prog < 30 ? "δημιουργία κατατμήσεων" : i.prog < 70 ? "αντιγραφή συστήματος" : "ρύθμιση δικτύου και bootloader") + "</p>"; }
    else { nav = false; title = "Installation successful!"; body = "<p>Ο Proxmox VE εγκαταστάθηκε. Μετά την επανεκκίνηση, η διαχείριση γίνεται από τον browser:</p><p><code>https://" + esc(ipOnly(i.ip)) + ":8006/</code></p>" + btn("ireboot", "Reboot", "ub-btn pri"); }
    return '<div class="ub-inst dc-inst"><div class="ub-card"><div class="dc-ihead">PROXMOX <small>Virtual Environment 8.3 · Installer</small></div><div class="ub-steps">' +
      ISTEPS.slice(1).map(function (s, k) { return k + 1 === i.step ? "<b>" + s + "</b>" : s; }).join(" · ") + "</div><h2>" + esc(title) + "</h2>" + body +
      (i.err ? '<div class="ub-err">' + esc(i.err) + "</div>" : "") +
      (nav ? '<div class="ub-nav">' + btn("iback", "Previous", "ub-btn", null, i.step <= 1 ? " disabled" : "") + btn("inext", i.step === 1 ? "I agree" : i.step === 6 ? "Install" : "Next", "ub-btn pri") + "</div>" : "") + "</div></div>";
  }

  // ---- browser και κονσόλα web
  function browserHTML() {
    var p = S.br.page, body;
    if (p === "blank") body = '<div class="dc-page"><h3>Νέα καρτέλα</h3><p>Η διαχείριση ενός Proxmox γίνεται από τον browser: γράψε πάνω τη διεύθυνση του server, π.χ. <code>https://192.168.1.10:8006</code></p></div>';
    else if (p === "noconn") body = '<div class="dc-page"><h3>😕 Δεν είναι δυνατή η σύνδεση</h3><p>Ο browser δεν βρήκε server στη διεύθυνση <code>' + esc(S.br.url) + "</code>.</p><p class=\"dc-mut\">" +
      (S.br.why === "port" ? "Ο server απαντά, αλλά όχι σε αυτή τη θύρα. Η κονσόλα web του Proxmox ακούει στη θύρα <b>8006</b>: <code>https://IP:8006</code>." : S.br.why === "off" ? "Το μηχάνημα με αυτή τη διεύθυνση είναι σβηστό." : "Κανένα μηχάνημα με κονσόλα web δεν έχει αυτή τη διεύθυνση. Η IP του server φαίνεται στην οθόνη του (🏭 Αίθουσα → 🖥 Οθόνη).") + "</p></div>";
    else if (p === "cert") body = '<div class="dc-page warn"><h3>⚠️ Η σύνδεσή σας δεν είναι ιδιωτική</h3><p><code>NET::ERR_CERT_AUTHORITY_INVALID</code></p><p>Ο server έχει <b>αυτο-υπογεγραμμένο</b> πιστοποιητικό: το έφτιαξε μόνος του στην εγκατάσταση, δεν το υπογράφει γνωστή αρχή. Σε ένα <b>δικό σου</b> μηχάνημα, στο τοπικό δίκτυο, αυτό είναι αναμενόμενο.</p>' +
      btn("certok", "Για προχωρημένους → Συνέχεια στο " + esc(M(S.br.node).hv.ip) + " (μη ασφαλές)", "vb-btn") + "</div>";
    else if (p === "login") {
      var nn = M(S.br.node);
      body = !nn || !nn.on ? deadHTML() : '<div class="pve-login"><div class="pve-lcard"><div class="pve-logo">PROXMOX <small>Virtual Environment</small></div><h4>Proxmox VE Login</h4>' +
        '<label class="vb-f"><span>User name:</span>' + inp("B.user", S.br.user || "root") + "</label>" +
        '<label class="vb-f"><span>Password:</span><input type="password" data-m="B.pass" data-enter="login" class="dc-autofocus" autocomplete="off"></label>' +
        '<label class="vb-f"><span>Realm:</span><select><option>Linux PAM standard authentication</option></select></label>' +
        (S.br.err ? '<div class="ub-err">' + esc(S.br.err) + "</div>" : "") + '<div class="vb-dnav">' + btn("login", "Login", "vb-btn pri") + "</div></div></div>";
    } else body = pveHTML();
    return '<div class="dc-browser"><div class="dc-url"><span>🔒</span>' + inp("B.url", S.br.url, ' data-enter="go" placeholder="https://…"') + btn("go", "→", "vb-btn") + "</div>" + body + "</div>";
  }
  function deadHTML() {
    var other = nodes().filter(function (n) { return n.on; })[0];
    return '<div class="dc-page warn"><h3>⚠ Communication failure (0)</h3><p>Ο κόμβος ' + esc(host(S.br.node)) + " που ήσουν συνδεδεμένος δεν απαντά (είναι σβηστός).</p>" +
      (other ? "<p>Σε cluster, <b>κάθε</b> κόμβος δείχνει όλο το cluster: άνοιξε την κονσόλα του " + esc(other.hv.host) + ': <code>https://' + esc(other.hv.ip) + ":8006</code></p>" : "") + "</div>";
  }
  function stIco(v) { return !nodeOn(v.node) ? "❔" : v.state === "running" ? "🟢" : v.state === "error" ? "🔴" : "⚫"; }
  function pveHTML() {
    var me = M(S.br.node);
    if (!me || !me.on) return deadHTML();
    var tree = '<button type="button" class="pve-ti' + (S.ui.sel === "dc" ? " on" : "") + '" data-a="sel" data-v="dc">🗄 Datacenter' + (S.cluster ? " (" + esc(S.cluster) + ")" : "") + "</button>";
    nodes().forEach(function (n) {
      tree += '<button type="button" class="pve-ti l1' + (S.ui.sel === "node:" + n.id ? " on" : "") + '" data-a="sel" data-v="node:' + n.id + '">' + (n.on ? "🖥" : "⛔") + " " + esc(n.hv.host) + "</button>";
      vmsOn(n.id).sort(function (a, b) { return a.vmid - b.vmid; }).forEach(function (v) {
        tree += '<button type="button" class="pve-ti l2' + (S.ui.sel === "vm:" + v.vmid ? " on" : "") + '" data-a="sel" data-v="vm:' + v.vmid + '">' + stIco(v) + " " + v.vmid + " (" + esc(v.name) + ")" + (S.ha.indexOf(v.vmid) >= 0 ? " 🛡" : "") + "</button>";
      });
    });
    var sel = S.ui.sel.indexOf("vm:") === 0 && selVM() ? "vm" : S.ui.sel.indexOf("node:") === 0 && selNode() ? "node" : "dc", main;
    if (sel !== S.ui.sel.split(":")[0]) S.ui.sel = "dc";
    main = sel === "vm" ? vmPane(selVM()) : sel === "node" ? nodePane(selNode()) : dcPane();
    var tasks = '<div class="pve-tasks"><div class="pve-th">Tasks <small>(κλικ για το log)</small></div><table><tr><th>Ώρα</th><th>Κόμβος</th><th>Περιγραφή</th><th>Κατάσταση</th></tr>' +
      S.tasks.slice(0, 6).map(function (t, i) { return '<tr data-a="tasklog" data-v="' + i + '" class="' + (t.st === "OK" ? "" : "bad") + '"><td>' + t.t + "</td><td>" + esc(host(t.node)) + "</td><td>" + esc(t.desc) + "</td><td>" + esc(t.st) + "</td></tr>"; }).join("") +
      (S.tasks.length ? "" : '<tr><td colspan="4" class="dc-mut">Καμία εργασία ακόμα.</td></tr>') + "</table></div>";
    return '<div class="pve"><div class="pve-head"><span class="pve-logo">PROXMOX <small>Virtual Environment 8.3.2</small></span><span class="pve-sp"></span>' +
      btn("create", "🖥 Create VM", "pve-b pri") + '<span class="pve-user">root@pam</span>' + btn("logout", "Logout", "pve-b") + "</div>" +
      '<div class="pve-body"><div class="pve-tree">' + tree + '</div><div class="pve-main">' + main + "</div></div>" + tasks + "</div>";
  }
  function tabs(list) {
    return '<div class="pve-tabs">' + list.map(function (t) { return btn("vtab", t[1], "pve-tab" + (S.ui.vtab === t[0] ? " on" : ""), t[0]); }).join("") + "</div>";
  }
  function bar(lab, val, max, txt) { var p = max ? Math.min(100, Math.round(val / max * 100)) : 0; return '<div class="pve-bar"><span>' + lab + '</span><i><b style="width:' + p + '%" class="' + (p > 90 ? "hi" : "") + '"></b></i><em>' + txt + "</em></div>"; }
  function kv(rows) { return '<table class="vb-kv">' + rows.map(function (r) { return "<tr><th>" + r[0] + "</th><td>" + r[1] + "</td></tr>"; }).join("") + "</table>"; }

  function dcPane() {
    if (["summary", "storage", "backup", "ha"].indexOf(S.ui.vtab) < 0) S.ui.vtab = "summary";
    var t = S.ui.vtab, body, ns = nodes(), on = ns.filter(function (n) { return n.on; });
    if (t === "summary") {
      var vs = S.vms, run = vs.filter(function (v) { return v.state === "running" && nodeOn(v.node); });
      var ram = on.reduce(function (s, n) { return s + n.ram; }, 0), used = on.reduce(function (s, n) { return s + usedRam(n.id) + HV_RAM; }, 0);
      body = '<div class="pve-cards"><div class="vb-sec"><h4>' + (S.cluster ? "Cluster: " + esc(S.cluster) : "Datacenter (ένας κόμβος, χωρίς cluster)") + "</h4>" +
        kv([["Κόμβοι", on.length + " online / " + ns.length], ["Quorum", S.cluster ? (on.length * 2 > ns.length ? "✅ ΟΚ" : "⚠ " + on.length + " από " + ns.length + " ψήφους (ο άλλος κόμβος χάθηκε)") : "—"], ["VM", run.length + " running / " + vs.length]]) + "</div>" +
        '<div class="vb-sec"><h4>Πόροι (κόμβοι online)</h4>' + bar("RAM", used, ram, gb(used) + " / " + gb(ram)) + bar("CPU", on.length ? 12 + run.length * 4 : 0, 100, on.reduce(function (s, n) { return s + n.cores; }, 0) + " πυρήνες") + "</div>" +
        '<div class="vb-sec"><h4>Κόμβοι</h4>' + kv(ns.map(function (n) { return [esc(n.hv.host), (n.on ? "🟢 online" : "⛔ offline") + " · " + n.hv.ip + " · VM: " + vmsOn(n.id).length]; })) + "</div></div>";
    } else if (t === "storage") {
      body = '<table class="pve-grid"><tr><th>ID</th><th>Τύπος</th><th>Περιεχόμενο</th><th>Κοινό;</th></tr><tr><td>local</td><td>Directory</td><td>ISO, backup</td><td>όχι (σε κάθε κόμβο)</td></tr><tr><td>local-lvm</td><td>LVM-Thin</td><td>δίσκοι VM</td><td>όχι</td></tr>' +
        (S.storage.indexOf("nas") >= 0 ? "<tr><td><b>nas</b></td><td>NFS (NAS-01)</td><td>δίσκοι VM, backup</td><td><b>ναι</b>: το βλέπουν όλοι οι κόμβοι</td></tr>" : "") + "</table>" +
        '<p class="vb-note">Όταν ο δίσκος μιας VM είναι σε <b>κοινό</b> storage, ένας άλλος κόμβος τη συνεχίζει αμέσως: αυτό κάνει δυνατά το Live Migration και το HA.</p>';
    } else if (t === "backup") {
      body = (S.cluster ? '<table class="pve-grid"><tr><th>Πότε</th><th>Storage</th><th>VM</th><th>Mode</th></tr><tr><td>κάθε βράδυ 23:00</td><td>nas</td><td>όλες</td><td>snapshot</td></tr></table>' : '<p class="vb-note">Κανένα προγραμματισμένο backup. (Στην πράξη: κάθε βράδυ, σε άλλο μηχάνημα από τις VM.)</p>') +
        '<h4>Αρχεία backup</h4><table class="pve-grid"><tr><th>VM</th><th>Ημερομηνία</th><th>Storage</th><th>Μέγεθος</th></tr>' + S.backups.map(function (b) { return "<tr><td>" + b.vmid + " (" + esc(b.name) + ")</td><td>" + b.when + "</td><td>" + b.store + "</td><td>" + b.size + "</td></tr>"; }).join("") + "</table>";
    } else {
      body = '<div class="pve-tb">' + btn("hadlg", "➕ Add", "pve-b") + "</div>" + '<table class="pve-grid"><tr><th>ID</th><th>Όνομα</th><th>State</th><th>Κόμβος</th><th></th></tr>' +
        (S.ha.length ? S.ha.map(function (id) { var v = V(id); return "<tr><td>vm:" + id + "</td><td>" + esc(v ? v.name : "") + "</td><td>started</td><td>" + esc(v ? host(v.node) : "") + "</td><td>" + btn("hadel", "Remove", "pve-b", id) + "</td></tr>"; }).join("") : '<tr><td colspan="5" class="dc-mut">Καμία VM στο HA.</td></tr>') + "</table>" +
        '<p class="vb-note"><b>High Availability</b>: αν πέσει ένας κόμβος, οι VM του HA ξεκινούν <b>μόνες τους</b> σε άλλον κόμβο (μετά από ~2 λεπτά στην πράξη). Θέλει cluster ≥ 2 κόμβων και κοινό storage.</p>';
    }
    return '<div class="pve-title">🗄 Datacenter</div>' + tabs([["summary", "Summary"], ["storage", "Storage"], ["backup", "Backup"], ["ha", "HA"]]) + '<div class="pve-pane">' + body + "</div>";
  }
  function nodePane(n) {
    if (["summary", "network"].indexOf(S.ui.vtab) < 0) S.ui.vtab = "summary";
    if (!n.on) return '<div class="pve-title">⛔ ' + esc(n.hv.host) + '</div><div class="pve-pane"><p>Ο κόμβος είναι <b>offline</b>. Ανάβει μόνο από την αίθουσα (κουμπί ⏻ του server).</p></div>';
    var t = S.ui.vtab, body;
    if (t === "summary") {
      S.flags.nodeSum = 1;
      var vs = vmsOn(n.id), run = vs.filter(function (v) { return v.state === "running"; }), cfg = vs.reduce(function (s, v) { return s + v.ram; }, 0);
      body = '<div class="pve-cards"><div class="vb-sec"><h4>' + esc(n.hv.host) + " · " + esc(n.model) + "</h4>" + kv([["CPU", n.cores + " πυρήνες"], ["RAM", gb(n.ram) + " (τα " + gb(HV_RAM) + " τα κρατά ο ίδιος ο Proxmox)"], ["IP", n.hv.ip], ["Ρεύμα", wattsOf(n, S) + " W"]]) + "</div>" +
        '<div class="vb-sec"><h4>Χρήση</h4>' + bar("RAM", usedRam(n.id) + HV_RAM, n.ram, gb(usedRam(n.id) + HV_RAM) + " / " + gb(n.ram)) + bar("CPU", 4 + run.reduce(function (s, v) { return s + (v.cores * 2); }, 0), 100, run.reduce(function (s, v) { return s + v.cores; }, 0) + " vCPU σε " + n.cores + " πυρήνες") +
        '<p class="vb-note">Ελεύθερη RAM για νέες VM: <b>' + gb(Math.max(0, freeRam(n.id))) + "</b>. Ρυθμισμένη σε όλες τις VM του κόμβου: " + gb(cfg) + ". Οι vCPU μπορεί να είναι περισσότερες από τους πυρήνες (μοιράζονται τον χρόνο), η RAM όχι.</p></div></div>";
    } else {
      var pend = n.hv.bridges.some(function (b) { return !b.applied; });
      body = '<div class="pve-tb">' + btn("brdlg", "➕ Create › Linux Bridge", "pve-b") + btn("brapply", "Apply Configuration", "pve-b" + (pend ? " pri" : "")) + "</div>" +
        '<table class="pve-grid"><tr><th>Όνομα</th><th>Τύπος</th><th>Active</th><th>Bridge ports</th><th>CIDR</th><th>Σχόλιο</th><th></th></tr>' +
        '<tr><td>eno1</td><td>Network Device</td><td>Yes</td><td></td><td></td><td>η φυσική κάρτα (καλώδιο προς τον router)</td><td></td></tr>' +
        n.hv.bridges.map(function (b) { return '<tr class="' + (b.applied ? "" : "pend") + '"><td>' + b.id + "</td><td>Linux Bridge</td><td>" + (b.applied ? "Yes" : "No (pending)") + "</td><td>" + (b.ports || "<i>καμία</i>") + "</td><td>" + esc(b.cidr) + "</td><td>" + esc(b.comment) + "</td><td>" + (b.id === "vmbr0" ? "" : btn("brdel", "Remove", "pve-b", b.id)) + "</td></tr>"; }).join("") + "</table>" +
        (pend ? '<div class="dc-warn">Pending changes: για να ενεργοποιηθούν, πάτα <b>Apply Configuration</b>.</div>' : "") +
        '<p class="vb-note"><b>Linux Bridge</b> = ένας εικονικός «διακόπτης» (switch) μέσα στον server. Το <b>vmbr0</b> είναι δεμένο στη φυσική κάρτα eno1: όποια VM κουμπώνει εκεί βλέπει το LAN και το Internet. Ένα bridge <b>χωρίς</b> bridge port είναι κλειστό δίκτυο μόνο για VM (όπως το «Internal Network» του VirtualBox).</p>';
    }
    return '<div class="pve-title">🖥 Node «' + esc(n.hv.host) + '»<span class="pve-sp"></span>' + btn("nodeshut", "⏻ Shutdown", "pve-b") + "</div>" + tabs([["summary", "Summary"], ["network", "Network"]]) + '<div class="pve-pane">' + body + "</div>";
  }
  function vmPane(v) {
    if (["summary", "console", "hardware", "cloudinit", "backup"].indexOf(S.ui.vtab) < 0) S.ui.vtab = "summary";
    var t = S.ui.vtab, body, off = !nodeOn(v.node);
    if (t === "summary") {
      var need = PEAK[v.svc];
      body = '<div class="pve-cards"><div class="vb-sec"><h4>Status</h4>' + kv([["Status", off ? "άγνωστο (ο κόμβος είναι offline)" : v.state === "running" ? "🟢 running" : v.state === "error" ? "🔴 io-error" : "⚫ stopped"], ["Κόμβος", esc(host(v.node))], ["HA", S.ha.indexOf(v.vmid) >= 0 ? "🛡 started" : "none"], ["ΛΣ", esc(v.os)],
        ["IP", ifaces(v).map(function (x) { return x.ip ? "net" + x.i + ": " + ipOnly(x.ip) : ""; }).filter(Boolean).join(" · ") || "—"]]) + "</div>" +
        '<div class="vb-sec"><h4>Πόροι</h4>' + bar("CPU", v.state === "running" ? 8 + v.cores : 0, 100, v.cores + " vCPU") + bar("RAM", v.state === "running" ? Math.min(v.ram, need || v.ram * 0.4) : 0, v.ram, gb(v.ram)) +
        (v.state === "running" && need && v.ram < need ? '<div class="dc-warn">⚠ Η εφαρμογή θέλει έως ' + gb(need) + ": με " + gb(v.ram) + " γράφει στον δίσκο (swap) και αργεί. Hardware → Memory.</div>" : "") +
        (v.from ? '<p class="vb-note">Προήλθε από τον φυσικό ' + esc(M(v.from) ? M(v.from).name : v.from) + " (P2V). Εκείνος χρησιμοποιούσε στην πράξη έως " + gb(PEAK[v.svc]) + " RAM.</p>" : "") + "</div></div>";
    } else if (t === "console") {
      body = v.state !== "running" || off ? '<div class="dc-tty">VM ' + v.vmid + " is not running</div>" :
        '<div class="dc-con"><pre>' + esc(v.con.join("\n")) + '</pre><div class="dc-prompt"><span>root@' + esc(v.name) + ':~#</span><input data-con="' + v.vmid + '" data-enter="cmd" data-v="' + v.vmid + '" autocomplete="off" spellcheck="false" class="dc-autofocus" placeholder="help · ip a · ping 10.10.10.2"></div></div>';
    } else if (t === "hardware") {
      body = '<div class="pve-tb">' + btn("netdlg", "➕ Add › Network Device", "pve-b", "new") + '</div><table class="pve-grid hw">' +
        "<tr><td>🧠 Memory</td><td>" + v.ram + " MiB (" + gb(v.ram) + ")</td><td>" + btn("hwedit", "Edit", "pve-b", "ram") + "</td></tr>" +
        "<tr><td>⚙ Processors</td><td>" + v.cores + " (1 sockets, " + v.cores + " cores) [x86-64-v2-AES]</td><td>" + btn("hwedit", "Edit", "pve-b", "cores") + "</td></tr>" +
        "<tr><td>💽 Hard Disk (scsi0)</td><td>" + (v.store || "local-lvm") + ":vm-" + v.vmid + "-disk-0, size=" + v.disk + "G</td><td></td></tr>" +
        v.nets.map(function (n, i) { var b = bridge(v.node, n.br); return "<tr><td>🔌 Network Device (net" + i + ")</td><td>virtio=BC:24:11:" + two(v.vmid % 100) + ":" + two(i * 11) + ":5E, bridge=" + n.br + (b && !b.ports ? " <i>(κλειστό δίκτυο)</i>" : "") + "</td><td>" + btn("netdlg", "Edit", "pve-b", i) + btn("netdel", "Remove", "pve-b", i) + "</td></tr>"; }).join("") +
        "</table>";
    } else if (t === "cloudinit") {
      body = '<table class="pve-grid"><tr><td>User</td><td>root</td><td></td></tr><tr><td>DNS domain</td><td>pixelowl.local</td><td></td></tr>' +
        v.nets.map(function (n, i) { return "<tr><td>IP Config (net" + i + ")</td><td>" + (n.ip === "dhcp" ? "ip=dhcp" : "ip=" + esc(n.ip)) + " <small class=\"dc-mut\">(" + n.br + ")</small></td><td>" + btn("ipdlg", "Edit", "pve-b", i) + "</td></tr>"; }).join("") + "</table>" +
        '<p class="vb-note"><b>Cloud-Init</b>: ρυθμίζεις από εδώ, απ\' έξω, τη διεύθυνση κάθε κάρτας της VM. Σε bridge με router (vmbr0) το <b>DHCP</b> δίνει IP μόνο του. Σε κλειστό bridge κανείς δεν μοιράζει IP: βάζεις <b>στατική</b>, π.χ. 10.10.10.1/24.</p>';
    } else {
      var mine = S.backups.map(function (b, i) { return { b: b, i: i }; }).filter(function (x) { return x.b.vmid === v.vmid; });
      body = '<div class="pve-tb">' + btn("bkdlg", "💾 Backup now", "pve-b") + "</div>" + '<table class="pve-grid"><tr><th>Ημερομηνία</th><th>Storage</th><th>Μέγεθος</th><th></th></tr>' +
        (mine.length ? mine.map(function (x) { return "<tr><td>" + x.b.when + "</td><td>" + x.b.store + "</td><td>" + x.b.size + "</td><td>" + btn("restore", "↺ Restore", "pve-b", x.i) + "</td></tr>"; }).join("") : '<tr><td colspan="4" class="dc-mut">Κανένα backup.</td></tr>') + "</table>" +
        '<p class="vb-note"><b>Backup ≠ snapshot.</b> Το snapshot μένει μέσα στον δίσκο της VM: αν χαλάσει ο δίσκος, χάνεται μαζί του. Το backup είναι <b>ξεχωριστό αρχείο</b>, σε άλλο μηχάνημα (nas).</p>';
    }
    var tb = '<span class="pve-sp"></span>' + btn("start", "▶ Start", "pve-b", null, v.state === "running" || off ? " disabled" : "") + btn("shutdown", "⏻ Shutdown", "pve-b", null, v.state !== "running" || off ? " disabled" : "") + btn("migdlg", "⇆ Migrate", "pve-b", null, off ? " disabled" : "");
    return '<div class="pve-title">' + stIco(v) + " Virtual Machine " + v.vmid + " («" + esc(v.name) + "») on node «" + esc(host(v.node)) + "»" + tb + "</div>" +
      tabs([["summary", "Summary"], ["console", ">_ Console"], ["hardware", "Hardware"], ["cloudinit", "Cloud-Init"], ["backup", "Backup"]]) + '<div class="pve-pane">' + body + "</div>";
  }

  // ---- παράθυρα διαλόγου
  function dlg(title, body, okAct, okLabel, wide) {
    var m = S.ui.modal;
    return '<div class="vb-modal"><div class="vb-dlg' + (wide ? " wide" : "") + '"><h3>' + title + "</h3>" + body + (m && m.err ? '<div class="ub-err">' + esc(m.err) + "</div>" : "") +
      '<div class="vb-dnav">' + btn("close", okAct ? "Cancel" : "OK", "vb-btn") + (okAct ? btn(okAct, okLabel || "OK", "vb-btn pri") : "") + "</div></div></div>";
  }
  function sel(k, opts, cur, act) { return '<select data-a="' + (act || "mset") + '" data-k="' + k + '">' + opts.map(function (o) { var v = o[0], l = o[1]; return '<option value="' + esc(v) + '"' + (String(cur) === String(v) ? " selected" : "") + ">" + esc(l) + "</option>"; }).join("") + "</select>"; }
  A.mset = function (v, el) { S.ui.modal[el.getAttribute("data-k")] = v; };
  function modalHTML(m) {
    if (m.type === "info") {
      var x = M(m.id), rows;
      if (x.kind === "old") rows = [["Μοντέλο", esc(x.model) + " (" + x.year + ")"], ["Δουλειά", esc(x.role)], ["ΛΣ", esc(x.os)], ["Πυρήνες", x.cores], ["RAM", gb(x.ram) + " · <b>χρησιμοποιεί " + gb(x.used) + "</b> (μέγιστο " + gb(x.peak) + ")"], ["CPU", "μέσος όρος " + x.cpu + "%"], ["Δίσκος", x.disk + " GB"], ["IP", x.ip], ["Ρεύμα", x.watts + " W (≈ " + euros(x.watts) + " €/χρόνο)"]];
      else if (x.kind === "node" || x.kind === "bare") rows = [["Μοντέλο", esc(x.model) + " (" + x.year + ")"], ["Πυρήνες", x.cores], ["RAM", gb(x.ram)], ["Δίσκος", x.disk / 1000 + " TB"], ["ΛΣ", x.kind === "node" ? "Proxmox VE 8.3 (hypervisor Τύπου 1)" : "κανένα ακόμα"], ["IP", x.hv ? x.hv.ip : "—"]];
      else rows = [["Μοντέλο", esc(x.model)], ["Χώρος", x.disk / 1000 + " TB"], ["Ρόλος", "κοινή αποθήκευση (NFS) για δίσκους VM και backup"]];
      return dlg("ℹ " + esc(x.name), kv(rows) + (x.kind === "old" ? '<p class="vb-note">Ένα ολόκληρο μηχάνημα για <b>μία</b> δουλειά, που χρησιμοποιεί ένα μικρό κομμάτι του. Αυτό λύνει η εικονικοποίηση.</p>' : ""), null);
    }
    if (m.type === "confirm") return dlg("Επιβεβαίωση", "<p>" + esc(m.t) + "</p>", m.act, "Yes");
    if (m.type === "log") {
      var t = S.tasks[m.i];
      return dlg("Task viewer: " + esc(t.desc), "<pre>" + esc(t.log.concat(["", t.st === "OK" ? "TASK OK" : "TASK ERROR: " + t.st.replace(/^Error:\s*/, "")]).join("\n")) + "</pre>", null, null, true);
    }
    if (m.type === "wiz") {
      var d = m.d, b = "", ns = nodes().filter(function (n) { return n.on; });
      if (m.step === 0) b = '<label class="vb-f"><span>Node:</span>' + sel("node", ns.map(function (n) { return [n.id, n.hv.host]; }), d.node, "wset") + "</label>" +
        '<label class="vb-f"><span>VM ID:</span>' + inp("W.vmid", d.vmid) + '</label><label class="vb-f"><span>Name:</span>' + inp("W.name", d.name, ' class="dc-autofocus" placeholder="π.χ. web"') + "</label>";
      else if (m.step === 1) {
        var olds = S.room.filter(function (o) { return o.kind === "old"; });
        b = '<label class="ub-radio' + (d.src === "iso" ? " on" : "") + '"><input type="radio" name="src" data-a="wset" data-k="src" value="iso"' + (d.src === "iso" ? " checked" : "") + '> <span>💿 Use CD/DVD disc image file (iso)<small>νέα, άδεια VM: εγκατάσταση ΛΣ από την αρχή</small></span></label>' +
          (d.src === "iso" ? '<label class="vb-f"><span>ISO image:</span>' + sel("iso", ISOS.map(function (x) { return [x, x]; }), d.iso, "wset") + "</label>" : "") +
          (olds.length ? '<label class="ub-radio' + (d.src === "p2v" ? " on" : "") + '"><input type="radio" name="src" data-a="wset" data-k="src" value="p2v"' + (d.src === "p2v" ? " checked" : "") + '> <span>🔄 Μετατροπή φυσικού server (P2V)<small>αντιγράφει δίσκο, ΛΣ και εφαρμογές ενός αληθινού server σε VM</small></span></label>' +
            (d.src === "p2v" ? '<label class="vb-f"><span>Server:</span>' + sel("p2v", [["", "— διάλεξε —"]].concat(olds.map(function (o) { return [o.id, o.name + " · " + o.role]; })), d.p2v, "wset") + "</label>" +
              (M(d.p2v) ? '<p class="vb-note">Μετρήσεις του ' + M(d.p2v).name + ": έχει " + gb(M(d.p2v).ram) + " RAM, χρησιμοποιεί <b>" + gb(M(d.p2v).used) + "</b> (μέγιστο <b>" + gb(M(d.p2v).peak) + "</b>), CPU " + M(d.p2v).cpu + "%.</p>" : "") : "") : "");
      }
      else if (m.step === 2) b = '<label class="vb-f"><span>Storage:</span><select><option>local-lvm</option></select></label><label class="vb-f"><span>Disk size (GiB):</span>' + inp("W.disk", d.disk) + "</label>";
      else if (m.step === 3) b = '<label class="vb-f"><span>Sockets:</span><input value="1" disabled></label><label class="vb-f"><span>Cores:</span>' + inp("W.cores", d.cores) + '</label><p class="vb-note">Ο κόμβος έχει ' + M(d.node).cores + " πυρήνες. Οι vCPU όλων των VM μπορεί να τους ξεπερνούν: μοιράζονται τον χρόνο του επεξεργαστή (Εργαστήρια 3–4!).</p>";
      else if (m.step === 4) b = '<label class="vb-f"><span>Memory (MiB):</span>' + inp("W.ram", d.ram) + '</label><p class="vb-note">Ελεύθερη RAM στον ' + host(d.node) + ": <b>" + gb(Math.max(0, freeRam(d.node))) + "</b>. " + (d.src === "p2v" && M(d.p2v) ? "Ο " + M(d.p2v).name + " χρειαζόταν το πολύ <b>" + gb(M(d.p2v).peak) + "</b>: δώσε λίγο παραπάνω, όχι όσα είχε το παλιό μηχάνημα. " : "") + "1 GB = 1024 MiB.</p>";
      else if (m.step === 5) b = '<label class="vb-f"><span>Bridge:</span>' + sel("br", M(d.node).hv.bridges.map(function (x) { return [x.id, x.id + (x.ports ? " (" + x.ports + " · LAN)" : " (κλειστό)")]; }), d.br, "wset") + '</label><label class="vb-f"><span>Model:</span><select><option>VirtIO (paravirtualized)</option></select></label>';
      else b = kv([["Node", host(d.node)], ["VM ID", d.vmid], ["Name", esc(d.name)], ["Πηγή", d.src === "p2v" ? "P2V από " + (M(d.p2v) ? M(d.p2v).name : "") : esc(d.iso)], ["Disk", d.disk + " GiB"], ["Cores", d.cores], ["Memory", d.ram + " MiB (" + gb(d.ram) + ")"], ["Network", d.br]]) +
        '<label class="vb-chk"><input type="checkbox" data-a="wset" data-k="start"' + (d.start ? " checked" : "") + "> Start after created</label>";
      return '<div class="vb-modal"><div class="vb-dlg wide"><h3>Create: Virtual Machine</h3><div class="vb-settabs">' + WSTEPS.map(function (s, k) { return '<button type="button" class="' + (k === m.step ? "on" : "") + '" data-a="wstep" data-v="' + k + '"' + (k > m.step ? " disabled" : "") + ">" + s + "</button>"; }).join("") + "</div>" + b +
        (m.err ? '<div class="ub-err">' + esc(m.err) + "</div>" : "") + '<div class="vb-dnav">' + btn("close", "Cancel", "vb-btn") + btn("wback", "Back", "vb-btn", null, m.step ? "" : " disabled") + btn("wnext", m.step === 6 ? "Finish" : "Next", "vb-btn pri") + "</div></div></div>";
    }
    if (m.type === "ram") return dlg("Edit: Memory · VM " + m.vmid, '<label class="vb-f"><span>Memory (MiB):</span>' + inp("M.val", m.val, ' class="dc-autofocus" data-enter="ramok"') + '</label><p class="vb-note">1024 = 1 GB · 2048 = 2 GB · 4096 = 4 GB · 8192 = 8 GB · 16384 = 16 GB</p>', "ramok");
    if (m.type === "cores") return dlg("Edit: Processors · VM " + m.vmid, '<label class="vb-f"><span>Cores:</span>' + inp("M.val", m.val, ' class="dc-autofocus" data-enter="coresok"') + "</label>", "coresok");
    if (m.type === "net") { var vv = V(m.vmid); return dlg((m.i < 0 ? "Add" : "Edit") + ": Network Device" + (m.i >= 0 ? " (net" + m.i + ")" : ""), '<label class="vb-f"><span>Bridge:</span>' + sel("br", M(vv.node).hv.bridges.map(function (x) { return [x.id, x.id + (x.ports ? " (LAN · Internet)" : " (κλειστό" + (x.applied ? "" : ", pending") + ")") + (x.comment ? " · " + x.comment : "")]; }), m.br) + '</label><label class="vb-f"><span>Model:</span><select><option>VirtIO (paravirtualized)</option></select></label>', "netok", m.i < 0 ? "Add" : "OK"); }
    if (m.type === "ip") return dlg("Edit: IP Config (net" + m.i + ")", '<div class="ub-two">' + ["dhcp", "static"].map(function (k) { return '<label class="ub-radio' + (m.mode === k ? " on" : "") + '"><input type="radio" name="ipm" data-a="ipset" value="' + k + '"' + (m.mode === k ? " checked" : "") + "> " + (k === "dhcp" ? "DHCP" : "Static") + "</label>"; }).join("") + "</div>" +
      (m.mode === "static" ? '<label class="vb-f"><span>IPv4/CIDR:</span>' + inp("M.ip", m.ip, ' class="dc-autofocus" placeholder="10.10.10.1/24" data-enter="ipok"') + "</label>" : ""), "ipok");
    if (m.type === "br") return dlg("Create: Linux Bridge", '<label class="vb-f"><span>Name:</span>' + inp("M.name", m.name) + '</label><label class="vb-f"><span>IPv4/CIDR:</span>' + inp("M.cidr", m.cidr, ' placeholder="(κενό)"') +
      '</label><label class="vb-f"><span>Bridge ports:</span>' + inp("M.ports", m.ports, ' placeholder="(κενό = κλειστό δίκτυο)"') + '</label><label class="vb-f"><span>Comment:</span>' + inp("M.comment", m.comment, ' class="dc-autofocus"') + "</label>" +
      '<p class="vb-note">Bridge ports = ποια φυσική κάρτα «δένεται» στον διακόπτη. Κενό = κανένα καλώδιο προς τα έξω: μόνο οι VM του κόμβου μιλούν μεταξύ τους.</p>', "brok", "Create");
    if (m.type === "mig") { var mv = V(m.vmid); return dlg("Migrate VM " + m.vmid + " (" + esc(mv.name) + ")", kv([["Source node", esc(host(mv.node))], ["Mode", mv.state === "running" ? "🟢 <b>Online</b> (ζωντανά: η VM συνεχίζει να τρέχει)" : "Offline (η VM είναι σβηστή)"]]) +
      '<label class="vb-f"><span>Target node:</span>' + sel("target", nodes().filter(function (n) { return n.id !== mv.node; }).map(function (n) { return [n.id, n.hv.host + (n.on ? " · ελεύθερη RAM " + gb(Math.max(0, freeRam(n.id))) : " · offline")]; }), m.target) + "</label>", "migok", "Migrate"); }
    if (m.type === "bk") return dlg("Backup VM " + m.vmid, '<label class="vb-f"><span>Storage:</span>' + sel("store", S.storage.filter(function (s) { return s !== "local-lvm"; }).map(function (s) { return [s, s]; }), m.store) + '</label><label class="vb-f"><span>Mode:</span>' + sel("mode", [["snapshot", "Snapshot (χωρίς να σβήσει η VM)"], ["stop", "Stop"]], m.mode) + "</label>", "bkok", "Backup");
    if (m.type === "ha") return dlg("Add: Resource: Container/Virtual Machine", '<label class="vb-f"><span>VM:</span>' + sel("vmid", S.vms.filter(function (v) { return S.ha.indexOf(v.vmid) < 0; }).map(function (v) { return [v.vmid, v.vmid + " (" + v.name + ")"]; }), m.vmid) + '</label><label class="vb-f"><span>Request State:</span><select><option>started</option></select></label>', "haok", "Add");
    return "";
  }

  // ================= έλεγχος αποστολών, συμβάντα =================
  function check() {
    E.missions.forEach(function (m, i) { if (!S.ok[i]) { var ok = false; try { ok = !!m.check(S, api); } catch (x) { ok = false; } if (ok) { S.ok[i] = true; toast("✔ Αποστολή " + (i + 1) + ": " + m.t + (S.ui.toast ? "\n" + S.ui.toast : "")); } } });
    var ans = H.answers();
    var all = E.missions.every(function (m, i) { return S.ok[i]; }) && (E.asks || []).every(function (q, i) { return ans[i] && H.askOk(i, ans[i], S); });
    if (all && !H.done) { H.done = true; H.solved(); }
  }
  function act(a, v, el) {
    if (!A[a]) return;
    if (a !== "untoast" && a !== "hint") S.ui.toast = "";
    var r = A[a](v, el);
    if (r === "nodraw") return;
    check(); save(); draw();
  }
  function setM(path, val) {
    var p = path.split("."), o = p[0] === "M" ? S.ui.modal : p[0] === "W" ? S.ui.modal && S.ui.modal.d : p[0] === "I" ? I() : p[0] === "B" ? S.br : null;
    if (!o) return;
    o[p[1]] = p[0] === "W" && /^(disk|cores|ram|vmid)$/.test(p[1]) ? +val : val;
  }
  function bind() {
    root.addEventListener("click", function (ev) {
      var t = ev.target.closest("[data-a]");
      if (!t || !root.contains(t)) return;
      if (t.tagName === "SELECT" || (t.tagName === "INPUT" && (t.type === "radio" || t.type === "checkbox"))) return;
      if (t.disabled) return;
      ev.preventDefault();
      act(t.getAttribute("data-a"), t.getAttribute("data-v"), t);
    });
    root.addEventListener("change", function (ev) {
      var t = ev.target;
      if (t.hasAttribute("data-a") && (t.tagName === "SELECT" || t.type === "radio" || t.type === "checkbox")) act(t.getAttribute("data-a"), t.type === "checkbox" ? (t.checked ? "1" : "") : t.value, t);
    });
    root.addEventListener("input", function (ev) {
      var t = ev.target;
      if (t.hasAttribute("data-ask")) { var ans = H.answers(); ans[+t.getAttribute("data-ask")] = t.value; H.saveAnswers(ans); var ok = H.askOk(+t.getAttribute("data-ask"), t.value, S); t.classList.toggle("ok", ok); t.nextElementSibling.textContent = ok ? "✓" : ""; if (ok) { check(); save(); if (H.done) draw(); } return; }
      var m = t.getAttribute("data-m");
      if (m) { setM(m, t.value); if (m.indexOf("B.pass") < 0) save(); }
    });
    root.addEventListener("keydown", function (ev) {
      var t = ev.target;
      if (ev.key === "Enter" && t.getAttribute("data-enter")) { ev.preventDefault(); act(t.getAttribute("data-enter"), t.getAttribute("data-v"), t); return; }
      if (ev.key === "Escape" && S.ui.modal) { S.ui.modal = null; draw(); }
    });
  }

  // ================= δημόσιο API (για τους ελέγχους του lab.js) =================
  var api = {
    vm: function (st, name) { return st.vms.filter(function (v) { return v.name === name; })[0] || null; },
    vmid: function (st, id) { return V(id, st); },
    machine: function (st, id) { return M(id, st); },
    nodes: function (st) { return nodes(st); },
    nodeOn: function (st, id) { return nodeOn(id, st); },
    svc: function (st, id) { return svc(st, id); },
    bridge: function (st, nid, b) { var m = M(nid, st); return m && m.hv ? m.hv.bridges.filter(function (x) { return x.id === b; })[0] || null : null; },
    watts: watts, euros: euros, PEAK: PEAK, OLD: OLD
  };
  window.DCSIM = {
    api: api,
    view: function (box, e, hooks) {
      stopTimer();
      E = e; H = hooks; S = load();
      S.ui.modal = null;
      box.innerHTML = '<div class="vb dc" tabindex="-1"></div>';
      root = box.firstChild;
      bind(); check(); draw();
      var m = S.ui.scr && M(S.ui.scr);
      if (m && m.inst && m.inst.step === 7) startTimer();
    }
  };

  // ================= στυλ (συμπληρώνουν τα .vb-* του vmsim.js) =================
  var css = document.createElement("style");
  css.textContent = [
    ".dc-screen{background:#e9ecef}.dc-tabs{background:#2d2d2d}.dc-tabs .vb-tab{background:#4a4a4a;color:#eee}.dc-tabs .vb-tab.on{background:#f3f4f6;color:#111}.dc-tabs .vb-host{color:#fde68a;font-weight:700}",
    ".dc-room{padding:14px;display:grid;gap:12px;align-content:start;background:repeating-linear-gradient(90deg,#d9dde2 0 2px,#e9ecef 2px 60px)}",
    ".dc-dash{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.dc-dash>div{background:#1f2937;color:#fff;border-radius:10px;padding:8px 12px;display:grid}.dc-dash small{color:#9ca3af;font-size:11.5px}.dc-dash b{font-size:22px;color:#fde68a}.dc-dash span{font-size:12px;color:#d1d5db}",
    ".dc-svcs{display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:12.5px}.dc-svc{border-radius:999px;padding:2px 10px;font-weight:600;border:1px solid}.dc-svc.up{background:#dcfce7;border-color:#86efac;color:#14532d}.dc-svc.down{background:#fee2e2;border-color:#fca5a5;color:#991b1b}.dc-svc.conflict,.dc-svc.slow{background:#ffedd5;border-color:#fdba74;color:#9a3412}",
    ".dc-rack{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}",
    ".dc-srv{background:linear-gradient(#3b3f46,#2a2d33);color:#e5e7eb;border-radius:10px;border:2px solid #111;display:flex;flex-direction:column;font-size:12.5px}.dc-srv.k-off{opacity:.72}",
    ".dc-srv.k-node{background:linear-gradient(#33415c,#1e293b)}.dc-srv.k-bare{background:linear-gradient(#475569,#334155)}.dc-srv.k-nas{background:linear-gradient(#3f3f46,#27272a)}",
    ".dc-sh{display:flex;gap:8px;align-items:center;padding:7px 10px;border-bottom:1px solid #111;background:repeating-linear-gradient(90deg,#111 0 3px,transparent 3px 6px) bottom/100% 4px no-repeat}.dc-sh b{flex:1}.dc-w{font-weight:700;color:#fde68a}",
    ".dc-led{width:10px;height:10px;border-radius:50%;background:#6b7280}.dc-led.on{background:#22c55e;box-shadow:0 0 6px #22c55e}.dc-led.cut{background:#ef4444}",
    ".dc-sb{padding:8px 10px;display:grid;gap:3px;flex:1}.dc-sb small{color:#9ca3af}.dc-mut{color:#9ca3af;font-size:12px}.dc-cpu{height:6px;background:#111;border-radius:3px;overflow:hidden}.dc-cpu i{display:block;height:100%;background:#22c55e}",
    ".dc-sa{display:flex;gap:4px;flex-wrap:wrap;padding:8px 10px;border-top:1px solid #111}.dc-sa .vb-btn{padding:3px 8px;font-size:12px}",
    ".dc-tty{background:#000;color:#ccc;font:14px/1.5 Consolas,monospace;padding:20px;white-space:pre-wrap;flex:1;min-height:430px}.dc-tty b{color:#fff}",
    ".dc-inst{background:#1c1c1c;flex:1;min-height:430px}.dc-ihead{background:#e57000;color:#fff;font-weight:800;letter-spacing:.06em;margin:-22px -26px 12px;padding:10px 26px;border-radius:12px 12px 0 0}.dc-ihead small{font-weight:400;letter-spacing:0;margin-left:6px}",
    ".dc-warn{background:#fff7ed;border:1px solid #fdba74;color:#7c2d12;border-radius:6px;padding:8px 10px;margin:8px 0;font-size:12.5px}",
    ".dc-browser{display:flex;flex-direction:column;flex:1;background:#fff;min-height:500px}.dc-url{display:flex;gap:6px;align-items:center;padding:6px 8px;background:#eef0f3;border-bottom:1px solid #d0d4da}.dc-url input{flex:1;padding:5px 10px;border:1px solid #c5cad3;border-radius:14px;font:13px 'Segoe UI',sans-serif}",
    ".dc-page{padding:30px;max-width:640px;margin:0 auto;color:#222;font-size:14px}.dc-page.warn h3{color:#b91c1c}",
    ".pve-login{display:grid;place-items:center;flex:1;background:#f5f5f5}.pve-lcard{background:#fff;border:1px solid #c5c5c5;border-radius:4px;padding:16px 20px;width:min(420px,94%);box-shadow:0 4px 14px rgba(0,0,0,.15);font:13px 'Segoe UI',sans-serif}.pve-lcard h4{margin:8px 0;color:#333}",
    ".pve-logo{font-weight:800;letter-spacing:.05em;color:#e57000}.pve-logo small{color:#555;font-weight:400;letter-spacing:0;margin-left:4px}",
    ".pve{display:flex;flex-direction:column;flex:1;font:12.5px 'Segoe UI',Helvetica,sans-serif;color:#222;min-height:0}",
    ".pve-head{display:flex;gap:8px;align-items:center;padding:6px 10px;background:#fff;border-bottom:1px solid #c5c5c5}.pve-sp{flex:1}.pve-user{color:#555}",
    ".pve-b{border:1px solid #c5c5c5;background:#f5f5f5;border-radius:3px;padding:3px 9px;font:12.5px 'Segoe UI',sans-serif;cursor:pointer;color:#222}.pve-b:hover:not([disabled]){background:#e6f0fa;border-color:#3892d4}.pve-b.pri{background:#3892d4;border-color:#2a78b4;color:#fff}.pve-b[disabled]{opacity:.45;cursor:default}",
    ".pve-body{display:grid;grid-template-columns:220px minmax(0,1fr);flex:1;min-height:300px}@media(max-width:720px){.pve-body{grid-template-columns:1fr}}",
    ".pve-tree{background:#fff;border-right:1px solid #c5c5c5;padding:6px;display:grid;align-content:start;gap:1px}.pve-ti{border:0;background:none;text-align:left;padding:4px 6px;border-radius:3px;cursor:pointer;font:12.5px 'Segoe UI',sans-serif;color:#222}.pve-ti.l1{padding-left:18px}.pve-ti.l2{padding-left:34px}.pve-ti:hover{background:#eef5fb}.pve-ti.on{background:#c2ddf2}",
    ".pve-main{display:flex;flex-direction:column;min-width:0;background:#f5f5f5}.pve-title{display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:7px 10px;background:#fff;border-bottom:1px solid #c5c5c5;font-weight:600}",
    ".pve-tabs{display:flex;gap:2px;padding:4px 8px 0;background:#f0f0f0;border-bottom:1px solid #c5c5c5;flex-wrap:wrap}.pve-tab{border:1px solid transparent;border-bottom:0;background:none;padding:5px 12px;cursor:pointer;font:12.5px 'Segoe UI',sans-serif;border-radius:3px 3px 0 0}.pve-tab.on{background:#fff;border-color:#c5c5c5;color:#2a78b4;font-weight:600}",
    ".pve-pane{padding:10px;overflow:auto;max-height:430px}.pve-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}.pve-tb{display:flex;gap:6px;margin-bottom:8px}",
    ".pve-grid{width:100%;border-collapse:collapse;background:#fff;border:1px solid #d5d5d5;font-size:12.5px}.pve-grid th{text-align:left;background:#f0f0f0;padding:4px 8px;border-bottom:1px solid #d5d5d5}.pve-grid td{padding:4px 8px;border-bottom:1px solid #eee}.pve-grid tr.pend td{font-style:italic;color:#9a3412;background:#fff7ed}.pve-grid.hw td:last-child{text-align:right;white-space:nowrap}",
    ".pve-bar{display:grid;grid-template-columns:40px 1fr 130px;gap:8px;align-items:center;margin:5px 0}.pve-bar i{height:12px;background:#e5e7eb;border-radius:2px;overflow:hidden}.pve-bar b{display:block;height:100%;background:#3892d4}.pve-bar b.hi{background:#dc2626}.pve-bar em{font-style:normal;color:#444;font-size:12px}",
    ".pve-tasks{border-top:1px solid #c5c5c5;background:#fff;max-height:150px;overflow:auto}.pve-th{padding:3px 10px;background:#f0f0f0;font-weight:600}.pve-th small{font-weight:400;color:#666}.pve-tasks table{width:100%;border-collapse:collapse}.pve-tasks th{text-align:left;padding:2px 10px;color:#666;font-weight:600}.pve-tasks td{padding:2px 10px;border-top:1px solid #f0f0f0}",
    ".pve-tasks tr[data-a]{cursor:pointer}.pve-tasks tr[data-a]:hover{background:#eef5fb}.pve-tasks tr.bad td:last-child{color:#b91c1c;font-weight:600}",
    ".dc-con{display:flex;flex-direction:column;background:#000;border-radius:4px;min-height:300px}.dc-con pre{flex:1;margin:0;padding:10px;color:#ddd;font:13px/1.45 Consolas,monospace;white-space:pre-wrap;overflow:auto;max-height:330px}",
    ".dc-prompt{display:flex;gap:6px;align-items:center;padding:6px 10px;border-top:1px solid #333}.dc-prompt span{color:#86efac;font:13px Consolas,monospace}.dc-prompt input{flex:1;background:#111;border:1px solid #333;color:#fff;font:13px Consolas,monospace;padding:4px 6px}",
    ".dc .ub-two{display:flex;gap:10px}.dc .ub-radio{flex:1}",
    ".dc .vb-toast{pointer-events:none;opacity:.96;white-space:pre-line}.dc .vb-toast button{pointer-events:auto}"
  ].join("\n");
  document.head.appendChild(css);
})();
