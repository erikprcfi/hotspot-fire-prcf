"""
LAHAN KRITIS per Hutan Desa & untuk SHP unggahan – Pantau Rimbak PRCF
=====================================================================
Sumber: Peta Lahan Kritis Kabupaten Kapuas Hulu 2022 (kolom `kritis`: Tidak Kritis / Potensial Kritis / Agak Kritis / Kritis / Sangat Kritis;
kolom `bpdas`: wilayah kerja BPDAS), WGS84 – data/sumber/lahan_kritis/ (diserahkan Yayasan PRCF Indonesia, 2 Nov 2026).
Luas dihitung pada WGS 1984 UTM 49N (planimetrik) di dalam batas area. Disilangkan dengan tutupan lahan acuan yang dipakai aplikasi:
peta tahunan lokal ber-groundcheck bila ada (Nanga Lauk: PRCF 2025), selain itu Peta Penutupan Lahan KLHK/Kemenhut terbaru (2025).
Pemakaian:
  python scripts/lahan_kritis.py impor <berkas.shp|zip> <tahun>   → data/lahan_kritis/kapuashulu_<tahun>.geojson.gz (seluruh kabupaten)
  python scripts/lahan_kritis.py                                   → data/lahan_kritis/<lokasi>_<tahun>.geojson + <lokasi>.json untuk 6 Hutan Desa
Fungsi hitung(geom, klhk) dipakai juga oleh scripts/analisis_antrean.py (SHP unggahan) dan scripts/karbon_lahan.py.
"""
import os, sys, json, re, glob, gzip, zipfile, tempfile, datetime
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DATA = os.path.join(ROOT, "data"); OUT = os.path.join(DATA, "lahan_kritis")
KELAS = {"Tidak Kritis": 1, "Potensial Kritis": 2, "Agak Kritis": 3, "Kritis": 4, "Sangat Kritis": 5}
NAMA = {v: k for k, v in KELAS.items()}
HUTAN = {2001, 2002, 2004, 20041, 2005, 20051, 2006}
SUMBER = "Peta Lahan Kritis Kabupaten Kapuas Hulu 2022 (kelas: Tidak Kritis, Potensial Kritis, Agak Kritis, Kritis, Sangat Kritis; atribut BPDAS)"

def _epsg_utm(geom=None):
    """Zona UTM sesuai letak area (Indonesia: zona 46–54, utara/selatan); tanpa geom → 49N (Kapuas Hulu)."""
    if geom is None or geom.is_empty: return 32649
    c = geom.centroid; z = min(60, max(1, int((c.x + 180) // 6) + 1))
    return (32600 if c.y >= 0 else 32700) + z

def _utm(geom=None):
    import shapely
    from pyproj import Transformer
    TR = Transformer.from_crs(4326, _epsg_utm(geom), always_xy=True)
    return lambda g: shapely.transform(g, lambda c: np.column_stack(TR.transform(c[:, 0], c[:, 1])))

def impor(src, tahun):
    import shapefile, shapely
    from shapely.geometry import shape, mapping
    tmp = None
    if src.lower().endswith(".zip"):
        tmp = tempfile.mkdtemp(); zipfile.ZipFile(src).extractall(tmp); src = [os.path.join(r, f) for r, _, fs in os.walk(tmp) for f in fs if f.lower().endswith(".shp")][0]
    prj = open(src[:-4] + ".prj").read(); assert "GCS_WGS_1984" in prj or "WGS 84" in prj, "proyeksi harus WGS84 geografis"
    r = shapefile.Reader(src, encoding="utf-8"); F = []; tak = {}
    for s, rec in zip(r.shapes(), r.records()):
        d = rec.as_dict(); k = str(d.get("kritis", "")).strip()
        if k not in KELAS: tak[k] = tak.get(k, 0) + 1; continue
        g = shape(s.__geo_interface__).buffer(0)
        if g.is_empty: continue
        g = shapely.transform(g, lambda c: np.round(c, 6)).buffer(0)   # koordinat 6 desimal (≈ 0,1 m) agar berkas ringkas
        if g.is_empty: continue
        F.append({"type": "Feature", "properties": {"kode": KELAS[k], "kritis": k, "bpdas": str(d.get("bpdas", "")).strip()}, "geometry": mapping(g)})
    assert not tak, f"kelas tak dikenal: {tak}"
    os.makedirs(OUT, exist_ok=True)
    json.dump({"type": "FeatureCollection", "tahun": tahun, "sumber": SUMBER, "berkas": os.path.basename(src), "features": F}, gzip.open(os.path.join(OUT, f"kapuashulu_{tahun}.geojson.gz"), "wt"), separators=(",", ":"))
    print(len(F), "poligon lahan kritis disimpan")

_C = {}
def muat(bbox=None):
    """→ (tahun, [(geom, kode, bpdas)]) dari peta lahan kritis terbaru (dipotong bbox bila diberikan)."""
    from shapely.geometry import shape, box
    from shapely.strtree import STRtree
    fs = sorted(glob.glob(os.path.join(OUT, "*_*.geojson.gz")))
    if not fs: return None, []
    f = fs[-1]; y = int(re.search(r"_(\d{4})\.geojson\.gz$", f).group(1))
    if f not in _C:
        G = json.load(gzip.open(f, "rt"))["features"]; L = [(shape(x["geometry"]), x["properties"]["kode"], x["properties"]["bpdas"]) for x in G]
        _C[f] = (L, STRtree([g for g, _, _ in L]))
    L, T = _C[f]
    if bbox is None: return y, L
    return y, [L[i] for i in T.query(box(*bbox))]

SP_URL = "https://kspservices.big.go.id/satupeta/rest/services/PUBLIK/SUMBER_DAYA_ALAM_DAN_LINGKUNGAN/MapServer/49/query"
SP_SUMBER = ("Peta Lahan Kritis nasional skala 1:50.000 – Direktorat Jenderal Pengelolaan DAS dan Rehabilitasi Hutan, KLHK "
             "(kelas: Tidak Kritis, Potensial Kritis, Agak Kritis, Kritis, Sangat Kritis; atribut BPDAS), melalui Kebijakan Satu Peta – BIG")
SP_STATUS = {"gagal": False}       # True bila Satu Peta tidak terjangkau pada pemanggilan terakhir (untuk ditunda & dicoba lagi)
SP_PIKSEL = 0.0001                  # ± 11 m – cukup untuk peta skala 1:50.000
SP_WARNA = {1: (79, 0, 0), 2: (168, 82, 0), 3: (205, 137, 102), 4: (245, 202, 122), 5: (255, 255, 190)}   # simbologi resmi lapisan 49

def _sp(url, q, timeout=120, mentah=False):
    import urllib.request, urllib.parse, time
    for k in range(3):
        try:
            b = urllib.request.urlopen(urllib.request.Request(url + "?" + urllib.parse.urlencode(q), headers={"User-Agent": "PantauRimbak/1.0"}), timeout=timeout).read()
            return b if mentah else json.loads(b)
        except Exception:
            if k == 2: raise
            time.sleep(3 * (k + 1))

def muat_satupeta(geom):
    """→ [(geom, kode, bpdas)] dari Peta Lahan Kritis nasional (Satu Peta BIG) di dalam area; [] bila tidak terjangkau.
    Poligon sumbernya bisa sangat besar (puluhan MB per poligon), jadi peta diambil sebagai citra simbologi resmi (MapServer/export,
    piksel ± 11 m, per petak ≤ 2048 px), warna dicocokkan ke kelas, lalu divektorkan kembali di dalam batas area."""
    import io
    from PIL import Image
    from rasterio import features
    from rasterio.transform import from_origin
    from shapely.geometry import shape
    base = SP_URL.rsplit("/", 2)[0]; SP_STATUS["gagal"] = False
    try:
        bp = _sp(SP_URL, {"geometry": ",".join(map(str, geom.bounds)), "geometryType": "esriGeometryEnvelope", "inSR": "4326", "spatialRel": "esriSpatialRelIntersects",
                          "outFields": "bpdas", "returnGeometry": "false", "returnDistinctValues": "true", "f": "json"}, 60)
        if "error" in bp: raise RuntimeError(bp["error"])
        bpdas = sorted({str((f.get("attributes") or {}).get("bpdas") or "").strip() for f in bp.get("features", [])} - {""})
        if not bp.get("features"): return []
        W, S, E, N = geom.bounds; T = 2048 * SP_PIKSEL; L = []
        cw = np.array(list(SP_WARNA.values()), dtype=float); kk = list(SP_WARNA.keys())
        y = N
        while y > S:
            x = W
            while x < E:
                x1, y0 = min(E, x + T), max(S, y - T)
                w, h = max(1, int(round((x1 - x) / SP_PIKSEL))), max(1, int(round((y - y0) / SP_PIKSEL)))
                j = _sp(base + "/export", {"bbox": f"{x},{y0},{x1},{y}", "bboxSR": "4326", "imageSR": "4326", "size": f"{w},{h}", "layers": "show:49",
                                           "format": "png32", "transparent": "true", "dpi": "96", "f": "json"}, 120)
                ex = j["extent"]; im = np.asarray(Image.open(io.BytesIO(_sp(j["href"], {}, 180, True))).convert("RGBA"))
                tr = from_origin(ex["xmin"], ex["ymax"], (ex["xmax"] - ex["xmin"]) / im.shape[1], (ex["ymax"] - ex["ymin"]) / im.shape[0])
                rgb = im[..., :3].astype("float32"); dmin = np.full(im.shape[:2], np.inf, "float32"); kls = np.zeros(im.shape[:2], "uint8")
                for kode, c in zip(kk, cw):
                    dk = ((rgb - np.asarray(c, "float32")) ** 2).sum(-1); lebih = dk < dmin; kls[lebih] = kode; dmin[lebih] = dk[lebih]
                kls[(im[..., 3] < 128) | (dmin > 40 ** 2)] = 0
                M = features.rasterize([(geom, 1)], out_shape=kls.shape, transform=tr, fill=0, dtype="uint8")
                kls[M == 0] = 0
                for g, v in features.shapes(kls, mask=kls > 0, transform=tr):
                    L.append((shape(g).buffer(0), int(v), bpdas[0] if len(bpdas) == 1 else ", ".join(bpdas)))
                x = x1
            y = y0
        return L
    except Exception as e:
        SP_STATUS["gagal"] = True; print("  lahan kritis Satu Peta tidak terjangkau:", type(e).__name__); return []

def hitung(geom, klhk=None, lokal=None):
    """geom WGS84 → ringkasan lahan kritis; klhk = [(geom, kode)] peta tutupan lahan acuan (WGS84); lokal = nama sumber tutupan.
    Sumber: peta lahan kritis lokal (Kapuas Hulu 2022) bila menutup area; selain itu Peta Lahan Kritis nasional 1:50.000 (Satu Peta BIG)."""
    y, L = muat(geom.bounds); sumber = SUMBER
    if L:
        U0 = _utm(geom); cov0 = sum(U0(g.intersection(geom)).area for g, _, _ in L if g.intersects(geom)); tot0 = U0(geom).area
    if not L or cov0 < 0.95 * tot0:
        L2 = muat_satupeta(geom)
        if L2:
            U0 = _utm(geom); cov2 = sum(U0(g.intersection(geom)).area for g, _, _ in L2 if g.intersects(geom))
            if not L or cov2 > cov0: y, L, sumber = "KLHK 1:50.000", L2, SP_SUMBER
    if not L: return None
    return _ringkas(geom, y, L, sumber, klhk, lokal)

def _ringkas(geom, y, L, sumber, klhk=None, lokal=None):
    from shapely.ops import unary_union
    U = _utm(geom); gu = U(geom); per = {}; bp = {}; parts = {}
    for g, k, b in L:
        if not g.intersects(geom): continue
        x = U(g.intersection(geom))
        if x.is_empty or x.area <= 0: continue
        per[k] = per.get(k, 0) + x.area / 1e4; bp[b] = bp.get(b, 0) + x.area / 1e4; parts.setdefault(k, []).append(x)
    tot = gu.area / 1e4; cov = sum(per.values())
    out = {"tahun": y, "sumber": sumber, "luas_area_ha": round(tot, 4), "tercakup_ha": round(cov, 4),
           "kelas_ha": {NAMA[k]: round(v, 4) for k, v in sorted(per.items())}, "kelas_persen": {NAMA[k]: round(v / cov * 100, 2) for k, v in sorted(per.items())} if cov else {},
           "bpdas_ha": {k: round(v, 4) for k, v in bp.items()}, "metode": f"Luas pada WGS 1984 UTM {(_epsg_utm(geom) % 100)}{'N' if _epsg_utm(geom) < 32700 else 'S'} (planimetrik) di dalam batas area."}
    if klhk:
        KG = {}
        for g, kd in klhk:
            if g.intersects(geom):
                x = U(g.intersection(geom))
                if not x.is_empty: KG[kd] = unary_union([KG[kd], x]) if kd in KG else x
        PK = {k: unary_union(v) for k, v in parts.items()}; silang = []
        for k, gk in PK.items():
            for kd, gt in KG.items():
                if gk.intersects(gt):
                    a = gk.intersection(gt).area / 1e4
                    if a >= 0.0001: silang.append([NAMA[k], kd, round(a, 4)])
        out["silang_tutupan"] = {"sumber_tutupan": lokal or "Peta Penutupan Lahan KLHK", "baris": sorted(silang, key=lambda z: -z[2])}
        pr = lambda f: round(sum(a for kk, kd, a in silang if f(kk, kd)), 4)
        out["prioritas"] = {"kritis_bukan_hutan_ha": pr(lambda kk, kd: kk in ("Kritis", "Sangat Kritis") and kd not in HUTAN),
                            "agak_kritis_bukan_hutan_ha": pr(lambda kk, kd: kk == "Agak Kritis" and kd not in HUTAN),
                            "kritis_di_hutan_ha": pr(lambda kk, kd: kk in ("Agak Kritis", "Kritis", "Sangat Kritis") and kd in HUTAN),
                            "keterangan": "Prioritas rehabilitasi = lahan Kritis/Sangat Kritis dan Agak Kritis pada tutupan bukan hutan. Lahan Agak Kritis s.d. Sangat Kritis yang masih berhutan umumnya dipengaruhi lereng & bahaya erosi (penilaian resmi tidak hanya dari tutupan) – prioritas perlindungan, bukan penanaman; perbedaan tahun & skala peta dicek lapangan."}
    return out

def untuk_area(geom, klhk):
    """SHP unggahan / wilayah desa: lahan kritis + silang dengan peta KLHK terbaru yang menutup area (klhk = {tahun: [(geom, kode)]} dari muat_klhk)."""
    try:
        if not klhk: return hitung(geom)
        from pyproj import Geod
        G = Geod(ellps="WGS84"); A = abs(G.geometry_area_perimeter(geom)[0])
        cov = {y: sum(abs(G.geometry_area_perimeter(g.intersection(geom))[0]) for g, _ in P if g.intersects(geom)) for y, P in klhk.items()}
        ok = [y for y, c in cov.items() if c >= 0.98 * max(cov.values())]; y = max(ok) if ok else max(klhk)
        return hitung(geom, klhk[y], f"Peta Penutupan Lahan KLHK/Kemenhut {y}")
    except Exception as e:
        print("  lahan kritis gagal:", e); return None

def tutupan_acuan(lok):
    """Tutupan lahan acuan untuk silang: peta lokal tahun terbaru (data/tutupan_lokal) atau peta KLHK terbaru (data/klhk)."""
    from shapely.geometry import shape
    idx = os.path.join(DATA, "tutupan_lokal", "indeks.json"); I = json.load(open(idx)).get("lokasi", {}) if os.path.exists(idx) else {}
    if lok in I:
        y = min(I[lok]["tahun_maks"], 2025); f = os.path.join(DATA, "tutupan_lokal", f"{lok}_{y}.geojson")
        return [(shape(x["geometry"]).buffer(0), int(x["properties"]["kode"])) for x in json.load(open(f))["features"]], f"{I[lok]['nama']} – peta {y}", y
    T = sorted(int(m.group(1)) for f in os.listdir(os.path.join(DATA, "klhk")) for m in [re.match(rf"^{lok}_(\d{{4}})\.geojson$", f)] if m)
    if not T: return None, None, None
    f = os.path.join(DATA, "klhk", f"{lok}_{T[-1]}.geojson")
    return [(shape(x["geometry"]).buffer(0), int(x["properties"]["kode"])) for x in json.load(open(f))["features"]], f"Peta Penutupan Lahan KLHK/Kemenhut {T[-1]}", T[-1]

def main():
    if len(sys.argv) > 1 and sys.argv[1] == "impor": impor(sys.argv[2], int(sys.argv[3])); return
    from shapely.geometry import shape, mapping
    from shapely.ops import unary_union
    geo = json.load(open(os.path.join(DATA, "geo.json"))); U = _utm(); os.makedirs(OUT, exist_ok=True); idx = {"sumber": SUMBER, "lokasi": {}}
    for s in geo["sites"]:
        hd = unary_union([shape(f["geometry"]) for f in s["hd"]["features"]]).buffer(0); y, L = muat(hd.bounds)
        fs = []
        for g, k, b in L:
            if not g.intersects(hd): continue
            x = g.intersection(hd)
            if x.is_empty or U(x).area < 1: continue
            fs.append({"type": "Feature", "properties": {"kode": k, "kritis": NAMA[k], "bpdas": b, "luas_ha": round(U(x).area / 1e4, 4)}, "geometry": mapping(x)})
        json.dump({"type": "FeatureCollection", "lokasi": s["id"], "tahun": y, "sumber": SUMBER, "features": fs}, open(os.path.join(OUT, f"{s['id']}_{y}.geojson"), "w"), separators=(",", ":"))
        kl, nm, ty = tutupan_acuan(s["id"]); r = hitung(hd, kl, nm); r.update({"lokasi": s["id"], "hutan_desa": s["hd_nama"], "tahun_tutupan": ty, "dibuat_utc": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")})
        json.dump(r, open(os.path.join(OUT, f"{s['id']}.json"), "w"), ensure_ascii=False, indent=1); idx["lokasi"][s["id"]] = {"tahun": y, "poligon": len(fs)}
        print(s["id"], y, len(fs), r["kelas_ha"], r.get("prioritas", {}).get("kritis_bukan_hutan_ha"))
    json.dump(idx, open(os.path.join(OUT, "indeks.json"), "w"), ensure_ascii=False, indent=1)

if __name__ == "__main__":
    main()
