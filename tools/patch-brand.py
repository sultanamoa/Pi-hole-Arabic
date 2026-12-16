#!/usr/bin/env python3
"""patch-brand.py <kind> <in> <out>  kind: header|sidebar|footer|login
header: point favicons to soc/img (lion). others: remove Donate blocks (copyright/version kept).
Idempotent; exits 1 if an expected anchor is missing in an unpatched file."""
import re, sys
kind, src, dst = sys.argv[1:4]
t = open(src, encoding="utf-8").read()
DON = "pi-hole.net/donate"
if kind == "header":
    for a in ("favicon-32x32.png", "favicon-16x16.png", "apple-touch-icon.png", "favicon.ico"):
        t = t.replace("img/favicons/" + a, "soc/img/" + a)
    if "soc/img/favicon-32x32.png" not in t: sys.exit("patch-brand: favicon anchor missing in header.lp")
else:
    pats = {
        "sidebar": r"\n[ \t]*<!-- Donate button -->\n[ \t]*<li class=\"header text-uppercase\">Donate</li>\n[ \t]*<li class=\"menu-donate\">.*?</li>\n",
        "footer": r"[ \t]*<div class=\"row row-centered text-center\">\n[ \t]*<div class=\"col-xs-12 col-sm-6\">\n[ \t]*<strong><a href=\"https://pi-hole\.net/donate/\".*?</div>\n[ \t]*</div>\n\n?",
        "login": r"<div class=\"login-donate\">.*?</div>\n</div>\n",
    }
    if DON in t:
        t2 = re.sub(pats[kind], "\n" if kind == "sidebar" else "", t, count=1, flags=re.S)
        if t2 == t or DON in t2: sys.exit(f"patch-brand: donate anchor not matched in {kind}")
        t = t2
open(dst, "w", encoding="utf-8").write(t)
print(f"patch-brand: {kind} OK")
