"""Validate Crispwit palette D: WCAG contrast + CIEDE2000 separation of game states
under normal vision and Machado 2009 (severity 1.0) colour-vision simulations.
Reads src/styles/tokens.json. Usage: python3 scripts/validate-palette.py"""
import json, math, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
T = json.loads((ROOT / "src/styles/tokens.json").read_text())

def hex2rgb(h): h = h.lstrip("#"); return [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
def lin(c): return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
def unlin(c): c = min(max(c, 0), 1); return 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055
def lum(h): r, g, b = map(lin, hex2rgb(h)); return 0.2126 * r + 0.7152 * g + 0.0722 * b
def contrast(a, b): la, lb = sorted((lum(a), lum(b)), reverse=True); return (la + 0.05) / (lb + 0.05)

MACHADO = {
    "protan": [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
    "deutan": [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
    "tritan": [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]],
}
def simulate(h, kind):
    if kind == "normal": return hex2rgb(h)
    v = [lin(c) for c in hex2rgb(h)]
    m = MACHADO[kind]
    return [unlin(sum(m[i][j] * v[j] for j in range(3))) for i in range(3)]

def lab(rgb):
    r, g, b = map(lin, rgb)
    x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047
    y = 0.2126 * r + 0.7152 * g + 0.0722 * b
    z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883
    f = lambda t: t ** (1 / 3) if t > 216 / 24389 else (24389 / 27 * t + 16) / 116
    return 116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))

def de2000(l1, l2):
    L1, a1, b1 = l1; L2, a2, b2 = l2
    C1, C2 = math.hypot(a1, b1), math.hypot(a2, b2); Cb = (C1 + C2) / 2
    G = 0.5 * (1 - math.sqrt(Cb ** 7 / (Cb ** 7 + 25 ** 7)))
    a1p, a2p = a1 * (1 + G), a2 * (1 + G)
    C1p, C2p = math.hypot(a1p, b1), math.hypot(a2p, b2)
    h1p = math.degrees(math.atan2(b1, a1p)) % 360; h2p = math.degrees(math.atan2(b2, a2p)) % 360
    dL, dC = L2 - L1, C2p - C1p
    dh = 0 if C1p * C2p == 0 else (h2p - h1p if abs(h2p - h1p) <= 180 else h2p - h1p - 360 if h2p > h1p else h2p - h1p + 360)
    dH = 2 * math.sqrt(C1p * C2p) * math.sin(math.radians(dh / 2))
    Lb, Cbp = (L1 + L2) / 2, (C1p + C2p) / 2
    hb = h1p + h2p if C1p * C2p == 0 else ((h1p + h2p) / 2 if abs(h1p - h2p) <= 180 else (h1p + h2p + 360) / 2 if h1p + h2p < 360 else (h1p + h2p - 360) / 2)
    Tt = 1 - 0.17 * math.cos(math.radians(hb - 30)) + 0.24 * math.cos(math.radians(2 * hb)) + 0.32 * math.cos(math.radians(3 * hb + 6)) - 0.20 * math.cos(math.radians(4 * hb - 63))
    SL = 1 + 0.015 * (Lb - 50) ** 2 / math.sqrt(20 + (Lb - 50) ** 2); SC = 1 + 0.045 * Cbp; SH = 1 + 0.015 * Cbp * Tt
    RT = -2 * math.sqrt(Cbp ** 7 / (Cbp ** 7 + 25 ** 7)) * math.sin(math.radians(60 * math.exp(-((hb - 275) / 25) ** 2)))
    return math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH))

TEXT_PAIRS = [("ink", "bg", 7), ("ink", "surface", 7), ("ink-muted", "bg", 4.5), ("ink-muted", "surface", 4.5),
              ("on-primary", "primary", 4.5), ("on-win", "win", 4.5), ("primary-text", "bg", 4.5), ("primary-text", "surface", 4.5), ("on-band", "band", 7), ("on-band-muted", "band", 4.5)]
UI_PAIRS = [(s, "surface", 3) for s in ("primary", "win", "hint", "missed", "star")]
STATES = ["win", "hint", "missed", "star"]
MIN_DE = 15

fail = False
for theme, c in T["themes"].items():
    print(f"\n== {theme} ==")
    for fg, bg, need in TEXT_PAIRS + UI_PAIRS:
        r = contrast(c[fg], c[bg]); ok = r >= need; fail |= not ok
        print(f"  {'OK ' if ok else 'FAIL'} {fg:13} on {bg:8} {r:5.2f}:1 (need {need})")
    for kind in ("normal", "protan", "deutan", "tritan"):
        labs = {s: lab(simulate(c[s], kind)) for s in STATES}
        worst = min(((de2000(labs[a], labs[b]), a, b) for i, a in enumerate(STATES) for b in STATES[i + 1:]))
        ok = worst[0] >= MIN_DE; fail |= not ok
        print(f"  {'OK ' if ok else 'FAIL'} states {kind:6} min ΔE00 {worst[0]:5.1f} ({worst[1]} vs {worst[2]})")
print("\nRESULT:", "FAIL" if fail else "PASS"); sys.exit(1 if fail else 0)
