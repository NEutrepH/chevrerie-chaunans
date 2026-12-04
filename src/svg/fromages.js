// Illustrations des produits (viewBox 240 × 180, posés sur une ligne à y = 172).
import { hasard } from '../utils.js';

let n = 0;

export const MARQUE_CHEVRE = `
  <path fill-rule="evenodd" d="M30,98 C29,72 33,50 44,34 C50,28 58,27 65,31 C73,36 80,43 86,51 C89,55 88,60 83,62 C78,63 73,63 69,62 C64,61 60,62 58,67 C56,76 58,87 64,98 Z M60.4,40 a2.6,2.2 0 1 0 5.2,0 a2.6,2.2 0 1 0 -5.2,0 Z"/>
  <path d="M44,37 C41,25 33,15 21,10 C31,19 36,28 38,39 Z"/>
  <path d="M47,41 C39,40 30,43 23,49 C31,51 41,50 49,46 Z"/>
  <path d="M71,62 C71,70 69,78 65,85 C63,77 63,69 65,62 Z"/>`;

const ombre = (id, rx = 78, cy = 172) =>
  `<radialGradient id="o${id}"><stop offset="0" stop-color="#2B1C13" stop-opacity=".32"/><stop offset="1" stop-color="#2B1C13" stop-opacity="0"/></radialGradient>
   <ellipse cx="120" cy="${cy}" rx="${rx}" ry="9" fill="url(#o${id})"/>`;

// Quelques brins de paille sous les fromages.
function paille(graine) {
  const r = hasard(graine);
  let d = '';
  for (let i = 0; i < 16; i++) {
    const x = 46 + r() * 148;
    const y = 166 + r() * 8;
    const l = 14 + r() * 26;
    const a = (r() - 0.5) * 0.5;
    d += `M${x.toFixed(1)},${y.toFixed(1)} l${(Math.cos(a) * l).toFixed(1)},${(Math.sin(a) * l).toFixed(1)} `;
  }
  return `<path d="${d}" stroke="#C9A54A" stroke-width="1.6" stroke-linecap="round" opacity=".85"/>`;
}

function rides(cx, haut, bas, rx, couleur, nb, graine) {
  const r = hasard(graine);
  let d = '';
  for (let k = 0; k < nb; k++) {
    const y = haut + ((bas - haut) * (k + 0.7)) / (nb + 0.4);
    let x = cx - rx + 4 + r() * 8;
    d += `M${x.toFixed(1)},${y.toFixed(1)} `;
    while (x < cx + rx - 10) {
      const pas = 7 + r() * 9;
      d += `q${(pas / 2).toFixed(1)},${((r() - 0.5) * 5).toFixed(1)} ${pas.toFixed(1)},${((r() - 0.5) * 2).toFixed(1)} `;
      x += pas;
    }
  }
  return `<path d="${d}" fill="none" stroke="${couleur}" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>`;
}

function points(zone, couleur, nb, graine, rmax = 2.2) {
  const r = hasard(graine);
  let s = '';
  for (let i = 0; i < nb; i++) {
    const x = zone[0] + r() * (zone[2] - zone[0]);
    const y = zone[1] + r() * (zone[3] - zone[1]);
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.5 + r() * rmax).toFixed(1)}"/>`;
  }
  return `<g fill="${couleur}">${s}</g>`;
}

function crottin(id, o) {
  const cx = 120;
  const base = 168;
  const top = base - o.h;
  const ry = o.rx * 0.28;
  return `<defs><linearGradient id="g${id}" x1="0" x2="1">
      <stop offset="0" stop-color="${o.c3}"/><stop offset=".35" stop-color="${o.c1}"/><stop offset=".72" stop-color="${o.c2}"/><stop offset="1" stop-color="${o.c3}"/>
    </linearGradient></defs>
    ${ombre(id, o.rx + 30)}
    ${paille(id * 13)}
    <path d="M${cx - o.rx},${top} L${cx - o.rx},${base} A${o.rx},${ry} 0 0 0 ${cx + o.rx},${base} L${cx + o.rx},${top} Z" fill="url(#g${id})"/>
    ${o.rides ? rides(cx, top + ry, base + ry * 0.6, o.rx, o.ride, o.rides, id * 7) : ''}
    <ellipse cx="${cx}" cy="${top}" rx="${o.rx}" ry="${ry}" fill="${o.dessus}"/>
    ${o.taches ? points([cx - o.rx * 0.7, top - ry * 0.5, cx + o.rx * 0.7, top + ry * 0.5], o.tache, o.taches, id * 3, 1.6) : ''}
    ${o.taches ? points([cx - o.rx + 6, top + ry + 4, cx + o.rx - 6, base], o.tache, o.taches, id * 5, 1.8) : ''}
    ${o.reflet ? `<ellipse cx="${cx - o.rx * 0.3}" cy="${top - 1}" rx="${o.rx * 0.45}" ry="${ry * 0.38}" fill="#fff" opacity=".7"/>` : ''}`;
}

function faisselle(id) {
  const trous = [];
  for (let row = 0; row < 3; row++) {
    for (let k = 0; k < 7; k++) trous.push(`<circle cx="${92 + k * 9.4 + (row % 2) * 4.7}" cy="${98 + row * 8}" r="1.6"/>`);
  }
  return `<defs><linearGradient id="g${id}" x1="0" x2="1"><stop offset="0" stop-color="#D9DEDB"/><stop offset=".4" stop-color="#FAFBFA"/><stop offset="1" stop-color="#CCD3CF"/></linearGradient></defs>
    ${ombre(id, 80)}
    <path d="M84,86 L156,86 L154,124 L86,124 Z" fill="url(#g${id})"/>
    <g fill="#B4BDB8">${trous.join('')}</g>
    <ellipse cx="120" cy="86" rx="36" ry="8" fill="#E8ECEA"/>
    <ellipse cx="120" cy="87.5" rx="32" ry="6" fill="#FFFDF5"/>
    <path d="M64,118 L176,118 L166,168 L74,168 Z" fill="url(#g${id})"/>
    <ellipse cx="120" cy="118" rx="56" ry="11" fill="#F3F5F4" stroke="#CCD3CF" stroke-width="1.5"/>
    <ellipse cx="120" cy="119" rx="47" ry="7.5" fill="#DDE2DF"/>
    <path d="M86,124 L154,124 L154,119 L86,119 Z" fill="url(#g${id})"/>
    <path d="M74,150 L166,150" stroke="#C3CAC6" stroke-width="1.5"/>`;
}

function potHerbes(id) {
  return `${ombre(id, 62)}
    <rect x="84" y="98" width="72" height="72" rx="12" fill="#F7F6EF" opacity=".55" stroke="#FFFFFF" stroke-width="2"/>
    <rect x="89" y="112" width="62" height="54" rx="8" fill="#FBF8EE"/>
    ${points([92, 114, 148, 164], '#6F8F4A', 26, id * 3, 1.4)}
    ${points([92, 114, 148, 164], '#3F5B2C', 12, id * 9, 1)}
    <path d="M80,100 C86,90 96,88 120,88 C144,88 154,90 160,100 C150,104 132,106 120,106 C104,106 90,104 80,100 Z" fill="#CFAE79"/>
    <path d="M84,104 C96,108 144,108 156,104" fill="none" stroke="#8A6A3E" stroke-width="2.2"/>
    <path d="M150,105 c6,4 8,10 6,16" fill="none" stroke="#8A6A3E" stroke-width="1.6" stroke-linecap="round"/>
    <rect x="98" y="128" width="44" height="20" rx="2" fill="#F1E5C8"/>
    <path d="M104,138 h32" stroke="#8A6A3E" stroke-width="1.4" stroke-dasharray="3 3"/>`;
}

function buche(id) {
  return `<defs><linearGradient id="g${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7C827E"/><stop offset=".5" stop-color="#626864"/><stop offset="1" stop-color="#4A4F4C"/></linearGradient></defs>
    ${ombre(id, 92)}
    <path d="M58,124 L176,124 L176,170 L58,170 Z" fill="url(#g${id})"/>
    <ellipse cx="58" cy="147" rx="13" ry="23" fill="#59605B"/>
    ${points([60, 126, 172, 168], '#EDEBE3', 46, id * 5, 2.6)}
    <ellipse cx="176" cy="147" rx="13.5" ry="23.5" fill="#3F4441"/>
    <ellipse cx="176" cy="147" rx="11.5" ry="21" fill="#F1E9D4"/>
    <ellipse cx="176" cy="147" rx="9.5" ry="18.5" fill="#FCF9F0"/>`;
}

function pyramide(id) {
  return `${ombre(id, 74)}
    <path d="M86,170 L150,170 L139,96 L99,96 Z" fill="#6A706C"/>
    <path d="M150,170 L172,160 L157,92 L139,96 Z" fill="#525855"/>
    <path d="M99,96 L139,96 L157,92 L119,90 Z" fill="#848A86"/>
    ${points([92, 100, 146, 168], '#ECEAE2', 30, id * 7, 2.4)}
    ${points([142, 96, 166, 164], '#D8D6CE', 12, id * 11, 1.8)}`;
}

function tomme(id) {
  return `${ombre(id, 86)}
    <path d="M60,140 L178,110 L196,130 L78,162 Z" fill="#F3E3B6"/>
    <path d="M78,162 L196,130 L196,152 L78,176 Z" fill="#E6D29E"/>
    <path d="M60,140 L78,162 L78,176 L60,154 Z" fill="#D9C48C"/>
    <path d="M178,110 L196,130 L196,152 L189,145 L189,128 L172,112 Z" fill="#9C6B3A"/>
    <g fill="#D5BE82"><ellipse cx="110" cy="138" rx="3" ry="1.8"/><ellipse cx="140" cy="128" rx="2.4" ry="1.5"/><ellipse cx="160" cy="124" rx="2" ry="1.2"/><ellipse cx="124" cy="150" rx="2.2" ry="1.4"/></g>
    <g fill="#CDB476"><ellipse cx="120" cy="164" rx="2.6" ry="2"/><ellipse cx="150" cy="156" rx="2" ry="1.6"/><ellipse cx="176" cy="148" rx="1.8" ry="1.4"/></g>`;
}

function savon(id, teinte) {
  const fonce = ombrer(teinte, 0.16);
  const tresFonce = ombrer(teinte, 0.32);
  return `${ombre(id, 82)}
    <path d="M60,128 L60,150 Q60,168 78,168 L162,168 Q180,168 180,150 L180,128 Z" fill="${fonce}"/>
    <rect x="60" y="100" width="120" height="50" rx="17" fill="${teinte}"/>
    <rect x="70" y="108" width="100" height="34" rx="11" fill="none" stroke="${tresFonce}" stroke-opacity=".45" stroke-width="1.5"/>
    <g fill="${tresFonce}" fill-opacity=".55" transform="translate(76 112) scale(.25)">${MARQUE_CHEVRE}</g>
    <text x="137" y="130" text-anchor="middle" font-family="Bricolage Grotesque Variable, sans-serif" font-size="9" font-weight="700" letter-spacing="1.2" fill="${tresFonce}" fill-opacity=".6">CHAUNANS</text>`;
}

function ombrer(hex, t) {
  const a = parseInt(hex.slice(1), 16);
  const f = (v) => Math.round(v * (1 - t));
  return '#' + ((1 << 24) | (f(a >> 16) << 16) | (f((a >> 8) & 255) << 8) | f(a & 255)).toString(16).slice(1);
}

export function illustration(p) {
  const id = `f${++n}`;
  const num = n;
  let corps = '';
  switch (p.illu) {
    case 'crottin-frais':
      corps = crottin(num, { h: 62, rx: 40, c1: '#FFFFFF', c2: '#F2EEE3', c3: '#DCD5C4', dessus: '#FFFEF8', reflet: true });
      break;
    case 'crottin-affine':
      corps = crottin(num, { h: 54, rx: 37, c1: '#F6EBD0', c2: '#E8D8B1', c3: '#CDB98A', dessus: '#F1E3BF', rides: 3, ride: '#B59D6A', taches: 6, tache: '#C9B98E' });
      break;
    case 'crottin-sec':
      corps = crottin(num, { h: 45, rx: 33, c1: '#E6CE97', c2: '#D6BA7C', c3: '#B49560', dessus: '#DFC489', rides: 5, ride: '#97794A', taches: 14, tache: '#8F9B9F' });
      break;
    case 'faisselle':
      corps = faisselle(num);
      break;
    case 'pot-herbes':
      corps = potHerbes(num);
      break;
    case 'buche':
      corps = buche(num);
      break;
    case 'pyramide':
      corps = pyramide(num);
      break;
    case 'tomme':
      corps = tomme(num);
      break;
    case 'savon':
      corps = savon(num, p.teinte || '#EFE7D6');
      break;
  }
  return `<svg class="illu" viewBox="30 62 180 120" aria-hidden="true" focusable="false" data-illu="${id}">${corps}</svg>`;
}
