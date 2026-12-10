"""The office's floors: rows 33-39 under the skirting. Each floor gives `bands` (its rows as [first
row, rows, color], plank lines included) that office.js runs on past both sides of the picture, and
draws the picture itself (the bands plus any joints or pattern)."""


def oak(c):
    """Light oak planks: two plank lines across, joints staggered."""
    for y, h, color in OAK_BANDS:
        c.rect(0, y, 115, y + h - 1, color)
    for x, y0, y1 in ((18, 33, 34), (50, 33, 34), (84, 33, 34), (34, 36, 37), (68, 36, 37), (102, 36, 37),
                      (10, 39, 39), (58, 39, 39), (94, 39, 39)):
        c.rect(x, y0, x, y1, "#b3895d")


OAK_BANDS = [[33, 7, "#c49a6c"], [35, 1, "#b3895d"], [38, 1, "#b3895d"]]



def bands(c, rows):
    for y, h, color in rows:
        c.rect(0, y, 115, y + h - 1, color)


def walnut(c):
    """Dark walnut planks with a soft sheen along each board and staggered joints."""
    bands(c, WALNUT_BANDS)
    for x, y0, y1 in ((22, 33, 34), (60, 33, 34), (96, 33, 34), (8, 36, 37), (42, 36, 37), (80, 36, 37),
                      (30, 39, 39), (70, 39, 39), (108, 39, 39)):
        c.rect(x, y0, x, y1, "#4f3324")
    for x0, y, n in ((6, 33, 5), (70, 33, 6), (50, 36, 4), (90, 36, 5), (14, 39, 4), (84, 39, 4)):
        c.rect(x0, y, x0 + n, y, "#86604a")


WALNUT_BANDS = [[33, 7, "#6e4a35"], [35, 1, "#4f3324"], [38, 1, "#4f3324"]]


def tatami(c):
    """Straw tatami mats, a woven texture with dark cloth borders where the mats meet."""
    bands(c, TATAMI_BANDS)
    for x, y0, y1 in ((38, 33, 35), (88, 33, 35), (14, 37, 39), (64, 37, 39), (106, 37, 39)):
        c.rect(x, y0, x + 1, y1, "#4d5b44")
    for x in range(3, 113, 6):
        c.dots([(x, 34), (x + 3, 38)], "#bcae72")


TATAMI_BANDS = [[33, 1, "#d3c690"], [34, 1, "#c7ba80"], [35, 1, "#d3c690"], [36, 1, "#4d5b44"],
                [37, 1, "#d3c690"], [38, 1, "#c7ba80"], [39, 1, "#d3c690"]]


def tile(c):
    """Cream terrazzo tiles with grout lines and colorful chips."""
    bands(c, TILE_BANDS)
    for x in range(9, 113, 14):
        c.rect(x, 33, x, 35, "#d3cabb")
    for x in range(16, 113, 14):
        c.rect(x, 37, x, 39, "#d3cabb")
    CHIPS = ["#e0a08c", "#8fb8a8", "#d7b871", "#9aa6c4"]
    for i, x in enumerate(range(3, 113, 5)):
        y = (33, 37, 34, 39, 35, 38)[i % 6]
        c.dots([(x, y)], CHIPS[i % 4])
        if i % 3 == 0:
            c.dots([(x + 1, y)], CHIPS[i % 4])


TILE_BANDS = [[33, 7, "#ece6da"], [36, 1, "#d3cabb"]]

VARIANTS = {
    "oak": ("Oak", oak, OAK_BANDS),
    "walnut": ("Walnut", walnut, WALNUT_BANDS),
    "tatami": ("Tatami", tatami, TATAMI_BANDS),
    "tile": ("Tile", tile, TILE_BANDS),
}
