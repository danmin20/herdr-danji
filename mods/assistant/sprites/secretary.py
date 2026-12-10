#!/usr/bin/env python3
"""Draws the 비서 sprites (secretary-<outfit>-<idle|working|blocked|eat|sleep>.svg) from text grids.
Run: python3 secretary.py   (writes next to this file). 24x18 cells, width/height 8x the viewBox
(Herdr rasterizes at that size; smaller art comes out blurred)."""
import os

PALETTE = {
    "o": "#F2B48C",  # face and hands (apricot)
    "p": "#2E3A5C",  # trousers (each outfit sets its own)
        "k": "#2B2D36",  # glasses frame
    "l": "#EAF2FF",  # lens
    "e": "#111111",  # eye
    "y": "#EF8F7C",  # blush
    "m": "#8E3B26",  # mouth
    "w": "#F7F7F2",  # shirt
    "n": "#2E3A5C",  # navy blazer
    "t": "#C8453B",  # tie
    "b": "#A06A43",  # clipboard
    "c": "#C9CED6",  # clip
    "P": "#F4F1E6",  # paper
    "L": "#9AA3B5",  # lines on the paper
    "s": "#2A2A2A",  # shoes
    "q": "#3E6FD8",  # pen
    "r": "#E5484D",  # alert
    "W": "#FBF7EE",  # nightcap brim
    "S": "#F2C84B",  # nightcap stars and pompom
}

W, H = 24, 18
BASE = [
    "........................",  # 0
    "........................",  # 1
    "......oooooooooooo......",  # 2  round head (no hair)
    ".....oooooooooooooo.....",  # 3
    ".....okkkkkookkkkko.....",  # 4  glasses: thin frames, wide clear lenses
    ".....kklelkkkklelkk.....",  # 5  temples out to the sides, bridge
    ".....oklelkooklelko.....",  # 6
    ".....okkkkkookkkkko..c..",  # 7  clip
    ".....ooyoomoomooyoobcccb",  # 8  smile, blush
    "......oooooooooooo.bPPPb",  # 9  round chin
    ".....nnnnwwwwwwnnnnbLLPb",  # 10 collar
    "...nnnnnnnwttwnnnnnbPPPb",  # 11 tie
    "...onnnnnnnttnnnnnnoLLLb",  # 12 hands
    ".....nnnnnnttnnnnnnbPPPb",  # 13
    ".....nnnnnnnnnnnnnnbLPPb",  # 14
    "........pp....pp...bbbbb",  # 15 two legs
    "........pp....pp........",  # 16
    ".......sss....sss.......",  # 17 shoes
]

def fix(rows):
    out = []
    for r in rows:
        r = (r + "." * W)[:W] if len(r) < W else r
        assert len(r) == W, (len(r), r)
        out.append(list(r))
    return out

def put(g, pts, ch):
    for x, y in pts:
        g[y][x] = ch

def svg(g):
    rects = []
    for y, row in enumerate(g):
        x = 0
        while x < W:
            ch = row[x]
            if ch == ".":
                x += 1
                continue
            run = 1
            while x + run < W and row[x + run] == ch:
                run += 1
            rects.append(f'<rect x="{x}" y="{y}" width="{run}" height="1" fill="{PALETTE[ch]}"/>')
            x += run
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W*8}" height="{H*8}" '
            f'shape-rendering="crispEdges">' + "".join(rects) + "</svg>\n")

def idle():
    return fix(BASE)

def working():
    g = fix(BASE)
    # eyes on the clipboard (pupils to the right), a flat focused mouth, a pen writing
    put(g, [(8, 5), (8, 6), (15, 5), (15, 6)], "l")
    put(g, [(9, 5), (9, 6), (16, 5), (16, 6)], "e")
    put(g, [(10, 8), (13, 8)], "o")
    put(g, [(23, 9), (22, 10), (21, 11)], "q")
    put(g, [(20, 12)], "k")
    return g

def blocked():
    g = fix(BASE)
    # left hand up, an "o" mouth, a red "!" over the clipboard
    put(g, [(3, 11), (4, 11), (3, 12), (4, 12)], ".")
    put(g, [(4, 10), (3, 9)], "n")
    put(g, [(3, 8)], "o")
    put(g, [(10, 8), (13, 8)], "o")
    put(g, [(11, 8), (12, 8)], "m")
    put(g, [(21, 1), (21, 2), (21, 3), (21, 5)], "r")
    return g

def eat():
    g = fix(BASE)
    # no clipboard: the right hand comes up to an open mouth (the mod draws the food in it)
    for y in range(H):
        for x in range(19, W):
            g[y][x] = "."
    put(g, [(10, 8), (13, 8)], "o")
    put(g, [(11, 8), (12, 8)], "m")
    put(g, [(19, 11), (20, 10)], "n")
    put(g, [(20, 9)], "o")
    return g

# Asleep in the office's bed, seen from the front: a nightcap in the outfit's color over the top of the
# head, eyes closed behind the glasses, a small mouth, arms in. office.js draws the quilt over row 12
# and down, so the rest is left out (nothing pokes out under the quilt while it breathes).
SLEEP = [
    "..........nnnnnn........",  # 0  nightcap
    "........nnnnnnnSnnn.....",  # 1
    "......nnnSnnnnnnnnSnn...",  # 2
    "....WWWWWWWWWWWWWWWWnSS.",  # 3  its brim over the top of the head; the tip falls to the right
    ".....okkkkkookkkkko..SS.",  # 4
    ".....kklllkkkklllkk.....",  # 5  glasses, eyes closed
    ".....okeeekookeeeko.....",  # 6
    ".....okkkkkookkkkko.....",  # 7
    ".....ooyooommoooyoo.....",  # 8  blush, a small mouth
    "......oooooooooooo......",  # 9
    ".....nnnnwwwwwwnnnn.....",  # 10 collar, over the sheet
    "....nnnnnnwttwnnnnnn....",  # 11
    "....nnnnnnnttnnnnnnn....",  # 12 under the quilt from here
]

def sleep():
    return fix(SLEEP + [""] * (H - len(SLEEP)))

# Outfits: the clothes' colors (blazer/body n, collar w, tie t). The mod picks one by name.
OUTFITS = {
    "suit":     {"n": "#2E3A5C", "w": "#F7F7F2", "t": "#C8453B", "p": "#2E3A5C"},  # 정장
    "hoodie":   {"n": "#8A93A3", "w": "#767F90", "t": "#F7F7F2", "p": "#3B4252"},  # 후드티 (zip)
    "cardigan": {"n": "#D9B98A", "w": "#FFFFFF", "t": "#5B7FC7", "p": "#5A5148"},  # 카디건 + ribbon
    "tee":      {"n": "#5FB7A0", "w": "#4FA08B", "t": "#5FB7A0", "p": "#3E5C8A"},  # 티셔츠 + jeans
    "pajamas":  {"n": "#9EC5E8", "w": "#B9D8F2", "t": "#F7F7F2", "p": "#9EC5E8"},  # 잠옷
}

here = os.path.dirname(os.path.abspath(__file__))
base = dict(PALETTE)
# face-editor: the person's edits from the face editor (mods/face-editor) go on top of each pose.
# face.json = {"all": {"x,y": "#rrggbb" | ""}, "idle": {...}, "working", "blocked", "eat", "sleep"};
# "" erases the cell. "all" goes on every awake pose (not sleep), then the pose's own layer. An
# edited cell is drawn in its own hex color (registered in PALETTE as itself, so svg() is unchanged).
# No face.json: nothing changes. secretary.json (written at the end) is what the editor paints over.
import json, re, sys
FACE_DIR = os.path.dirname(os.path.abspath(__file__))
FACE_PALETTE = dict(PALETTE)  # before any outfit's colors
FACE_RAW = {}  # pose -> its rows before edits
FACE_WARNED = set()
try:
    with open(os.path.join(FACE_DIR, "face.json")) as _f:
        FACE = json.load(_f)
except FileNotFoundError:
    FACE = {}
except ValueError as _e:
    sys.exit(f"face.json: {_e}")
if not isinstance(FACE, dict):
    sys.exit("face.json: not an object")

def apply_face(g, pose):
    FACE_RAW.setdefault(pose, ["".join(r) for r in g])
    for layer in (("all",) if pose != "sleep" else ()) + (pose,):
        cells = FACE.get(layer)
        for key, color in (cells.items() if isinstance(cells, dict) else ()):
            m = re.fullmatch(r"(\d+),(\d+)", str(key))
            ok = isinstance(color, str) and (color == "" or re.fullmatch(r"#[0-9a-fA-F]{6}", color))
            if not m or not ok or int(m[1]) >= W or int(m[2]) >= H:
                warn = f"face.json: skipped {layer} {key!r}: {color!r}"
                if warn not in FACE_WARNED:
                    FACE_WARNED.add(warn)
                    print(warn, file=sys.stderr)
                continue
            if color:
                color = color.upper()
                PALETTE[color] = color
            g[int(m[2])][int(m[1])] = color or "."
    return g

for outfit, colors in OUTFITS.items():
    PALETTE.clear(); PALETTE.update(base); PALETTE.update(colors)
    for name, grid in (("idle", idle()), ("working", working()), ("blocked", blocked()), ("eat", eat()), ("sleep", sleep())):
        with open(os.path.join(here, f"secretary-{outfit}-{name}.svg"), "w") as f:
            f.write(svg(apply_face(grid, name)))
print("outfits:", ", ".join(OUTFITS))

# face-editor: what the editor paints over (grids before the person's edits).
with open(os.path.join(FACE_DIR, "secretary.json"), "w") as f:
    json.dump({"w": W, "h": H, "palette": FACE_PALETTE, "outfits": OUTFITS, "poses": FACE_RAW}, f, indent=1)
    f.write("\n")
