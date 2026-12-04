// Réserver : l'étagère, le panier et le bon de réservation.
import { gsap } from 'gsap';
import { $, $$, euros, echappe, hasard, prochainsRetraits, mouvementReduit } from '../utils.js';
import { PRODUITS, produitParId } from '../data/produits.js';
import { illustration } from '../svg/fromages.js';
import { CONFIG } from '../config.js';
import * as api from '../api.js';
import { bloquerScroll, debloquerScroll } from '../scroll.js';
import { toast } from './toast.js';

const CLE_PANIER = 'chaunans-panier-v1';
const RE_MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const etat = { ouvert: false, charge: false, stock: {}, prix: {}, enVente: {}, panier: {} };
let tiroirOuvert = false;
let focusAvant = null;

const dispo = (id) => (etat.ouvert && etat.enVente[id] ? etat.stock[id] || 0 : 0);
const nbArticles = () => Object.values(etat.panier).reduce((a, b) => a + b, 0);
const totalPanier = () => Object.entries(etat.panier).reduce((s, [id, q]) => s + q * (etat.prix[id] || 0), 0);
const articleEl = (id) => $(`.article[data-id="${id}"]`);

function lirePanier() {
  try {
    const p = JSON.parse(localStorage.getItem(CLE_PANIER)) || {};
    return Object.fromEntries(Object.entries(p).filter(([id, q]) => produitParId[id] && q > 0));
  } catch {
    return {};
  }
}
const sauverPanier = () => localStorage.setItem(CLE_PANIER, JSON.stringify(etat.panier));

export async function initBoutique() {
  etat.panier = lirePanier();
  PRODUITS.forEach((p) => {
    etat.prix[p.id] = p.prix;
    etat.stock[p.id] = 0;
    etat.enVente[p.id] = true;
  });
  rendreEtageres();
  lierOnglets();
  lierTiroir();
  lierListeAttente();
  remplirRetraits();
  majTout();
  try {
    appliquerEtat(await api.lireEtat());
  } catch {
    etat.charge = true;
    etat.ouvert = false;
    majTout();
    toast('Le stock de la semaine n’a pas pu être chargé. Rechargez la page dans un instant.');
  }
}

function appliquerEtat(e) {
  etat.ouvert = Boolean(e.ouvert);
  for (const [id, s] of Object.entries(e.stock || {})) {
    if (!produitParId[id]) continue;
    etat.stock[id] = Math.max(0, Math.floor(Number(s.stock) || 0));
    if (Number(s.prix) > 0) etat.prix[id] = Number(s.prix);
    etat.enVente[id] = s.enVente !== false;
  }
  ajusterPanier();
  etat.charge = true;
  majTout();
}

function ajusterPanier() {
  for (const id of Object.keys(etat.panier)) {
    const max = dispo(id);
    if (etat.panier[id] > max) etat.panier[id] = max;
    if (!etat.panier[id]) delete etat.panier[id];
  }
  sauverPanier();
}

// ─── L'étagère ───
function rendreEtageres() {
  const r = hasard(77);
  for (const cat of ['fromage', 'savon']) {
    const etagere = $(`.etagere[data-cat="${cat}"]`);
    etagere.innerHTML = PRODUITS.filter((p) => p.cat === cat)
      .map(
        (p) => `<article class="article" data-id="${p.id}">
        <div class="article__planche">
          <button class="article__illu" type="button" aria-label="Ajouter « ${echappe(p.nom)} » au panier">${illustration(p)}</button>
          <span class="tampon tampon--epuise" aria-hidden="true">Épuisé</span>
        </div>
        <div class="article__etiquette" style="--penche:${((r() - 0.5) * 2.4).toFixed(2)}deg">
          <h3 class="article__nom">${echappe(p.nom)}</h3>
          <p class="article__desc">${echappe(p.desc)}</p>
          <p class="article__format">${echappe(p.format)}</p>
          <div>
            <div class="article__ligne"><span class="article__prix"></span><span class="article__stock"></span></div>
            <div class="article__action">
              <button class="bouton bouton--petit article__ajouter" type="button" hidden>Ajouter</button>
              <div class="qte" hidden>
                <button class="qte__moins" type="button" aria-label="Retirer un « ${echappe(p.nom)} »">−</button>
                <span class="qte__n" aria-live="polite">0</span>
                <button class="qte__plus" type="button" aria-label="Ajouter un « ${echappe(p.nom)} »">+</button>
              </div>
              <span class="article__bientot"></span>
            </div>
          </div>
        </div>
      </article>`,
      )
      .join('');
  }

  $('.boutique').addEventListener('click', (e) => {
    const art = e.target.closest('.article');
    if (!art) return;
    const id = art.dataset.id;
    if (e.target.closest('.article__illu, .article__ajouter')) ajouter(id, art);
    else if (e.target.closest('.qte__plus')) ajouter(id, art);
    else if (e.target.closest('.qte__moins')) retirer(id);
  });
}

function majArticle(el) {
  const id = el.dataset.id;
  const max = dispo(id);
  const q = etat.panier[id] || 0;
  const stock = $('.article__stock', el);
  const ajouterBtn = $('.article__ajouter', el);
  const qte = $('.qte', el);
  const bientot = $('.article__bientot', el);
  const illu = $('.article__illu', el);
  $('.article__prix', el).textContent = euros(etat.prix[id]);

  const epuise = etat.charge && etat.ouvert && max === 0;
  el.classList.toggle('est-epuise', epuise);
  stock.classList.toggle('est-bas', etat.ouvert && max > 0 && max <= 5);
  stock.textContent = !etat.charge || !etat.ouvert ? '' : epuise ? 'Épuisé cette semaine' : max <= 5 ? `Plus que ${max}` : `${max} en cave`;

  if (!etat.charge || !etat.ouvert) {
    ajouterBtn.hidden = true;
    qte.hidden = true;
    bientot.hidden = false;
    bientot.textContent = etat.charge ? `Réservable dès ${CONFIG.premiersFromages}` : 'Chargement du stock…';
    illu.disabled = true;
    return;
  }
  bientot.hidden = true;
  illu.disabled = max === 0 || q >= max;
  ajouterBtn.hidden = q > 0;
  ajouterBtn.disabled = max === 0;
  ajouterBtn.textContent = max === 0 ? 'Revient bientôt' : 'Ajouter';
  qte.hidden = q === 0;
  $('.qte__n', qte).textContent = q;
  $('.qte__plus', qte).disabled = q >= max;
}

function majTout() {
  document.body.classList.toggle('saison-ouverte', etat.charge && etat.ouvert);
  document.body.classList.toggle('saison-fermee', etat.charge && !etat.ouvert);
  const pastille = $('[data-etat-saison] span');
  if (pastille && etat.charge) pastille.textContent = etat.ouvert ? 'Réservations ouvertes, retrait à la ferme' : `Premiers fromages en ${CONFIG.premiersFromages}`;
  $$('.article').forEach(majArticle);
  majPanier();
}

function majPanier() {
  const n = nbArticles();
  const total = totalPanier();
  const b = $('.panier');
  b.hidden = n === 0 || !etat.ouvert;
  $('.panier__nb', b).textContent = n;
  $('.panier__total', b).textContent = euros(total);
  b.setAttribute('aria-label', `Voir le bon de réservation : ${n} article${n > 1 ? 's' : ''}, ${euros(total)}`);
  if (tiroirOuvert) rendreBon();
}

function ajouter(id, depuis) {
  const max = dispo(id);
  const q = etat.panier[id] || 0;
  if (q >= max) return;
  etat.panier[id] = q + 1;
  sauverPanier();
  majArticle(articleEl(id));
  majPanier();
  if (depuis && !mouvementReduit) voler(depuis);
  else sauter();
}

function retirer(id) {
  const q = etat.panier[id] || 0;
  if (q <= 1) delete etat.panier[id];
  else etat.panier[id] = q - 1;
  sauverPanier();
  majArticle(articleEl(id));
  majPanier();
}

function sauter() {
  const b = $('.panier');
  b.classList.remove('saute');
  void b.offsetWidth;
  b.classList.add('saute');
}

// Le fromage s'envole jusqu'au panier
function voler(article) {
  const source = $('.article__illu .illu', article);
  const cible = $('.panier');
  if (!source || cible.hidden) return sauter();
  const a = source.getBoundingClientRect();
  const b = cible.getBoundingClientRect();
  const clone = source.cloneNode(true);
  clone.classList.add('vol');
  Object.assign(clone.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
  document.body.append(clone);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  gsap
    .timeline({
      onComplete: () => {
        clone.remove();
        sauter();
      },
    })
    .to(clone, { x: dx, duration: 0.75, ease: 'power1.inOut' }, 0)
    .to(clone, { y: dy, duration: 0.75, ease: 'back.in(1.6)' }, 0)
    .to(clone, { scale: 0.16, rotate: 24, duration: 0.75, ease: 'power2.in' }, 0);
}

// ─── Onglets Fromages / Savons ───
function lierOnglets() {
  const onglets = $$('.onglet');
  const choisir = (cat, focus = false) => {
    onglets.forEach((o) => {
      const oui = o.dataset.cat === cat;
      o.setAttribute('aria-selected', String(oui));
      o.tabIndex = oui ? 0 : -1;
      if (oui && focus) o.focus();
    });
    $$('.etagere').forEach((e) => (e.hidden = e.dataset.cat !== cat));
  };
  onglets.forEach((o, i) => {
    o.addEventListener('click', () => choisir(o.dataset.cat));
    o.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const j = (i + (e.key === 'ArrowRight' ? 1 : -1) + onglets.length) % onglets.length;
      choisir(onglets[j].dataset.cat, true);
    });
  });
  $$('[data-onglet-cible]').forEach((a) => a.addEventListener('click', () => choisir(a.dataset.ongletCible)));
}

// ─── Le bon de réservation ───
function lierTiroir() {
  const tiroir = $('.tiroir');
  const bon = $('.tiroir__bon', tiroir);
  $('.panier').addEventListener('click', ouvrirTiroir);
  $('.tiroir__voile', tiroir).addEventListener('click', fermerTiroir);
  $('.tiroir__fermer', tiroir).addEventListener('click', fermerTiroir);
  $('.bon__fin', tiroir).addEventListener('click', fermerTiroir);
  tiroir.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return fermerTiroir();
    if (e.key !== 'Tab') return;
    const focusables = $$('button:not([disabled]), input:not(.piege), select, textarea, a[href]', bon).filter((el) => el.offsetParent !== null);
    if (!focusables.length) return;
    const premier = focusables[0];
    const dernier = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === premier) {
      e.preventDefault();
      dernier.focus();
    } else if (!e.shiftKey && document.activeElement === dernier) {
      e.preventDefault();
      premier.focus();
    }
  });
  $('.bon__lignes', tiroir).addEventListener('click', (e) => {
    const ligne = e.target.closest('.ligne-bon');
    if (!ligne) return;
    if (e.target.closest('.qte__plus')) ajouter(ligne.dataset.id);
    if (e.target.closest('.qte__moins')) retirer(ligne.dataset.id);
  });
  $('.bon__form', tiroir).addEventListener('submit', envoyer);
}

function ouvrirTiroir() {
  const tiroir = $('.tiroir');
  tiroirOuvert = true;
  focusAvant = document.activeElement;
  vue('panier');
  rendreBon();
  tiroir.classList.add('est-ouvert');
  tiroir.setAttribute('aria-hidden', 'false');
  bloquerScroll();
  setTimeout(() => $('.tiroir__bon').focus(), 60);
}

function fermerTiroir() {
  if (!tiroirOuvert) return;
  const tiroir = $('.tiroir');
  tiroirOuvert = false;
  tiroir.classList.remove('est-ouvert');
  tiroir.setAttribute('aria-hidden', 'true');
  debloquerScroll();
  if (focusAvant && document.contains(focusAvant) && focusAvant.offsetParent !== null) focusAvant.focus({ preventScroll: true });
}

function vue(nom) {
  $('.bon__vue--panier').hidden = nom !== 'panier';
  $('.bon__vue--merci').hidden = nom !== 'merci';
}

function rendreBon() {
  const lignes = Object.entries(etat.panier).filter(([, q]) => q > 0);
  const vide = lignes.length === 0;
  $('.bon__lignes').innerHTML = lignes
    .map(([id, q]) => {
      const p = produitParId[id];
      return `<div class="ligne-bon" data-id="${id}">
        <p class="ligne-bon__nom"><span>${q} × ${echappe(p.nom)}</span><span class="ligne-bon__points"></span></p>
        <span class="ligne-bon__prix">${euros(q * etat.prix[id])}</span>
        <div class="qte">
          <button class="qte__moins" type="button" aria-label="Retirer un « ${echappe(p.nom)} »">−</button>
          <span class="qte__n">${q}</span>
          <button class="qte__plus" type="button" aria-label="Ajouter un « ${echappe(p.nom)} »" ${q >= dispo(id) ? 'disabled' : ''}>+</button>
        </div>
      </div>`;
    })
    .join('');
  $('.bon__vide').hidden = !vide;
  $('.bon__total').hidden = vide;
  $('.bon__form').hidden = vide;
  $('.bon__montant').textContent = euros(totalPanier());
}

function remplirRetraits() {
  const select = $('#bon-retrait');
  const creneaux = prochainsRetraits(CONFIG.horaires, 6);
  select.innerHTML =
    '<option value="">Choisir un créneau</option>' +
    creneaux.map((c) => `<option value="${c.valeur}" data-court="${echappe(c.court)}">${echappe(c.label)}</option>`).join('');
}

function afficherErreurs(form, erreurs) {
  $$('.champ', form).forEach((champ) => {
    const input = $('input, select, textarea', champ);
    const msg = $('.champ__erreur', champ);
    if (!input || !msg) return;
    const texte = erreurs[input.name];
    input.setAttribute('aria-invalid', texte ? 'true' : 'false');
    msg.hidden = !texte;
    msg.textContent = texte || '';
    if (texte) {
      msg.id ||= `${input.id}-erreur`;
      input.setAttribute('aria-describedby', msg.id);
    } else input.removeAttribute('aria-describedby');
  });
}

export function verifierCoordonnees(d) {
  const e = {};
  if ((d.nom || '').trim().length < 2) e.nom = 'Indiquez votre prénom et votre nom.';
  if ((d.telephone || '').replace(/\D/g, '').length < 9) e.telephone = 'Ce numéro semble incomplet.';
  if (!RE_MAIL.test((d.email || '').trim())) e.email = 'Cette adresse e-mail n’est pas valide.';
  return e;
}

async function envoyer(e) {
  e.preventDefault();
  const form = e.currentTarget;
  const d = Object.fromEntries(new FormData(form));
  const erreurs = verifierCoordonnees(d);
  if (!d.retrait) erreurs.retrait = 'Choisissez un jour de retrait.';
  afficherErreurs(form, erreurs);
  if (Object.keys(erreurs).length) {
    $('[aria-invalid="true"]', form)?.focus();
    return;
  }
  const articles = Object.entries(etat.panier)
    .filter(([, q]) => q > 0)
    .map(([id, qte]) => ({ id, qte }));
  if (!articles.length) return;

  const option = form.retrait.selectedOptions[0];
  const bouton = $('button[type="submit"]', form);
  const erreur = $('.bon__erreur');
  const texte = bouton.textContent;
  bouton.disabled = true;
  bouton.textContent = 'Envoi en cours…';
  erreur.textContent = '';

  try {
    const r = await api.reserver({
      nom: d.nom.trim(),
      telephone: d.telephone.trim(),
      email: d.email.trim(),
      retrait: d.retrait,
      retraitLabel: option.textContent,
      message: (d.message || '').trim(),
      articles,
      site: d.site || '',
    });
    if (r.ok) {
      const recap = articles.map(({ id, qte }) => ({ nom: produitParId[id].nom, qte, prix: etat.prix[id] }));
      if (r.stock) for (const [id, s] of Object.entries(r.stock)) if (produitParId[id]) etat.stock[id] = Math.max(0, Number(s) || 0);
      etat.panier = {};
      sauverPanier();
      majTout();
      form.reset();
      remplirRetraits();
      merci(r, recap, option.dataset.court);
    } else if (r.erreur === 'stock') {
      for (const [id, s] of Object.entries(r.stock || {})) if (produitParId[id]) etat.stock[id] = Math.max(0, Number(s) || 0);
      ajusterPanier();
      majTout();
      rendreBon();
      erreur.textContent = 'Entre-temps, d’autres personnes ont réservé : il ne restait plus assez de certains produits. Votre panier a été ajusté. Vérifiez-le, puis renvoyez.';
    } else if (r.erreur === 'ferme') {
      etat.ouvert = false;
      majTout();
      erreur.textContent = 'Les réservations sont fermées pour le moment.';
    } else {
      erreur.textContent = r.message || `La réservation n’est pas partie. Réessayez, ou appelez la ferme au ${CONFIG.telephone}.`;
    }
  } catch {
    erreur.textContent = 'La réservation n’est pas partie : vérifiez votre connexion, puis réessayez.';
  } finally {
    bouton.disabled = false;
    bouton.textContent = texte;
  }
}

function merci(r, recap, creneau) {
  const total = recap.reduce((s, l) => s + l.qte * l.prix, 0);
  $('.bon__numero').textContent = `Réservation n° ${r.numero}`;
  $('.bon__recap').innerHTML =
    recap
      .map((l) => `<p class="ligne-bon__nom"><span>${l.qte} × ${echappe(l.nom)}</span><span class="ligne-bon__points"></span><span>${euros(l.qte * l.prix)}</span></p>`)
      .join('') + `<p class="ligne-bon__nom"><strong>Total à payer sur place</strong><span class="ligne-bon__points"></span><strong>${euros(total)}</strong></p>`;
  $('.bon__rdv').textContent = `Anne-Pia vous attend ${creneau ? creneau.charAt(0).toLowerCase() + creneau.slice(1) : 'au créneau choisi'}, à la boutique de la ferme. Un e-mail de confirmation part à l’adresse que vous avez donnée.`;
  $('.bon__demo').hidden = !r.demo;
  vue('merci');
  $('.tiroir__bon').scrollTop = 0;
  if (!mouvementReduit) {
    gsap.fromTo('.bon__tampon', { scale: 2.6, rotate: -26, opacity: 0 }, { scale: 1, rotate: -9, opacity: 1, duration: 0.55, ease: 'expo.out', delay: 0.1 });
    gsap.fromTo('.tiroir__bon', { x: 0 }, { x: 5, duration: 0.05, yoyo: true, repeat: 3, delay: 0.3, clearProps: 'x' });
  }
  $('.bon__merci-titre').focus({ preventScroll: true });
}

// ─── Liste d'attente (avant la saison) ───
function lierListeAttente() {
  const form = $('.liste-attente');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const ok = RE_MAIL.test((d.email || '').trim());
    afficherErreurs(form, ok ? {} : { email: 'Cette adresse e-mail n’est pas valide.' });
    if (!ok) return $('#attente-email').focus();
    const bouton = $('button', form);
    bouton.disabled = true;
    try {
      const r = await api.rejoindreListe({ email: d.email.trim(), site: d.site || '' });
      if (!r.ok) throw new Error();
      form.hidden = true;
      $('.liste-attente__merci').hidden = false;
    } catch {
      afficherErreurs(form, { email: 'L’inscription n’est pas partie. Réessayez dans un instant.' });
    } finally {
      bouton.disabled = false;
    }
  });
}
