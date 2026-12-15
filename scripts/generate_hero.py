#!/usr/bin/env python3
"""Draws the home-page hero image (an original sample illustration) to server/public/images/hero.svg.

A close-up of a white, stacked-volume building with glazing, louvres and a tower crane
against a blue sky. Pure SVG, no dependencies.
"""
from pathlib import Path

W, H = 1600, 1000
out = []


def add(s):
    out.append(s)


def rect(x, y, w, h, fill, extra=""):
    add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" {extra}/>')


def poly(pts, fill, extra=""):
    add(f'<polygon points="{" ".join(f"{x},{y}" for x, y in pts)}" fill="{fill}" {extra}/>')


add(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" preserveAspectRatio="xMidYMid slice">')
add(
    """<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E5C93"/><stop offset="0.6" stop-color="#2F8FC8"/><stop offset="1" stop-color="#7FC0E4"/></linearGradient>
<linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1B2C3A"/><stop offset="0.55" stop-color="#2D4A60"/><stop offset="1" stop-color="#15222D"/></linearGradient>
<linearGradient id="shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#DCE3EA"/></linearGradient>
<linearGradient id="under" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C5CED8"/><stop offset="1" stop-color="#9AA7B4"/></linearGradient>
<pattern id="louvre" width="10" height="14" patternUnits="userSpaceOnUse"><rect width="10" height="14" fill="#E9EDF1"/><rect y="9" width="10" height="5" fill="#BFC8D2"/></pattern>
</defs>"""
)
rect(0, 0, W, H, "url(#sky)")

# soft clouds
for cx, cy, rx, ry, o in [(1180, 150, 220, 34, 0.35), (1290, 176, 150, 24, 0.3), (210, 120, 170, 26, 0.22)]:
    add(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#fff" opacity="{o}"/>')

# tower crane (behind building, right side)
cx = 1330
rect(cx, 160, 16, 840, "#F2A31B")
for y in range(180, 1000, 44):
    add(f'<path d="M{cx} {y} L{cx+16} {y+44} M{cx+16} {y} L{cx} {y+44}" stroke="#C9820A" stroke-width="3"/>')
rect(cx - 520, 160, 700, 14, "#F2A31B")
rect(cx - 520, 160, 700, 4, "#C9820A")
add(f'<path d="M{cx-520} 174 L{cx-300} 190 L{cx+120} 174" fill="none" stroke="#C9820A" stroke-width="3"/>')
rect(cx - 8, 120, 32, 40, "#F2A31B")
add(f'<path d="M{cx+8} 120 L{cx-520} 160 M{cx+8} 120 L{cx+170} 160" stroke="#555" stroke-width="2"/>')
rect(cx + 170, 160, 40, 30, "#555")
add(f'<line x1="{cx-380}" y1="174" x2="{cx-380}" y2="330" stroke="#222" stroke-width="3"/>')
rect(cx - 400, 330, 40, 26, "#333")

# back volume (upper right, set back)
poly([(700, 300), (1180, 300), (1180, 640), (700, 640)], "url(#shade)")
rect(700, 300, 480, 18, "#F7F9FB")
# louvre cladding panel on back volume
rect(930, 330, 250, 310, "url(#louvre)")
# big glazed opening on back volume
rect(740, 350, 170, 250, "url(#glass)")
rect(740, 350, 170, 250, "none", 'stroke="#EEF2F6" stroke-width="8"')
add('<line x1="825" y1="350" x2="825" y2="600" stroke="#EEF2F6" stroke-width="6"/>')
add('<rect x="748" y="358" width="28" height="234" fill="#fff" opacity="0.18"/>')

# cantilevered balcony slab (mid)
poly([(560, 640), (1180, 640), (1180, 690), (560, 690)], "#F4F6F8")
rect(560, 690, 620, 12, "#B8C2CC")

# main front volume (left, tall)
poly([(180, 220), (700, 220), (700, 760), (180, 760)], "url(#shade)")
rect(180, 220, 520, 22, "#FFFFFF")
rect(180, 242, 520, 6, "#C8D0D8")
# window with curtain
rect(250, 290, 190, 330, "url(#glass)")
rect(250, 290, 190, 330, "none", 'stroke="#EEF2F6" stroke-width="10"')
add('<line x1="345" y1="290" x2="345" y2="620" stroke="#EEF2F6" stroke-width="7"/>')
add('<path d="M262 300 Q290 460 268 612 L300 612 Q316 450 300 300Z" fill="#E8E2D6" opacity="0.85"/>')
add('<rect x="258" y="298" width="36" height="320" fill="#fff" opacity="0.12"/>')
# small slit window
rect(500, 330, 70, 150, "url(#glass)")
rect(500, 330, 70, 150, "none", 'stroke="#EEF2F6" stroke-width="8"')
# horizontal louvres at base
rect(180, 640, 520, 120, "url(#louvre)")

# foreground low volume with terrace
poly([(60, 700), (860, 700), (860, 900), (60, 900)], "url(#shade)")
rect(60, 700, 800, 18, "#FFFFFF")
rect(60, 718, 800, 5, "#C0C9D2")
rect(120, 760, 330, 120, "url(#glass)")
rect(120, 760, 330, 120, "none", 'stroke="#EEF2F6" stroke-width="9"')
add('<line x1="285" y1="760" x2="285" y2="880" stroke="#EEF2F6" stroke-width="6"/>')
rect(500, 760, 330, 140, "url(#louvre)")

# scaffolding on the right (still under construction)
sx, sy, sw, sh = 1010, 320, 190, 380
for i in range(0, 5):
    x = sx + i * (sw / 4)
    add(f'<line x1="{x}" y1="{sy}" x2="{x}" y2="{sy+sh}" stroke="#2A3440" stroke-width="5"/>')
for j in range(0, 4):
    y = sy + j * (sh / 3)
    add(f'<line x1="{sx}" y1="{y}" x2="{sx+sw}" y2="{y}" stroke="#2A3440" stroke-width="5"/>')
    if j < 3:
        add(f'<line x1="{sx}" y1="{y}" x2="{sx+sw}" y2="{y+sh/3}" stroke="#2A3440" stroke-width="2.5" opacity="0.75"/>')
for j in range(1, 4):
    y = sy + j * (sh / 3)
    rect(sx - 4, y - 5, sw + 8, 8, "#B9894A")
# green netting
rect(sx, sy, sw, sh, "#6FAE5A", 'opacity="0.18"')

# ground / plinth
rect(0, 900, W, 100, "url(#under)")
rect(0, 900, W, 6, "#7C8996")
add('<ellipse cx="800" cy="975" rx="900" ry="40" fill="#000" opacity="0.07"/>')

# gentle vignette
add(f'<rect width="{W}" height="{H}" fill="#000" opacity="0.06"/>')
add("</svg>")

target = Path(__file__).resolve().parent.parent / "server" / "public" / "images" / "hero.svg"
target.write_text("\n".join(out), encoding="utf-8")
print(f"wrote {target}")
