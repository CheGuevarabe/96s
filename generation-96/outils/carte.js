const fs=require('fs'),T=require('./x-topojson-client-3.1.0.tgz/package/dist/topojson-client.js');
const W=JSON.parse(fs.readFileSync('./x-world-atlas-2.0.2.tgz/package/countries-50m.json'));
const O=[50.47,4.23],R=Math.PI/180,MAX=11600,S=1000;
const P=(lat,lon)=>{const a=O[0]*R,b=lat*R,dl=(lon-O[1])*R,c=Math.acos(Math.max(-1,Math.min(1,Math.sin(a)*Math.sin(b)+Math.cos(a)*Math.cos(b)*Math.cos(dl)))),az=Math.atan2(Math.sin(dl)*Math.cos(b),Math.cos(a)*Math.sin(b)-Math.sin(a)*Math.cos(b)*Math.cos(dl)),km=c*6371,r=S*(km/MAX)**.5;return [r*Math.sin(az),-r*Math.cos(az),km]};
const B=[-1010,-760,420,800];
function chemin(g,tol){let d='';const polys=g.type==='Polygon'?[g.coordinates]:g.coordinates;for(const po of polys)for(const ring of po){let pts=[],l=null;const n=ring.length;ring.forEach(([lo,la],i)=>{const [x,y]=P(la,lo);if(!l||Math.hypot(x-l[0],y-l[1])>tol||i===n-1){pts.push([x,y]);l=[x,y]}});if(pts.length<4)continue;const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);if(x1<B[0]||x0>B[2]||y1<B[1]||y0>B[3]||(x1-x0)*(y1-y0)<14)continue;if(pts.some(p=>Math.hypot(p[0],p[1])>1290))pts=pts.map(p=>{const h=Math.hypot(p[0],p[1]);return h>1290?[p[0]/h*1290,p[1]/h*1290]:p});
 let px=Math.round(pts[0][0]),py=Math.round(pts[0][1]);d+=`M${px} ${py}l`;let s=[];for(const q of pts.slice(1)){const X=Math.round(q[0]),Y=Math.round(q[1]);if(X===px&&Y===py)continue;s.push(`${X-px} ${Y-py}`);px=X;py=Y}d+=s.join(' ').replace(/ -/g,'-')+'z'}return d}
const land=T.merge(W,W.objects.countries.geometries.filter(g=>g.id!=='010')),bor=T.mesh(W,W.objects.countries,(a,b)=>a!==b);
const be=T.feature(W,W.objects.countries.geometries.find(g=>g.id==='056')).geometry;
let fr='';for(const l of bor.coordinates){let k=null,s='';for(const[lo,la]of l){const[x,y,km]=P(la,lo);if(km>11000||x<B[0]||x>B[2]||y<B[1]||y>B[3]){k=null;continue}if(!k){s+=`M${Math.round(x)} ${Math.round(y)}`;k=[x,y]}else if(Math.hypot(x-k[0],y-k[1])>5){s+=`L${Math.round(x)} ${Math.round(y)}`;k=[x,y]}}if(s.includes('L'))fr+=s}
const L=[
['Skyspace','1994','M HKA','Anvers, Belgique',51.211,4.390],
['Celestial Vault','1996','Kijkduin','La Haye, Pays-Bas',52.067,4.221],
['Third Breath','2005','Centre international d’art de la lumière','Unna, Allemagne',51.535,7.689],
['Above, Between, Below','2011','Kunsthalle','Brême, Allemagne',53.073,8.814],
['Skyspace I','1974','Villa Panza','Varèse, Italie',45.833,8.823,'skyspace1'],
['Lunette','1974','Villa Panza','Varèse, Italie',45.833,8.823,'lunette',44,40],
['Skyspace Lech','2018','Tannegg','Oberlech, Autriche',47.216,10.142,'fame36',26,-4],
['Piz Uter','2005','Hotel Castell','Zuoz, Suisse',46.602,9.960,,26,34],
['La chapelle','2015','Dorotheenstädtischer Friedhof','Berlin, Allemagne',52.529,13.386],
['As Seen Below','2026','ARoS','Aarhus, Danemark',56.154,10.199,'dome'],
['The Color Beneath','2013','Ekebergparken','Oslo, Norvège',59.899,10.783],
['C.A.V.U.','2021','MASS MoCA','North Adams, Massachusetts',42.701,-73.115],
['Meeting','1986','MoMA PS1','New York',40.7455,-73.947],
['The Way of Color','2011','Crystal Bridges','Bentonville, Arkansas',36.382,-94.203],
['Green Mountain Falls Skyspace','2022','','Green Mountain Falls, Colorado',38.935,-105.017],
['Roden Crater','Depuis les années 1970','Painted Desert','Arizona',35.426,-111.259,'roden'],
['Akhob','2013','Louis Vuitton, CityCenter','Las Vegas, Nevada',36.107,-115.176,'akhob'],
['Stone Sky','2005','Napa Valley','Californie',38.5,-122.47,'stonesky',-46,-34],
['Three Gems','2005','de Young Museum','San Francisco, Californie',37.771,-122.469,'gems'],
['Ta Khut','2021','Posada Ayana','José Ignacio, Uruguay',-34.843,-54.637,'takhut']]
.map(([t,an,lieu,ville,la,lo,i,dx=0,dy=0])=>{const[x,y,km]=P(la,lo);return{t,an,lieu,ville,x:Math.round(x+dx),y:Math.round(y+dy),km:Math.round(km/10)*10,...(i?{i}:{})}}).sort((a,b)=>a.km-b.km);
const out=`// Carte centrée sur la Belgique : l'angle est le vrai cap, le rayon la racine de la distance. Fond Natural Earth (domaine public).\nexport const VUE=[${B[0]},${B[1]},${B[2]-B[0]},${B[3]-B[1]}]\nexport const TERRE='${chemin(land,4)}'\nexport const BELGIQUE='${chemin(be,1)}'\nexport const ANNEAUX=${JSON.stringify([500,1000,2500,5000,7500,10000].map(k=>[k,Math.round(S*(k/MAX)**.5)]))}\nexport const ETAPES=${JSON.stringify(L,null,0).replace(/\},/g,'},\n')}\n`;
fs.writeFileSync('/home/user/96s/generation-96/js/carte.js',out);console.log(out.length);L.forEach(e=>console.log(e.km,e.t,e.x,e.y));
