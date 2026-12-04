// Le pré et ses cinquante chèvres. Elles broutent ; la main pleine de foin les fait relever la tête.
import { $, $$, hasard, echappe, tactile, mouvementReduit } from '../utils.js';
import { TROUPEAU } from '../data/troupeau.js';
import { svgChevre, degradesRobes, ROBES } from '../svg/chevre.js';
import { CONFIG } from '../config.js';
import { bloquerScroll, debloquerScroll } from '../scroll.js';
import { toast } from './toast.js';

// Cinq rangées, de la plus lointaine à la plus proche.
const RANGS = [
  { n: 12, bas: 49, s: 0.4, brume: 0.36 },
  { n: 11, bas: 40, s: 0.52, brume: 0.25 },
  { n: 10, bas: 30, s: 0.66, brume: 0.14 },
  { n: 9, bas: 18.5, s: 0.82, brume: 0.05 },
  { n: 8, bas: 6, s: 1, brume: 0 },
];

export function initTroupeau() {
  const section = $('#troupeau');
  if (!section) return;
  const pre = $('.pre', section);
  const champ = $('.pre__champ', section);
  const nomsCalque = $('.pre__noms', section);
  const decor = $('.pre__decor', section);

  dessinerDecor(decor);

  // Placement des chèvres
  const r = hasard(2026);
  const chevres = [];
  const noms = [];
  let k = 0;
  RANGS.forEach((rang, ri) => {
    for (let i = 0; i < rang.n && k < TROUPEAU.length; i++, k++) {
      const c = TROUPEAU[k];
      const x = ((i + 0.5) / rang.n) * 100 + (r() - 0.5) * (52 / rang.n) + (ri % 2 ? 1.6 : -1.6);
      const bas = rang.bas + (r() - 0.5) * 3.2;
      const f = r() < 0.5 ? -1 : 1;
      const vars = `--x:${x.toFixed(2)};--b:${bas.toFixed(2)};--s:${rang.s};--f:${f}`;
      chevres.push(
        `<button class="chevre" type="button" data-i="${k}" style="${vars};--z:${(ri + 1) * 10 + (i % 3)};--d:${(-r() * 4).toFixed(2)}s;--d2:${(-r() * 6).toFixed(2)}s"
          aria-label="${echappe(c.nom)}, chèvre ${ROBES[c.robe].label.toLowerCase()}. Ouvrir sa fiche.">${svgChevre(c, { brume: rang.brume })}</button>`,
      );
      noms.push(`<span class="nom-chevre" data-i="${k}" style="${vars}">${echappe(c.nom)}</span>`);
    }
  });
  champ.innerHTML = chevres.join('');
  nomsCalque.innerHTML = noms.join('');
  const elts = $$('.chevre', champ);
  const etiquettes = $$('.nom-chevre', nomsCalque);

  // Lever / baisser la tête
  const lever = (i, duree = 900) => {
    const c = elts[i];
    c.classList.add('est-levee');
    clearTimeout(c._t);
    c._t = setTimeout(() => {
      if (c._survol) return lever(i, 500);
      c.classList.remove('est-levee');
    }, duree);
  };
  const montrerNom = (i, oui) => {
    const e = etiquettes[i];
    clearTimeout(e._t);
    if (oui) e.classList.add('est-visible');
    else e._t = setTimeout(() => e.classList.remove('est-visible'), 500);
  };

  // Compteur « vous en avez salué … »
  const salues = new Set();
  const compteur = $('[data-salues]', section);
  const saluer = (i) => {
    if (!CONFIG.options.compteurTroupeau || salues.has(i)) return;
    salues.add(i);
    compteur.textContent = salues.size;
    if (salues.size === TROUPEAU.length) {
      toast('Tout le troupeau vous a dit bonjour. Il ne reste plus qu’à venir les voir en vrai.');
      elts
        .map((el, j) => [j, parseFloat(el.style.getPropertyValue('--x'))])
        .sort((a, b) => a[1] - b[1])
        .forEach(([j], n) => setTimeout(() => lever(j, 2200), n * 45));
    }
  };

  // La main pleine de foin (souris)
  const main = $('.main-foin', pre);
  let pointeur = null;
  let enAttente = false;
  const suivre = () => {
    enAttente = false;
    if (!pointeur) return;
    const p = pre.getBoundingClientRect();
    main.style.transform = `translate(${pointeur.x - p.left}px, ${pointeur.y - p.top}px)`;
    // Les chèvres proches de la main relèvent la tête, attirées par le foin
    const positions = elts.map((c) => c.getBoundingClientRect());
    positions.forEach((b, i) => {
      const f = elts[i].style.getPropertyValue('--f') === '-1' ? -1 : 1;
      const hx = b.left + b.width * (f > 0 ? 0.82 : 0.18);
      const hy = b.top + b.height * 0.5;
      if (Math.hypot(pointeur.x - hx, pointeur.y - hy) < b.width * 0.95) lever(i, 700);
    });
  };
  if (!tactile) {
    pre.addEventListener('pointermove', (e) => {
      pointeur = { x: e.clientX, y: e.clientY };
      pre.classList.add('a-la-main');
      if (!enAttente) {
        enAttente = true;
        requestAnimationFrame(suivre);
      }
    });
    pre.addEventListener('pointerleave', () => {
      pointeur = null;
      pre.classList.remove('a-la-main');
    });
  }

  elts.forEach((c, i) => {
    c.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      c._survol = true;
      lever(i);
      montrerNom(i, true);
      saluer(i);
    });
    c.addEventListener('pointerleave', () => {
      c._survol = false;
      montrerNom(i, false);
    });
    c.addEventListener('focus', () => {
      c._survol = true;
      lever(i);
      montrerNom(i, true);
    });
    c.addEventListener('blur', () => {
      c._survol = false;
      montrerNom(i, false);
    });
    c.addEventListener('click', (e) => {
      // Au doigt : premier contact = elle se présente, deuxième = sa fiche
      if (e.pointerType === 'touch' || (tactile && e.pointerType !== 'mouse')) {
        if (!etiquettes[i].classList.contains('est-visible')) {
          etiquettes.forEach((_, j) => j !== i && montrerNom(j, false));
          lever(i, 2600);
          montrerNom(i, true);
          clearTimeout(etiquettes[i]._fin);
          etiquettes[i]._fin = setTimeout(() => montrerNom(i, false), 2600);
          saluer(i);
          return;
        }
      }
      saluer(i);
      ouvrirFiche(i);
    });
  });

  // La vie du troupeau : de temps en temps, une chèvre relève la tête toute seule
  let vivant = null;
  new IntersectionObserver(
    ([e]) => {
      section.classList.toggle('est-visible', e.isIntersecting);
      clearInterval(vivant);
      if (!e.isIntersecting || mouvementReduit) return;
      vivant = setInterval(() => {
        const i = Math.floor(Math.random() * elts.length);
        if (!elts[i].classList.contains('est-levee')) lever(i, 1600 + Math.random() * 1200);
      }, 1100);
      if (tactile && !section._vague) {
        section._vague = true;
        elts
          .map((el, j) => [j, parseFloat(el.style.getPropertyValue('--x'))])
          .sort((a, b) => a[1] - b[1])
          .forEach(([j], n) => setTimeout(() => lever(j, 1400), 400 + n * 35));
      }
    },
    { threshold: 0.15 },
  ).observe(section);

  // Fiche d'une chèvre
  const fiche = $('.fiche');
  let courante = 0;
  const remplirFiche = (i) => {
    courante = (i + TROUPEAU.length) % TROUPEAU.length;
    const c = TROUPEAU[courante];
    $('.fiche__portrait', fiche).innerHTML = svgChevre(c, { herbe: '#7E9A4A' });
    $('.fiche__boucle', fiche).textContent = `Boucle n° ${c.numero}`;
    $('.fiche__nom', fiche).textContent = c.nom;
    $('[data-f="robe"]', fiche).textContent = ROBES[c.robe].label;
    $('[data-f="naissance"]', fiche).textContent = c.naissance;
    $('[data-f="caractere"]', fiche).textContent = c.caractere;
    $('[data-f="peche"]', fiche).textContent = c.peche.charAt(0).toUpperCase() + c.peche.slice(1) + '.';
  };
  const ouvrirFiche = (i) => {
    remplirFiche(i);
    if (!fiche.open) {
      fiche.showModal();
      bloquerScroll();
    }
  };
  fiche.addEventListener('close', () => {
    debloquerScroll();
    elts[courante]?.focus({ preventScroll: true });
  });
  fiche.addEventListener('click', (e) => {
    if (e.target === fiche) fiche.close();
  });
  $('.fiche__fermer', fiche).addEventListener('click', () => fiche.close());
  $('.fiche__prec', fiche).addEventListener('click', () => remplirFiche(courante - 1));
  $('.fiche__suiv', fiche).addEventListener('click', () => remplirFiche(courante + 1));
}

// ─── Le décor : le ciel, la crête du Jura et ses sapins, une ferme comtoise, le pré ───
function dessinerDecor(svg) {
  const r = hasard(25);
  const crete = (x) => 300 + 22 * Math.sin(x / 230 + 0.6) + 12 * Math.sin(x / 91 + 2.1);
  const colline = (x) => 430 + 30 * Math.sin(x / 300 + 2) + 14 * Math.sin(x / 120);
  const proche = (x) => 488 + 18 * Math.sin(x / 380 + 4) + 8 * Math.sin(x / 150 + 1);

  const courbe = (f, bas = 900) => {
    let d = `M0,${f(0).toFixed(1)}`;
    for (let x = 20; x <= 1600; x += 20) d += ` L${x},${f(x).toFixed(1)}`;
    return `${d} L1600,${bas} L0,${bas} Z`;
  };

  const sapins = (couleur, decalage, hMin, hMax, pas) => {
    let d = '';
    for (let x = -10; x < 1620; x += pas + r() * pas) {
      const base = crete(x) + decalage + r() * 24;
      const h = hMin + r() * (hMax - hMin);
      const w = h * 0.46;
      d += `M${(x - w / 2).toFixed(1)},${base.toFixed(1)} L${(x - w * 0.16).toFixed(1)},${(base - h * 0.42).toFixed(1)} L${(x - w * 0.34).toFixed(1)},${(base - h * 0.42).toFixed(1)} L${x.toFixed(1)},${(base - h).toFixed(1)} L${(x + w * 0.34).toFixed(1)},${(base - h * 0.42).toFixed(1)} L${(x + w * 0.16).toFixed(1)},${(base - h * 0.42).toFixed(1)} L${(x + w / 2).toFixed(1)},${base.toFixed(1)} Z `;
    }
    return `<path d="${d}" fill="${couleur}"/>`;
  };

  // Clôture sur la colline
  let piquets = '';
  for (let x = 40; x < 760; x += 38) {
    const y = colline(x) + 18;
    piquets += `<rect x="${x}" y="${(y - 22).toFixed(1)}" width="3.2" height="24" fill="#6E5A44"/>`;
  }
  const fil = (dy) => {
    let d = `M40,${(colline(40) + dy).toFixed(1)}`;
    for (let x = 60; x < 760; x += 20) d += ` L${x},${(colline(x) + dy).toFixed(1)}`;
    return `<path d="${d}" fill="none" stroke="#6E5A44" stroke-width="1" opacity=".7"/>`;
  };

  // Une ferme comtoise au loin, avec son grand toit et son tuyé
  const fx = 1190;
  const fy = colline(fx) + 4;
  const ferme = `<g>
    <rect x="${fx - 44}" y="${fy - 26}" width="88" height="27" fill="#EDE6D2"/>
    <path d="M${fx - 58},${fy - 22} L${fx - 18},${fy - 52} L${fx + 18},${fy - 52} L${fx + 58},${fy - 22} Z" fill="#6E5B4C"/>
    <path d="M${fx - 8},${fy - 52} L${fx},${fy - 64} L${fx + 8},${fy - 52} Z" fill="#5A4A3E"/>
    <rect x="${fx - 30}" y="${fy - 16}" width="12" height="17" fill="#5A4A3E"/>
    <rect x="${fx + 6}" y="${fy - 18}" width="8" height="7" fill="#5A4A3E"/>
    <rect x="${fx + 22}" y="${fy - 18}" width="8" height="7" fill="#5A4A3E"/>
  </g>`;

  // Bande d'herbe du premier plan, dont la couleur continue dans le carrelage
  let brins = 'M0,900 L0,852';
  for (let x = 0; x <= 1600; x += 9) {
    const h = 8 + r() * 22;
    brins += ` L${x + 3},${(852 - h).toFixed(1)} L${x + 6},852`;
  }
  brins += ' L1600,852 L1600,900 Z';

  let touffes = '';
  for (let i = 0; i < 26; i++) {
    const x = r() * 1600;
    const y = 560 + r() * 280;
    const h = 8 + r() * 14;
    touffes += `<path class="herbe-vent" style="animation-delay:${(-r() * 5).toFixed(2)}s" d="M${x.toFixed(0)},${y.toFixed(0)} l3,-${h.toFixed(0)} l2,${h.toFixed(0)} l3,-${(h * 0.8).toFixed(0)} l2,${(h * 0.8).toFixed(0)} l3,-${(h * 0.6).toFixed(0)} l2,${(h * 0.6).toFixed(0)} Z" fill="#5E7B35" opacity=".55"/>`;
  }

  svg.innerHTML = `
    <defs>
      <linearGradient id="pre-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEF0E3"/><stop offset="1" stop-color="#E3E7CF"/></linearGradient>
      <linearGradient id="pre-proche" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8CA356"/><stop offset="1" stop-color="#6A8540"/></linearGradient>
      ${degradesRobes(RANGS.map((x) => x.brume))}
    </defs>
    <rect width="1600" height="900" fill="url(#pre-ciel)"/>
    <circle cx="1270" cy="150" r="64" fill="#F5F1DC"/>
    <path d="${courbe(crete)}" fill="#B8C5A5"/>
    ${sapins('#5D7A5C', 4, 14, 34, 7)}
    ${sapins('#45614A', 14, 18, 40, 9)}
    <path d="${courbe(colline)}" fill="#A2B46E"/>
    ${fil(2)}${fil(-8)}${piquets}
    ${ferme}
    <path d="${courbe(proche)}" fill="url(#pre-proche)"/>
    ${touffes}
    <path d="${brins}" fill="#5E7B35"/>`;
}
