export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];

export const mouvementReduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const tactile = matchMedia('(hover: none), (pointer: coarse)').matches;

export const euros = (n) => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Hasard reproductible : le troupeau et le décor restent les mêmes d'une visite à l'autre.
export function hasard(graine = 7) {
  let s = graine % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function melange(c1, c2, t) {
  const a = parseInt(c1.slice(1), 16);
  const b = parseInt(c2.slice(1), 16);
  const r = Math.round(lerp(a >> 16, b >> 16, t));
  const g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, t));
  const bl = Math.round(lerp(a & 255, b & 255, t));
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
}

export const echappe = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const capitalise = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

export const nomJour = (i) => JOURS[i];

export function heure(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return m ? `${h}\u00a0h\u00a0${String(m).padStart(2, '0')}` : `${h}\u00a0h`;
}

export function dateLongue(d) {
  return `${JOURS[d.getDay()]} ${d.getDate() === 1 ? '1er' : d.getDate()} ${MOIS[d.getMonth()]}`;
}

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Les prochains créneaux de retrait, à partir de demain.
export function prochainsRetraits(horaires, combien = 6, depuis = new Date()) {
  const res = [];
  const d = new Date(depuis);
  d.setHours(0, 0, 0, 0);
  for (let i = 1; i <= 42 && res.length < combien; i++) {
    const j = new Date(d);
    j.setDate(d.getDate() + i);
    for (const h of horaires) {
      if (h.jour !== j.getDay()) continue;
      res.push({
        valeur: `${iso(j)} ${h.de}-${h.a}`,
        label: `${capitalise(dateLongue(j))}, de ${heure(h.de)} à ${heure(h.a)}`,
        court: `${capitalise(dateLongue(j))} entre ${heure(h.de)} et ${heure(h.a)}`,
      });
    }
  }
  return res;
}

// Les prochaines dates de visite pendant la saison.
export function prochainesVisites(v, combien = 10, depuis = new Date()) {
  const res = [];
  const d = new Date(depuis);
  d.setHours(0, 0, 0, 0);
  const dansSaison = (j) => {
    const m = j.getMonth() + 1;
    const x = m * 100 + j.getDate();
    return x >= v.debut.mois * 100 + v.debut.jour && x <= v.fin.mois * 100 + v.fin.jour;
  };
  for (let i = 2; i <= 400 && res.length < combien; i++) {
    const j = new Date(d);
    j.setDate(d.getDate() + i);
    if (!v.jours.includes(j.getDay()) || !dansSaison(j)) continue;
    res.push({ valeur: `${iso(j)} ${v.heure}`, label: `${capitalise(dateLongue(j))} ${j.getFullYear()}, ${heure(v.heure)}` });
  }
  return res;
}
