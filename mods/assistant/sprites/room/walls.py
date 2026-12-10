"""The office's walls: the wall from the ceiling down to the skirting (rows 0-32), with what hangs on
it: the window over the bed (about x 2-33, y 2-20), something over the desk (about x 38-58, y 6-17),
and something over the table (about x 79-93, y 4-15). Keep x 60-74 by y 2-16 clear: room.py draws
the clock there on every wall (office.js draws its hands). Each wall also gives `bands`: its plain
rows, [first row, rows, color], which office.js runs on past both sides of the picture."""
import math
from .base import WOOD, WOOD_DARK, WOOD_LIGHT, GREEN, GREEN_DARK, POT, POT_RIM


def sage(c):
    """A two-tone sage wall with a white chair rail; a curtained window with a plant on the sill, a
    bookshelf, a landscape painting."""
    for y, h, color in SAGE_BANDS:
        c.rect(0, y, 115, y + h - 1, color)
    # window over the bed: rod, curtains with tie-backs, frame, sky with clouds, a sill with a plant
    c.rect(3, 3, 32, 3, "#8d959d")
    c.dots([(2, 3), (33, 3)], "#5f6e84")
    c.rect(7, 5, 28, 15, "#f6f4ec")
    c.rect(8, 6, 27, 14, "#d9ecf5")
    c.rect(8, 6, 27, 8, "#bfe3f5")
    c.dots([(11, 8), (12, 8), (13, 8), (10, 9), (11, 9), (12, 9), (13, 9), (14, 9), (21, 11), (22, 11), (20, 12),
            (21, 12), (22, 12), (23, 12)], "#ffffff")
    c.rect(17, 6, 18, 14, "#f6f4ec")
    c.rect(8, 10, 27, 10, "#f6f4ec")
    c.rect(6, 16, 29, 16, "#f6f4ec")
    c.rect(7, 17, 28, 17, "#d9d6cc")
    c.rect(4, 4, 6, 19, "#fbf7ee")
    c.rect(29, 4, 31, 19, "#fbf7ee")
    for x in (5, 30):
        c.rect(x, 5, x, 19, "#e7dfcf")
    c.rect(4, 13, 6, 13, "#d9839a"); c.rect(29, 13, 31, 13, "#d9839a")
    c.rect(22, 13, 25, 13, POT_RIM)
    c.rect(22, 14, 25, 15, POT)
    c.dots([(23, 9), (21, 10), (23, 10), (25, 10), (22, 11), (23, 11), (24, 11), (26, 11), (21, 12), (23, 12),
            (24, 12), (25, 12)], GREEN)
    c.dots([(22, 10), (24, 10), (22, 12), (26, 12)], GREEN_DARK)
    # a bookshelf over the desk: books, a trailing plant
    c.rect(40, 14, 57, 14, WOOD_LIGHT)
    c.rect(40, 15, 57, 15, WOOD_DARK)
    c.dots([(42, 16), (55, 16)], WOOD_DARK)
    for x, w, top, col in ((41, 2, 9, "#5b7fc7"), (43, 1, 10, "#c8453b"), (44, 2, 8, "#e3b75a"), (46, 1, 10, "#5c9a5a"),
                           (47, 2, 9, "#8a6fb0"), (49, 1, 11, "#c8453b")):
        c.rect(x, top, x + w - 1, 13, col)
        if w > 1:
            c.rect(x, top, x + w - 1, top, "#fbf7ee")
    c.rect(52, 12, 55, 12, POT_RIM)
    c.rect(52, 13, 55, 13, POT)
    c.dots([(53, 9), (52, 10), (54, 10), (55, 10), (51, 11), (53, 11), (54, 11), (56, 11), (56, 14), (56, 15), (56, 16),
            (51, 14), (51, 15)], GREEN)
    c.dots([(53, 10), (55, 11), (56, 17)], GREEN_DARK)
    # a landscape painting over the table
    c.rect(81, 6, 91, 13, WOOD_DARK)
    c.rect(82, 7, 90, 12, "#bfe3f5")
    c.rect(82, 10, 90, 12, "#7fb26a")
    c.dots([(84, 9), (85, 9), (86, 9), (85, 8)], "#7fb26a")
    c.dots([(82, 12), (83, 12), (88, 11), (89, 11), (90, 11), (89, 10)], GREEN)
    c.dots([(88, 8)], "#f2c84b")


# ceiling shade 0-1, wall 2-20, chair rail 21, lower wall 22-30, baseboard 31, skirting 32
SAGE_BANDS = [[0, 2, "#c8d6c4"], [2, 19, "#dce6da"], [21, 1, "#f6f4ec"], [22, 9, "#c9d7c5"], [31, 1, "#f6f4ec"],
              [32, 1, "#9c7d5e"]]



def bands(c, rows):
    for y, h, color in rows:
        c.rect(0, y, 115, y + h - 1, color)


def blob(c, rows, color):
    """Paints rows given as {y: (x0, x1)}."""
    for y, (x0, x1) in rows.items():
        c.rect(x0, y, x1, y, color)


def lights(c, pins, y0, sag, wire, colors):
    """A string of fairy lights hung from pins (x at row y0), sagging between them; a bulb every 4 cells."""
    n = 0
    for a, b in zip(pins, pins[1:]):
        for x in range(a, b + 1):
            t = (x - a) / (b - a)
            y = y0 + round(sag * 4 * t * (1 - t))
            c.dots([(x, y)], wire)
            if (x - pins[0]) % 4 == 2:
                c.dots([(x, y + 1)], colors[n % len(colors)])
                n += 1
    c.dots([(x, y0) for x in pins], "#9aa3b5")


BRICK, BRICK_DARK, MORTAR, IRON = "#c56d52", "#b05d45", "#e6d2bd", "#3b3f47"


def brick(c):
    """Warm plaster over a brick wainscot; an arched iron-framed window with plants on the sill, a
    hanging pothos, a cork board over the desk and a pink neon heart over the table."""
    bands(c, BRICK_BANDS)
    # brick joints, staggered, and a few odd bricks (never at the picture's edges)
    for y0, off in ((22, 3), (25, 7), (28, 3)):
        for x in range(off, 113, 8):
            c.rect(x, y0, x, y0 + 1, MORTAR)
        for x in range(off + 17, 105, 27):
            c.rect(x + 1, y0, x + 7, y0, "#cf7a5c"); c.rect(x + 1, y0 + 1, x + 7, y0 + 1, "#bd6a4f")
    # arched window: iron frame, sky and rooftops, mullions; a wooden sill with a snake plant and a fern
    for y in range(3, 19):
        for x in range(6, 30):
            dx, dy = (x - 17.5) / 12.2, (y - 9.5) / 6.8
            if y >= 9 or dx * dx + dy * dy <= 1:
                c.g[y][x] = IRON
    for y in range(4, 18):
        for x in range(7, 29):
            dx, dy = (x - 17.5) / 11.2, (y - 9.5) / 5.8
            if y >= 9 or dx * dx + dy * dy <= 1:
                c.g[y][x] = "#cfe6ef" if y < 12 else "#bcdbe8"
    c.rect(8, 15, 11, 17, "#9fb9c6"); c.rect(9, 14, 10, 14, "#9fb9c6")
    c.rect(19, 14, 24, 17, "#9fb9c6"); c.rect(21, 12, 22, 13, "#9fb9c6")
    c.rect(26, 16, 28, 17, "#9fb9c6")
    c.dots([(20, 15), (23, 15), (20, 16)], "#f3e2a0")
    c.dots([(12, 7), (13, 7), (11, 8), (12, 8), (13, 8), (14, 8)], "#ffffff")
    for x in (13, 22):
        c.rect(x, 4, x, 17, IRON)
    c.rect(7, 9, 28, 9, IRON); c.rect(7, 13, 28, 13, IRON)
    c.rect(4, 19, 31, 19, WOOD_LIGHT); c.rect(5, 20, 30, 20, WOOD_DARK)
    c.rect(8, 16, 11, 16, POT_RIM); c.rect(8, 17, 11, 18, POT)
    c.dots([(9, 11), (9, 12), (9, 13), (9, 14), (9, 15), (10, 12), (10, 13), (10, 14), (10, 15), (8, 13), (8, 14),
            (8, 15), (11, 14), (11, 15)], GREEN)
    c.dots([(9, 13), (10, 15), (8, 15)], GREEN_DARK)
    c.rect(24, 16, 27, 16, "#e8e0d0"); c.rect(24, 17, 27, 18, "#d6ccb8")
    c.dots([(25, 13), (24, 14), (26, 14), (23, 15), (25, 15), (27, 15), (28, 15), (22, 16), (28, 17)], GREEN)
    c.dots([(25, 14), (26, 15), (24, 15)], GREEN_DARK)
    # a pothos hanging from the ceiling between the window and the desk
    c.dots([(34, 2), (34, 3), (34, 4), (33, 5), (35, 5)], "#b9a385")
    c.rect(32, 6, 36, 6, POT_RIM); c.rect(32, 7, 36, 8, POT); c.rect(33, 9, 35, 9, POT_RIM)
    c.dots([(31, 6), (32, 5), (34, 5), (36, 5), (37, 6), (31, 7), (31, 8), (37, 7), (37, 9), (31, 10), (37, 10),
            (31, 12), (37, 12), (37, 13), (31, 13)], GREEN)
    c.dots([(33, 5), (35, 5), (31, 9), (37, 11), (31, 11), (37, 14)], GREEN_DARK)
    # a cork board over the desk: a polaroid, notes, pins
    c.rect(40, 6, 57, 15, WOOD)
    c.rect(41, 7, 56, 14, "#d3a56f")
    c.dots([(43, 13), (47, 8), (52, 13), (55, 9), (49, 12), (45, 9)], "#c0925c")
    c.rect(42, 8, 46, 13, "#fbf7ee"); c.rect(43, 9, 45, 11, "#9fd0e6"); c.rect(43, 11, 45, 11, "#7fb26a")
    c.dots([(44, 9)], "#f2c84b")
    c.rect(48, 9, 51, 12, "#f6e27a"); c.rect(49, 10, 50, 10, "#c9b04f"); c.rect(49, 11, 50, 11, "#c9b04f")
    c.rect(53, 8, 55, 10, "#f2a7b8"); c.rect(53, 11, 55, 13, "#9fc3e6")
    c.dots([(44, 7), (49, 8), (54, 7), (54, 11)], "#c8453b")
    # a pink neon heart over the table, with its glow
    HEART = ["..XX...XX..", ".X..X.X..X.", "X....X....X", "X.........X", ".X.......X.", "..X.....X..",
             "...X...X...", "....X.X....", ".....X....."]
    cells = [(82 + i, 5 + j) for j, row in enumerate(HEART) for i, ch in enumerate(row) if ch == "X"]
    c.dots([(x + dx, y + dy) for x, y in cells for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))], "#f6c6c6")
    c.dots(cells, "#ff5f9e")
    c.dots([(83, 5), (88, 7), (82, 7), (91, 5)], "#ffd0e4")


# ceiling 0-1, plaster 2-20, rail 21, brick 22-30 (mortar rows 24, 27, 30), baseboard 31, skirting 32
BRICK_BANDS = [[0, 2, "#dcc6ae"], [2, 19, "#efe1cf"], [21, 1, WOOD_DARK], [22, 1, BRICK], [23, 1, BRICK_DARK],
               [24, 1, MORTAR], [25, 1, BRICK], [26, 1, BRICK_DARK], [27, 1, MORTAR], [28, 1, BRICK],
               [29, 1, BRICK_DARK], [30, 1, MORTAR], [31, 1, "#7a5238"], [32, 1, "#5e3f2b"]]


HANJI, LATTICE = "#fbf1d9", "#8a5a3a"


def hanok(c):
    """A hanok room: warm beige walls between dark beams and posts; a sliding hanji window with a wooden
    lattice, a calligraphy scroll over the desk and a moon jar on a shelf over the table."""
    bands(c, HANOK_BANDS)
    for x in (36, 98):
        c.rect(x, 2, x + 1, 31, "#8a5a3a"); c.rect(x, 2, x, 31, "#a06a43")
    # the window: two sliding panels of hanji in a lattice, glowing warm at the bottom
    c.rect(4, 2, 31, 19, "#6f4a30")
    c.rect(5, 3, 30, 18, HANJI)
    c.rect(5, 15, 30, 18, "#f8e6c0")
    for x in (8, 12, 22, 26):
        c.rect(x, 3, x, 18, LATTICE)
    for y in (6, 9, 12, 15):
        c.rect(5, y, 30, y, LATTICE)
    c.rect(16, 3, 19, 18, "#6f4a30"); c.rect(17, 3, 18, 18, "#8a5a3a")
    c.rect(3, 20, 32, 20, "#6f4a30")
    # a calligraphy scroll on a hook, its silk mount and rods
    c.dots([(48, 2)], "#3b2a1e")
    c.dots([(47, 3), (49, 3), (46, 4), (50, 4)], "#6f4a30")
    c.rect(44, 5, 52, 5, "#6f4a30")
    c.rect(45, 6, 51, 15, "#8fa695")
    c.rect(46, 7, 50, 14, "#f8f3e6")
    INK = "#2b2d36"
    c.dots([(48, 8), (47, 9), (48, 9), (49, 9), (48, 10), (47, 11), (49, 11), (48, 12), (47, 12), (48, 13)], INK)
    c.dots([(50, 13)], "#c8453b")
    c.rect(43, 16, 53, 16, "#6f4a30"); c.dots([(43, 16), (53, 16)], "#3b2a1e")
    # a moon jar and a celadon cup on a little shelf
    c.rect(80, 14, 95, 14, WOOD_LIGHT); c.rect(80, 15, 95, 15, WOOD_DARK)
    c.dots([(82, 16), (93, 16)], WOOD_DARK)
    blob(c, {4: (85, 89), 5: (84, 90), 6: (83, 91), 7: (82, 92), 8: (82, 92), 9: (82, 92), 10: (82, 92),
             11: (82, 92), 12: (83, 91), 13: (84, 90)}, "#cbbd9c")
    blob(c, {5: (85, 89), 6: (84, 90), 7: (83, 91), 8: (83, 91), 9: (83, 91), 10: (83, 91), 11: (83, 91),
             12: (84, 90)}, "#f7f2e6")
    blob(c, {8: (90, 91), 9: (90, 91), 10: (90, 91), 11: (89, 90), 12: (88, 89)}, "#e6dcc7")
    c.dots([(84, 8), (84, 9), (85, 7)], "#ffffff")
    c.rect(85, 4, 89, 4, "#e6dcc7")
    c.rect(93, 12, 95, 12, "#7fae97"); c.rect(93, 13, 95, 13, "#9cc5b0")


# beam 0-1, hanji wall 2-20, rail 21, lower wall 22-30, baseboard 31, skirting 32
HANOK_BANDS = [[0, 2, "#6f4a30"], [2, 19, "#f1e4c8"], [21, 1, WOOD], [22, 9, "#e2cfa9"], [31, 1, WOOD_DARK],
               [32, 1, "#6f4a30"]]


NAVY, STAR, CREAM = "#33416e", "#f3e3a1", "#e6d7a8"


def night(c):
    """Navy wallpaper with little stars; a round window with the moon, fairy lights, framed photos over
    the desk and polaroids clipped to a string over the table."""
    bands(c, NIGHT_BANDS)
    for y in range(3, 20):
        for x in range(2, 114):
            if 59 <= x <= 75 and y <= 17:
                continue
            if (x + 4 * (y // 6)) % 12 == 0 and y % 6 == 4:
                c.dots([(x, y)], STAR)
            elif (x + 8 * (y // 6)) % 24 == 6 and y % 6 == 1:
                c.dots([(x, y), (x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)], "#4a5a8f")
                c.dots([(x, y)], "#c9d2f0")
    # a round window: a cream frame, night sky, the moon, a cloud, stars
    for y in range(3, 23):
        for x in range(8, 30):
            d = math.hypot(x - 18.5, y - 12.5)
            if d <= 9.3:
                c.g[y][x] = CREAM if d > 7.9 else ("#1b2147" if y < 11 else "#232c5c")
            if 7.9 < d <= 9.3 and x > 18.5 and y > 12.5:
                c.g[y][x] = "#c9b98f"
    for y in range(6, 14):
        for x in range(17, 26):
            if math.hypot(x - 21, y - 9.5) <= 3.2 and math.hypot(x - 19.4, y - 8.6) > 2.6:
                c.g[y][x] = "#f6e7a8"
    c.dots([(13, 8), (15, 15), (24, 16), (12, 13), (26, 12)], "#ffffff")
    c.dots([(14, 17), (15, 17), (16, 17), (13, 18), (14, 18), (15, 18), (16, 18), (17, 18)], "#3a4780")
    c.rect(9, 22, 28, 22, "#c9b98f")
    # fairy lights along the top of the wall
    BULBS = ["#ffd36b", "#ff8fa3", "#8fd3ff", "#b5f08a"]
    lights(c, [2, 20, 38, 57], 1, 2.4, "#5b6894", BULBS)
    lights(c, [77, 96, 113], 1, 2.0, "#5b6894", BULBS)
    # framed photos over the desk
    c.rect(40, 7, 47, 15, "#d9b45a"); c.rect(41, 8, 46, 14, "#f7c9b0"); c.rect(41, 12, 46, 14, "#e79aa6")
    c.dots([(45, 9), (44, 10), (45, 10)], "#fff2c4")
    c.rect(50, 6, 56, 12, CREAM); c.rect(51, 7, 55, 11, "#bfe3f5"); c.rect(51, 10, 55, 11, "#7fb26a")
    c.dots([(52, 9), (54, 9), (52, 8), (54, 8), (53, 9)], "#f2a7b8")
    c.rect(51, 13, 55, 16, "#d9b45a"); c.rect(52, 14, 54, 15, "#fbf7ee"); c.dots([(53, 14)], "#d9839a")
    # polaroids on a string with tiny clips
    for x in range(79, 96):
        c.dots([(x, 5 + (1 if 83 <= x <= 91 else 0))], CREAM)
    for x0, sky, ground in ((80, "#bfe3f5", "#7fb26a"), (85, "#f7c9b0", "#e79aa6"), (90, "#c9b4e8", "#8a6fb0")):
        y0 = 7 if x0 == 85 else 6
        c.rect(x0, y0, x0 + 4, y0 + 6, "#fbf7ee")
        c.rect(x0 + 1, y0 + 1, x0 + 3, y0 + 3, sky); c.rect(x0 + 1, y0 + 3, x0 + 3, y0 + 3, ground)
        c.rect(x0 + 2, y0 - 1, x0 + 2, y0, "#d9839a")


# ceiling 0-1, wallpaper 2-20, rail 21, lower wall 22-30, baseboard 31, skirting 32
NIGHT_BANDS = [[0, 2, "#263159"], [2, 19, NAVY], [21, 1, CREAM], [22, 9, "#2a365e"], [31, 1, CREAM],
               [32, 1, "#1d2647"]]

# key -> (title, draw, bands). The first is the default.
VARIANTS = {
    "sage": ("Sage", sage, SAGE_BANDS),
    "brick": ("Brick", brick, BRICK_BANDS),
    "hanok": ("Hanok", hanok, HANOK_BANDS),
    "night": ("Night sky", night, NIGHT_BANDS),
}
