/* (berkas uji: tes/shp_unggah/, luas harapan = luas geodesik server analisis_antrean.gabung_poligon) Uji unggah SHP di aplikasi: (1) pembacaan & validasi 24 berkas zip (FHAnalisis.bacaZip) dibandingkan luas server;
   (2) alur layar Analisis lengkap (pilih berkas → pratinjau → pernyataan → kirim) dengan server tiruan, memeriksa isi kiriman.
   Perlu server www di localhost:8800. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const DIR = path.join(__dirname, 'shp_unggah'), H = JSON.parse(fs.readFileSync(path.join(DIR, 'harapan.json')));
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext(); const p = await ctx.newPage(); const E = [];
  p.on('pageerror', e => E.push(e.message));
  await ctx.addInitScript(() => { localStorage.setItem('fh_panduan_v1', '1'); localStorage.setItem('pr_tamu', '1'); });
  let kiriman = null;
  await ctx.route(/script\.google\.com/, async r => {
    let body = {}; try { body = JSON.parse(r.request().postData() || '{}'); } catch (e) { }
    if (body.aksi === 'analisis_kirim') { kiriman = body; return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: true, aid: 'UJI123', status: 'antre' }) }); }
    if (body.aksi === 'analisis_daftar') return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: true, daftar: [] }) });
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: true }) });
  });
  await p.goto('http://localhost:8800/index.html', { waitUntil: 'load' });
  await p.waitForFunction(() => window.FHAnalisis && window.FHAnalisis.bacaZip, null, { timeout: 60000 });
  let lulus = 0, gagal = 0;
  for (const [f, harap] of Object.entries(H)) {
    const b64 = fs.readFileSync(path.join(DIR, f)).toString('base64');
    const r = await p.evaluate(async ([b64, f]) => { const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
      try { const S = await FHAnalisis.bacaZip(new File([bin], f)); return { ok: true, ha: S.ha, n: S.nRec, prj: S.prj, gtype: S.geojson && S.geojson.type }; } catch (e) { return { ok: false, galat: e.message }; } }, [b64, f]);
    let ok, ket;
    if (harap === 'GALAT') { ok = !r.ok; ket = r.ok ? `DITERIMA (${r.ha} ha) padahal harus ditolak` : `ditolak: ${r.galat}`; }
    else { const sel = r.ok ? Math.abs(r.ha - harap) / harap * 100 : 999; ok = r.ok && sel <= 1.0; ket = r.ok ? `${r.ha.toFixed(1)} ha vs server ${harap} ha (selisih ${sel.toFixed(2)}%) · ${r.n} fitur · ${r.prj}` : `GAGAL dibaca: ${r.galat}`; }
    ok ? lulus++ : gagal++; console.log(ok ? '✓' : '✗', f.padEnd(70), ket);
  }
  // alur layar lengkap
  await p.evaluate(() => { const d = document.createElement('div'); d.id = 'ujiAn'; d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#fff;overflow:auto'; document.body.appendChild(d);
    FHAnalisis.mount(d, { mode: 'app', situs: '', akun: () => ({ id: 'uji@contoh.com', token: 'tok', nama: 'Penguji' }) }); });
  await p.setInputFiles('#ujiAn input[type=file]', path.join(DIR, 'HD_Batang_Tau_Desa_Sri_Wangi_kecamatan_Boyan_Tanjung.zip'));
  await p.waitForSelector('#ujiAn [data-send]', { timeout: 20000 });
  await p.click('#ujiAn [data-send]'); await p.waitForTimeout(500);
  const tolak = await p.$eval('#ujiAn [data-msg]', e => e.innerText);
  const cekCentang = /Centang/.test(tolak); console.log(cekCentang ? '✓' : '✗', 'kirim tanpa centang pernyataan ditolak:', tolak);
  await p.check('#ujiAn [data-ok]'); await p.click('#ujiAn [data-send]');
  for (let i = 0; i < 40 && !kiriman; i++) await p.waitForTimeout(250);
  const gj = kiriman ? JSON.parse(kiriman.geojson) : null;
  const okKirim = !!kiriman && kiriman.nama_file.endsWith('.zip') && kiriman.zip && kiriman.zip.length > 100 && gj && /Polygon/.test(gj.type) && Math.abs(kiriman.luas_ha - 337.0) / 337 < 0.01;
  console.log(okKirim ? '✓' : '✗', 'kiriman ke server:', kiriman ? `aksi=${kiriman.aksi} area="${kiriman.nama_area}" luas=${kiriman.luas_ha.toFixed(1)} ha geojson=${gj && gj.type} zip=${kiriman.zip.length} karakter` : 'TIDAK TERKIRIM');
  await p.waitForTimeout(1500);
  const sesudah = await p.$eval('#ujiAn', e => e.innerText.replace(/\s+/g, ' '));
  const okKode = /Daftarkan kode ID/i.test(sesudah); if(!okKode) console.log('TEKS:', sesudah.slice(0,900)); console.log(okKode ? '✓' : '✗', 'setelah terkirim, tawaran kode ID wilayah tampil');
  [cekCentang, okKirim, okKode].forEach(v => v ? lulus++ : gagal++);
  console.log(`\nLULUS ${lulus} · GAGAL ${gagal} · galat JS halaman: ${E.length ? E.join(' | ') : 0}`);
  await b.close(); process.exit(gagal || E.length ? 1 : 0);
})();
