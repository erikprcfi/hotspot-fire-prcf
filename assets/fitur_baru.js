/* Pantau Rimbak – fitur umum gelombang 3 (Des 2026): sama untuk SEMUA pengguna (tamu, akun umum, wilayah SHP, Hutan Desa)
 *  rekaptahun : Rekap Tahunan titik panas se-Indonesia (data/rekap_tahunan, scripts/rekap_tahunan.py) + infografis PNG + bagikan
 *  statusdata : Status & sumber data (kesegaran tiap data, sumber resmi, hasil uji harian otomatis – API publik GitHub)
 *  hujantitik : Grafik hujan vs titik panas per bulan 2016–sekarang (kabupaten lokasi/wilayah; hujan ERA5 Open-Meteo)
 *  smartgps   : Ekspor ke SMART & GPS – titik panas + batas wilayah → paket ZIP (Shapefile, GPX, KML, CSV + petunjuk)
 *  timelapse  : Time-lapse citra satelit Sentinel-2 cloudless (EOX) per tahun 2016–2025 + unduh video/gambar
 *  kartuDekat : kartu "titik panas dekat lokasi/wilayah saya" di Beranda (jarak, arah, kompas)
 * Lokasi acuan (sama di semua alat): wilayah SHP aktif → Hutan Desa yang dibuka → lokasi pilihan (GPS/tengah peta).
 */
(function () {
'use strict';
const EN = () => { try { return !!(window.FHLang && FHLang.get() === 'en'); } catch (e) { return false; } }, I = (a, b) => EN() ? b : a;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (v, d = 0) => (v == null || !isFinite(+v)) ? '–' : (+v).toLocaleString(EN() ? 'en-GB' : 'id-ID', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const nfk = v => { v = +v || 0; const a = Math.abs(v); return a >= 1e6 ? nf(v / 1e6, 1) + (EN() ? 'M' : ' jt') : a >= 1e4 ? nf(v / 1e3, 0) + (EN() ? 'k' : ' rb') : nf(v); };
const pct = v => v == null ? '–' : (v > 0 ? '+' : v < 0 ? '−' : '') + nf(Math.abs(v), Math.abs(v) < 10 ? 1 : 0) + ' %';
const toast = t => (window.toastMsg || (x => alert(x)))(t);
const X = () => window.FHAlat;
const pakai = k => { try { X() && X().pakai && X().pakai(k); } catch (e) { } };
const BLN = () => EN() ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] : ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const LS = { get: (k, d) => { try { const v = localStorage.getItem('fb_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem('fb_' + k, JSON.stringify(v)); } catch (e) { } } };
async function J(u, ms = 30000, opt) { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(u, Object.assign({ signal: c.signal }, opt || {})); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); } finally { clearTimeout(t); } }
const page = (t, s, html, after) => window.openPage && openPage(t, s, `<div class="fa" id="fbW">${html}</div>`, after);
const $w = sel => document.querySelector('#fbW ' + sel);
const wibTxt = iso => { const d = new Date(Date.parse(iso) + 7 * 36e5); return isNaN(d) ? '–' : `${d.getUTCDate()} ${BLN()[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${String(d.getUTCHours()).padStart(2, '0')}.${String(d.getUTCMinutes()).padStart(2, '0')} WIB`; };
const jamLalu = iso => { const h = (Date.now() - Date.parse(iso)) / 36e5; return !isFinite(h) ? '–' : h < 1 ? I(`${Math.max(1, Math.round(h * 60))} menit lalu`, `${Math.max(1, Math.round(h * 60))} min ago`) : h < 48 ? I(`${nf(h, h < 10 ? 1 : 0)} jam lalu`, `${nf(h, h < 10 ? 1 : 0)} h ago`) : I(`${nf(h / 24, 0)} hari lalu`, `${nf(h / 24, 0)} days ago`); };
const RAD = Math.PI / 180;
const jarak = (a, b, c, d) => { const x = Math.sin((c - a) * RAD / 2) ** 2 + Math.cos(a * RAD) * Math.cos(c * RAD) * Math.sin((d - b) * RAD / 2) ** 2; return 12742 * Math.asin(Math.min(1, Math.sqrt(x))); };
const arah = (a, b, c, d) => { const y = Math.sin((d - b) * RAD) * Math.cos(c * RAD), x = Math.cos(a * RAD) * Math.sin(c * RAD) - Math.sin(a * RAD) * Math.cos(c * RAD) * Math.cos((d - b) * RAD); return (Math.atan2(y, x) / RAD + 360) % 360; };
const MATA = () => EN() ? ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] : ['utara', 'timur laut', 'timur', 'tenggara', 'selatan', 'barat daya', 'barat', 'barat laut'];
const css = () => { if (document.getElementById('fbCss')) return; const s = document.createElement('style'); s.id = 'fbCss'; s.textContent = `
.fb-kpi{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.fb-kpi>div{background:var(--surface,#fff);border:1px solid var(--line,#e5e7eb);border-radius:16px;padding:12px 14px}
.fb-kpi b{display:block;font-size:22px;line-height:1.15}.fb-kpi small{display:block;font-size:12px;color:var(--muted,#64748b);margin-top:3px}.fb-up{color:#DC2626}.fb-dn{color:#15803D}
.fb-svg{width:100%;height:auto;display:block;font:10px var(--f,system-ui);fill:currentColor}.fb-row{display:grid;grid-template-columns:28px minmax(0,1fr) auto;gap:2px 10px;align-items:center;padding:7px 0;border-top:1px solid var(--line,#eee);font-size:13px}
.fb-row:first-child{border-top:0}.fb-row .n{font-weight:700;color:var(--muted,#64748b)}.fb-row .t{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fb-row .t small{display:block;color:var(--muted,#64748b);font-size:11.5px}.fb-row .v{text-align:right;font-weight:700}.fb-row .v small{display:block;font-weight:600;font-size:11.5px}
.fb-bar{grid-column:2/4;height:6px;border-radius:3px;background:var(--line,#eee);overflow:hidden}.fb-bar i{display:block;height:100%;background:#EA580C;border-radius:3px}
.fb-st{display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:2px 10px;align-items:start;padding:9px 0;border-top:1px solid var(--line,#eee);font-size:13.5px}.fb-st:first-child{border-top:0}.fb-st small{display:block;color:var(--muted,#64748b);font-size:12px}.fb-st .w{font-size:12px;text-align:right;color:var(--muted,#64748b);white-space:nowrap}
.fb-lgd{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12px;margin:6px 2px 0}.fb-lgd i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px;vertical-align:-1px}
.fb-dekat{display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:18px;margin:12px 0 0;color:#fff;cursor:pointer;border:1px solid rgba(255,255,255,.18);text-align:left;width:100%;font:inherit}
.fb-dekat b{display:block;font-size:14.5px}.fb-dekat small{display:block;font-size:12.5px;opacity:.9;margin-top:2px}.fb-dekat .ic{font-size:24px}.fb-dekat .go{margin-left:auto;display:flex;gap:6px}.fb-dekat .go span{background:rgba(255,255,255,.2);border-radius:10px;padding:7px 10px;font-weight:700;font-size:12.5px;white-space:nowrap}
.fb-tl{position:relative;border-radius:14px;overflow:hidden;background:#111}.fb-tl canvas{width:100%;height:auto;display:block}.fb-yr{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.fb-yr button{min-height:34px;padding:4px 10px;border-radius:10px;border:1.5px solid var(--line,#ddd);background:var(--surface,#fff);font:700 12.5px var(--f,system-ui);color:var(--fg,#111)}.fb-yr button[aria-pressed=true]{border-color:#0F766E;background:color-mix(in srgb,#0F766E 14%,transparent)}
.fb-act{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.fb-act .fa-btn{flex:1 1 140px}
.fb-in{width:100%;padding:11px 12px;border-radius:12px;border:1px solid var(--line,#ddd);font:inherit;background:var(--surface,#fff);color:var(--fg,#111)}`; document.head.appendChild(s); };

/* ---------- lokasi acuan bersama ---------- */
function cincin(g) {
  if (!g) return [];
  const fs = g.type === 'FeatureCollection' ? g.features.map(f => f.geometry) : g.type === 'Feature' ? [g.geometry] : [g], out = [];
  fs.filter(Boolean).forEach(x => { const P = x.type === 'Polygon' ? [x.coordinates] : x.type === 'MultiPolygon' ? x.coordinates : []; P.forEach(p => out.push(p)); });
  return out;   // [[luar, lubang...], ...]
}
function acuan() {
  try { if (window.FHWilSaya && FHWilSaya.aktif()) { const s = FHWilSaya.site(); const P = cincin(s.hd); if (P.length) return wil(s.hd_nama, P, 'shp', s.hd); } } catch (e) { }
  try { if (window.FHAksesHD && FHAksesHD() && window.FHSiteObj && FHSiteObj()) { const s = FHSiteObj(); const P = cincin(s.hd); if (P.length) return wil(s.hd_nama, P, 'hd', s.hd); } } catch (e) { }
  try { const L = window.FHNasional && FHNasional.lokasi(); if (L) { if (L.shp && L.polys) return wil(L.label, L.polys, 'shp', null); return { lat: L.lat, lon: L.lon, label: L.label, jenis: 'titik' }; } } catch (e) { }
  return null;
}
function wil(nama, P, jenis, geo) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; P.forEach(p => p[0].forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }));
  return { lat: (y0 + y1) / 2, lon: (x0 + x1) / 2, label: nama, jenis, polys: P, bbox: [x0, y0, x1, y1], geo };
}
function didalam(P, lon, lat) { let c = false; for (const poly of P) { let ins = false; poly.forEach((r, ri) => { let k = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) k = !k; } if (ri === 0) ins = k; else if (k) ins = false; }); if (ins) c = true; } return c; }
function keTepi(P, lon, lat) {   // km ke tepi poligon terdekat (ekuirektangular)
  const kx = 111.32 * Math.cos(lat * RAD), ky = 110.57; let best = Infinity, bp = null;
  P.forEach(poly => poly.forEach(r => { for (let i = 1; i < r.length; i++) { const ax = (r[i - 1][0] - lon) * kx, ay = (r[i - 1][1] - lat) * ky, bx = (r[i][0] - lon) * kx, by = (r[i][1] - lat) * ky, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy; let t = L ? -(ax * dx + ay * dy) / L : 0; t = Math.max(0, Math.min(1, t)); const px = ax + t * dx, py = ay + t * dy, d = Math.hypot(px, py); if (d < best) { best = d; bp = [lat + py / ky, lon + px / kx]; } } }));
  return { km: best, titik: bp };
}
const lokPilih = (ulang) => `<div class="fa-card"><p class="fa-note" style="margin:0 0 10px">${I('Pilih lokasi acuan: posisi Anda (GPS) atau tengah peta. Pengguna dengan wilayah SHP atau Hutan Desa otomatis memakai wilayahnya.', 'Choose a reference location: your position (GPS) or the map centre. Users with an SHP area or Village Forest use their area automatically.')}</p>
  <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="fa-btn pri" data-lk="gps" style="--c:#0F766E">${I('Lokasi saya (GPS)', 'My location (GPS)')}</button><button class="fa-btn" data-lk="peta">${I('Tengah peta', 'Map centre')}</button></div></div>`;
function ikatLok(ulang) {
  document.querySelectorAll('#fbW [data-lk]').forEach(b => b.onclick = () => {
    const NS = window.FHNasional; if (!NS) return;
    if (b.dataset.lk === 'peta') { const m = window.FHApp && FHApp.map && FHApp.map(); if (!m) return toast(I('Peta belum siap', 'Map not ready')); const c = m.getCenter(); NS.setLok(c.lat, c.lng, 'peta').then(ulang); return; }
    if (!navigator.geolocation) return toast(I('GPS tidak tersedia', 'GPS unavailable'));
    b.textContent = '…'; navigator.geolocation.getCurrentPosition(p => NS.setLok(p.coords.latitude, p.coords.longitude, 'gps').then(ulang), () => { b.textContent = I('Lokasi saya (GPS)', 'My location (GPS)'); toast(I('Izinkan akses lokasi lalu coba lagi', 'Allow location access and try again')); }, { enableHighAccuracy: true, timeout: 15000 });
  });
}
const lokBaris = A => `<div class="fa-card" style="display:flex;gap:10px;align-items:center;padding:10px 12px"><span style="font-size:20px">${A.polys ? '🗺️' : '📍'}</span><span style="flex:1;min-width:0"><small style="display:block;opacity:.65;font-size:11.5px">${A.jenis === 'shp' ? I('Wilayah SHP Anda', 'Your SHP area') : A.jenis === 'hd' ? I('Hutan Desa', 'Village Forest') : I('Lokasi', 'Location')}</small><b style="font-size:13.5px">${esc(A.label)}</b></span>${A.polys ? '' : `<button class="fa-btn" data-lk="gps" style="min-height:36px;padding:0 10px">GPS</button><button class="fa-btn" data-lk="peta" style="min-height:36px;padding:0 10px">${I('Peta', 'Map')}</button>`}</div>`;

/* titik panas NASA FIRMS NRT 7 hari (data/titik_id) di sekitar acuan */
async function titikSekitar(A, rkm) {
  const NS = window.FHNasional; if (!NS) return { P: [] };
  const rb = A.polys ? rkm + jarak(A.bbox[1], A.bbox[0], A.bbox[3], A.bbox[2]) / 2 + 1 : rkm;   // NS.titik(shp) hanya mengembalikan titik DI DALAM poligon → pakai radius dari pusat lalu saring sendiri
  const D = await NS.titik({ lat: A.lat, lon: A.lon, label: A.label }, rb); const P = [];
  (D.P || []).forEach(p => {
    let km, dalam = false, ke = [p.la, p.lo];
    if (A.polys) { dalam = didalam(A.polys, p.lo, p.la); const t = keTepi(A.polys, p.lo, p.la); km = dalam ? 0 : t.km; }
    else km = jarak(A.lat, A.lon, p.la, p.lo);
    if (km <= rkm) P.push(Object.assign({}, p, { km, dalam, arah: arah(A.lat, A.lon, p.la, p.lo) }));
  });
  P.sort((a, b) => a.km - b.km || b.when - a.when);
  return { P, upd: D.upd };
}

/* ---------- grafik SVG ---------- */
function grafikBatang(L, o = {}) {   // L: [[label, nilai, warna, nilai2?]]
  const W = 340, H = o.h || 150, P = { l: 36, r: 6, t: 10, b: 20 }, mx = Math.max(1, ...L.map(x => Math.max(x[1] || 0, x[3] || 0))), bw = (W - P.l - P.r) / Math.max(1, L.length);
  let g = '';
  [0, .5, 1].forEach(f => { const v = mx * f, y = H - P.b - f * (H - P.t - P.b); g += `<line x1="${P.l}" x2="${W - P.r}" y1="${y}" y2="${y}" stroke="currentColor" stroke-opacity=".12"/><text x="${P.l - 4}" y="${y + 3}" text-anchor="end">${nfk(v)}</text>`; });
  L.forEach(([t, v, c, v2], i) => { const h = (v || 0) / mx * (H - P.t - P.b), x = P.l + i * bw;
    g += `<rect x="${x + bw * .14}" y="${H - P.b - h}" width="${bw * .72}" height="${Math.max(h, v ? 1 : 0)}" rx="2" fill="${c}"><title>${esc(t)}: ${nf(v)}</title></rect>`;
    if (v2 != null) { const y = H - P.b - v2 / mx * (H - P.t - P.b); g += `<line x1="${x + bw * .08}" x2="${x + bw * .92}" y1="${y}" y2="${y}" stroke="#0F172A" stroke-width="2"/>`; }
    if (!o.tiap || i % o.tiap === 0) g += `<text x="${x + bw / 2}" y="${H - 6}" text-anchor="middle">${esc(t)}</text>`; });
  return `<svg class="fb-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || '')}">${g}</svg>`;
}
function grafikGanda(lbl, A, B, o = {}) {   // batang A (kiri, titik panas) + garis B (kanan, hujan)
  const W = 340, H = o.h || 170, P = { l: 34, r: 34, t: 10, b: 22 }, n = lbl.length, bw = (W - P.l - P.r) / Math.max(1, n);
  const ma = Math.max(1, ...A.filter(v => v != null)), mb = Math.max(1, ...B.filter(v => v != null));
  let g = '';
  [0, .5, 1].forEach(f => { const y = H - P.b - f * (H - P.t - P.b); g += `<line x1="${P.l}" x2="${W - P.r}" y1="${y}" y2="${y}" stroke="currentColor" stroke-opacity=".1"/><text x="${P.l - 4}" y="${y + 3}" text-anchor="end" style="fill:#C2410C">${nfk(ma * f)}</text><text x="${W - P.r + 4}" y="${y + 3}" style="fill:#1D4ED8">${nfk(mb * f)}</text>`; });
  A.forEach((v, i) => { if (v == null) return; const h = v / ma * (H - P.t - P.b), x = P.l + i * bw; g += `<rect x="${x + bw * .12}" y="${H - P.b - h}" width="${bw * .76}" height="${Math.max(h, v ? 1 : 0)}" fill="#F97316"><title>${esc(lbl[i])}: ${nf(v)} ${I('titik', 'hotspots')}</title></rect>`; });
  const pts = B.map((v, i) => v == null ? null : [P.l + (i + .5) * bw, H - P.b - v / mb * (H - P.t - P.b)]);
  let d = '', on = false; pts.forEach(p => { if (!p) { on = false; return; } d += (on ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); on = true; });
  g += `<path d="${d}" fill="none" stroke="#2563EB" stroke-width="1.6"/>`;
  (o.labelX || []).forEach(([i, t]) => { g += `<text x="${P.l + (i + .5) * bw}" y="${H - 6}" text-anchor="middle">${esc(t)}</text>`; });
  return `<svg class="fb-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || '')}">${g}</svg>`;
}

/* ================= 1. REKAP TAHUNAN SE-INDONESIA ================= */
const RT = { y: null, cari: '', D: {}, idx: null };
async function rekapTahun() {
  css(); pakai('rekaptahun');
  page(I('Rekap Tahunan', 'Annual Recap'), I('Titik panas se-Indonesia per provinsi & kabupaten', 'Hotspots across Indonesia by province & regency'), `<div class="fa-card"><p class="fa-note">${I('Memuat rekap…', 'Loading recap…')}</p></div>`, async () => {
    try { RT.idx = await J('data/rekap_tahunan/indeks.json', 30000, { cache: 'no-cache' }); } catch (e) { $w('.fa-card').innerHTML = `<p>${I('Rekap belum dapat dimuat', 'Recap could not be loaded')} (${esc(e.message)}).</p>`; return; }
    const Y = Object.keys(RT.idx.tahun || {}).sort(); if (!Y.length) { $w('.fa-card').innerHTML = `<p>${I('Rekap belum tersedia.', 'No recap yet.')}</p>`; return; }
    if (!RT.y || !RT.idx.tahun[RT.y]) RT.y = Y[Y.length - 1];
    gambarRT();
  });
}
async function gambarRT() {
  const W = document.getElementById('fbW'); if (!W) return; const y = RT.y;
  let D = RT.D[y]; if (!D) { W.innerHTML = `<div class="fa-card"><p class="fa-note">${I('Memuat', 'Loading')} ${esc(y)}…</p></div>`; try { D = RT.D[y] = await J(`data/rekap_tahunan/${y}.json`, 30000, { cache: 'no-cache' }); } catch (e) { W.innerHTML = `<div class="fa-card"><p>${esc(e.message)}</p></div>`; return; } }
  const N = D.nasional, Y = Object.keys(RT.idx.tahun).sort(), sem = D.status !== 'final', b = BLN();
  const naikTurun = v => v == null ? '' : `<span class="${v > 0 ? 'fb-up' : 'fb-dn'}">${pct(v)}</span>`;
  const pt = D.per_tahun.v, ys = Object.keys(pt).filter(t => +t >= 2019);
  const mx = Math.max(1, ...D.provinsi.map(p => p.v.n || 0));
  const q = RT.cari.trim().toLowerCase(), KB = Object.entries(D.kabupaten || {}).filter(([k, r]) => q && (String(r[5]).toLowerCase().includes(q) || String(r[6]).toLowerCase().includes(q))).slice(0, 25);
  const kabRow = (r, i, kd) => { const a = Array.isArray(r) ? { kab: r[5], prov: r[6], v: { n: r[0], rata: r[1], perubahan_pct: r[1] ? (r[0] - r[1]) / r[1] * 100 : null }, peringkat: r[4] } : r;
    return `<div class="fb-row"><span class="n">${a.peringkat}</span><span class="t">${esc(a.kab)}<small>${esc(a.prov)}</small></span><span class="v">${nf(a.v.n)}<small>${naikTurun(a.v.perubahan_pct)}</small></span></div>`; };
  W.innerHTML = `<div class="fa-card" style="padding:10px 12px"><div class="fb-yr" style="margin:0">${Y.map(t => `<button data-y="${t}" aria-pressed="${t === y}">${t}${RT.idx.tahun[t].status !== 'final' ? '*' : ''}</button>`).join('')}</div>
     ${sem ? `<p class="fa-note" style="font-size:12.5px;margin:8px 0 0">* ${I('Sementara', 'Provisional')}: ${esc(D.periode)}. ${esc(I(D.pembanding.catatan_periode || '', D.pembanding.periode_sama === false ? 'Full year from NASA FIRMS early data (Standard Processing, then near real-time).' : 'Compared with the same period of the reference years; the last month is prorated by days (estimate).'))} ${D.pembanding.periode_sama === false ? I('Angka final terbit otomatis setelah arsip tahunan NASA terbit.', 'Final figures are published automatically once the NASA annual archive is released.') : I('Angka final terbit otomatis setelah tahun berakhir dan arsip tahunan NASA terbit.', 'Final figures are published automatically after the year ends and the NASA annual archive is released.')}</p>` : ''}</div>
   <div class="fb-kpi" style="margin-top:10px"><div><b>${nf(N.v.n)}</b><small>${I('deteksi VIIRS NOAA-20 di daratan Indonesia', 'VIIRS NOAA-20 detections on Indonesian land')}</small></div>
     <div><b>${naikTurun(N.v.perubahan_pct) || '–'}</b><small>${I('dibanding', 'vs')} ${esc(EN() ? (D.pembanding.v || '').replace('rata-rata', 'average') : D.pembanding.v)} (${nf(N.v.rata)})</small></div>
     <div><b>${nf(N.m.n)}</b><small>${I('deteksi MODIS (pembanding 10 tahun)', 'MODIS detections (10-year reference)')}</small></div>
     <div><b>${naikTurun(N.m.perubahan_pct) || '–'}</b><small>${I('dibanding', 'vs')} ${esc(EN() ? (D.pembanding.m || '').replace('rata-rata', 'average') : D.pembanding.m)} (${nf(N.m.rata)})</small></div></div>
   <div class="h2">${I('Deteksi per tahun · VIIRS NOAA-20', 'Detections per year · VIIRS NOAA-20')}</div>
   <div class="fa-card">${grafikBatang(ys.map(t => [t.slice(2), pt[t], t === y ? '#DC2626' : '#FB923C']), { aria: I('deteksi per tahun', 'detections per year') })}<p class="fa-note" style="font-size:12px;margin:4px 0 0">${I('2019 dan 2023: kemarau panjang (El Niño/IOD positif) dengan kebakaran besar.', '2019 and 2023: long dry seasons (El Niño/positive IOD) with major fires.')}${sem ? ' ' + I(`${y} belum lengkap.`, `${y} is incomplete.`) : ''}</p></div>
   <div class="h2">${I('Per bulan', 'By month')} · ${esc(y)}</div>
   <div class="fa-card">${grafikBatang(D.per_bulan.v.tahun_ini.map((v, i) => [b[i], v, '#F97316', D.per_bulan.v.rata ? D.per_bulan.v.rata[i] : null]), { aria: I('deteksi per bulan', 'detections per month') })}
     <div class="fb-lgd"><span><i style="background:#F97316"></i>${esc(y)}</span><span><i style="background:#0F172A;height:3px"></i>${esc(EN() ? (D.pembanding.v || '').replace('rata-rata', 'average') : D.pembanding.v)}</span></div></div>
   <div class="h2">${I('Peringkat provinsi', 'Province ranking')}</div>
   <div class="fa-card" style="padding:6px 14px">${D.provinsi.map(p => `<div class="fb-row"><span class="n">${p.peringkat}</span><span class="t">${esc(p.nama)}</span><span class="v">${nf(p.v.n)}<small>${naikTurun(p.v.perubahan_pct)}</small></span><span class="fb-bar"><i style="width:${Math.max(1, (p.v.n || 0) / mx * 100)}%"></i></span></div>`).join('')}</div>
   <div class="h2">${I('25 kabupaten/kota terbanyak', 'Top 25 regencies/cities')}</div>
   <div class="fa-card" style="padding:6px 14px">${D.kabupaten_teratas.map(k => kabRow(k)).join('')}</div>
   ${D.kenaikan_terbesar && D.kenaikan_terbesar.length ? `<div class="h2">${I('Kenaikan terbesar (≥ 50 deteksi)', 'Largest increases (≥ 50 detections)')}</div><div class="fa-card" style="padding:6px 14px">${D.kenaikan_terbesar.map(k => kabRow(k)).join('')}</div>` : ''}
   <div class="h2">${I('Cari kabupaten/kota', 'Find a regency/city')}</div>
   <div class="fa-card"><input class="fb-in" id="rtQ" placeholder="${I('mis. Kapuas Hulu', 'e.g. Kapuas Hulu')}" value="${esc(RT.cari)}">${q ? `<div style="margin-top:6px">${KB.length ? KB.map(([kd, r]) => kabRow(r)).join('') : `<p class="fa-note">${I('Tidak ditemukan.', 'Not found.')}</p>`}</div>` : ''}</div>
   <div class="fb-act"><button class="fa-btn pri" id="rtImg" style="--c:#DC2626">${I('Infografis (PNG)', 'Infographic (PNG)')}</button><button class="fa-btn" id="rtShare">${I('Bagikan', 'Share')}</button><button class="fa-btn" id="rtCsv">CSV</button></div>
   <p class="fa-note" style="font-size:12px;margin:12px 4px">${D.catatan.map(esc).join(' ')} ${I('Sensor', 'Sensors')}: ${esc(D.sensor.v)}; ${esc(D.sensor.m)}. ${I('Diperbarui', 'Updated')}: ${wibTxt(D.diperbarui_utc.replace('Z', ':00Z'))}.</p>`;
  W.querySelectorAll('[data-y]').forEach(bt => bt.onclick = () => { RT.y = bt.dataset.y; gambarRT(); });
  const qi = W.querySelector('#rtQ'); let tm; qi.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { RT.cari = qi.value; const pos = qi.selectionStart; gambarRT().then(() => { const n = document.getElementById('rtQ'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) { } } }); }, 350); };
  W.querySelector('#rtImg').onclick = () => infografis(D);
  W.querySelector('#rtShare').onclick = () => { const t = `🔥 ${I('Rekap titik panas Indonesia', 'Indonesia hotspot recap')} ${y}${sem ? ' (' + I('sementara', 'provisional') + ')' : ''}\n${nf(N.v.n)} ${I('deteksi VIIRS NOAA-20', 'VIIRS NOAA-20 detections')} (${pct(N.v.perubahan_pct)} ${I('dari', 'vs')} ${D.pembanding.v})\n${I('Provinsi terbanyak', 'Top provinces')}: ${D.provinsi.slice(0, 3).map(p => p.nama + ' ' + nf(p.v.n)).join(', ')}\n${I('Sumber: NASA FIRMS · Pantau Rimbak (Yayasan PRCF Indonesia)', 'Source: NASA FIRMS · Pantau Rimbak (Yayasan PRCF Indonesia)')}`;
    if (window.FHNasional && FHNasional.bagikan) FHNasional.bagikan(t, 'https://erikprcfi.github.io/hotspot-fire-prcf/'); else if (navigator.share) navigator.share({ text: t }).catch(() => { }); else { navigator.clipboard && navigator.clipboard.writeText(t); toast(I('Teks disalin', 'Text copied')); } };
  W.querySelector('#rtCsv').onclick = () => { const q2 = v => { v = String(v ?? ''); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    const rows = [['kode', 'kabupaten_kota', 'provinsi', 'peringkat', `viirs_noaa20_${y}`, `viirs_noaa20_${D.pembanding.v}`, `modis_${y}`, `modis_${D.pembanding.m}`]].concat(Object.entries(D.kabupaten).map(([kd, r]) => [kd, r[5], r[6], r[4], r[0], r[1], r[2], r[3]]).sort((a, c) => a[3] - c[3]));
    X().dl(new Blob(['\uFEFF' + rows.map(r => r.map(q2).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }), `rekap_titik_panas_${y}${sem ? '_sementara' : ''}.csv`); };
}
function infografis(D) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d'), y = D.tahun, N = D.nasional, sem = D.status !== 'final';
  const gr = g.createLinearGradient(0, 0, 0, 1350); gr.addColorStop(0, '#7F1D1D'); gr.addColorStop(.55, '#1F2937'); gr.addColorStop(1, '#0F172A'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1350);
  g.fillStyle = '#FCA5A5'; g.font = '600 34px Arial'; g.fillText(I('PANTAU RIMBAK · REKAP TAHUNAN', 'PANTAU RIMBAK · ANNUAL RECAP'), 70, 100);
  g.fillStyle = '#fff'; g.font = 'bold 76px Arial'; g.fillText(I(`Titik panas ${y}`, `Hotspots ${y}`), 70, 190); g.font = '500 36px Arial'; g.fillStyle = '#E5E7EB'; g.fillText(I('Seluruh daratan Indonesia', 'All Indonesian land') + (sem ? ' · ' + I('sementara', 'provisional') : ''), 70, 245);
  g.fillStyle = '#fff'; g.font = 'bold 150px Arial'; g.fillText(nf(N.v.n), 70, 430); g.font = '500 34px Arial'; g.fillStyle = '#FDE68A'; g.fillText(I('deteksi VIIRS NOAA-20', 'VIIRS NOAA-20 detections'), 76, 480);
  const v = N.v.perubahan_pct; g.fillStyle = v > 0 ? '#F87171' : '#4ADE80'; g.font = 'bold 60px Arial'; g.fillText(pct(v), 70, 575); g.fillStyle = '#E5E7EB'; g.font = '500 32px Arial'; g.fillText(`${I('dibanding', 'vs')} ${EN() ? (D.pembanding.v || '').replace('rata-rata', 'average') : D.pembanding.v} (${nf(N.v.rata)})`, 70, 622);
  g.fillStyle = '#fff'; g.font = 'bold 40px Arial'; g.fillText(I('Provinsi terbanyak', 'Top provinces'), 70, 715);
  const top = D.provinsi.slice(0, 5), mx = Math.max(1, ...top.map(p => p.v.n || 0));
  top.forEach((p, i) => { const yy = 775 + i * 92; g.fillStyle = '#E5E7EB'; g.font = '600 32px Arial'; g.fillText(`${i + 1}. ${p.nama}`, 70, yy); g.textAlign = 'right'; g.fillStyle = '#fff'; g.fillText(nf(p.v.n), 1010, yy); g.textAlign = 'left';
    g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(70, yy + 16, 940, 16); g.fillStyle = '#F97316'; g.fillRect(70, yy + 16, 940 * (p.v.n || 0) / mx, 16); });
  g.fillStyle = '#9CA3AF'; g.font = '500 26px Arial';
  [I('Sumber: NASA FIRMS (VIIRS NOAA-20 375 m, MODIS 1 km).', 'Source: NASA FIRMS (VIIRS NOAA-20 375 m, MODIS 1 km).'), I('Titik panas = deteksi satelit, bukan jumlah kebakaran.', 'Hotspot = satellite detection, not the number of fires.'), I('Batas wilayah: BIG/BPS · periode ', 'Boundaries: BIG/BPS · period ') + D.periode, 'Pantau Rimbak · Yayasan PRCF Indonesia'].forEach((t, i) => g.fillText(t, 70, 1222 + i * 32));
  c.toBlob(bl => { if (!bl) return toast(I('Gagal membuat gambar', 'Could not create image')); X().dl(bl, `rekap_titik_panas_${y}${sem ? '_sementara' : ''}.png`); pakai('rekaptahun_png'); }, 'image/png');
}

/* ================= 2. STATUS & SUMBER DATA ================= */
async function statusData() {
  css(); pakai('statusdata');
  page(I('Status & sumber data', 'Data status & sources'), I('Kesegaran data · sumber resmi · uji otomatis', 'Freshness · official sources · automated tests'), `<div class="fa-card"><p class="fa-note">${I('Memeriksa…', 'Checking…')}</p></div>`, async () => {
    const W = document.getElementById('fbW'); if (!W) return;
    const ambil = async (u, f) => { try { const j = await J(u, 20000, { cache: 'no-cache' }); return f(j); } catch (e) { return null; } };
    const gh = async w => { try { const j = await J(`https://api.github.com/repos/erikprcfi/hotspot-fire-prcf/actions/workflows/${w}/runs?per_page=1&status=completed`, 15000); const r = j.workflow_runs && j.workflow_runs[0]; return r ? { ok: r.conclusion === 'success', t: r.updated_at } : null; } catch (e) { return null; } };
    const [st, id, pr, cu, ag, tle, rk, ujiH, pnt] = await Promise.all([
      ambil('data/status.json', j => j), ambil('data/titik_id/indeks.json', j => j.diperbarui_utc), ambil('data/prakiraan.json', j => j.diperbarui_utc || j.dibuat_utc),
      ambil('data/cuaca.json', j => j.diperbarui_utc || j.updated), ambil('data/angin/indonesia.json', j => j.diperbarui_utc), ambil('data/tle.json', j => j.diperbarui_utc),
      ambil('data/rekap_tahunan/indeks.json', j => j.diperbarui_utc), gh('uji-harian.yml'), gh('pantau.yml')]);
    const iso = s => s ? (/Z$/.test(s) && s.length === 17 ? s.replace('Z', ':00Z') : s) : null;
    const baris = (nama, sumber, t, batasJam, ket) => { const h = t ? (Date.now() - Date.parse(iso(t))) / 36e5 : null, ok = h != null && h <= batasJam;
      return `<div class="fb-st"><span>${t == null ? '⚪' : ok ? '🟢' : '🟠'}</span><span><b>${esc(nama)}</b><small>${esc(sumber)}${ket ? ' · ' + esc(ket) : ''}</small></span><span class="w">${t ? jamLalu(iso(t)) : I('tidak terbaca', 'unreadable')}<br>${I('batas', 'limit')} ${batasJam < 48 ? batasJam + I(' jam', ' h') : Math.round(batasJam / 24) + I(' hari', ' d')}</span></div>`; };
    const S = (st && st.sumber) || [], okS = S.filter(s => s.ok).length;
    const sis = st && st.sistem;
    W.innerHTML = `<div class="fb-kpi"><div><b>${ujiH ? (ujiH.ok ? '✅' : '⚠️') : '–'}</b><small>${I('Uji harian otomatis (±540 pembukaan alat web & aplikasi)', 'Daily automated test (±540 tool openings, web & app)')}${ujiH ? ' · ' + jamLalu(ujiH.t) : ''}</small></div>
      <div><b>${pnt ? (pnt.ok ? '✅' : '⚠️') : '–'}</b><small>${I('Pemantauan sistem (situs, data, server, APK)', 'System monitoring (site, data, server, APK)')}${pnt ? ' · ' + jamLalu(pnt.t) : ''}</small></div></div>
     <div class="h2">${I('Kesegaran data', 'Data freshness')}</div>
     <div class="fa-card" style="padding:4px 14px">
      ${baris(I('Titik panas (lokasi dampingan & sekitarnya)', 'Hotspots (assisted sites & surroundings)'), 'NASA FIRMS VIIRS/MODIS', st && st.terakhir_cek_utc, 9, st ? `${nf(okS)}/${nf(S.length)} ${I('sumber terbaca', 'sources read')}` : '')}
      ${baris(I('Titik panas seluruh Indonesia (7 hari)', 'Hotspots across Indonesia (7 days)'), 'NASA FIRMS NRT', id, 9)}
      ${baris(I('Prakiraan cuaca & bahaya kebakaran', 'Weather & fire danger forecast'), 'BMKG · ECMWF IFS · FWI', pr, 30)}
      ${baris(I('Riwayat cuaca', 'Weather history'), 'ERA5 / ERA5-Land (Copernicus)', cu, 50)}
      ${baris(I('Angin seluruh Indonesia', 'Wind across Indonesia'), 'ECMWF open data', ag, 30)}
      ${baris(I('Jadwal lintasan satelit', 'Satellite pass schedule'), 'CelesTrak TLE', tle, 72)}
      ${baris(I('Rekap tahunan', 'Annual recap'), 'NASA FIRMS · BIG/BPS', rk, 24 * 8)}</div>
     ${sis ? `<div class="h2">${I('Pembaruan titik panas', 'Hotspot updates')}</div><div class="fa-card"><p style="margin:0;font-size:13.5px">${I(`Jadwal: tiap ±3 jam. Jeda median data NASA sampai tampil di aplikasi: <b>${nf(sis.latensi_median_jam, 1)} jam</b> (${nf(sis.latensi_n)} pembaruan). Tercatat ${nf(sis.jumlah_pembaruan_tercatat)} kali pembaruan; ${nf(st.jumlah_catatan)} catatan titik panas (${nf(st.jumlah_sp)} arsip final, ${nf(st.jumlah_nrt)} near real-time).`, `Schedule: every ~3 hours. Median delay from NASA to the app: <b>${nf(sis.latensi_median_jam, 1)} h</b> (${nf(sis.latensi_n)} updates). ${nf(sis.jumlah_pembaruan_tercatat)} updates logged; ${nf(st.jumlah_catatan)} hotspot records (${nf(st.jumlah_sp)} final archive, ${nf(st.jumlah_nrt)} near real-time).`)}</p></div>` : ''}
     <div class="h2">${I('Sumber data resmi', 'Official data sources')}</div>
     <div class="fa-card" style="padding:4px 14px">${[
       ['NASA FIRMS', I('titik panas VIIRS (NOAA-20, NOAA-21) & MODIS', 'VIIRS (NOAA-20, NOAA-21) & MODIS hotspots'), 'https://firms.modaps.eosdis.nasa.gov/'],
       ['BMKG', I('prakiraan cuaca resmi Indonesia', 'official Indonesian weather forecast'), 'https://data.bmkg.go.id/'],
       ['ECMWF · Copernicus', I('prakiraan, ERA5, CAMS (asap & PM2.5), GloFAS (banjir)', 'forecasts, ERA5, CAMS (smoke & PM2.5), GloFAS (floods)'), 'https://www.copernicus.eu/'],
       ['NASA GIBS / OPERA', I('citra & lapisan satelit, gangguan vegetasi', 'satellite imagery & layers, vegetation disturbance'), 'https://earthdata.nasa.gov/gibs'],
       ['Hansen/UMD GFC', I('kehilangan tutupan pohon 2001–2025', 'tree cover loss 2001–2025'), 'https://glad.earthengine.app/view/global-forest-change'],
       ['KLHK/Kemenhut · BIG Satu Peta', I('tutupan lahan, kawasan hutan, PIPPIB, batas wilayah', 'land cover, forest areas, PIPPIB, boundaries'), 'https://tanahair.indonesia.go.id/'],
       ['Sentinel-2 cloudless (EOX)', I('mosaik citra tahunan bebas awan', 'annual cloud-free image mosaics'), 'https://s2maps.eu/'],
       ['GBIF · IUCN · CITES', I('catatan & status spesies', 'species records & status'), 'https://www.gbif.org/']
     ].map(([n, k, u]) => `<div class="fb-st"><span>📡</span><span><b>${esc(n)}</b><small>${esc(k)}</small></span><span class="w"><a href="${u}" target="_blank" rel="noopener">${I('situs', 'site')}</a></span></div>`).join('')}</div>
     ${S.length ? `<div class="h2">${I('Berkas NASA terakhir dibaca', 'Last NASA files read')}</div><div class="fa-card" style="padding:4px 14px">${S.filter(s => /NRT|Arsip/.test(s.jenis)).slice(0, 8).map(s => `<div class="fb-st"><span>${s.ok ? '🟢' : '🔴'}</span><span><b>${esc(s.jenis)} · ${esc((s.sensor || '').replace(/_/g, ' '))}</b><small>${s.last_modified ? I('berkas NASA ', 'NASA file ') + esc(s.last_modified) : ''}${s.doi ? ' · DOI ' + esc(s.doi) : ''}</small></span><span class="w">${s.baris_di_kotak != null ? nf(s.baris_di_kotak) + I(' baris', ' rows') : ''}</span></div>`).join('')}
       <p class="fa-note" style="font-size:12px;margin:6px 0 8px">${I('Suomi NPP berhenti beroperasi 2 November 2026; berkasnya tidak lagi diperbarui NASA (wajar).', 'Suomi NPP ceased operations on 2 November 2026; NASA no longer updates its files (expected).')}</p></div>` : ''}
     <p class="fa-note" style="font-size:12px;margin:12px 4px">${I('Semua angka diambil apa adanya dari sumber resmi di atas, tanpa data buatan. Uji otomatis membuka setiap alat di website dan aplikasi setiap hari; bila ada yang gagal, pengembang menerima laporan otomatis. Status uji dibaca langsung dari GitHub Actions (publik).', 'All figures are taken as-is from the official sources above, with no made-up data. Automated tests open every tool on the website and app daily; any failure is reported automatically to the developer. Test status is read directly from GitHub Actions (public).')}</p>`;
  });
}

/* ================= 3. HUJAN vs TITIK PANAS PER BULAN ================= */
const HT = { A: null };
async function hujanTitik() {
  css(); pakai('hujantitik');
  page(I('Hujan vs titik panas', 'Rain vs hotspots'), I('Per bulan sejak 2016 · kabupaten lokasi Anda', 'Monthly since 2016 · your regency'), '', () => gambarHT());
}
async function gambarHT() {
  const W = document.getElementById('fbW'); if (!W) return; const A = acuan();
  if (!A) { W.innerHTML = lokPilih(); ikatLok(gambarHT); return; }
  W.innerHTML = `${lokBaris(A)}<div class="fa-card" id="htB"><p class="fa-note">${I('Mencari kabupaten…', 'Finding regency…')}</p></div>`; ikatLok(gambarHT);
  const B = W.querySelector('#htB');
  let w = null; try { w = window.FHWilayah && await FHWilayah.lookup(A.lat, A.lon); } catch (e) { }
  if (!w || !w.kode) { B.innerHTML = `<p>${I('Lokasi ini di luar batas kabupaten/kota Indonesia yang tercatat.', 'This location is outside the recorded Indonesian regency boundaries.')}</p>`; return; }
  const kab = w.kode.slice(0, 5), kp = kab.slice(0, 2);
  B.innerHTML = `<p class="fa-note">${I('Memuat titik panas', 'Loading hotspots')} ${esc(w.kab)} ${I('dan hujan ERA5…', 'and ERA5 rain…')}</p>`;
  let T = null, H = null, err = '';
  try { T = (await J(`data/rekap_tahunan/bulanan/${kp}.json`, 30000)).kab[kab]; } catch (e) { err = e.message; }
  const end = new Date(Date.now() + 7 * 36e5 - 6 * 864e5).toISOString().slice(0, 10), kk = `era_${A.lat.toFixed(2)}_${A.lon.toFixed(2)}`;
  try { const c = LS.get(kk); if (c && c.end === end) H = c.d; else { const j = await J(`https://archive-api.open-meteo.com/v1/archive?latitude=${A.lat.toFixed(4)}&longitude=${A.lon.toFixed(4)}&start_date=2016-01-01&end_date=${end}&daily=precipitation_sum&timezone=Asia%2FJakarta&models=era5`, 45000); if (j.error) throw new Error(j.reason || 'galat');
    const m = {}; j.daily.time.forEach((t, i) => { const k = t.slice(0, 7), v = j.daily.precipitation_sum[i]; if (v == null) return; m[k] = (m[k] || 0) + v; }); H = m; LS.set(kk, { end, d: m }); } } catch (e) { err = err || (/limit/i.test(e.message) ? I('batas harian Open-Meteo tercapai, coba lagi besok', 'Open-Meteo daily limit reached, try tomorrow') : e.message); }
  if (!T) { B.innerHTML = `<p>${I('Data titik panas kabupaten belum tersedia', 'Regency hotspot data not available')}${err ? ' (' + esc(err) + ')' : ''}.</p>`; return; }
  const b = BLN(), now = new Date(), yN = now.getFullYear(), lbl = [], A1 = [], B1 = [], lx = [];
  for (let y = 2016; y <= yN; y++) for (let m = 0; m < 12; m++) { if (y === yN && m > now.getMonth()) break; const k = `${y}-${String(m + 1).padStart(2, '0')}`, s = T.v[y] ? 'v' : null; lbl.push(`${b[m]} ${y}`);
    const v = T.v[String(y)] ? T.v[String(y)][m] : null, mo = T.m[String(y)] ? T.m[String(y)][m] : null; A1.push(v != null ? v : null); B1.push(H && H[k] != null ? Math.round(H[k]) : null); if (m === 0) lx.push([lbl.length - 1, String(y).slice(2)]); }
  const AM = []; for (let y = 2016; y <= yN; y++) for (let m = 0; m < 12; m++) { if (y === yN && m > now.getMonth()) break; AM.push(T.m[String(y)] ? T.m[String(y)][m] : null); }
  // pola musim: rata-rata per bulan (VIIRS 2019–tahun lalu) vs hujan normal
  const rataBulan = (src, y0) => Array.from({ length: 12 }, (_, m) => { const v = []; for (let y = y0; y < yN; y++) { const a = src[String(y)]; if (a) v.push(a[m]); } return v.length ? v.reduce((p, c) => p + c, 0) / v.length : null; });
  const tv = rataBulan(T.v, 2019), hb = Array.from({ length: 12 }, (_, m) => { if (!H) return null; const v = []; for (let y = 2016; y < yN; y++) { const x = H[`${y}-${String(m + 1).padStart(2, '0')}`]; if (x != null) v.push(x); } return v.length ? Math.round(v.reduce((p, c) => p + c, 0) / v.length) : null; });
  const puncak = tv.map((v, i) => [v, i]).filter(x => x[0] != null).sort((p, q) => q[0] - p[0]).slice(0, 3).map(x => b[x[1]]).join(', ');
  const kering = hb.map((v, i) => [v, i]).filter(x => x[0] != null).sort((p, q) => p[0] - q[0]).slice(0, 3).map(x => b[x[1]]).join(', ');
  B.innerHTML = `<h4 style="margin:0 0 2px">${esc(FHWilayah.kabS ? FHWilayah.kabS(w.kab) : w.kab)}, ${esc(w.prov)}</h4><p class="fa-note" style="margin:0 0 8px;font-size:12.5px">${I('Titik panas dihitung untuk seluruh kabupaten/kota; hujan di titik lokasi acuan.', 'Hotspots are counted for the whole regency/city; rain at the reference point.')}</p>
     ${grafikGanda(lbl, A1, B1, { labelX: lx, aria: I('titik panas dan hujan per bulan', 'hotspots and rain per month') })}
     <div class="fb-lgd"><span><i style="background:#F97316"></i>${I('titik panas VIIRS NOAA-20 per bulan (sumbu kiri)', 'VIIRS NOAA-20 hotspots per month (left axis)')}</span><span><i style="background:#2563EB;height:3px"></i>${I('hujan mm/bulan, ERA5 (sumbu kanan)', 'rain mm/month, ERA5 (right axis)')}</span></div>
   </div><div class="h2">${I('Pola musim (rata-rata per bulan)', 'Seasonal pattern (monthly average)')}</div><div class="fa-card">${grafikGanda(b, tv.map(v => v == null ? null : Math.round(v)), hb, { labelX: b.map((t, i) => [i, t]), h: 150, aria: I('pola musim', 'seasonal pattern') })}
     <p style="font-size:13.5px;margin:8px 0 0">${I(`Titik panas paling banyak pada <b>${esc(puncak || '–')}</b>; bulan paling kering <b>${esc(kering || '–')}</b>. Bersiaplah sebelum bulan-bulan puncak: patroli, sekat bakar, dan larangan membakar lahan.`, `Most hotspots in <b>${esc(puncak || '–')}</b>; driest months <b>${esc(kering || '–')}</b>. Prepare before the peak months: patrols, firebreaks and no-burning rules.`)}</p></div>
   <div class="fb-act"><button class="fa-btn" id="htCsv">${I('Unduh CSV', 'Download CSV')}</button></div>
   <p class="fa-note" style="font-size:12px;margin:12px 4px">${I('Titik panas: NASA FIRMS VIIRS NOAA-20 (sejak 2018) dan MODIS (sejak 2016, di CSV), arsip final atau near real-time untuk bulan-bulan terakhir. Hujan: reanalisis ERA5 (Copernicus/ECMWF) lewat Open-Meteo, ±6 hari tertunda. Titik panas = deteksi satelit, bukan jumlah kebakaran.', 'Hotspots: NASA FIRMS VIIRS NOAA-20 (since 2018) and MODIS (since 2016, in the CSV), final archive or near real-time for recent months. Rain: ERA5 reanalysis (Copernicus/ECMWF) via Open-Meteo, ~6 days delayed. Hotspots = satellite detections, not the number of fires.')}${err ? ' ' + esc(err) : ''}</p>`;
  W.querySelector('#htCsv').onclick = () => { const rows = [['bulan', 'titik_panas_viirs_noaa20', 'titik_panas_modis', 'hujan_mm_era5']].concat(lbl.map((t, i) => { const y = 2016 + Math.floor(i / 12), m = i % 12; return [`${y}-${String(m + 1).padStart(2, '0')}`, A1[i] ?? '', AM[i] ?? '', B1[i] ?? '']; }));
    X().dl(new Blob(['\uFEFF' + rows.map(r => r.join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }), `hujan_vs_titik_panas_${w.kab.replace(/\W+/g, '_')}.csv`); };
}

/* ================= 4. EKSPOR KE SMART & GPS ================= */
const SG = { r: 10, h: 7 };
function smartGps() { css(); pakai('smartgps'); page(I('Ekspor ke SMART & GPS', 'Export to SMART & GPS'), I('Shapefile · GPX · KML · CSV dalam satu paket', 'Shapefile · GPX · KML · CSV in one package'), '', () => gambarSG()); }
function gambarSG() {
  const W = document.getElementById('fbW'); if (!W) return; const A = acuan();
  if (!A) { W.innerHTML = lokPilih(); ikatLok(gambarSG); return; }
  W.innerHTML = `${lokBaris(A)}<div class="fa-card"><h5 style="margin:0 0 8px">${A.polys ? I('Jarak dari batas wilayah', 'Distance from area boundary') : I('Radius', 'Radius')}</h5><div class="fa-chips" data-g="r" style="--c:#0F766E">${[0, 5, 10, 25, 50].filter(r => A.polys || r).map(r => `<button data-v="${r}" aria-pressed="${SG.r === r}">${r === 0 ? I('di dalam saja', 'inside only') : '≤ ' + r + ' km'}</button>`).join('')}</div>
     <h5 style="margin:12px 0 8px">${I('Periode titik panas', 'Hotspot period')}</h5><div class="fa-chips" data-g="h" style="--c:#0F766E">${[[1, I('24 jam', '24 h')], [3, I('3 hari', '3 days')], [7, I('7 hari', '7 days')]].map(([h, t]) => `<button data-v="${h}" aria-pressed="${SG.h === h}">${t}</button>`).join('')}</div>
     <button class="fa-btn pri" id="sgGo" style="--c:#0F766E;width:100%;margin-top:14px">${I('Buat paket ZIP', 'Build ZIP package')}</button><p class="fa-note" id="sgS" style="font-size:12.5px;margin:8px 0 0"></p></div>
   <div class="h2">${I('Cara memakai', 'How to use')}</div>
   <div class="fa-card" style="line-height:1.55;font-size:13.5px">
    <b>SMART (Desktop)</b><br>${I('Ekstrak ZIP. Berkas <code>titik_panas.shp</code> (dan <code>batas_wilayah.shp</code>) bisa ditambahkan sebagai lapisan peta: menu <i>Conservation Area → Basemap</i>, tambahkan lapisan Shapefile, lalu sertakan basemap itu di paket SMART Mobile agar tim patroli melihat titik panas di HP. Atribut titik: waktu WIB, satelit, FRP, jarak.', 'Unzip. <code>titik_panas.shp</code> (and <code>batas_wilayah.shp</code>) can be added as map layers: <i>Conservation Area → Basemap</i>, add a Shapefile layer, then include that basemap in the SMART Mobile package so patrol teams see hotspots on their phones. Point attributes: WIB time, satellite, FRP, distance.')}<br><br>
    <b>GPS (Garmin, OsmAnd, Locus, Avenza)</b><br>${I('Salin <code>titik_panas.gpx</code> ke perangkat; setiap titik panas menjadi waypoint bernomor, diurutkan dari yang terdekat.', 'Copy <code>titik_panas.gpx</code> to the device; each hotspot becomes a numbered waypoint, ordered nearest first.')}<br><br>
    <b>Google Earth · QGIS · Excel</b><br>${I('Buka <code>titik_panas.kml</code> di Google Earth, Shapefile/GeoJSON di QGIS/ArcGIS, atau <code>titik_panas.csv</code> di Excel.', 'Open <code>titik_panas.kml</code> in Google Earth, the Shapefile/GeoJSON in QGIS/ArcGIS, or <code>titik_panas.csv</code> in Excel.')}</div>
   <p class="fa-note" style="font-size:12px;margin:12px 4px">${I('Sumber: NASA FIRMS near real-time (±7 hari terakhir), koordinat WGS84 (EPSG:4326). Titik panas adalah deteksi panas dari satelit, belum tentu kebakaran – cek lapangan sebelum bertindak. Tanpa data pribadi.', 'Source: NASA FIRMS near real-time (last ~7 days), WGS84 coordinates (EPSG:4326). Hotspots are satellite heat detections, not necessarily fires – check in the field before acting. No personal data.')}</p>`;
  ikatLok(gambarSG);
  W.querySelectorAll('[data-g]').forEach(g => g.querySelectorAll('button').forEach(b => b.onclick = () => { SG[g.dataset.g] = +b.dataset.v; g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); }));
  W.querySelector('#sgGo').onclick = async () => {
    const S = W.querySelector('#sgS'), bt = W.querySelector('#sgGo'); bt.disabled = true; S.textContent = I('Mengambil data NASA FIRMS…', 'Fetching NASA FIRMS data…');
    try {
      const R = await titikSekitar(A, Math.max(SG.r, A.polys ? 0.001 : 1)), now = Date.now(), P = R.P.filter(p => now - p.when <= SG.h * 864e5 + 36e5 && (A.polys ? (SG.r === 0 ? p.dalam : true) : true));
      const wibS = ms => new Date(ms + 7 * 36e5).toISOString().slice(0, 16).replace('T', ' ');
      const M = MATA(), F = P.map((p, i) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [+p.lo.toFixed(5), +p.la.toFixed(5)] }, properties: { NO: i + 1, WAKTU_WIB: wibS(p.when), TANGGAL: wibS(p.when).slice(0, 10), SATELIT: String(p.sensor || '').slice(0, 20), FRP_MW: p.frp != null ? +p.frp : null, JARAK_KM: +p.km.toFixed(2), ARAH: A.polys && p.dalam ? I('di dalam', 'inside') : M[Math.round(p.arah / 45) % 8], DI_DALAM: p.dalam ? 1 : 0, LINTANG: +p.la.toFixed(5), BUJUR: +p.lo.toFixed(5), SUMBER: 'NASA FIRMS NRT' } }));
      if (!F.length) { S.textContent = I('Tidak ada titik panas pada radius & periode ini – paket tetap dibuat (batas wilayah saja).', 'No hotspots for this radius & period – package still built (boundary only).'); }
      const K = [['NO', 'N', 5, 0], ['WAKTU_WIB', 'C', 16], ['TANGGAL', 'C', 10], ['SATELIT', 'C', 20], ['FRP_MW', 'N', 10, 1], ['JARAK_KM', 'N', 8, 2], ['ARAH', 'C', 12], ['DI_DALAM', 'N', 1, 0], ['LINTANG', 'N', 10, 5], ['BUJUR', 'N', 10, 5], ['SUMBER', 'C', 20]];
      const xe = s => String(s ?? '').replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));
      const nama = `Pantau Rimbak – ${A.label} – ${wibS(now).slice(0, 10)}`;
      const gpx = `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Pantau Rimbak – Yayasan PRCF Indonesia" xmlns="http://www.topografix.com/GPX/1/1">\n<metadata><name>${xe(nama)}</name><time>${new Date().toISOString()}</time></metadata>\n${F.map(f => { const p = f.properties; return `<wpt lat="${p.LINTANG}" lon="${p.BUJUR}"><time>${new Date(Date.parse(p.WAKTU_WIB.replace(' ', 'T') + ':00+07:00')).toISOString()}</time><name>TP${String(p.NO).padStart(2, '0')}</name><desc>${xe(`${I('Titik panas', 'Hotspot')} ${p.WAKTU_WIB} WIB · ${p.SATELIT} · FRP ${p.FRP_MW ?? '–'} MW · ${p.JARAK_KM} km ${p.ARAH}`)}</desc><sym>Flag, Red</sym></wpt>`; }).join('\n')}\n</gpx>`;
      const kml = `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${xe(nama)}</name><Style id="tp"><IconStyle><color>ff2e57e4</color><Icon><href>http://maps.google.com/mapfiles/kml/shapes/firedept.png</href></Icon></IconStyle></Style>${F.map(f => { const p = f.properties; return `<Placemark><name>TP${String(p.NO).padStart(2, '0')} · ${xe(p.WAKTU_WIB)} WIB</name><styleUrl>#tp</styleUrl><description>${xe(`${p.SATELIT} · FRP ${p.FRP_MW ?? '–'} MW · ${p.JARAK_KM} km ${p.ARAH}`)}</description><Point><coordinates>${p.BUJUR},${p.LINTANG},0</coordinates></Point></Placemark>`; }).join('')}</Document></kml>`;
      const csv = '\uFEFF' + [K.map(k => k[0]).join(',')].concat(F.map(f => K.map(k => { const v = String(f.properties[k[0]] ?? ''); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','))).join('\r\n');
      const L = [{ nama: 'titik_panas', fitur: F, kolom: K }];
      if (A.polys) L.push({ nama: 'batas_wilayah', fitur: [{ type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: A.polys }, properties: { NAMA: String(A.label).slice(0, 60), JENIS: A.jenis === 'hd' ? 'Hutan Desa' : 'Wilayah SHP' } }], kolom: [['NAMA', 'C', 60], ['JENIS', 'C', 20]] });
      const petunjuk = [nama, '', I('Isi paket:', 'Contents:'), ' titik_panas.shp/.shx/.dbf/.prj/.cpg  – Shapefile titik (WGS84) untuk SMART, QGIS, ArcGIS', ' titik_panas.gpx  – waypoint GPS', ' titik_panas.kml  – Google Earth', ' titik_panas.csv  – Excel', A.polys ? ' batas_wilayah.shp – batas ' + A.label : '', '',
        I('Sumber: NASA FIRMS near real-time (VIIRS NOAA-20/NOAA-21 375 m, MODIS 1 km). Diperbarui: ', 'Source: NASA FIRMS near real-time (VIIRS NOAA-20/NOAA-21 375 m, MODIS 1 km). Updated: ') + (R.upd || '-') + ' UTC.', I('Titik panas = deteksi panas satelit, belum tentu kebakaran. Cek lapangan sebelum bertindak.', 'Hotspot = satellite heat detection, not necessarily a fire. Check in the field before acting.'), 'Pantau Rimbak · Yayasan PRCF Indonesia · https://erikprcfi.github.io/hotspot-fire-prcf/'].filter(x => x !== '').join('\r\n');
      if (!window.FHShp) throw new Error('FHShp');
      const blob = await FHShp.zip(L.filter(l => l.fitur.length), { 'titik_panas.gpx': gpx, 'titik_panas.kml': kml, 'titik_panas.csv': csv, 'titik_panas.geojson': JSON.stringify({ type: 'FeatureCollection', features: F }), 'BACA_SAYA.txt': petunjuk });
      X().dl(blob, `pantau-rimbak_smart_gps_${wibS(now).slice(0, 10)}.zip`); pakai('smartgps_zip');
      S.textContent = `✓ ${nf(F.length)} ${I('titik panas', 'hotspots')}${A.polys ? ' + ' + I('batas wilayah', 'area boundary') : ''}`;
    } catch (e) { S.textContent = I('Gagal: ', 'Failed: ') + e.message; }
    bt.disabled = false;
  };
}

/* ================= 5. TIME-LAPSE CITRA SATELIT ================= */
const TAHUN_S2 = [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];
const urlS2 = (y, z, x, yy) => `https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless${y === 2016 ? '' : '-' + y}_3857/default/g/${z}/${yy}/${x}.jpg`;
const TL = { r: 3, frame: {}, i: 0, main: null, A: null, key: '' };
const tx = (lon, z) => (lon + 180) / 360 * 2 ** z, ty = (lat, z) => (1 - Math.log(Math.tan(lat * RAD) + 1 / Math.cos(lat * RAD)) / Math.PI) / 2 * 2 ** z;
function timelapse() { css(); pakai('timelapse'); page(I('Time-lapse citra satelit', 'Satellite time-lapse'), I('Sentinel-2 bebas awan · 2016–2025', 'Cloud-free Sentinel-2 · 2016–2025'), '', () => gambarTL()); }
function kotakTL(A) {
  if (A.polys) { const [x0, y0, x1, y1] = A.bbox, mx = (x1 - x0) * .08 + .002, my = (y1 - y0) * .08 + .002; return [x0 - mx, y0 - my, x1 + mx, y1 + my]; }
  const d = TL.r / 111, dl = TL.r / (111 * Math.cos(A.lat * RAD)); return [A.lon - dl, A.lat - d, A.lon + dl, A.lat + d];
}
function gambarTL() {
  const W = document.getElementById('fbW'); if (!W) return; const A = acuan();
  if (!A) { W.innerHTML = lokPilih(); ikatLok(gambarTL); return; }
  TL.A = A; stopTL();
  W.innerHTML = `${lokBaris(A)}${A.polys ? '' : `<div class="fa-card"><div class="fa-chips" data-g="r" style="--c:#0F766E">${[1, 3, 5, 10].map(r => `<button data-v="${r}" aria-pressed="${TL.r === r}">± ${r} km</button>`).join('')}</div></div>`}
   <div class="fb-tl" style="margin-top:10px"><canvas id="tlC" width="720" height="720"></canvas></div>
   <div class="fb-yr" id="tlY">${TAHUN_S2.map((y, i) => `<button data-i="${i}" aria-pressed="false">${y}</button>`).join('')}</div>
   <div class="fb-act"><button class="fa-btn pri" id="tlP" style="--c:#0F766E">▶ ${I('Putar', 'Play')}</button><button class="fa-btn" id="tlV">${I('Unduh video', 'Download video')}</button><button class="fa-btn" id="tlZ">${I('Unduh gambar (ZIP)', 'Download images (ZIP)')}</button></div>
   <p class="fa-note" id="tlS" style="font-size:12.5px;margin:8px 4px 0"></p>
   <p class="fa-note" style="font-size:12px;margin:10px 4px">${I('Citra: Sentinel-2 cloudless – https://s2maps.eu oleh EOX IT Services GmbH (berisi data Copernicus Sentinel yang dimodifikasi, tahun masing-masing; 2016 CC BY 4.0, 2017–2025 CC BY-NC-SA 4.0). Tiap gambar adalah mosaik tahunan dari banyak tanggal (bukan satu hari); warna & awan tipis bisa berbeda antar-tahun. Untuk penggunaan non-komersial.', 'Imagery: Sentinel-2 cloudless – https://s2maps.eu by EOX IT Services GmbH (contains modified Copernicus Sentinel data of each year; 2016 CC BY 4.0, 2017–2025 CC BY-NC-SA 4.0). Each image is an annual mosaic of many dates (not a single day); colours & thin clouds may differ between years. Non-commercial use.')}</p>`;
  ikatLok(gambarTL);
  W.querySelectorAll('[data-g="r"] button').forEach(b => b.onclick = () => { TL.r = +b.dataset.v; gambarTL(); });
  W.querySelectorAll('#tlY button').forEach(b => b.onclick = () => { stopTL(); tampilTL(+b.dataset.i); });
  W.querySelector('#tlP').onclick = () => TL.main ? stopTL() : mainTL();
  W.querySelector('#tlV').onclick = () => videoTL();
  W.querySelector('#tlZ').onclick = () => zipTL();
  muatTL();
}
async function muatTL() {
  const A = TL.A, K = kotakTL(A), key = K.map(v => v.toFixed(4)).join(','); if (TL.key !== key) { TL.key = key; TL.frame = {}; }
  const S = document.getElementById('tlS'), lebarDeg = K[2] - K[0];
  let z = Math.max(9, Math.min(14, Math.floor(Math.log2(360 * 5 / lebarDeg))));   // ± 3–5 ubin melebar
  const X0 = tx(K[0], z), X1 = tx(K[2], z), Y0 = ty(K[3], z), Y1 = ty(K[1], z);
  const tiles = []; for (let x = Math.floor(X0); x <= Math.floor(X1); x++) for (let y = Math.floor(Y0); y <= Math.floor(Y1); y++) tiles.push([x, y]);
  let n = 0; const tot = TAHUN_S2.length;
  S.textContent = I(`Memuat citra ${tot} tahun…`, `Loading ${tot} years of imagery…`);
  await Promise.all(TAHUN_S2.map(async (y, i) => {   // semua tahun sekaligus (± 10–20 ubin per tahun)
    if (!TL.frame[i]) { const f = await bingkai(y, z, tiles, X0, X1, Y0, Y1, A); if (TL.key !== key) return; TL.frame[i] = f; }
    n++; if (document.getElementById('tlS')) S.textContent = I(`Memuat citra… ${n}/${tot} tahun`, `Loading imagery… ${n}/${tot} years`);
    if (i === 0 || TL.i === i) tampilTL(i);
  }));
  if (!document.getElementById('tlC') || TL.key !== key) return;
  S.textContent = I(`${tot} tahun siap. Tekan Putar.`, `${tot} years ready. Press Play.`);
}
function bingkai(y, z, tiles, X0, X1, Y0, Y1, A) {
  const S = 720, c = document.createElement('canvas'); c.width = S; c.height = S; const g = c.getContext('2d');
  const sx = S / ((X1 - X0) * 256), sy = S / ((Y1 - Y0) * 256), s = Math.min(sx, sy), ox = (S - (X1 - X0) * 256 * s) / 2, oy = (S - (Y1 - Y0) * 256 * s) / 2;
  g.fillStyle = '#1f2937'; g.fillRect(0, 0, S, S);
  return Promise.all(tiles.map(([x, yy]) => new Promise(res => { const im = new Image(), to = setTimeout(() => { im.src = ''; res(false); }, 20000); im.crossOrigin = 'anonymous'; im.onload = () => { clearTimeout(to); g.drawImage(im, ox + (x - X0) * 256 * s, oy + (yy - Y0) * 256 * s, 256 * s + .5, 256 * s + .5); res(true); }; im.onerror = () => { clearTimeout(to); res(false); }; im.src = urlS2(y, z, x, yy); })))
    .then(ok => {
      if (A.polys) { g.strokeStyle = '#FDE047'; g.lineWidth = 2.5; g.beginPath(); A.polys.forEach(p => p.forEach(r => r.forEach(([lo, la], k) => { const px = ox + (tx(lo, z) - X0) * 256 * s, py = oy + (ty(la, z) - Y0) * 256 * s; k ? g.lineTo(px, py) : g.moveTo(px, py); }))); g.stroke(); }
      else { const px = ox + (tx(A.lon, z) - X0) * 256 * s, py = oy + (ty(A.lat, z) - Y0) * 256 * s; g.strokeStyle = '#FDE047'; g.lineWidth = 2.5; g.beginPath(); g.arc(px, py, 7, 0, Math.PI * 2); g.stroke(); }
      g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, S, 58); g.fillStyle = '#fff'; g.font = 'bold 34px Arial'; g.fillText(String(y), 16, 41); g.font = '600 17px Arial'; g.fillText(String(A.label).slice(0, 48), 110, 36);
      g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, S - 26, S, 26); g.fillStyle = '#e5e7eb'; g.font = '12px Arial'; g.fillText(`Sentinel-2 cloudless ${y} · EOX IT Services GmbH · Copernicus Sentinel · Pantau Rimbak`, 10, S - 9);
      if (!ok.some(Boolean)) { g.fillStyle = '#fff'; g.font = '600 20px Arial'; g.fillText(I('Citra tidak dapat dimuat', 'Imagery could not be loaded'), 20, S / 2); }
      return c;
    });
}
function tampilTL(i) { const c = document.getElementById('tlC'), f = TL.frame[i]; TL.i = i; document.querySelectorAll('#tlY button').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); if (c && f) c.getContext('2d').drawImage(f, 0, 0); }
function mainTL() { const b = document.getElementById('tlP'); if (b) b.textContent = '⏸ ' + I('Jeda', 'Pause'); TL.main = setInterval(() => { if (!document.getElementById('tlC')) return stopTL(); let n = (TL.i + 1) % TAHUN_S2.length, k = 0; while (!TL.frame[n] && k++ < TAHUN_S2.length) n = (n + 1) % TAHUN_S2.length; tampilTL(n); }, 900); }
function stopTL() { clearInterval(TL.main); TL.main = null; const b = document.getElementById('tlP'); if (b) b.textContent = '▶ ' + I('Putar', 'Play'); }
const siapTL = () => TAHUN_S2.every((_, i) => TL.frame[i]);
async function videoTL() {
  const S = document.getElementById('tlS'); if (!siapTL()) return toast(I('Tunggu semua citra selesai dimuat', 'Wait until all images are loaded'));
  const c = document.getElementById('tlC'); if (!c.captureStream || !window.MediaRecorder) return toast(I('Perangkat tidak mendukung perekaman video – pakai Unduh gambar (ZIP)', 'This device cannot record video – use Download images (ZIP)'));
  stopTL(); const st = c.captureStream(25), tipe = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || 'video/webm';
  const rec = new MediaRecorder(st, { mimeType: tipe, videoBitsPerSecond: 4e6 }), ch = []; rec.ondataavailable = e => e.data.size && ch.push(e.data);
  rec.onstop = () => { const bl = new Blob(ch, { type: tipe.split(';')[0] }); X().dl(bl, `timelapse_${String(TL.A.label).replace(/\W+/g, '_')}_2016-2025.${/mp4/.test(tipe) ? 'mp4' : 'webm'}`); S.textContent = I('✓ Video diunduh', '✓ Video downloaded'); pakai('timelapse_video'); };
  S.textContent = I('Merekam video…', 'Recording video…'); rec.start();
  const g = c.getContext('2d');
  for (let r = 0; r < TAHUN_S2.length; r++) { tampilTL(r); for (let k = 0; k < 10; k++) { g.drawImage(TL.frame[r], 0, 0); await new Promise(res => setTimeout(res, 100)); } }
  await new Promise(res => setTimeout(res, 300)); rec.stop();
}
async function zipTL() {
  const S = document.getElementById('tlS'); if (!siapTL()) return toast(I('Tunggu semua citra selesai dimuat', 'Wait until all images are loaded'));
  try { if (!window.JSZip) await X().lib('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'); const z = new JSZip();
    for (let i = 0; i < TAHUN_S2.length; i++) { const bl = await new Promise(r => TL.frame[i].toBlob(r, 'image/jpeg', .9)); z.file(`${TAHUN_S2[i]}.jpg`, bl); }
    z.file('BACA_SAYA.txt', `Time-lapse ${TL.A.label} 2016–2025\r\nCitra: Sentinel-2 cloudless – https://s2maps.eu oleh EOX IT Services GmbH (berisi data Copernicus Sentinel yang dimodifikasi). 2016 CC BY 4.0; 2017–2025 CC BY-NC-SA 4.0 (non-komersial).\r\nPantau Rimbak · Yayasan PRCF Indonesia`);
    X().dl(await z.generateAsync({ type: 'blob' }), `timelapse_${String(TL.A.label).replace(/\W+/g, '_')}_2016-2025.zip`); S.textContent = I('✓ Gambar diunduh', '✓ Images downloaded'); pakai('timelapse_zip');
  } catch (e) { S.textContent = I('Gagal: ', 'Failed: ') + e.message; }
}

/* ================= 6. KARTU "TITIK PANAS DEKAT SAYA" DI BERANDA ================= */
let KD = { t: 0, key: '', html: '' };
async function kartuDekat(el) {
  try {
    css(); const A = acuan(); if (!A || !el) return;
    const wrap = el.querySelector('.hx-wrap'), top = el.querySelector('.hx-top'); if (!wrap || !top) return;
    let box = el.querySelector('#fbDekat'); if (!box) { box = document.createElement('div'); box.id = 'fbDekat'; top.insertAdjacentElement('afterend', box); }
    const key = `${A.label}|${A.lat.toFixed(3)}|${A.lon.toFixed(3)}`;
    if (KD.key === key && Date.now() - KD.t < 10 * 6e4) { box.innerHTML = KD.html; ikatKD(box); return; }
    const R = await titikSekitar(A, 25), now = Date.now(), P = R.P.filter(p => now - p.when <= 48 * 36e5);
    const M = MATA(), dalam = P.filter(p => p.dalam).length, p0 = P[0], c5 = P.filter(p => p.km <= 5).length;
    let html;
    if (!P.length) html = `<div class="fb-dekat" style="background:rgba(22,101,52,.55)"><span class="ic">✅</span><span><b>${I('Tidak ada titik panas ≤ 25 km', 'No hotspots ≤ 25 km')}</b><small>${I('dalam 48 jam terakhir', 'in the last 48 hours')} · ${esc(A.label)}</small></span></div>`;
    else { const bg = dalam || c5 ? 'rgba(185,28,28,.78)' : 'rgba(194,65,12,.7)', jam = Math.max(1, Math.round((now - p0.when) / 36e5));
      html = `<button class="fb-dekat" style="background:${bg}" data-kd="peta"><span class="ic">🔥</span><span><b>${dalam ? I(`${dalam} titik panas DI DALAM wilayah`, `${dalam} hotspots INSIDE the area`) : I(`${P.length} titik panas ≤ 25 km`, `${P.length} hotspots ≤ 25 km`)}</b><small>${I('48 jam', '48 h')} · ${I('terdekat', 'nearest')} ${p0.dalam ? I('di dalam', 'inside') : nf(p0.km, 1) + ' km ' + I('arah', 'to the') + ' ' + M[Math.round(p0.arah / 45) % 8]} · ${jam} ${I('jam lalu', 'h ago')}</small></span><span class="go"><span data-kd="arah">${I('Arah', 'Go')}</span></span></button>`; }
    KD = { t: Date.now(), key, html, p0 }; box.innerHTML = html; ikatKD(box);
  } catch (e) { }
}
function ikatKD(box) {
  box.querySelectorAll('[data-kd]').forEach(b => b.onclick = e => { e.stopPropagation(); const p = KD.p0; if (!p) return;
    if (b.dataset.kd === 'arah' && window.FHApp && FHApp.kompas) return FHApp.kompas({ lat: p.la, lon: p.lo, label: I('Titik panas terdekat', 'Nearest hotspot') });
    if (window.FHApp) { FHApp.go('home'); setTimeout(() => { try { FHApp.lihat(p.la, p.lo, 12); const N = FHApp.api && FHApp.api(); if (N && !N.id) N.set('fire'); } catch (er) { } }, 300); } });
}

const ALAT = { rekaptahun: rekapTahun, statusdata: statusData, hujantitik: hujanTitik, smartgps: smartGps, timelapse };
window.FHBaru = { punya: k => !!ALAT[k], buka: k => ALAT[k](), kartuDekat, acuan, _uji: { didalam, keTepi, titikSekitar } };
})();
