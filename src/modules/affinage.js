// Du seau de lait au crottin bleuté : le défilement fait passer les jours.
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, clamp, hasard, lerp, melange, mouvementReduit } from '../utils.js';

const JOURS = [0, 1, 2, 5, 12, 25, 40];
const POS = [0, 0.11, 0.23, 0.38, 0.54, 0.7, 0.87];

// Couleurs du crottin : frais, demi-sec, sec, bleuté
const TEINTES = [
  { p: 0.38, c1: '#FFFFFF', c2: '#F2EEE3', c3: '#DCD5C4', dessus: '#FFFEF8' },
  { p: 0.54, c1: '#F6EBD0', c2: '#E8D8B1', c3: '#CDB98A', dessus: '#F1E3BF' },
  { p: 0.7, c1: '#E6CE97', c2: '#D6BA7C', c3: '#B49560', dessus: '#DFC489' },
  { p: 0.87, c1: '#C6CBC2', c2: '#AAB1A8', c3: '#89908A', dessus: '#BCC2B9' },
];

const morceau = (p, a, b) => clamp((p - a) / (b - a), 0, 1);

export function initAffinage() {
  const section = $('.affinage');
  if (!section) return;
  const svg = $('.affinage__svg', section);
  const seau = $('.af-seau', svg);
  const lait = $('.af-lait', svg);
  const moule = $('.af-moule', svg);
  const crottin = $('.af-crottin', svg);
  const rides = $('.af-rides', svg);
  const fleur = $('.af-fleur', svg);
  const reflet = $('.af-reflet', svg);
  const ombre = $('.af-ombre', svg);
  const nombre = $('.affinage__n', section);
  const etapes = $$('.etape', section);
  const frise = $('.frise-affinage', section);

  // Les trous du moule à faisselle
  let trous = '';
  for (let row = 0; row < 8; row++) {
    for (let k = 0; k < 11; k++) {
      trous += `<circle cx="${(214 + k * 17 + (row % 2) * 8.5).toFixed(1)}" cy="${300 + row * 20}" r="3"/>`;
    }
  }
  $('.af-trous', svg).innerHTML = trous;

  // Rides et fleur bleue
  const r = hasard(41);
  let d = '';
  for (let k = 0; k < 8; k++) {
    const y = 356 + k * 14;
    let x = 206 + r() * 12;
    d += `M${x.toFixed(1)},${y} `;
    while (x < 384) {
      const pas = 8 + r() * 10;
      d += `q${(pas / 2).toFixed(1)},${((r() - 0.5) * 6).toFixed(1)} ${pas.toFixed(1)},${((r() - 0.5) * 2).toFixed(1)} `;
      x += pas;
    }
  }
  for (let k = 0; k < 5; k++) {
    const x = 230 + r() * 30;
    const y = 316 + k * 5;
    d += `M${x.toFixed(1)},${y} q16,${(r() * 5 - 2.5).toFixed(1)} ${(40 + r() * 70).toFixed(1)},${(r() * 5 - 2.5).toFixed(1)} `;
  }
  rides.innerHTML = `<path d="${d}" fill="none" stroke="#8D7650" stroke-width="1.4" stroke-linecap="round" opacity=".6"/>`;
  let taches = '';
  for (let i = 0; i < 120; i++) {
    const x = 204 + r() * 192;
    const y = 304 + r() * 168;
    taches += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1 + r() * 4.2).toFixed(1)}" fill="${r() < 0.6 ? '#6F8796' : '#E8ECE6'}" opacity="${(0.45 + r() * 0.5).toFixed(2)}"/>`;
  }
  fleur.innerHTML = taches;

  let actuelle = -1;
  const rendre = (p) => {
    // Le jour affiché
    let i = 0;
    while (i < POS.length - 1 && p >= POS[i + 1]) i++;
    const t = i < POS.length - 1 ? morceau(p, POS[i], POS[i + 1]) : 0;
    const jour = Math.floor(i < POS.length - 1 ? lerp(JOURS[i], JOURS[i + 1], t) : JOURS[i]);
    nombre.textContent = jour;
    if (i !== actuelle) {
      etapes.forEach((e, j) => e.classList.toggle('est-active', j === i));
      actuelle = i;
    }
    frise.style.setProperty('--p', (POS.findIndex((x) => x > p) === -1 ? 1 : (i + t) / (POS.length - 1)).toFixed(4));

    // 1. Le seau : le lait ondule, puis le seau s'efface
    const finSeau = morceau(p, 0.07, 0.14);
    seau.setAttribute('opacity', (1 - finSeau).toFixed(3));
    seau.setAttribute('transform', `translate(0 ${(finSeau * 40).toFixed(1)})`);
    lait.setAttribute('ry', (15 + Math.sin(p * 90) * 1.2).toFixed(2));

    // 2. Le moule à faisselle arrive, puis se soulève
    const entreeMoule = morceau(p, 0.09, 0.15);
    const levee = morceau(p, 0.27, 0.37);
    moule.setAttribute('opacity', (entreeMoule * (1 - levee)).toFixed(3));
    moule.setAttribute('transform', `translate(0 ${((1 - entreeMoule) * 30 - levee * 170).toFixed(1)})`);

    // 3. Le crottin apparaît sous le moule, puis vieillit
    const apparait = morceau(p, 0.27, 0.34);
    crottin.setAttribute('opacity', apparait.toFixed(3));
    let k = 0;
    while (k < TEINTES.length - 1 && p >= TEINTES[k + 1].p) k++;
    const a = TEINTES[k];
    const b = TEINTES[Math.min(k + 1, TEINTES.length - 1)];
    const tt = b === a ? 1 : morceau(p, a.p, b.p);
    svg.style.setProperty('--af-c1', melange(a.c1, b.c1, tt));
    svg.style.setProperty('--af-c2', melange(a.c2, b.c2, tt));
    svg.style.setProperty('--af-c3', melange(a.c3, b.c3, tt));
    svg.style.setProperty('--af-dessus', melange(a.dessus, b.dessus, tt));
    const age = morceau(p, 0.38, 0.87);
    const sx = 1 - age * 0.1;
    const sy = 1 - age * 0.2;
    crottin.setAttribute('transform', `translate(300 452) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(-300 -452)`);
    rides.setAttribute('opacity', morceau(p, 0.45, 0.7).toFixed(3));
    fleur.setAttribute('opacity', morceau(p, 0.72, 0.87).toFixed(3));
    reflet.setAttribute('opacity', (0.55 * (1 - morceau(p, 0.4, 0.54))).toFixed(3));
    ombre.setAttribute('rx', (150 - age * 18).toFixed(1));
  };

  if (mouvementReduit) {
    rendre(1);
    return;
  }
  rendre(0);
  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (st) => rendre(st.progress),
  });
}
