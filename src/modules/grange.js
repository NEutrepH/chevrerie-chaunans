// Les deux portes de la grange s'ouvrent au défilement et laissent voir l'intérieur.
import { gsap } from 'gsap';
import { $, $$, hasard, mouvementReduit } from '../utils.js';

export function initGrange() {
  const grange = $('.grange');
  if (!grange) return;

  // Poussière dans la lumière
  const r = hasard(9);
  $('.grange__poussiere', grange).innerHTML = Array.from({ length: 34 }, () => {
    const s = `left:${(r() * 100).toFixed(1)}%;top:${(30 + r() * 65).toFixed(1)}%;--t:${(1.5 + r() * 3).toFixed(1)}px;--d:${(7 + r() * 8).toFixed(1)}s;--r:${(-r() * 12).toFixed(1)}s;--x:${((r() - 0.5) * 90).toFixed(0)}px`;
    return `<i style="${s}"></i>`;
  }).join('');

  // La croix de Saint-André suit les proportions de la porte
  const croix = () => {
    const porte = $('.porte', grange).getBoundingClientRect();
    const cadre = parseFloat(getComputedStyle(grange).getPropertyValue('--cadre')) || 24;
    const w = porte.width - cadre * 2;
    const h = porte.height - cadre * 2;
    grange.style.setProperty('--diag-l', `${Math.hypot(w, h).toFixed(1)}px`);
    grange.style.setProperty('--diag-a', `${((Math.atan2(h, w) * 180) / Math.PI).toFixed(2)}deg`);
  };
  croix();
  window.addEventListener('resize', croix);

  if (mouvementReduit) return;

  const [gauche, droite] = $$('.porte', grange);
  const tl = gsap.timeline({
    scrollTrigger: { trigger: grange, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
    defaults: { ease: 'none' },
  });
  tl.to(gauche, { rotateY: -3, duration: 0.07 })
    .to(droite, { rotateY: 3, duration: 0.07 }, '<')
    .to(gauche, { rotateY: -2, duration: 0.03 })
    .to(droite, { rotateY: 2, duration: 0.03 }, '<')
    .to(gauche, { rotateY: -112, duration: 0.55, ease: 'power2.inOut' })
    .to(droite, { rotateY: 112, duration: 0.55, ease: 'power2.inOut' }, '<')
    .to('.grange__lumiere', { opacity: 1, duration: 0.4 }, '<')
    .fromTo('.grange__titre', { opacity: 0, scale: 0.8, y: 40 }, { opacity: 1, scale: 1, y: 0, duration: 0.42, ease: 'power2.out' }, '<0.12')
    .to({}, { duration: 0.25 });
}
