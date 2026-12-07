# pgsim.py — «pygame» για τον browser: προσομοίωση πάνω σε <canvas>, για το Εργαστήριο Python της Γλυφάδας.
#
# Έχει το ίδιο API με το αληθινό pygame 2 (το κομμάτι που χρειάζονται τα μαθήματα), ώστε ο κώδικας του μαθητή
# να τρέχει αυτούσιος και στον υπολογιστή του με pip install pygame.
#
# Πώς δουλεύει:
#  - Η σχεδίαση γίνεται από τον «host» σε JS (pgsim.js): κάθε κλήση (fill, draw.rect, blit…) γίνεται εντολή σε μια
#    λίστα, που στέλνεται σε JSON μία φορά ανά καρέ (στο display.flip / update).
#  - Ο browser δεν επιτρέπει ατέρμονο while: πριν τρέξει, ο κώδικας του μαθητή μετατρέπεται (AST) ώστε μετά από
#    κάθε clock.tick(), display.flip()/update(), time.sleep() να γίνεται await, δηλαδή να «αναπνέει» η σελίδα.
#    Όποια συνάρτηση περιέχει τέτοια κλήση γίνεται async, και όποια την καλεί επίσης.
#  - Το pgsim.js φορτώνει αυτό το αρχείο ως module «_pgsim» και καλεί την run().

import sys, types, ast, json, math, inspect, asyncio, os, traceback, time as _ptime

VERSION = "2.6.1"
_H = None        # ο host σε JS (ορίζεται στη run)


class error(RuntimeError):
    pass


class _Stop(BaseException):
    """⏹ από τον χρήστη, ή τέλος των καρέ του ελέγχου."""


class _Limit(BaseException):
    """Πάρα πολλά βήματα χωρίς καρέ: ατέρμων βρόχος χωρίς tick/flip."""


# ======================= κατάσταση =======================
class _St:
    gen = 0


_S = _St()


def _reset(sim):
    _S.gen += 1
    _S.init = False
    _S.font = False
    _S.mixer = False
    _S.disp = None
    _S.quit = False
    _S.caption = "pygame window"
    _S.cmds = []
    _S.nid = 1
    _S.q = []
    _S.keys = set()
    _S.mods = 0
    _S.mouse = (0, 0)
    _S.rel = (0, 0)
    _S.btn = (False, False, False)
    _S.dirty = True
    _S.frames = 0
    _S.ticked = False
    _S.noyield = False
    _S.sleep = 0.0
    _S.sim = sim
    _S.ms = 0.0
    _S.t0 = _ptime.perf_counter()
    _S.timers = {}
    _S.repeat = (0, 0)
    _S.lines = 0
    _S.fps = 0
    _S.ticks = 0
    _S.since = 0
    _S.visible = True
    _S.grab = False
    _S.size = None
    _S.blocked = set()
    _S.mus = None
    _S.loads = 0
    _custom[0] = USEREVENT


def _now():
    if _S.sim:
        return _S.ms
    return (_ptime.perf_counter() - _S.t0) * 1000.0


def _flush():
    if _S.cmds and _H is not None:
        c, _S.cmds = _S.cmds, []
        _H.run(json.dumps(c, ensure_ascii=False, separators=(",", ":")))


def _cmd(c):
    _S.cmds.append(c)
    if len(_S.cmds) > 20000:      # πολλή σχεδίαση χωρίς flip: άδειασε τη λίστα
        _flush()


def _need_video():
    if not _S.init and _S.disp is None:
        raise error("video system not initialized")


def _sync(force=False):
    if not (_S.dirty or force) or _H is None:
        return
    _S.dirty = False
    d = json.loads(_H.sync())
    for t, a in d["e"]:
        for k in ("pos", "rel", "buttons"):
            if k in a and isinstance(a[k], list):
                a[k] = tuple(a[k])
        if t not in _S.blocked:
            _S.q.append(Event(t, a))
    _S.keys = set(d["k"])
    _S.mods = d["mod"]
    _S.rel = (d["m"][0] - _S.mouse[0], d["m"][1] - _S.mouse[1])
    _S.mouse = (d["m"][0], d["m"][1])
    _S.btn = tuple(bool(b) for b in d["b"])


def _timers():
    if not _S.timers:
        return
    now = _now()
    for key, t in list(_S.timers.items()):
        while now >= t["next"]:
            _S.q.append(Event(t["ev"].type, dict(t["ev"].__dict__)) if t["ev"].__dict__ else Event(t["ev"].type))
            t["next"] += t["ms"]
            if t["loops"]:
                t["loops"] -= 1
                if t["loops"] == 0:
                    del _S.timers[key]
                    break


# ======================= σταθερές =======================
NOEVENT = 0
QUIT = 256
ACTIVEEVENT = 32768
KEYDOWN = 768
KEYUP = 769
TEXTEDITING = 770
TEXTINPUT = 771
MOUSEMOTION = 1024
MOUSEBUTTONDOWN = 1025
MOUSEBUTTONUP = 1026
MOUSEWHEEL = 1027
JOYAXISMOTION = 1536
JOYBUTTONDOWN = 1539
JOYBUTTONUP = 1540
VIDEORESIZE = 32769
VIDEOEXPOSE = 32770
WINDOWCLOSE = 32787
USEREVENT = 32866
NUMEVENTS = 65535

_EVNAMES = {NOEVENT: "NoEvent", QUIT: "Quit", ACTIVEEVENT: "ActiveEvent", KEYDOWN: "KeyDown", KEYUP: "KeyUp",
            TEXTEDITING: "TextEditing", TEXTINPUT: "TextInput", MOUSEMOTION: "MouseMotion",
            MOUSEBUTTONDOWN: "MouseButtonDown", MOUSEBUTTONUP: "MouseButtonUp", MOUSEWHEEL: "MouseWheel",
            VIDEORESIZE: "VideoResize", VIDEOEXPOSE: "VideoExpose", WINDOWCLOSE: "WindowClose", USEREVENT: "UserEvent"}

SRCALPHA = 65536
SWSURFACE = 0
HWSURFACE = 1
DOUBLEBUF = 1073741824
FULLSCREEN = -2147483648
RESIZABLE = 16
NOFRAME = 32
SCALED = 512
SHOWN = 4
HIDDEN = 8
OPENGL = 2
BLEND_ADD = 1
BLEND_SUB = 2
BLEND_MULT = 3
BLEND_MIN = 4
BLEND_MAX = 5
BLEND_RGBA_MULT = 8

BUTTON_LEFT = 1
BUTTON_MIDDLE = 2
BUTTON_RIGHT = 3
BUTTON_WHEELUP = 4
BUTTON_WHEELDOWN = 5

KMOD_NONE = 0
KMOD_LSHIFT = 1
KMOD_RSHIFT = 2
KMOD_SHIFT = 3
KMOD_LCTRL = 64
KMOD_RCTRL = 128
KMOD_CTRL = 192
KMOD_LALT = 256
KMOD_RALT = 512
KMOD_ALT = 768
KMOD_CAPS = 8192

_KEYS = {
    "K_BACKSPACE": 8, "K_TAB": 9, "K_RETURN": 13, "K_ESCAPE": 27, "K_SPACE": 32, "K_EXCLAIM": 33, "K_QUOTEDBL": 34,
    "K_HASH": 35, "K_DOLLAR": 36, "K_AMPERSAND": 38, "K_QUOTE": 39, "K_LEFTPAREN": 40, "K_RIGHTPAREN": 41,
    "K_ASTERISK": 42, "K_PLUS": 43, "K_COMMA": 44, "K_MINUS": 45, "K_PERIOD": 46, "K_SLASH": 47,
    "K_COLON": 58, "K_SEMICOLON": 59, "K_LESS": 60, "K_EQUALS": 61, "K_GREATER": 62, "K_QUESTION": 63, "K_AT": 64,
    "K_LEFTBRACKET": 91, "K_BACKSLASH": 92, "K_RIGHTBRACKET": 93, "K_CARET": 94, "K_UNDERSCORE": 95,
    "K_BACKQUOTE": 96, "K_DELETE": 127, "K_CAPSLOCK": 1073741881,
    "K_RIGHT": 1073741903, "K_LEFT": 1073741904, "K_DOWN": 1073741905, "K_UP": 1073741906,
    "K_INSERT": 1073741897, "K_HOME": 1073741898, "K_PAGEUP": 1073741899, "K_END": 1073741901, "K_PAGEDOWN": 1073741902,
    "K_KP_DIVIDE": 1073741908, "K_KP_MULTIPLY": 1073741909, "K_KP_MINUS": 1073741910, "K_KP_PLUS": 1073741911,
    "K_KP_ENTER": 1073741912, "K_KP_PERIOD": 1073741923,
    "K_LCTRL": 1073742048, "K_LSHIFT": 1073742049, "K_LALT": 1073742050, "K_LGUI": 1073742051,
    "K_RCTRL": 1073742052, "K_RSHIFT": 1073742053, "K_RALT": 1073742054, "K_RGUI": 1073742055,
}
for _i in range(10):
    _KEYS["K_%d" % _i] = 48 + _i
    _KEYS["K_KP%d" % _i] = 1073741922 if _i == 0 else 1073741912 + _i
    _KEYS["K_KP_%d" % _i] = _KEYS["K_KP%d" % _i]
for _i in range(26):
    _KEYS["K_" + chr(97 + _i)] = 97 + _i
for _i in range(1, 13):
    _KEYS["K_F%d" % _i] = 1073741881 + _i
_KEYS["K_UNKNOWN"] = 0
_KEYNAMES = {v: k[2:].lower() for k, v in _KEYS.items()}
_KEYNAMES.update({32: "space", 13: "return", 27: "escape", 8: "backspace", 9: "tab", 127: "delete",
                  1073742049: "left shift", 1073742053: "right shift", 1073742048: "left ctrl", 1073742052: "right ctrl",
                  1073742050: "left alt", 1073742054: "right alt", 1073741912: "enter", 0: ""})
for _i in range(10):
    _KEYNAMES[48 + _i] = str(_i)
    _KEYNAMES[_KEYS["K_KP%d" % _i]] = "[%d]" % _i


# ======================= χρώματα =======================
THECOLORS = {
    "black": (0, 0, 0), "white": (255, 255, 255), "red": (255, 0, 0), "green": (0, 255, 0), "blue": (0, 0, 255),
    "yellow": (255, 255, 0), "cyan": (0, 255, 255), "magenta": (255, 0, 255), "orange": (255, 165, 0),
    "purple": (160, 32, 240), "pink": (255, 192, 203), "brown": (165, 42, 42), "gray": (190, 190, 190),
    "grey": (190, 190, 190), "darkgray": (169, 169, 169), "darkgrey": (169, 169, 169), "lightgray": (211, 211, 211),
    "lightgrey": (211, 211, 211), "dimgray": (105, 105, 105), "darkgreen": (0, 100, 0), "darkblue": (0, 0, 139),
    "darkred": (139, 0, 0), "lightblue": (173, 216, 230), "lightgreen": (144, 238, 144), "skyblue": (135, 206, 235),
    "navy": (0, 0, 128), "navyblue": (0, 0, 128), "gold": (255, 215, 0), "maroon": (176, 48, 96),
    "violet": (238, 130, 238), "turquoise": (64, 224, 208), "orchid": (218, 112, 214), "salmon": (250, 128, 114),
    "coral": (255, 127, 80), "tomato": (255, 99, 71), "crimson": (220, 20, 60), "chocolate": (210, 105, 30),
    "tan": (210, 180, 140), "beige": (245, 245, 220), "ivory": (255, 255, 240), "khaki": (240, 230, 140),
    "lavender": (230, 230, 250), "indigo": (75, 0, 130), "forestgreen": (34, 139, 34), "limegreen": (50, 205, 50),
    "lime": (0, 255, 0), "seagreen": (46, 139, 87), "royalblue": (65, 105, 225), "steelblue": (70, 130, 180),
    "dodgerblue": (30, 144, 255), "deepskyblue": (0, 191, 255), "midnightblue": (25, 25, 112),
    "darkorange": (255, 140, 0), "hotpink": (255, 105, 180), "deeppink": (255, 20, 147), "firebrick": (178, 34, 34),
    "snow": (255, 250, 250), "wheat": (245, 222, 179), "plum": (221, 160, 221), "olive": (128, 128, 0),
    "teal": (0, 128, 128), "aqua": (0, 255, 255), "fuchsia": (255, 0, 255), "silver": (192, 192, 192),
    "goldenrod": (218, 165, 32), "yellowgreen": (154, 205, 50), "springgreen": (0, 255, 127),
    "lightyellow": (255, 255, 224), "lightpink": (255, 182, 193), "darkviolet": (148, 0, 211),
    "slategray": (112, 128, 144), "sienna": (160, 82, 45), "peru": (205, 133, 63), "mintcream": (245, 255, 250),
}


def _rgba(c):
    if isinstance(c, Color):
        return [c.r, c.g, c.b, c.a]
    if isinstance(c, str):
        s = c.strip().lower().replace(" ", "")
        if s in THECOLORS:
            return list(THECOLORS[s]) + [255]
        h = s[1:] if s.startswith("#") else s[2:] if s.startswith("0x") else None
        if h is not None and len(h) in (6, 8):
            try:
                v = [int(h[i:i + 2], 16) for i in range(0, len(h), 2)]
                return v + [255] if len(v) == 3 else v
            except ValueError:
                pass
        raise ValueError("invalid color name")
    if isinstance(c, int) and not isinstance(c, bool):
        return [(c >> 24) & 255, (c >> 16) & 255, (c >> 8) & 255, c & 255]
    try:
        v = list(c)
    except TypeError:
        raise TypeError("invalid color argument")
    if len(v) not in (3, 4):
        raise ValueError("invalid color argument")
    out = []
    for x in v:
        if isinstance(x, bool) or not isinstance(x, (int, float)):
            raise TypeError("invalid color argument")
        x = int(x)
        if not 0 <= x <= 255:
            raise ValueError("invalid color argument")
        out.append(x)
    if len(out) == 3:
        out.append(255)
    return out


class Color:
    def __init__(self, *a):
        if len(a) == 1:
            v = _rgba(a[0])
        elif len(a) in (3, 4):
            v = _rgba(a)
        else:
            raise ValueError("invalid color argument")
        self.r, self.g, self.b, self.a = v

    def __iter__(self):
        return iter((self.r, self.g, self.b, self.a))

    def __len__(self):
        return 4

    def __getitem__(self, i):
        return (self.r, self.g, self.b, self.a)[i]

    def __setitem__(self, i, v):
        t = [self.r, self.g, self.b, self.a]
        t[i] = int(v)
        self.r, self.g, self.b, self.a = t

    def __eq__(self, o):
        try:
            return tuple(self) == tuple(_rgba(o))
        except (TypeError, ValueError):
            return NotImplemented

    __hash__ = None

    def __repr__(self):
        return "Color(%d, %d, %d, %d)" % (self.r, self.g, self.b, self.a)

    @property
    def rgb(self):
        return (self.r, self.g, self.b)

    def lerp(self, other, t):
        o = _rgba(other)
        return Color(*[round(a + (b - a) * t) for a, b in zip(self, o)])

    def grayscale(self):
        y = round(0.299 * self.r + 0.587 * self.g + 0.114 * self.b)
        return Color(y, y, y, self.a)


# ======================= Rect =======================
def _i(v):
    if isinstance(v, bool) or not isinstance(v, (int, float)):
        raise TypeError("Argument must be rect style object")
    return int(v)


def _pair(a, name="argument"):
    if len(a) == 1:
        a = a[0]
    try:
        x, y = a
    except (TypeError, ValueError):
        raise TypeError("%s must contain two numbers" % name)
    return x, y


class Rect:
    __slots__ = ("_x", "_y", "_w", "_h")

    def __init__(self, *a):
        self._x, self._y, self._w, self._h = Rect._parse(a)

    @staticmethod
    def _parse(a):
        if len(a) == 1:
            o = a[0]
            if isinstance(o, Rect):
                return o._x, o._y, o._w, o._h
            if hasattr(o, "rect") and not isinstance(o, (tuple, list)):
                r = o.rect() if callable(o.rect) else o.rect
                return Rect._parse((r,))
            try:
                o = tuple(o)
            except TypeError:
                raise TypeError("Argument must be rect style object")
            if len(o) == 4:
                return tuple(_i(v) for v in o)
            if len(o) == 2:
                return Rect._parse(o)
            raise TypeError("Argument must be rect style object")
        if len(a) == 2:
            try:
                (x, y), (w, h) = a
            except (TypeError, ValueError):
                raise TypeError("Argument must be rect style object")
            return _i(x), _i(y), _i(w), _i(h)
        if len(a) == 4:
            return tuple(_i(v) for v in a)
        raise TypeError("Argument must be rect style object")

    # --- ιδιότητες ---
    def _gx(self): return self._x
    def _sx(self, v): self._x = _i(v)
    def _gy(self): return self._y
    def _sy(self, v): self._y = _i(v)
    def _gw(self): return self._w
    def _sw(self, v): self._w = _i(v)
    def _gh(self): return self._h
    def _sh(self, v): self._h = _i(v)
    x = left = property(_gx, _sx)
    y = top = property(_gy, _sy)
    w = width = property(_gw, _sw)
    h = height = property(_gh, _sh)
    right = property(lambda s: s._x + s._w, lambda s, v: setattr(s, "_x", _i(v) - s._w))
    bottom = property(lambda s: s._y + s._h, lambda s, v: setattr(s, "_y", _i(v) - s._h))
    centerx = property(lambda s: s._x + s._w // 2, lambda s, v: setattr(s, "_x", _i(v) - s._w // 2))
    centery = property(lambda s: s._y + s._h // 2, lambda s, v: setattr(s, "_y", _i(v) - s._h // 2))

    def _two(getx, gety, setx, sety):
        def g(s):
            return (getx(s), gety(s))

        def st(s, v):
            a, b = _pair((v,))
            setx(s, a)
            sety(s, b)
        return property(g, st)

    _L = lambda s: s._x
    _R = lambda s: s._x + s._w
    _CX = lambda s: s._x + s._w // 2
    _T = lambda s: s._y
    _B = lambda s: s._y + s._h
    _CY = lambda s: s._y + s._h // 2
    _sL = lambda s, v: setattr(s, "_x", _i(v))
    _sR = lambda s, v: setattr(s, "_x", _i(v) - s._w)
    _sCX = lambda s, v: setattr(s, "_x", _i(v) - s._w // 2)
    _sT = lambda s, v: setattr(s, "_y", _i(v))
    _sB = lambda s, v: setattr(s, "_y", _i(v) - s._h)
    _sCY = lambda s, v: setattr(s, "_y", _i(v) - s._h // 2)
    topleft = _two(_L, _T, _sL, _sT)
    topright = _two(_R, _T, _sR, _sT)
    bottomleft = _two(_L, _B, _sL, _sB)
    bottomright = _two(_R, _B, _sR, _sB)
    midtop = _two(_CX, _T, _sCX, _sT)
    midbottom = _two(_CX, _B, _sCX, _sB)
    midleft = _two(_L, _CY, _sL, _sCY)
    midright = _two(_R, _CY, _sR, _sCY)
    center = _two(_CX, _CY, _sCX, _sCY)
    size = _two(lambda s: s._w, lambda s: s._h, lambda s, v: setattr(s, "_w", _i(v)), lambda s, v: setattr(s, "_h", _i(v)))
    del _two, _L, _R, _CX, _T, _B, _CY, _sL, _sR, _sCX, _sT, _sB, _sCY

    # --- μέθοδοι ---
    def copy(self):
        return Rect(self._x, self._y, self._w, self._h)

    __copy__ = copy

    def move(self, *a):
        x, y = _pair(a)
        return Rect(self._x + _i(x), self._y + _i(y), self._w, self._h)

    def move_ip(self, *a):
        x, y = _pair(a)
        self._x += _i(x)
        self._y += _i(y)

    def inflate(self, *a):
        x, y = _pair(a)
        x, y = _i(x), _i(y)
        return Rect(self._x - int(x / 2), self._y - int(y / 2), self._w + x, self._h + y)

    def inflate_ip(self, *a):
        r = self.inflate(*a)
        self._x, self._y, self._w, self._h = r._x, r._y, r._w, r._h

    def update(self, *a):
        self._x, self._y, self._w, self._h = Rect._parse(a)

    def clamp(self, *a):
        r = Rect(*a)
        if self._w >= r._w:
            x = r._x + r._w // 2 - self._w // 2
        elif self._x < r._x:
            x = r._x
        elif self._x + self._w > r.right:
            x = r.right - self._w
        else:
            x = self._x
        if self._h >= r._h:
            y = r._y + r._h // 2 - self._h // 2
        elif self._y < r._y:
            y = r._y
        elif self._y + self._h > r.bottom:
            y = r.bottom - self._h
        else:
            y = self._y
        return Rect(x, y, self._w, self._h)

    def clamp_ip(self, *a):
        r = self.clamp(*a)
        self._x, self._y = r._x, r._y

    def clip(self, *a):
        r = Rect(*a)
        x1, y1 = max(self._x, r._x), max(self._y, r._y)
        x2, y2 = min(self.right, r.right), min(self.bottom, r.bottom)
        if x2 <= x1 or y2 <= y1:
            return Rect(self._x, self._y, 0, 0)
        return Rect(x1, y1, x2 - x1, y2 - y1)

    def union(self, *a):
        r = Rect(*a)
        x1, y1 = min(self._x, r._x), min(self._y, r._y)
        x2, y2 = max(self.right, r.right), max(self.bottom, r.bottom)
        return Rect(x1, y1, x2 - x1, y2 - y1)

    def union_ip(self, *a):
        r = self.union(*a)
        self._x, self._y, self._w, self._h = r._x, r._y, r._w, r._h

    def unionall(self, rects):
        r = self.copy()
        for o in rects:
            r = r.union(o)
        return r

    def fit(self, *a):
        r = Rect(*a)
        k = min(r._w / self._w, r._h / self._h) if self._w and self._h else 0
        w, h = int(self._w * k), int(self._h * k)
        return Rect(r._x + (r._w - w) // 2, r._y + (r._h - h) // 2, w, h)

    def normalize(self):
        if self._w < 0:
            self._x += self._w
            self._w = -self._w
        if self._h < 0:
            self._y += self._h
            self._h = -self._h

    def contains(self, *a):
        r = Rect(*a)
        return (self._x <= r._x and self._y <= r._y and self.right >= r.right and self.bottom >= r.bottom
                and self.right > r._x and self.bottom > r._y)

    def collidepoint(self, *a):
        x, y = _pair(a, "point")
        return self._x <= x < self._x + self._w and self._y <= y < self._y + self._h

    def colliderect(self, *a):
        r = Rect(*a)
        if not (self._w and self._h and r._w and r._h):
            return False
        return (min(self._x, self._x + self._w) < max(r._x, r._x + r._w)
                and min(self._y, self._y + self._h) < max(r._y, r._y + r._h)
                and max(self._x, self._x + self._w) > min(r._x, r._x + r._w)
                and max(self._y, self._y + self._h) > min(r._y, r._y + r._h))

    def collidelist(self, rects):
        for i, r in enumerate(rects):
            if self.colliderect(r):
                return i
        return -1

    def collidelistall(self, rects):
        return [i for i, r in enumerate(rects) if self.colliderect(r)]

    def collidedict(self, d, values=False):
        for k, v in d.items():
            if self.colliderect(v if values else k):
                return (k, v)
        return None

    def scale_by(self, x, y=None):
        y = x if y is None else y
        w, h = int(self._w * x), int(self._h * y)
        return Rect(self.centerx - w // 2, self.centery - h // 2, w, h)

    # --- σαν πλειάδα ---
    def __iter__(self):
        return iter((self._x, self._y, self._w, self._h))

    def __len__(self):
        return 4

    def __getitem__(self, i):
        return (self._x, self._y, self._w, self._h)[i]

    def __setitem__(self, i, v):
        t = [self._x, self._y, self._w, self._h]
        t[i] = _i(v)
        self._x, self._y, self._w, self._h = t

    def __eq__(self, o):
        try:
            return tuple(self) == Rect._parse((o,))
        except TypeError:
            return NotImplemented

    __hash__ = None

    def __bool__(self):
        return self._w != 0 and self._h != 0

    def __repr__(self):
        return "<rect(%d, %d, %d, %d)>" % (self._x, self._y, self._w, self._h)

    def __reduce__(self):
        return (Rect, tuple(self))


def _rect(r, name="rect"):
    if isinstance(r, Rect):
        return r
    try:
        return Rect(r)
    except TypeError:
        raise TypeError("%s argument is invalid" % name)


# ======================= Surface =======================
class Surface:
    def __init__(self, size, flags=0, depth=0, masks=None, _disp=False):
        try:
            w, h = size
            w, h = int(w), int(h)
        except (TypeError, ValueError):
            raise TypeError("size must be two numbers")
        if w < 0 or h < 0:
            raise error("Invalid resolution for Surface")
        self._w, self._h = w, h
        self._id = _S.nid
        _S.nid += 1
        self._gen = _S.gen
        self._srcalpha = bool(flags & SRCALPHA)
        self._alpha = None
        self._ckey = None
        self._disp = _disp
        self._name = None        # από ποιο αρχείο εικόνας βγήκε (για τον έλεγχο)
        self._fx = False         # γυρισμένη οριζόντια (transform.flip)
        self._ang = 0            # γωνία περιστροφής (transform.rotate)
        _cmd(["new", self._id, w, h, 1 if self._srcalpha else 0])

    def _like(self, src):
        self._name, self._fx, self._ang = src._name, src._fx, src._ang
        return self

    def __del__(self):
        try:
            if self._gen == _S.gen and not self._disp:
                _S.cmds.append(["del", self._id])
        except Exception:
            pass

    def _use(self):
        if self._disp and (_S.quit or _S.disp is not self):
            raise error("display Surface quit")
        return self._id

    # --- μέγεθος ---
    def get_size(self):
        return (self._w, self._h)

    def get_width(self):
        return self._w

    def get_height(self):
        return self._h

    def get_rect(self, **kw):
        r = Rect(0, 0, self._w, self._h)
        for k, v in kw.items():
            setattr(r, k, v)
        return r

    def get_frect(self, **kw):
        return self.get_rect(**kw)

    def get_bounding_rect(self, min_alpha=1):
        return self.get_rect()

    def get_flags(self):
        return SRCALPHA if self._srcalpha else 0

    def get_bitsize(self):
        return 32

    def get_locked(self):
        return False

    def lock(self):
        pass

    def unlock(self):
        pass

    # --- σχεδίαση ---
    def fill(self, color, rect=None, special_flags=0):
        sid = self._use()
        c = _rgba(color)
        r = Rect(0, 0, self._w, self._h) if rect is None else _rect(rect).clip(Rect(0, 0, self._w, self._h))
        _cmd(["fill", sid, c, r._x, r._y, r._w, r._h])
        return r

    def blit(self, source, dest=(0, 0), area=None, special_flags=0):
        sid = self._use()
        if not isinstance(source, Surface):
            raise TypeError("argument 1 must be pygame.surface.Surface, not %s" % type(source).__name__)
        if isinstance(dest, Rect):
            x, y = dest._x, dest._y
        else:
            try:
                d = tuple(dest)
                x, y = (d[0], d[1]) if len(d) in (2, 4) else (None, None)
            except TypeError:
                x = y = None
            if x is None:
                raise TypeError("invalid destination position for blit")
            x, y = _i(x), _i(y)
        if area is not None:
            a = _rect(area, "area")
            ax, ay, aw, ah = a._x, a._y, a._w, a._h
        else:
            ax, ay, aw, ah = 0, 0, source._w, source._h
        _cmd(["blit", sid, source._id, x, y, ax, ay, aw, ah, 255 if source._alpha is None else source._alpha,
              source._ckey, [source._name, 1 if source._fx else 0, source._ang] if source._name else None])
        return Rect(x, y, aw, ah).clip(Rect(0, 0, self._w, self._h))

    def blits(self, blit_sequence, doreturn=1):
        out = [self.blit(*b) for b in blit_sequence]
        return out if doreturn else None

    def copy(self):
        s = Surface((self._w, self._h), SRCALPHA if self._srcalpha else 0)
        _cmd(["blit", s._id, self._id, 0, 0, 0, 0, self._w, self._h, 255, None])
        s._alpha, s._ckey = self._alpha, self._ckey
        return s._like(self)

    def convert(self, *a):
        # όπως στο αληθινό: χωρίς διαφάνεια ανά pixel, τα διάφανα σημεία γίνονται μαύρα
        if _S.disp is None:
            raise error("No video mode has been set")
        s = Surface((self._w, self._h))
        _cmd(["blit", s._id, self._id, 0, 0, 0, 0, self._w, self._h, 255, None])
        s._alpha, s._ckey = self._alpha, self._ckey
        return s._like(self)

    def convert_alpha(self, *a):
        if _S.disp is None:
            raise error("No video mode has been set")
        s = Surface((self._w, self._h), SRCALPHA)
        _cmd(["blit", s._id, self._id, 0, 0, 0, 0, self._w, self._h, 255, None])
        s._alpha = self._alpha
        return s._like(self)

    def set_alpha(self, value, flags=0):
        self._alpha = None if value is None else max(0, min(255, int(value)))

    def get_alpha(self):
        return self._alpha if self._alpha is not None else (255 if self._srcalpha else None)

    def set_colorkey(self, color=None, flags=0):
        self._ckey = None if color is None else _rgba(color)[:3]

    def get_colorkey(self):
        return None if self._ckey is None else tuple(self._ckey) + (255,)

    def get_at(self, pos):
        x, y = _pair((pos,), "position")
        x, y = int(x), int(y)
        if not (0 <= x < self._w and 0 <= y < self._h):
            raise IndexError("pixel index out of range")
        sid = self._use()
        _flush()
        v = [int(p) for p in str(_H.getpx(sid, x, y)).split(",")]
        return Color(*v)

    def set_at(self, pos, color):
        x, y = _pair((pos,), "position")
        if 0 <= int(x) < self._w and 0 <= int(y) < self._h:
            _cmd(["fill", self._use(), _rgba(color), int(x), int(y), 1, 1])

    def subsurface(self, *rect):
        r = _rect(rect[0] if len(rect) == 1 else rect)
        s = Surface((r._w, r._h), SRCALPHA if self._srcalpha else 0)
        _cmd(["blit", s._id, self._id, 0, 0, r._x, r._y, r._w, r._h, 255, None])
        return s._like(self)

    def scroll(self, dx=0, dy=0):
        c = self.copy()
        self.blit(c, (dx, dy))

    def __repr__(self):
        return "<Surface(%dx%dx32%s)>" % (self._w, self._h, " SW" if not self._srcalpha else "")


# ======================= display =======================
class _Info:
    def __init__(self):
        self.current_w, self.current_h = (_S.disp._w, _S.disp._h) if _S.disp is not None else (1280, 720)
        self.bitsize = 32
        self.bytesize = 4
        self.hw = 0
        self.wm = 1
        self.video_mem = 0


def _d_init():
    _S.init = True


def _d_quit():
    _quit_all()


def _d_get_init():
    return _S.init


def _set_mode(size=(0, 0), flags=0, depth=0, display=0, vsync=0):
    try:
        w, h = size
        w, h = int(w), int(h)
    except (TypeError, ValueError):
        raise TypeError("size must be two numbers")
    if w < 0 or h < 0:
        raise error("Cannot set negative sized display mode")
    if w == 0 or h == 0:
        w, h = 800, 600
    if w > 1920 or h > 1200:
        raise error("Το παράθυρο είναι πολύ μεγάλο για την προσομοίωση (ως 1920 x 1200)")
    _S.init = True
    _S.quit = False
    old = _S.disp
    if old is not None:
        old._disp = False
    s = Surface((w, h), _disp=True)
    _S.disp = s
    _S.size = [w, h]
    _cmd(["mode", s._id, w, h])
    _cmd(["cap", _S.caption])
    _S.dirty = True
    return s


def _get_surface():
    return _S.disp


def _set_caption(title, icontitle=None):
    _S.caption = str(title)
    _cmd(["cap", _S.caption])
    _flush()


def _get_caption():
    return (_S.caption, _S.caption)


def _flip():
    if not _S.init:
        raise error("video system not initialized")
    if _S.disp is None:
        raise error("Display mode not set")
    _cmd(["flip"])
    _flush()
    _S.frames += 1
    if _S.ticked:
        _S.noyield = True
    return None


def _update(rectangle=None, *a):
    return _flip()


def _noop(*a, **k):
    return None


def _get_window_size():
    if _S.disp is None:
        raise error("No open window")
    return _S.disp.get_size()


# ======================= event =======================
class Event:
    def __init__(self, type, dict=None, **kw):
        if not isinstance(type, int):
            raise TypeError("event type must be an integer")
        self.__dict__["type"] = type
        if dict:
            self.__dict__.update(dict)
        self.__dict__.update(kw)

    @property
    def dict(self):
        return {k: v for k, v in self.__dict__.items() if k != "type"}

    def __eq__(self, o):
        return isinstance(o, Event) and self.__dict__ == o.__dict__

    def __bool__(self):
        return self.type != NOEVENT

    def __repr__(self):
        return "<Event(%d-%s %r)>" % (self.type, _event_name(self.type), self.dict)


EventType = Event


def _event_name(t):
    if t in _EVNAMES:
        return _EVNAMES[t]
    if USEREVENT <= t < NUMEVENTS:
        return "UserEvent"
    return "Unknown"


def _types(t):
    if t is None:
        return None
    if isinstance(t, int):
        return {t}
    return set(t)


def _ev_get(eventtype=None, pump=True, exclude=None):
    _need_video()
    _sync()
    _timers()
    want, ex = _types(eventtype), _types(exclude)
    out, keep = [], []
    for e in _S.q:
        if (want is None or e.type in want) and not (ex and e.type in ex):
            out.append(e)
        else:
            keep.append(e)
    _S.q = keep
    return out


def _ev_poll():
    _need_video()
    _sync()
    _timers()
    return _S.q.pop(0) if _S.q else Event(NOEVENT)


def _ev_peek(eventtype=None, pump=True):
    _need_video()
    _sync()
    want = _types(eventtype)
    if want is None:
        return _S.q[0] if _S.q else Event(NOEVENT)
    return any(e.type in want for e in _S.q)


def _ev_clear(eventtype=None, pump=True):
    _sync()
    want = _types(eventtype)
    _S.q = [] if want is None else [e for e in _S.q if e.type not in want]


def _ev_pump():
    _need_video()
    _sync()
    _timers()


def _ev_post(e):
    if e.type not in _S.blocked:
        _S.q.append(e)
    return True


def _ev_wait_sync(timeout=0):
    raise error("Το event.wait() θέλει game loop· γράψε το μέσα στο while του παιχνιδιού")


_S.blocked = set()


def _ev_set_blocked(t):
    if t is None:
        return
    _S.blocked |= _types(t)


def _ev_set_allowed(t):
    if t is None:
        _S.blocked = set()
    else:
        _S.blocked -= _types(t)


def _ev_get_blocked(t):
    return bool(_types(t) & _S.blocked)


_custom = [USEREVENT]


def _custom_type():
    _custom[0] += 1
    return _custom[0]


# ======================= key / mouse =======================
class _Pressed:
    def __init__(self, keys):
        self._k = frozenset(keys)

    def __getitem__(self, k):
        if not isinstance(k, int):
            raise TypeError("key must be an integer")
        return k in self._k

    def __len__(self):
        return 512

    def __iter__(self):
        return iter(i in self._k for i in range(512))

    def __repr__(self):
        return "ScancodeWrapper(%s)" % sorted(self._k)


def _get_pressed():
    _need_video()
    _sync()
    return _Pressed(_S.keys)


def _get_mods():
    _sync()
    return _S.mods


def _key_name(k, use_compat=True):
    return _KEYNAMES.get(k, chr(k) if 32 < k < 127 else "unknown key")


def _key_code(name):
    n = name.lower()
    for k, v in _KEYNAMES.items():
        if v == n:
            return k
    raise ValueError("unknown key name")


def _set_repeat(delay=0, interval=0):
    _S.repeat = (int(delay), int(interval or delay))
    if _H is not None:
        _H.setRepeat(_S.repeat[0], _S.repeat[1])


def _get_repeat():
    return _S.repeat


def _mouse_pos():
    _sync()
    return _S.mouse


def _mouse_pressed(num_buttons=3):
    _sync()
    return _S.btn if num_buttons == 3 else _S.btn + (False, False)


def _mouse_rel():
    _sync()
    r, _S.rel = _S.rel, (0, 0)
    return r


def _mouse_visible(v=True):
    old, _S.visible = _S.visible, bool(v)
    if _H is not None:
        _H.cursor(1 if v else 0)
    return old


def _mouse_set_pos(*a):
    x, y = _pair(a)
    _S.mouse = (int(x), int(y))


# ======================= time =======================
class Clock:
    def __init__(self):
        self._last = None
        self._dt = 0
        self._raw = 0
        self._hist = []

    def tick(self, framerate=0):
        framerate = float(framerate or 0)
        _S.ticks += 1
        _S.fps = framerate
        if _S.sim:
            dt = 1000.0 / framerate if framerate > 0 else 16.0
            _S.ms += dt
            raw = dt
        else:
            now = _now()
            if self._last is None:
                self._last = now
            raw = now - self._last
            delay = 0.0
            if framerate > 0 and raw < 1000.0 / framerate:
                delay = 1000.0 / framerate - raw
            _S.sleep = max(_S.sleep, delay)
            dt = raw + delay
            self._last = now + delay
        _S.ticked = True
        self._dt, self._raw = int(dt), int(raw)
        self._hist = (self._hist + [dt])[-10:]
        return self._dt

    tick_busy_loop = tick

    def get_time(self):
        return self._dt

    def get_rawtime(self):
        return self._raw

    def get_fps(self):
        if not self._hist:
            return 0.0
        a = sum(self._hist) / len(self._hist)
        return 1000.0 / a if a > 0 else 0.0


def _get_ticks():
    return int(_now()) if _S.init else 0


def _wait(ms):
    ms = max(0, int(ms))
    if _S.sim:
        _S.ms += ms
    else:
        _S.sleep = max(_S.sleep, ms)
    return ms


def _set_timer(event, millis, loops=0):
    ev = event if isinstance(event, Event) else Event(int(event))
    if millis <= 0:
        _S.timers.pop(ev.type, None)
        return
    _S.timers[ev.type] = {"ev": ev, "ms": int(millis), "next": _now() + int(millis), "loops": int(loops)}


# ======================= draw =======================
def _pts(points, n=2):
    try:
        p = [(float(a), float(b)) for a, b in points]
    except (TypeError, ValueError):
        raise TypeError("points argument must be a sequence of number pairs")
    if len(p) < n:
        raise ValueError("points argument must contain %d or more points" % n)
    return p


def _bbox(pts, w=0):
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    x1, y1 = int(min(xs)), int(min(ys))
    return Rect(x1, y1, int(max(xs)) - x1 + 1, int(max(ys)) - y1 + 1)


def _surf(s):
    if not isinstance(s, Surface):
        raise TypeError("argument 1 must be pygame.surface.Surface, not %s" % type(s).__name__)
    return s._use()


def d_rect(surface, color, rect, width=0, border_radius=0, border_top_left_radius=-1, border_top_right_radius=-1,
           border_bottom_left_radius=-1, border_bottom_right_radius=-1):
    sid = _surf(surface)
    c = _rgba(color)
    r = _rect(rect)
    if width < 0:
        return Rect(r._x, r._y, 0, 0)
    _cmd(["rect", sid, c, r._x, r._y, r._w, r._h, int(width), int(border_radius)])
    return r.copy()


def d_circle(surface, color, center, radius, width=0, draw_top_right=None, draw_top_left=None,
             draw_bottom_left=None, draw_bottom_right=None):
    sid = _surf(surface)
    c = _rgba(color)
    cx, cy = _pair((center,), "center")
    cx, cy, radius = float(cx), float(cy), float(radius)
    if radius < 1 or width < 0:
        return Rect(int(cx), int(cy), 0, 0)
    _cmd(["circle", sid, c, cx, cy, radius, int(width)])
    return Rect(int(cx - radius), int(cy - radius), int(radius * 2), int(radius * 2))


def d_ellipse(surface, color, rect, width=0):
    sid = _surf(surface)
    c = _rgba(color)
    r = _rect(rect)
    if width < 0:
        return Rect(r._x, r._y, 0, 0)
    _cmd(["ellipse", sid, c, r._x, r._y, r._w, r._h, int(width)])
    return r.copy()


def d_arc(surface, color, rect, start_angle, stop_angle, width=1):
    sid = _surf(surface)
    c = _rgba(color)
    r = _rect(rect)
    _cmd(["arc", sid, c, r._x, r._y, r._w, r._h, float(start_angle), float(stop_angle), int(width)])
    return r.copy()


def d_line(surface, color, start_pos, end_pos, width=1):
    sid = _surf(surface)
    c = _rgba(color)
    a = _pair((start_pos,), "start_pos")
    b = _pair((end_pos,), "end_pos")
    a, b = (float(a[0]), float(a[1])), (float(b[0]), float(b[1]))
    if width < 1:
        return Rect(int(a[0]), int(a[1]), 0, 0)
    _cmd(["line", sid, c, a[0], a[1], b[0], b[1], int(width)])
    return _bbox([a, b])


def d_lines(surface, color, closed, points, width=1):
    sid = _surf(surface)
    c = _rgba(color)
    p = _pts(points)
    if width < 1:
        return Rect(int(p[0][0]), int(p[0][1]), 0, 0)
    _cmd(["lines", sid, c, 1 if closed else 0, [v for q in p for v in q], int(width)])
    return _bbox(p)


def d_aaline(surface, color, start_pos, end_pos, blend=1):
    return d_line(surface, color, start_pos, end_pos, 1)


def d_aalines(surface, color, closed, points, blend=1):
    return d_lines(surface, color, closed, points, 1)


def d_polygon(surface, color, points, width=0):
    sid = _surf(surface)
    c = _rgba(color)
    p = _pts(points, 3)
    if width < 0:
        return Rect(int(p[0][0]), int(p[0][1]), 0, 0)
    _cmd(["poly", sid, c, [v for q in p for v in q], int(width)])
    return _bbox(p)


# ======================= font =======================
_FAMILIES = {
    "arial": "Arial", "helvetica": "Helvetica", "comicsansms": "'Comic Sans MS'", "couriernew": "'Courier New'",
    "courier": "'Courier New'", "timesnewroman": "'Times New Roman'", "times": "'Times New Roman'",
    "verdana": "Verdana", "georgia": "Georgia", "impact": "Impact", "consolas": "Consolas", "segoeui": "'Segoe UI'",
    "calibri": "Calibri", "tahoma": "Tahoma", "trebuchetms": "'Trebuchet MS'", "dejavusans": "'DejaVu Sans'",
    "freesans": "Arial", "freesansbold": "Arial", "monospace": "monospace", "sans": "sans-serif",
    "serif": "serif", "cambria": "Cambria", "lucidaconsole": "'Lucida Console'", "garamond": "Garamond",
}
_measure_cache = {}


class Font:
    def __init__(self, file=None, size=20):
        if not _S.font:
            raise error("font not initialized")
        if file is not None and not isinstance(file, str):
            raise TypeError("font file must be a path or None")
        size = max(1, int(size))
        if file is None or os.path.basename(str(file)).lower() in ("freesansbold.ttf", ""):
            self._px = max(1, int(size * 0.6875))
            self._fam = "Arial, 'Liberation Sans', Helvetica, sans-serif"
            self._bold = True
        elif str(file).startswith("\x00sys:"):
            self._px = size
            self._fam = str(file)[5:]
            self._bold = False
        else:
            if not os.path.exists(file):
                raise FileNotFoundError("No file '%s' found in working directory '%s'." % (file, os.getcwd()))
            self._px = size
            self._fam = "sans-serif"
            self._bold = False
        self._italic = False
        self._under = False

    def _css(self):
        return "%s%s%dpx %s" % ("italic " if self._italic else "", "bold " if self._bold else "", self._px, self._fam)

    def get_height(self):
        return int(round(self._px * 1.16))

    def get_linesize(self):
        return int(round(self._px * 1.18))

    def get_ascent(self):
        return int(round(self._px * 0.92))

    def get_descent(self):
        return -int(round(self._px * 0.24))

    def size(self, text):
        text = self._txt(text)
        key = (self._css(), text)
        if key not in _measure_cache:
            _measure_cache[key] = int(math.ceil(float(_H.measure(self._css(), text)))) if text else 0
        return (_measure_cache[key], self.get_height())

    def _txt(self, text):
        if text is None:
            return ""
        if isinstance(text, bytes):
            return text.decode("utf-8", "replace")
        if not isinstance(text, str):
            raise TypeError("text must be a unicode or bytes")
        if "\x00" in text:
            raise ValueError("A null character was found in the text")
        return text.replace("\n", " ").replace("\r", " ")

    def render(self, text, antialias, color, bgcolor=None, wraplength=0):
        text = self._txt(text)
        c = _rgba(color)
        bg = None if bgcolor is None else _rgba(bgcolor)
        w, h = self.size(text)
        s = Surface((max(w, 1) if text else 0, h), 0 if bg else SRCALPHA)
        _cmd(["text", s._id, self._css(), c, bg, text, w, h, 1 if self._under else 0])
        return s

    def set_bold(self, v):
        self._bold = bool(v)

    def get_bold(self):
        return self._bold

    def set_italic(self, v):
        self._italic = bool(v)

    def get_italic(self):
        return self._italic

    def set_underline(self, v):
        self._under = bool(v)

    def get_underline(self):
        return self._under

    bold = property(get_bold, set_bold)
    italic = property(get_italic, set_italic)
    underline = property(get_underline, set_underline)


def _sysfont(name, size, bold=False, italic=False):
    names = name if isinstance(name, (list, tuple)) else ([] if name is None else str(name).split(","))
    fam = None
    for n in names:
        k = n.strip().lower().replace(" ", "").replace("_", "")
        if k in _FAMILIES:
            fam = _FAMILIES[k]
            break
    if fam is None:
        f = Font(None, size)
    else:
        f = Font("\x00sys:" + fam + ", sans-serif", size)
    if bold:
        f._bold = True
    if italic:
        f._italic = True
    return f


def _get_fonts():
    return sorted(_FAMILIES)


def _match_font(name, bold=False, italic=False):
    return None


def _font_init():
    _S.font = True


def _font_quit():
    _S.font = False


def _font_get_init():
    return _S.font


def _get_default_font():
    return "freesansbold.ttf"


# ======================= image / transform =======================
def _asset_name(file):
    name = str(getattr(file, "name", file))
    return name, os.path.basename(name.replace("\\", "/"))


def _img_load(file, namehint=""):
    # οι εικόνες είναι στον browser (assets/pygame και όσες ανέβασε ο μαθητής): μετράει μόνο το όνομα του αρχείου
    name, base = _asset_name(file)
    info = str(_H.asset(base)) if _H is not None else ""
    if not info:
        raise FileNotFoundError("No file '%s' found in working directory '%s'." % (name, os.getcwd()))
    w, h, a = (int(v) for v in info.split(","))
    _S.loads += 1
    s = Surface((w, h), SRCALPHA if a else 0)
    _cmd(["img", s._id, base])
    s._name = base
    return s


def _img_save(surface, file, namehint=""):
    pass


def _t_scale(surface, size, dest_surface=None):
    w, h = _pair((size,), "size")
    s = Surface((int(w), int(h)), SRCALPHA if surface._srcalpha else 0)
    _cmd(["scale", s._id, surface._id, int(w), int(h)])
    s._ckey, s._alpha = surface._ckey, surface._alpha
    return s._like(surface)


def _t_scale_by(surface, factor, dest_surface=None):
    fx, fy = (factor, factor) if isinstance(factor, (int, float)) else _pair((factor,))
    return _t_scale(surface, (surface._w * fx, surface._h * fy))


def _t_flip(surface, flip_x, flip_y):
    s = Surface((surface._w, surface._h), SRCALPHA if surface._srcalpha else 0)
    _cmd(["flipimg", s._id, surface._id, 1 if flip_x else 0, 1 if flip_y else 0])
    s._ckey, s._alpha = surface._ckey, surface._alpha
    s._like(surface)
    if flip_x:
        s._fx = not s._fx
    return s


def _t_rotate(surface, angle):
    a = math.radians(float(angle))
    w = int(math.ceil(abs(surface._w * math.cos(a)) + abs(surface._h * math.sin(a)) - 1e-9))
    h = int(math.ceil(abs(surface._w * math.sin(a)) + abs(surface._h * math.cos(a)) - 1e-9))
    s = Surface((w, h), SRCALPHA)
    _cmd(["rot", s._id, surface._id, float(angle), w, h])
    s._alpha = surface._alpha
    s._like(surface)
    s._ang = (surface._ang + float(angle)) % 360
    return s


def _t_rotozoom(surface, angle, scale):
    return _t_rotate(_t_scale(surface, (surface._w * scale, surface._h * scale)), angle)


# ======================= mixer =======================
# Οι ήχοι παίζουν στον browser (assets/pygame). Στον έλεγχο δεν ακούγονται, μόνο καταγράφονται.
def _need_mixer():
    if not _S.mixer:
        raise error("mixer not initialized")


def _snd_len(file):
    name, base = _asset_name(file)
    info = str(_H.sndlen(base)) if _H is not None else ""
    if not info:
        raise FileNotFoundError("No file '%s' found in working directory '%s'." % (name, os.getcwd()))
    return base, float(info)


class Channel:
    def __init__(self, id=0):
        self._id = id

    def play(self, sound, loops=0, maxtime=0, fade_ms=0):
        return sound.play(loops, maxtime, fade_ms)

    def stop(self): pass
    def pause(self): pass
    def unpause(self): pass
    def fadeout(self, ms): pass
    def set_volume(self, *v): pass
    def get_volume(self): return 1.0
    def get_busy(self): return False
    def get_sound(self): return None


class Sound:
    def __init__(self, file=None, buffer=None, array=None):
        _need_mixer()
        if file is None:
            raise TypeError("Sound() θέλει όνομα αρχείου, π.χ. pygame.mixer.Sound(\"pickup.wav\")")
        self._name, self._len = _snd_len(file)
        self._vol = 1.0

    def play(self, loops=0, maxtime=0, fade_ms=0):
        _need_mixer()
        _H.play(self._name, self._vol, int(loops))
        return Channel()

    def stop(self):
        _H.stopsnd(self._name)

    def fadeout(self, ms):
        self.stop()

    def set_volume(self, v):
        self._vol = max(0.0, min(1.0, float(v)))

    def get_volume(self):
        return self._vol

    def get_length(self):
        return self._len

    def get_num_channels(self):
        return 0

    def __repr__(self):
        return "<Sound object at 0x%x>" % id(self)


def _mixer_init(*a, **k):
    _S.mixer = True


def _mixer_quit():
    _S.mixer = False
    if _H is not None:
        _H.music("stop", "", 0, 0)


def _mixer_get_init():
    return (44100, -16, 2) if _S.mixer else None


def _mixer_stop():
    if _H is not None:
        _H.stopsnd("")


class _Music:
    def _st(self):
        if getattr(_S, "mus", None) is None:
            _S.mus = {"name": None, "len": 0.0, "play": False, "pause": False, "t0": 0.0, "loops": 0, "vol": 1.0}
        return _S.mus

    def load(self, file, namehint=""):
        _need_mixer()
        m = self._st()
        m["name"], m["len"] = _snd_len(file)
        m["play"] = False

    def unload(self):
        self.stop()
        self._st()["name"] = None

    def play(self, loops=0, start=0.0, fade_ms=0):
        _need_mixer()
        m = self._st()
        if not m["name"]:
            raise error("music not loaded")
        m.update(play=True, pause=False, t0=_now(), loops=int(loops))
        _H.music("play", m["name"], int(loops), m["vol"])

    def stop(self):
        m = self._st()
        m["play"] = False
        if _H is not None:
            _H.music("stop", "", 0, 0)

    def pause(self):
        m = self._st()
        if m["play"]:
            m["pause"] = True
            _H.music("pause", "", 0, 0)

    def unpause(self):
        m = self._st()
        if m["play"] and m["pause"]:
            m["pause"] = False
            _H.music("unpause", "", 0, 0)

    def fadeout(self, ms):
        self.stop()

    def rewind(self):
        pass

    def queue(self, *a, **k):
        pass

    def set_volume(self, v):
        m = self._st()
        m["vol"] = max(0.0, min(1.0, float(v)))
        if _H is not None:
            _H.music("volume", "", 0, m["vol"])

    def get_volume(self):
        return self._st()["vol"]

    def get_busy(self):
        m = self._st()
        if not m["play"] or m["pause"]:
            return False
        if m["loops"] < 0:
            return True
        return _now() - m["t0"] < m["len"] * 1000 * (m["loops"] + 1)

    def get_pos(self):
        m = self._st()
        return int(_now() - m["t0"]) if m["play"] else -1

    def set_endevent(self, *a):
        pass

    def get_endevent(self):
        return 0


# ======================= sprite =======================
class Sprite:
    def __init__(self, *groups):
        self.__g = {}
        if groups:
            self.add(*groups)

    def _gr(self):
        try:
            return self.__g
        except AttributeError:
            raise AttributeError("Το Sprite δεν αρχικοποιήθηκε: γράψε super().__init__() στην αρχή του __init__")

    def add(self, *groups):
        for g in groups:
            if isinstance(g, AbstractGroup):
                if g not in self._gr():
                    g.add_internal(self)
                    self.add_internal(g)
            else:
                self.add(*g)

    def remove(self, *groups):
        for g in groups:
            if isinstance(g, AbstractGroup):
                if g in self._gr():
                    g.remove_internal(self)
                    self.remove_internal(g)
            else:
                self.remove(*g)

    def add_internal(self, g):
        self._gr()[g] = 0

    def remove_internal(self, g):
        del self._gr()[g]

    def update(self, *args, **kwargs):
        pass

    def kill(self):
        for g in list(self._gr()):
            g.remove_internal(self)
        self._gr().clear()

    def groups(self):
        return list(self._gr())

    def alive(self):
        return bool(self._gr())

    def __repr__(self):
        return "<%s Sprite(in %d groups)>" % (self.__class__.__name__, len(self._gr()))


DirtySprite = Sprite


class AbstractGroup:
    def __init__(self):
        self.spritedict = {}

    def sprites(self):
        return list(self.spritedict)

    def add_internal(self, s, layer=None):
        self.spritedict[s] = 0

    def remove_internal(self, s):
        del self.spritedict[s]

    def has_internal(self, s):
        return s in self.spritedict

    def copy(self):
        return self.__class__(self.sprites())

    def __iter__(self):
        return iter(self.sprites())

    def __contains__(self, s):
        return self.has(s)

    def add(self, *sprites):
        for s in sprites:
            if isinstance(s, Sprite):
                if not self.has_internal(s):
                    self.add_internal(s)
                    s.add_internal(self)
            else:
                try:
                    self.add(*s)
                except TypeError:
                    if hasattr(s, "_gr"):
                        if not self.has_internal(s):
                            self.add_internal(s)
                            s.add_internal(self)

    def remove(self, *sprites):
        for s in sprites:
            if isinstance(s, Sprite):
                if self.has_internal(s):
                    self.remove_internal(s)
                    s.remove_internal(self)
            else:
                self.remove(*s)

    def has(self, *sprites):
        if not sprites:
            return False
        for s in sprites:
            if isinstance(s, Sprite):
                if not self.has_internal(s):
                    return False
            elif not self.has(*s):
                return False
        return True

    def update(self, *args, **kwargs):
        for s in self.sprites():
            s.update(*args, **kwargs)

    def draw(self, surface, bgsurf=None, special_flags=0):
        out = []
        for s in self.sprites():
            if not hasattr(s, "image") or not hasattr(s, "rect"):
                raise AttributeError("Για το Group.draw() κάθε Sprite θέλει self.image και self.rect")
            out.append(surface.blit(s.image, s.rect))
        return out

    def clear(self, surface, bgd):
        for s in self.sprites():
            if isinstance(bgd, Surface):
                surface.blit(bgd, s.rect, s.rect)
            else:
                surface.fill(bgd, s.rect)

    def empty(self):
        for s in self.sprites():
            self.remove_internal(s)
            s.remove_internal(self)

    def __bool__(self):
        return bool(self.spritedict)

    def __len__(self):
        return len(self.spritedict)

    def __repr__(self):
        return "<%s(%d sprites)>" % (self.__class__.__name__, len(self))


class Group(AbstractGroup):
    def __init__(self, *sprites):
        AbstractGroup.__init__(self)
        self.add(*sprites)


RenderPlain = RenderClear = RenderUpdates = OrderedUpdates = LayeredUpdates = LayeredDirty = Group


class GroupSingle(AbstractGroup):
    def __init__(self, sprite=None):
        AbstractGroup.__init__(self)
        self.__sprite = None
        if sprite is not None:
            self.add(sprite)

    def add_internal(self, s, layer=None):
        if self.__sprite is not None:
            self.__sprite.remove_internal(self)
            self.remove_internal(self.__sprite)
        self.__sprite = s
        self.spritedict = {s: 0}

    def remove_internal(self, s):
        if s is self.__sprite:
            self.__sprite = None
        self.spritedict.pop(s, None)

    @property
    def sprite(self):
        return self.__sprite

    @sprite.setter
    def sprite(self, s):
        if s is None:
            self.empty()
        else:
            self.add(s)


def collide_rect(a, b):
    return a.rect.colliderect(b.rect)


def collide_circle(a, b):
    ra = getattr(a, "radius", None) or math.hypot(a.rect.w, a.rect.h) / 2
    rb = getattr(b, "radius", None) or math.hypot(b.rect.w, b.rect.h) / 2
    dx = a.rect.centerx - b.rect.centerx
    dy = a.rect.centery - b.rect.centery
    return dx * dx + dy * dy <= (ra + rb) ** 2


class collide_rect_ratio:
    def __init__(self, ratio):
        self.ratio = ratio

    def __call__(self, a, b):
        return a.rect.scale_by(self.ratio).colliderect(b.rect.scale_by(self.ratio))


class collide_circle_ratio(collide_rect_ratio):
    def __call__(self, a, b):
        return collide_circle(a, b)


def collide_mask(a, b):
    return a.rect.colliderect(b.rect)


def spritecollide(sprite, group, dokill, collided=None):
    f = collided or collide_rect
    hit = [s for s in group.sprites() if f(sprite, s)]
    if dokill:
        for s in hit:
            s.kill()
    return hit


def spritecollideany(sprite, group, collided=None):
    f = collided or collide_rect
    for s in group.sprites():
        if f(sprite, s):
            return s
    return None


def groupcollide(groupa, groupb, dokilla, dokillb, collided=None):
    out = {}
    for s in groupa.sprites():
        c = spritecollide(s, groupb, dokillb, collided)
        if c:
            out[s] = c
            if dokilla:
                s.kill()
    return out


# ======================= math.Vector2 =======================
class Vector2:
    __slots__ = ("x", "y")

    def __init__(self, x=0, y=None):
        if y is None:
            if isinstance(x, (int, float)):
                self.x, self.y = float(x), float(x)
            else:
                a, b = x
                self.x, self.y = float(a), float(b)
        else:
            self.x, self.y = float(x), float(y)

    def _o(self, o):
        if isinstance(o, Vector2):
            return o.x, o.y
        a, b = o
        return float(a), float(b)

    def __add__(self, o):
        a, b = self._o(o)
        return Vector2(self.x + a, self.y + b)

    __radd__ = __add__

    def __sub__(self, o):
        a, b = self._o(o)
        return Vector2(self.x - a, self.y - b)

    def __rsub__(self, o):
        a, b = self._o(o)
        return Vector2(a - self.x, b - self.y)

    def __mul__(self, k):
        if isinstance(k, (int, float)):
            return Vector2(self.x * k, self.y * k)
        a, b = self._o(k)
        return self.x * a + self.y * b

    __rmul__ = __mul__

    def __truediv__(self, k):
        return Vector2(self.x / k, self.y / k)

    def __floordiv__(self, k):
        return Vector2(self.x // k, self.y // k)

    def __neg__(self):
        return Vector2(-self.x, -self.y)

    def __pos__(self):
        return Vector2(self.x, self.y)

    def __iadd__(self, o):
        a, b = self._o(o)
        self.x += a
        self.y += b
        return self

    def __isub__(self, o):
        a, b = self._o(o)
        self.x -= a
        self.y -= b
        return self

    def __imul__(self, k):
        self.x *= k
        self.y *= k
        return self

    def __eq__(self, o):
        try:
            a, b = self._o(o)
        except (TypeError, ValueError):
            return NotImplemented
        return abs(self.x - a) < 1e-9 and abs(self.y - b) < 1e-9

    __hash__ = None

    def __iter__(self):
        return iter((self.x, self.y))

    def __len__(self):
        return 2

    def __getitem__(self, i):
        return (self.x, self.y)[i]

    def __setitem__(self, i, v):
        if i in (0, -2):
            self.x = float(v)
        elif i in (1, -1):
            self.y = float(v)
        else:
            raise IndexError("Index out of range")

    def __bool__(self):
        return bool(self.x or self.y)

    def __repr__(self):
        return "Vector2(%s, %s)" % (_num(self.x), _num(self.y))

    def __str__(self):
        return "[%s, %s]" % (_num(self.x), _num(self.y))

    def copy(self):
        return Vector2(self.x, self.y)

    def length(self):
        return math.hypot(self.x, self.y)

    magnitude = length

    def length_squared(self):
        return self.x * self.x + self.y * self.y

    magnitude_squared = length_squared

    def normalize(self):
        n = self.length()
        if n == 0:
            raise ValueError("Can't normalize Vector of length Zero")
        return Vector2(self.x / n, self.y / n)

    def normalize_ip(self):
        v = self.normalize()
        self.x, self.y = v.x, v.y

    def is_normalized(self):
        return abs(self.length() - 1) < 1e-6

    def scale_to_length(self, n):
        v = self.normalize() * n
        self.x, self.y = v.x, v.y

    def distance_to(self, o):
        a, b = self._o(o)
        return math.hypot(self.x - a, self.y - b)

    def distance_squared_to(self, o):
        a, b = self._o(o)
        return (self.x - a) ** 2 + (self.y - b) ** 2

    def dot(self, o):
        a, b = self._o(o)
        return self.x * a + self.y * b

    def cross(self, o):
        a, b = self._o(o)
        return self.x * b - self.y * a

    def angle_to(self, o):
        a, b = self._o(o)
        return math.degrees(math.atan2(b, a) - math.atan2(self.y, self.x))

    def rotate(self, deg):
        r = math.radians(deg)
        c, s = math.cos(r), math.sin(r)
        return Vector2(self.x * c - self.y * s, self.x * s + self.y * c)

    def rotate_ip(self, deg):
        v = self.rotate(deg)
        self.x, self.y = v.x, v.y

    def lerp(self, o, t):
        a, b = self._o(o)
        return Vector2(self.x + (a - self.x) * t, self.y + (b - self.y) * t)

    def reflect(self, n):
        n = Vector2(n).normalize()
        d = self.dot(n)
        return Vector2(self.x - 2 * d * n.x, self.y - 2 * d * n.y)

    def update(self, x=0, y=None):
        v = Vector2(x, y)
        self.x, self.y = v.x, v.y

    def as_polar(self):
        return (self.length(), math.degrees(math.atan2(self.y, self.x)))

    @classmethod
    def from_polar(cls, t):
        r, deg = t
        return cls(r * math.cos(math.radians(deg)), r * math.sin(math.radians(deg)))


def _num(v):
    return str(int(v)) if float(v).is_integer() else repr(v)


# ======================= init / quit =======================
def _init():
    _S.init = True
    _S.font = True
    _S.mixer = True
    return (5, 0)


def _quit_all():
    if _S.disp is not None:
        _S.disp._disp = True
    _S.quit = True
    _S.init = False
    _S.font = False
    _S.mixer = False
    if _H is not None:
        _H.music("stop", "", 0, 0)
    if _S.disp is not None:
        _cmd(["quit"])
        _flush()
    _S.disp = None


def _get_init():
    return _S.init


# ======================= τα modules =======================
def _mod(_name, **attrs):
    m = types.ModuleType(_name)
    m.__dict__.update(attrs)
    sys.modules[_name] = m
    return m


def _constants():
    d = {k: v for k, v in globals().items() if k.isupper() and not k.startswith("_") and isinstance(v, int)}
    d.update(_KEYS)
    d.pop("VERSION", None)
    return d


def _build():
    for k in list(sys.modules):
        if k == "pygame" or k.startswith("pygame."):
            del sys.modules[k]
    C = _constants()
    display = _mod("pygame.display", init=_d_init, quit=_d_quit, get_init=_d_get_init, set_mode=_set_mode,
                   get_surface=_get_surface, set_caption=_set_caption, get_caption=_get_caption, flip=_flip,
                   update=_update, set_icon=_noop, Info=_Info, get_window_size=_get_window_size,
                   iconify=lambda: False, toggle_fullscreen=lambda: 0, get_active=lambda: True,
                   get_desktop_sizes=lambda: [(1920, 1080)], list_modes=lambda *a, **k: [(1920, 1080)],
                   mode_ok=lambda *a, **k: 32, get_driver=lambda: "canvas", set_allow_screensaver=_noop,
                   get_wm_info=lambda: {})
    event = _mod("pygame.event", Event=Event, EventType=Event, get=_ev_get, poll=_ev_poll, peek=_ev_peek,
                 clear=_ev_clear, pump=_ev_pump, post=_ev_post, wait=_ev_wait_sync, event_name=_event_name,
                 set_blocked=_ev_set_blocked, set_allowed=_ev_set_allowed, get_blocked=_ev_get_blocked,
                 custom_type=_custom_type, set_grab=_noop, get_grab=lambda: False)
    key = _mod("pygame.key", get_pressed=_get_pressed, get_mods=_get_mods, set_mods=_noop, name=_key_name,
               key_code=_key_code, set_repeat=_set_repeat, get_repeat=_get_repeat, get_focused=lambda: True,
               start_text_input=_noop, stop_text_input=_noop, set_text_input_rect=_noop)
    mouse = _mod("pygame.mouse", get_pos=_mouse_pos, get_pressed=_mouse_pressed, get_rel=_mouse_rel,
                 set_visible=_mouse_visible, get_visible=lambda: _S.visible, set_pos=_mouse_set_pos,
                 get_focused=lambda: True, set_cursor=_noop, get_cursor=lambda: None)
    time_ = _mod("pygame.time", Clock=Clock, get_ticks=_get_ticks, wait=_wait, delay=_wait, set_timer=_set_timer)
    draw = _mod("pygame.draw", rect=d_rect, circle=d_circle, ellipse=d_ellipse, arc=d_arc, line=d_line,
                lines=d_lines, aaline=d_aaline, aalines=d_aalines, polygon=d_polygon)
    font = _mod("pygame.font", Font=Font, SysFont=_sysfont, init=_font_init, quit=_font_quit,
                get_init=_font_get_init, get_fonts=_get_fonts, match_font=_match_font,
                get_default_font=_get_default_font, FontType=Font)
    image = _mod("pygame.image", load=_img_load, load_basic=_img_load, load_extended=_img_load, save=_img_save,
                  get_extended=lambda: True)
    transform = _mod("pygame.transform", scale=_t_scale, smoothscale=_t_scale, scale_by=_t_scale_by,
                     smoothscale_by=_t_scale_by, flip=_t_flip, rotate=_t_rotate, rotozoom=_t_rotozoom)
    music = _Music()
    mixer = _mod("pygame.mixer", init=_mixer_init, pre_init=_noop, quit=_mixer_quit, get_init=_mixer_get_init,
                 Sound=Sound, music=music, stop=_mixer_stop, pause=_noop, unpause=_noop, set_num_channels=_noop,
                 get_num_channels=lambda: 8, Channel=Channel, get_busy=lambda: False, SoundType=Sound,
                 fadeout=lambda ms: _mixer_stop(), set_reserved=_noop, find_channel=lambda force=False: Channel())
    sys.modules["pygame.mixer.music"] = music
    sprite = _mod("pygame.sprite", Sprite=Sprite, DirtySprite=DirtySprite, AbstractGroup=AbstractGroup,
                  Group=Group, GroupSingle=GroupSingle, RenderPlain=RenderPlain, RenderClear=RenderClear,
                  RenderUpdates=RenderUpdates, OrderedUpdates=OrderedUpdates, LayeredUpdates=LayeredUpdates,
                  LayeredDirty=LayeredDirty, spritecollide=spritecollide, spritecollideany=spritecollideany,
                  groupcollide=groupcollide, collide_rect=collide_rect, collide_circle=collide_circle,
                  collide_rect_ratio=collide_rect_ratio, collide_circle_ratio=collide_circle_ratio,
                  collide_mask=collide_mask)
    pmath = _mod("pygame.math", Vector2=Vector2)
    color = _mod("pygame.color", Color=Color, THECOLORS=THECOLORS)
    rect = _mod("pygame.rect", Rect=Rect, FRect=Rect)
    surface = _mod("pygame.surface", Surface=Surface, SurfaceType=Surface)
    version = _mod("pygame.version", ver=VERSION, vernum=(2, 6, 1), SDL=(2, 28, 4))
    locals_ = _mod("pygame.locals", Rect=Rect, Color=Color, **C)
    constants = _mod("pygame.constants", **C)
    pg = _mod("pygame", init=_init, quit=_quit_all, get_init=_get_init, error=error, Rect=Rect, FRect=Rect,
              Color=Color, Surface=Surface, SurfaceType=Surface, Vector2=Vector2, display=display, event=event,
              key=key, mouse=mouse, time=time_, draw=draw, font=font, image=image, transform=transform,
              mixer=mixer, sprite=sprite, math=pmath, color=color, rect=rect, surface=surface, version=version,
              locals=locals_, constants=constants, get_sdl_version=lambda *a, **k: (2, 28, 4),
              get_error=lambda: "", register_quit=_noop, IS_CE=False, ver=VERSION, **C)
    pg.__version__ = VERSION
    pg.__file__ = "pygame/__init__.py (προσομοίωση στον browser)"
    pg.__path__ = []
    return pg


# ======================= μετατροπή του κώδικα (AST) =======================
def _attrname(node):
    """Το όνομα που καλείται: f(...) → f, a.b.f(...) → f."""
    f = node.func
    if isinstance(f, ast.Name):
        return f.id
    if isinstance(f, ast.Attribute):
        return f.attr
    return None


def _basename(f):
    v = f.value
    if isinstance(v, ast.Attribute):
        return v.attr
    if isinstance(v, ast.Name):
        return v.id
    return None


def _frame_kind(node):
    f = node.func
    if isinstance(f, ast.Attribute):
        a, b = f.attr, _basename(f)
        if a in ("tick", "tick_busy_loop") and len(node.args) <= 1:
            return "after"
        if a in ("flip", "update") and b == "display":
            return "after"
        if a in ("wait", "delay") and b == "time" and len(node.args) == 1:
            return "after"
        if a == "sleep" and b == "time":
            return "sleep"
        if a == "wait" and b == "event":
            return "evwait"
    elif isinstance(f, ast.Name) and f.id == "sleep" and len(node.args) == 1:
        return "sleep"
    return None


_STOP_NODES = (ast.FunctionDef, ast.AsyncFunctionDef, ast.Lambda, ast.ClassDef, ast.ListComp, ast.SetComp,
               ast.DictComp, ast.GeneratorExp)


def _own(node):
    """Οι κόμβοι ενός σώματος, χωρίς όσα είναι μέσα σε άλλες def / lambda / class / comprehension."""
    todo = list(ast.iter_child_nodes(node))
    while todo:
        n = todo.pop()
        yield n
        if not isinstance(n, _STOP_NODES):
            todo.extend(ast.iter_child_nodes(n))


def _convertible(fn):
    if fn.name.startswith("__") and fn.name.endswith("__"):
        return False
    for d in fn.decorator_list:
        s = ast.unparse(d)
        if s == "property" or s.endswith(".setter") or s.endswith(".getter") or s.endswith(".deleter"):
            return False
    return not any(isinstance(n, (ast.Yield, ast.YieldFrom, ast.Await)) for n in _own(fn))


class _Async(ast.NodeTransformer):
    def __init__(self, conv, names):
        self.conv, self.names, self.ctx = conv, names, ["top"]
        self.warn = []

    def _scoped(self, node, kind):
        self.ctx.append(kind)
        try:
            return self.generic_visit(node)
        finally:
            self.ctx.pop()

    def visit_FunctionDef(self, node):
        if id(node) in self.conv:
            node = self._scoped(node, "async")
            new = ast.AsyncFunctionDef(**{f: getattr(node, f, None) for f in node._fields})
            return ast.copy_location(new, node)
        return self._scoped(node, "sync:" + node.name)

    def visit_AsyncFunctionDef(self, node):
        return self._scoped(node, "async")

    def visit_Lambda(self, node):
        return self._scoped(node, "sync:lambda")

    def visit_ClassDef(self, node):
        return self._scoped(node, "sync:class")

    def visit_ListComp(self, node):
        return self._scoped(node, "sync:comp")

    visit_SetComp = visit_DictComp = visit_GeneratorExp = visit_ListComp

    def visit_Call(self, node):
        node = self.generic_visit(node)
        ctx = self.ctx[-1]
        k = _frame_kind(node)
        name = _attrname(node)
        if ctx in ("top", "async"):
            if k == "after":
                w = ast.Await(ast.Call(ast.Name("_pg_after", ast.Load()), [node], []))
            elif k == "sleep":
                w = ast.Await(ast.Call(ast.Name("_pg_sleep", ast.Load()), node.args[:1], []))
            elif k == "evwait":
                w = ast.Await(ast.Call(ast.Name("_pg_evwait", ast.Load()), [], []))
            elif name in self.names:
                w = ast.Await(ast.Call(ast.Name("_pg_aw", ast.Load()), [node], []))
            else:
                return node
            return ast.copy_location(w, node)
        if name in self.names and not k:
            w = ast.Call(ast.Name("_pg_chk", ast.Load()), [node, ast.Constant(name), ast.Constant(ctx[5:])], [])
            return ast.copy_location(w, node)
        return node


def _transform(src):
    tree = ast.parse(src, "<κώδικας>")
    funcs = [n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef)]
    conv, names = set(), set()
    changed = True
    while changed:
        changed = False
        for fn in funcs:
            if id(fn) in conv or not _convertible(fn):
                continue
            for n in _own(fn):
                if isinstance(n, ast.Call) and (_frame_kind(n) or _attrname(n) in names):
                    conv.add(id(fn))
                    names.add(fn.name)
                    changed = True
                    break
    tree = _Async(conv, names).visit(tree)
    ast.fix_missing_locations(tree)
    return compile(tree, "<κώδικας>", "exec", flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT, dont_inherit=True)


async def _pg_after(v=None):
    _S.lines = 0
    _S.since += 1
    if _S.noyield:
        _S.noyield = False
        _S.sleep = 0.0
        _check_stop()
        return v
    d, _S.sleep = _S.sleep, 0.0
    _check_stop()
    if _S.sim:
        if _S.since >= 30:
            _S.since = 0
            await asyncio.sleep(0)
    else:
        await asyncio.sleep(d / 1000.0)
    _S.dirty = True
    _check_stop()
    return v


def _check_stop():
    if _H is not None and _H.stopped():
        raise _Stop()


async def _pg_sleep(sec):
    ms = max(0.0, float(sec) * 1000.0)
    if _S.sim:
        _S.ms += ms
    else:
        _S.sleep = max(_S.sleep, ms)
    _S.noyield = False
    await _pg_after()


async def _pg_evwait(timeout=0):
    while True:
        _sync(force=True)
        _timers()
        if _S.q:
            return _S.q.pop(0)
        _S.sleep = 10.0
        _S.noyield = False
        await _pg_after()


async def _pg_aw(v):
    if inspect.isawaitable(v):
        return await v
    return v


def _pg_chk(v, name, where):
    if inspect.iscoroutine(v):
        v.close()
        w = {"lambda": "μέσα σε lambda", "class": "μέσα στο σώμα της κλάσης", "comp": "μέσα σε list comprehension"}.get(
            where, "μέσα στη " + where + "()")
        raise error("Η %s() έχει μέσα της το game loop (tick/flip) και καλείται %s. Στον browser κάλεσέ την "
                    "αλλιώς, π.χ. Game().run() στο τέλος του προγράμματος." % (name, w))
    return v


# ======================= εκτέλεση =======================
async def run(host, code, setup="", sim=False, limit=3000000, post="", inp=None):
    """Τρέχει τον κώδικα του μαθητή. Επιστρέφει dict όπως το __run του pylab, με επιπλέον στοιχεία για το παιχνίδι."""
    global _H
    _H = host
    _reset(bool(sim))
    _build()
    shown, printed = [], []

    class W:
        def write(self, s):
            shown.append(s)
            printed.append(s)
            host.write(s)
            return len(s)

        def flush(self):
            pass

    def local(frame, event, arg):
        if event == "line":
            _S.lines += 1
            if _S.lines > limit:
                raise _Limit()
        return local

    def glob(frame, event, arg):
        return local if frame.f_code.co_filename == "<κώδικας>" else None

    ns = {"__name__": "__main__", "_pg_after": _pg_after, "_pg_sleep": _pg_sleep, "_pg_evwait": _pg_evwait,
          "_pg_aw": _pg_aw, "_pg_chk": _pg_chk}
    if inp is not None:
        ns["input"] = inp
    old = sys.stdout, sys.stderr
    sys.stdout = sys.stderr = W()
    err, stopped = None, False
    import random as _r
    saved = {k: getattr(_r, k) for k in ("randint", "choice", "random", "shuffle", "randrange", "uniform")}
    try:
        print("pygame %s (SDL 2.28.4, Python %d.%d) · προσομοίωση στον browser" % (VERSION, *sys.version_info[:2]))
        if setup:
            exec(setup, ns)
        c = _transform(code)
        sys.settrace(glob)
        try:
            r = eval(c, ns)
            if inspect.iscoroutine(r):
                await r
        finally:
            sys.settrace(None)
        if post:
            exec(post, ns)
    except _Stop:
        stopped = True
        if post:
            try:
                exec(post, ns)
            except BaseException as e:
                err = {"type": type(e).__name__, "msg": str(e), "line": 0}
    except _Limit:
        err = {"type": "Loop", "msg": "pygame", "line": 0}
    except SyntaxError as e:
        err = {"type": type(e).__name__, "msg": str(e.msg), "line": e.lineno or 0}
    except SystemExit:
        err = None
    except BaseException as e:
        tb = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == "<κώδικας>"]
        err = {"type": type(e).__name__, "msg": str(e), "line": tb[-1].lineno if tb else 0}
        if isinstance(e, error):
            err["type"] = "pygame.error"
    finally:
        sys.settrace(None)
        sys.stdout, sys.stderr = old
        for k, v in saved.items():
            setattr(_r, k, v)
        try:
            _flush()
        except Exception:
            pass
    res = {"shown": "".join(shown), "out": "".join(printed), "err": err, "stopped": stopped,
           "frames": _S.frames, "quit": _S.quit, "caption": _S.caption, "fps": _S.fps, "ticks": _S.ticks,
           "size": _S.size, "loads": _S.loads}
    _H = None
    return json.dumps(res, ensure_ascii=False)
