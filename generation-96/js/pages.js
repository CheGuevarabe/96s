// Ce qu'on trouve quand on ouvre une pièce.
// Une page = une intro, des « plus » (titres des fiches que pointent les ronds +) et des sections.
// Une fiche — t : titre, s : précision, p : texte (ou liste de paragraphes), q : question(s), n : score, l : liste,
// i : photo (dossier photo/), st : ambiance (voir pages.css), vo : titre original, v : vidéos [[id YouTube, légende]], son : pistes [[numéro, légende]], lien : [adresse, texte]
const f = (...x) => ({ type: 'fiches', ...x[0], fiches: x.slice(1) })

export default {
  // ───────────────────────── Turrell
  lumiere: {
    intro: ['On part de Belgique. On va au plus proche d’abord, puis toujours un peu plus loin.'],
    plus: ['James Turrell'],
    sections: [{ type: 'carte', nom: 'De plus en plus loin' }, { type: 'salles', nom: 'James Turrell' }],
  },

  // ───────────────────────── Le cinéma
  rivage: {
    intro: ['Pour Takeshi Kitano, un bon film, c’est seulement quelques photographies choc que le spectateur garde en tête.'],
    plus: ['Kitano', 'Jugatsu', 'JC Vidéo Club', 'Le cours'],
    sections: [
      { type: 'kitano' },
      f({ nom: 'Mon top 3 Kitano', note: 'C’est un top personnel.' },
        { t: 'Sonatine', i: 'sonatine', s: '1993', p: 'Des yakuzas attendent sur une plage d’Okinawa. Ils inventent des jeux, creusent des trous dans le sable. On finirait presque par oublier pourquoi ils se cachent.' },
        { t: 'Hana-bi', i: 'cerf', s: '1997', p: 'Nishi quitte la police et emmène sa femme malade voir la mer. Pendant ce temps, son ancien collègue Horibe se met à peindre des animaux qui ont des fleurs à la place de la tête.' },
        { t: 'L’Été de Kikujiro', i: 'peche', s: '1999', p: 'Un gamin cherche sa mère et on lui colle un adulte encore plus sale gosse que lui. Je garde surtout les détours.' }),
      { type: 'rayon', t: 'JC Vidéo Club' },
      { type: 'cours' },
      { type: 'seances' },
      f({ nom: 'Corée, Chine', note: 'Entre 2016 et 2020, et depuis.' },
        { t: 'Entre deux rives', i: 'rives', st: 'eau', vo: '그물', s: 'Kim Ki-duk, 2016', p: ['Le moteur d’un pêcheur nord-coréen tombe en panne et le courant le pousse au Sud. On l’interroge, on veut le faire passer de l’autre côté. Lui veut juste rentrer chez lui.', 'L’un de mes films préférés de tous les temps.'] },
        { t: 'Adresse inconnue', i: 'adresse', st: 'boue', vo: '수취인불명', s: 'Kim Ki-duk, 2001', p: 'Près d’une base américaine, en Corée, une mère écrit aux États-Unis. Les lettres reviennent toujours.' },
        { t: 'Le Retour des hirondelles', i: 'hirondelles', st: 'gravure', vo: '隐入尘烟', s: 'Li Ruijun, 2022', p: ['Deux familles marient ceux dont elles ne veulent plus. Un homme, une femme, un âne, et une maison à construire de leurs mains.', 'Je l’ai vu, revu, et j’ai insisté pour que ma mère le regarde avec moi. Je savais qu’elle y retrouverait des fragments de son enfance, les paysages, la vie à la campagne.'] },
        { t: 'A Taxi Driver', i: 'taxi', st: 'taxi', vo: '택시운전사', s: 'Jang Hoon, 2017', p: ['Mai 1980. Un chauffeur de taxi de Séoul conduit un journaliste allemand à Gwangju sans savoir ce qui s’y passe.', 'Mention toute particulière. Mon père m’a transmis cette sensibilité pour les histoires qui ont réellement existé.'] },
        { t: 'Black Dog', i: 'blackdog', st: 'desert', vo: '狗阵', s: 'Guan Hu, 2024', p: ['Lang sort de prison et rentre dans sa ville, au bord du désert de Gobi. On l’envoie attraper les chiens errants. Il y en a un qui ne se laisse pas faire.', 'Un de mes préférés.'] },
        { t: 'Anarchist from Colony', i: 'parkyeol', st: 'tract', vo: '박열', s: 'Lee Joon-ik, 2017', p: ['Tokyo, 1923. Park Yeol, anarchiste coréen, et Kaneko Fumiko font de leur procès une tribune.', 'Je l’ai vu et revu, j’ai tellement ri. Ensuite j’ai cherché qui était vraiment Park Yeol, et j’ai retrouvé la photo en noir et blanc de lui et de sa compagne. Elle est juste épique.'] }),
      { type: 'planche', films: [
        { t: 'Memories of Murder', st: 'pluie', vo: '살인의 추억', s: 'Bong Joon-ho, 2003', p: '1986, la campagne. Deux inspecteurs que tout oppose cherchent le même homme, les soirs de pluie.' },
        { t: 'Old Boy', i: 'oldboy', st: 'tapisserie', vo: '올드보이', s: 'Park Chan-wook, 2003', p: 'Quinze ans enfermé dans une chambre sans savoir pourquoi. Puis quelqu’un ouvre la porte.' },
        { t: 'Parasite', af: 52, st: 'escalier', vo: '기생충', s: 'Bong Joon-ho, 2019', p: 'Une famille d’un entresol entre, un par un, dans une maison de riches. Vu au cinéma, puis chez moi, puis une troisième fois chez des amis.' },
        { t: 'The Chaser', st: 'nuit', vo: '추격자', s: 'Na Hong-jin, 2008', p: 'Un ancien flic cherche une femme disparue. Il met la main sur le tueur dès le début, et c’est là que tout se complique. Captivant du début à la fin.' },
        { t: 'Mother', st: 'herbe', vo: '마더', s: 'Bong Joon-ho, 2009', p: 'On accuse son fils de meurtre. Elle refait l’enquête toute seule.' },
        { t: 'Des nouilles aux haricots noirs', st: 'sable', vo: '김씨 표류기', s: 'Lee Hae-jun, 2009', p: 'Un naufragé sur une île déserte, en plein milieu de Séoul. À sa fenêtre, une femme qui ne sort plus l’observe.' },
        { t: 'Still Life', af: 59, st: 'billet', vo: '三峡好人', s: 'Jia Zhangke, 2006', p: 'Le barrage des Trois-Gorges avale une ville. Un homme et une femme y cherchent chacun quelqu’un. Mon premier Jia Zhangke.' },
        { t: 'A Touch of Sin', st: 'opera', vo: '天注定', s: 'Jia Zhangke, 2013', p: 'Quatre vies, quatre explosions de violence, tirées de faits divers chinois.' },
        { t: 'J’ai rencontré le diable', st: 'neige', vo: '악마를 보았다', s: 'Kim Jee-woon, 2010', p: 'Un agent secret retrouve l’assassin de sa fiancée. Il le relâche, pour pouvoir recommencer.' },
        { t: 'A Bittersweet Life', st: 'costume', vo: '달콤한 인생', s: 'Kim Jee-woon, 2005', p: 'Un homme de main désobéit à son patron. Une seule fois.' },
        { t: 'The Spy Gone North', st: 'dossier', vo: '공작', s: 'Yoon Jong-bin, 2018', p: 'Dans les années 90, un espion du Sud se fait passer pour un homme d’affaires et remonte jusqu’au sommet du Nord. Incroyable histoire, inspirée d’un vrai agent.' },
        { t: 'No Mercy', st: 'morgue', vo: '용서는 없다', s: 'Kim Hyeong-jun, 2010', p: 'Un médecin légiste a entre les mains la preuve. Et quelqu’un tient sa fille.' }] },
      f({ nom: 'Filmer le temps qu’il faut' },
        { t: 'Wang Bing', i: 'wangbing', s: 'À l’ouest des rails, L’Argent du charbon, Jeunesse', p: ['Il travaille presque seul, avec une petite caméra, et il reste. À l’ouest des rails dure plus de neuf heures. Jeunesse a été tourné entre 2014 et 2019, parmi des ouvriers du textile.', 'Des années passées avec les gens, pour quelques heures de film.'], im: [['film94', 'Jeunesse', 'Wang Bing'], ['film76', 'Jeunesse', 'Wang Bing'], ['film12', 'Jeunesse', 'Wang Bing'], ['film38', 'L’Argent du charbon', 'Wang Bing'], ['film43', 'Wang Bing au travail', ''], ['film40', 'Wang Bing au travail', '']] }),
      f({ nom: 'Retour en Italie', note: 'Plus récemment.' },
        { t: 'La classe ouvrière va au paradis', st: 'usine', vo: 'La classe operaia va in paradiso', s: 'Elio Petri, 1971', p: 'Lulù est l’ouvrier le plus rapide de l’usine et les autres le détestent pour ça. Un jour, la machine lui prend un doigt. C’est par là que je suis entré dans la filmographie d’Elio Petri.' },
        { t: 'Il était une fois', st: 'western', vo: 'C’era una volta', s: 'Sergio Leone', p: 'Un visage, une mouche, un harmonica, et dix minutes sans un mot. Incroyable réalisateur.', l: ['… dans l’Ouest, 1968', '… la Révolution, 1971', '… en Amérique, 1984'] }),
    ],
  },

  // ───────────────────────── Les étés sur bande
  rembobine: {
    intro: ['Quand je regarde Aftersun, j’ai envie de mettre la vidéo sur pause. De revenir quelques secondes en arrière. De chercher dans un visage, au bord du cadre, ce que je n’ai pas vu la première fois.', 'J’aime le grain très présent, les blancs brûlés, une mise au point qui hésite. Je retrouve ce plaisir dans les vieilles vidéos de skate, quand la personne qui filme manque de tomber elle aussi.'],
    plus: ['Aftersun', 'Guillaume Brac', 'À l’abordage', 'L’Île au trésor'],
    sections: [f({ nom: 'Les étés sur bande' },
      { t: 'Aftersun', i: 'piscine', s: 'Charlotte Wells, 2022', p: 'L’incontournable. On peut revoir une cassette cent fois sans y trouver la réponse à une question qu’on n’a jamais posée. C’est le film que je glisserais dans ce caméscope.' },
      { t: 'Mid90s', i: 'soir', s: 'Jonah Hill, 2018', p: 'Dans les vidéos de skate, je regarde aussi celui qui tient la caméra. Il faut suivre la vitesse de l’autre, savoir où il va atterrir et espérer que cette fois, ça passe. J’aime autant le bruit des roues que la musique par-dessus.' },
      { t: 'Kids', i: 'kids', s: 'Larry Clark, 1995', p: 'Une journée et une nuit d’été à New York, avec des ados que personne ne surveille. Harmony Korine avait dix-neuf ans quand il a écrit le scénario.' },
      { t: 'Guillaume Brac', i: 'brac', s: 'Cinéaste', p: 'Des bases de loisirs, des campings, des rivières. Il filme l’été comme le moment où des gens qui ne se croisent jamais finissent sur la même herbe.' },
      { t: 'À l’abordage', i: 'abordage', s: 'Guillaume Brac, 2020', p: 'Félix descend dans la Drôme rejoindre une fille rencontrée la veille, sans la prévenir. Il emmène Chérif. Édouard, qui devait juste les déposer, reste coincé avec eux.', im: [['affiche11', 'À l’abordage', 'L’affiche'], ['film28', 'À l’abordage', 'L’affiche coréenne'], ['film3', 'À l’abordage', 'Guillaume Brac, 2020'], ['brac2', 'À l’abordage', 'Guillaume Brac, 2020']], v: [[['axytFWEuS8Y', 'WzQPWmqw14Y'], 'La bande-annonce']] },
      { t: 'L’Île au trésor', i: 'ile', st: 'lac', s: 'Guillaume Brac, 2018, documentaire', p: 'Un été sur une base de loisirs, aux portes de Paris. Qui a vraiment les moyens de partir en vacances ? Je pense à tout ce qu’une simple serviette posée à côté d’une autre peut raconter des classes sociales.', im: [['affiche6', 'L’Île au trésor', 'L’affiche'], ['racine48', 'L’Île au trésor', 'Guillaume Brac, 2018']], v: [['MwRM8h_HfA8', 'La bande-annonce']] },
      { t: 'Mektoub, My Love', st: 'mer', s: 'Abdellatif Kechiche, 2017, Canto uno', p: 'Sète, été 1994. Amin rentre de Paris et regarde les autres se baigner, danser, se séduire. Il prend des photos.' },
      { t: 'The King of Staten Island', i: 'staten', s: 'Judd Apatow, 2020', p: 'Scott a vingt-quatre ans, vit chez sa mère et tatoue ses copains, pas toujours très droit. Il n’a jamais vraiment encaissé la mort de son père pompier.' },
      { t: 'Ce vieux rêve qui bouge', st: 'usine', s: 'Alain Guiraudie, 2001', p: 'La dernière semaine d’une usine qu’on démonte. Il n’y a plus rien à faire, alors les hommes parlent, boivent un verre, et se regardent autrement.' },
      { t: 'Eva en août', st: 'chaleur', s: 'Jonás Trueba, 2019', p: 'En août, tout le monde quitte Madrid. Eva décide d’y rester.' },
      { t: 'Conte d’été', i: 'conte', s: 'Éric Rohmer, 1996', p: 'Gaspard promet la même escapade à plusieurs filles. Moi, j’attends surtout qu’il retrouve Margot pour lui raconter comment il s’est encore mis dans le pétrin.', q: 'Et si on restait encore une journée ?' },
      { t: 'Le Rayon vert', st: 'rayon', s: 'Éric Rohmer, 1986', p: 'Tout le monde a une idée de ce que Delphine devrait faire de ses vacances. À force de l’entendre se justifier, j’ai envie de m’asseoir à côté d’elle et de la laisser tranquille.' })],
  },

  // ───────────────────────── Le mur
  mur: {
    intro: ['Je suis né en 1996. Si je pouvais garder une pièce de mon enfance, j’y mettrais le tapis avec les routes, les petites voitures et la lumière de fin de journée qui tombe sur l’écran de la télé.', 'Cette chambre a continué à se remplir. On y croise des choses que j’écoutais à treize ans, des livres qui m’ont fait changer d’avis et des images que je cherche encore à comprendre.'],
    plus: ['Le Petit Prince', 'Martin Eden', 'Fight Club', 'La Chute'],
    sections: [{ type: 'mur', nom: 'Neuf familles' }, f({ nom: 'La bibliothèque' },
      { t: 'Le Petit Prince', i: 'prince', s: 'Romans', p: 'À treize ou quatorze ans, Paulo Coelho m’a donné le goût de lire. Camus a suivi. Et s’il fallait en garder un seul, ce serait encore Le Petit Prince d’Antoine de Saint-Exupéry.', q: 'Quelle phrase de mon adolescence est encore là aujourd’hui ?' },
      { t: 'Martin Eden', i: 'orwell', s: 'Regarder les gens en face', p: 'Jack London, Martin Eden et Le Peuple d’en bas. George Orwell, Dans la dèche à Paris et à Londres et Le Quai de Wigan. James Agee et Walker Evans, Louons maintenant les grands hommes. Quand je vois les portraits de Depardon, je pense à ces livres.', q: 'Comment raconter la pauvreté sans parler à la place des gens ?' },
      { t: 'Fight Club', i: 'fight', s: 'Chuck Palahniuk', p: 'J’ai pris une claque deux fois. Au cinéma avec David Fincher, puis en lisant Chuck Palahniuk. Choke et Survivant ont suivi. Des types qui m’expliquent très calmement comment ils se sont mis dans la pire situation possible.' },
      { t: 'La Chute', s: 'Ceux que je garde à portée de main', p: 'La Chute de Camus, Le Rouge et le Noir de Stendhal, Voyage au bout de la nuit de Céline, Bonjour tristesse de Françoise Sagan. Et Atticus Finch, dans Ne tirez pas sur l’oiseau moqueur de Harper Lee.' },
      { t: 'L’Origine', i: 'chambre', s: 'Marc-Antoine Mathieu', p: 'Le détail dans le détail. L’Origine, Le Dessin, Dieu en personne, 3″ et Le Début de la fin.', q: 'Et si cette chambre était elle-même dans un livre posé sur cette étagère ?' }),
      { type: 'biblio', nom: 'Sur les planches', rangs: [['Ceux d’en bas', [37, 34, 13, 6, 14, 15]], ['Qui fabrique l’opinion', [11, 5, 26, 27, 31, 39, 17]], ['Patrons et parasites', [18, 19, 40, 44, 2, 24, 41]]] }],
  },

  // ───────────────────────── La musique
  'six-step': {
    intro: ['Dans les années 2000, j’ai eu ma période breakdance. Les battles de Junior, Step Up, les clips de T-Pain et Chris Brown… Rien qu’avec les premières secondes de Church, j’y suis.', 'Il y a des chansons que j’écoute encore debout. Je regarde Junior poser les mains au sol et je rembobine avant même qu’il ait fini.'],
    plus: ['Benji contre Junior', 'Années break', 'Samurai Champloo', 'Le confinement'],
    film: [['kX5frYTA42o', '6xpVbHFRtjU'], 'Benji contre Junior'],
    sections: [
      { type: 'projection', t: 'Benji contre Junior', s: 'Décembre 2001. Place de la Rotonde, Forum des Halles, Paris', p: 'Division Alpha contre Wanted Posse. Regarde les bras de Junior.', v: ['kX5frYTA42o', '6xpVbHFRtjU'], ordre: 'Lancer la battle' },
      { type: 'baladeur', nom: 'Dans mes oreilles' },
      { type: 'bac', nom: 'Le bac à disques' },
    ],
  },

  // ───────────────────────── Mangas et animés
  encre: {
    intro: ['C’était une chambre, dans un petit appart. J’y ai passé les quatorze premières années de ma vie. Un peu plus de quatorze autres se sont écoulées depuis, et je m’en souviens comme si c’était hier.', 'J’ai vu et lu des mangas et des animés pendant près de vingt ans. Et je continue.'],
    plus: ['Dorohedoro', 'Initial D', 'Hunter × Hunter', 'Vagabond'],
    sections: [
      { type: 'cases' },
      { type: 'etagere', nom: 'Toute l’étagère', rangs: [
        ['Gamin, devant la télé', ['+Olive et Tom', 'L’École des champions', 'Ken le survivant', 'Ranma ½', 'Beyblade', 'Yu-Gi-Oh!', 'Dragon Ball', '+Dragon Ball Z', 'Dragon Ball GT', 'Pokémon', 'Digimon', 'Hé Arnold !']],
        ['2002 à 2010', ['Slam Dunk', 'Eyeshield 21', '+Initial D', 'One Piece', 'Naruto', 'Naruto Shippuden', 'Bleach', 'B’t X', 'Beelzebub', 'Fullmetal Alchemist', '+Hunter × Hunter', 'InuYasha', 'Nicky Larson', 'GTO', '+Saint Seiya', 'Soul Eater', '+Yu Yu Hakusho', 'Foot 2 Rue', 'Saiyuki', 'Samurai Champloo', '+Cowboy Bebop']],
        ['Plus tard', ['Death Note', '+Gundam, Iron-Blooded Orphans', 'One Outs', 'L’Attaque des Titans', '+Kaiji', 'Vagabond', 'Gamaran', '+Dorohedoro']]] },
      f({ nom: 'Ceux qui ont leur place à part' },
        { t: 'Initial D', st: 'touge', s: 'De mes onze ou douze ans à mes vingt ans', p: 'Toute mon adolescence. La 86 de Takumi qui descend le col d’Akina sans renverser le gobelet d’eau. L’Impreza de Bunta. Et l’eurobeat à fond, M.O.V.E pour l’ouverture, Speedy Speed Boy pour la descente.', v: [['La3KtXTIKNs', 'M.O.V.E, Around the World'], ['6LtXVjOmvDY', 'Marko Polo, Speedy Speed Boy']] },
        { t: 'Hunter × Hunter', i: 'licence', s: 'Dans mon top 3', p: 'On croit partir pour une aventure de gamins avec une canne à pêche. Et puis on entre dans le palais.', son: [[5, 'In the Palace']], q: 'À quel moment Gon a-t-il arrêté d’être un enfant ?' },
        { t: 'Le Monster Trio', st: 'trio', s: 'One Piece, Naruto, Bleach', p: ['One Piece, du début à la fin. Naruto, puis Shippuden et le moment épique face à l’Akatsuki.', 'Et sans oublier Bleach. Aizen Sosuke et Urahara Kisuke, mes personnages préférés. Le Hueco Mundo, un de mes arcs préférés.'], son: [[14, 'Le thème d’Aizen']] },
        { t: 'Fullmetal Alchemist', st: 'cercle', s: 'L’échange équivalent', p: 'Le manga qui m’a le plus fait réfléchir.', q: 'Si tout obéit à l’échange équivalent, qu’est-ce que ça coûte, une vie ? Et qui fixe le prix ?' },
        { t: 'Cowboy Bebop', st: 'jazz', s: 'Mis en avant, toujours', p: 'Des chasseurs de primes sans un sou, un vaisseau qui tousse, un chien plus malin que l’équipage. Et Tank!, dès la première seconde.', v: [['Im0ThyRYmfE', 'The Seatbelts, Tank!']] },
        { t: 'GTO', st: 'tableau', s: 'Great Teacher Onizuka', p: 'Un ancien chef de bande devient prof. Il ne connaît pas le programme, mais il est le seul à demander aux élèves ce qui ne va pas.' },
        { t: 'Kaiji', st: 'pari', s: 'Jusqu’au bout de la dette', p: 'Un type endetté monte sur un bateau et joue sa vie à pierre-feuille-ciseaux. On entend battre le cœur à chaque carte retournée.', q: 'Qu’est-ce que tu mises quand tu n’as plus rien ?' },
        { t: 'Death Note', i: 'note', s: 'L contre Light', p: ['Light veut un monde sans criminels. Il commence par les coupables. Puis viennent ceux qui le cherchent, puis ceux qui le gênent.', 'En face, L défend la justice avec des méthodes qui n’en sont pas toujours. Aucun des deux ne supporte de perdre.'], q: ['Est-ce qu’une chose juste le reste si c’est un seul homme qui décide ?', 'Combien de noms avant que le tien mérite d’être dans le cahier ?', 'Et toi, si tu le trouvais par terre, tu l’ouvrirais ?'], son: [[2, 'Le thème de Ryuk'], [1, 'Le thème de Kira']] },
        { t: 'Gundam, Iron-Blooded Orphans', st: 'mecha', s: 'Un des meilleurs de tous les temps', p: 'Sur Mars, des enfants soldats se débarrassent des adultes et se choisissent une famille.' },
        { t: 'Saint Seiya, Yu Yu Hakusho', st: 'cosmos', s: 'Grosse mention, aux deux', p: 'Les Chevaliers du Zodiaque et l’armure qui se monte pièce par pièce. Yusuke, l’index pointé comme un revolver.' },
        { t: 'Ken le survivant', st: 'hokuto', s: 'La version française', p: 'Les doubleurs ont tout détourné. Un monde en ruine, des têtes qui explosent et des dialogues totalement absurdes, dont la fameuse technique aux couteaux.', v: [['yrfSqZoVW-c', 'Couteau de cuisine, couteau de salle à manger !'], ['1-I6606WRbM', 'Le doublage culte, épisode 31'], ['WpLov0xYnqk', 'Le générique français']] },
        { t: 'Foot 2 Rue', st: 'craie', s: 'Le générique', p: 'C’est Akhenaton qui rappe. Le même que sur L’École du micro d’argent.', v: [['Kf4csgEhMBs', 'Akhenaton, Street Football']] },
        { t: 'Dragon Ball Z', i: 'goku', s: 'Et Dragon Ball, et GT', p: 'Je pouvais reconnaître un dessin animé depuis la pièce d’à côté, rien qu’aux premières notes.' },
        { t: 'Hé Arnold !', i: 'arnold', s: 'Avant ça, la télé', p: 'Les décors de sa ville, et surtout sa chambre sous les toits, ont laissé des traces. Puis la PS1 et la Game Boy Advance.' },
        { t: 'Dorohedoro', i: 'masques', s: 'Aujourd’hui', p: 'Le genre de couverture qui me donne envie de sortir les marqueurs. Du vert acide, de la crasse, des détails partout. Et puis il y a l’anime. J’adore ce mélange de brutalité et d’humour complètement absurde.' })],
  },

  // ───────────────────────── Seattle, puis Boston
  impact: {
    intro: ['Mets le son à fond.'],
    plus: ['Legion of Boom', 'Un yard', 'La New G', 'Isaiah Thomas'],
    sections: [
      { type: 'projection', plein: true, t: 'Le son à fond', s: 'Saison 2011-2012', p: ['Kam Chancellor arrive à la draft de 2010, Richard Sherman à celle de 2011. Je tombe sur leurs highlights et je monte dans le wagon.', 'Voilà pourquoi j’ai commencé à suivre la NFL, et particulièrement les Seahawks.'], v: ['GXxaHPNJKy0', 'ySE_gIY3TEc', 'YGltoergFzA', 'vFPrJbCbKjc', 'Tgw0YWfTE2Y'] },
      { type: 'boom', t: 'Legion of Boom', joueurs: [
        { n: 31, t: 'Kam Chancellor', s: 'Bam Bam Kam', r: 'Strong safety. 5e tour, 2010', i: 'kamcri', p: 'L’instant juste avant le contact. Je cherche le 31 du regard et je regarde comment il a lu le jeu.', v: '4ceAXSpR_G8' },
        { n: 25, t: 'Richard Sherman', s: 'Sherm', r: 'Cornerback. 5e tour, 2011', i: 'tip', p: 'Sa main dévie la passe destinée à Crabtree, Malcolm Smith la récupère, et Seattle part au Super Bowl. Je pourrais encore te refaire l’interview.', v: 'JyfgSHNFN9I' },
        { n: 29, t: 'Earl Thomas III', r: 'Free safety. 1er tour, 2010', i: 'duo', p: 'Seul, tout au fond, à couvrir le terrain d’une ligne à l’autre.', v: '_voQA5w2P-4' },
        { n: 41, t: 'Byron Maxwell', r: 'Cornerback. 6e tour, 2011', p: 'De l’autre côté de Sherman. C’est là que tout le monde lançait, et c’est là qu’il arrachait les ballons.', v: 'XysLXak-650' },
        { n: 54, t: 'Bobby Wagner', s: 'BWagz', r: 'Linebacker. 2e tour, 2012', i: 'wagner', p: 'Le jeune du milieu. Il est partout, il ne rate personne.', v: 'xetloMIL-AI' }],
        attaque: [
          [3, 'Russell Wilson', 'QB', '3e tour, 2012', ['U94nA4Nf3wQ', 'LzRKzZuK1Pg'], 'Saison 2014'], [24, 'Marshawn Lynch', 'RB', 'Beast Mode', 'w2hOgbq2myA', 'Beast Quake'], [89, 'Doug Baldwin', 'WR', 'Jamais drafté'], [81, 'Golden Tate', 'WR', '2e tour, 2010'], [15, 'Jermaine Kearse', 'WR', 'Jamais drafté'], [11, 'Percy Harvin', 'WR', 'Arrivé en 2013'], [86, 'Zach Miller', 'TE', 'Arrivé en 2011']],
        v: ['vFPrJbCbKjc', 'RYWebkS2-aY'] },
      f({},
        { t: 'Super Bowl XLVIII', i: 'bague48', n: '43–8', s: 'Seattle / Denver, 2 février 2014', p: ['D’un côté, Peyton Manning et l’une des meilleures attaques de l’histoire. De l’autre, l’une des meilleures défenses. Première action, le ballon passe au-dessus de Manning. Safety.', 'Mon premier titre avec Seattle.'] }),
      { type: 'yard', t: 'Un yard' },
      { type: 'newgen', t: 'La New G', note: 'Douze ans après.', drafts: [
        ['2022', [[9, 'Kenneth Walker III', 'RB', '41e choix', 'walker', 'Un de mes joueurs favoris.'], [53, 'Boye Mafe', 'EDGE', '40e choix'], [27, 'Riq Woolen', 'CB', '153e choix']]],
        ['2023', [[21, 'Devon Witherspoon', 'CB', '5e choix', 'spoon', 'Dès que le ballon quitte la main du quarterback, je cherche le 21 dans le cadre.'], [11, 'Jaxon Smith-Njigba', 'WR', '20e choix', 'jsn', 'Pour moi, le numéro un. Devant Chase, Jefferson et Lamb.']]],
        ['2024', [[91, 'Byron Murphy II', 'DT', '16e choix', '', 'Phénomène absolu.']]],
        ['2025', [[3, 'Nick Emmanwori', 'S', '35e choix', 'emman', 'La révélation. Avec Julian Love en vétéran juste derrière lui, comme Jamal Adams l’avait été avant.']]]] },
      f({},
        { t: 'Super Bowl LX', i: 'bague60', n: '29–13', s: 'Seattle / New England, 8 février 2026', p: 'Encore les Patriots. Cette fois, personne n’a rien offert à personne. Kenneth Walker III repart avec le trophée de MVP.' },
        { t: 'JSN, saison 4', n: '1 734', st: 'encre', s: 'Yards à la réception, au 26 décembre 2026', p: 'Sur ce rythme, il finit autour de 1 965. Le record de Calvin Johnson, c’est 1 964, en 2012. Les stats parlent pour lui.' },
        { t: 'Ceux qui sont partis', st: 'vestiaire', s: 'Printemps 2026', p: 'Trois joueurs que j’ai vraiment appréciés. Je me demande encore à quoi ressemblerait cette défense avec Mafe dedans.', l: ['Kenneth Walker III, Kansas City', 'Boye Mafe, Cincinnati', 'Riq Woolen, Philadelphie'] }),
      { type: 'vert', t: 'Boston' },
      f({},
        { t: 'Isaiah Thomas', n: '4', st: 'parquet', s: 'Boston, 2015 à 2017', p: 'Marcus Smart, Avery Bradley, le jeune Jaylen Brown. Et le plus petit du terrain, mon joueur préféré. Son transfert à Cleveland m’a vraiment fait mal.' },
        { t: 'Jaylen Brown', i: 'masque', n: '4–1', s: 'Boston / Dallas, Finales NBA 2024', p: 'Tatum arrive, l’espoir revient. Une finale perdue contre les Warriors en 2022. Et deux ans plus tard, ils le prennent ensemble, ce titre. Brown est élu MVP des finales.' },
        { t: 'La rupture', i: 'sixers', s: 'Juillet 2026', p: 'Brown transféré aux 76ers. Deux de mes joueurs préférés en moins de dix ans. Mon cœur reste proche des C’s, mais je ne peux plus supporter cette équipe comme avant.', q: 'Est-ce que je supporte les couleurs d’une ville ou les joueurs qui me les ont fait aimer ?' })],
  },

  // ───────────────────────── Les animaux, les gens
  foule: {
    intro: ['Tout petit, c’étaient les animaux. Comment ils vivent, comment ils se parlent, comment ils se supportent.', 'De fil en aiguille, je suis arrivé aux humains.'],
    plus: ['Les primates', 'Frans de Waal', 'Raymond Depardon', 'David Graeber'],
    sections: [
      { type: 'echelle', mots: ['Biologie', 'Anthropologie', 'Éthologie', 'Sociologie', 'Psychologie'] },
      { type: 'primates', nom: 'Les primates' },
      f({ nom: 'Du singe au groupe, du groupe au pouvoir' },
        { t: 'Frans de Waal', i: 'polaroid', s: 'Éthologie', p: 'J’ai lu presque tout Frans de Waal. Il me suffit pourtant de revoir Mama reconnaître Jan van Hooff pour retrouver la question de départ.', v: [['INa-oOAexno', 'Mama et Jan van Hooff']], q: 'Qu’est-ce qu’on reconnaît chez les autres animaux, et qu’est-ce qu’on préfère ne pas y voir ?' },
        { t: 'Pierre Clastres', i: 'clastres', s: 'Anthropologie', p: 'Il part vivre chez les Guayaki, puis chez les Guarani, au Paraguay. Il en revient avec l’idée que ces sociétés n’ont pas oublié d’inventer l’État. Elles s’en protègent.', v: [['vZkNMtlDis0', 'Pierre Clastres, voix singulière. Archives INA et France Culture']], q: 'Comment un groupe s’organise-t-il pour empêcher quelqu’un de prendre le pouvoir sur les autres ?' },
        { t: 'Marshall Sahlins', st: 'abondance', s: 'Âge de pierre, âge d’abondance', p: 'Et si les chasseurs-cueilleurs n’étaient pas pauvres, mais simplement satisfaits de peu ?' },
        { t: 'James C. Scott', st: 'cadastre', s: 'Zomia, L’Œil de l’État', p: 'Des montagnes entières peuplées de gens qui ont choisi de ne pas être gouvernés.' },
        { t: 'David Graeber', st: 'dette', s: 'Dette, 5 000 ans d’histoire', p: 'Il prend une question qu’on croit réglée et la retourne. Marcel Mauss n’est jamais loin.', q: 'Qu’est-ce que je dois à quelqu’un quand j’accepte un cadeau ?' },
        { t: 'Fouloscopie', st: 'foule', s: 'Mehdi Moussaïd, la science des foules', p: 'Un chercheur qui explique les embouteillages de piétons et les mouvements de foule, sur YouTube.', lien: ['https://www.youtube.com/@Fouloscopie', 'Voir la chaîne'], q: 'Comment une foule trouve-t-elle son chemin sans se concerter ?' },
        { t: 'Raymond Depardon', i: 'depardon-tournage', s: 'Profils paysans', p: 'Il pose sa caméra dans une cuisine et il attend. Quand celui qui filme accepte de se taire, le silence change de sens.', im: [['film90', 'Profils paysans', 'Raymond Depardon'], ['film93', 'Profils paysans', 'Raymond Depardon'], ['film45', 'Délits flagrants', 'Raymond Depardon']], q: 'Combien de temps je laisse à quelqu’un pour qu’il puisse répondre avec ses mots ?' }),
      { type: 'biblio', nom: 'La bibliothèque', note: 'Clique sur un livre.', rangs: [['Les singes, et nous', [36, 8, 21, 43, 28, 30]], ['Sans État', [33, 4, 45, 16, 20, 23, 7]], ['L’entraide, la dette', [9, 38, 29, 3, 1, 10, 0, 32]], ['Pirates et mutins', [12, 35, 22, 25]]] }],
  },

  // ───────────────────────── L'herbier graphique
  herbier: {
    intro: ['Mon herbier graphique, commencé en 2015. Peinture, sculpture, graphisme, photographie, rue : toutes ces images ont laissé une trace.', 'Et puis il y a les gens. Ceux qui m’inspirent, ceux qui m’ont appris à regarder.'],
    plus: ['Les visages', '2015-2016', 'Le Hall of Fame', 'Les photographes'],
    sections: [
      { type: 'visages', nom: 'Les visages' },
      { type: 'annees', nom: 'Année par année' },
      { type: 'fame', nom: 'Le Hall of Fame' },
      { type: 'chable' },
      { type: 'photographes', nom: 'Les photographes' },
      { type: 'argentique', nom: 'Argentique' },
      { type: 'blocs', quoi: 'relationnel', nom: 'L’art qui sert à quelqu’un', note: 'Art relationnel et artistes utilitaires.' },
      { type: 'blocs', quoi: 'architectes', nom: 'Les architectes' },
      { type: 'colle', nom: 'Vu, gardé' }],
  },
}

// ───────────────────────── Dans mes oreilles. [numéro du mp3 ou id YouTube ou rien, titre, artiste]
export const PERIODES = [
  { t: 'Années break', an: '2006', a: 'walkman', age: '10 ans', c: '#ff5a12', i: 'v-break', p: 'Un Walkman dans la poche, encore. Step Up, Chris Brown, et le sol du salon.', l: [[12, 'Church', 'T-Pain'], [33, 'Gimme That (Remix)', 'Chris Brown, Lil Wayne'], [0, 'Breathe', 'Blu Cantrell, Sean Paul'], [7, 'Work It', 'Missy Elliott'], [11, 'Crank That', 'Soulja Boy'], [3, 'Low', 'Flo Rida, T-Pain']] },
  { t: 'Samurai Champloo', an: '2007', a: 'walkman', age: '10-11 ans', c: '#c2ff00', i: 'v-champloo', p: 'Nujabes arrive par un dessin animé. Je ne sais pas encore son nom.', l: [[30, 'Shiki No Uta', 'Samurai Champloo']] },
  { t: 'Les cassettes d’avant moi', an: '90’s', a: 'walkman', age: '', c: '#e3202b', i: 'v-iam', p: 'Demain, c’est loin sur la face A. Petit frère au verso. Juste à côté, Opéra Puccino.', l: [[44, 'Demain, c’est loin', 'IAM'], [45, 'Petit frère', 'IAM'], [51, 'L’enfant seul', 'Oxmo Puccino'], [52, 'Peu de gens le savent', 'Oxmo Puccino'], [49, 'Shook Ones, Pt. II', 'Mobb Deep'], [20, 'Mathematics', 'Mos Def'], [21, 'I’m Leaving', 'Mos Def'], [27, 'When I B on tha Mic', 'Rakim']] },
  { t: 'Toute la discographie', an: '2010', a: 'mp3', age: '13-14 ans', c: '#1ecbe1', i: 'v-nujabes', p: 'Nostalgique de Champloo, je le reprends en japonais. Et là je remonte tout Nujabes, puis J Dilla, Uyama Hiroto, Nomak, DJ Okawari.', l: [[23, 'Feather', 'Nujabes'], [24, 'Luv(sic)', 'Nujabes, Shing02'], [25, 'Reflection Eternal', 'Nujabes']] },
  { t: 'En boucle', an: '2011', a: 'mp3', age: '', c: '#f1e7d3', p: 'Le baladeur tient dans la main et la batterie tient trois jours.', l: [[36, 'Lose Yourself', 'Eminem'], [37, 'Mockingbird', 'Eminem'], [38, 'Stan (version courte)', 'Eminem, Dido'], [15, '1992', 'Rejjie Snow']] },
  { t: 'Stupeflip', an: '2012', a: 'mp3', age: 'Jusqu’en 2016', c: '#a24bff', i: 'v-stup', p: 'Stupeflip vite !!!, Petite curiosité… et ce remix avec NTM. Ça ne rentre dans aucune autre case.', l: [[53, '4 My Stup', 'Stupeflip, NTM']] },
  { t: 'La vague Dougie', an: '2013', a: 'mp3', age: 'Jusqu’en 2015', c: '#ffd400', p: 'Chris Brown revient. Et puis surtout Young Thug, Migos, Gucci Mane, Bobby Shmurda, Kodak Black.', l: [['j1cR-AW3Zf0', 'Stoner', 'Young Thug'], [13, 'Up Down (Do This All Day)', 'T-Pain, B.o.B']] },
  { t: 'Metro Boomin', an: '2016', a: 'mp3', age: 'Jusqu’en 2018', c: '#ff3b2a', p: 'La découverte d’un univers incroyable. 21 Savage d’abord, Lil Baby et Gunna dans la foulée.', l: [[31, 'ASMR', '21 Savage']] },
  { t: 'Canoga Park', an: '2016', a: 'mp3', age: 'Jusqu’en 2019', c: '#ff9ac4', i: 'v-canoga', p: 'Gyyps et Felly. À force de remettre Canoga Park, j’ai fini par avoir la nostalgie d’un endroit à travers un morceau.', l: [[32, 'Canoga Park', 'Gyyps, Felly'], ['E1R6eCYZ5cc', 'Desert Eagle', 'Felly'], ['XGMeuVwLVyk', 'Gorilla', 'Felly, Gyyps']] },
  { t: 'Le confinement', an: '2020', a: 'mp3', age: '24 ans', c: '#ff2e7e', i: 'v-disiz', p: 'On a tous un peu perdu nos repères. J’ai toujours zéro réseau social, et je passe des heures à écouter Disiz, Nekfeu, Alpha Wann, Doums et Deen Burbigo.', l: [[17, 'Compliqué', 'Disiz'], [22, 'Malevil', 'Nekfeu'], [34, 'Tu rêves', 'Deen Burbigo, Nekfeu'], [18, 'Notting Hill', 'DJ Elite, Doums'], [35, 'Ce soir', 'Doums, Nekfeu'], [47, 'Mary Jane', 'Night Lovell'], [8, 'Jamie’s Sin', 'Night Lovell'], [9, 'Your Luv', 'Night Lovell']] },
  { t: 'Côté Londres', an: '2021', a: 'mp3', age: 'Et depuis', c: '#4f74ff', p: 'French The Kid, Pa Salieu, Skepta, Fred again..', l: [[41, 'Can’t Feel My Face', 'French The Kid'], [42, 'Remedy', 'French The Kid'], [43, 'Thrill', 'French The Kid'], [26, 'Belly', 'Pa Salieu'], [19, 'Made of Gold', 'Ibeyi, Pa Salieu'], [39, 'adore u', 'Fred again.., Obongjayar'], [40, 'Victory Lap', 'Fred again.., Skepta, PlaqueBoyMax']] },
  { t: 'Sevran B', an: '2025', a: 'mp3', age: '', c: '#16e08a', i: 'v-maes', p: 'Maes. Puis le dancehall, avec Kybba et Ryan Castro.', l: [[6, 'Sevran B', 'Maes'], [46, 'Galactic', 'Maes'], [16, 'Ba Ba Bad', 'Kybba, Sean Paul, Busy Signal'], [29, 'Sanka', 'Ryan Castro, Dongo'], [28, 'Bombastik', 'Ryan Castro, Blaiz Fayah, Tribal Kush']] },
  { t: 'Hors du temps', an: '∞', a: 'mp3', age: '', c: '#b9ada0', p: 'Pour quand il faut du calme.', l: [[10, 'Zina', 'Raïna Raï'], [50, 'Lacrimosa', 'Mozart'], [48, 'Miserere mei, Deus', 'Allegri, Tenebrae']] },
]
