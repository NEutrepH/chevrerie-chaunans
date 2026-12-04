// L'herbe du pré se retourne, carreau par carreau, en faïence de fromagerie.
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { $, $$, mouvementReduit } from '../utils.js';

export function initCarrelage() {
  const section = $('.carrelage');
  if (!section || mouvementReduit) return;
  const grille = $('.carrelage__grille', section);
  const grand = $('.carrelage__grand', section);
  const sous = $('.carrelage__sous', section);
  const split = SplitText.create(grand, { type: 'chars' });
  let tl = null;
  let largeur = 0;

  const construire = () => {
    if (innerWidth === largeur && tl) return;
    largeur = innerWidth;
    const t = innerWidth < 700 ? 72 : 96;
    const cols = Math.ceil(innerWidth / t);
    const rows = Math.ceil(window.innerHeight / t) + 1;
    grille.style.setProperty('--t', `${t}px`);
    grille.style.gridTemplateColumns = `repeat(${cols}, ${t}px)`;
    grille.innerHTML = '<div class="tuile"><i class="tuile__av"></i><i class="tuile__ar"></i></div>'.repeat(cols * rows);
    const tuiles = $$('.tuile', grille);

    if (tl) {
      tl.scrollTrigger.kill();
      tl.kill();
    }
    gsap.set(tuiles, { transformPerspective: 600 });
    tl = gsap.timeline({ scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.5 } });
    tl.to(tuiles, { rotateY: 180, ease: 'power2.inOut', duration: 1, stagger: { grid: [rows, cols], from: 'center', amount: 1.3 } })
      .fromTo(split.chars, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, stagger: 0.04, ease: 'power3.out' }, 1.25)
      .fromTo(sous, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4 }, 1.6)
      .to({}, { duration: 0.35 });
  };
  construire();
  let attente;
  window.addEventListener('resize', () => {
    clearTimeout(attente);
    attente = setTimeout(construire, 250);
  });
}
