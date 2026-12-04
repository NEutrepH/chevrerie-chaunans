// Le troupeau. Prénoms et caractères PROVISOIRES : à remplacer par les vrais.
// robe : chamoisee, blanche, noire, couclair, poitevine, rousse, pie

const LISTE = [
  ['Noisette', 'chamoisee'], ['Praline', 'chamoisee'], ['Capucine', 'blanche'], ['Réglisse', 'noire'],
  ['Biscotte', 'rousse'], ['Pâquerette', 'blanche'], ['Brindille', 'chamoisee'], ['Cannelle', 'chamoisee'],
  ['Mirabelle', 'couclair'], ['Olga', 'poitevine'], ['Myrtille', 'noire'], ['Clochette', 'blanche'],
  ['Paprika', 'rousse'], ['Bergamote', 'chamoisee'], ['Églantine', 'pie'], ['Caramel', 'chamoisee'],
  ['Violette', 'couclair'], ['Suzette', 'chamoisee'], ['Figue', 'noire'], ['Hermine', 'blanche'],
  ['Tartine', 'chamoisee'], ['Câline', 'pie'], ['Prune', 'poitevine'], ['Gaufrette', 'chamoisee'],
  ['Opaline', 'blanche'], ['Cerise', 'rousse'], ['Margot', 'chamoisee'], ['Nougat', 'couclair'],
  ['Jonquille', 'chamoisee'], ['Mélisse', 'blanche'], ['Pépite', 'chamoisee'], ['Rhubarbe', 'poitevine'],
  ['Lulu', 'pie'], ['Dragée', 'blanche'], ['Fleurette', 'chamoisee'], ['Sauge', 'couclair'],
  ['Zélie', 'chamoisee'], ['Ursule', 'noire'], ['Bichette', 'chamoisee'], ['Vanille', 'blanche'],
  ['Chipie', 'chamoisee'], ['Iris', 'couclair'], ['Olive', 'poitevine'], ['Galette', 'chamoisee'],
  ['Tulipe', 'blanche'], ['Framboise', 'chamoisee'], ['Lavande', 'couclair'], ['Mistinguette', 'chamoisee'],
  ['Rosalie', 'noire'], ['Babette', 'chamoisee'],
];

const CARACTERES = [
  'La cheffe. Personne ne passe avant elle à la traite.',
  'Curieuse de tout, surtout des poches des visiteurs.',
  'Toujours la première au portail le matin.',
  'Discrète, mais elle ne rate jamais une caresse.',
  'Elle grimpe partout, même sur le tas de bois.',
  'La plus bavarde du troupeau.',
  'Calme, patiente, un peu philosophe.',
  'Elle reconnaît le bruit de la voiture d’Anne-Pia.',
  'Spécialiste des évasions par la clôture.',
  'Elle dort toujours au même endroit, près de la porte.',
  'Gourmande, et pas du tout discrète à ce sujet.',
  'Douce avec les chevreaux des autres.',
  'Elle boude quand il pleut.',
  'La plus rapide quand on secoue le seau.',
  'Elle suit Anne-Pia comme un chien.',
  'Un peu peureuse, très affectueuse.',
  'Elle mâchouille les lacets. Vous êtes prévenus.',
  'Elle a sa butte à elle, au milieu du pré.',
  'Sage pendant la traite, infernale après.',
  'La doyenne, respectée de toutes.',
  'Elle adore qu’on lui gratte le front.',
  'Toujours là où il ne faut pas.',
  'Elle fait la sieste au soleil, tous les jours à la même heure.',
  'Bonne vivante et bonne laitière.',
  'Elle se croit plus grande qu’elle n’est.',
];

const PECHES = [
  'les feuilles de noisetier', 'les ronces, épines comprises', 'les épluchures de pomme', 'les branches de sapin',
  'le trèfle du pré du bas', 'les pommes tombées', 'la pierre à sel', 'les feuilles de frêne',
  'les fleurs de pissenlit', 'l’écorce des jeunes arbres', 'les fanes de carottes', 'le foin du haut de la botte',
  'les caresses sous le menton', 'les chardons', 'les boutons de manteau', 'les orties fanées',
  'les feuilles de saule', 'la luzerne', 'les pousses de bouleau', 'les feuilles mortes de l’automne',
];

export const TROUPEAU = LISTE.map(([nom, robe], i) => ({
  nom,
  robe,
  numero: String(i + 1).padStart(2, '0'),
  naissance: 2018 + ((i * 3) % 8),
  cornes: i % 3 === 0,
  barbe: i % 4 !== 1,
  pampilles: i % 5 === 2,
  caractere: CARACTERES[i % CARACTERES.length],
  peche: PECHES[(i * 7) % PECHES.length],
}));
