const collection={legacy:()=>hawks(false),gen:()=>hawks(true),rings:trophies,light:lumieres,kitano:()=>auteur(true),rohmer:()=>auteur(false),posters:posterWall,ost:animeAudio,missing:wantlist}
Object.assign(labels,{legacy:'Legion of Boom',gen:'Seattle · New Gen',rings:'Les bagues',kitano:'Takeshi Kitano',rohmer:'Éric Rohmer',posters:'Le mur du cinéma',missing:'Titres à ajouter'})
const ref=n=>'ref'+n+'.'+([3,38,41,42,43,45].includes(n)?'webp':[14,15,27,30].includes(n)?'avif':[35,39].includes(n)?'png':'jpg')
const photo=(src,alt,cl='')=>'<img class="'+cl+'" src="'+media(src)+'" alt="'+esc(alt)+'" draggable="false">'
const pickrow=(act,items,sel)=>'<div class="choices">'+items.map((s,i)=>pick(act,i,s,i===sel)).join('')+'</div>'
const yt=(id,name,cl='')=>'<a class="clip '+cl+'" href="https://www.youtube.com/watch?v='+id+'" target="_blank" rel="noopener noreferrer">'+icon('play')+name+'</a>'
const kamLink=()=>yt('Tgw0YWfTE2Y','<span>Bam Bam Kam!</span>','bam')
document.addEventListener('click',e=>{if(e.target.closest('a.clip')){audio.pause();ostPlayer.pause();soundFX('swish')}})
const posters=[
 [ref(49),'Aftersun','Charlotte Wells','hi8',1.7,12,6.5,17,-6],
 [104,'KIKUJIRO','Takeshi Kitano','kitano',9.4,10.5,7.6,15.2,3],
 [93,'CONTE D’ÉTÉ','Éric Rohmer','rohmer',18.4,11.3,6.8,16.3,-4],
 [ref(55),'La Couleur de la grenade','Sergueï Paradjanov','film',25.8,12.4,5.2,14.1,4],
 [ref(57),'Entre deux rives','Kim Ki-duk','cinema',25.7,27.7,4.9,13.1,-3],
 [ref(48),'Bloody Sunday','Paul Greengrass','film',.35,31,5.1,13.2,3],
 [ref(51),'Irish Travellers','Documentaire','film',57.8,24,4.4,11.6,5],
 [ref(53),'The King of Staten Island','Judd Apatow','film',52,23,4.5,12,-4]]
function posterPrint(p,i){
 let [src,t,who]=p
 return photo(src,t)+(i===1||i===2?'<strong>'+t+'<small>'+who+'</small></strong>':'')
}
let posterIndex=0
function mountCollection(){
 directory.push(['light','Mes Turrell Cases',ref(42)],['kitano','Entre deux silences',104],['posters','Les affiches de ma chambre',ref(49)],['legacy','Chancellor & Sherman',ref(6)],['gen','L’ère Mike Macdonald',64],['rings','Trois titres','rings.png'],['sportsPhotos','Jaylen Brown','ref27.avif'],['ost','Musique des anime','t2.jpg'],['missing','Ma liste de MP3',37])
 entries.film[5]=['kitano','rohmer','posters','cinema','books']
 const wall=document.createElement('div');wall.className='wall'
 wall.innerHTML=posters.map((p,i)=>'<button data-print="'+i+'" class="poster p'+i+'" aria-label="Affiche · '+p[1]+'" style="left:'+p[4]+'%;top:'+p[5]+'%;width:'+p[6]+'%;height:'+p[7]+'%;--tilt:'+p[8]+'deg">'+posterPrint(p,i)+'</button>').join('')
 $('#world').append(wall)
}
function posterWall(){
 let p=posters[posterIndex]
 page.innerHTML='<div class="cols posters"><div class="bigPrint p'+posterIndex+'">'+posterPrint(p,posterIndex)+'</div><div class="copy">'+head(p[2],p[1])+'<p>Sur mon mur, le film continue bien après le générique.</p><div class="choices">'+btn(p[3],p[3]==='cinema'?'Le regard de Kim Ki-duk':labels[p[3]])+'</div><div class="printGrid">'+posters.map((v,i)=>pick('affiche',i,photo(v[0],v[1]),i===posterIndex)).join('')+'</div></div></div>'+links(['kitano','rohmer','film'])
}
const oldGuard=[
 [ref(6),'Kam Chancellor','31','Kam et Sherman, voilà pourquoi j’ai continué à regarder la NFL. Dès que je voyais le 31 remonter vers la ligne, je me redressais dans mon fauteuil. Il y avait cette seconde où je savais que ça allait faire très, très mal.'],
 [ref(23),'Richard Sherman','25','La main de Sherman qui dévie la passe destinée à Crabtree, Malcolm Smith qui la récupère… Seattle part au Super Bowl. Et quelques instants plus tard, Erin Andrews lui tend le micro. Je pourrais encore te refaire l’interview.'],
 [ref(11),'Bam Bam Kam','31','C’est l’instant juste avant le contact que j’aime revoir. Je rembobine, je cherche le n° 31 du regard et je regarde comment il a lu le jeu.'],
 ['player31.jpg','La Legion of Boom','2011–2017','Earl Thomas III, Kam Chancellor, Richard Sherman, Byron Maxwell. D’habitude, on attend de récupérer le ballon. Avec eux, j’avais presque envie de laisser l’adversaire le garder.']]
const newGuard=[
 [ref(17),'La relève','2024–2026','Kenneth Walker III arrive en 2022. Devon Witherspoon et Jaxon Smith-Njigba suivent en 2023. En 2024, Mike Macdonald prend la tête de l’équipe. Avec Byron Murphy II, puis Nick Emmanwori, je retrouve le plaisir de regarder Seattle défendre.'],
 ['player5.jpg','Jaxon Smith-Njigba','11','JSN ! Le genre de joueur qui me fait revenir au début de l’action. La deuxième fois, j’oublie le ballon et je regarde uniquement sa course.'],
 [ref(15),'Kenneth Walker III','9','Un premier appui, un changement de direction et le passage que je croyais fermé s’ouvre. Et au bout, le Super Bowl LX et le trophée de MVP.'],
 ['player1.jpg','Devon Witherspoon','21','Spoon. Je reconnais ce plaisir que j’avais avec Kam et Sherman. Dès que le ballon quitte la main du quarterback, je cherche le 21 dans le cadre.'],
 ['player16.png','Nick Emmanwori','3','La relève, c’est aussi lui. De quoi me donner envie de revoir chaque action depuis le point de vue de la défense.'],
 [64,'The Dark Side','DEF','Devon Witherspoon qui surgit sur le côté, Nick Emmanwori qui change de rôle en pleine action, Byron Murphy II qui pousse au centre. Si tu veux comprendre pourquoi j’aime cette équipe, oublie le ballon et suis un seul de ces trois-là.']]
oldGuard.push(['player13.jpg','Kam & Sherm','31 / 25','Deux maillots que je garderais côte à côte. Si j’ai continué à suivre la NFL, c’est grâce à eux.'])
newGuard.push([65,'JSN','11','Sur la deuxième lecture, mes yeux suivent sa course dès le départ.'],['player27.jpg','Emmanwori','3','La défense de Seattle, vue depuis le bord du terrain.'])
oldGuard.push(['player2.png','Richard Sherman','25','Le 25 face à Brady. Trois mots et une photo que je n’ai jamais oubliée.'])
let oldPic=0,newPic=0
function lockerExtras(i){
 let box=$('.locker .copy'),el=document.createElement('div');el.className='extras'
 el.innerHTML=i===-1?btn('legacy','Chancellor & Sherman')+btn('gen','New Gen'):i===0?kamLink()+btn('legacy','Les images de 2011 à 2017'):i===1?btn('legacy','Richard Sherman · photos')+yt('7PH35C7Fhq0','Après la victoire')+yt('QdD5PlDAT6A','U Mad Bro ?'):i<5?btn('gen','Nouvelle génération · Photos'):btn('sportsPhotos','Album de Jaylen Brown')
 el.innerHTML+=btn('rings','Les bagues')
 box.querySelector('.paperNote').after(el)
}
function hawks(modern){
 let pics=modern?newGuard:oldGuard,idx=modern?newPic:oldPic,[src,name,no,words]=pics[idx]
 page.innerHTML='<div class="eraNav">'+btn('legacy','2011–2017')+btn('gen','New Gen')+btn('rings','Les bagues')+btn('sports','Vestiaire')+'</div><div class="cols hawks"><div class="spread"><div class="actionShot">'+photo(src,name)+'<b>'+no+'</b></div><div class="filmstrip">'+pics.map((v,i)=>pick('hawk',i,photo(v[0],v[1]),i===idx)).join('')+'</div></div><div class="copy">'+head(modern?'Seattle · New Gen':'Seattle · 2011–2017',name)+'<p>'+words+'</p>'+
 (modern?'<div class="scoreline"><strong>17,2</strong><span>points encaissés par match<br>Meilleure défense NFL sur ce critère · saison régulière 2025</span></div>':no==='25'?'<div class="extras">'+yt('7PH35C7Fhq0','Au micro d’Erin Andrews')+yt('QdD5PlDAT6A','Sherman raconte « U Mad Bro ? »')+'</div>':kamLink()+'<div class="extras">'+pick('hawk',1,'Sherman · U Mad Bro ?')+'</div>')+
 (!modern?'<small class="meta">Les extraits s’ouvrent sur YouTube.</small>':'')+'</div></div>'+links(modern?['rings','legacy','sports']:['gen','rings','sports'])
 $('.eraNav button:nth-child('+(modern?2:1)+')').classList.add('active')
}
const wins=[
 ['Seattle','Super Bowl XLVIII · 2014','43 – 8','Seattle / Denver','Mon premier titre avec Seattle. La Legion of Boom face à Peyton Manning, et cette sensation que le match pouvait basculer sur chaque ballon touché par la défense.','legacy'],
 ['Boston','Finales NBA · 2024','4 – 1','Boston / Dallas','La dix-huitième bannière de Boston. Celle-là, je la regarde en pensant à Jaylen Brown. Le gamin en qui je croyais quand IT est parti est devenu MVP des Finales.','sportsPhotos'],
 ['Seattle','Super Bowl LX · 2026','29 – 13','Seattle / New England','Douze ans après le premier titre, cette défense me fait toujours autant vibrer. Et cette fois, c’est Kenneth Walker III qui repart avec le trophée de MVP.','gen']]
let win=2
function trophies(){
 let [club,event,score,duel,copy,where]=wins[win]
 page.innerHTML='<div class="vitrine"><div class="ringBox">'+photo('rings.png','Trois bagues de champion')+wins.map((w,i)=>pick('ring',i,w[1].split(' · ')[1],i===win)).join('')+'</div><div class="ringCaption"><div>'+head(event,club)+'<p>'+copy+'</p></div><div><strong>'+score+'</strong><p>'+duel+'</p></div></div></div>'+links([where,'sports','years'])
}

const lights=[35,34,32,33,36,37,38,39,40,41,42,43,44,45,46]
const stops=['Skyspace Lech · Oberlech, Autriche','As Seen Below · ARoS, Aarhus, Danemark','Meeting · MoMA PS1, New York','C.A.V.U. · MASS MoCA, Massachusetts','The Way of Color · Crystal Bridges, Arkansas','Green Mountain Falls Skyspace · Colorado','Light of the Presence · Aspen, Colorado','Three Gems · de Young, San Francisco','Stone Sky · Napa Valley, Californie','Akhob · Las Vegas, Nevada']
let visits=[],extraStops=[],lightIndex=0,localNote=''
try{let data=JSON.parse(localStorage.getItem('turrell96')||'{}');visits=data.visits||[];extraStops=data.extraStops||[]}catch{}
function saveTour(){
 try{localStorage.setItem('turrell96',JSON.stringify({visits,extraStops}))}
 catch{localNote='Mémoire limitée à cet onglet.'}
}
function tour(){
 const names=stops.concat(extraStops)
 $('#tour').innerHTML='<h3>Turrell Cases · '+visits.length+' / '+names.length+'</h3><div class="tourGrid">'+names.map((s,i)=>'<label><input type="checkbox" data-stop="'+i+'" '+(visits.includes(s)?'checked':'')+'>'+esc(s)+'</label>').join('')+'</div><small class="meta">'+localNote+'</small>'
}
function lumieres(){
 page.innerHTML='<div class="sky"><div class="cols"><div>'+head('Europe → États-Unis','James Turrell')+'<p>Mon rêve, c’est de traverser l’Europe puis les États-Unis pour visiter une à une les salles où Turrell a exposé. Je me demande combien de temps je resterais dans la première.</p><p>Ce qui me fascine, c’est le moment où je ne sais plus si je regarde un mur éclairé ou une ouverture sur le ciel. Je voudrais voir mes yeux s’habituer à la couleur. Puis sortir et regarder la rue.</p></div><div class="lightbox"><button data-act="glow" aria-label="Lumière suivante"></button><div class="choices">'+pick('glow',-1,'←')+'<span class="meta" id="lightCount"></span>'+pick('glow',1,'→')+'</div></div></div><div id="tour"></div><form id="newStop"><input maxlength="90" required placeholder="Œuvre, salle ou ville" aria-label="Nouvelle étape"><button>+ Ajouter une étape</button></form><p class="meta">Premières étapes à cocher après la visite. Certaines œuvres sont privées ou temporaires. '+ext('https://www.jamesturrell.com/skyspaces/integrated','Atlas de Turrell')+'</p></div>'+links(['rohmer','kitano','hi8'])
 glow(0);tour()
 $('#tour').onchange=e=>{
  const s=stops.concat(extraStops)[+e.target.dataset.stop]
  visits=e.target.checked?[...visits,s]:visits.filter(v=>v!==s)
  saveTour();tour();$('#tour [data-stop="'+e.target.dataset.stop+'"]').focus({preventScroll:true})
 }
 $('#newStop').onsubmit=e=>{e.preventDefault();let input=$('#newStop input'),s=input.value.trim();if(s&&!stops.concat(extraStops).includes(s)){extraStops.push(s);saveTour();tour()}input.value=''}
}
function glow(step){
 lightIndex=(lightIndex+step+lights.length)%lights.length
 let n=lights[lightIndex]
 $('.lightbox>button').innerHTML=photo(n===40?120:ref(n),'Lumière · James Turrell')
 $('.sky').style.setProperty('--glow',['#ae26f2','#40fc78','#ff68c1','#43c2ff','#ff7654'][lightIndex%5])
 $('#lightCount').textContent=pad(lightIndex+1)+' / '+lights.length
}
const kFilms=[
 ['Sonatine','1993',106,'Des yakuzas attendent sur une plage d’Okinawa. Ils inventent des jeux, creusent des trous dans le sable. On finirait presque par oublier pourquoi ils se cachent. C’est le film que je montrerais en premier pour expliquer mon amour de Kitano.','À quel moment un jeu devient-il une menace ?'],
 ['Hana-bi','1997',ref(72),'Je pense aux peintures de Horibe. Un tournesol à la place de la tête d’un animal. Au milieu de cette histoire de dette, de maladie et de violence, Kitano laisse le temps de regarder des fleurs.','Qu’est-ce qu’on peut encore offrir quand on n’a plus les mots ?'],
 ['L’Été de Kikujiro','1999',ref(59),'Un gamin cherche sa mère et on lui colle un adulte encore plus sale gosse que lui. Ce que je garde du voyage, ce sont tous les détours que fait Kikujiro pour redonner le sourire à Masao.','Lequel des deux accompagne l’autre ?']]
const rNotes=[
 'Je repense à Ma nuit chez Maud. Il y a ce qu’on dit de ses convictions bien au chaud dans un appartement, et puis ce qu’on en fait quand il neige et qu’il faut décider de rester ou de partir.',
 'Dans Le Rayon vert, tout le monde a une idée de ce que Delphine devrait faire de ses vacances. À force de l’entendre se justifier, j’ai envie de m’asseoir à côté d’elle et de la laisser tranquille.',
 entries.rohmer[3][0]+' Gaspard promet la même escapade à plusieurs filles. Moi, j’attends surtout qu’il retrouve Margot pour lui raconter comment il s’est encore mis dans le pétrin.']
let kIndex=0,rIndex=2,rFrame=0
function auteur(k){
 const films=k?kFilms:entries.rohmer[4],i=k?kIndex:rIndex,f=films[i],stills=entries.rohmer[2]
 const pictures=k?kFilms.map(v=>v[2]):stills,sel=k?i:rFrame
 page.innerHTML='<div class="director '+(k?'blue':'summer')+'">'+head(k?'北野 武  /  Japon':'En vacances  /  France',k?'Takeshi Kitano':'Éric Rohmer')+'<div class="cols"><div class="spread">'+photo(pictures[sel],k?'Carnet Kitano · '+f[0]:'Conte d’été','wideStill')+'<div class="filmstrip">'+pictures.map((src,j)=>pick(k?'kfilm':'rpic',j,photo(src,k?kFilms[j][0]:'Conte d’été · '+(j+1)),j===sel)).join('')+'</div><small class="meta">'+(k?'Mon carnet de cinéma · '+f[1]:'Pellicule · Conte d’été, 1996 · '+pad(sel+1)+' / 05')+'</small></div><div class="copy">'+pickrow(k?'kfilm':'rcycle',films.map(v=>v[0]),i)+'<h3>'+f[0]+'</h3><p>'+(k?f[3]:rNotes[i])+'</p>'+(k?'<blockquote>'+f[4]+'</blockquote>':'<p class="cycle">'+f[1]+'</p>')+'</div></div></div>'+links([k?'rohmer':'kitano','posters','cinema','light'])
}
const ostPlayer=new Audio()
let ostIndex=0
ostPlayer.controls=true;ostPlayer.volume=.56;ostPlayer.preload='metadata'
ostPlayer.onplay=()=>audio.pause()
audio.addEventListener('play',()=>ostPlayer.pause())
function animeAudio(){
 let [id,title,anime]=ostTracks[ostIndex]
 page.innerHTML='<div class="cols ost">'+photo('t'+id+'.jpg',anime,'ostArt')+'<div class="copy">'+head('OST · '+anime,title)+'<div id="ostDeck"></div><div class="ostList">'+ostTracks.map((v,i)=>pick('anime',i,icon('play')+v[2]+' · '+v[1],ostIndex===i)).join('')+'</div></div></div>'+links(['manga','tv','sound'])
 $('#ostDeck').append(ostPlayer)
 if(ostPlayer.getAttribute('src')!==trackUrl(id))ostPlayer.src=trackUrl(id)
}
const needed=[
 ['Stupeflip · 2012–2016','Stupeflip vite !!!','Petite curiosité'],
 ['Rap & dancehall','Disiz — Pacifique, sauf Compliqué','Young Thug, Akon et 50 Cent — au choix','Osirus Jack, Freeze Corleone et Django — au choix','Skepta & Fred again.. — rooftop de Londres si différent de Victory Lap à New York'],
 ['Au calme','Zbigniew Preisner — To Know'],
 ['OST · suggestions','One Piece, Fullmetal Alchemist, Dragon Ball Z, Initial D et Dorohedoro — thèmes au choix']]
function wantlist(){
 page.innerHTML=head('Carnet du Walkman','MP3 à ajouter')+'<div class="wishlist">'+needed.map(([title,...songs])=>'<section><h3>'+title+'</h3>'+songs.map(s=>'<p>'+s+'</p>').join('')+'</section>').join('')+'</div><details><summary>Déjà dans la chambre · 46 titres sur cassette, 3 vinyles et 5 OST</summary>'+[tracks.slice(0,builtIn),ostTracks].map(group=>'<p>'+group.map(t=>t[2]+' — '+t[1]).join(' · ')+'</p>').join('')+'</details>'+links(['sound','ost','manga'])
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 const {act,num,go:target,print:idx}=b.dataset,n=+num
 if(idx!==undefined){posterIndex=+idx;clickNoise();go('posters')}
 if(target==='cinema'&&current==='kitano')scene=0
 if(target==='cinema'&&current==='rohmer')scene=1
 if(current==='posters'&&target==='cinema'&&posterIndex===4)scene=4
 if(current==='sports'&&target==='legacy')oldPic=kit===1?1:0
 if(current==='sports'&&target==='gen')newPic=({2:2,3:3,4:1})[kit]??0
 if(target==='rings')win=current==='legacy'?0:current==='sportsPhotos'?1:current==='sports'&&kit>=5?1:current==='sports'&&kit>=0&&kit<2?0:2
 switch(act){
 case 'affiche':posterIndex=n;posterWall();break
 case 'hawk':if(current==='gen')newPic=n;else oldPic=n;hawks(current==='gen');break
 case 'ring':win=n;trophies();break
 case 'glow':glow(num===undefined?1:n);return
 case 'rpic':rFrame=n;auteur(false);break
 case 'rcycle':rIndex=n;auteur(false);break
 case 'kfilm':kIndex=n;auteur(true);break
 case 'anime':ostIndex=n;animeAudio();ostPlayer.play().catch(()=>{});break
 default:return
 }
 clickNoise();$('[data-act="'+act+'"][data-num="'+n+'"]')?.focus({preventScroll:true})
})
collection.stup=()=>{
 page.innerHTML='<div class="cols crou"><div class="sticker">'+photo('t53.jpg','4 My Stup')+'<strong>LE CROU</strong></div><div class="copy">'+head('2012 — 2016','Stupeflip')+'<p>Je lance <em>4 My Stup</em> et tout me revient. Stupeflip vite !!!, Petite curiosité… et le Crou qui débarque chez Ardisson. Je ne sais plus si je regarde pour écouter leurs réponses ou pour voir la tête de ceux qui les découvrent.</p><div class="extras"><button id="remix"></button>'+yt('LRAtIt7LRxw','L’interview « pas préparée » · INA')+'</div><small class="meta">Stupeflip × NTM · 4 My Stup</small></div></div>'+links(['sound','years','tv'])
 const i=songAt(53),button=$('#remix')
 function update(){button.innerHTML=icon(audio.paused||pos!==i?'play':'pause')+(audio.paused||pos!==i?'Écouter 4 My Stup':'Pause')}
 button.onclick=()=>{if(!audio.paused&&pos===i)audio.pause();else{vinyl=false;pile=9;side=0;loop=false;opened=false;play(i)}update()}
 audio.addEventListener('pause',function refresh(){if(!button.isConnected){audio.removeEventListener('pause',refresh);return}update()});update()
}
const rayons=[
 ['Romans','Quelle phrase de mon adolescence est encore là aujourd’hui ?',[
 ['Antoine de Saint-Exupéry','Le Petit Prince'],['Albert Camus','La Chute'],['Françoise Sagan','Bonjour tristesse'],['Louis-Ferdinand Céline','Voyage au bout de la nuit'],['Stendhal','Le Rouge et le Noir'],['Harper Lee','Ne tirez pas sur l’oiseau moqueur'],['Jack London','Martin Eden'],['Chuck Palahniuk','Fight Club','Choke','Survivant']]],
 ['Enquête sociale','Comment raconter la pauvreté sans parler à la place des gens ?',[['Jack London','Le Peuple d’en bas'],['George Orwell','Dans la dèche à Paris et à Londres','Le Quai de Wigan'],['James Agee & Walker Evans','Louons maintenant les grands hommes'],['Nicolas Framont','Parasites','Saint Luigi','Vous ne détestez pas le lundi…']]],
 ['Bande dessinée','Et si cette chambre était elle-même dans un livre posé sur cette étagère ?',[['Marc-Antoine Mathieu','L’Origine','Le Dessin','Dieu en personne','3″','Le Début de la fin'],['Takehiko Inoue','Vagabond'],['Yōsuke Nakamaru','Gamaran'],['Q Hayashida','Dorohedoro']]],
 ['Anthropologie','Qu’est-ce qu’on doit à celui qui nous fait un cadeau ?',[['Marcel Mauss','Essai sur le don'],['Pierre Clastres','La Société contre l’État'],['James C. Scott','Homo domesticus','La Domination et les arts de la résistance'],['David Graeber','Dette, 5 000 ans d’histoire','Bullshit Jobs']]],
 ['Éthologie','Et si la question était ce que nous sommes capables de percevoir de leur intelligence ?',[['Frans de Waal','La Politique du chimpanzé','Le Bon Singe','L’Âge de l’empathie','Sommes-nous trop « bêtes » pour comprendre l’intelligence des animaux ?','La Dernière Étreinte']]],
 ['Éducation & pouvoir','Quand est-ce que celui qui explique empêche l’autre de découvrir ?',[['Ivan Illich','Une société sans école'],['Jacques Rancière','Le Maître ignorant'],['A. S. Neill','Libres enfants de Summerhill'],['Anthony Galluzzo','La Fabrique du consommateur','Le Mythe de l’entrepreneur'],['Noam Chomsky & Edward Herman','La Fabrication du consentement']]]]
let rayon=0,volume=0
collection.books=()=>{
 article('books')
 const rack=document.createElement('section')
 rack.className='rack'
 $('.spread').append(rack)
 function display(){
 let [name,question,rows]=rayons[rayon],books=rows.flatMap(([by,...ts])=>ts.map(t=>[by,t])),[by,title]=books[volume]
 rack.innerHTML=pickrow('range',rayons.map(r=>r[0]),rayon)+'<div class="shelf96">'+books.map(([a,t],j)=>pick('volume',j,esc(t),j===volume)).join('')+'</div><div class="bookcard" aria-live="polite"><small>'+(rayon>2?'Pistes de lecture · ':'')+by+'</small><h3>'+esc(title)+'</h3><em>'+question+'</em></div>'
 }
 rack.onclick=e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.act==='range'){rayon=+b.dataset.num;volume=0}else volume=+b.dataset.num;clickNoise();display()}
 display()
}
