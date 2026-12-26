const years=[
['1996','La chambre','J’ai gardé le tapis. Les voitures aussi. Ici, elles roulent encore entre la télé et le lit. Tout ce qui est arrivé après a trouvé une place dans la même pièce.',109,'games',null,'#fbba4d'],
['2000','Après l’école','D’abord Hé Arnold ! et Dragon Ball Z. Puis la PS1 et la Game Boy Advance. Je pouvais reconnaître un dessin animé depuis la pièce d’à côté, rien qu’aux premières notes.',89,'manga',2,'#ff9343'],
['2007','Un bout de lino','Il y a des chansons que j’écoute encore debout. Church en fait partie. Je regarde Junior poser les mains au sol et je rembobine avant même qu’il ait fini.',"break.webp",'skate',0,'#ff793d'],
['2011','Le bleu de Seattle','La Legion of Boom. Au départ, je regardais des matchs. Quinze ans plus tard, sans même y réfléchir, je travaille encore avec ces deux couleurs.','ref6.jpg','legacy',null,'#acfa34'],
['2012–2016','Le Crou','Stupeflip vite !!!, Petite curiosité… et ce remix avec NTM. Je n’arrive pas à faire rentrer ces années-là dans une cassette de rap comme les autres.','t53.jpg','stup',songAt(53),'#ff5584'],
['2015','Canoga Park','Entre mes dix-neuf et mes vingt-quatre ans, il y a 21 Savage et Young Thug. Et puis il y a Gyyps et Felly. À force de remettre Canoga Park, j’ai fini par avoir la nostalgie d’un endroit à travers un morceau.',46,'sound',songAt(32),'#ffa0aa'],
['2017','Rester à Boston','Isaiah Thomas part à Cleveland. C’est à ce moment-là que je me rends compte de la place que peut prendre quelqu’un qu’on a seulement vu jouer derrière un écran.',"brown.webp",'sports',null,'#68e7a4'],
['2020','À la dérive','Dans Pacifique de Disiz, il y a deux morceaux que je ne range pas au même endroit. La Fille de la piscine me rend nostalgique. Dans Compliqué, c’est moi que je reconnais.',32,'sound',12,'#82e0fe'],
['2023','Changement de rythme','Vers mes vingt-sept ans, Sevran B et Galactic de Maes tournent en boucle. Puis j’arrive à Ryan Castro et Kybba. Mon Walkman a depuis longtemps cédé sa place, mais je remets toujours le même morceau.',36,'sound',8,'#fe8742'],
['2026','De l’autre côté','À mon tour de choisir le film, d’installer les chaises et de demander aux gens ce qu’ils viennent de voir. J’apprends autant en les écoutant qu’en préparant la séance.',12,'film',null,'#befd48']]
const cinema=[
['Takeshi Kitano',104,'Sonatine · Hana-bi · L’Été de Kikujiro','Il y a les courses, les coups de feu. Et puis deux hommes qui se mettent à jouer sur une plage. Ce sont ces moments-là que j’attends. Kitano, pour moi, c’est le patron.','Le bleu, juste avant que ça dérape.','kitano'],
['Éric Rohmer',93,'Six contes moraux · Comédies et proverbes · Contes des quatre saisons','Des pas dans le sable, une chemise trop grande, le vent qu’on entend dans le micro. Je pourrais rester tout l’été à écouter ces gens qui se cherchent des excuses pour rester ensemble.','Et si on restait encore une journée ?','rohmer'],
['Guillaume Brac',12,'À l’abordage · L’Île au trésor','Dans un camping ou sur une base de loisirs, qui a vraiment les moyens de partir en vacances ? Je pense à tout ce qu’une simple serviette posée à côté d’une autre peut raconter des classes sociales.','Sur la rive d’en face.','rohmer'],
['Raymond Depardon',null,'Profils paysans','Quand celui qui filme accepte de se taire, le silence change de sens. J’y repense en animation quand j’ai envie de reformuler trop vite la réponse de quelqu’un.','Combien de secondes avant de relancer ?','books'],
['Kim Ki-duk','ref57.jpg','Entre deux rives · Adresse inconnue','Une barque dérive et un homme doit soudain expliquer de quel côté il est. J’aime ce que ces deux films ont de brutal dans leur manière de parler de frontières et d’appartenance.','Qui décide de quel côté on est ?','life'],
['Jean Eustache',null,'La Maman et la Putain · Mes petites amoureuses','Chez Eustache, j’ai envie de regarder les gestes qu’on apprend en observant les autres. Une façon de tenir sa cigarette, de s’asseoir, de chercher ses mots. Le temps qu’il laisse à ces gestes me fascine.','Rester après la fin de la phrase.','rohmer'],
['Charlotte Wells',98,'Aftersun','On peut revoir une cassette cent fois sans y trouver la réponse à une question qu’on n’a jamais posée. C’est le film que je glisserais dans ce caméscope.','S’arrêter sur une image.','hi8']]
let moment=0,scene=0,lastReel=''
function signal(){
 let tube=$('.tube')
 if(!lastReel)return
 let isFilm=lastReel==='cinema',pic=isFilm?cinema[scene][1]:years[moment][3],tag=isFilm?'CINÉ':years[moment][0]
 tube.innerHTML=(pic!==null?'<img alt="" src="'+media(pic)+'">':'')+'<b>'+tag+'</b>'
 if(!reduced)tube.animate([{opacity:.25,filter:'brightness(3)'},{opacity:1,filter:'brightness(1)'}],{duration:570})
}
labels.years='Les époques';labels.cinema='Salle de projection';labels.sportsPhotos='Boston et Philly'
entries.sportsPhotos=['Boston et Philly','D’un maillot à l’autre',['ref27.avif','ref30.avif','ref31.jpg','ref28.jpg','brown.webp'],['Quand je revois Brown en vert, je pense à Isaiah Thomas. Au départ d’IT, je me demandais si je resterais fan de Boston. Je suis resté pour voir ce que ce gamin allait devenir.'],[['De Boston à Philadelphie','En 2024, le voilà champion et MVP des Finales. Aujourd’hui, je le retrouve sous les couleurs d’Allen Iverson.']],['sports','rings','legacy'],['Jaylen Brown','Sous le maillot de Boston','Le n° 7 des Celtics','Les couleurs de Philadelphie','Jaylen Brown · portrait']]
directory.unshift(['years','De 1996 à aujourd’hui',46],['cinema','Sept regards de cinéma',104])
entries.manga[4].unshift(['Samurai Champloo','Mugen bouge comme s’il dansait sur le bitume. Jin économise chaque geste. J’ai longtemps pensé à ces deux manières de se battre. Entre eux, il y a un endroit où mes années breakdance, les sabres et les disques de Nujabes se rencontrent.'])
entries.film[5].unshift('cinema');entries.rohmer[5].unshift('cinema')
entries.film[4].push(['Jean Eustache','La Maman et la Putain et Mes petites amoureuses. Des façons de parler, de regarder les autres et d’apprendre à leur ressembler.'],['Ados des années 90','Mid90s et Kids. Une bande, la rue et cette sensation de pouvoir passer toute la journée dehors.'])
shelves[1][3]+=' Et sur la bande des années 90, When I B on tha Mic de Rakim et Shook Ones, Pt. II de Mobb Deep.'
shelves[0][1]='Two Cents'
function rewind(){
 if(reduced)return
 const layer=document.createElement('div');layer.className='rewind';panel.append(layer);layer.addEventListener('animationend',()=>layer.remove(),{once:true})
}
function frame(kind){
 lastReel=kind
 let cine=kind==='cinema',all=cine?cinema:years,at=cine?scene:moment,item=all[at]
 let [stamp,title,copy,image,link,song,tint]=cine?[item[2],item[0],item[3],item[1],item[5],null,'#c7fc54']:item
 let textOnly=image===null,quote=cine?item[4]:''
 let art=textOnly?'<div class="intertitle"><i>'+quote+'</i></div>':'<img src="'+media(image)+'" alt="'+title+'">'
 page.innerHTML='<div class="reel '+(textOnly?'silent':'')+'" style="--hue:'+tint+'">'+art+'<div class="caption"><div class="tape">'+(cine?'Cinéma':'Génération 96')+'</div><h2 id="heading">'+(cine?title:stamp)+'</h2><h3>'+(cine?stamp:title)+'</h3><p>'+copy+'</p><div class="choices">'+btn(link)+(song!==null?'<button data-act="listen" data-num="'+song+'">'+icon(!audio.paused&&pos===song?'pause':'play')+esc(tracks[song][1])+'</button>':'')+(cine?btn('film','Vidéoclub'):'')+'</div></div></div>'+
 '<div class="reelnav"><button data-act="earlier" aria-label="Précédent">'+icon('prev')+'</button><div class="frames">'+all.map((a,i)=>pick('jump',i,cine?a[0].split(' ').at(-1):a[0],at===i)).join('')+'</div><button data-act="later" aria-label="Suivant">'+icon('next')+'</button></div>'
 let bar=$('.frames'),active=bar.children[at];bar.scrollLeft=Math.max(0,active.offsetLeft-bar.offsetLeft-(bar.clientWidth-active.offsetWidth)/2)
 let first
 $('.reel').ontouchstart=e=>first=e.touches[0].clientX
 $('.reel').ontouchend=e=>{let dist=e.changedTouches[0].clientX-first;if(Math.abs(dist)>66)jump(dist<0?1:-1)}
}
function jump(step,i){
 let cine=current==='cinema',all=cine?cinema:years
 let num=i??((cine?scene:moment)+all.length+step)%all.length
 if(cine)scene=num;else{moment=num;let year=years[num][0];if(year==='2017')kit=5;if(year==='2011')kit=0;let sh=({'2015':4,'2020':5,'2023':6,'2012–2016':9})[year];if(sh!==undefined&&audio.paused){pile=sh;side=0;opened=true;chosen=tapes[sh][0]??null}}
 soundFX('swish');frame(current);rewind()
}
document.addEventListener('click',e=>{
 let target=e.target.closest('button');if(!target)return
 let act=target.dataset.act,num=Number(target.dataset.num)
 if(act==='jump')jump(0,num)
 if(act==='earlier'||act==='later')jump(act==='later'?1:-1)
 if(act==='listen'){if(!audio.paused&&pos===num)audio.pause();else{vinyl=false;opened=false;pile=tapes.findIndex(l=>l.includes(num));play(num)}frame(current)}
})
document.addEventListener('keydown',e=>{if(['cinema','years'].includes(current)&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();jump(e.key==='ArrowRight'?1:-1)}})
const ballOnBed=field(272,192);ballOnBed.id='pigskin'
$('#world').append(ballOnBed)
let renderBall=renderer(ballOnBed,true);renderBall(.23,.41,-.25)
let trigger=$('[data-go="sports"].pin')
trigger.onpointermove=e=>{let box=trigger.getBoundingClientRect();renderBall((e.clientX-box.left)/box.width-.45,.26+.5*(e.clientY-box.top)/box.height,-.25)}
trigger.onpointerleave=()=>renderBall(.23,.41,-.25)
mountCollection();openPage()
