// Tout ce qui peut changer sans toucher au reste du site est ici.

export const CONFIG = {
  ferme: 'Chèvrerie de Chaunans',
  fromagere: 'Anne-Pia Hornez',

  telephone: '06 12 32 79 06',
  telephoneLien: '+33612327906',
  email: 'annepiahornez@gmail.com',

  adresse: { lieu: 'Chaunans', codePostal: '25270', commune: 'Gevresin', departement: 'Doubs' },
  // Centre du village de Gevresin. À remplacer par le point exact de la ferme.
  gps: { lat: 46.968056, lng: 6.042778, texte: '46° 58′ 05″ N, 6° 02′ 34″ E', altitude: 674 },

  // Horaires de la boutique, qui sont aussi les créneaux de retrait. PROVISOIRES.
  // jour : 0 = dimanche, 1 = lundi … 3 = mercredi … 6 = samedi
  horaires: [
    { jour: 3, de: '17:00', a: '19:00' },
    { jour: 6, de: '09:30', a: '12:00' },
  ],
  premiersFromages: 'février 2027',

  // Adresse de l'Apps Script Google (voir README). Vide = mode démo : rien n'est envoyé.
  apiUrl: '',

  // Mettre false pour retirer un élément du site.
  options: {
    intro: true, // l'écran « le lait monte » à la première visite
    visites: true, // la section Visites et son formulaire
    compteurTroupeau: true, // « vous en avez salué 12 sur 50 »
    apercu: true, // bandeau « Aperçu du site » : mettre false pour la vraie mise en ligne
  },

  // Visites de la ferme. PROVISOIRE.
  visites: {
    jours: [3, 6],
    heure: '15:00',
    duree: '1 h 30',
    debut: { mois: 4, jour: 1 },
    fin: { mois: 10, jour: 31 },
    tarifs: '8 € par adulte, 4 € par enfant, gratuit avant 3 ans',
    groupeMax: 12,
  },

  // Mode démo seulement. Ajouter ?saison=avant à l'adresse pour voir l'avant-saison.
  demoOuvert: true,
};
