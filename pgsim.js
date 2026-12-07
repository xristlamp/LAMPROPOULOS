/*
  PGSIM — Pygame μέσα στον browser, για το Εργαστήριο Python της Γλυφάδας (Μαθήματα 11–12, 15).

  Το pgsim.py είναι ένα «pygame» γραμμένο σε Python με το ίδιο API με το αληθινό. Κάθε κλήση σχεδίασης γίνεται
  εντολή, και οι εντολές έρχονται εδώ σε JSON μία φορά ανά καρέ (display.flip). Ο Host τις εκτελεί σε <canvas>,
  κρατά τα πλήκτρα / το ποντίκι για το event.get(), και στον έλεγχο «παίζει» μόνος του (script με πλήκτρα ανά καρέ)
  και καταγράφει τι σχεδιάστηκε σε κάθε καρέ.

  Χρήση από το pylab.js:
    PGSIM.install(py)                          → Promise (φορτώνει το pgsim.py στην Python, μία φορά)
    var h = new PGSIM.Host(canvas, ui)         ui: { caption(t), size(w, h), write(s), quit() }
    PGSIM.run(py, h, code, { setup, post, sim: { frames, keys, mouse, quitAt, snaps } }) → Promise(αποτέλεσμα)
    PGSIM.view(h, r)                           → αντικείμενο g για τα expect() των τεστ
    PGSIM.assets()                             → οι έτοιμες εικόνες / ήχοι (για τη λίστα στη σελίδα)
    PGSIM.addImage(file)                       → Promise(όνομα): εικόνα του μαθητή, φορτώνει με pygame.image.load("όνομα")
    PGSIM.mute(true|false)                     → σίγαση των ήχων (μένει στον browser)

  Εικόνες και ήχοι: τα αρχεία είναι στο assets/pygame (τα φτιάχνει το tools/make_pg_assets.py). Το image.load / mixer.Sound
  κοιτά μόνο το όνομα του αρχείου, οπότε δουλεύει και το "images/santa.png". Οι εικόνες φορτώνουν μαζί με το pgsim.py.
*/
(function () {
  "use strict";

  var SRC = "pgsim.py?v=2";
  var BASE = "assets/pygame/";
  // όνομα → [πλάτος, ύψος, διαφάνεια] · ήχοι: όνομα → διάρκεια σε δευτ. (από το tools/make_pg_assets.py)
  var IMAGES = {
    "background.png": [640, 480, 0], "santa.png": [64, 68, 1], "santa_1.png": [64, 68, 1], "santa_2.png": [64, 68, 1],
    "gift.png": [32, 32, 1], "gift_blue.png": [32, 32, 1], "gift_green.png": [32, 32, 1], "coal.png": [32, 32, 1],
    "star.png": [32, 32, 1], "heart.png": [24, 24, 1], "snowflake.png": [16, 16, 1], "tree.png": [64, 96, 1]
  };
  var SOUNDS = { "pickup.wav": 0.19, "hit.wav": 0.35, "bell.wav": 1.2, "gameover.wav": 1.04, "jingle.wav": 8.0 };
  var IMG = {};        // όνομα → <img> που έχει φορτώσει
  var USER = {};       // εικόνες του μαθητή: όνομα → dataURL
  var muted = false;
  try { muted = localStorage.getItem("pg:mute") === "1"; } catch (e) { /* */ }

  function loadImg(name, src) {
    return new Promise(function (ok) {
      var im = new Image();
      im.onload = function () { IMG[name] = im; ok(im); };
      im.onerror = function () { ok(null); };
      im.src = src;
    });
  }
  function preload() {
    return Promise.all(Object.keys(IMAGES).map(function (n) { return IMG[n] ? null : loadImg(n, BASE + n); }));
  }
  // εικόνες που ανέβασε ο μαθητής: μένουν στον browser (localStorage) αν χωράνε
  (function () {
    try {
      var list = JSON.parse(localStorage.getItem("pg:imgs") || "[]");
      list.forEach(function (n) { var d = localStorage.getItem("pg:img:" + n); if (d) { USER[n] = d; loadImg(n, d).then(function (im) { if (im) IMAGES[n] = [im.naturalWidth, im.naturalHeight, 1]; }); } });
    } catch (e) { /* */ }
  })();
  function addImage(file) {
    var name = String(file.name || "eikona.png").replace(/^.*[\\/]/, "").replace(/\s+/g, "_");
    return new Promise(function (ok, bad) {
      var fr = new FileReader();
      fr.onload = function () {
        loadImg(name, fr.result).then(function (im) {
          if (!im) { bad(new Error("Δεν είναι εικόνα που διαβάζει ο browser (PNG, JPG, GIF).")); return; }
          if (im.naturalWidth > 1920 || im.naturalHeight > 1200) { delete IMG[name]; bad(new Error("Η εικόνα είναι πολύ μεγάλη (ως 1920 × 1200).")); return; }
          IMAGES[name] = [im.naturalWidth, im.naturalHeight, 1];
          USER[name] = fr.result;
          try {
            var list = JSON.parse(localStorage.getItem("pg:imgs") || "[]");
            if (fr.result.length < 400000) {
              localStorage.setItem("pg:img:" + name, fr.result);
              if (list.indexOf(name) < 0) list.push(name);
              localStorage.setItem("pg:imgs", JSON.stringify(list));
            }
          } catch (e) { /* γεμάτο localStorage: μένει μόνο για αυτή τη φορά */ }
          ok(name);
        });
      };
      fr.onerror = function () { bad(new Error("Δεν διαβάστηκε το αρχείο.")); };
      fr.readAsDataURL(file);
    });
  }
  function removeImage(name) {
    if (!USER[name]) return;
    delete USER[name]; delete IMG[name]; delete IMAGES[name];
    try {
      localStorage.removeItem("pg:img:" + name);
      localStorage.setItem("pg:imgs", JSON.stringify(JSON.parse(localStorage.getItem("pg:imgs") || "[]").filter(function (n) { return n !== name; })));
    } catch (e) { /* */ }
  }
  function assets() {
    return {
      base: BASE,
      images: Object.keys(IMAGES).filter(function (n) { return !USER[n]; }).map(function (n) { return { name: n, w: IMAGES[n][0], h: IMAGES[n][1], src: BASE + n }; }),
      user: Object.keys(USER).map(function (n) { return { name: n, w: IMAGES[n] ? IMAGES[n][0] : 0, h: IMAGES[n] ? IMAGES[n][1] : 0, src: USER[n] }; }),
      sounds: Object.keys(SOUNDS).map(function (n) { return { name: n, len: SOUNDS[n], src: BASE + n }; })
    };
  }
  function mute(v) {
    if (v == null) return muted;
    muted = !!v;
    try { localStorage.setItem("pg:mute", muted ? "1" : "0"); } catch (e) { /* */ }
    LIVE.forEach(function (h) { if (muted) h.stopAudio(); });
    return muted;
  }
  var LIVE = [];
  var installed = null;

  function install(py) {
    if (installed) return installed;
    installed = fetch(SRC).then(function (r) {
      if (!r.ok) throw new Error("pgsim.py " + r.status);
      return r.text();
    }).then(function (src) {
      py.globals.set("__pgsrc", src);
      py.runPython("import types as _t, sys as _s\n_m = _t.ModuleType('_pgsim')\nexec(compile(__pgsrc, 'pgsim.py', 'exec'), _m.__dict__)\n_s.modules['_pgsim'] = _m\ndel __pgsrc, _m");
      return preload();
    });
    installed.catch(function () { installed = null; });
    return installed;
  }

  // ---------- πλήκτρα: KeyboardEvent.code → κωδικός pygame ----------
  var KEYS = {
    ArrowLeft: 1073741904, ArrowRight: 1073741903, ArrowUp: 1073741906, ArrowDown: 1073741905,
    Space: 32, Enter: 13, NumpadEnter: 1073741912, Escape: 27, Backspace: 8, Tab: 9, Delete: 127,
    ShiftLeft: 1073742049, ShiftRight: 1073742053, ControlLeft: 1073742048, ControlRight: 1073742052,
    AltLeft: 1073742050, AltRight: 1073742054, CapsLock: 1073741881, Home: 1073741898, End: 1073741901,
    PageUp: 1073741899, PageDown: 1073741902, Insert: 1073741897,
    Minus: 45, Equal: 61, Comma: 44, Period: 46, Slash: 47, Semicolon: 59, Quote: 39, BracketLeft: 91,
    BracketRight: 93, Backslash: 92, Backquote: 96,
    NumpadAdd: 1073741911, NumpadSubtract: 1073741910, NumpadMultiply: 1073741909, NumpadDivide: 1073741908
  };
  (function () {
    for (var i = 0; i < 26; i++) KEYS["Key" + String.fromCharCode(65 + i)] = 97 + i;
    for (var d = 0; d < 10; d++) { KEYS["Digit" + d] = 48 + d; KEYS["Numpad" + d] = d === 0 ? 1073741922 : 1073741912 + d; }
    for (var f = 1; f <= 12; f++) KEYS["F" + f] = 1073741881 + f;
  })();
  // ονόματα για τα script των τεστ: "RIGHT", "SPACE", "a"…
  function K(name) {
    var n = String(name);
    var map = { LEFT: "ArrowLeft", RIGHT: "ArrowRight", UP: "ArrowUp", DOWN: "ArrowDown", SPACE: "Space", RETURN: "Enter",
      ESCAPE: "Escape", BACKSPACE: "Backspace", LSHIFT: "ShiftLeft", RSHIFT: "ShiftRight", TAB: "Tab" };
    if (map[n.toUpperCase()]) return KEYS[map[n.toUpperCase()]];
    if (/^[a-z]$/i.test(n)) return n.toLowerCase().charCodeAt(0);
    if (/^\d$/.test(n)) return 48 + +n;
    return 0;
  }
  var MOD = { 1073742049: 1, 1073742053: 2, 1073742048: 64, 1073742052: 128, 1073742050: 256, 1073742054: 512 };

  function css(c, alpha) {
    if (!c) return "rgba(0,0,0,0)";
    return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + (alpha ? c[3] / 255 : 1) + ")";
  }

  // ======================= Host =======================
  function Host(canvas, ui) {
    this.cv = canvas;
    this.ctx = canvas.getContext("2d");
    this.ui = ui || {};
    this.audio = [];
    this.mus = null;
    this.reset(null);
    this._bind();
    LIVE.push(this);
  }

  Host.prototype.reset = function (sim) {
    this.surf = {};
    this.disp = 0;
    this.q = [];
    this.keys = {};
    this.mouse = [0, 0];
    this.btn = [0, 0, 0];
    this.frame = 0;
    this.stop = false;
    this.rep = [0, 0];
    this.sim = sim || null;
    this.cur = [];
    this.rec = sim ? { frames: [], snaps: {}, want: {}, sounds: [], music: [] } : null;
    this.stopAudio();
    this.scripted = sim ? (sim.events || []).slice() : [];
    if (sim) (sim.snaps || []).forEach(function (f) { this.rec.want[f] = 1; }, this);
    this.budget = sim ? sim.frames || 120 : 0;
    this.ended = false;
    this.cv.style.cursor = "";
  };

  Host.prototype._bind = function () {
    var h = this, cv = this.cv;
    function pos(e) {
      var r = cv.getBoundingClientRect();
      var x = Math.floor((e.clientX - r.left) * cv.width / r.width), y = Math.floor((e.clientY - r.top) * cv.height / r.height);
      return [Math.max(0, Math.min(cv.width - 1, x)), Math.max(0, Math.min(cv.height - 1, y))];
    }
    function mods() {
      var m = 0;
      Object.keys(h.keys).forEach(function (k) { m |= MOD[k] || 0; });
      return m;
    }
    cv.addEventListener("keydown", function (e) {
      if (h.sim || h.ended) return;
      var k = KEYS[e.code];
      if (k == null) k = e.key && e.key.length === 1 ? e.key.toLowerCase().charCodeAt(0) : 0;
      if (e.ctrlKey && (e.key === "c" || e.key === "v" || e.key === "r")) return;   // αντιγραφή / ανανέωση: όχι στο παιχνίδι
      e.preventDefault();
      if (e.repeat && !h.rep[0]) return;     // όπως το pygame: χωρίς επανάληψη, εκτός αν key.set_repeat
      h.keys[k] = 1;
      var uni = e.key && e.key.length === 1 ? e.key : k === 13 ? "\r" : k === 8 ? "\b" : k === 9 ? "\t" : k === 27 ? "\u001b" : "";
      h.q.push([768, { unicode: uni, key: k, mod: mods(), scancode: 0, window: null }]);
      if (e.key && e.key.length === 1 && !e.ctrlKey && !e.altKey) h.q.push([771, { text: e.key, window: null }]);
    });
    cv.addEventListener("keyup", function (e) {
      if (h.sim || h.ended) return;
      var k = KEYS[e.code];
      if (k == null) k = e.key && e.key.length === 1 ? e.key.toLowerCase().charCodeAt(0) : 0;
      e.preventDefault();
      delete h.keys[k];
      h.q.push([769, { unicode: e.key && e.key.length === 1 ? e.key : "", key: k, mod: mods(), scancode: 0, window: null }]);
    });
    cv.addEventListener("blur", function () {
      if (h.sim) return;
      Object.keys(h.keys).forEach(function (k) { h.q.push([769, { unicode: "", key: +k, mod: 0, scancode: 0, window: null }]); });
      h.keys = {};
    });
    cv.addEventListener("pointerdown", function (e) {
      if (h.sim || h.ended) return;
      cv.focus();
      var p = pos(e), b = e.button === 1 ? 2 : e.button === 2 ? 3 : 1;
      h.mouse = p; h.btn[b - 1] = 1;
      h.q.push([1025, { pos: p, button: b, touch: e.pointerType === "touch", window: null }]);
      e.preventDefault();
    });
    cv.addEventListener("pointerup", function (e) {
      if (h.sim || h.ended) return;
      var p = pos(e), b = e.button === 1 ? 2 : e.button === 2 ? 3 : 1;
      h.mouse = p; h.btn[b - 1] = 0;
      h.q.push([1026, { pos: p, button: b, touch: e.pointerType === "touch", window: null }]);
    });
    cv.addEventListener("pointermove", function (e) {
      if (h.sim || h.ended) return;
      var p = pos(e), last = h.q[h.q.length - 1];
      var rel = [p[0] - h.mouse[0], p[1] - h.mouse[1]];
      h.mouse = p;
      if (last && last[0] === 1024) { last[1].pos = p; last[1].rel = [last[1].rel[0] + rel[0], last[1].rel[1] + rel[1]]; last[1].buttons = h.btn.slice(); }
      else h.q.push([1024, { pos: p, rel: rel, buttons: h.btn.slice(), touch: false, window: null }]);
    });
    cv.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  };

  // ✖ του παραθύρου: όπως στο αληθινό, στέλνει QUIT
  Host.prototype.close = function () { if (!this.ended) this.q.push([256, {}]); };

  // ---------- κλήσεις από την Python ----------
  Host.prototype.sync = function () {
    var h = this;
    if (this.sim) {
      // τα συμβάντα του script που ήρθε η ώρα τους (καρέ <= τρέχον)
      var keep = [];
      this.scripted.forEach(function (s) {
        if (s.f > h.frame) { keep.push(s); return; }
        if (s.t === "down") { h.keys[s.k] = 1; h.q.push([768, { unicode: s.u || "", key: s.k, mod: 0, scancode: 0, window: null }]); if (s.u) h.q.push([771, { text: s.u, window: null }]); }
        else if (s.t === "up") { delete h.keys[s.k]; h.q.push([769, { unicode: s.u || "", key: s.k, mod: 0, scancode: 0, window: null }]); }
        else if (s.t === "click") {
          h.mouse = [s.x, s.y];
          h.q.push([1024, { pos: [s.x, s.y], rel: [0, 0], buttons: [0, 0, 0], touch: false, window: null }]);
          h.q.push([1025, { pos: [s.x, s.y], button: s.b || 1, touch: false, window: null }]);
          h.q.push([1026, { pos: [s.x, s.y], button: s.b || 1, touch: false, window: null }]);
        }
        else if (s.t === "move") { h.q.push([1024, { pos: [s.x, s.y], rel: [s.x - h.mouse[0], s.y - h.mouse[1]], buttons: h.btn.slice(), touch: false, window: null }]); h.mouse = [s.x, s.y]; }
        else if (s.t === "press") { h.mouse = [s.x, s.y]; h.btn[0] = 1; h.q.push([1025, { pos: [s.x, s.y], button: 1, touch: false, window: null }]); }
        else if (s.t === "release") { h.btn[0] = 0; h.q.push([1026, { pos: h.mouse.slice(), button: 1, touch: false, window: null }]); }
        else if (s.t === "quit") h.q.push([256, {}]);
      });
      this.scripted = keep;
    }
    var m = 0;
    Object.keys(this.keys).forEach(function (k) { m |= MOD[k] || 0; });
    var out = JSON.stringify({ e: this.q, k: Object.keys(this.keys).map(Number), m: this.mouse, b: this.btn, mod: m });
    this.q = [];
    return out;
  };
  Host.prototype.stopped = function () { return this.stop || (this.budget > 0 && this.frame >= this.budget); };
  Host.prototype.write = function (s) { if (this.ui.write) this.ui.write(String(s)); };
  Host.prototype.setRepeat = function (d, i) { this.rep = [d, i]; };
  Host.prototype.cursor = function (v) { this.cv.style.cursor = v ? "" : "none"; };
  Host.prototype.measure = function (font, text) {
    var x = this.ctx;
    x.save(); x.font = font;
    var w = x.measureText(String(text)).width;
    x.restore();
    return w;
  };
  // ---------- εικόνες και ήχοι ----------
  Host.prototype.asset = function (name) {
    var a = IMAGES[name];
    return a && IMG[name] ? a[0] + "," + a[1] + "," + a[2] : "";
  };
  Host.prototype.sndlen = function (name) { return SOUNDS[name] != null ? String(SOUNDS[name]) : ""; };
  Host.prototype.play = function (name, vol, loops) {
    if (this.rec) { this.rec.sounds.push({ f: this.frame + 1, n: name }); return; }
    if (this.sim || muted || this.ended) return;
    var a = new Audio(BASE + name), h = this, left = loops;
    a.volume = Math.max(0, Math.min(1, vol));
    a.loop = loops < 0;
    a.addEventListener("ended", function () {
      if (left > 0) { left--; a.currentTime = 0; a.play().catch(function () {}); return; }
      h.audio = h.audio.filter(function (x) { return x.a !== a; });
    });
    this.audio.push({ a: a, n: name });
    if (this.audio.length > 16) { var old = this.audio.shift(); old.a.pause(); }
    a.play().catch(function () {});
  };
  Host.prototype.stopsnd = function (name) {
    this.audio = this.audio.filter(function (x) { if (!name || x.n === name) { x.a.pause(); return false; } return true; });
  };
  Host.prototype.music = function (op, name, loops, vol) {
    if (this.rec) { this.rec.music.push({ f: this.frame + 1, op: op, n: name, loops: loops }); return; }
    if (op === "play") {
      if (this.mus) this.mus.pause();
      this.mus = null;
      if (this.sim || muted || this.ended) return;
      var a = new Audio(BASE + name), left = loops;
      a.volume = Math.max(0, Math.min(1, vol));
      a.loop = loops < 0;
      a.addEventListener("ended", function () { if (left > 0) { left--; a.currentTime = 0; a.play().catch(function () {}); } });
      this.mus = a;
      a.play().catch(function () {});
    } else if (op === "stop") { if (this.mus) this.mus.pause(); this.mus = null; }
    else if (op === "pause") { if (this.mus) this.mus.pause(); }
    else if (op === "unpause") { if (this.mus && !muted) this.mus.play().catch(function () {}); }
    else if (op === "volume") { if (this.mus) this.mus.volume = Math.max(0, Math.min(1, vol)); }
  };
  Host.prototype.stopAudio = function () {
    (this.audio || []).forEach(function (x) { x.a.pause(); });
    this.audio = [];
    if (this.mus) this.mus.pause();
    this.mus = null;
  };

  Host.prototype.getpx = function (id, x, y) {
    var s = this.surf[id];
    if (!s || !s.w || !s.h) return "0,0,0,255";
    var d = s.x.getImageData(x, y, 1, 1).data;
    return d[0] + "," + d[1] + "," + d[2] + "," + d[3];
  };

  Host.prototype._new = function (id, w, h, alpha) {
    var c = document.createElement("canvas");
    c.width = Math.max(w, 0); c.height = Math.max(h, 0);
    var x = c.getContext("2d");
    if (!alpha && w > 0 && h > 0) { x.fillStyle = "#000"; x.fillRect(0, 0, w, h); }
    this.surf[id] = { c: c, x: x, w: w, h: h, a: !!alpha, text: null };
    return this.surf[id];
  };

  // ---------- εκτέλεση εντολών ----------
  Host.prototype.run = function (json) {
    var cmds = JSON.parse(json), h = this;
    for (var i = 0; i < cmds.length; i++) {
      var c = cmds[i], op = c[0];
      try { h._op(op, c); } catch (e) { if (window.console) console.warn("pgsim", op, e); }
    }
  };

  Host.prototype._rec = function (o) { if (this.rec && this._target === this.disp) this.cur.push(o); };

  Host.prototype._op = function (op, c) {
    var s, x, col, k;
    if (op === "new") { this._new(c[1], c[2], c[3], c[4]); return; }
    if (op === "img") {
      s = this.surf[c[1]];
      var im = IMG[c[2]];
      if (s && im && s.w && s.h) { if (s.a) s.x.clearRect(0, 0, s.w, s.h); s.x.drawImage(im, 0, 0, s.w, s.h); }
      return;
    }
    if (op === "del") { if (c[1] !== this.disp) delete this.surf[c[1]]; return; }
    if (op === "mode") {
      this.disp = c[1];
      if (!this.surf[c[1]]) this._new(c[1], c[2], c[3], 0);
      this.cv.width = c[2]; this.cv.height = c[3];
      this.ctx.fillStyle = "#000"; this.ctx.fillRect(0, 0, c[2], c[3]);
      if (this.ui.size) this.ui.size(c[2], c[3]);
      return;
    }
    if (op === "cap") { if (this.ui.caption) this.ui.caption(c[1]); return; }
    if (op === "quit") { if (this.ui.quit) this.ui.quit(); return; }
    if (op === "flip") {
      var d = this.surf[this.disp];
      if (d) { this.ctx.clearRect(0, 0, this.cv.width, this.cv.height); this.ctx.drawImage(d.c, 0, 0); }
      this.frame++;
      if (this.rec) {
        this.rec.frames.push(this.cur);
        this.cur = [];
        if (this.rec.want[this.frame] && d && d.w && d.h) this.rec.snaps[this.frame] = d.x.getImageData(0, 0, d.w, d.h);
      }
      if (this.ui.frame) this.ui.frame(this.frame);
      return;
    }
    s = this.surf[c[1]];
    if (!s) return;
    x = s.x;
    this._target = c[1];
    if (op === "fill") {
      col = c[2];
      x.clearRect(c[3], c[4], c[5], c[6]);
      if (!s.a) { x.fillStyle = "#000"; x.fillRect(c[3], c[4], c[5], c[6]); }
      x.fillStyle = css(col, s.a);
      x.fillRect(c[3], c[4], c[5], c[6]);
      this._rec({ k: "fill", c: col, r: [c[3], c[4], c[5], c[6]] });
      return;
    }
    if (op === "rect") {
      var rx = c[3], ry = c[4], rw = c[5], rh = c[6], wd = c[7], rad = c[8];
      if (rw < 0) { rx += rw; rw = -rw; }
      if (rh < 0) { ry += rh; rh = -rh; }
      x.fillStyle = css(c[2], s.a);
      if (wd > 0 && wd * 2 < Math.min(rw, rh)) {
        if (rad > 0) {
          x.save(); x.beginPath(); roundRect(x, rx, ry, rw, rh, rad); roundRect(x, rx + wd, ry + wd, rw - 2 * wd, rh - 2 * wd, Math.max(0, rad - wd)); x.fill("evenodd"); x.restore();
        } else {
          x.fillRect(rx, ry, rw, wd); x.fillRect(rx, ry + rh - wd, rw, wd);
          x.fillRect(rx, ry + wd, wd, rh - 2 * wd); x.fillRect(rx + rw - wd, ry + wd, wd, rh - 2 * wd);
        }
      } else if (rad > 0) { x.beginPath(); roundRect(x, rx, ry, rw, rh, rad); x.fill(); }
      else x.fillRect(rx, ry, rw, rh);
      this._rec({ k: "rect", c: c[2], r: [rx, ry, rw, rh], w: wd });
      return;
    }
    if (op === "circle") {
      var cx = c[3], cy = c[4], r = c[5], w = c[6];
      x.beginPath();
      if (w > 0 && w < r) { x.arc(cx, cy, r, 0, Math.PI * 2); x.arc(cx, cy, r - w, 0, Math.PI * 2, true); x.fillStyle = css(c[2], s.a); x.fill("evenodd"); }
      else { x.arc(cx, cy, r, 0, Math.PI * 2); x.fillStyle = css(c[2], s.a); x.fill(); }
      this._rec({ k: "circle", c: c[2], p: [cx, cy], rad: r, w: w, r: [Math.round(cx - r), Math.round(cy - r), Math.round(2 * r), Math.round(2 * r)] });
      return;
    }
    if (op === "ellipse") {
      x.beginPath();
      x.ellipse(c[3] + c[5] / 2, c[4] + c[6] / 2, Math.abs(c[5] / 2), Math.abs(c[6] / 2), 0, 0, Math.PI * 2);
      if (c[7] > 0) {
        x.ellipse(c[3] + c[5] / 2, c[4] + c[6] / 2, Math.max(0, Math.abs(c[5] / 2) - c[7]), Math.max(0, Math.abs(c[6] / 2) - c[7]), 0, 0, Math.PI * 2, true);
        x.fillStyle = css(c[2], s.a); x.fill("evenodd");
      } else { x.fillStyle = css(c[2], s.a); x.fill(); }
      this._rec({ k: "ellipse", c: c[2], r: [c[3], c[4], c[5], c[6]], w: c[7] });
      return;
    }
    if (op === "arc") {
      x.beginPath();
      var ew = Math.max(0, c[5] / 2 - c[9] / 2), eh = Math.max(0, c[6] / 2 - c[9] / 2);
      x.ellipse(c[3] + c[5] / 2, c[4] + c[6] / 2, ew, eh, 0, -c[8], -c[7], false);
      x.strokeStyle = css(c[2], s.a); x.lineWidth = c[9]; x.stroke();
      this._rec({ k: "arc", c: c[2], r: [c[3], c[4], c[5], c[6]] });
      return;
    }
    if (op === "line" || op === "lines" || op === "poly") {
      var pts = op === "line" ? [c[3], c[4], c[5], c[6]] : op === "lines" ? c[4] : c[3];
      var lw = op === "line" ? c[7] : op === "lines" ? c[5] : c[4];
      var closed = op === "poly" || (op === "lines" && c[3]);
      x.beginPath();
      var off = (op !== "poly" || lw > 0) && lw % 2 === 1 ? 0.5 : 0;   // ευθείες 1px χωρίς θόλωμα
      x.moveTo(pts[0] + off, pts[1] + off);
      for (k = 2; k < pts.length; k += 2) x.lineTo(pts[k] + off, pts[k + 1] + off);
      if (closed) x.closePath();
      if (op === "poly" && lw === 0) { x.fillStyle = css(c[2], s.a); x.fill(); }
      else { x.strokeStyle = css(c[2], s.a); x.lineWidth = lw; x.lineCap = "butt"; x.lineJoin = "miter"; x.stroke(); }
      var xs = [], ys = [];
      for (k = 0; k < pts.length; k += 2) { xs.push(pts[k]); ys.push(pts[k + 1]); }
      this._rec({ k: op, c: c[2], pts: pts, w: lw, r: [Math.min.apply(0, xs), Math.min.apply(0, ys), Math.max.apply(0, xs) - Math.min.apply(0, xs), Math.max.apply(0, ys) - Math.min.apply(0, ys)] });
      return;
    }
    if (op === "blit") {
      var src = this.surf[c[2]];
      if (!src || !src.w || !src.h || c[7] <= 0 || c[8] <= 0) return;
      x.save();
      x.globalAlpha = c[9] / 255;
      var img = src.c;
      if (c[10]) img = keyed(src, c[10]);
      x.drawImage(img, c[5], c[6], c[7], c[8], c[3], c[4], c[7], c[8]);
      x.restore();
      if (src.text != null) s.texts = (s.texts || []);
      var meta = c[11] || null;
      this._rec({ k: "blit", r: [c[3], c[4], Math.min(c[7], src.w), Math.min(c[8], src.h)], text: src.text, src: c[2],
        img: meta ? meta[0] : null, fx: meta ? !!meta[1] : false, ang: meta ? meta[2] : 0 });
      return;
    }
    if (op === "text") {
      // [text, id, css, χρώμα, φόντο, κείμενο, w, h, υπογράμμιση]
      if (s.w > 0 && s.h > 0) {
        if (c[4]) { x.fillStyle = css(c[4], false); x.fillRect(0, 0, s.w, s.h); } else x.clearRect(0, 0, s.w, s.h);
        x.font = c[2]; x.textBaseline = "middle"; x.fillStyle = css(c[3], true);
        x.fillText(c[5], 0, s.h / 2 + 1);
        if (c[8]) x.fillRect(0, Math.round(s.h * 0.85), c[6], Math.max(1, Math.round(s.h / 18)));
      }
      s.text = c[5];
      return;
    }
    if (op === "scale" || op === "flipimg" || op === "rot") {
      var from = this.surf[c[2]];
      if (!from || !from.w || !from.h || !s.w || !s.h) return;
      x.save();
      x.clearRect(0, 0, s.w, s.h);
      if (op === "scale") x.drawImage(from.c, 0, 0, s.w, s.h);
      else if (op === "flipimg") { x.translate(c[3] ? s.w : 0, c[4] ? s.h : 0); x.scale(c[3] ? -1 : 1, c[4] ? -1 : 1); x.drawImage(from.c, 0, 0); }
      else { x.translate(s.w / 2, s.h / 2); x.rotate(-c[3] * Math.PI / 180); x.drawImage(from.c, -from.w / 2, -from.h / 2); }
      x.restore();
      s.text = from.text;
      return;
    }
  };

  function roundRect(x, rx, ry, rw, rh, r) {
    r = Math.min(r, rw / 2, rh / 2);
    x.moveTo(rx + r, ry);
    x.arcTo(rx + rw, ry, rx + rw, ry + rh, r);
    x.arcTo(rx + rw, ry + rh, rx, ry + rh, r);
    x.arcTo(rx, ry + rh, rx, ry, r);
    x.arcTo(rx, ry, rx + rw, ry, r);
    x.closePath();
  }
  // colorkey: τα pixel αυτού του χρώματος γίνονται διάφανα (αντίγραφο της επιφάνειας)
  function keyed(src, key) {
    var c = document.createElement("canvas");
    c.width = src.w; c.height = src.h;
    var x = c.getContext("2d");
    x.drawImage(src.c, 0, 0);
    var d = x.getImageData(0, 0, src.w, src.h), p = d.data;
    for (var i = 0; i < p.length; i += 4) if (p[i] === key[0] && p[i + 1] === key[1] && p[i + 2] === key[2]) p[i + 3] = 0;
    x.putImageData(d, 0, 0);
    return c;
  }

  // ======================= εκτέλεση =======================
  // sim: { frames, keys: [[καρέ, "down"|"up"|"tap", "RIGHT"]...], mouse: [[καρέ, "click", x, y]...], quitAt, snaps }
  function script(sim) {
    var ev = [];
    (sim.keys || []).forEach(function (a) {
      var f = a[0], t = a[1], k = K(a[2]), u = /^[a-z0-9]$/i.test(a[2]) ? String(a[2]).toLowerCase() : a[2] === "SPACE" ? " " : "";
      if (t === "tap") { ev.push({ f: f, t: "down", k: k, u: u }); ev.push({ f: f + 1, t: "up", k: k, u: u }); }
      else ev.push({ f: f, t: t, k: k, u: u });
    });
    (sim.mouse || []).forEach(function (a) { ev.push({ f: a[0], t: a[1], x: a[2], y: a[3], b: a[4] }); });
    if (sim.quitAt) ev.push({ f: sim.quitAt, t: "quit" });
    ev.sort(function (a, b) { return a.f - b.f; });
    return ev;
  }

  function run(py, host, code, opt) {
    opt = opt || {};
    var sim = opt.sim ? Object.assign({}, opt.sim, { events: script(opt.sim) }) : null;
    if (sim && sim.quitAt) sim.frames = Math.max(sim.frames || 0, sim.quitAt + 8);
    host.reset(sim);
    var mod = py.pyimport("_pgsim");
    var fn = mod.run;
    var inp = opt.input || null;
    var p = fn.callKwargs(host, code, { setup: opt.setup || "", sim: !!sim, post: opt.post || "", inp: inp, limit: opt.limit || 1000000 });
    return Promise.resolve(p).then(function (json) {
      fn.destroy(); mod.destroy();
      host.ended = true;
      host.stopAudio();
      var r = JSON.parse(String(json));
      if (host.rec) {
        var d = host.surf[host.disp];
        host.rec.last = d && d.w && d.h ? d.x.getImageData(0, 0, d.w, d.h) : null;
        if (host.cur.length) host.rec.frames.push(host.cur);
      }
      return r;
    }, function (e) {
      try { fn.destroy(); mod.destroy(); } catch (x) { /* */ }
      host.ended = true;
      host.stopAudio();
      throw e;
    });
  }

  // ======================= βοηθοί για τα τεστ =======================
  // g.frames: πόσα καρέ (flip) · g.ops(n): τι σχεδιάστηκε στο καρέ n (1 = πρώτο, -1 = τελευταίο)
  // g.find(n, είδος, χρώμα) → το πρώτο σχήμα με αυτό το χρώμα · g.texts(n) → τα κείμενα που έγιναν blit
  // g.px(x, y, n) → [r, g, b] (n = καρέ από τα snaps, αλλιώς το τελευταίο) · g.box(χρώμα, n) → [x, y, w, h] των pixel του χρώματος
  function near(a, b, tol) { tol = tol == null ? 12 : tol; return a && b && Math.abs(a[0] - b[0]) <= tol && Math.abs(a[1] - b[1]) <= tol && Math.abs(a[2] - b[2]) <= tol; }
  function view(host, r) {
    var rec = host.rec || { frames: [], snaps: {} };
    var F = rec.frames;
    function idx(n) { return n == null ? F.length - 1 : n < 0 ? F.length + n : n - 1; }
    function img(n) { return n == null || n === -1 ? rec.last : rec.snaps[n]; }
    var g = {
      r: r, out: r.out, err: r.err, frames: r.frames, quit: r.quit, caption: r.caption, size: r.size, fps: r.fps, ticks: r.ticks,
      stopped: r.stopped, loads: r.loads || 0,
      ops: function (n) { return F[idx(n)] || []; },
      find: function (n, kind, col, tol) {
        var ops = g.ops(n);
        for (var i = 0; i < ops.length; i++) if ((!kind || ops[i].k === kind || (kind === "shape" && ops[i].k !== "fill" && ops[i].k !== "blit")) && (!col || near(ops[i].c, col, tol))) return ops[i];
        return null;
      },
      all: function (n, kind, col, tol) {
        return g.ops(n).filter(function (o) { return (!kind || o.k === kind) && (!col || near(o.c, col, tol)); });
      },
      // εικόνες από αρχείο: { img: "santa.png", r: [x, y, w, h], fx: γυρισμένη, ang: γωνία }
      imgs: function (n, name) { return g.ops(n).filter(function (o) { return o.k === "blit" && o.img && (!name || o.img === name); }); },
      img: function (n, name) { return g.imgs(n, name)[0] || null; },
      sounds: rec.sounds || [], music: rec.music || [],
      texts: function (n) { return g.ops(n).filter(function (o) { return o.k === "blit" && o.text != null; }).map(function (o) { return o.text; }); },
      anyText: function (re) {
        for (var i = 0; i < F.length; i++) for (var j = 0; j < F[i].length; j++) if (F[i][j].text != null && re.test(F[i][j].text)) return F[i][j].text;
        return null;
      },
      bg: function (n) { var o = g.ops(n)[0]; return o && o.k === "fill" && o.r[0] === 0 && o.r[1] === 0 ? o.c : null; },
      px: function (x, y, n) {
        var d = img(n);
        if (!d || x < 0 || y < 0 || x >= d.width || y >= d.height) return null;
        var i = (y * d.width + x) * 4;
        return [d.data[i], d.data[i + 1], d.data[i + 2]];
      },
      box: function (col, n, tol) {
        var d = img(n);
        if (!d) return null;
        var x1 = 1e9, y1 = 1e9, x2 = -1, y2 = -1, p = d.data, w = d.width;
        tol = tol == null ? 12 : tol;
        for (var i = 0; i < p.length; i += 4) {
          if (Math.abs(p[i] - col[0]) <= tol && Math.abs(p[i + 1] - col[1]) <= tol && Math.abs(p[i + 2] - col[2]) <= tol) {
            var q = i / 4, x = q % w, y = (q - x) / w;
            if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y;
          }
        }
        return x2 < 0 ? null : [x1, y1, x2 - x1 + 1, y2 - y1 + 1];
      },
      near: near
    };
    return g;
  }

  window.PGSIM = { install: install, Host: Host, run: run, view: view, K: K, near: near, assets: assets, addImage: addImage,
    removeImage: removeImage, mute: mute };
})();
