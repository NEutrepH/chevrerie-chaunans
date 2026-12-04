// Le récit s'éclaire mot à mot, la frise se remplit en descendant.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { $, $$, mouvementReduit } from '../utils.js';

export function initHistoire() {
  const section = $('.histoire');
  if (!section || mouvementReduit) return;

  $$('.histoire__recit > p', section).forEach((p) => {
    const split = SplitText.create(p, { type: 'words', wordsClass: 'mot' });
    gsap.fromTo(
      split.words,
      { opacity: 0.2 },
      {
        opacity: 1,
        ease: 'none',
        stagger: 0.1,
        scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 48%', scrub: true },
      },
    );
  });

  const frise = $('.frise', section);
  const items = $$('li', frise).filter((li) => !li.hidden);
  const vertical = matchMedia('(max-width: 820px)').matches;
  frise.style.setProperty('--colonnes', items.length);
  ScrollTrigger.create({
    trigger: frise,
    start: 'top 80%',
    end: 'bottom 55%',
    scrub: 0.5,
    onUpdate: (st) => {
      const p = st.progress;
      $('.frise__progres', frise).style.transform = vertical ? `scaleY(${p})` : `scaleX(${p})`;
      items.forEach((li, i) => li.classList.toggle('est-atteint', p >= (vertical ? i / items.length : i / items.length) - 0.001));
    },
  });
}
