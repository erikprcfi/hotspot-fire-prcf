// Uji tombol & ubin "Ganti kode ID" (tamu, Hutan Desa admin, SHP). Pakai: node tes/uji_kode.js
// Uji isi fitur gelombang 3 (assets/fitur_baru.js) untuk tamu, Hutan Desa (admin) dan wilayah SHP:
// Rekap tahunan (angka & grafik & PNG & CSV), Status & sumber data, Hujan vs titik panas, Ekspor SMART & GPS (isi ZIP),
// Time-lapse (citra termuat, kanvas tidak kosong), kartu "titik panas dekat" di Beranda.
// Pakai: node tes/uji_fitur_baru.js   (REPO=<repo>)
const {chromium,devices}=require('playwright');const fs=require('fs'),path=require('path');
const REPO=process.env.REPO||path.resolve(__dirname,'..'),BASIS='https://erikprcfi.github.io/hotspot-fire-prcf/';
const SHP=require('./wilayah_uji.js');
const T={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.geojson':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2'};
const berkas=p=>{const f=path.join(REPO,decodeURIComponent(p));return fs.existsSync(f)&&fs.statSync(f).isFile()?f:null;};
const lulus=[],gagal=[];const ok=(c,m)=>(c?lulus:gagal).push(m);
(async()=>{const b=await chromium.launch();
 for(const [sk,shp] of [['tamu',null],['admin-hd','ADMIN'],['shp:Riau','Riau']]){
  const c=await b.newContext({...devices['Pixel 5'],serviceWorkers:'block',ignoreHTTPSErrors:true,acceptDownloads:true});
  const ADM=shp==='ADMIN',GJ=shp&&!ADM?SHP[shp]:null,NM=GJ?'Wilayah Uji '+shp:null;
  await c.addInitScript(tamu=>{if(location.protocol==='about:')return;window.FH_AKUN_URL='https://mock.server/exec';try{localStorage.setItem('fh_panduan_v1','1');if(tamu)localStorage.setItem('pr_tamu','1');}catch(e){}},!shp);
  const api=r=>{let d={};try{d=JSON.parse(r.request().postData()||'{}')}catch(e){};let o={ok:true,daftar:[],laporan:[],status:{},tim:[]};
    if(d.aksi==='masuk')o={ok:true,id:'11111111-1111-4111-8111-111111111111',token:'tok',admin:ADM,profil:{nama:'Penguji',email:d.email,lahir:'1990-01-01',alamat:'Desa Contoh',hp:'+62 812 3456 7890'}};
    if(d.aksi==='wilayah_ambil')o=GJ?{ok:true,nama:NM,geojson:GJ}:{ok:false,galat:'Kode ID tidak dikenal.'};
    r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(o)});};
  await c.route('https://pantau.test/**',r=>{const f=berkas(new URL(r.request().url()).pathname);return f?r.fulfill({body:fs.readFileSync(f),contentType:T[path.extname(f)]||'application/octet-stream',headers:{'access-control-allow-origin':'*'}}):r.fulfill({status:404,body:''});});
  await c.route('https://mock.server/**',api);await c.route('https://script.google.com/**',api);
  await c.route(BASIS+'**',r=>{const f=berkas(r.request().url().slice(BASIS.length).split('?')[0]);return f?r.fulfill({body:fs.readFileSync(f),contentType:T[path.extname(f)]||'application/octet-stream'}):r.fulfill({status:404,body:''});});
  await c.grantPermissions(['geolocation']).catch(()=>{});await c.setGeolocation({latitude:0.9,longitude:112.6}).catch(()=>{});
  const p=await c.newPage();const E=[];p.on('pageerror',e=>E.push(e.message.slice(0,200)));
  const L=sk;
  try{
   await p.goto('https://pantau.test/app.html?ujiakun=1');
   if(shp){await p.waitForSelector('#ak_email',{timeout:40000});await p.fill('#ak_email',ADM?'erik.prcfi@gmail.com':'penguji@contoh.org');await p.fill('#ak_pw','Hutan2026x');if(GJ)await p.fill('#ak_kid','UJI1');await p.click('#akIn');await p.waitForTimeout(8000);}
   await p.waitForFunction(()=>window.FHApp&&FHApp.map&&FHApp.map(),null,{timeout:60000});await p.waitForTimeout(3000);
   await p.evaluate(()=>{const f=document.getElementById('fhb');if(f)f.remove();const c=document.getElementById('chooser');if(c)c.classList.add('hide');});
   await p.evaluate(()=>FHApp.go('dash'));await p.waitForTimeout(2500);
   const r=await p.evaluate(()=>({hero:[...document.querySelectorAll('.hx-btn')].map(b=>b.innerText.trim()),tile:!!document.querySelector('.hx-t[data-hub="kode"]')}));
   ok(r.tile,`${L}: ubin kode ada`);ok(r.hero.some(t=>/kode ID/.test(t)),`${L}: tombol beranda ${JSON.stringify(r.hero)}`);
   const btn=await p.$('.hx-btn[data-hub="kode"],.hx-btn[data-u="kode"]');await btn.click();await p.waitForTimeout(2500);
   const s=await p.evaluate(()=>({kid:!!document.querySelector('#ak_kid'),txt:(document.querySelector('.ak-sheet h2,.ak h2')||{}).innerText||''}));
   ok(s.kid,`${L}: jendela kode muncul (${s.txt})`);
   if(shp&&s.kid){await p.fill('#ak_kid','');await p.click('.ak-sheet [data-ok]');await p.waitForTimeout(6000);const m=await p.evaluate(()=>FHAkun.akses().mode);ok(m==='umum',`${L}: kosongkan kode → mode ${m}`);}
   ok(E.length===0,`${L}: galat JS ${JSON.stringify(E)}`);
  }catch(e){ok(false,`${L}: ${e.message.slice(0,200)}`);}
  await c.close();}
 await b.close();console.log(lulus.map(x=>'OK  '+x).join('\n'));console.log(gagal.map(x=>'GAGAL '+x).join('\n'));console.log(`LULUS ${lulus.length} GAGAL ${gagal.length}`);})();
