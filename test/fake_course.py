"""Writes a small synthetic 2-hole course in the v9 course.json format, for smoke tests only.
The real Newport data comes from Golfr's build (course3.json)."""
import json, time, os, sys, math
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "fake_course.json")

def rect(x0, y0, x1, y1): return [[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]]
def circle(cx, cy, r, n=24):
    return [[[round(cx + r * math.cos(2 * math.pi * i / n), 2), round(cy + r * math.sin(2 * math.pi * i / n), 2)] for i in range(n)]]

F = [
    ["f", rect(-20, 40, 20, 345)],         # 0 fairway
    ["t", rect(-6, -14, 6, 4)],            # 1 tee
    ["g", circle(0, 370, 15)],             # 2 green, hole 1
    ["b", circle(18, 352, 6)],             # 3 bunker
    ["w", rect(32, 190, 70, 240)],         # 4 pond
    ["g", circle(0, 520, 13)],             # 5 green, hole 2
    ["t", rect(-6, 390, 6, 400)],          # 6 tee, hole 2
]
B = [[-150, -60], [150, -60], [150, 600], [-150, 600]]
row = "EaOaE"  # 40 open, 10 trees, 50 open, 10 trees, 40 open = 150 cells of 2 yd
def hole(n, par, yd, line, pin, g, si):
    return {"n": n, "par": par, "si": si, "yd": yd, "line": line, "o": [0, 0], "a": 0, "g": g, "pin": pin, "f": [], "len": yd[1],
            "fr": [-150, 600, 300, 660], "tm": row * 330, "tw": 150, "th": 330, "gc": pin,
            "gk": [0, 0.25, -0.1, 0, 0, 0, 0, 0, 0, 0], "pins": [["Center", pin[0], pin[1]], ["Back", pin[0], pin[1] + 6]], "graw": 0}
nowMin = int(time.time() // 60)
course = {
    "F": F, "R": [], "B": B,
    "H": [hole(1, 4, [372, 360, 320], [[0, 0], [0, 370]], [0, 370], 2, 5),
          hole(2, 3, [140, 125, 105], [[0, 395], [0, 520]], [0, 520], 5, 17)],
    "E": {"x0": -200, "y0": -200, "c": 8, "nx": 60, "ny": 110, "base": 1700, "m": "v" * (60 * 110)},
    "FC": [[nowMin - 30 + 60 * k, 41 + k, 9, 300] for k in range(6)],
    "OBS": {"t": "", "tempF": 41, "mph": 9, "dir": 300, "station": "TEST"},
    "FCAT": time.strftime("%Y-%m-%dT%H:%M:%S", time.gmtime()),
}
json.dump(course, open(out, "w"))
print("wrote", out)
