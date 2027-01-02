// Jawaban tiruan Open-Meteo untuk uji lokal saat mesin uji kena batas permintaan (HTTP 429). Angka sintetis – hanya untuk uji, tidak dipakai aplikasi.
module.exports=function(url){const u=new URL(url),q=k=>(u.searchParams.get(k)||'').split(',').filter(Boolean);
 const now=new Date();now.setUTCMinutes(0,0,0);const pd=+(u.searchParams.get('past_days')||0),fd=+(u.searchParams.get('forecast_days')||7);
 const iso=d=>d.toISOString().slice(0,16),isoD=d=>d.toISOString().slice(0,10);
 const v=(k,i)=>({temperature_2m:27+4*Math.sin(i/24*6.28),relative_humidity_2m:80-10*Math.sin(i/24*6.28),apparent_temperature:30,precipitation:(i%7===0)?1.2:0,weather_code:[1,2,3,61,80][i%5],cloud_cover:60,wind_speed_10m:6,wind_direction_10m:220,is_day:(i%24)>6&&(i%24)<18?1:0,
   temperature_2m_max:32,temperature_2m_min:23,precipitation_sum:(i%3)*4.5,wind_speed_10m_max:14,sunrise:isoD(new Date(Date.now()+i*864e5))+'T05:40',sunset:isoD(new Date(Date.now()+i*864e5))+'T17:55',
   pm2_5:12,carbon_monoxide:180,aerosol_optical_depth:0.2,us_aqi:40,european_aqi:20}[k]??1);
 const o={latitude:+u.searchParams.get('latitude'),longitude:+u.searchParams.get('longitude'),timezone:'Asia/Jakarta',utc_offset_seconds:25200};
 if(q('current').length){o.current={time:iso(now),interval:900};q('current').forEach(k=>o.current[k]=v(k,0));}
 if(q('hourly').length){const n=(pd+fd)*24,t0=new Date(now.getTime()-pd*864e5);t0.setUTCHours(0);o.hourly={time:[]};q('hourly').forEach(k=>o.hourly[k]=[]);
   for(let i=0;i<n;i++){o.hourly.time.push(iso(new Date(t0.getTime()+i*36e5)));q('hourly').forEach(k=>o.hourly[k].push(v(k,i)));}}
 if(q('daily').length){o.daily={time:[]};q('daily').forEach(k=>o.daily[k]=[]);for(let i=0;i<fd;i++){o.daily.time.push(isoD(new Date(Date.now()+i*864e5)));q('daily').forEach(k=>o.daily[k].push(v(k,i)));}}
 if(u.hostname.startsWith('geocoding'))return {results:[{name:'Putussibau',latitude:0.86,longitude:112.93,admin2:'Kapuas Hulu',admin1:'Kalimantan Barat',country:'Indonesia'}]};
 return o;};
