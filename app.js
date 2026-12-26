const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)]
const icons={grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',play:'<path fill="currentColor" d="M6 3l14 9-14 9z"/>',pause:'<path stroke-width="5" d="M7 4v16M17 4v16"/>',next:'<path fill="currentColor" d="M4 5l11 7-11 7z"/><path stroke-width="3" d="M19 5v14"/>',prev:'<path fill="currentColor" d="M20 5L9 12l11 7z"/><path stroke-width="3" d="M5 5v14"/>',full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',eye:'<path d="M1 12Q12 -4 23 12Q12 28 1 12Z"/><circle cx="12" cy="12" r="3"/>',hand:'<path d="M8 13V4a2 2 0 014 0v7-3a2 2 0 014 0v3-1a2 2 0 014 0v6l-3 6H9l-6-8q-1-4 3-2l2 2"/>',back:'<path d="M3 10L12 3l9 7v11h-7v-7h-4v7H3z"/>',close:'<path d="M5 5l14 14m0-14L5 19"/>',loop:'<path d="M19 9a8 8 0 10.6 5M19 3v6h-6"/>'}
function icon(id){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" aria-hidden="true">'+icons[id]+'</svg>'}
$$('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon))
const panel=$('#panel'),page=$('#page'),room=$('#room'),pan=$('#pan'),audio=$('#sound')
const media=i=>'media/'+(typeof i==='number'?i+'.jpg':i)
const btn=(to,title=labels[to])=>'<button data-go="'+to+'">'+title+'</button>'
const links=ids=>'<div class="links"><small>Ça me fait penser à…</small>'+ids.map(id=>btn(id)).join('')+'</div>'
const head=(tag,title)=>'<div class="tape">'+tag+'</div><h2 id="heading">'+title+'</h2>'
const ext=(url,tag)=>'<a class="action" target="_blank" rel="noopener noreferrer" href="'+url+'">'+tag+'</a>'
const pick=(act,i,title,on=false)=>'<button data-act="'+act+'" data-num="'+i+'" class="'+(on?'active':'')+'" aria-pressed="'+on+'">'+title+'</button>'
const pad=x=>String(x).padStart(2,'0')
function time(t){return pad(Math.floor(t/60))+':'+pad(Math.floor(t%60))}
function clock(){let t=performance.now()/1000;$('#clock').textContent=pad(Math.floor(t/3600))+':'+time(t%3600)}
setInterval(clock,1000);clock()
$('#spots').innerHTML=pins.map(([id,x,y])=>'<button class="pin" data-go="'+id+'" aria-label="'+labels[id]+'" style="--x:'+x+';--y:'+y+'"><i></i><span>'+labels[id]+'</span></button>').join('')
function mobile(){let narrow=pan.scrollWidth>pan.clientWidth+4;room.classList.toggle('scrolled',pan.scrollLeft>25);$('#hint').textContent=narrow?'Fais défiler la chambre':'Clique sur les objets'}
pan.addEventListener('scroll',mobile);window.addEventListener('resize',mobile);mobile()
pan.onwheel=e=>{if(pan.scrollWidth>pan.clientWidth&&Math.abs(e.deltaY)>Math.abs(e.deltaX))pan.scrollLeft+=e.deltaY}
let ac
function clickNoise(long=false){
 try{ac=ac||new AudioContext();if(ac.state==='suspended')ac.resume()
 for(let n=0;n<(long?2:1);n++){
 let buf=ac.createBuffer(1,ac.sampleRate*(long?.105:.045),ac.sampleRate),d=buf.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(ac.sampleRate*.009))*.18
 let noise=ac.createBufferSource(),filter=ac.createBiquadFilter();filter.type='bandpass';filter.frequency.value=n?820:1700;noise.buffer=buf;noise.connect(filter).connect(ac.destination);noise.start(ac.currentTime+n*.11)
 }}catch{}
}
function article(id){
 let [name,tag,photos,paras,items,rel,captions]=entries[id];photos=[photos].flat()
 let cap=i=>Array.isArray(captions)?captions[i]:captions
 page.innerHTML='<div class="cols"><div class="spread"><figure class="prints"><img id="photo" src="'+media(photos[0])+'" alt="'+cap(0)+'"><figcaption>'+cap(0)+'</figcaption></figure>'+
 (photos.length>1?'<div class="filmstrip">'+photos.map((p,i)=>pick('photo',i,'<img alt="'+cap(i)+' · '+(i+1)+'" src="'+media(p)+'">',!i)).join('')+'</div>':'')+'</div>'+
 '<div class="copy">'+head(tag,name)+(id==='film'?'<div class="choices">'+btn('kitano')+btn('rohmer')+btn('posters','Les affiches')+'</div>':id==='manga'?'<div class="choices mangaJump">'+btn('ost','Écouter les OST')+'</div>':'')+paras.map(p=>'<p>'+p+'</p>').join('')+items.map(([t,p])=>'<details><summary>'+t+'</summary><p>'+p+'</p></details>').join('')+
 (id==='life'?'<div class="choices">'+ext('https://www.youtube.com/watch?v=INa-oOAexno','Mama et Jan')+ext('https://www.youtube.com/channel/UCLXDNUOO3EQ80VmD9nQBHPg','Fouloscopie')+'</div>':'')+'</div></div>'+links(rel)
 function show(i){$('#photo').src=media(photos[i]);$('#photo').alt=$('figcaption').textContent=cap(i);$('#photo').classList.toggle('fit',['manga','books','sportsPhotos'].includes(id)||photos[i]===120);$$('.filmstrip button').forEach((b,j)=>{b.classList.toggle('active',j===i);b.setAttribute('aria-pressed',j===i)})}
 show(0);$$('.filmstrip button').forEach((el,i)=>el.onclick=()=>show(i))
}
const channels=[['Mire','Le petit bruit du tube qui s’allume, les couleurs de la mire… Je peux presque sentir la poussière chaude sur la télé.',82],['Skate','Ma cassette de skate. Les roues sur le béton, l’objectif au ras du sol, les copains qui crient hors champ. Même quand je connais la vidéo par cœur, j’attends la réception.',46,'gpRgct4lTJk'],['Junior','B-Boy Junior, des années de battles réunies par Red Bull BC One. Je revenais sur ses appuis pour comprendre comment il faisait.',"break.webp",'YALxzU9aE7Q'],['Mama','Mama retrouve Jan van Hooff. Une des images qui m’ont le plus bouleversé dans mon parcours de lecteur de Frans de Waal.',3,'INa-oOAexno'],['La chambre','Une télé dans la chambre, une chambre dans la télé. Un clin d’œil aux mises en abyme de Marc-Antoine Mathieu.','chambre.png']]
let station=0,depth=0
function tv(){
 let [t,desc,img,code]=channels[station]
 page.innerHTML='<div class="cols"><div class="crt"><div class="screen" id="screen"></div></div><div class="copy">'+head('Canal '+pad(station+1),t)+'<p>'+desc+'</p><div class="choices">'+channels.map(([t],i)=>pick('ch',i,t,i===station)).join('')+'</div><div class="choices">'+(code?ext('https://www.youtube.com/watch?v='+code,'Voir sur YouTube'):station===4?'<button class="action" data-act="deep">Entrer dans l’écran</button><button data-act="reset">Reculer</button>':'')+'</div></div></div>'+links(['skate','manga','life','books'])
 let local=document.createElement('label')
 local.className='add';local.innerHTML='Lire ma vidéo sur la télé<input type="file" accept="video/*">'
 $('.crt').append(local)
 local.querySelector('input').onchange=e=>{let file=e.target.files[0];if(!file)return
 audio.pause();let v=document.createElement('video');v.controls=true;v.playsInline=true;v.src=URL.createObjectURL(file)
 $('#screen').replaceChildren(v);v.play().catch(()=>{$('#screen').innerHTML='<span class="osd">Format vidéo non pris en charge</span>'})}
 let inner='<img src="'+media(img)+'" class="'+(station===0?'mire':'')+'" alt="'+t+'">'
 if(station===4){$('#screen').classList.add('recursive');inner+='<div class="screen">'+inner+'<div class="screen">'+inner+'</div></div>'}
 $('#screen').innerHTML=inner+'<span class="osd">CH '+pad(station+1)+(station===4?' · '+pad(depth):'')+'</span>'
}
let model=0
function garage(){
 page.innerHTML='<div class="cols"><div class="garage"><canvas width="960" height="700" tabindex="0" aria-label="Miniature 3D. Faire pivoter par glissement ou avec les touches gauche et droite."></canvas><span class="meta">Fais tourner la miniature</span></div><div class="copy">'+head('Initial D',model?'La 86 de Takumi':'La Subaru de Bunta')+'<p>'+(model?'Une petite Toyota AE86 blanche et noire. À force de regarder Takumi Fujiwara prendre les virages, j’ai fini par reconnaître sa silhouette de loin.':'Une Impreza WRX STi bleue, les jantes dorées. C’est la voiture de Bunta Fujiwara qui m’a le plus marqué dans Initial D.')+'</p><p>Sur le tapis de ma chambre, les Hot Wheels faisaient le reste. Honda Civic, Mitsubishi Lancer Evo, Mazda RX-5 et RX-7.</p><div class="choices">'+pick('car',0,'Impreza',!model)+pick('car',1,'AE86',!!model)+'</div></div></div>'+links(['games','manga','sports'])
 showroom($('canvas'),model)
}
let current='room'
function openPage(){
 let id=location.hash.slice(1)||'room';if(!Object.hasOwn(labels,id)&&id!=='index')id='room';if(current==='ost'&&id!=='ost')ostPlayer.pause();changeRoomSound(current,id);current=id
 if(id==='room'){panel.close();page.innerHTML='';sync();if(typeof signal==='function')signal();return}
 panel.classList.toggle('cinematic',id==='cinema'||id==='years')
 if(Object.hasOwn(collection,id))collection[id]()
 else if(id==='sports')locker()
 else if(id==='years'||id==='cinema')frame(id)
 else if(id==='index')page.innerHTML=head('Chambre 96','Les objets')+'<div class="directory">'+directory.map(([k,d,img])=>btn(k,'<img alt="" src="'+media(img)+'"><span>'+labels[k]+'<small>'+d+'</small></span>')).join('')+'</div>'
 else if(id==='tv')tv();else if(id==='garage')garage();else if(id==='sound')studio();else article(id)
 if(!panel.open)panel.showModal()
 panel.scrollTop=0;$('.cross').focus({preventScroll:true})
}
function go(id){if(id===current)return;location.hash=id==='room'?'':id}
window.addEventListener('hashchange',openPage)
panel.addEventListener('cancel',e=>{e.preventDefault();go('room')})
panel.addEventListener('click',e=>{if(e.target===panel)go('room')})
let pile=0,side=0,vinyl=false,opened=false,loop=true,pos=songAt(54),chosen=pos
const shelfOrder=[0,1,8,10,2,3,9,4,5,6,7]
let tapes=shelves.map(s=>tracks.map((t,i)=>t[3]===s[0]?i:-1).filter(i=>i>=0))
let discTracks=tracks.flatMap((t,i)=>t[3]==='Vinyle'?[i]:[]),err=''
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
function trackUrl(id){return typeof id==='number'?'media/t'+id+'.mp3':id}
function play(i=pos){
 if(i===null||i===undefined){if(current!=='sound'){chosen=pos;play(pos);return}err='Ajoute ce morceau depuis ton appareil.';sync();return}
 pos=i;chosen=i;err='';let src=trackUrl(tracks[pos][0]);if(audio.getAttribute('src')!==src)audio.src=src
 audio.loop=loop;audio.play().catch(e=>{if(e.name!=='AbortError'){err='Lecture impossible. Essaie un autre fichier.';sync()}});sync()
}
function toggle(){if(current==="room"){roomPaused=!audio.paused;unlock.hidden=true}if(!audio.paused)audio.pause();else play(chosen)}
function move(step){
 if(current==='room'){roomPaused=false;loop=false;unlock.hidden=true}
 let list=vinyl&&discTracks.length?discTracks:shelfOrder.flatMap(i=>tapes[i]).filter(Number.isInteger),idx=list.indexOf(chosen??pos)
 let next=list[(idx+step+list.length)%list.length];let shelf=tapes.findIndex(l=>l.includes(next))
 if(!vinyl&&shelf>=0){pile=shelf;side=tapes[pile].indexOf(next)%2}
 opened=false;play(next);if(current==='sound')studio()
}
function sync(){
 let t=tracks[chosen??pos];$('#track').textContent=t[1];$('#artist').textContent=t[2]
 $$('.play').forEach(el=>{el.innerHTML=icon(audio.paused?'play':'pause');el.setAttribute('aria-label',audio.paused?'Lecture':'Pause')})
 document.body.classList.toggle('playing',!audio.paused)
 if(current!=='sound')return
 let status=$('.deviceStatus')
 if(!status)return
 status.innerHTML=err?esc(err):chosen!==null?esc(t[1])+'<small>'+esc(t[2])+'</small>':esc(missing())+'<small>Emplacement libre · ajouter un fichier audio</small>'
 $$('.library button').forEach(b=>b.classList.toggle('active',chosen===Number(b.dataset.num)))
 tick()
}
function tick(){if(!$('#seek'))return;let d=audio.duration||0;$('#seek').value=d?audio.currentTime/d*100:0;$('#elapsed').textContent=time(audio.currentTime||0)}
audio.volume=.56;audio.onplay=audio.onpause=sync;audio.ontimeupdate=tick;audio.onended=()=>{if(current==='room'||current==='sound')move(1);else sync()}
function missing(){if(vinyl)return 'Nujabes';if(pile===1)return side?'Petit frère':'Demain, c’est loin';return shelves[pile][1]}
function selectTape(index){
 audio.pause();audio.removeAttribute('src');audio.load();err='';pile=index;side=0;opened=true;chosen=tapes[pile][0]??null;loop=index===0;studio()
}
function studio(){
 let [era,title,author,desc,cover]=shelves[pile]
 const reel='<div class="reels"><i></i><i></i></div>'
 const art=tracks[chosen]?.[0],jacket=typeof art==='number'&&![8,9].includes(art)?'t'+art+'.jpg':cover
 const face=(b)=>'<div class="face '+(b?'b':'')+'"><div class="jacket"><img src="'+media(jacket)+'" alt=""><span>'+(b?'B':'A')+' · '+(pile===1?(b?'Petit frère':'Demain, c’est loin'):title)+'</span></div>'+reel+'</div>'
 const list=vinyl?(discTracks.length?discTracks:tracks.map((_,i)=>i)):tapes[pile]
 const dt=vinyl?'<div class="record"><div class="disc"><img alt="" src="'+media(typeof art==='number'?'t'+art+'.jpg':31)+'"></div><div class="arm"></div></div>':'<div class="deck '+(opened?'opened ':'')+(opened&&side?'flipped':'')+'"><div class="cassette">'+face(false)+face(true)+'</div><button class="lid" data-act="lid" aria-label="Ouvrir le Walkman"><b>WALKMAN</b>'+reel+'<small>STEREO · '+(side?'B':'A')+' / 96</small></button></div>'
 const songs=list.filter(Number.isInteger).map(i=>pick('song',i,'<span>'+esc(tracks[i][1])+'</span><small>'+esc(tracks[i][2])+'</small>',i===chosen)).join('')
 page.innerHTML='<div class="cols"><div class="device"><div class="choices">'+pick('mode',0,'Walkman',!vinyl)+pick('mode',1,'Platine',vinyl)+'</div><div class="workbench">'+dt+'</div>'+
 (vinyl?'':'<div class="deckTools"><button data-act="lid">'+(opened?'Insérer la cassette':'Ouvrir')+'</button><button data-act="flip">Retourner · face '+(side?'A':'B')+'</button></div>')+
 '<div class="deviceStatus" aria-live="polite"></div><div class="transport"><button aria-label="Précédent" data-act="prev">'+icon('prev')+'</button><button data-act="play" class="play"></button><button aria-label="Suivant" data-act="next">'+icon('next')+'</button><input id="seek" title="Position" aria-label="Position de lecture" type="range" min="0" max="100" step=".1"><small id="elapsed"></small><button aria-label="En boucle" aria-pressed="'+loop+'" data-act="loop" class="'+(loop?'active':'')+'">'+icon('loop')+'</button></div></div>'+
 '<div class="copy">'+head(vinyl?'33 tours':era,vinyl?'Nujabes':title)+'<div class="picklist">'+(pile===9&&!vinyl?btn('stup','Le Crou · Ardisson'):btn('missing','Titres à ajouter'))+'</div>'+
 (vinyl?'':'<div class="choices">'+shelves.map((s,i)=>i).sort((a,b)=>(shelfOrder.indexOf(a))-(shelfOrder.indexOf(b))).map(i=>pick('shelf',i,shelves[i][0],i===pile)).join('')+'</div>')+
 '<p class="note">'+(vinyl?'Quand la cassette s’arrête, je passe à Nujabes. Feather, Luv(sic), Reflection Eternal. Trois disques pour faire durer la nuit.':desc)+'</p>'+
 '<div class="library">'+songs+'</div><label class="add">'+(vinyl?'Charger un disque':pile===1?'Charger la face '+(side?'B':'A'):'Ajouter un morceau')+' depuis cet appareil<input type="file" id="import" accept="audio/*"></label><p class="meta">Les ajouts restent dans cet onglet jusqu’à sa fermeture.</p></div></div>'+links(['missing','skate','film'])
 $('#seek').oninput=e=>{if(audio.duration)audio.currentTime=e.target.value*audio.duration/100}
 $('#import').onchange=e=>{let file=e.target.files[0];if(!file)return
 let idx=tracks.push([URL.createObjectURL(file),file.name.replace(/\.[^.]+$/,''),vinyl?'Vinyle':author,era])-1
 if(vinyl)discTracks.push(idx);else if(pile===1)tapes[pile][side]=idx;else tapes[pile].push(idx)
 opened=false;play(idx);studio()}
 sync()
}
document.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b)return
 if(b.dataset.go){
 if(current==='room'&&b.dataset.go!=='room')audio.pause()
 if(b.classList.contains('pin')&&!reduced){$('#world').style.transformOrigin=b.style.getPropertyValue('--x')+'% '+b.style.getPropertyValue('--y')+'%';$('#world').animate([{transform:'scale(1)'},{transform:'scale(1.19)',filter:'blur(3px)'},{transform:'scale(1)'}],{duration:850,easing:'ease-out'});soundFX('swish')}
 clickNoise();go(b.dataset.go);return}
 let a=b.dataset.act,n=Number(b.dataset.num)
 if(a==='close')go('room')
 if(a==='full'){try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}catch{}}
 if(a==='hide'){let on=room.classList.toggle('hiddenPins');b.setAttribute('aria-label',b.title=on?'Afficher les repères':'Masquer les repères');b.classList.toggle('active',on)}
 if(a==='play'){if(current==='sound'&&opened&&chosen!==null){opened=false;$('.deck')?.classList.remove('opened','flipped');let lid=$('.deckTools button');if(lid)lid.textContent='Ouvrir'}toggle()}
 if(a==='next'||a==='prev')move(a==='next'?1:-1)
 if(a==='car'){model=n;garage()}
 if(a==='ch'){clickNoise();station=n;depth=0;tv();rewind()}
 if(a==='deep'||a==='reset'){
 depth=a==='reset'?0:depth+1;let scr=$('#screen')
 let next=()=>{if(current==='tv'&&station===4)tv()};if(matchMedia('(prefers-reduced-motion: reduce)').matches){next();return}
 scr.parentNode.style.overflow='hidden';scr.animate([{transform:'scale(1)'},{transform:'scale(5.6)',opacity:.15}],{duration:480,easing:'ease-in',direction:a==='reset'?'reverse':'normal'}).onfinish=next
 }
 if(a==='mode'&&vinyl!==!!n){clickNoise(true);vinyl=!!n;loop=false;audio.pause();audio.removeAttribute('src');audio.load();err='';chosen=vinyl?discTracks[0]??null:tapes[pile][side]??(pile===1?null:tapes[pile][0])??null;opened=false;studio()}
 if(a==='lid'){clickNoise(true);if(!opened)audio.pause();opened=!opened;$('.deck').classList.toggle('opened',opened);$('.deck').classList.toggle('flipped',opened&&!!side);$('.deckTools button').textContent=opened?'Insérer la cassette':'Ouvrir'}
 if(a==='shelf'){clickNoise(true);selectTape(n)}
 if(a==='song'){opened=false;if(!vinyl)side=Math.max(0,tapes[pile].indexOf(n))%2;play(n);studio()}
 if(a==='loop'){loop=!loop;audio.loop=loop;b.classList.toggle('active',loop);b.setAttribute('aria-pressed',loop)}
 if(a==='flip'){
 clickNoise(true);audio.pause();audio.removeAttribute('src');audio.load();err='';opened=true;side=1-side;let t=tapes[pile];chosen=t[side]??(pile===1?null:t[0])??null
 let art=tracks[chosen]?.[0];$('.jacket img').forEach(img=>img.src=media(typeof art==='number'&&![8,9].includes(art)?'t'+art+'.jpg':shelves[pile][4]));$('.deck').classList.add('opened');$('.deck').classList.toggle('flipped',!!side);$('.deckTools button').textContent='Insérer la cassette';b.textContent='Retourner · face '+(side?'A':'B')
 if(pile===1)$('.add').firstChild.textContent='Charger la face '+(side?'B':'A')+' depuis cet appareil';sync()
 }
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.open&&room.classList.contains('hiddenPins'))$('[data-act="hide"]').click()})
if(!document.fullscreenEnabled)$('[data-act=full]').style.display='none'
sync()

const unlock=$('#unlock')
let roomPaused=false,roomTrack=location.hash&&location.hash!=='#room'?{pos,pile,side,vinyl,loop,at:0,src:trackUrl(54)}:null
function startRoom(){
 if(roomPaused)return
 unlock.hidden=true
 audio.play().catch(e=>{if(e.name!=='AbortError'&&current==='room'&&!roomPaused)unlock.hidden=false})
}
unlock.onclick=()=>{roomPaused=false;startRoom()}
audio.addEventListener('play',()=>{unlock.hidden=true})
function changeRoomSound(from,to){
 if(from==='room'&&to!=='room'){
  roomTrack={pos,pile,side,vinyl,loop,at:audio.currentTime,src:audio.getAttribute('src')}
  unlock.hidden=true
 }
 if(to!=='room'){audio.pause();if(to==='stup'||to==='years')loop=false;return}
 if(roomTrack){
  audio.pause()
  ;({pos,pile,side,vinyl,loop}=roomTrack)
  chosen=pos;opened=false;err=''
  if(audio.getAttribute('src')!==roomTrack.src)audio.src=roomTrack.src
  if(Math.abs(audio.currentTime-roomTrack.at)>.01)audio.currentTime=roomTrack.at
  roomTrack=null
 }
 audio.loop=loop;startRoom()
}
