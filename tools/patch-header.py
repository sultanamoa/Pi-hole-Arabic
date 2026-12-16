#!/usr/bin/env python3
"""Patch Pi-hole web v6 scripts/lua/header.lp for the SOC UI overlay.

usage: patch-header.py <upstream header.lp> <output header.lp> [--check]
Exit 0 on success, 1 when an anchor is missing (unsupported web version), 2 on usage error.
Idempotent: running on an already patched file yields identical output.
"""
import re, sys

BEGIN, END = "<!-- SOC-UI BEGIN -->", "<!-- SOC-UI END -->"
OFF_OPEN = "<? if false then --[[SOC-UI THEME-OFF]] ?>"
OFF_CLOSE = "<? end --[[SOC-UI THEME-OFF-END]] ?>"
V = "<?=pihole.fileversion('%s')?>"

BLOCK = "\n".join([
    BEGIN,
    '    <link rel="stylesheet" href="%s">' % (V % "soc/fonts/fonts.css"),
    '    <link rel="stylesheet" href="%s">' % (V % "soc/css/soc.css"),
    '    <meta name="soc-server-theme" content="<?=theme.name?>">',
    '    <meta name="soc-lcars" content="%s|%s|%s">' % (V % "vendor/fonts/ubuntu-mono/ubuntu-mono.css", V % "vendor/fonts/antonio/antonio.css", V % "style/themes/lcars.css"),
    '    <script src="%s"></script>' % (V % "soc/js/boot.js"),
    '    <script defer src="%s"></script>' % (V % "soc/i18n/ar.js"),
    '    <script defer src="%s"></script>' % (V % "soc/js/i18n.js"),
    '    <script defer src="%s"></script>' % (V % "soc/js/shell.js"),
    '    <script defer src="%s"></script>' % (V % "soc/js/dashboard.js"),
    END,
]) + "\n"

ANCHOR_CSS = re.compile(r"^[ \t]*<link rel=\"stylesheet\" href=\"<\?=pihole\.fileversion\('style/pi-hole\.css'\)\?>\">[ \t]*\n", re.M)
ANCHOR_THEME_START = '    <? if theme.name == "default-auto" then ?>' if False else '<? if theme.name == "default-auto" then ?>'
ANCHOR_NOSCRIPT = "<noscript><link rel=\"stylesheet\" href=\"<?=pihole.fileversion('vendor/js-warn/js-warn.css')?>\"></noscript>"
ANCHORS = ["<!-- Theme styles (<?= theme.name ?>) -->", "pihole.fileversion('scripts/js/utils.js')", "<html lang=\"en\">", "<meta name=\"csrf-token\""]


def fail(msg):
    print("patch-header: " + msg, file=sys.stderr)
    sys.exit(1)


def patch(text):
    for a in ANCHORS + [ANCHOR_THEME_START, ANCHOR_NOSCRIPT]:
        if a not in text:
            fail("anchor not found: %r" % a)
    m = ANCHOR_CSS.search(text)
    if not m:
        fail("anchor not found: pi-hole.css <link>")
    # 1. disable the Pi-hole theme stylesheet block (keep pi-hole.css)
    if "SOC-UI THEME-OFF" not in text:
        s = text.index(ANCHOR_THEME_START)
        e = text.index(ANCHOR_NOSCRIPT)
        if s > e or s < m.end():
            fail("unexpected header layout (theme block position)")
        seg = text[s:e]
        if not seg.rstrip().endswith("<? end ?>"):
            fail("theme block does not end with <? end ?>")
        tail = seg[len(seg.rstrip()):]
        text = text[:s] + OFF_OPEN + "\n    " + seg.rstrip() + "\n" + OFF_CLOSE + tail + text[e:]
    # 2. (re)place the SOC block right after pi-hole.css
    if BEGIN in text:
        if END not in text or text.index(END) < text.index(BEGIN):
            fail("corrupt SOC markers")
        s = text.index(BEGIN)
        e = text.index(END) + len(END)
        if text[e:e + 1] == "\n":
            e += 1
        text = text[:s] + BLOCK + text[e:]
    else:
        m = ANCHOR_CSS.search(text)
        text = text[:m.end()] + BLOCK + text[m.end():]
    return text


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) != 2:
        print(__doc__, file=sys.stderr)
        sys.exit(2)
    src = open(args[0], encoding="utf-8").read()
    out = patch(src)
    if patch(out) != out:
        fail("not idempotent (internal error)")
    if "--check" not in sys.argv:
        open(args[1], "w", encoding="utf-8").write(out)
    print("patch-header: OK (%s)" % args[1])


main()
