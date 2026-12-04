// La chèvre de l'accueil : elle suit la souris des yeux (pupilles horizontales), cligne, bouge les oreilles.
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { $, $$, mouvementReduit, tactile } from '../utils.js';

export function initHero() {
  const svg = $('.chevre-face');
  if (!svg) return;
  const tete = $('.cf-tete', svg);
  const yeux = $$('.cf-oeil', svg);
  const pupilles = $$('.cf-pupille', svg);
  const bulle = $('.hero__bulle');
  const hero = $('.hero');

  gsap.set(tete, { svgOrigin: '200 320' });
  gsap.set('.cf-oreille--g', { svgOrigin: '152 135' });
  gsap.set('.cf-oreille--d', { svgOrigin: '248 135' });

  const px = pupilles.map((p) => gsap.quickTo(p, 'x', { duration: 0.35, ease: 'power3' }));
  const py = pupilles.map((p) => gsap.quickTo(p, 'y', { duration: 0.35, ease: 'power3' }));
  const rot = gsap.quickTo(tete, 'rotation', { duration: 0.9, ease: 'power3' });

  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(hero);

  const regarder = (x, y) => {
    yeux.forEach((oeil, i) => {
      const r = oeil.getBoundingClientRect();
      const dx = x - (r.left + r.width / 2);
      const dy = y - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const force = Math.min(1, d / 260);
      px[i]((dx / d) * 6.5 * force);
      py[i]((dy / d) * 2.6 * force);
    });
    rot(((x / innerWidth) - 0.6) * 7);
  };

  if (!tactile && !mouvementReduit) {
    window.addEventListener(
      'pointermove',
      (e) => {
        if (visible) regarder(e.clientX, e.clientY);
      },
      { passive: true },
    );
  }

  if (!mouvementReduit) {
    const cligner = () => {
      gsap.to($$('.cf-oeil-int', svg), { scaleY: 0.08, duration: 0.07, yoyo: true, repeat: 1, transformOrigin: '50% 50%', ease: 'power1.inOut' });
      gsap.delayedCall(2.2 + Math.random() * 4.5, cligner);
    };
    gsap.delayedCall(2.5, cligner);

    const oreille = () => {
      const gauche = Math.random() < 0.5;
      gsap.fromTo(
        gauche ? '.cf-oreille--g' : '.cf-oreille--d',
        { rotation: 0 },
        { rotation: gauche ? 9 : -9, duration: 0.11, yoyo: true, repeat: 3, ease: 'sine.inOut' },
      );
      gsap.delayedCall(3 + Math.random() * 5, oreille);
    };
    gsap.delayedCall(4, oreille);
  }

  // Un clic : elle répond
  const repliques = ['Bêêê.', 'Mêêê ?', 'Bêê, bêê.'];
  let n = 0;
  $('.hero__chevre-bouton').addEventListener('click', () => {
    bulle.textContent = repliques[n++ % repliques.length];
    gsap.killTweensOf(bulle);
    gsap.timeline()
      .fromTo(bulle, { opacity: 0, scale: 0.3, rotate: -8 }, { opacity: 1, scale: 1, rotate: 0, duration: 0.45, ease: 'back.out(2.4)' })
      .to(bulle, { opacity: 0, y: -10, duration: 0.35, delay: 1.3 });
    gsap.fromTo(tete, { rotation: -5 }, { rotation: 5, duration: 0.09, yoyo: true, repeat: 5, ease: 'sine.inOut', onComplete: () => rot(0) });
  });
}

// Entrée de l'accueil, juste après l'intro
export function entreeHero() {
  const titre = $('.hero__titre');
  const elts = ['.hero .pastille', '.hero__chapo', '.hero__actions'];
  gsap.set([titre, ...elts], { visibility: 'visible' });
  if (mouvementReduit) return;

  const split = SplitText.create(titre, { type: 'chars' });
  const tl = gsap.timeline();
  tl.from(split.chars, { yPercent: 70, opacity: 0, rotate: 7, duration: 1.1, ease: 'expo.out', stagger: 0.035 })
    .from(elts, { y: 18, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1 }, 0.35)
    .from('.chevre-face', { yPercent: 28, duration: 1.4, ease: 'expo.out' }, 0.1)
    .from('.cf-tete', { rotation: 10, duration: 1.6, ease: 'elastic.out(1, 0.5)' }, 0.3);
}
