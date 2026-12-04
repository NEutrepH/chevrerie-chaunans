// Visites : le parcours se dessine sur le plan, et le formulaire de demande.
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, echappe, hasard, prochainesVisites, mouvementReduit } from '../utils.js';
import { CONFIG } from '../config.js';
import * as api from '../api.js';
import { verifierCoordonnees } from './boutique.js';

export function initVisite() {
  const section = $('#visite');
  if (!section) return;
  if (!CONFIG.options.visites) return;

  $('[data-tarifs]', section).textContent = `${CONFIG.visites.tarifs}.`;
  $('[data-groupe]', section).textContent = CONFIG.visites.groupeMax;
  decorPlan(section);

  // Le tracé du parcours
  const trace = $('.plan__trace-masque', section);
  const chemin = $('.plan__trace', section);
  const L = chemin.getTotalLength();
  const arrets = $$('.plan__arret', section);
  const etapes = $$('.parcours li', section);
  const fractions = arrets.map((a) => longueurProche(chemin, Number(a.dataset.x), Number(a.dataset.y), L) / L);
  trace.style.strokeDasharray = `${L}`;

  const rendre = (p) => {
    trace.style.strokeDashoffset = `${(L * (1 - p)).toFixed(1)}`;
    fractions.forEach((f, i) => {
      const oui = p >= f - 0.01;
      arrets[i].classList.toggle('est-atteint', oui);
      etapes[i]?.classList.toggle('est-atteint', oui);
    });
  };
  if (mouvementReduit) rendre(1);
  else {
    rendre(0);
    ScrollTrigger.create({
      trigger: $('.visite__plan', section),
      start: 'top 78%',
      end: 'bottom 55%',
      scrub: 0.6,
      onUpdate: (st) => rendre(st.progress),
    });
  }

  // Le formulaire
  const form = $('.visite__form', section);
  const select = $('#visite-date', form);
  select.innerHTML =
    '<option value="">Choisir une date</option>' +
    prochainesVisites(CONFIG.visites, 12)
      .map((v) => `<option value="${v.valeur}">${echappe(v.label)}</option>`)
      .join('');
  const retour = $('.visite__retour', form);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const erreurs = verifierCoordonnees(d);
    if (!d.date) erreurs.date = 'Choisissez une date.';
    const adultes = Number(d.adultes);
    const enfants = Number(d.enfants || 0);
    if (!(adultes >= 1)) erreurs.adultes = 'Au moins un adulte.';
    else if (adultes + enfants > CONFIG.visites.groupeMax) erreurs.adultes = `${CONFIG.visites.groupeMax} personnes au plus.`;
    $$('.champ', form).forEach((champ) => {
      const input = $('input, select, textarea', champ);
      const msg = $('.champ__erreur', champ);
      if (!input || !msg) return;
      const t = erreurs[input.name];
      input.setAttribute('aria-invalid', t ? 'true' : 'false');
      msg.hidden = !t;
      msg.textContent = t || '';
    });
    if (Object.keys(erreurs).length) {
      $('[aria-invalid="true"]', form)?.focus();
      return;
    }
    const bouton = $('button[type="submit"]', form);
    bouton.disabled = true;
    retour.textContent = 'Envoi en cours…';
    try {
      const r = await api.demanderVisite({
        date: d.date,
        dateLabel: select.selectedOptions[0].textContent,
        adultes,
        enfants,
        nom: d.nom.trim(),
        email: d.email.trim(),
        telephone: d.telephone.trim(),
        message: (d.message || '').trim(),
        site: d.site || '',
      });
      if (!r.ok) throw new Error(r.message);
      form.reset();
      retour.textContent = r.demo
        ? 'Demande prête. (Mode démo : rien n’a été envoyé.)'
        : 'Demande envoyée. Anne-Pia vous confirme la visite par e-mail ou par téléphone.';
    } catch {
      retour.textContent = `La demande n’est pas partie. Réessayez, ou appelez la ferme au ${CONFIG.telephone}.`;
    } finally {
      bouton.disabled = false;
    }
  });
}

function longueurProche(chemin, x, y, L) {
  let meilleur = 0;
  let dMin = Infinity;
  for (let l = 0; l <= L; l += L / 400) {
    const p = chemin.getPointAtLength(l);
    const d = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (d < dMin) {
      dMin = d;
      meilleur = l;
    }
  }
  return meilleur;
}

function decorPlan(section) {
  const r = hasard(5);
  // Chèvres au pré
  const couleurs = ['#A9693A', '#F1EDE4', '#2E2520', '#A9693A', '#C3854A'];
  let chevres = '';
  for (let i = 0; i < 22; i++) {
    const a = r() * Math.PI * 2;
    const rr = Math.sqrt(r());
    const x = 186 + Math.cos(a) * rr * 120;
    const y = 146 + Math.sin(a) * rr * 72;
    if (Math.hypot(x - 200, y - 180) < 26 || Math.hypot(x - 186, y - 108) < 30) continue;
    const c = couleurs[i % couleurs.length];
    chevres += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(r() * 360).toFixed(0)})"><ellipse rx="7" ry="4" fill="${c}" stroke="#2B1C13" stroke-width="1"/><circle cx="7.5" cy="0" r="2.6" fill="${c}" stroke="#2B1C13" stroke-width="1"/></g>`;
  }
  $('.plan__chevres', section).innerHTML = chevres;
  // La forêt
  let sapins = '';
  for (let i = 0; i < 26; i++) {
    const x = 470 + r() * 300;
    const y = 50 + r() * 120;
    if (x > 720 && y < 120) continue;
    const h = 16 + r() * 14;
    sapins += `<path d="M${x.toFixed(0)},${(y - h).toFixed(0)} L${(x + h * 0.4).toFixed(0)},${y.toFixed(0)} L${(x - h * 0.4).toFixed(0)},${y.toFixed(0)} Z"/>`;
  }
  $('.plan__sapins', section).innerHTML = sapins;
}
