// Échanges avec le Google Sheet d'Anne-Pia (Apps Script), ou mode démo si apiUrl est vide.
import { CONFIG } from './config.js';
import { PRODUITS } from './data/produits.js';
import { sleep } from './utils.js';

export const DEMO = !CONFIG.apiUrl;
const CLE_DEMO = 'chaunans-demo-stock-v1';

function stockDemo() {
  try {
    const s = JSON.parse(localStorage.getItem(CLE_DEMO));
    if (s) return s;
  } catch {
    /* stock illisible : on repart du stock de départ */
  }
  const s = Object.fromEntries(PRODUITS.map((p) => [p.id, p.demoStock]));
  localStorage.setItem(CLE_DEMO, JSON.stringify(s));
  return s;
}

export async function lireEtat() {
  if (DEMO) {
    const saison = new URLSearchParams(location.search).get('saison');
    const ouvert = saison === 'avant' ? false : saison === 'ouverte' ? true : CONFIG.demoOuvert;
    const s = stockDemo();
    return {
      ok: true,
      ouvert,
      visitesOuvertes: true,
      stock: Object.fromEntries(PRODUITS.map((p) => [p.id, { stock: s[p.id] ?? 0, prix: p.prix, enVente: true }])),
    };
  }
  const r = await fetch(`${CONFIG.apiUrl}?action=etat`, { cache: 'no-store' });
  if (!r.ok) throw new Error('etat');
  return r.json();
}

// Corps en text/plain : Apps Script répond sans demande CORS préalable.
async function envoyer(corps) {
  const r = await fetch(CONFIG.apiUrl, { method: 'POST', body: JSON.stringify(corps) });
  if (!r.ok) throw new Error('reseau');
  return r.json();
}

export async function reserver(commande) {
  if (!DEMO) return envoyer({ action: 'reserver', ...commande });
  await sleep(1100);
  const s = stockDemo();
  const manque = {};
  for (const l of commande.articles) if ((s[l.id] ?? 0) < l.qte) manque[l.id] = s[l.id] ?? 0;
  if (Object.keys(manque).length) return { ok: false, erreur: 'stock', stock: manque };
  for (const l of commande.articles) s[l.id] -= l.qte;
  localStorage.setItem(CLE_DEMO, JSON.stringify(s));
  const d = new Date();
  const numero = `CH-${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${100 + Math.floor(Math.random() * 900)}`;
  return { ok: true, numero, demo: true, stock: { ...s } };
}

export async function rejoindreListe(donnees) {
  if (!DEMO) return envoyer({ action: 'attente', ...donnees });
  await sleep(800);
  return { ok: true, demo: true };
}

export async function demanderVisite(donnees) {
  if (!DEMO) return envoyer({ action: 'visite', ...donnees });
  await sleep(900);
  return { ok: true, demo: true };
}
