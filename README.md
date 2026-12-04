# Chèvrerie de Chaunans

Le site de la chèvrerie d'Anne-Pia à Gevresin (Doubs) : la ferme, le troupeau, la fromagerie, la réservation des fromages et des savons, les visites.

## Lancer le site sur l'ordinateur

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:5190. Pour voir l'avant-saison (liste d'attente au lieu des réservations) : http://localhost:5190/?saison=avant

Tant que `apiUrl` est vide dans `src/config.js`, le site est en **mode démo** : les réservations marchent à l'écran mais rien n'est envoyé.

## Ce qui est provisoire (à remplacer avant la mise en ligne)

| Quoi | Où |
| --- | --- |
| L'histoire d'Anne-Pia (inventée, à lui faire relire) | `index.html`, section « L'histoire » |
| Les 50 prénoms, robes et caractères des chèvres | `src/data/troupeau.js` |
| Les fromages, savons, descriptions et prix | `src/data/produits.js` et l'onglet Stock du Google Sheet |
| Les horaires de la boutique (= créneaux de retrait) | `src/config.js`, `horaires` |
| Les visites : jours, heure, tarifs, saison | `src/config.js`, `visites` |
| Le point GPS (centre du village pour l'instant) | `src/config.js`, `gps` |
| Le logo (sceau provisoire) | `index.html`, symbole `#sceau`, et `public/favicon.svg` |
| SIRET et hébergeur | `mentions-legales.html` |

Chaque élément du site peut être retiré sans toucher au reste : `options` dans `src/config.js` (intro, visites, compteur du troupeau).

## Les photos à prendre à la ferme

Le site est pensé pour fonctionner sans photos. Quand elles arrivent, les placer dans `public/photos/` :

1. **Anne-Pia avec une chèvre**, en format portrait, lumière du matin : remplace le cadre de la section « L'histoire » (`<img src="./photos/anne-pia.jpg" alt="…">` dans `.cadre-photo`).
2. **Le troupeau au pré**, en large, à hauteur de chèvre.
3. **La traite** et **le moulage à la louche**, en gros plan sur les mains.
4. **Les fromages sur les planches d'affinage**, de face.
5. **Les savons** posés sur du bois.
6. **La boutique de la ferme**, de l'extérieur, pour les infos pratiques.
7. **Une photo de chaque chèvre**, de profil : on pourra les afficher dans leur fiche.

## Relier les réservations au Google Sheet d'Anne-Pia

Tout se fait avec son compte Google (son Gmail). Gratuit, et les e-mails partent de sa propre adresse.

1. Sur Google Drive, créer un tableau vide nommé « Chèvrerie, réservations ».
2. Menu **Extensions > Apps Script**. Effacer le contenu, coller tout `apps-script/Code.gs`, enregistrer.
3. Dans la liste des fonctions en haut, choisir **installer** puis **Exécuter**. Google demande des autorisations (tableau et e-mail) : les accepter. Les cinq onglets se créent.
4. **Déployer > Nouveau déploiement**, type **Application Web**. Exécuter en tant que : *Moi*. Qui peut accéder : *Tout le monde*. Déployer, puis copier l'adresse qui finit par `/exec`.
5. Coller cette adresse dans `src/config.js`, à la ligne `apiUrl: ''`.

Ensuite, Anne-Pia n'utilise que le tableau, depuis l'appli Google Sheets de son téléphone :

- **Chaque semaine**, elle remplit la colonne « Stock de la semaine » de l'onglet Stock. Elle peut aussi y changer les prix, ou passer un produit à « NON » pour le retirer.
- **En février**, elle passe « Réservations ouvertes » à OUI dans l'onglet Réglages (ou menu Chèvrerie > Ouvrir les réservations).
- **Chaque réservation** arrive dans l'onglet Réservations et dans sa boîte mail. Le client reçoit une confirmation. Elle fait évoluer le statut : À préparer, Prête, Récupérée. Si elle met « Annulée », le stock revient tout seul.
- **La liste d'attente** garde les e-mails des gens à prévenir à l'ouverture.

Si le script est modifié plus tard : Déployer > Gérer les déploiements > modifier > Nouvelle version (l'adresse ne change pas).

## Mettre en ligne

`npm run build` produit le site dans `dist/`. On choisira l'hébergement et le nom de domaine plus tard.
