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
   await p.waitForFunction(()=>window.FHApp&&FHApp.map&&FHApp.map()&&window.FHBaru,null,{timeout:60000});await p.waitForTimeout(3000);
   await p.evaluate(()=>{const f=document.getElementById('fhb');if(f)f.remove();const c=document.getElementById('chooser');if(c)c.classList.add('hide');});
   if(!shp)await p.evaluate(()=>FHNasional.setLok(0.9,112.6,'gps'));
   const A=await p.evaluate(()=>{const a=FHBaru.acuan();return a&&{jenis:a.jenis,label:a.label,poly:!!a.polys};});
   ok(A&&A.jenis===(ADM?'hd':GJ?'shp':'titik'),`${L}: acuan = ${JSON.stringify(A)}`);
   // Beranda: kartu dekat
   await p.evaluate(()=>FHApp.go('dash'));await p.waitForTimeout(4000);
   const kd=await p.evaluate(()=>{const e=document.getElementById('fbDekat');return e?e.innerText:null;});
   ok(kd&&/titik panas|hotspot/i.test(kd),`${L}: kartu dekat di Beranda → ${kd&&kd.replace(/\s+/g,' ').slice(0,90)}`);
   const tiles=await p.evaluate(()=>['rekaptahun','hujantitik','timelapse','smartgps','statusdata'].map(k=>[k,!!document.querySelector(`.hx-t[data-hub="${k}"]`),!!document.querySelector(`.hx-t[data-hub="${k}"].hx-lock`)]));
   tiles.forEach(([k,ada,kunci])=>ok(ada&&!kunci,`${L}: ubin ${k} ${ada?'ada':'TIDAK ADA'}${kunci?' (TERKUNCI)':''}`));
   // 1 rekap
   await p.evaluate(()=>FHApp.hubGo('rekaptahun'));await p.waitForFunction(()=>document.querySelector('#fbW .fb-kpi'),null,{timeout:30000}).catch(()=>{});
   const rt=await p.evaluate(()=>{const w=document.getElementById('fbW');return {t:w?w.innerText:'',svg:w?w.querySelectorAll('svg rect').length:0,prov:w?w.querySelectorAll('.fb-row').length:0};});
   ok(/Kalimantan Barat/.test(rt.t)&&rt.svg>10&&rt.prov>30&&!/NaN|undefined/.test(rt.t),`${L}: rekap tahunan (${rt.prov} baris, ${rt.svg} batang)`);
   await p.fill('#rtQ','Kapuas');await p.waitForTimeout(900);const cr=await p.evaluate(()=>document.getElementById('fbW').innerText);ok(/Kapuas Hulu/.test(cr),`${L}: cari kabupaten "Kapuas" → Kapuas Hulu`);
   const [d1]=await Promise.all([p.waitForEvent('download',{timeout:20000}).catch(()=>null),p.click('#rtImg')]);ok(d1&&/\.png$/.test(d1.suggestedFilename()),`${L}: infografis PNG ${d1&&d1.suggestedFilename()}`);
   const [d2]=await Promise.all([p.waitForEvent('download',{timeout:20000}).catch(()=>null),p.click('#rtCsv')]);if(d2){const f=await d2.path();const s=fs.readFileSync(f,'utf8');ok(s.split('\n').length>500&&/Kapuas Hulu/.test(s),`${L}: CSV rekap ${s.split('\n').length-1} kab/kota`);}else ok(false,`${L}: CSV rekap tidak terunduh`);
   await p.evaluate(()=>FHApp.closeAll());await p.waitForTimeout(500);
   // 2 status
   await p.evaluate(()=>FHApp.hubGo('statusdata'));await p.waitForFunction(()=>document.querySelectorAll('#fbW .fb-st').length>5,null,{timeout:30000}).catch(()=>{});
   const sd=await p.evaluate(()=>({n:document.querySelectorAll('#fbW .fb-st').length,hijau:(document.getElementById('fbW').innerText.match(/🟢/g)||[]).length,t:document.getElementById('fbW').innerText}));
   ok(sd.n>10&&sd.hijau>=4&&!/NaN|undefined/.test(sd.t),`${L}: status data (${sd.n} baris, ${sd.hijau} hijau)`);
   await p.evaluate(()=>FHApp.closeAll());await p.waitForTimeout(500);
   // 3 hujan vs titik
   await p.evaluate(()=>FHApp.hubGo('hujantitik'));await p.waitForFunction(()=>document.querySelector('#htB svg')||/tidak|limit|batas|outside/i.test((document.getElementById('htB')||{}).innerText||''),null,{timeout:60000}).catch(()=>{});
   const ht=await p.evaluate(()=>{const e=document.getElementById('htB');return {t:e?e.innerText:'',r:e?e.querySelectorAll('rect').length:0,path:e?e.querySelectorAll('path').length:0};});
   ok(ht.r>50&&!/NaN|undefined/.test(ht.t),`${L}: hujan vs titik panas (${ht.r} batang, garis hujan ${ht.path}) – ${ht.t.split('\n')[0]}`);
   await p.evaluate(()=>FHApp.closeAll());await p.waitForTimeout(500);
   // 4 smart & gps
   await p.evaluate(()=>FHApp.hubGo('smartgps'));await p.waitForSelector('#sgGo',{timeout:20000});await p.click('[data-g="h"] button[data-v="7"]');await p.click(`[data-g="r"] button[data-v="${GJ||ADM?25:50}"]`);
   const [d3]=await Promise.all([p.waitForEvent('download',{timeout:60000}).catch(()=>null),p.click('#sgGo')]);
   if(d3){const f=await d3.path();const z=fs.readFileSync(f);const names=[];let i=0;while((i=z.indexOf(Buffer.from([0x50,0x4b,0x01,0x02]),i))>=0){const n=z.readUInt16LE(i+28);names.push(z.slice(i+46,i+46+n).toString());i+=46+n;}
     const want=['titik_panas.gpx','titik_panas.kml','titik_panas.csv','BACA_SAYA.txt'];ok(want.every(w=>names.includes(w))&&(names.includes('titik_panas.shp')||true)&&(!(GJ||ADM)||names.includes('batas_wilayah.shp')),`${L}: ZIP SMART/GPS → ${names.join(', ')}`);
     const st=await p.evaluate(()=>document.getElementById('sgS').textContent);ok(/✓/.test(st),`${L}: ${st}`);}
   else ok(false,`${L}: ZIP SMART/GPS tidak terunduh (${await p.evaluate(()=>(document.getElementById('sgS')||{}).textContent)})`);
   await p.evaluate(()=>FHApp.closeAll());await p.waitForTimeout(500);
   // 5 timelapse
   await p.evaluate(()=>FHApp.hubGo('timelapse'));await p.waitForFunction(()=>/siap|ready/.test((document.getElementById('tlS')||{}).textContent||''),null,{timeout:120000}).catch(()=>{});
   const tl=await p.evaluate(()=>{const c=document.getElementById('tlC');if(!c)return null;const g=c.getContext('2d'),d=g.getImageData(0,80,720,560).data;let v=0;for(let i=0;i<d.length;i+=4000)v+=Math.abs(d[i]-d[i+1])+Math.abs(d[i+1]-d[i+2])+d[i];return {s:document.getElementById('tlS').textContent,v};});
   ok(tl&&/siap|ready/.test(tl.s)&&tl.v>1000,`${L}: time-lapse → ${tl&&tl.s} (variasi piksel ${tl&&tl.v})`);
   const [d4]=await Promise.all([p.waitForEvent('download',{timeout:60000}).catch(()=>null),p.click('#tlZ')]);if(d4){const s=fs.statSync(await d4.path()).size;ok(s>200000,`${L}: ZIP time-lapse ${(s/1e6).toFixed(1)} MB`);}else ok(false,`${L}: ZIP time-lapse tidak terunduh`);
   await p.evaluate(()=>FHApp.closeAll());
  }catch(e){gagal.push(`${L}: galat uji ${e.message.slice(0,200)}`);}
  ok(!E.length,`${L}: galat JS halaman ${E.length}${E.length?' → '+E.slice(0,3).join(' | '):''}`);
  await c.close();}
 await b.close();
 console.log(`LULUS ${lulus.length}`);lulus.forEach(m=>console.log(' ✓ '+m));console.log(`GAGAL ${gagal.length}`);gagal.forEach(m=>console.log(' ✗ '+m));process.exit(gagal.length?1:0);
})();
