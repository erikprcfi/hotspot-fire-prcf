/* Uji cadangan cuaca lokasi: normal → ECMWF diblokir (model cadangan) → semua diblokir (cuaca tersimpan) → tanpa simpanan. Perlu server www di localhost:8800. OM_TIRUAN=1: jawaban Open-Meteo tiruan (mesin uji kena HTTP 429). */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext();const p=await ctx.newPage();const E=[];p.on('pageerror',e=>E.push(e.message));
let blok='';await ctx.route(/open-meteo\.com/,r=>{const u=r.request().url();if(blok==='semua'||(blok==='ecmwf'&&/models=ecmwf_ifs025/.test(u)))return r.abort('timedout');if(process.env.OM_TIRUAN)return r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(require('./om_tiruan.js')(u))});return r.continue();});
await p.goto('http://localhost:8800/index.html',{waitUntil:'load'});await p.waitForFunction(()=>window.FHLokasi,null,{timeout:60000});
const uji=async(nm)=>{const t=await p.evaluate(async()=>{const el=document.createElement('div');document.body.appendChild(el);await FHLokasi.at(el,{remember:false},{lat:0.83,lon:112.3,label:'Uji',src:'cari'});
 for(let i=0;i<120;i++){await new Promise(r=>setTimeout(r,500));if(/°|belum dapat dimuat/.test(el.innerText))break;}const x=el.innerText.replace(/\s+/g,' ');el.remove();return x;});
 console.log(nm,'|',/°/.test(t)?'CUACA TAMPIL':'TIDAK TAMPIL','|',(t.match(/Tanpa koneksi[^.]*\./)||[''])[0].slice(0,110),'|',(t.match(/Sumber: cuaca saat ini[^,]*,[^,]*/)||[''])[0].slice(0,140));};
await uji('1 normal');blok='ecmwf';await uji('2 ECMWF diblokir');blok='semua';await uji('3 semua diblokir (tersimpan)');
await p.evaluate(()=>localStorage.removeItem('fh_cuaca_akhir'));await uji('4 semua diblokir tanpa simpanan');
console.log('galat halaman:',E.length?E:'0');await b.close();})();
