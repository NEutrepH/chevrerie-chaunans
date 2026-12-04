/**
 * Chèvrerie de Chaunans : réservations, liste d'attente et demandes de visite.
 *
 * À coller dans un Google Sheet appartenant à Anne-Pia : Extensions > Apps Script.
 * Le mode d'emploi complet est dans le README du site.
 *
 * Le tableau contient cinq onglets :
 *   Stock            : ce qui est en cave cette semaine (Anne-Pia le remplit)
 *   Réservations     : chaque réservation arrive ici, avec un statut à faire évoluer
 *   Liste d'attente  : les e-mails des gens à prévenir à l'ouverture
 *   Visites          : les demandes de visite
 *   Réglages         : ouvrir ou fermer les réservations et les visites
 */

const NOTIF_EMAIL = 'annepiahornez@gmail.com'; // reçoit chaque réservation et chaque demande de visite
const NOM_FERME = 'Chèvrerie de Chaunans';
const TELEPHONE = '06 12 32 79 06';
const FUSEAU = 'Europe/Paris';
const PREVENIR_INSCRIPTIONS = false; // true = un e-mail à chaque inscription sur la liste d'attente

const ONGLETS = {
  stock: 'Stock',
  resa: 'Réservations',
  attente: "Liste d'attente",
  visites: 'Visites',
  reglages: 'Réglages',
};

// Mêmes identifiants que dans src/data/produits.js
const PRODUITS = [
  ['chaunans-frais', 'Le Chaunans frais', 2.5],
  ['chaunans-affine', 'Le Chaunans affiné', 2.8],
  ['chaunans-sec', 'Le Chaunans sec', 3],
  ['faisselle', 'Faisselle', 3.5],
  ['frais-herbes', 'Frais aux herbes', 3.2],
  ['buche-cendree', 'Bûche cendrée', 6.5],
  ['la-pointe', 'La Pointe', 6],
  ['tomme', 'Tomme de chèvre', 9.5],
  ['savon-nature', 'Savon nature', 6],
  ['savon-miel', 'Miel et avoine', 6.5],
  ['savon-sapin', 'Sapin du Doubs', 6.5],
  ['savon-lavande', 'Lavande', 6.5],
];

const STATUTS = ['À préparer', 'Prête', 'Récupérée', 'Annulée'];
const COL_STATUT = 10;
const COL_DETAIL = 11;
const RE_MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* ───────── Installation (à lancer une fois) ───────── */

function installer() {
  const ss = SpreadsheetApp.getActive();
  const feuille = (nom, entetes) => {
    let f = ss.getSheetByName(nom);
    if (!f) f = ss.insertSheet(nom);
    if (f.getLastRow() === 0) {
      f.appendRow(entetes);
      f.setFrozenRows(1);
      f.getRange(1, 1, 1, entetes.length).setFontWeight('bold').setBackground('#E4C46C');
    }
    return f;
  };

  const stock = feuille(ONGLETS.stock, ['id (ne pas modifier)', 'Produit', 'Prix (€)', 'Stock de la semaine', 'En vente']);
  if (stock.getLastRow() === 1) {
    stock.getRange(2, 1, PRODUITS.length, 5).setValues(PRODUITS.map((p) => [p[0], p[1], p[2], 0, 'OUI']));
  }
  regleOuiNon(stock.getRange(2, 5, Math.max(stock.getLastRow() - 1, 1), 1));
  stock.setColumnWidth(1, 150);
  stock.setColumnWidth(2, 200);
  stock.getRange('A:A').setFontColor('#888888');

  const resa = feuille(ONGLETS.resa, ['Reçue le', 'N°', 'Nom', 'Téléphone', 'E-mail', 'Retrait', 'Articles', 'Total (€)', 'Message', 'Statut', 'détail (ne pas modifier)']);
  resa.getRange(2, COL_STATUT, 999, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUTS, true).build());
  resa.hideColumns(COL_DETAIL);
  resa.setColumnWidth(7, 260);

  feuille(ONGLETS.attente, ['Inscrit le', 'E-mail']);
  const visites = feuille(ONGLETS.visites, ['Reçue le', 'Date souhaitée', 'Adultes', 'Enfants', 'Nom', 'E-mail', 'Téléphone', 'Message', 'Statut']);
  visites.getRange(2, 9, 999, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['À confirmer', 'Confirmée', 'Refusée'], true).build());

  const reg = feuille(ONGLETS.reglages, ['Réglage', 'Valeur']);
  if (reg.getLastRow() === 1) {
    reg.getRange(2, 1, 2, 2).setValues([
      ['Réservations ouvertes', 'NON'],
      ['Visites ouvertes', 'OUI'],
    ]);
  }
  regleOuiNon(reg.getRange(2, 2, 2, 1));

  const vide = ss.getSheetByName('Feuille 1') || ss.getSheetByName('Sheet1');
  if (vide && vide.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(vide);
  SpreadsheetApp.getUi().alert('Le tableau est prêt. Étape suivante : Déployer > Nouveau déploiement > Application Web.');
}

function regleOuiNon(plage) {
  plage.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['OUI', 'NON'], true).build());
}

/* ───────── Menu « Chèvrerie » dans le tableau ───────── */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Chèvrerie')
    .addItem('Ouvrir les réservations', 'ouvrirReservations')
    .addItem('Fermer les réservations', 'fermerReservations')
    .addSeparator()
    .addItem('Remettre tout le stock à zéro', 'stockAZero')
    .addToUi();
}

function ouvrirReservations() {
  ecrireReglage('Réservations ouvertes', 'OUI');
}
function fermerReservations() {
  ecrireReglage('Réservations ouvertes', 'NON');
}
function stockAZero() {
  const { f, lignes } = lireStock();
  lignes.forEach((l) => f.getRange(l.ligne, 4).setValue(0));
}

function ecrireReglage(nom, valeur) {
  const f = SpreadsheetApp.getActive().getSheetByName(ONGLETS.reglages);
  const v = f.getRange(2, 1, Math.max(f.getLastRow() - 1, 1), 1).getValues();
  const i = v.findIndex((r) => String(r[0]).trim() === nom);
  if (i >= 0) f.getRange(i + 2, 2).setValue(valeur);
}

/* ───────── Lecture ───────── */

function lireReglages() {
  const f = SpreadsheetApp.getActive().getSheetByName(ONGLETS.reglages);
  const v = f.getRange(2, 1, Math.max(f.getLastRow() - 1, 1), 2).getValues();
  const r = {};
  v.forEach(([k, val]) => (r[String(k).trim()] = String(val).trim().toUpperCase()));
  return { ouvert: r['Réservations ouvertes'] === 'OUI', visites: r['Visites ouvertes'] !== 'NON' };
}

function lireStock() {
  const f = SpreadsheetApp.getActive().getSheetByName(ONGLETS.stock);
  const n = f.getLastRow() - 1;
  if (n < 1) return { f, lignes: [] };
  const v = f.getRange(2, 1, n, 5).getValues();
  return {
    f,
    lignes: v
      .map((r, i) => ({
        ligne: i + 2,
        id: String(r[0]).trim(),
        nom: String(r[1]),
        prix: Number(r[2]) || 0,
        stock: Math.max(0, Math.floor(Number(r[3]) || 0)),
        enVente: String(r[4]).trim().toUpperCase() !== 'NON',
      }))
      .filter((l) => l.id),
  };
}

function etat() {
  const reg = lireReglages();
  const stock = {};
  lireStock().lignes.forEach((l) => (stock[l.id] = { stock: l.stock, prix: l.prix, enVente: l.enVente }));
  return { ok: true, ouvert: reg.ouvert, visitesOuvertes: reg.visites, stock };
}

/* ───────── Points d'entrée du site ───────── */

function doGet() {
  return json(etat());
}

function doPost(e) {
  let d;
  try {
    d = JSON.parse(e.postData.contents);
  } catch (err) {
    return json({ ok: false, erreur: 'format' });
  }
  if (d.site) return json({ ok: true }); // champ piège rempli : c'est un robot
  try {
    if (d.action === 'reserver') return json(reserver(d));
    if (d.action === 'attente') return json(attente(d));
    if (d.action === 'visite') return json(visite(d));
    return json({ ok: false, erreur: 'action' });
  } catch (err) {
    console.error(err);
    return json({ ok: false, erreur: 'serveur', message: `Une erreur est survenue. Réessayez, ou appelez la ferme au ${TELEPHONE}.` });
  }
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function texte(v, max) {
  return String(v == null ? '' : v)
    .replace(/[\u0000-\u001f]/g, ' ')
    .trim()
    .slice(0, max);
}

// Empêche une cellule de démarrer par = + - @ (formules injectées)
function cellule(v) {
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

/* ───────── Réservation ───────── */

function reserver(d) {
  if (!lireReglages().ouvert) return { ok: false, erreur: 'ferme' };
  const nom = texte(d.nom, 80);
  const tel = texte(d.telephone, 25);
  const mail = texte(d.email, 120);
  const retrait = texte(d.retraitLabel || d.retrait, 90);
  const message = texte(d.message, 600);
  if (nom.length < 2 || tel.replace(/\D/g, '').length < 9 || !RE_MAIL.test(mail) || !retrait) return { ok: false, erreur: 'champs' };

  const demande = {};
  (Array.isArray(d.articles) ? d.articles : []).slice(0, 30).forEach((a) => {
    const q = Math.floor(Number(a && a.qte));
    if (a && a.id && q > 0 && q <= 50) demande[String(a.id)] = (demande[String(a.id)] || 0) + q;
  });
  if (!Object.keys(demande).length) return { ok: false, erreur: 'vide' };

  const verrou = LockService.getScriptLock();
  verrou.waitLock(20000);
  let numero;
  let total = 0;
  const detail = [];
  let stockApres = {};
  try {
    const { f, lignes } = lireStock();
    const parId = {};
    lignes.forEach((l) => (parId[l.id] = l));

    const manque = {};
    Object.keys(demande).forEach((id) => {
      const l = parId[id];
      const dispo = l && l.enVente ? l.stock : 0;
      if (demande[id] > dispo) manque[id] = dispo;
    });
    if (Object.keys(manque).length) return { ok: false, erreur: 'stock', stock: manque };

    Object.keys(demande).forEach((id) => {
      const l = parId[id];
      f.getRange(l.ligne, 4).setValue(l.stock - demande[id]);
      total += l.prix * demande[id];
      detail.push({ id, nom: l.nom, qte: demande[id], prix: l.prix });
      l.stock -= demande[id];
    });

    const resa = SpreadsheetApp.getActive().getSheetByName(ONGLETS.resa);
    numero = 'CH-' + Utilities.formatDate(new Date(), FUSEAU, 'MMdd') + '-' + String(resa.getLastRow()).padStart(3, '0');
    resa.appendRow([
      new Date(),
      numero,
      cellule(nom),
      "'" + tel,
      cellule(mail),
      cellule(retrait),
      detail.map((x) => `${x.qte} × ${x.nom}`).join('\n'),
      total,
      cellule(message),
      'À préparer',
      JSON.stringify(detail),
    ]);
    SpreadsheetApp.flush();
    lignes.forEach((l) => (stockApres[l.id] = l.stock));
  } finally {
    verrou.releaseLock();
  }

  const lignesHtml = detail.map((x) => `<tr><td>${x.qte} × ${echapper(x.nom)}</td><td style="text-align:right">${euros(x.qte * x.prix)}</td></tr>`).join('');
  const tableau = `<table style="border-collapse:collapse;min-width:320px">${lignesHtml}<tr><td style="padding-top:8px"><b>Total à payer sur place</b></td><td style="text-align:right;padding-top:8px"><b>${euros(total)}</b></td></tr></table>`;

  envoyerMail({
    to: NOTIF_EMAIL,
    replyTo: mail,
    subject: `Réservation ${numero} : ${nom}, ${retrait}`,
    htmlBody: `<p><b>${echapper(nom)}</b> a réservé pour le retrait du <b>${echapper(retrait)}</b>.</p>${tableau}
      <p>Téléphone : ${echapper(tel)}<br>E-mail : ${echapper(mail)}</p>${message ? `<p>Son message : « ${echapper(message)} »</p>` : ''}
      <p>Le stock du tableau a déjà été mis à jour. Pour annuler, passez le statut à « Annulée » : le stock revient tout seul.</p>`,
  });
  envoyerMail({
    to: mail,
    replyTo: NOTIF_EMAIL,
    subject: `Votre réservation à la ${NOM_FERME} (${numero})`,
    htmlBody: `<p>Bonjour ${echapper(nom.split(' ')[0])},</p>
      <p>Votre réservation est bien enregistrée. Je vous attends à la boutique de la ferme le <b>${echapper(retrait)}</b>.</p>${tableau}
      <p>Le paiement se fait sur place, au moment du retrait. Pour toute question, répondez à cet e-mail ou appelez-moi au ${TELEPHONE}.</p>
      <p>À bientôt à Chaunans,<br>Anne-Pia</p>`,
  });

  return { ok: true, numero, total, stock: stockApres };
}

// Quand une réservation passe à « Annulée », le stock revient en vente (et repart si on revient en arrière).
function onEdit(e) {
  const f = e.range.getSheet();
  if (f.getName() !== ONGLETS.resa || e.range.getColumn() !== COL_STATUT || e.range.getNumRows() !== 1 || e.range.getRow() < 2) return;
  const nouveau = String(e.value || '');
  const ancien = String(e.oldValue || '');
  let signe = 0;
  if (nouveau === 'Annulée' && ancien !== 'Annulée') signe = 1;
  else if (ancien === 'Annulée' && nouveau !== 'Annulée') signe = -1;
  if (!signe) return;
  let detail = [];
  try {
    detail = JSON.parse(f.getRange(e.range.getRow(), COL_DETAIL).getValue() || '[]');
  } catch (err) {
    return;
  }
  const { f: fs, lignes } = lireStock();
  const parId = {};
  lignes.forEach((l) => (parId[l.id] = l));
  detail.forEach((x) => {
    const l = parId[x.id];
    if (l) fs.getRange(l.ligne, 4).setValue(Math.max(0, l.stock + signe * x.qte));
  });
  e.range.setNote((signe > 0 ? 'Stock remis en vente le ' : 'Stock repris le ') + Utilities.formatDate(new Date(), FUSEAU, 'dd/MM à HH:mm'));
}

/* ───────── Liste d'attente ───────── */

function attente(d) {
  const mail = texte(d.email, 120);
  if (!RE_MAIL.test(mail)) return { ok: false, erreur: 'champs' };
  const f = SpreadsheetApp.getActive().getSheetByName(ONGLETS.attente);
  const deja = f.getLastRow() > 1 && f.getRange(2, 2, f.getLastRow() - 1, 1).getValues().some((r) => String(r[0]).toLowerCase() === mail.toLowerCase());
  if (!deja) f.appendRow([new Date(), cellule(mail)]);
  if (PREVENIR_INSCRIPTIONS && !deja) envoyerMail({ to: NOTIF_EMAIL, subject: "Nouvelle inscription sur la liste d'attente", htmlBody: `<p>${echapper(mail)}</p>` });
  return { ok: true };
}

/* ───────── Visites ───────── */

function visite(d) {
  if (!lireReglages().visites) return { ok: false, erreur: 'ferme', message: 'Les visites ne sont pas ouvertes pour le moment.' };
  const nom = texte(d.nom, 80);
  const mail = texte(d.email, 120);
  const tel = texte(d.telephone, 25);
  const date = texte(d.dateLabel || d.date, 80);
  const adultes = Math.max(1, Math.min(20, Math.floor(Number(d.adultes) || 1)));
  const enfants = Math.max(0, Math.min(20, Math.floor(Number(d.enfants) || 0)));
  const message = texte(d.message, 600);
  if (nom.length < 2 || !RE_MAIL.test(mail) || tel.replace(/\D/g, '').length < 9 || !date) return { ok: false, erreur: 'champs' };

  SpreadsheetApp.getActive()
    .getSheetByName(ONGLETS.visites)
    .appendRow([new Date(), cellule(date), adultes, enfants, cellule(nom), cellule(mail), "'" + tel, cellule(message), 'À confirmer']);

  envoyerMail({
    to: NOTIF_EMAIL,
    replyTo: mail,
    subject: `Demande de visite : ${nom}, ${date}`,
    htmlBody: `<p><b>${echapper(nom)}</b> souhaite visiter la ferme le <b>${echapper(date)}</b> : ${adultes} adulte(s), ${enfants} enfant(s).</p>
      <p>Téléphone : ${echapper(tel)}<br>E-mail : ${echapper(mail)}</p>${message ? `<p>« ${echapper(message)} »</p>` : ''}
      <p>Répondez à cet e-mail pour confirmer la visite.</p>`,
  });
  envoyerMail({
    to: mail,
    replyTo: NOTIF_EMAIL,
    subject: `Votre demande de visite à la ${NOM_FERME}`,
    htmlBody: `<p>Bonjour ${echapper(nom.split(' ')[0])},</p><p>J'ai bien reçu votre demande de visite pour le <b>${echapper(date)}</b>. Je vous confirme très vite par e-mail ou par téléphone.</p><p>Anne-Pia</p>`,
  });
  return { ok: true };
}

/* ───────── Outils ───────── */

function envoyerMail(options) {
  try {
    MailApp.sendEmail(Object.assign({ name: NOM_FERME }, options));
  } catch (err) {
    console.error('E-mail non envoyé', err);
  }
}

function echapper(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function euros(n) {
  return (Math.round(n * 100) / 100).toFixed(2).replace('.', ',') + ' €';
}
