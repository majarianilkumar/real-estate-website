#!/usr/bin/env python3
"""Generate sample construction photos, final renders and server/data/properties.json.

Everything is drawn as SVG so the repo needs no stock photos or network access.
Run:  python3 scripts/generate_sample_data.py
Replace the generated files with real photos and renders when you have them;
the JSON only stores relative image paths.
"""
import json
import math
import random
import shutil
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
IMG_DIR = ROOT / "server" / "public" / "images"
DATA_FILE = ROOT / "server" / "data" / "properties.json"

W, H = 1200, 800
GROUND = 600

# ---------------------------------------------------------------- palettes
PAL = {
    "photo": dict(sky=("#A9BCCB", "#E9EDEF"), hill="#93A59E", hill2="#7F948C",
                  dirt="#8F7C62", dirt2="#7B6A53", grass="#7C9A63", glass="#7E97A8",
                  tree=("#617D58", "#4D6A47"), sun=None),
    "day": dict(sky=("#4C97DE", "#D9EEFA"), hill="#8DB5A0", hill2="#6FA08A",
                dirt="#9A8466", dirt2="#86734F", grass="#6FA250", glass="#8EC5E6",
                tree=("#4F8A3F", "#3F7633"), sun=None),
    "dusk": dict(sky=("#27396F", "#F7B26A"), hill="#4F5D7B", hill2="#3E4B68",
                 dirt="#6E5F4D", dirt2="#5B4E3F", grass="#4C6B45", glass="#FFD27A",
                 tree=("#2F4F3A", "#264231"), sun=(860, 520, 70)),
}

STYLES = {
    "villa": dict(fh=112, pitch=95, ww=0.78, wh=0.68, wy=0.16, wall="#F1EDE4", accent="#8A5A3B",
                  roof="#3A3F46",
                  vols=[dict(x=230, w=470, n=2, roof="flat"), dict(x=670, w=300, n=1, roof="flat")]),
    "tower": dict(fh=44, pitch=40, ww=0.72, wh=0.56, wy=0.22, wall="#DCE3E9", accent="#2F4B63",
                  roof="#3A3F46",
                  vols=[dict(x=440, w=320, n=11, roof="flat"), dict(x=230, w=210, n=3, roof="flat", wall="#CBD3DA"),
                        dict(x=760, w=200, n=4, roof="flat", wall="#CBD3DA")]),
    "townhouse": dict(fh=92, pitch=70, ww=0.5, wh=0.55, wy=0.2, wall="#E9DFD0", accent="#5A4636",
                      roof="#7A3E2E",
                      vols=[dict(x=170 + i * 215, w=215, n=3, roof="gable",
                                 wall=["#E9DFD0", "#D9C9B2", "#E4D5C8", "#D3D9D0"][i]) for i in range(4)]),
    "loft": dict(fh=84, pitch=82, ww=0.66, wh=0.7, wy=0.14, wall="#B2583D", accent="#2B2B2B",
                 roof="#2F3237", vols=[dict(x=190, w=820, n=4, roof="flat")]),
    "cottage": dict(fh=100, pitch=76, ww=0.5, wh=0.55, wy=0.2, wall="#EBDFC6", accent="#4F6F52",
                    roof="#4A4F57",
                    vols=[dict(x=240, w=390, n=2, roof="gable"), dict(x=610, w=330, n=1, roof="gable")]),
}


# Simple 3D massing models (metres) used by the web 3D viewer. Replace with real models later.
MODELS = {
    "villa": dict(floorHeight=3.4, wall="#F1EDE4", accent="#8A5A3B", roof="#3A3F46", volumes=[
        dict(x=-4, z=0, w=16, d=11, floors=2, roof="flat"), dict(x=8.5, z=1, w=10, d=9, floors=1, roof="flat")]),
    "tower": dict(floorHeight=3.1, wall="#DCE3E9", accent="#2F4B63", roof="#3A3F46", volumes=[
        dict(x=0, z=0, w=12, d=12, floors=11, roof="flat"), dict(x=-10.5, z=0, w=9, d=10, floors=3, roof="flat"),
        dict(x=10, z=0, w=8, d=10, floors=4, roof="flat")]),
    "townhouse": dict(floorHeight=3.0, wall="#E9DFD0", accent="#5A4636", roof="#7A3E2E", volumes=[
        dict(x=(i - 1.5) * 6.5, z=0, w=6.5, d=11, floors=3, roof="gable",
             wall=["#E9DFD0", "#D9C9B2", "#E4D5C8", "#D3D9D0"][i]) for i in range(4)]),
    "loft": dict(floorHeight=3.4, wall="#B2583D", accent="#2B2B2B", roof="#2F3237", volumes=[
        dict(x=0, z=0, w=30, d=13, floors=4, roof="flat")]),
    "cottage": dict(floorHeight=3.2, wall="#EBDFC6", accent="#4F6F52", roof="#4A4F57", volumes=[
        dict(x=-6, z=0, w=12, d=9, floors=2, roof="gable"), dict(x=6.5, z=0.5, w=10, d=8, floors=1, roof="gable")]),
}

STAGE_NAMES = ["Site preparation", "Foundation", "Structure", "Envelope", "Finishing"]


def mix(c1, c2, t):
    a = [int(c1[i:i + 2], 16) for i in (1, 3, 5)]
    b = [int(c2[i:i + 2], 16) for i in (1, 3, 5)]
    return "#" + "".join(f"{round(a[i] + (b[i] - a[i]) * t):02x}" for i in range(3))


def R(x, y, w, h, fill, extra=""):
    return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{fill}" {extra}/>'


def P(points, fill, extra=""):
    pts = " ".join(f"{x:.1f},{y:.1f}" for x, y in points)
    return f'<polygon points="{pts}" fill="{fill}" {extra}/>'


def L(x1, y1, x2, y2, stroke, sw=1.5, extra=""):
    return (f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" '
            f'stroke="{stroke}" stroke-width="{sw}" {extra}/>')


# ---------------------------------------------------------------- scenery
def sky(o, pal, mode):
    o.append(f'<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">'
             f'<stop offset="0" stop-color="{pal["sky"][0]}"/><stop offset="1" stop-color="{pal["sky"][1]}"/>'
             f'</linearGradient>'
             f'<radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stop-color="#000" stop-opacity="0"/>'
             f'<stop offset="1" stop-color="#000" stop-opacity="{0.22 if mode == "photo" else 0.1}"/></radialGradient></defs>')
    o.append(f'<rect width="{W}" height="{GROUND + 60}" fill="url(#sky)"/>')
    if pal["sun"]:
        sx, sy, sr = pal["sun"]
        o.append(f'<circle cx="{sx}" cy="{sy}" r="{sr * 2.2}" fill="#FFD9A0" opacity="0.25"/>')
        o.append(f'<circle cx="{sx}" cy="{sy}" r="{sr}" fill="#FFE8B8"/>')
    rnd = random.Random(7)
    for _ in range(6):
        cx, cy = rnd.randint(60, 1140), rnd.randint(50, 260)
        s = rnd.uniform(0.7, 1.4)
        op = 0.55 if mode == "photo" else 0.8
        col = "#FFFFFF" if mode != "dusk" else "#F8C9A0"
        for dx, dy, rx, ry in [(0, 0, 70, 18), (-40, 6, 45, 14), (45, 8, 50, 13), (10, -10, 40, 14)]:
            o.append(f'<ellipse cx="{cx + dx * s:.0f}" cy="{cy + dy * s:.0f}" rx="{rx * s:.0f}" ry="{ry * s:.0f}" '
                     f'fill="{col}" opacity="{op * 0.7:.2f}"/>')


def hills(o, pal):
    o.append(f'<path d="M0 {GROUND - 40} C 150 {GROUND - 120}, 300 {GROUND - 110}, 450 {GROUND - 60} '
             f'S 800 {GROUND - 130}, 1000 {GROUND - 70} S 1150 {GROUND - 90}, 1200 {GROUND - 60} '
             f'L1200 {GROUND} L0 {GROUND} Z" fill="{pal["hill"]}"/>')
    o.append(f'<path d="M0 {GROUND - 15} C 200 {GROUND - 60}, 380 {GROUND - 40}, 560 {GROUND - 20} '
             f'S 900 {GROUND - 70}, 1200 {GROUND - 25} L1200 {GROUND} L0 {GROUND} Z" fill="{pal["hill2"]}"/>')


def ground(o, pal, stage, frac, mode):
    if mode == "photo":
        green = 0.0 if stage < 4 else 0.25 + 0.6 * frac
        base = mix(pal["dirt"], pal["grass"], green)
        base2 = mix(pal["dirt2"], pal["grass"], green * 0.8)
    else:
        base, base2 = pal["grass"], mix(pal["grass"], "#000000", 0.12)
    o.append(f'<defs><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{base}"/>'
             f'<stop offset="1" stop-color="{base2}"/></linearGradient></defs>')
    o.append(R(0, GROUND, W, H - GROUND, "url(#gr)"))
    rnd = random.Random(stage * 10 + 3)
    if mode == "photo":
        for _ in range(70):
            x, y = rnd.randint(0, W), rnd.randint(GROUND + 6, H - 4)
            o.append(f'<ellipse cx="{x}" cy="{y}" rx="{rnd.randint(6, 26)}" ry="{rnd.randint(2, 5)}" '
                     f'fill="{base2}" opacity="0.5"/>')
        if stage <= 1:
            o.append(f'<ellipse cx="320" cy="{GROUND + 90}" rx="90" ry="12" fill="#6B8CA3" opacity="0.45"/>')
    else:
        o.append(f'<path d="M520 {H} L560 {GROUND + 20} L700 {GROUND + 20} L820 {H} Z" fill="#CDBFA6" opacity="0.9"/>')


def tree(o, x, y, s, pal):
    o.append(R(x - 3 * s, y - 30 * s, 6 * s, 30 * s, "#5A4636"))
    for dx, dy, r, c in [(0, -52, 30, pal["tree"][0]), (-18, -38, 22, pal["tree"][1]), (18, -40, 24, pal["tree"][1])]:
        o.append(f'<circle cx="{x + dx * s:.0f}" cy="{y + dy * s:.0f}" r="{r * s:.0f}" fill="{c}"/>')


def landscaping(o, pal, frac, style_key):
    spots = [(110, GROUND + 6, 1.5), (1090, GROUND + 4, 1.6), (60, GROUND + 60, 1.1), (1140, GROUND + 70, 1.2),
             (330, GROUND + 90, 0.7), (950, GROUND + 100, 0.7), (180, GROUND + 15, 1.0), (1010, GROUND + 14, 1.0)]
    n = max(2, round(len(spots) * frac))
    for x, y, s in spots[:n]:
        tree(o, x, y, s, pal)
    for i in range(int(14 * frac)):
        x = 120 + i * 70
        o.append(f'<ellipse cx="{x}" cy="{GROUND + 18}" rx="22" ry="11" fill="{pal["tree"][i % 2]}"/>')


def crane(o, x, top):
    c = "#F2B705"
    o.append(R(x - 7, top, 14, GROUND - top, c))
    for yy in range(int(top), GROUND, 28):
        o.append(L(x - 7, yy, x + 7, yy + 28, "#B88A00", 1.5))
        o.append(L(x + 7, yy, x - 7, yy + 28, "#B88A00", 1.5))
    o.append(R(x - 120, top - 12, 470, 12, c))
    o.append(R(x - 120, top - 12, 60, 12, "#6B6F75"))
    o.append(P([(x - 7, top - 12), (x + 7, top - 12), (x, top - 70)], c))
    o.append(L(x, top - 70, x + 340, top - 12, "#2B2B2B", 1))
    o.append(L(x, top - 70, x - 115, top - 12, "#2B2B2B", 1))
    o.append(R(x + 10, top - 34, 24, 22, "#E8E8E8"))
    hx = x + 240
    o.append(L(hx, top, hx, top + 110, "#2B2B2B", 1.5))
    o.append(R(hx - 8, top + 110, 16, 10, "#2B2B2B"))


def excavator(o, x, y):
    o.append(f'<rect x="{x}" y="{y + 38}" width="150" height="22" rx="11" fill="#2B2E33"/>')
    o.append(R(x + 10, y + 8, 110, 34, "#F2B705"))
    o.append(R(x + 14, y - 22, 52, 32, "#F2B705"))
    o.append(R(x + 20, y - 17, 38, 20, "#BFD9E8"))
    o.append(f'<polyline points="{x + 100},{y + 14} {x + 190},{y - 40} {x + 235},{y + 20}" fill="none" stroke="#E0A800" stroke-width="9" stroke-linejoin="round"/>')
    o.append(P([(x + 225, y + 14), (x + 262, y + 14), (x + 252, y + 42), (x + 232, y + 42)], "#3A3D42"))


def dirt_mounds(o, pal):
    o.append(P([(60, GROUND + 4), (150, GROUND - 44), (260, GROUND + 4)], pal["dirt2"]))
    o.append(P([(900, GROUND + 4), (1010, GROUND - 56), (1150, GROUND + 4)], pal["dirt"]))


def fence(o, mode):
    if mode != "photo":
        return
    y0, y1 = GROUND + 64, GROUND + 138
    o.append(R(0, y0, W, y1 - y0, "#E8590C", 'opacity="0.10"'))
    for x in range(0, W + 1, 22):
        o.append(L(x, y0, x, y1, "#C75A1B", 0.9, 'opacity="0.55"'))
    for yy in range(y0, y1 + 1, 18):
        o.append(L(0, yy, W, yy, "#C75A1B", 0.9, 'opacity="0.55"'))
    for x in range(30, W, 180):
        o.append(R(x - 3, y0 - 8, 6, y1 - y0 + 18, "#4A4F57"))
    o.append(R(0, y0 - 8, W, 5, "#4A4F57"))


def lumber_pile(o):
    for i in range(5):
        o.append(R(950, GROUND + 28 - i * 8, 150, 7, "#C9A36A" if i % 2 else "#B98F57"))


# ---------------------------------------------------------------- building
def draw_volume(o, st, v, stage, frac, mode, pal):
    fh, n, x, w = st["fh"], v["n"], v["x"], v["w"]
    wall = v.get("wall", st["wall"])
    accent, roofc = st["accent"], st["roof"]
    top = GROUND - n * fh
    bays = max(2, round(w / st["pitch"]))
    bw = w / bays
    gable = v["roof"] == "gable"
    rh = w * 0.2 if gable else 0
    concrete, concrete_d = "#A7A39B", "#8D8982"

    if stage == 0:
        return
    o.append(R(x - 10, GROUND - 6, w + 20, 14, "#9A9A96"))
    o.append(R(x - 10, GROUND - 6, w + 20, 3, "#B8B8B4"))
    if stage == 1:
        for i in range(int(w / 26) + 1):
            xx = x + i * 26
            o.append(L(xx, GROUND - 6, xx, GROUND - 46, "#6B4E3A", 2))
        for j in (0, 1):
            o.append(L(x, GROUND - 22 - j * 14, x + w, GROUND - 22 - j * 14, "#6B4E3A", 1.2))
        return

    frame_n = max(1, math.ceil(n * frac)) if stage == 2 else n
    wall_n = 0 if stage == 2 else (max(1, math.ceil(n * frac)) if stage == 3 else n)

    for i in range(bays + 1):
        o.append(R(x + i * bw - 4, GROUND - frame_n * fh, 8, frame_n * fh, concrete))
    for k in range(1, frame_n + 1):
        o.append(R(x - 4, GROUND - k * fh - 4, w + 8, 8, concrete_d))
    if stage == 2 and frame_n < n:
        ytop = GROUND - frame_n * fh
        for i in range(bays + 1):
            xx = x + i * bw
            o.append(L(xx - 3, ytop - 4, xx - 3, ytop - 34, "#6B4E3A", 1.6))
            o.append(L(xx + 3, ytop - 4, xx + 3, ytop - 34, "#6B4E3A", 1.6))
        for i in range(0, bays):
            xx = x + i * bw + bw / 2
            o.append(L(xx - bw / 2 + 8, ytop - 4, xx + bw / 2 - 8, ytop + 18, "#C9A36A", 2))

    glass = pal["glass"]
    for k in range(wall_n):
        y = GROUND - (k + 1) * fh
        o.append(R(x, y, w, fh, wall))
        o.append(R(x, y + fh - 3, w, 3, mix(wall, "#000000", 0.16)))
        for b in range(bays):
            wx = x + b * bw + bw * (1 - st["ww"]) / 2
            wwid, wh, wy = bw * st["ww"], fh * st["wh"], y + fh * st["wy"]
            if stage == 3:
                o.append(R(wx, wy, wwid, wh, "#39424A", 'opacity="0.92"'))
                o.append(R(wx - 2, wy - 2, wwid + 4, 3, "#E7E1D2"))
            else:
                night = mode == "dusk" and (b + k) % 3 != 1
                fill = "#FFD27A" if night else glass
                o.append(R(wx - 2, wy - 2, wwid + 4, wh + 4, accent))
                o.append(R(wx, wy, wwid, wh, fill))
                if not night:
                    o.append(P([(wx + wwid * 0.15, wy + wh), (wx + wwid * 0.55, wy), (wx + wwid * 0.8, wy),
                                (wx + wwid * 0.4, wy + wh)], "#FFFFFF", 'opacity="0.28"'))
                o.append(L(wx + wwid / 2, wy, wx + wwid / 2, wy + wh, accent, 1.5))
        if stage == 4 and (st is STYLES["villa"] or st is STYLES["tower"]):
            o.append(R(x - 4, y - 2, w + 8, 6, accent, 'opacity="0.9"'))

    if stage == 4 and wall_n == n and st is STYLES["villa"]:
        o.append(R(x + w * 0.6, top, w * 0.18, n * fh, accent, 'opacity="0.95"'))
    if stage == 4 and wall_n == n:
        o.append(R(x + bw * 0.15, GROUND - fh * 0.62, bw * 0.55, fh * 0.62, mix(accent, "#000000", 0.2)))

    complete_walls = wall_n == n
    if gable and complete_walls:
        o.append(P([(x, top), (x + w / 2, top - rh), (x + w, top)], wall))
        if stage == 3:
            o.append(P([(x - 12, top + 4), (x + w / 2, top - rh - 8), (x + w + 12, top + 4)], "#B58B5A"))
            for i in range(1, 6):
                yy = top - rh * i / 6
                o.append(L(x - 12 + i * (w / 2 + 12) / 6, yy, x + w + 12 - i * (w / 2 + 12) / 6, yy, "#8E6A40", 1.2))
        else:
            o.append(P([(x - 14, top + 6), (x + w / 2, top - rh - 10), (x + w + 14, top + 6)], roofc))
            o.append(P([(x + w / 2, top - rh - 10), (x + w + 14, top + 6), (x + w + 4, top + 6),
                        (x + w / 2, top - rh)], mix(roofc, "#000000", 0.18)))
            if st is STYLES["cottage"]:
                o.append(P([(x + w * 0.55, top - rh * 0.45), (x + w * 0.9, top - rh * 0.05),
                            (x + w * 0.9, top + 2), (x + w * 0.55, top - rh * 0.4)], "#1D3557"))
                for i in range(1, 4):
                    xx = x + w * 0.55 + i * w * 0.35 / 4
                    o.append(L(xx, top - rh * 0.45 + (xx - x - w * 0.55) * 0.14, xx, top - rh * 0.42 + 8, "#8FB3D9", 1))
    elif not gable and complete_walls:
        o.append(R(x - 8, top - 12, w + 16, 14, roofc if stage == 4 else concrete_d))
        if stage == 4 and st is STYLES["tower"] and n >= 10:
            o.append(R(x + w * 0.35, top - 38, w * 0.3, 26, "#9AA3AB"))
        if st is STYLES["loft"]:
            o.append(R(x + w * 0.82, top - 120, 42, 120, "#8A3F2B"))
            o.append(R(x + w * 0.82 - 4, top - 126, 50, 8, "#2F3237"))

    if stage == 3 and wall_n > 0:
        sy = GROUND - wall_n * fh - fh * 0.3
        o.append(R(x - 12, sy, w + 24, GROUND - sy, "#4C8A4C", 'opacity="0.16"'))
        xx = x - 12
        while xx <= x + w + 12:
            o.append(L(xx, sy, xx, GROUND, "#707882", 1.6, 'opacity="0.9"'))
            xx += 38
        yy = GROUND
        while yy >= sy:
            o.append(L(x - 12, yy, x + w + 12, yy, "#707882", 1.6, 'opacity="0.9"'))
            yy -= fh / 2
    elif stage == 4 and frac < 0.999:
        sw = (w + 24) * (1 - frac)
        sy = top - 10
        o.append(R(x - 12, sy, sw, GROUND - sy, "#4C8A4C", 'opacity="0.14"'))
        xx = x - 12
        while xx <= x - 12 + sw:
            o.append(L(xx, sy, xx, GROUND, "#707882", 1.6, 'opacity="0.9"'))
            xx += 38
        yy = GROUND
        while yy >= sy:
            o.append(L(x - 12, yy, x - 12 + sw, yy, "#707882", 1.6, 'opacity="0.9"'))
            yy -= fh / 2


def stamp(o, mode, label):
    if mode == "photo":
        o.append(R(0, H - 38, 520, 38, "#000000", 'opacity="0.55"'))
        o.append(f'<text x="16" y="{H - 14}" font-family="ui-monospace,Menlo,Consolas,monospace" font-size="17" '
                 f'fill="#FFFFFF">{label}</text>')
        o.append(f'<text x="{W - 16}" y="30" text-anchor="end" font-family="ui-monospace,Menlo,Consolas,monospace" '
                 f'font-size="15" fill="#FFFFFF" opacity="0.8">SAMPLE IMAGE</text>')
    else:
        o.append(R(W - 370, H - 38, 370, 38, "#000000", 'opacity="0.45"'))
        o.append(f'<text x="{W - 14}" y="{H - 14}" text-anchor="end" font-family="ui-monospace,Menlo,Consolas,monospace" '
                 f'font-size="15" fill="#FFFFFF">{label}</text>')


def build_scene(style_key, stage, frac, mode, label):
    st = STYLES[style_key]
    pal = PAL[mode]
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">']
    sky(o, pal, mode)
    hills(o, pal)
    ground(o, pal, stage, frac, mode)
    max_h = max(v["n"] * st["fh"] for v in st["vols"])
    if mode == "photo":
        if stage == 0:
            dirt_mounds(o, pal)
            excavator(o, 560, GROUND + 18)
        if stage in (2, 3):
            crane(o, 1090 if style_key != "cottage" else 160, GROUND - max_h - 70)
        if stage <= 1:
            lumber_pile(o)
    for v in st["vols"]:
        draw_volume(o, st, v, stage, frac, mode, pal)
    if mode != "photo":
        landscaping(o, pal, 1.0, style_key)
    elif stage == 4:
        landscaping(o, pal, frac * 0.8, style_key)
    fence(o, mode)
    if mode == "dusk":
        o.append(R(0, 0, W, H, "#F28C28", 'opacity="0.07"'))
    o.append(f'<rect width="{W}" height="{H}" fill="url(#vig)"/>')
    stamp(o, mode, label)
    o.append("</svg>")
    return "\n".join(o)


# ---------------------------------------------------------------- data
PROPS = [
    dict(slug="lakeview-villas", name="Lakeview Villas", style="villa", type="Villa", city="Starnberg",
         region="Bavaria", developer="Alpenhaus Bau", area=285, beds=4, baths=3, floors=2, units=6, reserved=4,
         priceFrom=1450000, priceTo=1890000, budget=7200000, overrun=2.1, start="2026-02-09", eta="2027-07-15",
         description="Six architect-designed lakeside villas with large glazed fronts, timber accents and private "
                     "jetty access. Passive-house standard with ground-source heat pumps.",
         photos=[(0, 1, "2026-02-20"), (1, 1, "2026-04-02"), (2, .5, "2026-06-12"), (2, 1, "2026-08-05"),
                 (3, .5, "2026-10-14"), (3, .9, "2026-12-05")]),
    dict(slug="harbor-tower", name="Harbor Tower", style="tower", type="Apartment tower", city="Hamburg",
         region="HafenCity", developer="Nordkai Development", area=78, beds=2, baths=2, floors=11, units=84,
         reserved=51, priceFrom=420000, priceTo=1190000, budget=62000000, overrun=4.6, start="2025-11-03",
         eta="2027-10-01",
         description="An 11-storey waterfront tower with a landscaped podium, co-working lounge and rooftop terrace. "
                     "84 apartments from compact one-beds to sky penthouses.",
         photos=[(0, 1, "2025-11-20"), (1, 1, "2026-01-28"), (2, .3, "2026-04-15"), (2, .7, "2026-07-02"),
                 (2, 1, "2026-09-10"), (3, .35, "2026-12-03")]),
    dict(slug="maple-row-townhomes", name="Maple Row Townhomes", style="townhouse", type="Townhouse",
         city="Munich", region="Messestadt Riem", developer="Isar Wohnbau", area=164, beds=4, baths=3, floors=3,
         units=12, reserved=9, priceFrom=690000, priceTo=820000, budget=9600000, overrun=1.4, start="2026-01-12",
         eta="2027-03-31",
         description="Twelve family townhouses around a shared green courtyard. Three floors, private garden "
                     "and EV-ready parking, a short walk from the tram.",
         photos=[(0, 1, "2026-01-26"), (1, 1, "2026-03-09"), (2, 1, "2026-05-18"), (3, .5, "2026-07-30"),
                 (3, 1, "2026-09-24"), (4, .4, "2026-12-09")]),
    dict(slug="riverside-lofts", name="Riverside Lofts", style="loft", type="Mixed-use", city="Berlin",
         region="Rummelsburg", developer="Spree Urban", area=96, beds=2, baths=1, floors=4, units=28, reserved=11,
         priceFrom=510000, priceTo=960000, budget=21000000, overrun=0.0, start="2026-09-14", eta="2028-04-30",
         description="A brick-clad conversion and extension of a former river warehouse: 28 lofts above ground-floor "
                     "studios and a cafe, with double-height ceilings.",
         photos=[(0, .5, "2026-09-22"), (0, 1, "2026-10-20"), (1, 1, "2026-12-08")]),
    dict(slug="pine-hill-cottages", name="Pine Hill Cottages", style="cottage", type="Eco cottage",
         city="Freiburg", region="Black Forest edge", developer="Schwarzwald Eco Homes", area=132, beds=3, baths=2,
         floors=2, units=8, reserved=6, priceFrom=640000, priceTo=745000, budget=5600000, overrun=2.9,
         start="2026-03-02", eta="2027-02-28",
         description="Eight timber-frame cottages with rooftop solar, rainwater harvesting and a shared "
                     "forest-garden. Built to KfW 40 energy standard.",
         photos=[(0, 1, "2026-03-10"), (1, 1, "2026-05-06"), (2, 1, "2026-07-14"), (3, 1, "2026-09-30"),
                 (4, .5, "2026-11-20"), (4, .75, "2026-12-10")]),
]

CATEGORIES = [("Land and permits", .12), ("Foundation and structure", .24), ("Envelope", .20),
              ("Building services (MEP)", .16), ("Interior finishing", .17), ("Landscaping and external", .04),
              ("Contingency", .07)]
# progress window in which each category gets spent: (start %, end %)
WINDOWS = [(0, 8), (5, 50), (40, 85), (50, 90), (65, 100), (85, 100), (0, 100)]


def progress_of(stage, frac):
    return round({0: 2 + 3 * frac, 1: 10 + 6 * frac, 2: 16 + 28 * frac, 3: 44 + 36 * frac, 4: 80 + 20 * frac}[stage])


def caption(style_key, stage, frac):
    n = max(v["n"] for v in STYLES[style_key]["vols"])
    if stage == 0:
        return "Site cleared, excavation under way" if frac < 1 else "Excavation complete, drainage laid"
    if stage == 1:
        return "Foundation slab poured, column rebar in place"
    if stage == 2:
        return f"Structural frame rising, floor {max(1, math.ceil(n * frac))} of {n}" if frac < 1 else \
            "Frame topped out"
    if stage == 3:
        return "Walls going up, scaffolding in place" if frac < 1 else "Roof closed, window openings framed"
    return "Windows fitted, facade finishing" if frac < 1 else "Handover snagging"


def fmt_date(iso):
    d = date.fromisoformat(iso)
    return d.strftime("%Y-%m-%d")


def main():
    if IMG_DIR.exists():
        shutil.rmtree(IMG_DIR)
    IMG_DIR.mkdir(parents=True)
    out = []
    for p in PROPS:
        d = IMG_DIR / p["slug"]
        d.mkdir()
        photos = []
        for i, (stage, frac, day) in enumerate(p["photos"], 1):
            label = f"SITE CAM {i:02d}  |  {fmt_date(day)}  08:{10 + i * 7:02d}"
            (d / f"photo-{i}.svg").write_text(build_scene(p["style"], stage, frac, "photo", label))
            photos.append(dict(id=f"photo-{i}", date=day, stage=STAGE_NAMES[stage],
                               caption=caption(p["style"], stage, frac), url=f"images/{p['slug']}/photo-{i}.svg"))
        renders = []
        for i, (mode, title) in enumerate([("day", "Street view, daytime"), ("dusk", "Evening view")], 1):
            (d / f"render-{i}.svg").write_text(
                build_scene(p["style"], 4, 1, mode, "ARTIST'S IMPRESSION  |  SAMPLE"))
            renders.append(dict(id=f"render-{i}", title=title, url=f"images/{p['slug']}/render-{i}.svg"))

        last_stage, last_frac, _ = p["photos"][-1]
        progress = progress_of(last_stage, last_frac)
        budget = p["budget"]
        cats = []
        for (name, share), (a, b) in zip(CATEGORIES, WINDOWS):
            cb = round(budget * share, -3)
            done = min(1.0, max(0.0, (progress - a) / (b - a)))
            if name == "Contingency":
                done = 0.35 * progress / 100
            cats.append(dict(name=name, budget=cb, spent=round(cb * done, -3)))
        budget = sum(c["budget"] for c in cats)
        spent = sum(c["spent"] for c in cats)
        forecast = round(budget * (1 + p["overrun"] / 100), -3)

        thresholds = [(0, "Permit granted and site set up"), (5, "Groundbreaking"), (16, "Foundation complete"),
                      (44, "Structure topped out"), (80, "Weathertight envelope"), (95, "Interior finishing"),
                      (100, "Handover")]
        t0, t1 = date.fromisoformat(p["start"]).toordinal(), date.fromisoformat(p["eta"]).toordinal()
        milestones = []
        for th, title in thresholds:
            dt = date.fromordinal(round(t0 + (t1 - t0) * th / 100))
            milestones.append(dict(title=title, date=dt.isoformat(), done=progress >= th and th < 100))

        out.append(dict(
            id=p["slug"], slug=p["slug"], name=p["name"], type=p["type"], developer=p["developer"],
            location=dict(city=p["city"], region=p["region"], country="Germany"),
            status=STAGE_NAMES[last_stage], progress=progress, description=p["description"],
            startDate=p["start"], estimatedCompletion=p["eta"],
            specs=dict(areaSqm=p["area"], bedrooms=p["beds"], bathrooms=p["baths"], floors=p["floors"]),
            sales=dict(units=p["units"], reserved=p["reserved"], priceFrom=p["priceFrom"], priceTo=p["priceTo"]),
            costs=dict(currency="EUR", budget=budget, spent=spent, forecast=forecast, categories=cats),
            milestones=milestones, photos=photos, renders=renders, model=MODELS[p["style"]],
        ))
    DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
    DATA_FILE.write_text(json.dumps(out, indent=2) + "\n")
    print(f"wrote {len(out)} properties, {sum(len(x['photos']) + len(x['renders']) for x in out)} images")


if __name__ == "__main__":
    main()
