import json,os,sys
from PIL import Image
P='/home/user/96s/generation-96/'
ALT=dict(orange='Une salle orange de James Turrell, un cercle de ciel au plafond',dome='Un dôme rose et sa porte rouge, James Turrell',neon='Une silhouette devant un rectangle rose, James Turrell',violet='Des marches vers un carré bleu, James Turrell',rose='Une salle rose sous un cercle de ciel, James Turrell',jaune='Un escalier vers une ouverture, James Turrell',vert='Un couloir vert, James Turrell',bleu='Un carré de ciel, James Turrell',
kikujiro='Kikujiro et Masao assis avec leur bouée',kitano='Takeshi Kitano, lunettes noires',sonatine='Sonatine, chemise à fleurs sur la plage',cerf='Takeshi Kitano et son cerf-volant dans Hana-bi',peche='Kikujiro et Masao à la pêche',
hi8='Un Handycam Hi8',skate='Un skateur filmé à ras du bitume, Mid90s',piscine='La piscine d’Aftersun',conte='Gaspard et Margot, Conte d’été',plage='Deux silhouettes sur la plage',abordage='À l’abordage, de Guillaume Brac',bande='La bande de Mid90s',
tapis='Le tapis avec les routes',eden='Martin Eden, de Jack London',prince='La couverture du Petit Prince',orwell='Dans la dèche à Paris et à Londres, de George Orwell',fight='Fight Club et deux autres livres de Chuck Palahniuk',chambre='La Chambre 96 dans la télé de la Chambre 96',
cercle='Un cercle de breakdance autour du DJ',**{'v-champloo':'La pochette de Samurai Champloo','v-break':'La pochette de Soulja Boy','v-iam':'La pochette de L’École du micro d’argent','v-stup':'La pochette de 4 My Stup','v-canoga':'La pochette de Canoga Park','v-disiz':'La pochette de Pacifique','v-maes':'La pochette de Maes','v-nujabes':'La pochette de Modal Soul, de Nujabes'},
caiman='Caïman et Nikaido, Dorohedoro',masques='Les masques suspendus de Dorohedoro',note='Light Yagami, Death Note',licence='La licence de Hunter × Hunter',arnold='Arnold et ses amis',
casque='Le casque argenté des Seahawks, porté par Nick Emmanwori',duo='Earl Thomas et Richard Sherman',kam='Kam Chancellor, le 31',tip='Sherman dévie la passe destinée à Crabtree',bague48='La bague du Super Bowl XLVIII',spoon='Devon Witherspoon, le 21',bague60='La bague du Super Bowl LX',brown='Jaylen Brown accroché au cercle',
depardon='Raymond Depardon et son appareil photo',appareil='Les mains de Raymond Depardon sur son appareil',polaroid='Frans de Waal avec un jeune chimpanzé',clastres='Pierre Clastres')
o={}
for n,a in ALT.items():
    f=f'ph/{n}.json'
    if os.path.exists(f): m=json.load(open(f)); o[n]=[m['w'],m['h'],m['p'],a]
    else: print('manque',n); o[n]=[1000,1000,'none',a]
open(P+'js/photos.js','w').write('// largeur, hauteur, contour pour shape-outside, description. Écrit par outils/tirage.py\nexport default '+json.dumps(o,ensure_ascii=False,separators=(',',':')).replace('],"','],\n"')+'\n')
V=['orange','kikujiro','skate','tapis','cercle','caiman','casque','depardon']; T=Image.new('RGBA',(1760,220))
for i,n in enumerate(V):
    if not os.path.exists(P+f'photo/{n}.webp'): continue
    a=Image.open(P+f'photo/{n}.webp').convert('RGBA'); a.thumbnail((214,214),Image.LANCZOS); T.paste(a,(i*220+(220-a.width)//2,(220-a.height)//2),a)
T.save(P+'papier/vignettes.webp',quality=80)
