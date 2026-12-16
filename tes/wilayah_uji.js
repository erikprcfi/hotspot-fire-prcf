// Wilayah uji sintetis (bukan data pengguna): beberapa bentuk di berbagai pulau, termasuk multipoligon & berlubang.
const kotak=(lat,lon,d)=>[[lon-d,lat-d],[lon+d,lat-d],[lon+d,lat+d],[lon-d,lat+d],[lon-d,lat-d]];
const fc=(geoms)=>JSON.stringify({type:'FeatureCollection',features:geoms.map(g=>({type:'Feature',properties:{},geometry:g}))});
module.exports={
 NTT_baru:fc([{"type":"Polygon","coordinates":[[[121.07349,-8.62],[121.07061,-8.61532],[121.07518,-8.60793],[121.06569,-8.60755],[121.06645,-8.59947],[121.06044,-8.59842],[121.05442,-8.60072],[121.05,-8.59412],[121.04564,-8.60099],[121.03916,-8.59759],[121.03751,-8.60441],[121.03412,-8.60739],[121.0276,-8.60926],[121.02041,-8.61328],[121.02923,-8.62],[121.02843,-8.6249],[121.02511,-8.63193],[121.02498,-8.63986],[121.0332,-8.64097],[121.03938,-8.64196],[121.04279,-8.65143],[121.05,-8.63962],[121.05685,-8.64987],[121.05999,-8.64065],[121.06312,-8.63638],[121.06617,-8.63284],[121.07098,-8.63006],[121.07945,-8.62669],[121.07349,-8.62]],[[121.05591,-8.62],[121.05596,-8.62343],[121.05337,-8.62581],[121.05,-8.62673],[121.04629,-8.6264],[121.04493,-8.62291],[121.04128,-8.62],[121.04481,-8.61702],[121.0473,-8.61535],[121.05,-8.61239],[121.05277,-8.61522],[121.05744,-8.61573],[121.05591,-8.62]]]}]),   // SHP baru NTT (UTM 51S di berkas asli, berlubang) – dipakai bersama PAKET_UJI hasil wilayah_umum.py --uji

 Riau:fc([{type:'Polygon',coordinates:[kotak(0.25,102.05,0.06)]}]),
 Kalteng_berlubang:fc([{type:'Polygon',coordinates:[kotak(-2.2,113.9,0.08),kotak(-2.2,113.9,0.02).reverse()]}]),
 Sumsel_multi:fc([{type:'MultiPolygon',coordinates:[[kotak(-3.3,104.6,0.03)],[kotak(-3.2,104.75,0.025)]]}]),
 Papua:fc([{type:'Polygon',coordinates:[kotak(-3.6,138.6,0.05)]}]),
};
