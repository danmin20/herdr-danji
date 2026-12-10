#!/usr/bin/env python3
"""Draws the 비서's office (office.svg): a two-tone sage wall with a chair rail, a wooden floor, and
three pieces of furniture the person can click, left to right: a bed under the window (seen from the
front, a plant on the sill), the desk (monitor, mug, an office chair, a rug under it) under a bookshelf
and a clock, and a dining table (cloth, plate, glass, flowers; also seen from the front) under a
painting and a pendant lamp. Also quilt.svg and table.svg: the bed's sheet and quilt, and the table's
front, alone; the mod draws them over the secretary in bed and at the table. Run: python3 room.py.
116x40 cells, width/height 8x the viewBox (Herdr draws an SVG crisp only at that size). The mod draws
the secretary, the monitor's screen, the food and the clock's hands over it (office.js); their spots
there follow the coordinates below."""
import math
import os

W, H = 116, 40
g = [[None] * W for _ in range(H)]

def rect(x0, y0, x1, y1, c):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            g[y][x] = c

def dots(pts, c):
    for x, y in pts:
        g[y][x] = c

WOOD, WOOD_DARK, WOOD_LIGHT = "#a06a43", "#8a5a3a", "#b9825a"
CHAIR, CHAIR_LIGHT = "#3e5c8a", "#5b7fc7"
GREEN, GREEN_DARK, POT, POT_RIM = "#5c9a5a", "#467a33", "#c0703a", "#a85f30"

# the room's bands, top to bottom (office.js runs the same bands on past both sides of the picture:
# keep its colors and rows in step): ceiling shade 0-1, wall 2-20, chair rail 21, lower wall 22-30,
# baseboard 31, skirting 32, wooden floor 33-39 (plank lines on 35 and 38)
rect(0, 0, 115, 1, "#c8d6c4")
rect(0, 2, 115, 20, "#dce6da")
rect(0, 21, 115, 21, "#f6f4ec")
rect(0, 22, 115, 30, "#c9d7c5")
rect(0, 31, 115, 31, "#f6f4ec")
rect(0, 32, 115, 32, "#9c7d5e")
rect(0, 33, 115, 39, "#c49a6c")
for y in (35, 38):
    rect(0, y, 115, y, "#b3895d")
for x, y0, y1 in ((18, 33, 34), (50, 33, 34), (84, 33, 34), (34, 36, 37), (68, 36, 37), (102, 36, 37),
                  (10, 39, 39), (58, 39, 39), (94, 39, 39)):
    rect(x, y0, x, y1, "#b3895d")

# a rug under the desk's chair
rect(35, 37, 78, 39, "#b85c4a")
rect(35, 37, 78, 37, "#efe3cf"); rect(35, 39, 78, 39, "#efe3cf")
for x in range(37, 78, 3):
    g[38][x] = "#efe3cf"

# window over the bed: rod, curtains with tie-backs, frame, sky with clouds, a sill with a plant
rect(3, 3, 32, 3, "#8d959d")
dots([(2, 3), (33, 3)], "#5f6e84")
rect(7, 5, 28, 15, "#f6f4ec")
rect(8, 6, 27, 14, "#d9ecf5")
rect(8, 6, 27, 8, "#bfe3f5")
dots([(11, 8), (12, 8), (13, 8), (10, 9), (11, 9), (12, 9), (13, 9), (14, 9), (21, 11), (22, 11), (20, 12), (21, 12),
      (22, 12), (23, 12)], "#ffffff")
rect(17, 6, 18, 14, "#f6f4ec")
rect(8, 10, 27, 10, "#f6f4ec")
rect(6, 16, 29, 16, "#f6f4ec")
rect(7, 17, 28, 17, "#d9d6cc")
rect(4, 4, 6, 19, "#fbf7ee")
rect(29, 4, 31, 19, "#fbf7ee")
for x in (5, 30):
    rect(x, 5, x, 19, "#e7dfcf")
rect(4, 13, 6, 13, "#d9839a"); rect(29, 13, 31, 13, "#d9839a")
rect(22, 13, 25, 13, POT_RIM)                  # the sill's plant
rect(22, 14, 25, 15, POT)
dots([(23, 9), (21, 10), (23, 10), (25, 10), (22, 11), (23, 11), (24, 11), (26, 11), (21, 12), (23, 12), (24, 12),
      (25, 12)], GREEN)
dots([(22, 10), (24, 10), (22, 12), (26, 12)], GREEN_DARK)

# bed, seen from the front: the headboard against the wall, a pillow,
# the bottom sheet, the top sheet folded over a pink quilt, the frame's foot and two legs. Made up and
# empty here; asleep, office.js draws secretary-<outfit>-sleep.svg (secretary.py) at (6, 19), its head
# on the pillow, and quilt.svg (written below: cells 5..30 x 31..36 of this picture) over it.
SHEET, SHEET_SHADE, QUILT, QUILT_EDGE = "#fbf7ee", "#e9e2d2", "#f2a7b8", "#d9839a"
rect(6, 21, 29, 21, WOOD_LIGHT)                # headboard
rect(5, 22, 30, 32, WOOD)
rect(5, 22, 5, 32, WOOD_DARK); rect(30, 22, 30, 32, WOOD_DARK)
rect(7, 23, 28, 23, WOOD_DARK)
rect(8, 27, 27, 27, "#ffffff")                 # pillow
rect(7, 28, 28, 29, "#ffffff")
rect(7, 29, 28, 29, "#e3ddd0")
dots([(7, 28), (28, 28)], "#ece7dc")
rect(6, 30, 29, 30, "#f4f1e6")                 # bottom sheet
rect(5, 31, 30, 31, SHEET)                     # top sheet, folded over the quilt
rect(5, 32, 30, 32, SHEET_SHADE)
rect(5, 33, 30, 36, QUILT)                     # quilt
rect(5, 36, 30, 36, "#e897ab")
dots([(9, 34), (16, 35), (22, 34), (27, 35)], QUILT_EDGE)
rect(4, 37, 31, 37, WOOD_DARK)                 # the frame's foot and legs
dots([(5, 38), (30, 38)], "#6b4a2e")

# desk: top, legs, a drawer unit, the monitor (screen 61..72 x 18..24, lit by the mod), a mug,
# a memo pad; an office chair in front, where the secretary stands while at the desk
rect(38, 28, 76, 28, "#ece7dd")
rect(38, 29, 76, 29, "#c9c2b5")
rect(39, 30, 40, 37, "#8a8f98")
rect(74, 30, 75, 37, "#8a8f98")
rect(62, 30, 72, 35, "#d8d2c6")
rect(62, 32, 72, 32, "#c9c2b5")
rect(66, 31, 67, 31, "#8a8f98"); rect(66, 34, 67, 34, "#8a8f98")
rect(60, 17, 73, 25, "#3a3f47")
rect(61, 18, 72, 24, "#2a2f37")
rect(66, 26, 67, 26, "#3a3f47")
rect(63, 27, 70, 27, "#3a3f47")
rect(74, 25, 75, 27, "#f4f1e8")                # mug
dots([(76, 26)], "#f4f1e8")
rect(74, 25, 75, 25, "#6b4a2e")
rect(39, 27, 42, 27, "#f4f1e6")                # memo pad
rect(44, 22, 51, 22, CHAIR)                    # chair: back, seat, post, base, wheels
rect(43, 23, 52, 27, CHAIR)
rect(44, 23, 51, 26, CHAIR_LIGHT)
rect(44, 27, 51, 27, CHAIR)
rect(42, 30, 53, 31, CHAIR)
rect(42, 30, 53, 30, CHAIR_LIGHT)
rect(47, 28, 48, 29, "#3a3f47")
rect(47, 32, 48, 34, "#3a3f47")
rect(43, 35, 52, 35, "#3a3f47")
dots([(43, 36), (47, 36), (48, 36), (52, 36)], "#2a2f37")

# a bookshelf over the desk: books, a trailing plant
rect(40, 14, 57, 14, WOOD_LIGHT)
rect(40, 15, 57, 15, WOOD_DARK)
dots([(42, 16), (55, 16)], WOOD_DARK)
for x, w, top, c in ((41, 2, 9, "#5b7fc7"), (43, 1, 10, "#c8453b"), (44, 2, 8, "#e3b75a"), (46, 1, 10, "#5c9a5a"),
                     (47, 2, 9, "#8a6fb0"), (49, 1, 11, "#c8453b")):
    rect(x, top, x + w - 1, 13, c)
    rect(x, top, x + w - 1, top, "#fbf7ee") if w > 1 else None
rect(52, 12, 55, 12, POT_RIM)
rect(52, 13, 55, 13, POT)
dots([(53, 9), (52, 10), (54, 10), (55, 10), (51, 11), (53, 11), (54, 11), (56, 11), (56, 14), (56, 15), (56, 16),
      (51, 14), (51, 15)], GREEN)
dots([(53, 10), (55, 11), (56, 17)], GREEN_DARK)

# a round clock over the monitor; office.js draws its hands (the time now) from the middle, 67,9
for y in range(3, 16):
    for x in range(61, 74):
        d = math.hypot(x - 67, y - 9)
        if d <= 5.3:
            g[y][x] = "#5f6e84" if d > 4.3 else "#fbf7ee"
dots([(67, 5), (71, 9), (67, 13), (63, 9)], "#9aa3b5")
dots([(67, 9)], "#2b2d36")

# a painting and a pendant lamp over the table
rect(81, 6, 91, 13, WOOD_DARK)
rect(82, 7, 90, 12, "#bfe3f5")
rect(82, 10, 90, 12, "#7fb26a")
dots([(84, 9), (85, 9), (86, 9), (85, 8)], "#7fb26a")
dots([(82, 12), (83, 12), (88, 11), (89, 11), (90, 11), (89, 10)], GREEN)
dots([(88, 8)], "#f2c84b")
rect(109, 0, 109, 12, "#5f6e84")
rect(107, 13, 111, 13, "#e3b75a")
rect(106, 14, 112, 14, "#e3b75a")
rect(105, 15, 113, 15, "#e3b75a")
rect(105, 16, 113, 16, "#c99a3e")
rect(108, 17, 110, 17, "#fff4c2")

# dining table, seen from the front like the bed: a white cloth (its top, the front fold, a red checked
# hem), two legs, a plate set at the secretary's place (the food sits on it: 105..112 x 22..29, drawn
# by the mod) with a fork and a knife, a glass and flowers. Eating, the secretary sits behind it at
# (84, 19), and office.js draws table.svg (cells 80..114 x 30..38 of this picture) over it.
rect(82, 36, 83, 38, WOOD_DARK)                # legs
rect(111, 36, 112, 38, WOOD_DARK)
rect(80, 30, 114, 31, "#fdfbf6")               # cloth: top, front fold, drape, hem
rect(80, 32, 114, 32, "#e4dccb")
rect(80, 33, 114, 34, "#f4efe3")
for x in range(80, 115):
    g[35][x] = "#c8453b" if x % 2 == 0 else "#fbf7ee"
rect(105, 29, 112, 29, "#dfe7f1")              # plate, fork, knife
rect(106, 30, 111, 30, "#c3d0e2")
rect(103, 29, 103, 30, "#9aa3b5"); rect(114, 29, 114, 30, "#9aa3b5")
rect(85, 27, 86, 29, "#cfe8f5")                # glass of water
rect(85, 28, 86, 29, "#9fd0ec")
rect(81, 27, 83, 30, "#5b7fc7")                # vase and flowers
dots([(81, 27), (83, 27)], "#c9d7c5")      # the lower wall shows past its shoulders
dots([(82, 25), (82, 26), (81, 25), (83, 24)], GREEN_DARK)
dots([(81, 23), (83, 23), (82, 22), (84, 24)], "#e5484d")
dots([(82, 23)], "#f2c84b")

def picture(x0, y0, x1, y1):
    """The cells x0..x1 by y0..y1 of the grid as an SVG, one rect per run of a color."""
    rects = []
    for y in range(y0, y1 + 1):
        x = x0
        while x <= x1:
            c = g[y][x]
            run = 1
            while x + run <= x1 and g[y][x + run] == c:
                run += 1
            if c:
                rects.append(f'<rect x="{x - x0}" y="{y - y0}" width="{run}" height="1" fill="{c}"/>')
            x += run
    w, h = x1 - x0 + 1, y1 - y0 + 1
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w*8}" height="{h*8}" '
            f'shape-rendering="crispEdges">' + "".join(rects) + "</svg>\n"), len(rects)

here = os.path.dirname(os.path.abspath(__file__))
for name, box in (("office", (0, 0, W - 1, H - 1)), ("quilt", (5, 31, 30, 36)), ("table", (80, 30, 114, 38))):
    text, n = picture(*box)
    with open(os.path.join(here, f"{name}.svg"), "w") as f:
        f.write(text)
    print(f"{name}.svg", box[2] - box[0] + 1, box[3] - box[1] + 1, n, "rects")
