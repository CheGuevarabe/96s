from tirage import *
M='/home/user/96s/media/'; O='/home/user/96s/generation-96/'
C=[ # une colonne = une page du site
[('ref32.jpg','James Turrell, une salle rose et bleue'),('ref38.webp','James Turrell, l’orange'),('ref44.jpg','James Turrell, le dôme'),('ref35.png','James Turrell, l’escalier'),('ref42.webp','James Turrell, le rose'),('ref34.jpg','James Turrell, le couloir'),('ref33.jpg','James Turrell, le ciel')],
[('104.jpg','L’Été de Kikujiro, Takeshi Kitano'),('ref72.jpg','Takeshi Kitano'),('106.jpg','Sonatine, Takeshi Kitano'),('ref59.jpg','L’Été de Kikujiro, la pêche'),('ref69.jpg','Hana-bi, Takeshi Kitano'),('ref71.jpg','Takeshi Kitano'),('ref57.jpg','Entre deux rives, Kim Ki-duk')],
[('ref49.jpg','Aftersun, Charlotte Wells'),('93.jpg','Conte d’été, Éric Rohmer'),('97.jpg','Aftersun, la piscine'),('12.jpg','À l’abordage, Guillaume Brac'),('45.jpg','Mid90s, la bande'),('94.jpg','Conte d’été, Gaspard et Margot'),('41.jpg','Mid90s, à ras du bitume')],
[('88.jpg','Le Petit Prince, Saint-Exupéry'),('71.jpg','Martin Eden, Jack London'),('chambre.png','La Chambre 96'),('57.jpg','Dans la dèche à Paris et à Londres, Orwell'),('109.jpg','Le tapis de la chambre'),('58.jpg','Fight Club, Choke, Chuck Palahniuk'),('126.jpg','Le vidéoclub')],
[('t23.jpg','Modal Soul, Nujabes'),('31.jpg','Pacifique, Disiz'),('t44.jpg','L’École du micro d’argent, IAM'),('t27.jpg','Rakim'),('t11.jpg','Soulja Boy'),('t30.jpg','Samurai Champloo'),('break.webp','Le cercle')],
[('doro-fluo.webp','Dorohedoro, les masques'),('28.jpg','Dragon Ball Z'),('doro.webp','Dorohedoro, Caïman et Nikaido'),('7.jpg','Hé Arnold !'),('t1.jpg','Death Note'),('t14.jpg','Bleach, Aizen'),('89.jpg','Hé Arnold !, la bande')],
[('ref6.jpg','Kam Chancellor, le 31'),('ref23.jpg','Sherman, la main qui dévie'),('65.jpg','Seattle Seahawks'),('player16.png','Nick Emmanwori'),('ref27.avif','Jaylen Brown, Boston'),('64.jpg','Seattle, la défense'),('ref28.jpg','Jaylen Brown, Philadelphie')],
[('ref51.jpg','Irish Travellers'),('ref48.jpg','Bloody Sunday, Paul Greengrass'),('3.jpg','Sur la plage'),('ref53.jpg','The King of Staten Island'),('ref55.jpg','Sayat Nova, Paradjanov'),('ref56.jpg','Adresse inconnue, Kim Ki-duk'),('ref54.jpg','Aftersun, deux dos')]]
S=4096;cw=512; W=np.zeros((S,S,3),np.float32); meta=[]; r=np.random.default_rng(96)
for c,col in enumerate(C):
    I=[Image.open(M+f).convert('RGB') for f,_ in col]; I=[i.crop((162,5,1480,870)) if f=='109.jpg' else i for i,(f,_) in zip(I,col)]; hs=[min(1.5,max(.62,i.height/i.width)) for i in I]; k=S/sum(hs); y=0
    for n,i in enumerate(I):
        H=round(hs[n]*k) if n<6 else S-y; q=max(cw/i.width,H/i.height); j=i.resize((round(i.width*q+.5),round(i.height*q+.5)),Image.LANCZOS); x0=(j.width-cw)//2; y0=int((j.height-H)*.4); a=np.asarray(j.crop((x0,y0,x0+cw,y0+H)),np.float32)/255
        W[y:y+H,c*cw:c*cw+cw]=developpe(a,r,sat=1.35,g=.020,taille=1.1,virage=.25 if c==0 else .42); meta.append([c,round(y/S,5),round(H/S,5),col[n][1]]); y+=H
im=Image.fromarray((W.clip(0,1)*255).astype('uint8')); im.save(O+'img/mur.webp',quality=54,method=5); im.resize((2048,2048),Image.LANCZOS).save(O+'img/mur-s.webp',quality=58,method=5)
open(O+'js/mur.js','w').write('// [colonne, haut, hauteur, légende] : positions dans img/mur.webp (0 à 1). Une colonne par page du site.\nexport default '+json.dumps(meta,ensure_ascii=False).replace('], [','],\n[')+'\n'); print([os.path.getsize(O+'img/'+n)//1024 for n in('mur.webp','mur-s.webp')])
