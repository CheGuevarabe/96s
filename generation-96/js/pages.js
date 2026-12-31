// Ce qu'on trouve quand on ouvre une pièce. Les textes viennent de la Chambre 96.
// t : titre, s : précision, p : texte, q : question, n : score, l : liste, i : photo (dossier photo/)
export default {
  lumiere: {
    intro: ['Mon rêve, c’est de traverser l’Europe puis les États-Unis pour visiter une à une les salles où Turrell a exposé. Je me demande combien de temps je resterais dans la première.', 'Ce qui me fascine, c’est le moment où je ne sais plus si je regarde un mur éclairé ou une ouverture sur le ciel. Je voudrais voir mes yeux s’habituer à la couleur. Puis sortir et regarder la rue.'],
    nom: 'Mes Turrell Cases', coche: true, galerie: ['neon', 'violet', 'rose', 'jaune', 'vert', 'bleu'],
    fiches: [['Skyspace Lech', 'Oberlech, Autriche'], ['As Seen Below', 'ARoS, Aarhus, Danemark'], ['Meeting', 'MoMA PS1, New York'], ['C.A.V.U.', 'MASS MoCA, Massachusetts'], ['The Way of Color', 'Crystal Bridges, Arkansas'], ['Green Mountain Falls Skyspace', 'Colorado'], ['Light of the Presence', 'Aspen, Colorado'], ['Three Gems', 'de Young, San Francisco'], ['Stone Sky', 'Napa Valley, Californie'], ['Akhob', 'Las Vegas, Nevada']].map(([t, s]) => ({ t, s })),
  },
  rivage: {
    intro: ['Il y a les courses, les coups de feu. Et puis deux hommes qui se mettent à jouer sur une plage. Ce sont ces moments-là que j’attends. Kitano, pour moi, c’est le patron.'],
    nom: 'Trois films de Takeshi Kitano',
    fiches: [
      { t: 'Sonatine', i: 'sonatine', s: '1993', p: 'Des yakuzas attendent sur une plage d’Okinawa. Ils inventent des jeux, creusent des trous dans le sable. On finirait presque par oublier pourquoi ils se cachent. C’est le film que je montrerais en premier pour expliquer mon amour de Kitano.', q: 'À quel moment un jeu devient-il une menace ?' },
      { t: 'Hana-bi', i: 'cerf', s: '1997', p: 'Je pense aux peintures de Horibe. Un tournesol à la place de la tête d’un animal. Au milieu de cette histoire de dette, de maladie et de violence, Kitano laisse le temps de regarder des fleurs.', q: 'Qu’est-ce qu’on peut encore offrir quand on n’a plus les mots ?' },
      { t: 'L’Été de Kikujiro', i: 'peche', s: '1999', p: 'Un gamin cherche sa mère et on lui colle un adulte encore plus sale gosse que lui. Ce que je garde du voyage, ce sont tous les détours que fait Kikujiro pour redonner le sourire à Masao.', q: 'Lequel des deux accompagne l’autre ?' }],
  },
  rembobine: {
    intro: ['Quand je regarde Aftersun, j’ai envie de mettre la vidéo sur pause. De revenir quelques secondes en arrière. De chercher dans un visage, au bord du cadre, ce que je n’ai pas vu la première fois.', 'J’aime le grain très présent, les blancs brûlés, une mise au point qui hésite. Je retrouve ce plaisir dans les vieilles vidéos de skate, quand la personne qui filme manque de tomber elle aussi.'],
    nom: 'Les étés sur bande',
    fiches: [
      { t: 'Aftersun', i: 'piscine', s: 'Charlotte Wells', p: 'On peut revoir une cassette cent fois sans y trouver la réponse à une question qu’on n’a jamais posée. C’est le film que je glisserais dans ce caméscope.' },
      { t: 'Conte d’été', i: 'conte', s: 'Éric Rohmer', p: 'Il y a quelque chose d’assez drôle à regarder quelqu’un passer toutes ses vacances à expliquer pourquoi il ne peut pas choisir. C’est peut-être pour ça que j’aime autant Conte d’été. Gaspard promet la même escapade à plusieurs filles. Moi, j’attends surtout qu’il retrouve Margot pour lui raconter comment il s’est encore mis dans le pétrin.', q: 'Et si on restait encore une journée ?' },
      { t: 'Le Rayon vert', i: 'plage', s: 'Éric Rohmer', p: 'Tout le monde a une idée de ce que Delphine devrait faire de ses vacances. À force de l’entendre se justifier, j’ai envie de m’asseoir à côté d’elle et de la laisser tranquille.' },
      { t: 'L’Île au trésor', i: 'abordage', s: 'Guillaume Brac, avec À l’abordage', p: 'Dans un camping ou sur une base de loisirs, qui a vraiment les moyens de partir en vacances ? Je pense à tout ce qu’une simple serviette posée à côté d’une autre peut raconter des classes sociales.' },
      { t: 'Mid90s', i: 'bande', s: 'À ras du bitume', p: 'Dans les vidéos de skate, je regarde aussi celui qui tient la caméra. Il faut suivre la vitesse de l’autre, savoir où il va atterrir et espérer que cette fois, ça passe. J’aime autant le bruit des roues que la musique par-dessus.' }],
  },
  mur: {
    intro: ['Je suis né en 1996. Si je pouvais garder une pièce de mon enfance, j’y mettrais le tapis avec les routes, les petites voitures et la lumière de fin de journée qui tombe sur l’écran de la télé.', 'Cette chambre a continué à se remplir. On y croise des choses que j’écoutais à treize ans, des livres qui m’ont fait changer d’avis et des images que je cherche encore à comprendre.'],
    mur: true, nom: 'La bibliothèque',
    fiches: [
      { t: 'Le Petit Prince', i: 'prince', s: 'Romans', p: 'À treize ou quatorze ans, Paulo Coelho m’a donné le goût de lire. Camus a suivi. Et s’il fallait en garder un seul, ce serait encore Le Petit Prince d’Antoine de Saint-Exupéry.', q: 'Quelle phrase de mon adolescence est encore là aujourd’hui ?' },
      { t: 'Martin Eden', i: 'orwell', s: 'Regarder les gens en face', p: 'Jack London, Martin Eden et Le Peuple d’en bas. George Orwell, Dans la dèche à Paris et à Londres et Le Quai de Wigan. James Agee et Walker Evans, Louons maintenant les grands hommes. Quand je vois les portraits de Depardon, je pense à ces livres.', q: 'Comment raconter la pauvreté sans parler à la place des gens ?' },
      { t: 'Fight Club', i: 'fight', s: 'Chuck Palahniuk', p: 'J’ai pris une claque deux fois. Au cinéma avec David Fincher, puis en lisant Chuck Palahniuk. Choke et Survivant ont suivi. Des types qui m’expliquent très calmement comment ils se sont mis dans la pire situation possible.' },
      { t: 'La Chute', s: 'Ceux que je garde à portée de main', p: 'La Chute de Camus, Le Rouge et le Noir de Stendhal, Voyage au bout de la nuit de Céline, Bonjour tristesse de Françoise Sagan. Et Atticus Finch, dans Ne tirez pas sur l’oiseau moqueur de Harper Lee.' },
      { t: 'L’Origine', i: 'chambre', s: 'Marc-Antoine Mathieu', p: 'Le détail dans le détail. L’Origine, Le Dessin, Dieu en personne, 3″ et Le Début de la fin.', q: 'Et si cette chambre était elle-même dans un livre posé sur cette étagère ?' }],
  },
  'six-step': {
    intro: ['Dans les années 2000, j’ai eu ma période breakdance. Les battles de Junior, Step Up, les clips de T-Pain et Chris Brown… Rien qu’avec les premières secondes de Church, j’y suis.', 'Il y a des chansons que j’écoute encore debout. Je regarde Junior poser les mains au sol et je rembobine avant même qu’il ait fini.'],
    nom: 'Le Walkman, année par année',
    fiches: [
      { t: 'Années break', i: 'v-break', n: '2000', s: 'T-Pain, Missy Elliott, Soulja Boy', p: 'Gimme That de Chris Brown, Akon, 50 Cent, Step Up et les battles de Junior.', l: ['Church', 'Low', 'Work It', 'Crank That', 'Breathe'] },
      { t: 'L’École du micro d’argent', i: 'v-iam', n: '90', s: 'IAM', p: 'Demain, c’est loin sur la face A. Petit frère au verso. Juste à côté, Opéra Puccino d’Oxmo Puccino.', l: ['Demain, c’est loin', 'Petit frère', 'L’enfant seul', 'Shook Ones, Pt. II', 'Mathematics'] },
      { t: 'Stupeflip', i: 'v-stup', n: '2012', s: 'Jusqu’en 2016', p: 'Stupeflip vite !!!, Petite curiosité… et ce remix avec NTM. Je n’arrive pas à faire rentrer ces années-là dans une cassette de rap comme les autres.', l: ['4 My Stup'] },
      { t: 'De Londres à L.A.', i: 'v-canoga', n: '2015', s: '19–24 ans', p: 'Entre mes dix-neuf et mes vingt-quatre ans, il y a 21 Savage et Young Thug. Et puis il y a Gyyps et Felly. À force de remettre Canoga Park, j’ai fini par avoir la nostalgie d’un endroit à travers un morceau.', l: ['Canoga Park', 'ASMR', 'adore u', 'Made of Gold', 'Belly'] },
      { t: 'Pacifique', i: 'v-disiz', n: '2020', s: 'Disiz, 24–26 ans', p: 'Dans Pacifique de Disiz, il y a deux morceaux que je ne range pas au même endroit. La Fille de la piscine me rend nostalgique. Dans Compliqué, c’est moi que je reconnais.', l: ['Compliqué', 'Malevil', 'Tu rêves', 'Notting Hill', 'Mary Jane'] },
      { t: 'Sevran B', i: 'v-maes', n: '2025', s: 'Maes, vers 27 ans', p: 'Vers mes vingt-sept ans, Sevran B et Galactic de Maes tournent en boucle. Puis j’arrive à Ryan Castro et Kybba. Mon Walkman a depuis longtemps cédé sa place, mais je remets toujours le même morceau.', l: ['Sevran B', 'Galactic', 'Ba Ba Bad', 'Sanka', 'Bombastik'] },
      { t: 'Samurai Champloo', i: 'v-nujabes', n: '♫', s: 'Nujabes', p: 'Mugen bouge comme s’il dansait sur le bitume. Jin économise chaque geste. J’ai longtemps pensé à ces deux manières de se battre. Entre eux, il y a un endroit où mes années breakdance, les sabres et les disques de Nujabes se rencontrent.', l: ['Feather', 'Luv(sic)', 'Reflection Eternal', 'Shiki No Uta'] }],
  },
  encre: {
    intro: ['Dorohedoro, c’est le genre de couverture qui me donne envie de sortir les marqueurs. Du vert acide, de la crasse, des détails partout. Et puis il y a l’anime. J’adore ce mélange de brutalité et d’humour complètement absurde.'],
    nom: 'La mangathèque',
    fiches: [
      { t: 'Fullmetal Alchemist', s: 'L’échange équivalent', p: 'Le manga qui m’a le plus fait réfléchir.', q: 'Si tout obéit à l’échange équivalent, qu’est-ce que ça coûte, une vie ? Et qui fixe le prix ?' },
      { t: 'Death Note', i: 'note', s: 'et Bleach', p: 'Le duel entre L et Light Yagami, Ryuk et son thème. Dans Bleach, je reviens à Aizen, mon antagoniste préféré, et à Kisuke Urahara. Leurs musiques ont leur propre rayon de bandes originales.' },
      { t: 'Hunter × Hunter', i: 'licence', s: 'Les longues traversées', p: 'Hunter × Hunter et One Piece. Pour les sabres, je garde deux noms en tête, Miyamoto Musashi dans Vagabond et Iori Sengoku dans Gamaran.' },
      { t: 'Hé Arnold !', i: 'arnold', s: 'Avant ça, la télé', p: 'Hé Arnold ! et Dragon Ball Z. Les décors de la ville d’Arnold, surtout sa chambre sous les toits, ont laissé des traces. Puis la PS1 et la Game Boy Advance. Je pouvais reconnaître un dessin animé depuis la pièce d’à côté, rien qu’aux premières notes.' }],
  },
  impact: {
    intro: ['Je suis les Seahawks depuis 2011. À force de regarder Seattle, le bleu nuit et le vert fluo ont fini par se retrouver partout. Même sur les murs de cette chambre.', 'La Legion of Boom. Au départ, je regardais des matchs. Quinze ans plus tard, sans même y réfléchir, je travaille encore avec ces deux couleurs.'],
    nom: 'Le vestiaire',
    fiches: [
      { t: 'Kam Chancellor', i: 'kam', n: '31', s: 'Legion of Boom', p: 'Kam et Sherman, voilà pourquoi j’ai continué à regarder la NFL. C’est l’instant juste avant le contact que j’aime revoir. Je rembobine, je cherche le n° 31 du regard et je regarde comment il a lu le jeu.' },
      { t: 'Richard Sherman', i: 'tip', n: '25', s: 'U Mad Bro ?', p: 'La main de Sherman qui dévie la passe destinée à Crabtree, Malcolm Smith qui la récupère… Seattle part au Super Bowl. Et quelques instants plus tard, Erin Andrews lui tend le micro. Je pourrais encore te refaire l’interview.' },
      { t: 'Super Bowl XLVIII', i: 'bague48', n: '43–8', s: 'Seattle / Denver, 2014', p: 'Mon premier titre avec Seattle. La Legion of Boom face à Peyton Manning, et cette sensation que le match pouvait basculer sur chaque ballon touché par la défense.' },
      { t: 'Devon Witherspoon', i: 'spoon', n: '21', s: 'Seattle, New Gen', p: 'Spoon. Je reconnais ce plaisir que j’avais avec Kam et Sherman. Dès que le ballon quitte la main du quarterback, je cherche le 21 dans le cadre.' },
      { t: 'Super Bowl LX', i: 'bague60', n: '29–13', s: 'Seattle / New England, 2026', p: 'Douze ans après le premier titre, cette défense me fait toujours autant vibrer. Et cette fois, c’est Kenneth Walker III qui repart avec le trophée de MVP.' },
      { t: 'Jaylen Brown', i: 'brown', n: '4–1', s: 'Boston / Dallas, Finales NBA 2024', p: 'Quand Isaiah Thomas est parti à Cleveland, ça m’a vraiment fait mal. Je me suis demandé si j’allais continuer à suivre Boston. Et puis il y avait ce gamin, Jaylen Brown.', q: 'Est-ce que je supporte les couleurs d’une ville ou les joueurs qui me les ont fait aimer ?' }],
  },
  foule: {
    intro: ['Aujourd’hui, je travaille en éducation permanente au CIEP Brabant wallon. J’organise des ateliers et des ciné-débats. Mon moment préféré, c’est quand quelqu’un raconte une expérience qui change la façon dont tout le groupe regardait le film.', 'À mon tour de choisir le film, d’installer les chaises et de demander aux gens ce qu’ils viennent de voir. J’apprends autant en les écoutant qu’en préparant la séance.'],
    nom: 'Du singe au groupe, du groupe au pouvoir',
    fiches: [
      { t: 'Raymond Depardon', i: 'appareil', s: 'Profils paysans', p: 'Profils paysans a changé ma façon de regarder un documentaire. Quand celui qui filme accepte de se taire, le silence change de sens. J’y repense en animation quand j’ai envie de reformuler trop vite la réponse de quelqu’un.', q: 'Combien de temps je laisse à quelqu’un pour qu’il puisse répondre avec ses mots ?' },
      { t: 'Frans de Waal', i: 'polaroid', s: 'Éthologie', p: 'J’ai lu presque tout Frans de Waal. Il me suffit pourtant de revoir Mama reconnaître Jan van Hooff pour retrouver la question de départ.', q: 'Qu’est-ce qu’on reconnaît chez les autres animaux, et qu’est-ce qu’on préfère ne pas y voir ?' },
      { t: 'Marcel Mauss', s: 'Du don à l’échange', p: 'Marcel Mauss m’amène à me demander ce que je dois à quelqu’un quand j’accepte un cadeau.', q: 'Est-ce qu’on rend jamais exactement ce qu’on a reçu ?' },
      { t: 'Pierre Clastres', i: 'clastres', s: 'James C. Scott, David Graeber', q: 'Comment un groupe s’organise-t-il pour empêcher quelqu’un de prendre le pouvoir sur les autres ?' },
      { t: 'Mehdi Moussaïd', s: 'La science des foules', q: 'Comment une foule trouve-t-elle son chemin sans se concerter ?' },
      { t: 'Jacques Rancière', s: 'Ivan Illich, A. S. Neill, Noam Chomsky', q: 'Quand est-ce que celui qui explique empêche l’autre de découvrir ?' },
      { t: 'Trivières', i: 'hi8', s: 'Été 2027', p: 'Pour filmer les gens de Trivières. Projet documentaire indépendant.' }],
  },
}
