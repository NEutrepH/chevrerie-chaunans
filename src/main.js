import '@fontsource/young-serif/400.css';
import '@fontsource-variable/bricolage-grotesque/standard.css';
import './styles/base.css';
import './styles/sections.css';
import './styles/boutique.css';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

import { CONFIG } from './config.js';
import { mouvementReduit } from './utils.js';
import { texturesFerme } from './textures.js';
import { initScroll, bloquerScroll, debloquerScroll } from './scroll.js';
import { intro } from './modules/intro.js';
import { initEntete } from './modules/entete.js';
import { initHero, entreeHero } from './modules/hero.js';
import { initGrange } from './modules/grange.js';
import { initHistoire } from './modules/histoire.js';
import { initTroupeau } from './modules/troupeau.js';
import { initCarrelage } from './modules/carrelage.js';
import { initAffinage } from './modules/affinage.js';
import { initSavonnerie } from './modules/savonnerie.js';
import { initBoutique } from './modules/boutique.js';
import { initVisite } from './modules/visite.js';
import { remplirCoordonnees, initInfos } from './modules/infos.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

async function demarrer() {
  texturesFerme();
  remplirCoordonnees();
  initScroll();

  const jouerIntro =
    CONFIG.options.intro && !mouvementReduit && document.documentElement.classList.contains('intro-en-cours') && window.scrollY < 40 && !location.hash;
  if (jouerIntro) bloquerScroll();

  initEntete();
  initHero();
  initGrange();
  initTroupeau();
  initCarrelage();
  initAffinage();
  initSavonnerie();
  initVisite();
  initInfos();
  initBoutique();

  await document.fonts.ready;
  initHistoire();
  ScrollTrigger.refresh();

  await intro(jouerIntro);
  try {
    sessionStorage.setItem('intro-vue', '1');
  } catch {
    /* navigation privée : l'intro rejouera, ce n'est pas grave */
  }
  if (jouerIntro) debloquerScroll();
  entreeHero();
  montrerApercu();

  window.addEventListener('load', () => ScrollTrigger.refresh());
}

// Le bandeau « Aperçu du site », tant que le contenu est provisoire
function montrerApercu() {
  const bandeau = document.querySelector('.apercu');
  if (!bandeau) return;
  try {
    if (sessionStorage.getItem('apercu-ferme')) return bandeau.remove();
  } catch {
    /* pas de stockage : on l'affiche quand même */
  }
  setTimeout(() => (bandeau.hidden = false), 1200);
  bandeau.querySelector('.apercu__fermer').addEventListener('click', () => {
    bandeau.remove();
    try {
      sessionStorage.setItem('apercu-ferme', '1');
    } catch {
      /* rien à faire */
    }
  });
}

demarrer();
