"""
Rekap Tahunan titik panas se-Indonesia (per provinsi & kabupaten/kota) – untuk semua pengguna Pantau Rimbak
============================================================================================================

Sumber (resmi, NASA FIRMS, tanpa olahan selain menghitung):
  * tahun yang arsip tahunannya sudah terbit: arsip Standard Processing per negara
      https://firms.modaps.eosdis.nasa.gov/data/country/<sensor>/<tahun>/<sensor>_<tahun>_Indonesia.csv
  * tahun berjalan / tahun lalu yang arsipnya belum terbit: NASA FIRMS Area API (SP bila sudah terbit, NRT sesudahnya),
    kunci MAP_KEY dari secret Actions (sama dengan pipeline.py / analisis_inti.py).
Sensor pembanding (seri konsisten, satu satelit per seri):
  * VIIRS NOAA-20 (375 m) – dipakai untuk jumlah & peringkat; pembanding = rata-rata 2019–tahun lalu (NOAA-20 beroperasi penuh sejak 2018).
  * MODIS Terra/Aqua (1 km) – pembanding 10 tahun.
  Suomi NPP tidak dipakai (berhenti beroperasi 2 Nov 2026) agar seri tidak patah.
Hanya deteksi tipe 0 (dugaan kebakaran vegetasi) pada arsip SP; API NRT tidak memuat kolom tipe (dihitung semua).
Batas wilayah: data/wilayah/kabupaten.geojson (BIG/BPS, Kepmendagri 2025). Titik di laut/luar batas tidak dihitung.

Keluaran:
  data/rekap_tahunan/<tahun>.json            ringkasan nasional, provinsi, kabupaten (+ status final/sementara)
  data/rekap_tahunan/bulanan/<kode_prov>.json  jumlah per kabupaten per bulan per sensor (dipakai grafik hujan vs titik panas)
  data/rekap_tahunan/indeks.json
Pemakaian:
  python scripts/rekap_tahunan.py                 # tahun lalu bila sudah lewat 2 Jan WIB (final) + tahun berjalan (sementara)
  python scripts/rekap_tahunan.py --tahun 2025    # satu tahun saja
  python scripts/rekap_tahunan.py --riwayat       # isi seri bulanan 2016–tahun lalu dari arsip tahunan (sekali)
"""
import os, sys, csv, json, datetime, collections, calendar
import numpy as np
import shapely
from shapely.geometry import shape

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import analisis_inti as AI

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "rekap_tahunan")
CACHE = os.environ.get("FIRMS_CACHE", "/tmp/firms_cache")
MULAI = 2016
SENSOR = {"v": ("VIIRS NOAA-20", "viirs-jpss1", 2019, ("VIIRS_NOAA20_SP", "VIIRS_NOAA20_NRT")),
          "m": ("MODIS Terra/Aqua", "modis", MULAI, ("MODIS_SP", "MODIS_NRT"))}
BBOX = "94.5,-11.5,141.5,6.5"
WIB = datetime.timezone(datetime.timedelta(hours=7))

# ---------------------------------------------------------------- batas kabupaten
KAB = json.load(open(os.path.join(ROOT, "data", "wilayah", "kabupaten.geojson"), encoding="utf-8"))["features"]
GEOM = [shape(f["geometry"]) for f in KAB]
GEOM = [g if g.is_valid else g.buffer(0) for g in GEOM]
TREE = shapely.STRtree(GEOM)
KODE = [f["properties"]["kode"] for f in KAB]
PROV = {}
for f in KAB:
    p = f["properties"]; PROV[p["kode_prov"]] = p["prov"]

def tetapkan(lon, lat):
    """indeks kabupaten per titik (-1 = di luar batas)."""
    out = np.full(len(lon), -1, dtype=np.int32)
    if not len(lon): return out
    pts = shapely.points(lon, lat)
    ip, ig = TREE.query(pts, predicate="intersects")
    out[ip] = ig          # titik di garis batas dua kabupaten: yang terakhir (jarang, tidak menggandakan hitungan)
    return out

def baca_csv(p, tahun, sp_arsip):
    """(bulan, lon, lat) array untuk satu tahun dari berkas CSV FIRMS."""
    bl, lo, la = [], [], []
    with open(p, encoding="utf-8") as f:
        for r in csv.DictReader(f):
            d = r.get("acq_date", "")
            if not d.startswith(str(tahun)): continue
            if sp_arsip and r.get("type", "0") not in ("0", ""): continue
            bl.append(int(d[5:7])); lo.append(float(r["longitude"])); la.append(float(r["latitude"]))
    return np.array(bl, dtype=np.int16), np.array(lo), np.array(la)

def kumpulkan(tahun, kunci):
    """Jumlah per kabupaten per bulan untuk satu sensor & tahun. Kembali (matriks [n_kab, 12], info) atau (None, info)."""
    nama, sp, y0, srcs = SENSOR[kunci]
    if tahun < y0 - (1 if kunci == "v" else 0): return None, {"sensor": nama, "tahun": tahun, "ada": False, "lengkap": True, "tidak_berlaku": True}
    M = np.zeros((len(KAB), 12), dtype=np.int32)
    p = AI._firms_csv(sp, tahun, CACHE)
    if p:
        bl, lo, la = baca_csv(p, tahun, True); info = {"sensor": nama, "tahun": tahun, "ada": True, "sumber": f"arsip tahunan SP ({sp}_{tahun}_Indonesia.csv)", "lengkap": True}
    else:
        key = AI._firms_key()
        if not key: return None, {"sensor": nama, "tahun": tahun, "ada": False, "lengkap": False, "alasan": "arsip tahunan belum terbit & kunci FIRMS API tidak tersedia"}
        d0 = datetime.date(tahun, 1, 1); d1 = min(datetime.date(tahun, 12, 31), datetime.datetime.now(WIB).date() - datetime.timedelta(days=1))
        bl, lo, la, celah = [], [], [], []; d = d0; AI._TUNGGU["dtk"] = 0
        while d <= d1:
            n = min(5, (d1 - d).days + 1); a, b = d.isoformat(), (d + datetime.timedelta(days=n - 1)).isoformat(); tgl = set(); ada = False
            for src in AI._sumber_periode(srcs, a, b):
                q = AI._firms_nrt(src, a, n, CACHE, BBOX)
                if not q: continue
                ada = True; ini = set()
                with open(q, encoding="utf-8") as f:
                    for r in csv.DictReader(f):
                        t = r.get("acq_date", "")
                        if t in tgl or not (a <= t <= b) or r.get("type", "0") not in ("0", ""): continue
                        ini.add(t); bl.append(int(t[5:7])); lo.append(float(r["longitude"])); la.append(float(r["latitude"]))
                tgl |= ini
            if not ada: celah.append([a, b])
            d += datetime.timedelta(days=n)
        bl, lo, la = np.array(bl, dtype=np.int16), np.array(lo), np.array(la)
        info = {"sensor": nama, "tahun": tahun, "ada": True, "sumber": f"NASA FIRMS Area API {srcs[0]} lalu {srcs[1]} s.d. {d1.isoformat()}",
                "sampai": d1.isoformat(), "lengkap": not celah and d1 == datetime.date(tahun, 12, 31), "celah": celah}
    k = tetapkan(lo, la); ok = k >= 0
    np.add.at(M, (k[ok], bl[ok] - 1), 1)
    info["titik"] = int(len(k)); info["di_luar_batas"] = int((~ok).sum())
    return M, info

# ---------------------------------------------------------------- simpan/baca seri bulanan per provinsi
def muat_bulanan():
    D = {}
    d = os.path.join(OUT, "bulanan")
    if os.path.isdir(d):
        for fn in os.listdir(d):
            if fn.endswith(".json"): D.update(json.load(open(os.path.join(d, fn), encoding="utf-8"))["kab"])
    return D

def simpan_bulanan(D, meta):
    d = os.path.join(OUT, "bulanan"); os.makedirs(d, exist_ok=True)
    per = collections.defaultdict(dict)
    for i, f in enumerate(KAB):
        kd = KODE[i]
        if kd in D: per[f["properties"]["kode_prov"]][kd] = D[kd]
    for kp, isi in per.items():
        json.dump({"prov": PROV[kp], "kab": isi, "keterangan": "jumlah deteksi titik panas per bulan (indeks 0 = Januari); v = VIIRS NOAA-20, m = MODIS Terra/Aqua; null = tidak ada data",
                   "status_tahun": meta}, open(os.path.join(d, f"{kp}.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

def isi_tahun(D, tahun, M, kunci):
    for i, kd in enumerate(KODE):
        D.setdefault(kd, {"v": {}, "m": {}})[kunci][str(tahun)] = None if M is None else [int(x) for x in M[i]]

# ---------------------------------------------------------------- ringkasan satu tahun
def jumlah_periode(arr, bulan_akhir, frac):
    """jumlah bulan 1..bulan_akhir; bulan terakhir diperhitungkan sebagian (frac) – untuk tahun berjalan."""
    if arr is None: return None
    s = sum(arr[:bulan_akhir - 1]) + arr[bulan_akhir - 1] * frac
    return s

NAMA_BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"]
def selesai(m):   # data setahun (atau s.d. hari ini) lengkap tanpa celah
    return bool(m) and all(v.get("lengkap") for v in m.values()) and any(v.get("ada") for v in m.values())

def final(m):   # final = semua sensor dari arsip tahunan resmi NASA (SP); tahun penuh dari API SP/NRT masih "sementara" dan dihitung ulang
    return selesai(m) and all(v.get("tidak_berlaku") or str(v.get("sumber", "")).startswith("arsip tahunan") for v in m.values())

def ringkas(D, tahun, meta):
    m_info = meta.get(str(tahun), {})
    final = globals()["final"](m_info)
    sampai = min([v.get("sampai") for v in m_info.values() if v.get("sampai")] or [f"{tahun}-12-31"])
    sd = datetime.date.fromisoformat(sampai); ba = sd.month; frac = sd.day / calendar.monthrange(tahun, sd.month)[1]
    if sd == datetime.date(tahun, 12, 31): ba, frac = 12, 1.0
    setahun = selesai(m_info) and sd == datetime.date(tahun, 12, 31)
    def seri(kd, k, y, penuh=False):
        a = D.get(kd, {}).get(k, {}).get(str(y))
        if a is None: return None
        return float(sum(a)) if penuh else jumlah_periode(a, ba, 1.0 if y == tahun else frac)
    base = {"v": list(range(SENSOR["v"][2], tahun)), "m": list(range(max(MULAI, tahun - 10), tahun))}
    def stat(kds):
        o = {}
        for k in ("v", "m"):
            n = [seri(kd, k, tahun) for kd in kds]; n = None if all(x is None for x in n) else sum(x or 0 for x in n)
            by = []
            for y in base[k]:
                vals = [seri(kd, k, y) for kd in kds]
                if all(x is None for x in vals): continue
                by.append(sum(x or 0 for x in vals))
            r = sum(by) / len(by) if by else None
            o[k] = {"n": None if n is None else round(n), "rata": None if r is None else round(r, 1), "tahun_pembanding": len(by),
                    "perubahan_pct": None if (n is None or not r) else round((n - r) / r * 100, 1)}
        return o
    semua = KODE
    nas = stat(semua)
    # seri nasional per tahun & per bulan
    per_tahun = {k: {} for k in ("v", "m")}
    for k in ("v", "m"):
        for y in range(MULAI, tahun + 1):
            vals = [D.get(kd, {}).get(k, {}).get(str(y)) for kd in semua]
            if all(v is None for v in vals): continue
            per_tahun[k][str(y)] = int(sum(sum(v) for v in vals if v))
    bulan = {}
    for k in ("v", "m"):
        cur = [0] * 12; avg = [0.0] * 12; nb = 0
        for kd in semua:
            a = D.get(kd, {}).get(k, {}).get(str(tahun))
            if a: cur = [c + x for c, x in zip(cur, a)]
        for y in base[k]:
            vals = [D.get(kd, {}).get(k, {}).get(str(y)) for kd in semua]
            if all(v is None for v in vals): continue
            nb += 1
            for kd_v in vals:
                if kd_v: avg = [s + x for s, x in zip(avg, kd_v)]
        bulan[k] = {"tahun_ini": cur, "rata": [round(x / nb, 1) for x in avg] if nb else None}
    prov = []
    for kp, nm in sorted(PROV.items()):
        kds = [KODE[i] for i, f in enumerate(KAB) if f["properties"]["kode_prov"] == kp]
        s = stat(kds); prov.append({"kode": kp, "nama": nm, **s})
    prov.sort(key=lambda x: -(x["v"]["n"] or 0))
    for i, p in enumerate(prov): p["peringkat"] = i + 1
    kab = []
    for i, f in enumerate(KAB):
        p = f["properties"]; s = stat([KODE[i]])
        kab.append({"kode": KODE[i], "kab": p["kab"], "prov": p["prov"], **s})
    kab.sort(key=lambda x: -(x["v"]["n"] or 0))
    for i, k in enumerate(kab): k["peringkat"] = i + 1
    naik = sorted([k for k in kab if (k["v"]["n"] or 0) >= 50 and k["v"]["perubahan_pct"] is not None], key=lambda x: -x["v"]["perubahan_pct"])[:10]
    return {"tahun": tahun, "status": "final" if final else "sementara", "periode": f"{tahun}-01-01 s.d. {sampai}",
            "diperbarui_utc": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%MZ"),
            "pembanding": {"v": f"rata-rata {base['v'][0]}–{base['v'][-1]}" if base["v"] else None, "m": f"rata-rata {base['m'][0]}–{base['m'][-1]}" if base["m"] else None,
                           "periode_sama": not final and not setahun, "catatan_periode": None if final else ("setahun penuh dari data awal NASA FIRMS (Standard Processing lalu near real-time); angka final setelah arsip tahunan NASA terbit" if setahun else f"tahun berjalan: dibandingkan dengan periode yang sama (1 Januari–{sd.day} {NAMA_BULAN[sd.month - 1]}) tahun-tahun pembanding; bulan terakhir diperhitungkan sebanding jumlah harinya (perkiraan)")},
            "sensor": {"v": SENSOR["v"][0] + " (375 m)", "m": SENSOR["m"][0] + " (1 km)"},
            "nasional": nas, "per_tahun": per_tahun, "per_bulan": bulan,
            "provinsi": prov, "kabupaten_teratas": kab[:25], "kenaikan_terbesar": naik,
            "kabupaten": {k["kode"]: [k["v"]["n"], k["v"]["rata"], k["m"]["n"], k["m"]["rata"], k["peringkat"], k["kab"], k["prov"]] for k in kab},
            "kolom_kabupaten": ["viirs", "viirs_rata", "modis", "modis_rata", "peringkat", "kabupaten", "provinsi"],
            "sumber_data": m_info,
            "catatan": ["Data: NASA FIRMS (Fire Information for Resource Management System), DOI 10.5067/FIRMS/VIIRS/VJ114IMG.002 & 10.5067/FIRMS/MODIS/MCD14ML.",
                        "Jumlah = deteksi titik panas, bukan jumlah kejadian kebakaran: satu kebakaran dapat terdeteksi beberapa kali oleh satelit yang sama/lintasan berbeda.",
                        "Hanya deteksi tipe 0 (dugaan kebakaran vegetasi) pada arsip final; data near real-time tidak memuat kolom tipe.",
                        "Batas kabupaten/kota: BIG/BPS (Kepmendagri 2025). Titik di laut atau di luar batas tidak dihitung.",
                        ] + ([] if final else ["Status 'sementara': arsip tahunan final NASA untuk tahun ini belum terbit; angka diperbarui otomatis tiap pekan dan dapat sedikit berubah."])}

def main():
    os.makedirs(OUT, exist_ok=True); os.makedirs(CACHE, exist_ok=True)
    sekarang = datetime.datetime.now(WIB)
    meta_f = os.path.join(OUT, "status_sumber.json")
    meta = json.load(open(meta_f)) if os.path.exists(meta_f) else {}
    D = muat_bulanan()
    if "--tahun" in sys.argv:
        target = [int(sys.argv[sys.argv.index("--tahun") + 1])]
    else:
        target = [sekarang.year]
        if not (sekarang.month == 1 and sekarang.day < 2): target.insert(0, sekarang.year - 1)
    hitung = set(target)
    if "--riwayat" in sys.argv: hitung |= set(range(MULAI, sekarang.year))
    # tahun yang belum pernah dihitung atau belum final → hitung ulang
    for y in range(MULAI, sekarang.year + 1):
        if not final(meta.get(str(y), {})): hitung.add(y)
    for y in sorted(hitung):
        if y > sekarang.year: continue
        meta[str(y)] = {}
        for k in ("v", "m"):
            M, info = kumpulkan(y, k); meta[str(y)][k] = info
            isi_tahun(D, y, M, k)
            print(f"{y} {SENSOR[k][0]:16} {info.get('sumber', info.get('alasan', '-'))} · titik {info.get('titik', 0)}")
    json.dump(meta, open(meta_f, "w"), indent=1, ensure_ascii=False)
    simpan_bulanan(D, {y: ("final" if final(m) else "sementara") for y, m in meta.items()})
    idx_f = os.path.join(OUT, "indeks.json")
    idx = json.load(open(idx_f)) if os.path.exists(idx_f) else {"tahun": {}}
    for y in target:
        if y < 2019: continue
        R = ringkas(D, y, meta)
        if R["nasional"]["v"]["n"] is None: print(f"{y}: data VIIRS NOAA-20 belum ada – rekap dilewati"); continue
        json.dump(R, open(os.path.join(OUT, f"{y}.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
        idx["tahun"][str(y)] = {"status": R["status"], "periode": R["periode"], "titik_viirs": R["nasional"]["v"]["n"], "perubahan_pct": R["nasional"]["v"]["perubahan_pct"]}
        print(f"Rekap {y} ({R['status']}): VIIRS NOAA-20 {R['nasional']['v']['n']} titik vs {R['pembanding']['v']} {R['nasional']['v']['rata']} ({R['nasional']['v']['perubahan_pct']} %)")
    idx["diperbarui_utc"] = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%MZ")
    idx["terbaru"] = max(idx["tahun"], key=int) if idx["tahun"] else None
    json.dump(idx, open(idx_f, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

if __name__ == "__main__":
    main()
