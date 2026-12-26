// Rendu 3D du vestiaire, sans dépendance distante.
// Deux surfaces paramétrées. Coordonnées UV pour les coutures et les flocages.
const roster=[
 ['CHANCELLOR','31','Kam Chancellor'],['SHERMAN','25','Richard Sherman'],
 ['WALKER III','9','Kenneth Walker III'],['WITHERSPOON','21','Devon Witherspoon'],['SMITH-NJIGBA','11','Jaxon Smith-Njigba'],
 ['THOMAS','4','Isaiah Thomas'],['BROWN','7','Jaylen Brown'],['BROWN','7','Jaylen Brown']]
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function field(w,h=w){let e=document.createElement('canvas');e.width=w;e.height=h;return e}
function fabric(index,front=false){
 let el=field(800,960),c=el.getContext('2d'),nfl=index<5,green=index===5||index===6,blue=index===7
 let [name,num]=roster[index]
 let dye=green?'#008454':blue?'#075bb6':'#0b2445',trim=nfl?'#a1f23e':blue?'#dc254a':'#f5f2e7'
 let jersey=new Path2D(nfl?'M304 56Q400 115 496 56L647 93Q680 98 703 155L792 344L635 423L613 365L633 911Q405 946 169 911L186 365L165 423L8 344L97 155Q120 97 153 93Z':'M268 44Q400 180 532 44L644 84Q552 355 671 396L678 920Q400 951 122 920L129 396Q247 355 156 84Z')
 c.fillStyle=dye;c.fill(jersey);c.clip(jersey);c.strokeStyle=trim;c.lineWidth=nfl?8:40;c.stroke(jersey)
 if(!nfl){c.strokeStyle=blue?'#fff':dye;c.lineWidth=18;c.stroke(jersey)}
 if(nfl){
 c.lineWidth=7;c.strokeStyle='#0004';c.stroke(new Path2D('M103 113Q210 214 183 488M697 113Q590 214 617 488M150 306Q400 335 650 306'))
 for(let side of [-1,1]){c.save();c.translate(400,0);c.scale(side,1);c.translate(290,303);c.rotate(-.43);c.fillStyle='#8095ac';c.fillRect(-94,-45,204,41);c.fillStyle=trim;c.fillRect(-94,0,200,9);c.fillStyle='#142644'
 for(let i=0;i<6;i++)c.fill(new Path2D('M'+(-80+i*31)+' -42l15 12 3 21 -15 -10z'))
 c.restore()}
 }
 c.textAlign='center';c.fillStyle='#fffef5';c.font='bold 54px Arial';c.letterSpacing='2px'
 let words=front?(nfl?'SEATTLE':green?'BOSTON':'PHILA'):name
 c.fillText(words,400,270,nfl?410:435)
 c.font='bold 455px Arial';c.lineJoin='round';c.lineWidth=12;c.strokeStyle=trim;c.strokeText(num,400,685,413);c.fillText(num,400,685,413)
 c.strokeStyle='#17243555';c.lineWidth=2;c.strokeText(num,400,685,413)
 c.fillStyle='#efebdc';c.fillRect(220,844,82,40);c.fillStyle='#142235';c.fillRect(226,850,70,26);c.fillStyle='#fff';c.font='bold 16px Arial';c.fillText('96  /  L',260,869)
 for(let y=0;y<960;y+=6){for(let x=y%12?0:3;x<800;x+=6){c.fillStyle='#0003';c.fillRect(x,y,2,2);c.fillStyle='#fff2';c.fillRect(x,y+2,2,1)}}
 for(let i=0;i<15;i++){c.save();c.translate(160+((i*71)%500),i%2?40:960);c.rotate((i%3-1)*.14);let grad=c.createLinearGradient(-24,0,26,0);grad.addColorStop(0,'#0000');grad.addColorStop(.4,'#0003');grad.addColorStop(.62,'#fff2');grad.addColorStop(1,'#fff0');c.fillStyle=grad;c.fillRect(-24,0,50,(i%2?1:-1)*(110+42*(i%6)));c.restore()}
 return el
}
function hideTexture(){
 let el=field(900,920),c=el.getContext('2d')
 c.fillStyle='#92482a';c.fillRect(0,0,900,920)
 for(let y=0;y<920;y+=7)for(let x=0;x<900;x+=7){c.beginPath();c.arc(x+(y%2?3:0),y,3,0,7);c.fillStyle='#421604';c.fill();c.fillStyle='#a45935';c.fillRect(x-1+(y%2?3:0),y-2,3,2)}
 for(let y=0;y<=920;y+=230){c.fillStyle='#411906';c.fillRect(0,y-3,900,6);c.fillStyle='#c37d47';c.fillRect(0,y+3,900,2)}
 c.lineCap='round'
 function line(x,y,a,b,w,col){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
 line(286,461,614,461,19,'#351c0a');line(287,458,613,458,11,'#e1c298')
 for(let x=311;x<614;x+=40){line(x,437,x,485,19,'#4a291b');line(x,438,x,482,13,'#fff5d8')}
 c.textAlign='center';c.fillStyle='#301206';c.font='italic 900 60px Georgia';c.fillText('Seattle',450,579);c.font='bold 19px Arial';c.fillText('N F L    /    1 2',450,613)
 return el
}
function renderer(out,ball,index=0){
 const W=out.width,H=out.height,ctx=out.getContext('2d'),img=ctx.createImageData(W,H),pix=img.data,zbuf=new Float32Array(W*H)
 const texture=el=>({w:el.width,h:el.height,p:el.getContext('2d').getImageData(0,0,el.width,el.height).data})
 let tex=ball?[texture(hideTexture())]:[texture(fabric(index)),texture(fabric(index,true))]
 const cols=ball?32:26,rows=ball?52:32,mesh=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
 let u=i/cols,v=j/rows,x=2*u-1,y=2*v-1,theta=y*Math.PI
 if(ball){
 let r=.61*Math.pow(Math.max(.0001,1-x*x),.78),a=Math.pow(Math.max(.02,1-x*x),-.22)*1.13*x
 mesh.push([1.13*x,r*Math.sin(theta),r*Math.cos(theta),a,Math.sin(theta),Math.cos(theta),u,v])
 }else{
 let crease=Math.sin(16*x+y*1.6)*.024+Math.sin(27*x-2*y)*.012
 mesh.push([x*.83,y,.22*(1-x*x)+crease,x*.54-.3*Math.cos(16*x+y*1.6)-.16*Math.cos(27*x-2*y),.07*Math.sin(x*5),1,u,v])
 }}
 function tri(a,b,c,t){
 let x0=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x))),x1=Math.min(W-1,Math.floor(Math.max(a.x,b.x,c.x)))
 let y0=Math.max(0,Math.ceil(Math.min(a.y,b.y,c.y))),y1=Math.min(H-1,Math.floor(Math.max(a.y,b.y,c.y)))
 let ax=a.x-c.x,ay=a.y-c.y,bx=b.x-c.x,by=b.y-c.y,det=ax*by-bx*ay
 if(Math.abs(det)<.00001)return
 let dx=by/det,dy=-ay/det
 for(let y=y0;y<=y1;y++){
 let m=((x0-c.x)*by-(y-c.y)*bx)/det,n=((y-c.y)*ax-(x0-c.x)*ay)/det
 for(let x=x0;x<=x1;x++,m+=dx,n+=dy){
 let l=1-m-n;if(m<-.00001||n<-.00001||l<-.00001)continue
 let z=m*a.z+n*b.z+l*c.z,off=y*W+x;if(z<zbuf[off])continue
 let u=(m*a.u+n*b.u+l*c.u)*(t.w-1)|0,v=(m*a.v+n*b.v+l*c.v)*(t.h-1)|0,p=(v*t.w+u)*4
 if(!t.p[p+3])continue
 let light=m*a.li+n*b.li+l*c.li,k=off*4
 pix[k]=t.p[p]*light;pix[k+1]=t.p[p+1]*light;pix[k+2]=t.p[p+2]*light;pix[k+3]=255;zbuf[off]=z
 }}}
 return function render(yaw,pitch,roll=0){
 zbuf.fill(-10);pix.fill(0)
 let sy=Math.sin(yaw),cy=Math.cos(yaw),sx=Math.sin(pitch),cx=Math.cos(pitch),sr=Math.sin(roll),cr=Math.cos(roll)
 for(let face=0;face<tex.length;face++){
 let P=mesh.map(([x,y,z,nx,ny,nz,u,v])=>{
 if(face){z-=.12;nz=-nz;nx=-nx;u=1-u}
 let X=x*cy+z*sy,Z=z*cy-x*sy,Y=y*cx-Z*sx;Z=Z*cx+y*sx
 let k=Math.min(W/(ball?2.54:1.9),H/(ball?1.7:2.16))*5/(5-Z)
 let xx=nx*cy+nz*sy,zz=nz*cy-nx*sy,yy=ny*cx-zz*sx;zz=zz*cx+ny*sx
 let li=.39+.87*Math.max(0,(xx*.47-yy*.65+zz*.59)/Math.hypot(nx,ny,nz))
 return {x:W*.5+(X*cr-Y*sr)*k,y:H*.5+(X*sr+Y*cr)*k,z:Z,u,v,li}
 })
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
 let k=j*(cols+1)+i,a=P[k],b=P[k+1],c=P[k+cols+1],d=P[k+cols+2];tri(a,b,d,tex[face]);tri(a,c,d,tex[face])
 }}
 ctx.putImageData(img,0,0)
 }
}
function spinObject(out,ball,index){
 let render=renderer(out,ball,index),yaw=ball?.12:-.18,pitch=ball?.4:.01,drag=false,origin,prev=0,moved=false
 const draw=()=>render(yaw,pitch,ball?-.24:-.04)
 function idle(t){if(!out.isConnected||moved||reduced)return;if(t-prev>55){prev=t;yaw=.22*Math.sin(t*.00078);draw()}requestAnimationFrame(idle)}
 draw();requestAnimationFrame(idle)
 out.onpointerdown=e=>{drag=moved=true;origin=[e.clientX,e.clientY,yaw,pitch];out.setPointerCapture(e.pointerId)}
 out.onpointermove=e=>{if(!drag)return;yaw=origin[2]+(e.clientX-origin[0])*.016;pitch=Math.max(-1.3,Math.min(1.3,origin[3]-(e.clientY-origin[1])*.012));draw()}
 out.onlostpointercapture=()=>drag=false
 out.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){moved=true;yaw+=(e.key==='ArrowRight'?1:-1)*.2;draw()}}
}
function soundFX(type){
 try{ac=ac||new AudioContext();if(ac.state==='suspended')ac.resume()
 let rip=type==='tear',length=rip?.74:.39,b=ac.createBuffer(1,ac.sampleRate*length,ac.sampleRate),d=b.getChannelData(0)
 for(let i=0;i<d.length;i++){let t=i/d.length;d[i]=(Math.random()*2-1)*.41*Math.sin(t*Math.PI)*(rip?.24+.76*Math.pow(Math.abs(Math.cos(i*.002+Math.sin(i*.00059)*3)),6):.4)}
 let src=ac.createBufferSource(),f=ac.createBiquadFilter();f.type='bandpass';f.Q.value=rip?.57:1.95;f.frequency.setValueAtTime(rip?3600:220,ac.currentTime);f.frequency.exponentialRampToValueAtTime(rip?850:2400,ac.currentTime+length)
 src.buffer=b;src.connect(f).connect(ac.destination);src.start()
 }catch{}
}
let kit=0
function locker(){
 let nfl=kit<5,ball=kit===-1,boston=kit>=5&&kit<7
 let era=ball?'Seattle · 2011':kit<2?'Legion of Boom':nfl?'Nouvelle génération':kit===5?'Boston · 2017':kit===6?'Boston · 2024':'Philadelphie · N° 7'
 let note=ball?'Je suis les Seahawks depuis 2011. À force de regarder Seattle, le bleu nuit et le vert fluo ont fini par se retrouver partout. Même sur les murs de cette chambre.':kit<2?'Kam Chancellor et Richard Sherman. Deux numéros que je reconnaîtrais de l’autre côté du terrain. Et quand je repense à cette défense, je revois aussi Earl Thomas III et Byron Maxwell.':nfl?'Kenneth Walker III, Devon Witherspoon, JSN, Byron Murphy II et Nick Emmanwori. Depuis l’arrivée de Mike Macdonald, je me surprends à attendre le retour de la défense sur le terrain.':kit===5?'Quand Isaiah Thomas est parti à Cleveland, ça m’a vraiment fait mal. Je me suis demandé si j’allais continuer à suivre Boston. Et puis il y avait ce gamin, Jaylen Brown.':kit===6?'Si je suis resté fan des C’s après le départ d’IT, c’est aussi parce que Brown était encore là. J’avais tellement d’espoir en lui. En 2024, il décroche la bague et le titre de MVP des Finales. J’attendais ça depuis le départ d’IT.':'Le même nom. Le même numéro. Et les couleurs d’Iverson. Est-ce que je supporte les couleurs d’une ville ou les joueurs qui me les ont fait aimer ?'
 let listing=ball?[0,1,2,3,4]:kit<2?[0,1]:nfl?[2,3,4]:[5,6,7],title=ball?'Seattle':roster[kit][2]
 page.innerHTML='<div class="locker cols '+(boston?'boston':nfl?'seattle':'phila')+'"><div class="kitStage"><div class="jersey"><canvas width="540" height="570" tabindex="0" aria-label="Objet 3D, faire tourner au doigt ou avec les touches gauche et droite"></canvas></div><div class="meta">Fais tourner le '+(ball?'ballon':'maillot')+'</div></div><div class="copy"><div class="choices sportsNav">'+pick('kit',-1,'Ballon 3D',ball)+pick('kit',0,'Legion of Boom',kit===0||kit===1)+pick('kit',2,'New Gen',kit>=2&&nfl)+pick('kit',5,'NBA',!nfl)+'</div>'+head(era,title)+'<div class="paperNote">'+note+'</div><div class="choices">'+listing.map(i=>pick('kit',i,nfl?['Chancellor · 31','Sherman · 25','Walker · 9','Witherspoon · 21','JSN · 11'][i]:['IT','Brown · Celtics','Brown · 76ers'][i-5],i===kit)).join('')+'</div><div class="choices"><button class="action" data-act="relay">'+(ball?'Enfiler le n° 31':kit<2?'Passer à la nouvelle génération':nfl?'Revoir la Legion of Boom':kit===5?'Passer le relais à Brown':kit===6?'Déchirer le maillot':'Recoudre le maillot')+'</button></div></div></div>'+links(nfl?['legacy','gen','rings']:['rings','sportsPhotos'])
 lockerExtras(kit);if(ball)spinObject($('.jersey canvas'),true,-1)
 else{
 let jersey=$('.jersey')
 jersey.innerHTML='<button class="fabricPhoto" aria-label="Agrandir le maillot de '+title+'" aria-pressed="false" style="background-position:'+((kit%4)*100/3)+'% '+(kit<4?0:100)+'%"></button>'
 let shirt=jersey.firstElementChild
 $('.kitStage .meta').textContent='Clique pour voir le flocage'
 shirt.onclick=()=>{let on=shirt.classList.toggle('closer');shirt.setAttribute('aria-pressed',on);$('.kitStage .meta').textContent=on?'Revoir le maillot':'Clique pour voir le flocage'}
 }
}
function changeKit(i){
 let out=$('.jersey').firstElementChild,rip=kit===6&&i===7,swap=kit===7&&i===6
 if(!out||kit===i)return
 let from=out;kit=i;locker();soundFX(rip||swap?'tear':'swish')
 if(reduced)return
 if(!rip){$('.jersey').animate([{transform:'translateX(12%) rotate(5deg)',opacity:0},{transform:'translateX(0)',opacity:1}],{duration:570,easing:'cubic-bezier(.15,.83,.3,1)'});return}
 let cut=Array.from({length:44},(_,k)=>(50+Math.sin(k*23)*2+Math.cos(k*11)*2.1)+'% '+(100*k/43)+'%').join(',')
 for(let n of [0,1]){
 let part=from.cloneNode(false);part.className='fabricPhoto half';part.tabIndex=-1;part.setAttribute('aria-hidden','true')
 part.style.clipPath='polygon('+n*100+'% 0,'+cut+','+n*100+'% 100%)'
 $('.jersey').append(part)
 let d=n?1:-1;part.animate([{transform:'translate(0)'},{transform:'translate('+d*4+'%,1%) rotate('+d*7+'deg)',offset:.42},{transform:'translate('+d*93+'%,65%) rotate('+d*35+'deg)',opacity:0}],{duration:970,easing:'ease-in',fill:'forwards'}).onfinish=()=>part.remove()
 }}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.act==='kit')changeKit(Number(b.dataset.num));if(b.dataset.act==='relay')changeKit([0,2,3,0,1,0,6,7,6][kit+1])})
