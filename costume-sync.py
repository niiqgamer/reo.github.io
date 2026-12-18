#!/usr/bin/env python3
"""Copy the pixel hero (PXH) and the costume renderers (PXW, PXS, PXK, PXL, PXM) from index.html into the costume preview sheets.
Run after any change to the pixel hero or a costume:  python3 costume-sync.py"""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent
src = (root / "index.html").read_text(encoding="utf-8").split("\n")

def find(pred, start=0):
    for i in range(start, len(src)):
        if pred(src[i]):
            return i
    raise SystemExit("costume-sync: marker not found in index.html")

def block(head):
    a = find(lambda l: l.startswith(head))
    b = find(lambda l: l == "})();", a)
    return "\n".join(src[a:b + 1])

MODS = {m: f"const {m}=(()=>{{" for m in ("PXH", "PXW", "PXS", "PXK", "PXL", "PXM")}
for name in ("costume-wings.html", "costume-staff.html", "costume-warden.html"):
    page = root / name
    if not page.exists():
        continue
    html = page.read_text(encoding="utf-8")
    done = []
    for mod, head in MODS.items():
        pat = r"(/\* BEGIN " + mod + r" CODE[^\n]*\*/\n).*?(/\* END " + mod + r" CODE \*/)"
        if not re.search(pat, html, flags=re.S):
            continue
        code = block(head)
        html = re.sub(pat, lambda m: m.group(1) + code + "\n" + m.group(2), html, flags=re.S)
        done.append(f"{mod} {code.count(chr(10)) + 1} lines")
    page.write_text(html, encoding="utf-8")
    print(f"{name}: " + ", ".join(done))
