"""The office's desks (draw within x 34-79, y 16-39). The secretary stands at (36, 19) in front of the
desk (its sprite is 24x18), so a chair, if any, goes around x 42-53 behind it. Every desk has a
monitor whose screen is exactly x 61-72 by y 18-24 (office.js lights it there: draw it dark), on a
desk top around row 28. Anything on the floor under it (a rug) is the desk's too."""
from .base import WOOD, WOOD_DARK, WOOD_LIGHT



def office(c):
    """A white office desk with a drawer unit, the monitor, a mug and a memo pad, a blue office chair,
    a red rug under it."""
    CHAIR, CHAIR_LIGHT = "#3e5c8a", "#5b7fc7"
    c.rect(35, 37, 78, 39, "#b85c4a")
    c.rect(35, 37, 78, 37, "#efe3cf"); c.rect(35, 39, 78, 39, "#efe3cf")
    for x in range(37, 78, 3):
        c.dots([(x, 38)], "#efe3cf")
    c.rect(38, 28, 76, 28, "#ece7dd")
    c.rect(38, 29, 76, 29, "#c9c2b5")
    c.rect(39, 30, 40, 37, "#8a8f98")
    c.rect(74, 30, 75, 37, "#8a8f98")
    c.rect(62, 30, 72, 35, "#d8d2c6")
    c.rect(62, 32, 72, 32, "#c9c2b5")
    c.rect(66, 31, 67, 31, "#8a8f98"); c.rect(66, 34, 67, 34, "#8a8f98")
    c.rect(60, 17, 73, 25, "#3a3f47")
    c.rect(61, 18, 72, 24, "#2a2f37")
    c.rect(66, 26, 67, 26, "#3a3f47")
    c.rect(63, 27, 70, 27, "#3a3f47")
    c.rect(74, 25, 75, 27, "#f4f1e8")
    c.dots([(76, 26)], "#f4f1e8")
    c.rect(74, 25, 75, 25, "#6b4a2e")
    c.rect(39, 27, 42, 27, "#f4f1e6")
    c.rect(44, 22, 51, 22, CHAIR)
    c.rect(43, 23, 52, 27, CHAIR)
    c.rect(44, 23, 51, 26, CHAIR_LIGHT)
    c.rect(44, 27, 51, 27, CHAIR)
    c.rect(42, 30, 53, 31, CHAIR)
    c.rect(42, 30, 53, 30, CHAIR_LIGHT)
    c.rect(47, 28, 48, 29, "#3a3f47")
    c.rect(47, 32, 48, 34, "#3a3f47")
    c.rect(43, 35, 52, 35, "#3a3f47")
    c.dots([(43, 36), (47, 36), (48, 36), (52, 36)], "#2a2f37")



def screen(c, bezel, x0=60, y0=17, x1=73, y1=25):
    """The monitor's bezel and its dark screen, exactly x 61-72 by y 18-24 (office.js lights it)."""
    c.rect(x0, y0, x1, y1, bezel)
    c.rect(61, 18, 72, 24, "#2a2f37")


def wooden(c):
    """A warm wooden desk with a shelf of books under it, a cream monitor, a green desk lamp, a wooden
    spindle chair and a sage rug."""
    LAMP, LAMP_DARK, GLOW = "#6f9a6a", "#557a52", "#fff1c4"
    c.rect(36, 37, 77, 39, "#9fb58f")
    c.rect(36, 37, 77, 37, "#f1ead8"); c.rect(36, 39, 77, 39, "#f1ead8")
    c.rect(36, 37, 36, 39, "#f1ead8"); c.rect(77, 37, 77, 39, "#f1ead8")
    for x in range(39, 75, 4):
        c.dots([(x, 38), (x + 1, 38)], "#c5d4b5")
    # top, apron, legs
    c.rect(37, 28, 77, 28, WOOD_LIGHT)
    c.rect(37, 29, 77, 29, WOOD)
    c.rect(38, 30, 76, 30, WOOD_DARK)
    c.rect(38, 31, 39, 37, WOOD); c.rect(39, 31, 39, 37, WOOD_DARK)
    c.rect(75, 31, 76, 37, WOOD); c.rect(76, 31, 76, 37, WOOD_DARK)
    # shelf of books under the top
    c.rect(61, 31, 74, 35, "#7a5236")
    c.rect(61, 36, 74, 36, WOOD_DARK)
    books = [("#5b7fc7", 32), ("#e0b65a", 31), ("#c95a4a", 33), ("#6f9a6a", 32), ("#f2a7b8", 31),
             ("#8f7bc0", 32), ("#efe3cf", 33)]
    for i, (col, top) in enumerate(books):
        c.rect(62 + i, top, 62 + i, 35, col)
    c.rect(70, 34, 73, 35, "#e0b65a"); c.rect(70, 33, 73, 33, "#5b7fc7")
    # monitor
    screen(c, "#efe8da")
    c.rect(60, 25, 73, 25, "#d8cfbd")
    c.rect(66, 26, 67, 26, "#d8cfbd")
    c.rect(64, 27, 69, 27, WOOD_DARK)
    # desk lamp
    c.rect(74, 27, 77, 27, LAMP_DARK)
    c.rect(76, 23, 76, 26, LAMP_DARK)
    c.rect(74, 20, 78, 21, LAMP)
    c.rect(75, 19, 77, 19, LAMP)
    c.rect(74, 21, 78, 21, LAMP_DARK)
    c.rect(75, 22, 77, 22, GLOW)
    # spindle chair behind
    c.rect(43, 21, 52, 22, WOOD)
    c.rect(43, 21, 52, 21, WOOD_LIGHT)
    for x in (43, 46, 49, 52):
        c.rect(x, 23, x, 29, WOOD_DARK)
    c.rect(42, 30, 53, 30, WOOD_LIGHT)
    c.rect(42, 31, 53, 31, WOOD)
    c.rect(43, 32, 43, 36, WOOD_DARK); c.rect(52, 32, 52, 36, WOOD_DARK)
    c.rect(44, 34, 51, 34, WOOD_DARK)


def gaming(c):
    """A black gaming desk with a rainbow light strip, a thin black monitor, a glowing keyboard, a
    little speaker, a PC tower with fans, a black and pink gaming chair and a dark rug."""
    BLACK, TOP, EDGE, PINK = "#24262d", "#3a3d47", "#4b4f5c", "#ff7aa8"
    RGB = ["#ff6b6b", "#ffb15c", "#ffe066", "#6be39a", "#5cc8ff", "#8f7bff", "#e07bff"]
    c.rect(36, 37, 77, 39, "#3b3557")
    c.rect(36, 37, 77, 37, "#5c5287"); c.rect(36, 39, 77, 39, "#5c5287")
    # top, light strip, legs
    c.rect(37, 28, 77, 28, TOP)
    c.rect(37, 29, 77, 29, BLACK)
    for i, x in enumerate(range(38, 77)):
        c.dots([(x, 30)], RGB[(i // 3) % len(RGB)])
    c.rect(38, 31, 40, 36, BLACK); c.rect(74, 31, 76, 36, BLACK)
    c.rect(37, 36, 41, 36, EDGE); c.rect(73, 36, 77, 36, EDGE)
    # PC tower with a glass side and fans
    c.rect(63, 31, 71, 36, BLACK)
    c.rect(64, 32, 70, 35, "#2e3140")
    c.dots([(65, 33), (66, 34), (68, 33), (69, 34)], "#5cc8ff")
    c.dots([(66, 33), (65, 34), (69, 33), (68, 34)], "#e07bff")
    c.rect(64, 36, 70, 36, EDGE)
    # monitor and keyboard
    screen(c, "#1b1d22")
    c.rect(61, 25, 72, 25, "#30333c")
    c.dots([(66, 25)], PINK)
    c.rect(66, 26, 67, 26, "#1b1d22")
    c.rect(64, 27, 69, 27, "#1b1d22")
    c.dots([(x, 27) for x in range(70, 74)], "#30333c")
    c.dots([(71, 27), (73, 27)], "#6be39a")
    # little speaker
    c.rect(75, 22, 77, 27, BLACK)
    c.dots([(76, 23)], EDGE)
    c.rect(75, 25, 77, 26, EDGE); c.dots([(76, 25)], "#8f7bff")
    # gaming chair
    c.rect(43, 20, 52, 29, BLACK)
    c.rect(44, 20, 44, 28, PINK); c.rect(51, 20, 51, 28, PINK)
    c.rect(46, 22, 49, 26, "#33363f")
    c.rect(42, 30, 53, 31, BLACK)
    c.rect(42, 30, 53, 30, TOP)
    c.rect(47, 32, 48, 34, "#5a5e6a")
    c.rect(43, 35, 52, 35, BLACK)
    c.dots([(43, 36), (47, 36), (48, 36), (52, 36)], "#14151a")


def pastel(c):
    """A mint desk with a pink drawer cart, a pink monitor, a pencil cup and a little plant, a round pink
    chair and a pink checked rug."""
    MINT, MINT_DARK, MINT_LIGHT = "#a8dcc4", "#86c2a7", "#cdeee0"
    PINK, PINK_DARK, PINK_LIGHT = "#f6bccb", "#e597ad", "#fbdbe3"
    for y in range(37, 40):
        for x in range(36, 78):
            c.dots([(x, y)], PINK if (x // 2 + y) % 2 == 0 else "#fdf3f5")
    # top with rounded corners, legs
    c.rect(38, 28, 76, 28, MINT_LIGHT)
    c.rect(37, 29, 77, 29, MINT)
    c.rect(38, 30, 76, 30, MINT_DARK)
    c.rect(39, 31, 39, 36, MINT_DARK); c.rect(75, 31, 75, 36, MINT_DARK)
    c.dots([(38, 36), (40, 36), (74, 36), (76, 36)], MINT_DARK)
    # drawer cart
    c.rect(63, 31, 72, 36, PINK)
    c.rect(63, 31, 72, 31, PINK_LIGHT)
    c.rect(63, 33, 72, 33, PINK_DARK); c.rect(63, 35, 72, 35, PINK_DARK)
    c.dots([(67, 32), (68, 32), (67, 34), (68, 34)], "#ffffff")
    c.dots([(64, 36), (71, 36)], "#c9c2b5")
    # monitor
    screen(c, PINK)
    c.rect(60, 25, 73, 25, PINK_DARK)
    c.dots([(66, 25), (67, 25)], "#ffffff")
    c.rect(66, 26, 67, 26, PINK_DARK)
    c.rect(64, 27, 69, 27, PINK)
    # pencil cup and plant
    c.rect(74, 25, 75, 27, "#c9b8e8")
    c.dots([(74, 24)], "#ffe066"); c.dots([(75, 23)], "#5cc8ff"); c.dots([(75, 24)], "#5cc8ff")
    c.rect(76, 26, 77, 27, "#fdf3f5")
    c.dots([(76, 25), (77, 24), (76, 23)], "#7cc08a")
    c.dots([(77, 25)], "#5c9a5a")
    # chair
    c.rect(44, 22, 51, 27, PINK)
    c.rect(43, 23, 52, 26, PINK)
    c.rect(45, 23, 50, 26, PINK_LIGHT)
    c.rect(42, 30, 53, 31, PINK)
    c.rect(42, 31, 53, 31, PINK_DARK)
    c.rect(47, 28, 48, 29, "#e8e2d6")
    c.rect(43, 32, 43, 36, "#e8e2d6"); c.rect(52, 32, 52, 36, "#e8e2d6")


VARIANTS = {
    "office": ("Office desk", office, {}),
    "wooden": ("Wooden desk", wooden, {}),
    "gaming": ("Gaming desk", gaming, {}),
    "pastel": ("Pastel desk", pastel, {}),
}
