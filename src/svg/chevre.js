// Une chèvre de profil, tournée vers la droite (viewBox 200 × 160).
// Le cou et la tête sont deux groupes qui pivotent : en bas elle broute, en haut elle regarde.
import { melange } from '../utils.js';

const CIEL = '#E4E8D2';

export const ROBES = {
  chamoisee: { label: 'Chamoisée', corps: '#A9693A', tete: '#A9693A', pattes: '#2A1D15', raie: '#2A1D15', masque: '#2A1D15', oreille: '#A9693A', pis: '#D7A387', barbe: '#2A1D15' },
  blanche: { label: 'Blanche', corps: '#F1EDE4', tete: '#F1EDE4', pattes: '#E4DED1', oreille: '#ECE6DA', pis: '#EDBBA8', museau: '#E8C6B6', barbe: '#D9D1C2' },
  noire: { label: 'Noire', corps: '#2E2520', tete: '#2E2520', pattes: '#231C18', oreille: '#2E2520', pis: '#55463E', barbe: '#1C1613' },
  couclair: { label: 'Cou clair', corps: 'degrade', tete: '#5A4535', pattes: '#2A211C', oreille: '#5A4535', pis: '#5E4C42', cou: '#EADCC0', barbe: '#2A211C', raie: '#2A211C' },
  poitevine: { label: 'Poitevine', corps: '#3B2C23', tete: '#3B2C23', pattes: '#EFE9DD', oreille: '#3B2C23', pis: '#E9C6B4', masque: '#EFE9DD', barbe: '#2A1F19' },
  rousse: { label: 'Rousse', corps: '#C3854A', tete: '#C3854A', pattes: '#A66C39', oreille: '#C3854A', pis: '#E3B08F', barbe: '#8E5A2E' },
  pie: { label: 'Pie', corps: '#F1EDE4', tete: '#F1EDE4', pattes: '#E4DED1', oreille: '#7A4A2A', pis: '#EDBBA8', taches: '#7A4A2A', barbe: '#D9D1C2' },
};

// Dégradés des robes « cou clair », un par niveau de brume.
export function degradesRobes(niveaux) {
  return niveaux
    .map((b) => {
      const k = Math.round(b * 100);
      const clair = melange('#EADCC0', CIEL, b);
      const fonce = melange('#2A211C', CIEL, b);
      return `<linearGradient id="robe-couclair-${k}" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stop-color="${fonce}"/><stop offset=".52" stop-color="${fonce}"/>
        <stop offset=".64" stop-color="${clair}"/><stop offset="1" stop-color="${clair}"/></linearGradient>`;
    })
    .join('');
}

const CORPS = 'M132,62 C120,60 100,66 86,65 C74,64 64,58 56,60 C50,61 46,64 44,70 C42,78 43,88 48,98 C52,104 60,107 70,107 C88,110 110,110 124,106 C136,103 146,98 149,88 C151,80 146,68 132,62 Z';
const TETE = 'M150,32 C156,24 166,22 172,25 C180,30 188,36 194,44 C197,48 195,53 190,54 C184,56 178,55 172,54 C166,53 160,52 156,48 C150,44 147,38 150,32 Z';

export function svgChevre(c, { brume = 0, herbe = '#6E8A42', classe = '' } = {}) {
  const R = ROBES[c.robe] || ROBES.chamoisee;
  const m = (col) => melange(col, CIEL, brume);
  const sombre = (col, t = 0.2) => m(melange(col, '#000000', t));
  const corps = R.corps === 'degrade' ? `url(#robe-couclair-${Math.round(brume * 100)})` : m(R.corps);
  const queue = R.corps === 'degrade' ? m(R.pattes) : sombre(R.corps, 0.12);
  const cou = m(R.cou || R.corps);
  const pattes = m(R.pattes);
  const pattesLoin = sombre(R.pattes, 0.22);
  const sabot = m('#1E1612');

  // Taches de la robe pie, toujours au même endroit pour une même chèvre.
  let taches = '';
  if (R.taches) {
    const graine = c.nom.length * 7 + c.nom.charCodeAt(0);
    const pos = [[72, 80, 13, 9], [104, 76, 11, 8], [124, 92, 9, 7], [88, 96, 10, 6]];
    taches = pos
      .filter((_, i) => (graine >> i) & 1 || i === 0)
      .map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${m(R.taches)}"/>`)
      .join('');
  }

  const raieDos = R.raie ? `<path d="M50,64 C62,59 74,64 88,65 C102,66 118,61 133,63" fill="none" stroke="${m(R.raie)}" stroke-width="3.5" stroke-linecap="round"/>` : '';
  const raieCou = R.raie ? `<path d="M128,66 C134,54 142,42 152,33" fill="none" stroke="${m(R.raie)}" stroke-width="3.5" stroke-linecap="round"/>` : '';
  const masque = R.masque ? `<path d="M166,28 C175,32 184,40 192,47 L189,52 C181,45 172,39 164,34 Z" fill="${m(R.masque)}"/>` : '';
  const museau = `<ellipse cx="190.5" cy="49.5" rx="5.5" ry="4.5" fill="${R.museau ? m(R.museau) : sombre(R.tete, 0.35)}"/>`;
  const cornes = c.cornes ? `<path d="M159,25 C157,15 151,9 143,6 C149,12 153,18 155,27 Z" fill="${m('#C9BC9C')}"/>` : '';
  const barbe = c.barbe ? `<path d="M178,54 C177,60 176,65 174,71 C179,66 182,60 184,55 Z" fill="${m(R.barbe)}"/>` : '';
  const pampille = c.pampilles ? `<path d="M161,57 C159,61 159,65 161,68 C163,65 164,61 163,57 Z" fill="${cou}"/>` : '';

  return `<svg class="ch ${classe}" viewBox="0 0 200 160" aria-hidden="true" focusable="false">
    <ellipse cx="98" cy="151" rx="60" ry="4.5" fill="#1E2A12" opacity="${(0.16 * (1 - brume)).toFixed(3)}"/>
    <path d="M57,96 C59,106 60,114 60,124 L58,146 L64,147 L68,124 C68,114 68,104 66,97 Z" fill="${pattesLoin}"/>
    <path d="M136,98 L143,98 L143,146 L137,147 Z" fill="${pattesLoin}"/>
    <path class="ch-queue" d="M47,66 C42,58 41,52 44,47 C47,53 49,59 51,65 Z" fill="${queue}"/>
    <path d="${CORPS}" fill="${corps}"/>
    ${taches}
    ${raieDos}
    <path d="M60,104 C60,111 65,116 71,116 C77,116 81,112 81,105 Z" fill="${m(R.pis)}"/>
    <path d="M44,92 C44,104 46,114 48,124 L46,146 L52,147 L56,125 C58,116 58,106 56,96 Z" fill="${pattes}"/>
    <path d="M122,100 L130,100 L131,146 L125,147 Z" fill="${pattes}"/>
    <path d="M45.5,145 h7.5 v4.5 h-7.5 Z M57.5,145 h7 v4 h-7 Z M124.5,145 h7 v4.5 h-7 Z M136.5,145 h7 v4 h-7 Z" fill="${sabot}"/>
    <g class="ch-cou">
      <circle cx="136" cy="74" r="13" fill="${cou}"/>
      <path d="M124,72 C128,58 138,44 150,32 L168,40 C162,52 156,66 150,84 C144,86 130,82 124,72 Z" fill="${cou}"/>
      ${raieCou}
      ${pampille}
      <g class="ch-tete"><g class="ch-tete-anim">
        ${cornes}
        <g class="ch-oreille">
          <path d="M157,30 C149,22 139,18 130,20 C136,26 146,32 155,36 Z" fill="${m(R.oreille)}"/>
          <rect x="139" y="22" width="5" height="4" rx="1" fill="${m('#F1C232')}" transform="rotate(-24 141.5 24)"/>
        </g>
        <path d="${TETE}" fill="${m(R.tete)}"/>
        ${masque}
        ${museau}
        <circle cx="193.5" cy="46" r="0.9" fill="#120B07"/>
        <g class="ch-oeil"><circle cx="171" cy="33" r="2.3" fill="#1A120D"/><circle cx="170.3" cy="32.3" r=".7" fill="#FFF3D6"/></g>
        ${barbe}
      </g></g>
    </g>
    <path d="M150,152 C152,140 156,130 160,122 C160,134 162,142 164,152 C166,138 170,126 176,116 C175,130 175,142 176,152 C178,140 183,132 191,125 C187,138 186,146 186,152 Z" fill="${m(herbe)}"/>
  </svg>`;
}
