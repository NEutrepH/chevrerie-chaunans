// Trois pains de savon, et des bulles qui suivent la souris.
import { gsap } from 'gsap';
import { $, tactile, mouvementReduit } from '../utils.js';
import { PRODUITS } from '../data/produits.js';
import { illustration } from '../svg/fromages.js';

export function initSavonnerie() {
  const section = $('.savonnerie');
  if (!section) return;
  const pile = $('.savonnerie__pile', section);
  pile.innerHTML = PRODUITS.filter((p) => p.cat === 'savon')
    .slice(0, 3)
    .map((p) => `<div class="pain">${illustration(p)}</div>`)
    .join('');

  if (mouvementReduit) return;
  const calque = $('.savonnerie__bulles', section);
  let vivantes = 0;
  let dernier = 0;

  const souffler = (x, y, taille) => {
    if (vivantes > 36) return;
    vivantes++;
    const b = document.createElement('i');
    b.className = 'bulle';
    const t = taille ?? 10 + Math.random() * 30;
    b.style.setProperty('--t', `${t.toFixed(0)}px`);
    calque.append(b);
    gsap.set(b, { x: x - t / 2, y: y - t / 2, scale: 0.2 });
    gsap
      .timeline({
        onComplete: () => {
          b.remove();
          vivantes--;
        },
      })
      .to(b, { scale: 1, duration: 0.35, ease: 'back.out(2)' })
      .to(b, { y: `-=${140 + Math.random() * 240}`, x: `+=${(Math.random() - 0.5) * 120}`, duration: 2.4 + Math.random() * 1.8, ease: 'sine.out' }, 0)
      .to(b, { scale: 1.5, opacity: 0, duration: 0.16, ease: 'power2.out' });
  };

  section.addEventListener('pointermove', (e) => {
    const now = performance.now();
    if (now - dernier < (tactile ? 60 : 45)) return;
    dernier = now;
    const r = section.getBoundingClientRect();
    souffler(e.clientX - r.left, e.clientY - r.top);
  });

  // Quelques bulles montent toutes seules quand la section est visible
  let minuteur = null;
  new IntersectionObserver(([e]) => {
    clearInterval(minuteur);
    if (!e.isIntersecting) return;
    minuteur = setInterval(() => {
      const p = pile.getBoundingClientRect();
      const r = section.getBoundingClientRect();
      souffler(p.left - r.left + p.width * (0.25 + Math.random() * 0.5), p.top - r.top + p.height * 0.35, 8 + Math.random() * 16);
    }, 700);
  }).observe(section);
}
