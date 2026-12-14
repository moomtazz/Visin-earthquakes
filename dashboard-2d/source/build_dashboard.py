#!/usr/bin/env python3
"""
Builds the 2D dashboard as one 1920 x 1080 SVG from the cited data.

    python dashboard-2d/source/build_dashboard.py

Reads   data/earthquakes_indonesia_2016_2025_original.xlsx   (USGS ComCat, M5+, 2016-2025)
        data/ne_50m_land.geojson                             (Natural Earth 1:50m land)
Writes  dashboard-2d/source/dashboard.svg     the whole dashboard
        dashboard-2d/source/dashboard.html    the SVG with its web font, for the PNG render
        dashboard-2d/source/panels/*.svg      the same, one file per panel, for the Figma copy

Layout follows a dashboard-design brief: one headline, four headline numbers each with a
benchmark, then four panels read in the order of the reader questions (1 where, 2 how deep,
3 when, 4 what follows). Every number is computed here; nothing is typed in.
"""
import importlib.util
import json
import os
from html import escape

import pandas as pd
from shapely.geometry import Polygon

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
spec = importlib.util.spec_from_file_location("scene", os.path.join(ROOT, "immersive", "source", "build_scene.py"))
scene = importlib.util.module_from_spec(spec)
spec.loader.exec_module(scene)                      # reuse the immersive scene's data rules

W, H = 1920, 1080
FONT = "Plus Jakarta Sans"
COL = dict(s="#F1948A", i="#C0392B", d="#5B140B", ink="#141A22", muted="#5F6B7A", line="#9FB0C2",
           faint="#E3E8EE", land="#C5D0DC", coast="#9FB0C2", sea="#F0F4F8", bar="#BDC3C7",
           card="#FFFFFF", bg="#F7F8FA", cluster="#B9770E")
CLASS_NAME = dict(s="Shallow", i="Intermediate", d="Deep")


def text(x, y, s, size=14, color=COL["ink"], weight=400, anchor="start"):
    return (f'<text x="{x:.1f}" y="{y:.1f}" font-family="{FONT}" font-size="{size}" font-weight="{weight}" '
            f'fill="{color}" text-anchor="{anchor}">{escape(str(s))}</text>')


def rect(x, y, w, h, fill, rx=0, extra=""):
    return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx}" fill="{fill}" {extra}/>'


def dots(points, fill, edge=False):
    """Many circles as one path: [(x, y, r)]; edge adds a thin white rim so coastal dots stand off the land."""
    d = "".join(f"M{x - r:.1f} {y:.1f}a{r:.1f} {r:.1f} 0 1 0 {2 * r:.1f} 0a{r:.1f} {r:.1f} 0 1 0 {-2 * r:.1f} 0" for x, y, r in points)
    return f'<path d="{d}" fill="{fill}"' + (' stroke="#FFFFFF" stroke-width="0.35"' if edge else '') + '/>'


def card(x, y, w, h, num, title, sub):
    out = [rect(x, y, w, h, COL["card"], 12, 'stroke="#E3E8EE"')]
    out.append(text(x + 24, y + 40, title, 20, weight=700))
    out.append(text(x + 24, y + 64, sub, 14, COL["muted"]))
    return out


def main():
    df = pd.read_excel(scene.XLSX, sheet_name=0)
    df["time"] = pd.to_datetime(df["time"])
    df = df.sort_values("time").reset_index(drop=True)
    df["year"] = df["time"].dt.year
    df["cls"] = df["depth"].map(scene.depth_class)
    df["region"] = [scene.region(lo, la) for lo, la in zip(df["longitude"], df["latitude"])]
    n = len(df)
    years = sorted(int(y) for y in df["year"].unique())
    per_year = df["year"].value_counts().sort_index()
    reg = df["region"].value_counts()
    top_key = reg.index[0]
    top_name, top_n = scene.REGION_NAME[top_key], int(reg.iloc[0])
    deep = df[df["cls"] == "d"]
    d_lo, d_hi = int(deep["longitude"].min()), int(deep["longitude"].max()) + 1
    m7 = []
    window = pd.Timedelta(days=scene.WINDOW_DAYS)
    for r in df[df["mag"] >= 7.0].itertuples():
        dist = df.apply(lambda q: scene.haversine_km(r.latitude, r.longitude, q.latitude, q.longitude), axis=1)
        after = int(((dist <= scene.NEAR_KM) & (df["time"] > r.time) & (df["time"] <= r.time + window)).sum())
        m7.append(dict(name=scene.short_place(r.place), year=int(r.year), mag=r.mag, depth=round(r.depth),
                       lon=r.longitude, lat=r.latitude, cls=r.cls, after=after))
    m7.sort(key=lambda e: e["depth"])
    n7 = {c: sum(e["cls"] == c for e in m7) for c in "sid"}
    med = {c: sorted(e["after"] for e in m7 if e["cls"] == c) for c in "sid"}
    med = {c: (v[len(v) // 2] if len(v) % 2 else (v[len(v) // 2 - 1] + v[len(v) // 2]) / 2) for c, v in med.items()}
    hot = per_year.sort_values(ascending=False).index[:2].tolist()
    mean_year = n / len(years)
    reg_year = df[df["region"] == top_key]["year"].value_counts()
    reg_mean = reg_year.sum() / len(years)

    panels = {}
    svg = [rect(0, 0, W, H, COL["bg"])]

    # ---------------------------------------------------------------- header and headline numbers
    head = [text(48, 70, "Indonesia's strong earthquakes: most strike the east, the deep ones only under the middle,", 34, weight=700),
            text(48, 112, "and big shallow ones bring more.", 34, weight=700),
            text(48, 144, f"{n:,} earthquakes of magnitude 5 or more, 2016-2025, 11 S-6 N, 95-141 E. Source: U.S. Geological Survey (USGS).", 16, COL["muted"])]
    # One headline number per reader question, in story order; the number is the finding, the line under it its benchmark.
    second_name, second_n = scene.REGION_NAME[reg.index[1]], int(reg.iloc[1])
    peak = hot[0]
    peak_up = int(100 * (per_year[peak] - mean_year) / mean_year + 0.5)   # half up, as the immersive scene rounds
    ratio = med["s"] / med["d"] if med["d"] else float("inf")
    kpis = [(f"{round(100 * top_n / n)}%", f"in {top_name}", f"{top_n} of {n:,}; next is {second_name} with {round(100 * second_n / n)}%", COL["ink"]),
            (f"{round(100 * len(deep) / n)}%", "deeper than 300 km", f"{len(deep)} earthquakes, all between {d_lo} and {d_hi} E", COL["d"]),
            (f"+{peak_up}%", f"in {peak}", f"{int(per_year[peak])} earthquakes vs a 10-year mean of {round(mean_year)}", COL["ink"]),
            (f"{ratio:g}x", "more aftershocks", f"after a shallow M7+ than a deep one (median {med['s']:g} vs {med['d']:g})", COL["ink"])]
    kx, kw, ky, kh = 48, (W - 96 - 3 * 24) / 4, 168, 104
    for i, (big, what, bench, c) in enumerate(kpis):
        x = kx + i * (kw + 24)
        head.append(rect(x, ky, kw, kh, COL["card"], 12, 'stroke="#E3E8EE"'))
        head.append(text(x + 24, ky + 54, big, 40, c, 700))
        head.append(text(x + 24 + 27 * len(big) + 22, ky + 46, what, 18, COL["ink"], 600))
        head.append(text(x + 24, ky + 84, bench, 14, COL["muted"]))
        if i == 2:                                            # the trend behind the peak: a sparkline of the ten years
            sx, sw, top_v = x + kw - 150, 126, per_year.max()
            pts = " ".join(f"{sx + j * sw / (len(years) - 1):.1f},{ky + 58 - per_year[y] / top_v * 34:.1f}" for j, y in enumerate(years))
            head.append(f'<polyline points="{pts}" fill="none" stroke="{COL["muted"]}" stroke-width="1.5"/>')
            j = years.index(peak)
            head.append(f'<circle cx="{sx + j * sw / (len(years) - 1):.1f}" cy="{ky + 58 - per_year[peak] / top_v * 34:.1f}" r="3.5" fill="{COL["i"]}"/>')
    panels["header"] = head
    svg += head

    # ---------------------------------------------------------------- 1 where: the map
    P1 = card(48, 296, 1100, 500, 1, "Where: most strong earthquakes hit eastern Indonesia",
              f"One dot per earthquake: colour = depth, size = magnitude. {top_name}: {top_n} of {n:,}.")
    mx, my, mw = 108, 378, 980
    mh = mw * 17 / 46
    X = lambda lon: mx + (lon - 95) / 46 * mw
    Y = lambda lat: my + (6 - lat) / 17 * mh
    P1.append(rect(mx, my, mw, mh, COL["sea"]))
    land = []
    for ring in scene.land_polygons((95.0, 141.0, -11.0, 6.0)):
        poly = Polygon(ring).simplify(0.01, preserve_topology=True)
        if poly.is_empty or poly.area < 0.002:
            continue
        pts = list(poly.exterior.coords)
        land.append("M" + "L".join(f"{X(a):.1f} {Y(b):.1f}" for a, b in pts) + "Z")
    P1.append(f'<path d="{"".join(land)}" fill="{COL["land"]}" stroke="{COL["coast"]}" stroke-width="0.35"/>')
    for lon in range(100, 141, 10):
        P1.append(text(X(lon), my + mh + 18, f"{lon} E", 14, COL["muted"], anchor="middle"))
    for lat in (5, 0, -5, -10):
        P1.append(text(mx + 6, Y(lat) + 4, "0" if lat == 0 else f"{abs(lat)} {'S' if lat < 0 else 'N'}", 14, COL["muted"]))
    rad = lambda m: 1.8 + (m - 5) * 1.4
    small = df[df["mag"] < 7]
    for c in "sid":                                         # deep ones drawn last, on top
        sub = small[small["cls"] == c]
        P1.append(dots([(X(r.longitude), Y(r.latitude), rad(r.mag)) for r in sub.itertuples()], COL[c], edge=True))
    for e in m7:
        x, y = X(e["lon"]), Y(e["lat"])
        P1.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rad(e["mag"]):.1f}" fill="{COL[e["cls"]]}" stroke="#fff" stroke-width="1.2"/>')
        P1.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rad(e["mag"]) + 4:.1f}" fill="none" stroke="{COL[e["cls"]]}" stroke-width="1.5"/>')
    P1.append(f'<ellipse cx="{X(124.05):.1f}" cy="{Y(0.62):.1f}" rx="{3.2 / 46 * mw:.1f}" ry="{1.5 / 17 * mh:.1f}" fill="none" stroke="{COL["cluster"]}" stroke-width="1.5" stroke-dasharray="5 4"/>')
    P1.append(text(X(120.6), Y(3.2), "Densest: Molucca Sea", 14, COL["cluster"], 600, "end"))
    for name, lon, lat in (("SUMATRA", 100.2, 0.6), ("BORNEO", 114, 0.5), ("JAVA", 110.2, -7.1), ("SULAWESI", 121.2, -3.9), ("PAPUA", 138, -4.4)):
        P1.append(text(X(lon), Y(lat), name, 14, COL["muted"], 600, "middle"))
    # legend, under the map, outside it
    ly = my + mh + 44
    lx = mx
    for c, lab in (("s", "Shallow 0-70 km"), ("i", "Intermediate 70-300 km"), ("d", "Deep over 300 km")):
        P1.append(f'<circle cx="{lx + 6}" cy="{ly - 4}" r="6" fill="{COL[c]}"/>')
        P1.append(text(lx + 18, ly, lab, 14))
        lx += 36 + len(lab) * 8.2
    for m in (5, 6, 7):
        P1.append(f'<circle cx="{lx + 6}" cy="{ly - 4}" r="{rad(m):.1f}" fill="{COL["muted"]}"/>')
        P1.append(text(lx + 18, ly, f"M{m}" + ("+ (ringed)" if m == 7 else ""), 14))
        lx += 66 if m < 7 else 0
    panels["p1_map"] = P1
    svg += P1

    # ---------------------------------------------------------------- 2 how deep: the cross-section, same x as the map
    P2 = card(48, 808, 1100, 232, 2, f"How deep: the deep ones sit only under the middle, {d_lo}-{d_hi} E",
              "Every earthquake at its longitude and depth, on the map's east-west scale.")
    sy, sh = 892, 120
    SY = lambda dep: sy + dep / 700 * sh
    P2.append(rect(mx, sy, mw, sh, COL["sea"]))
    P2.append(rect(X(d_lo), SY(300), X(d_hi) - X(d_lo), SY(700) - SY(300), COL["s"], 0, 'fill-opacity="0.08"'))
    for k in (70, 300, 700):
        P2.append(f'<line x1="{mx}" x2="{mx + mw}" y1="{SY(k):.1f}" y2="{SY(k):.1f}" stroke="{COL["faint"]}"/>')
        P2.append(text(mx + mw + 6, SY(k) + 4, f"{k} km", 14, COL["muted"]))
    for c in "sid":
        sub = df[df["cls"] == c]
        P2.append(dots([(X(r.longitude), SY(r.depth), 2.2) for r in sub.itertuples()], COL[c]))
    panels["p2_depth"] = P2
    svg += P2

    # ---------------------------------------------------------------- 3 when: years, split into the top region and the rest
    rx0, rw = 1172, 700
    peak = hot[0]
    P3 = card(rx0, 296, rw, 360, 3, f"When: {min(hot)} and {max(hot)} were the busiest years",
              f"Earthquakes per year; {top_name} in red. Dashed line: the 10-year mean, {round(mean_year)}.")
    bx, by, bw, bh = rx0 + 24, 392, rw - 48, 200
    top = per_year.max()
    step = bw / len(years)
    for i, y in enumerate(years):
        v, r = int(per_year[y]), int(reg_year.get(y, 0))
        h, hr = v / top * (bh - 30), r / top * (bh - 30)
        x = bx + i * step + 8
        P3.append(rect(x, by + bh - h, step - 16, h - hr, COL["bar"]))
        P3.append(rect(x, by + bh - hr, step - 16, hr, COL["i"]))
        P3.append(text(x + (step - 16) / 2, by + bh - h - 6, v, 14, COL["ink"] if y in hot else COL["muted"], 700 if y in hot else 400, "middle"))
        P3.append(text(x + (step - 16) / 2, by + bh + 18, str(y), 14, COL["ink"] if y in hot else COL["muted"], 600 if y in hot else 400, "middle"))
    mline = by + bh - mean_year / top * (bh - 30)
    P3.append(f'<line x1="{bx}" x2="{bx + bw}" y1="{mline:.1f}" y2="{mline:.1f}" stroke="{COL["ink"]}" stroke-dasharray="3 3"/>')
    P3.append(text(rx0 + 24, 640, f"{peak}: {top_name} alone had {int(reg_year.get(peak, 0))}, against {round(reg_mean)} in an average year.", 14, COL["muted"]))
    panels["p3_years"] = P3
    svg += P3

    # ---------------------------------------------------------------- 4 what follows: M5+ near each M7+ in the next 30 days
    P4 = card(rx0, 668, rw, 372, 4, "What follows: big shallow earthquakes bring more",
              f"M5+ within {int(scene.NEAR_KM)} km in the next {scene.WINDOW_DAYS} days after each M7+. Median: shallow {med['s']:g}, deep {med['d']:g}.")
    cols = [m7[:8], m7[8:]]
    for ci, col in enumerate(cols):
        cx0 = rx0 + 24 + ci * 340
        most = max(e["after"] for e in m7)
        for j, e in enumerate(col):
            y = 772 + j * 33
            P4.append(text(cx0 + 178, y + 5, f"{e['name']} '{str(e['year'])[2:]} · {e['depth']} km", 14, COL["ink"], anchor="end"))
            w = e["after"] / most * 110
            if w:
                P4.append(rect(cx0 + 186, y - 8, w, 16, COL[e["cls"]], 2))
            P4.append(text(cx0 + 192 + w, y + 5, e["after"], 14, COL["ink"], 600))
    panels["p4_after"] = P4
    svg += P4

    svg.append(text(48, 1066, "Data: USGS ANSS ComCat, accessed 6 Oct 2026; Natural Earth land. Times in UTC. Group 05 (Kay's Family), EA234506.", 14, COL["muted"]))

    def wrap(items, w=W, h=H):
        return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">' + "".join(items) + "</svg>"

    out = wrap(svg)
    open(os.path.join(HERE, "dashboard.svg"), "w", encoding="utf-8").write(out)
    font = FONT.replace(" ", "+")
    html = (f'<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" '
            f'href="https://fonts.googleapis.com/css2?family={font}:wght@400;600;700&display=block">'
            f'<style>html,body{{margin:0}}</style></head><body>{out}</body></html>')
    open(os.path.join(HERE, "dashboard.html"), "w", encoding="utf-8").write(html)
    os.makedirs(os.path.join(HERE, "panels"), exist_ok=True)
    for k, v in panels.items():
        open(os.path.join(HERE, "panels", k + ".svg"), "w", encoding="utf-8").write(wrap(v))
    print({k: len(wrap(v)) for k, v in panels.items()}, "full", len(out))


if __name__ == "__main__":
    main()
