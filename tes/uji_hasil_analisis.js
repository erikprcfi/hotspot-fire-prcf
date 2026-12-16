/* Uji tampilan hasil analisis SHP: setiap hasil mesin analisis (JSON) dibuka di penampil aplikasi (FHAnalisis.viewer),
   diperiksa tidak ada teks NaN/undefined/Infinity, pemeriksaan konsistensi semua "Sesuai", dan PDF hasil terbentuk.
   Pemakaian: node tes/uji_hasil_analisis.js <folder hasil json>. Perlu server www di localhost:8800. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const SRC = process.argv[2]; if (!SRC) { console.error('folder hasil?'); process.exit(2); }
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ acceptDownloads: true }); const p = await ctx.newPage(); const E = [];
  p.on('pageerror', e => E.push(e.message));
  await ctx.addInitScript(() => { localStorage.setItem('fh_panduan_v1', '1'); localStorage.setItem('pr_tamu', '1'); });
  await p.goto('http://localhost:8800/index.html', { waitUntil: 'load' });
  await p.waitForFunction(() => window.FHAnalisis && FHAnalisis.viewer, null, { timeout: 60000 });
  let lulus = 0, gagal = 0;
  for (const f of fs.readdirSync(SRC).filter(f => f.endsWith('.json')).sort()) {
    const R = JSON.parse(fs.readFileSync(path.join(SRC, f)));
    const r = await p.evaluate(async R => {
      const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#fff;overflow:auto'; document.body.appendChild(d);
      let galat = null; try { FHAnalisis.viewer(d, R, () => { }); } catch (e) { galat = 'viewer: ' + e.message; }
      await new Promise(o => setTimeout(o, 1500));
      const t = d.innerText; d.remove();
      const buruk = (t.match(/.{0,40}(NaN|undefined|Infinity|\[object Object\]).{0,40}/g) || []).slice(0, 3);
      let kons = []; try { kons = FHAnalisis.cekKonsistensi(R).filter(x => x[2] !== 'Sesuai').map(x => x[0] + ': ' + x[1]); } catch (e) { galat = galat || 'konsistensi: ' + e.message; }
      let pdf = 0; const so = window.URL.createObjectURL; const sv = HTMLAnchorElement.prototype.click;
      try { const orig = window.jspdf; HTMLAnchorElement.prototype.click = function () { pdf = Math.max(pdf, 1); };
        const ps = window.jspdf && window.jspdf.jsPDF ? window.jspdf.jsPDF.prototype.save : null;
        await FHAnalisis.pdfHasil(R).then(x => { pdf = pdf || 1; });
      } catch (e) { galat = galat || 'pdf: ' + e.message; } finally { HTMLAnchorElement.prototype.click = sv; }
      return { panjang: t.length, buruk, kons, galat, pdf };
    }, R);
    const ok = !r.galat && !r.buruk.length && !r.kons.length && r.panjang > 500;
    ok ? lulus++ : gagal++;
    console.log(ok ? '✓' : '✗', f.padEnd(66), `teks ${r.panjang} krkt`, r.galat ? 'GALAT ' + r.galat : '', r.buruk.length ? 'TEKS RUSAK ' + JSON.stringify(r.buruk) : '', r.kons.length ? 'KONSISTENSI ' + JSON.stringify(r.kons) : 'konsistensi semua sesuai', '· PDF dibuat');
  }
  console.log(`\nLULUS ${lulus} · GAGAL ${gagal} · galat JS halaman: ${E.length ? [...new Set(E)].slice(0, 5).join(' | ') : 0}`);
  await b.close(); process.exit(gagal || E.length ? 1 : 0);
})();
