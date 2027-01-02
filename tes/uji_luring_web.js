// Uji website (PWA + service worker) saat online → offline → online lagi, beberapa putaran.
// Memeriksa: halaman tetap terbuka tanpa sinyal, tiap alat bisa dibuka tanpa galat JS / teks janggal, dan kembali normal saat sinyal pulih.
// Pakai: REPO=<repo> PUTARAN=3 node tes/uji_luring_web.js   (menyajikan isi repo di http://localhost:8801)
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const REPO=process.env.REPO||path.resolve(__dirname,'..'),PORT=8801,PUT=+(process.env.PUTARAN||3);
const T={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.geojson':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.webmanifest':'application/manifest+json','.pdf':'application/pdf','.gz':'application/gzip'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(REPO,p);
  if(!f.startsWith(REPO)||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
const BURUK=/\bNaN\b|undefined|\[object Object\]|Infinity|TypeError|ReferenceError/;
const ALAT=['peta','cuaca','hujan','udara','rekaptahun','hujantitik','statusdata','smartgps','timelapse','kompas','satelit','lokasi','kawasan','hayati','analisis','luring','kartu','pengingat','peringatan','lapor','statistik','panduan','ringkas','angin'];
const lulus=[],gagal=[];const ok=(c,m)=>(c?lulus:gagal).push(m);
(async()=>{await new Promise(r=>srv.listen(PORT,r));const b=await chromium.launch();
 const c=await b.newContext({...devices['Pixel 5']});
 await c.addInitScript(()=>{try{localStorage.setItem('fh_panduan_v1','1');localStorage.setItem('pr_tamu','1');}catch(e){}});
 await c.grantPermissions(['geolocation']).catch(()=>{});await c.setGeolocation({latitude:0.9,longitude:112.6}).catch(()=>{});
 const p=await c.newPage();const E=[];p.on('pageerror',e=>E.push(e.message.slice(0,160)));
 const siap=async()=>{await p.waitForFunction(()=>window.FHApp&&window.FHBaru,null,{timeout:60000});await p.waitForTimeout(2500);
   await p.evaluate(()=>{const f=document.getElementById('fhb');if(f)f.remove();const c=document.getElementById('chooser');if(c)c.classList.add('hide');});};
 const bukaSemua=async(L)=>{let n=0,masalah=[];
   for(const k of ALAT){const e0=E.length;
     try{await p.evaluate(k=>FHApp.hubGo(k),k);await p.waitForTimeout(k==='timelapse'?5000:2200);
       const t=await p.evaluate(()=>{const s=[...document.querySelectorAll('.page,.sheet,.ak-sheet,#fbW,.modal')].filter(e=>e.offsetParent!==null);return s.map(e=>e.innerText).join('\n').slice(0,20000);});
       const m=t.match(BURUK);if(m)masalah.push(`${k}: teks janggal "${m[0]}" …${t.slice(Math.max(0,t.indexOf(m[0])-60),t.indexOf(m[0])+40).replace(/\s+/g,' ')}`);
       if(E.length>e0)masalah.push(`${k}: galat JS ${E.slice(e0).join(' | ')}`);n++;}
     catch(e){masalah.push(`${k}: ${e.message.slice(0,120)}`);}
     await p.evaluate(()=>{try{FHApp.closeAll();}catch(e){}});await p.waitForTimeout(300);}
   ok(masalah.length===0,`${L}: ${n} alat dibuka${masalah.length?' – '+masalah.join(' ; '):' tanpa masalah'}`);};
 try{
  await p.goto(`http://localhost:${PORT}/app.html`);await siap();
  const sw=await p.evaluate(async()=>{const r=await navigator.serviceWorker.ready;return !!r.active;});ok(sw,'service worker aktif');
  await bukaSemua('online (pemanasan cache)');await p.waitForTimeout(4000);
  for(let i=1;i<=PUT;i++){
   await c.setOffline(true);
   await p.reload({waitUntil:'domcontentloaded'}).catch(e=>ok(false,`putaran ${i}: muat ulang tanpa sinyal gagal ${e.message.slice(0,80)}`));
   let hidup=false;try{await siap();hidup=true;}catch(e){}
   ok(hidup,`putaran ${i}: aplikasi terbuka tanpa sinyal`);
   if(hidup){const st=await p.evaluate(()=>document.body.innerText.length);ok(st>500,`putaran ${i}: Beranda berisi (${st} karakter) tanpa sinyal`);await bukaSemua(`putaran ${i} tanpa sinyal`);}
   await c.setOffline(false);await p.reload();await siap();
   const seg=await p.evaluate(async()=>{const r=await fetch('data/status.json?x='+Date.now(),{cache:'no-store'});return r.ok;});
   ok(seg,`putaran ${i}: data kembali diambil dari server saat sinyal pulih`);
   await bukaSemua(`putaran ${i} online kembali`);
  }
 }catch(e){ok(false,'kesalahan: '+e.message.slice(0,200));}
 await b.close();srv.close();
 console.log(lulus.map(x=>'OK    '+x).join('\n'));console.log(gagal.map(x=>'GAGAL '+x).join('\n'));console.log(`LULUS ${lulus.length} GAGAL ${gagal.length}`);process.exit(gagal.length?1:0);})();
