#!/usr/bin/env python3
"""Cuts every question of an official GATE paper into one image and joins it to the official answer key.
Usage: build_bank.py <out_dir>   (edit PAPERS below to add a paper once its question paper and key PDF are available)
Needs pdftotext/pdftoppm (poppler) and Pillow."""
import re, subprocess, sys, json, os, tempfile
from PIL import Image

U = "/mnt/user-data/uploads/"
# id, track, year, set label, question paper pdf, key source (pdf with the key table), first technical question
PAPERS = [
    ("cs-2022",    "cs", 2022, "CS",   U + "e6072744-cs_2022.pdf", U + "e6072744-cs_2022.pdf"),
    ("cs-2026-s1", "cs", 2026, "CS-1", U + "9d41cd46-CS1.pdf",     U + "7f782467-CS1_Keys.pdf"),
    ("cs-2026-s2", "cs", 2026, "CS-2", U + "acf4819d-CS2_1.pdf",   U + "f9f018c4-CS2_Keys.pdf"),
    ("ec-2022",    "ec", 2022, "EC",   U + "597ce1d6-ec_2022.pdf", U + "597ce1d6-ec_2022.pdf"),
    ("cs-2023",    "cs", 2023, "CS",   U + "e70650f5-cs_2023.pdf", U + "80e30907-CS_ANS_GATE2023.pdf"),
    ("ec-2023",    "ec", 2023, "EC",   U + "bf915c90-ec_2023.pdf", U + "1419ee8b-EC_ANS_GATE2023.pdf"),
    ("cs-2024-s1", "cs", 2024, "CS-1", U + "4a7d3866-CS124S5.pdf", U + "6150fd92-CS1FinalAnswerKey.pdf"),
    ("cs-2024-s2", "cs", 2024, "CS-2", U + "18d42993-CS224S6.pdf", U + "df1232e7-CS2FinalAnswerKey.pdf"),
    ("ec-2024",    "ec", 2024, "EC",   U + "02f2a86c-EC24S7.pdf", U + "7861731b-ECFinalAnswerKey.pdf"),
]
DPI = 115

def run(*a): return subprocess.run(a, capture_output=True, text=True).stdout

def words(pdf, p):
    out = run("pdftotext", "-bbox", "-f", str(p), "-l", str(p), pdf, "-")
    words.h = float(re.search(r'<page width="[\d.]+" height="([\d.]+)"', out).group(1))
    return [(float(a), float(b), float(c), float(d), w) for a, b, c, d, w in
            re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>', out)]

def parse_keys(pdf):
    keys = {}
    for line in run("pdftotext", "-layout", pdf, "-").splitlines():
        m = re.match(r"^\s*(\d+)\s+(\d)\s+(MCQ|MSQ|NAT)\s+(\S+)\s+(.+?)\s+(\d)\s*$", line)
        if not m: continue
        n, _, typ, sec, key, marks = m.groups(); n = int(n)
        key = key.strip()
        alts = []
        for part in re.split(r"\s+or\s+", key, flags=re.I):
            part = part.strip()
            if typ == "NAT":
                m2 = re.match(r"^(-?[\d.]+)\s+to\s+(-?[\d.]+)$", part)
                if m2: alts.append([float(m2.group(1)), float(m2.group(2))])
            elif part.upper() != "MTA":
                alts.append(sorted(x.strip() for x in re.split(r"[;,]", part) if x.strip()))
        if not alts: continue            # marks to all: not gradable
        ans = alts[0]
        keys[n] = dict(type=typ, sec=sec, ans=ans, alts=alts[1:], marks=int(marks))
    return keys

def cut(paper, out_dir):
    pid, track, year, label, qpdf, kpdf = paper
    keys = parse_keys(kpdf)
    npages = int(re.search(r"Pages:\s+(\d+)", run("pdfinfo", qpdf)).group(1))
    marks = {}                       # q -> (page, y)
    stops = []                       # (page, y) of section headings / ends
    pagesz = {}
    body = {}                        # page -> y of the first body word below the running header
    expected = 1
    for p in range(1, npages + 1):
        ws = words(qpdf, p)
        h = words.h
        ys = [w[1] for w in ws if 62 < w[1] < h * 0.86 and w[0] < 400]
        body[p] = min(ys) if ys else None
        pagesz[p] = h
        for i, (x0, y0, x1, y1, w) in enumerate(ws):
            spaced = w == "Q." and i + 1 < len(ws) and re.fullmatch(r"\d+", ws[i + 1][4]) and abs(ws[i + 1][1] - y0) < 3
            if (re.fullmatch(r"Q\.\d+", w) or spaced) and x0 < 120:
                n = int(ws[i + 1][4]) if spaced else int(w[2:])
                nxt = ws[i + 2][4] if spaced and i + 2 < len(ws) else (ws[i + 1][4] if i + 1 < len(ws) and not spaced else "")
                if nxt in ("–", "-", "—"):
                    stops.append((p, y0))
                elif n == expected and n <= 65:
                    marks[n] = (p, y0); expected += 1
            if w in ("END", "Organizing") and x0 < 200 and y0 > h * 0.8: stops.append((p, y0))
            if w == "Page" and y0 > h * 0.85: stops.append((p, y0))
    assert len(marks) == 65, (pid, len(marks))
    img_cache = {}
    def page_img(p):
        if p not in img_cache:
            d = tempfile.mkdtemp()
            run("pdftoppm", "-r", str(DPI), "-f", str(p), "-l", str(p), "-png", qpdf, d + "/pg")
            f = [x for x in os.listdir(d) if x.endswith(".png")][0]
            img_cache[p] = Image.open(os.path.join(d, f)).convert("L")
        return img_cache[p]
    sc = DPI / 72.0
    order = sorted(marks.items())
    res = []
    for idx, (n, (p0, y0)) in enumerate(order):
        end = order[idx + 1][1] if idx + 1 < len(order) else None
        parts = []
        p = p0
        while True:
            if p != p0 and body.get(p) is None: break
            top = (y0 - 4) if p == p0 else body[p] - 6
            if p != p0 and end and end[0] == p and (end[1] - 4) < top + 8: break
            if end and end[0] == p: bot = end[1] - 4
            else: bot = pagesz[p] * 0.93
            ss = [y for (pp, y) in stops if pp == p and y > top + 5 and y - 2 < bot]
            if ss: bot = min(ss) - 2
            if end and end[0] == p: pass
            if p != p0 and bot - top < 12: break
            parts.append((p, top, bot))
            if end is None or end[0] == p: break
            p += 1
        crops = []
        for (pp, t, b) in parts:
            im = page_img(pp); W, H = im.size
            c = im.crop((int(30 * sc), int(t * sc), W - int(30 * sc), max(int(b * sc), int(t * sc) + 4)))
            # trim trailing / leading white
            bb = c.point(lambda v: 255 if v < 200 else 0).getbbox()
            if bb: c = c.crop((0, bb[1], c.size[0], bb[3] + 4)) if pp == p0 else c.crop((0, 0, c.size[0], bb[3] + 4))
            crops.append(c)
        # keep a fixed crop width, drop empty left margin
        wid = max(c.size[0] for c in crops)
        sheet = Image.new("L", (wid, sum(c.size[1] for c in crops)), 255)
        y = 0
        for c in crops: sheet.paste(c, (0, y)); y += c.size[1]
        bb = sheet.point(lambda v: 255 if v < 200 else 0).getbbox()
        if bb: sheet = sheet.crop((max(bb[0] - 6, 0), 0, bb[2] + 6, sheet.size[1]))
        fn = f"{pid}-{n}.png"
        sheet.quantize(16).save(os.path.join(out_dir, fn), optimize=True)
        k = keys.get(n)
        if not k: continue
        res.append(dict(id=f"{pid}-{n}", track=track, year=year, set=label, q=n, type=k["type"], sec=k["sec"],
                        marks=k["marks"], ans=k["ans"], alts=k["alts"], img=fn))
    return res

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    bank = []
    for p in PAPERS: bank += cut(p, out)
    json.dump(bank, open(os.path.join(out, "bank.json"), "w"), separators=(",", ":"))
    print(len(bank), "graded questions")
