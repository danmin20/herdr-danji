"""The office's beds, against the wall on the left (draw within x 0-35, y 16-39). Seen from the front.
Each bed gives:
  sleeper  [x, y]: where office.js puts the 24x18 sleep sprite (its head is rows 0-9, the pillow
           should sit under rows 7-10 of it) and where the secretary stands on its way in and out
  quilt    [x0, y0, x1, y1]: the cells cut out as the bed's quilt picture, drawn over the sleeper
           (the sleep sprite shows rows 0-11; everything from its row 12 down must be under the quilt)
  hit      [x, y, w, h]: the bed's click area
The bed is drawn made and empty; the same cells under the quilt box are its quilt."""
from .base import WOOD, WOOD_DARK, WOOD_LIGHT


def wood(c):
    """A wooden bed: headboard, a pillow, the top sheet folded over a pink quilt, the foot and legs."""
    SHEET, SHEET_SHADE, QUILT, QUILT_EDGE = "#fbf7ee", "#e9e2d2", "#f2a7b8", "#d9839a"
    c.rect(6, 21, 29, 21, WOOD_LIGHT)
    c.rect(5, 22, 30, 32, WOOD)
    c.rect(5, 22, 5, 32, WOOD_DARK); c.rect(30, 22, 30, 32, WOOD_DARK)
    c.rect(7, 23, 28, 23, WOOD_DARK)
    c.rect(8, 27, 27, 27, "#ffffff")
    c.rect(7, 28, 28, 29, "#ffffff")
    c.rect(7, 29, 28, 29, "#e3ddd0")
    c.dots([(7, 28), (28, 28)], "#ece7dc")
    c.rect(6, 30, 29, 30, "#f4f1e6")
    c.rect(5, 31, 30, 31, SHEET)
    c.rect(5, 32, 30, 32, SHEET_SHADE)
    c.rect(5, 33, 30, 36, QUILT)
    c.rect(5, 36, 30, 36, "#e897ab")
    c.dots([(9, 34), (16, 35), (22, 34), (27, 35)], QUILT_EDGE)
    c.rect(4, 37, 31, 37, WOOD_DARK)
    c.dots([(5, 38), (30, 38)], "#6b4a2e")



def canopy(c):
    """A white canopy bed: posts holding a pink valance strung with fairy lights, tied-back drapes, a
    white headboard with a pink panel, and a lavender quilt with little hearts."""
    FRAME, FRAME_SHADE, PINK, PINK_DARK = "#f7f3ec", "#ddd5c7", "#f4bccb", "#e59cb2"
    QUILT, QUILT_SHADE, QUILT_DOT = "#c9b8e8", "#b29fd6", "#f7f3ec"
    # posts and top rail
    c.rect(3, 16, 32, 16, FRAME)
    c.rect(3, 16, 4, 37, FRAME); c.rect(31, 16, 32, 37, FRAME)
    c.rect(4, 17, 4, 37, FRAME_SHADE); c.rect(32, 17, 32, 37, FRAME_SHADE)
    # valance with scallops
    c.rect(5, 17, 30, 18, PINK)
    c.rect(5, 18, 30, 18, PINK_DARK)
    c.dots([(x, 19) for x in range(6, 30, 3)] + [(x + 1, 19) for x in range(6, 30, 3)], PINK)
    # drapes tied back at the posts
    for x in (5, 29):
        o = 1 if x == 5 else 0
        c.rect(x, 19, x + 1, 31, PINK)
        c.rect(x + o, 19, x + o, 21, PINK)
        c.dots([(x + (0 if x == 5 else 1), 23)], PINK_DARK)
        c.rect(x, 24, x + 1, 24, "#d77a96")
        c.rect(x, 31, x + 1, 31, PINK_DARK)
    c.dots([(7, 19), (7, 20), (28, 19), (28, 20)], PINK)
    # fairy lights swagged under the valance
    lights = ["#ffe58a", "#9fd8c8", "#ff9fb6", "#a9c8f2"]
    for i, x in enumerate(range(9, 28, 3)):
        c.dots([(x, 20 + (i % 2))], lights[i % 4])
    # headboard
    c.rect(9, 22, 26, 22, FRAME)
    c.rect(7, 23, 28, 32, FRAME)
    c.rect(9, 24, 26, 26, PINK)
    c.dots([(17, 24), (18, 24)], "#fbe2ea")
    # pillow, sheet, quilt
    c.rect(8, 27, 27, 27, "#ffffff")
    c.rect(7, 28, 28, 29, "#ffffff")
    c.rect(7, 29, 28, 29, "#e8e2f0")
    c.rect(5, 30, 30, 30, "#f4f1e6")
    c.rect(5, 31, 30, 31, "#fbf7ee")
    c.rect(5, 32, 30, 32, "#e9e2d2")
    c.rect(5, 33, 30, 36, QUILT)
    c.rect(5, 36, 30, 36, QUILT_SHADE)
    for x, y in ((8, 34), (14, 35), (20, 34), (26, 35)):
        c.dots([(x, y), (x + 1, y)], QUILT_DOT)
    c.rect(3, 37, 32, 37, FRAME_SHADE)
    c.dots([(4, 38), (31, 38)], "#bfb6a6")


def futon(c):
    """A futon (yo) laid on the floor: a thick white mattress, a mint buckwheat pillow, a coral quilt with white
    flowers over a folded sheet, and a paper floor lamp glowing beside it."""
    QUILT, QUILT_SHADE, FLOWER = "#f3a38f", "#dd8875", "#fff6ee"
    # paper lamp
    c.rect(1, 29, 2, 29, "#7a5236")
    c.rect(0, 30, 3, 30, "#7a5236")
    c.rect(0, 31, 3, 37, "#fff1c4")
    c.rect(0, 31, 0, 37, "#7a5236"); c.rect(3, 31, 3, 37, "#7a5236")
    c.rect(1, 34, 2, 34, "#e9d6a4")
    c.rect(0, 38, 3, 38, "#7a5236")
    # mattress top and pillow
    c.rect(6, 31, 32, 33, "#fbf7ee")
    c.rect(6, 31, 32, 31, "#efe8da")
    c.dots([(6, 31), (32, 31)], None)
    c.rect(10, 29, 30, 32, "#cfe6d8")
    c.rect(10, 32, 30, 32, "#a9cdb9")
    c.rect(11, 29, 29, 29, "#e2f1e7")
    c.rect(10, 29, 11, 32, "#9fc9b3"); c.rect(29, 29, 30, 32, "#9fc9b3")
    c.dots([(10, 29), (30, 29)], None)
    # folded sheet edge, quilt, mattress side
    c.rect(5, 34, 33, 34, "#ffffff")
    c.rect(5, 35, 33, 37, QUILT)
    c.rect(5, 37, 33, 37, QUILT_SHADE)
    for x, y in ((8, 35), (15, 36), (22, 35), (29, 36)):
        c.dots([(x, y)], FLOWER)
        c.dots([(x - 1, y), (x + 1, y)], "#f8c3b4")
    c.rect(5, 38, 33, 38, "#e9e2d2")
    c.rect(6, 39, 32, 39, "#cfc6b4")


def iron(c):
    """An iron bed: a black metal frame with bars and brass knobs, a white pillow and sheet, and a red
    plaid quilt."""
    IRON, IRON_LIGHT, BRASS = "#2f3138", "#545866", "#d9b45a"
    RED, RED_DARK, CREAM = "#d4675d", "#a94a45", "#f3dcc0"
    # posts with brass knobs
    for x in (5, 30):
        c.rect(x, 21, x, 38, IRON)
        c.dots([(x, 19)], BRASS); c.rect(x - 1, 20, x + 1, 20, BRASS)
    # arched top rail and bars
    c.rect(9, 21, 26, 21, IRON)
    c.dots([(7, 22), (8, 22), (27, 22), (28, 22), (6, 23), (29, 23)], IRON)
    c.dots([(10, 20), (11, 20), (24, 20), (25, 20)], IRON)
    c.rect(12, 20, 23, 20, IRON)
    c.rect(13, 19, 22, 19, IRON)
    c.rect(14, 19, 21, 19, IRON_LIGHT)
    c.rect(6, 26, 29, 26, IRON)
    for x in range(8, 29, 3):
        c.rect(x, 22 if 9 <= x <= 26 else 23, x, 26, IRON)
    c.dots([(17, 23), (18, 23), (16, 24), (19, 24), (17, 25), (18, 25)], IRON_LIGHT)
    # pillow, sheet
    c.rect(8, 27, 27, 27, "#ffffff")
    c.rect(7, 28, 28, 29, "#ffffff")
    c.rect(7, 29, 28, 29, "#e3ddd0")
    c.rect(6, 30, 29, 30, "#f4f1e6")
    c.rect(5, 31, 30, 31, "#fbf7ee")
    c.rect(5, 32, 30, 32, "#e9e2d2")
    # plaid quilt
    c.rect(5, 33, 30, 36, RED)
    for x in range(7, 31, 5):
        c.rect(x, 33, x, 36, RED_DARK)
    c.rect(5, 34, 30, 34, CREAM)
    for x in range(7, 31, 5):
        c.dots([(x, 34)], "#e8b9a0")
    c.rect(5, 36, 30, 36, RED_DARK)
    # foot rail and legs
    c.rect(4, 37, 31, 37, IRON)
    c.rect(6, 37, 29, 37, IRON_LIGHT)
    c.dots([(5, 39), (30, 39)], IRON)


VARIANTS = {
    "wood": ("Wooden bed", wood, {"sleeper": [6, 19], "quilt": [5, 31, 30, 36], "hit": [2, 17, 32, 23]}),
    "canopy": ("Canopy bed", canopy, {"sleeper": [6, 19], "quilt": [5, 31, 30, 36], "hit": [1, 16, 34, 24]}),
    "futon": ("Futon", futon, {"sleeper": [8, 22], "quilt": [5, 34, 33, 38], "hit": [0, 26, 36, 14]}),
    "iron": ("Iron bed", iron, {"sleeper": [6, 19], "quilt": [5, 31, 30, 36], "hit": [2, 17, 32, 23]}),
}
