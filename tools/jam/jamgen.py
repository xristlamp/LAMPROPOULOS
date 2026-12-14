# Game Jam «Η νυχτερινή πτήση»: από το jam_master.py βγάζει, για κάθε βήμα, starter και λύση
# Στο jam_master.py: @@a ή @@a-b ... @@end = κομμάτι που υπάρχει στα βήματα a (έως b).
#   «@@a todo»: στο βήμα a το γράφει ο μαθητής (στο starter μένουν μόνο τα αρχικά # σχόλια, ή ό,τι έχει μετά το @@starter)
#   Από το επόμενο βήμα και μετά είναι μέρος του έτοιμου κώδικα (και τα «# 1. …» χάνουν τον αριθμό τους).
import re, os, json

HERE = os.path.dirname(os.path.abspath(__file__))
MASTER = open(os.path.join(HERE, "jam_master.py"), encoding="utf-8").read().split("\n")
STEPS = 10


def parse():
    """→ λίστα από κομμάτια: ("line", text) ή ("block", a, b, todo, code[], starter[] | None)"""
    out, i = [], 0
    while i < len(MASTER):
        ln = MASTER[i]
        m = re.match(r"^@@(\d+)(?:-(\d+))?( todo)?$", ln)
        if not m:
            out.append(("line", ln))
            i += 1
            continue
        a, b, todo = int(m.group(1)), int(m.group(2) or 99), bool(m.group(3))
        code, st, cur = [], None, None
        cur = code
        i += 1
        while MASTER[i] != "@@end":
            if MASTER[i] == "@@starter":
                st = []
                cur = st
            else:
                cur.append(MASTER[i])
            i += 1
        i += 1
        out.append(("block", a, b, todo, code, st))
    return out


PARTS = parse()


def unnum(ln):
    return re.sub(r"^(\s*)# \d+\. ", r"\1# ", ln)


def tidy(lines):
    txt = "\n".join(lines)
    # όχι πάνω από 2 κενές γραμμές, και 1 μέσα σε μπλοκ
    out, blank = [], 0
    for ln in txt.split("\n"):
        if ln.strip() == "":
            blank += 1
            continue
        if blank:
            n = min(blank, 2 if not ln.startswith(" ") else 1)
            if out:
                out.extend([""] * n)
        blank = 0
        out.append(ln)
    return "\n".join(out).strip("\n") + "\n"


def build(s, starter):
    res = []
    for p in PARTS:
        if p[0] == "line":
            res.append(p[1])
            continue
        _, a, b, todo, code, st = p
        if s < a or s > b:
            continue
        if s > a:
            res.extend(unnum(x) for x in code)
        elif not todo or not starter:
            res.extend(code)
        elif st is not None:
            res.extend(st)
        else:
            lead = []
            for x in code:
                if x.strip().startswith("#"):
                    lead.append(x)
                else:
                    break
            res.extend(lead + [""])
    return tidy(res)


SOL = {s: build(s, False) for s in range(1, STEPS + 1)}
ST = {s: build(s, True) for s in range(1, STEPS + 1)}

if __name__ == "__main__":
    d = os.path.join(HERE, "out", "steps")
    os.makedirs(d, exist_ok=True)
    for s in SOL:
        open(os.path.join(d, "s%02d.py" % s), "w", encoding="utf-8").write(SOL[s])
        open(os.path.join(d, "t%02d.py" % s), "w", encoding="utf-8").write(ST[s])
    print("ok", len(SOL))
