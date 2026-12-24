"""Extract roof tiers and canopy patches from NRCan Lower Mainland LiDAR."""
import shapely.geometry as geom
import shapely as sh
from rasterio.features import shapes
import json
import numpy as np
import rasterio as rio
from rasterio.warp import reproject, Resampling
from affine import Affine
from pathlib import Path

kx = 111320 * np.cos(np.radians(49.2935))


def sample(asset, x, z, w, h):
    lon = -123.12 + x / kx
    lat = 49.283 - z / 110540
    with rio.Env(
        GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR",
        GDAL_HTTP_MAX_RETRY="2",
        GDAL_HTTP_TIMEOUT="25",
        GDAL_HTTP_MULTIRANGE="SERIAL",
        CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".tif",
    ):
        with rio.open("/vsicurl/" + asset) as src:
            out = np.zeros((h, w), dtype="float32")
            reproject(
                rio.band(src, 1),
                out,
                dst_transform=Affine(1 / kx, 0, lon, 0, -1 / 110540, lat),
                dst_crs="EPSG:4326",
                dst_nodata=-999,
                resampling=Resampling.nearest,
            )
    return out


# Subset the national cloud-optimized rasters over HTTP, never fetch them whole.
URL = "https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-lidar/BC-Lower_Mainland_2016-1m-{}.tif"
areas = {"core": (-1530, -1150, 3000, 2350), "park": (-2650, -3480, 2250, 2330)}


def fetch(name):
    Path("qa").mkdir(exist_ok=True)
    path = Path("qa/" + name + "-canopy.npy")
    if path.exists():
        return np.load(path)
    x, z, w, h = areas[name]
    dsm, dtm = (sample(URL.format(kind), x, z, w, h) for kind in ("dsm", "dtm"))
    v = np.where((dsm > -999) & (dtm > -999), np.clip(dsm - dtm, 0, 240), 0)
    print(name, np.max(v), np.mean(v > 5), flush=True)
    result = np.rint(v * 10).astype(np.int16)
    np.save(path, result)
    return result




def profile(grid, footprint, old):
    poly = geom.Polygon(np.array(footprint).reshape(-1, 2)).buffer(0)
    if poly.geom_type != "Polygon" or poly.area < 65:
        return
    x, z, X, Z = poly.bounds
    ox, oz, w, h = areas["core"]
    if x < ox or z < oz or X >= ox + w or Z >= oz + h:
        return
    # Sample in facade-aligned metres to suppress stair steps from diagonal walls.
    rect = np.asarray(poly.minimum_rotated_rectangle.exterior.coords)
    a, b = rect[1] - rect[0]
    u, v = rect[3] - rect[0]
    width, length = np.hypot(a, b), np.hypot(u, v)
    if min(width, length) < 4:
        return
    n, m = round(width), round(length)
    tr = Affine(a / n, u / m, rect[0, 0], b / n, v / m, rect[0, 1])
    xx, zz = tr * np.meshgrid(np.arange(n) + 0.5, np.arange(m) + 0.5)
    inside = sh.contains_xy(poly.buffer(-1.35), xx, zz)
    cells = (
        0.1
        * grid[
            np.clip((zz - oz).astype(int), 0, h - 1),
            np.clip((xx - ox).astype(int), 0, w - 1),
        ]
    )
    vals = cells[inside]
    if len(vals) < 30 or np.mean(vals > 4) < 0.57:
        return
    low, mid, high, top = np.percentile(vals, [17, 52, 87, 97])
    # Retain newer construction when it is missing from the older survey.
    if (
        top < old * 0.58
        or top < 5
        or (old < 14 and high > max(35, old * 3) and (poly.area < 400 or mid < 35))
    ):
        return
    podium = high - low > 10 and low > 4 and poly.area > 300
    if not podium:
        if mid < 5:
            return
        return [round(float(np.percentile(vals, 62)), 1), []]
    base = round(float(np.median(vals[vals < (low + high) * 0.5])), 1)
    levels = []
    # Two bands separate office/hotel towers from their low podium and plant rooms.
    cap = round(float(np.median(vals[vals >= (low + high) * 0.5])), 1)
    for floor, threshold, ceiling in [
        (base, (base + cap) / 2, cap),
        (cap, (cap + top) / 2, round(float(top), 1)),
    ]:
        if ceiling - floor < 5:
            continue
        mask = np.pad((cells >= threshold) & sh.contains_xy(poly, xx, zz), 1)
        clean = (
            sum(
                mask[j : j + m, i : i + n].astype("uint8")
                for j in range(3)
                for i in range(3)
            )
            >= 5
        )
        for item, value in shapes(clean.astype("uint8"), mask=clean, transform=tr):
            part = (
                geom.shape(item)
                .buffer(0)
                .simplify(1.45)
                .intersection(poly.buffer(-0.22))
            )
            for sub in sh.get_parts(part):
                if sub.geom_type != "Polygon" or sub.area < max(55, poly.area * 0.025):
                    continue
                if floor != base and not any(
                    sh.contains_xy(
                        g, sub.representative_point().x, sub.representative_point().y
                    )
                    for _, _, _, g in levels
                ):
                    continue
                ring = np.array(sub.exterior.coords)[:-1]
                levels.append([floor, ceiling, np.round(ring, 1).ravel().tolist(), sub])
    if not levels:
        return [round(float(mid), 1), []] if mid > 5 else None
    return [base, [l[:3] for l in levels]]


def trees(city):
    ox, oz, w, h = areas["park"]
    canopy = fetch("park")
    result = []
    # One representative return per 14 m patch inside the park.
    for i in range(0, h - 14, 14):
        for j in range(0, w - 14, 14):
            x, z = j + ox, i + oz
            if z > -1580 or x > -675 or z < -3240 or x < -2480:
                continue
            patch = canopy[i : i + 14, j : j + 14]
            if (patch > 110).sum() < 81:
                continue
            r, c = np.unravel_index(patch.argmax(), patch.shape)
            height = round(patch[r, c] * 0.1)
            if 13 <= height <= 76:
                result.extend([x + int(c), z + int(r), height])
    # Mask the shoreline, buildings and travel lanes before drawing canopy.
    obstacles = [geom.Polygon(np.array(city["water"]).reshape(-1, 2)).buffer(2)]
    for _, width, path, *rest in city["roads"]:
        if min(path[1::2]) < -1450:
            obstacles.append(
                geom.LineString(np.array(path).reshape(-1, 2)).buffer(width + 5)
            )
    for _, ring in city["buildings"]:
        if min(ring[1::2]) < -1450:
            obstacles.append(geom.Polygon(np.array(ring).reshape(-1, 2)).buffer(3))
    pts = np.array(result).reshape(-1, 3)
    return (
        pts[~sh.contains_xy(sh.union_all(obstacles), pts[:, 0], pts[:, 1])]
        .ravel()
        .tolist()
    )


def extract():
    city = json.loads(Path("vancouver.json").read_text())
    grid = fetch("core")
    roofs = {}
    for i, (old, p) in enumerate(city["buildings"]):
        result = profile(grid, p, old)
        if result:
            roofs[i] = result
    crowns = trees(city)
    print(
        "profiles",
        len(roofs),
        "tiers",
        sum(len(r[1]) for r in roofs.values()),
        "crowns",
        len(crowns) // 3,
    )
    Path("survey.json").write_text(
        json.dumps(dict(roofs=roofs, crowns=crowns), separators=(",", ":")) + "\n"
    )


if __name__ == "__main__":
    extract()
