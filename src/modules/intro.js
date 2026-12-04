// Premier chargement : le lait monte et remplit l'écran, puis la page apparaît.
import { gsap } from 'gsap';
import { $ } from '../utils.js';

export function intro(jouer) {
  const el = $('.intro');
  const html = document.documentElement;
  if (!el || !jouer) {
    html.classList.remove('intro-en-cours');
    el?.remove();
    return Promise.resolve();
  }
  html.classList.add('intro-en-cours');

  const chemin = $('.intro__lait path', el);
  const pct = $('.intro__pct', el);
  const etat = { niveau: 0, amp: 26, phase: 0 };
  let raf = 0;

  const dessiner = () => {
    etat.phase += 0.075;
    const y0 = 1000 - etat.niveau * 1080;
    let d = `M0,${y0.toFixed(1)}`;
    for (let x = 0; x <= 1000; x += 25) {
      const y = y0 + Math.sin(x / 90 + etat.phase) * etat.amp + Math.sin(x / 37 - etat.phase * 1.6) * etat.amp * 0.35;
      d += ` L${x},${y.toFixed(1)}`;
    }
    chemin.setAttribute('d', `${d} L1000,1000 L0,1000 Z`);
    pct.textContent = Math.round(Math.min(1, etat.niveau) * 100);
    raf = requestAnimationFrame(dessiner);
  };
  dessiner();

  return new Promise((resolve) => {
    const tl = gsap.timeline({
      onComplete: () => {
        cancelAnimationFrame(raf);
        el.remove();
        html.classList.remove('intro-en-cours');
      },
    });
    tl.from('.intro__sceau', { scale: 0.55, rotate: -40, opacity: 0, duration: 1, ease: 'back.out(1.7)' })
      .from('.intro__texte', { opacity: 0, y: 10, duration: 0.5 }, 0.25)
      .to(etat, { niveau: 1, duration: 1.75, ease: 'power2.inOut' }, 0.15)
      .to(etat, { amp: 7, duration: 1.75, ease: 'power1.in' }, 0.15)
      .to('.intro__contenu', { opacity: 0, scale: 0.94, duration: 0.35, ease: 'power2.in' }, 1.65)
      .add(resolve, 1.85)
      .to(el, { opacity: 0, duration: 0.55, ease: 'power1.out' }, 1.9);
  });
}
