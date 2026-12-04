// Infos pratiques : coordonnées, horaires, et une carte en courbes de niveau autour de la ferme.
import { $$, $, heure, nomJour, capitalise } from '../utils.js';
import { CONFIG } from '../config.js';

export function remplirCoordonnees() {
  const c = CONFIG;
  $$('[data-tel]').forEach((a) => {
    a.href = `tel:${c.telephoneLien}`;
    if (!a.textContent.trim()) a.textContent = c.telephone;
  });
  $$('[data-email]').forEach((a) => {
    a.href = `mailto:${c.email}`;
    a.textContent = c.email;
  });
  $$('[data-adresse-lieu]').forEach((e) => (e.textContent = c.adresse.lieu));
  $$('[data-adresse-commune]').forEach((e) => (e.textContent = `${c.adresse.codePostal} ${c.adresse.commune}`));
  $$('[data-premiers]').forEach((e) => (e.textContent = c.premiersFromages));
  $$('[data-gps]').forEach((e) => (e.textContent = `${c.gps.texte}, ${c.gps.altitude} m d’altitude`));
  $$('[data-itineraire]').forEach((a) => (a.href = `https://www.google.com/maps/search/?api=1&query=${c.gps.lat},${c.gps.lng}`));

  const horaires = c.horaires.map((h) => `${capitalise(nomJour(h.jour))} de ${heure(h.de)} à ${heure(h.a)}`);
  $$('[data-horaires-liste]').forEach((e) => (e.innerHTML = horaires.join('<br>')));
  $$('[data-horaires-texte]').forEach((e) => (e.textContent = horaires.map((h) => h.charAt(0).toLowerCase() + h.slice(1)).join(' et le ').replace(/^/, 'le ')));

  // Options retirées
  Object.entries(c.options).forEach(([nom, actif]) => {
    if (!actif) $$(`[data-option="${nom}"]`).forEach((e) => e.remove());
  });
}

export function initInfos() {
  const svg = $('.carte__svg');
  if (svg) dessinerCarte(svg);
}

// Courbes de niveau tracées avec l'algorithme des carrés qui marchent (marching squares)
function dessinerCarte(svg) {
  const W = 900;
  const H = 600;
  const nx = 90;
  const ny = 60;
  const champ = (x, y) =>
    1.0 * Math.exp(-(((x - 0.6) ** 2) / 0.045 + ((y - 0.46) ** 2) / 0.07)) +
    0.75 * Math.exp(-(((x - 0.18) ** 2) / 0.03 + ((y - 0.78) ** 2) / 0.05)) +
    0.55 * Math.exp(-(((x - 0.9) ** 2) / 0.02 + ((y - 0.12) ** 2) / 0.04)) +
    0.5 * Math.exp(-(((x - 0.25) ** 2) / 0.05 + ((y - 0.12) ** 2) / 0.03)) +
    0.07 * Math.sin(x * 13 + y * 5) +
    0.05 * Math.sin(y * 15 - x * 4);

  const v = [];
  for (let j = 0; j <= ny; j++) {
    v[j] = [];
    for (let i = 0; i <= nx; i++) v[j][i] = champ(i / nx, j / ny);
  }
  const niveaux = Array.from({ length: 13 }, (_, k) => 0.06 + k * 0.075);
  const chemins = niveaux.map((niv, k) => {
    let d = '';
    const ix = (a, b) => (niv - a) / (b - a);
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const a = v[j][i];
        const b = v[j][i + 1];
        const c = v[j + 1][i + 1];
        const e = v[j + 1][i];
        const cas = (a > niv ? 8 : 0) | (b > niv ? 4 : 0) | (c > niv ? 2 : 0) | (e > niv ? 1 : 0);
        if (cas === 0 || cas === 15) continue;
        const sx = W / nx;
        const sy = H / ny;
        const x0 = i * sx;
        const y0 = j * sy;
        const haut = [x0 + ix(a, b) * sx, y0];
        const droite = [x0 + sx, y0 + ix(b, c) * sy];
        const bas = [x0 + ix(e, c) * sx, y0 + sy];
        const gauche = [x0, y0 + ix(a, e) * sy];
        const seg = (p, q) => (d += `M${p[0].toFixed(1)},${p[1].toFixed(1)}L${q[0].toFixed(1)},${q[1].toFixed(1)}`);
        switch (cas) {
          case 1: case 14: seg(gauche, bas); break;
          case 2: case 13: seg(bas, droite); break;
          case 3: case 12: seg(gauche, droite); break;
          case 4: case 11: seg(haut, droite); break;
          case 6: case 9: seg(haut, bas); break;
          case 7: case 8: seg(gauche, haut); break;
          case 5: seg(gauche, haut); seg(bas, droite); break;
          case 10: seg(haut, droite); seg(gauche, bas); break;
        }
      }
    }
    const fort = k % 4 === 0;
    return `<path d="${d}" fill="none" stroke="#2B1C13" stroke-width="${fort ? 1.3 : 0.7}" opacity="${fort ? 0.42 : 0.25}"/>`;
  });

  const px = 0.6 * W;
  const py = 0.46 * H;
  svg.insertAdjacentHTML(
    'beforeend',
    `${chemins.join('')}
    <path d="M-10,470 C160,440 300,380 430,330 C520,296 560,300 ${px},${py + 6} C620,250 700,270 910,352" fill="none" stroke="#F8F2E2" stroke-width="10" stroke-linecap="round"/>
    <path d="M-10,470 C160,440 300,380 430,330 C520,296 560,300 ${px},${py + 6} C620,250 700,270 910,352" fill="none" stroke="#2B1C13" stroke-width="1.6" stroke-dasharray="7 6" opacity=".6"/>
    <path d="M${px},${py} C470,200 420,110 438,-10" fill="none" stroke="#F8F2E2" stroke-width="8" stroke-linecap="round"/>
    <path d="M${px},${py} C470,200 420,110 438,-10" fill="none" stroke="#2B1C13" stroke-width="1.4" stroke-dasharray="5 6" opacity=".55"/>
    <g font-family="Bricolage Grotesque Variable, sans-serif" font-size="15" fill="#2B1C13">
      <text x="450" y="34" font-weight="650">Besançon, par le nord</text>
      <text x="892" y="338" text-anchor="end" font-weight="650">Levier</text>
    </g>
    <g class="carte__epingle">
      <path d="M${px},${py} c-16,-22 -26,-34 -26,-50 a26,26 0 1 1 52,0 c0,16 -10,28 -26,50 Z" fill="#2B1C13"/>
      <circle cx="${px}" cy="${py - 50}" r="11" fill="#E4C46C"/>
    </g>
    <g font-family="Young Serif, serif" fill="#2B1C13">
      <text x="${px + 38}" y="${py - 46}" font-size="30">Chaunans</text>
      <text x="${px + 40}" y="${py - 20}" font-size="16" font-family="Bricolage Grotesque Variable, sans-serif">Gevresin, Doubs</text>
    </g>`,
  );
}
