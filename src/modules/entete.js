// En-tête : se cache quand on descend, revient quand on remonte, prend la couleur de la section.
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$ } from '../utils.js';
import { allerA, bloquerScroll, debloquerScroll } from '../scroll.js';

export function initEntete() {
  const entete = $('.entete');
  const menu = $('#menu');
  const bouton = $('.entete__menu');
  let dernier = 0;

  const surScroll = () => {
    const y = window.scrollY;
    if (document.body.classList.contains('menu-ouvert')) return;
    entete.classList.toggle('est-colle', y > 40);
    entete.classList.toggle('est-cache', y > 300 && y > dernier + 4);
    if (y < dernier - 4 || y <= 300) entete.classList.remove('est-cache');
    dernier = y;
  };
  window.addEventListener('scroll', surScroll, { passive: true });

  // Couleur de l'en-tête selon la section qui passe dessous
  $$('[data-theme]').forEach((section) => {
    if (section === document.body) return;
    ScrollTrigger.create({
      trigger: section,
      start: 'top 40px',
      end: 'bottom 40px',
      onToggle: (st) => st.isActive && (document.body.dataset.theme = section.dataset.theme),
    });
  });

  // Menu plein écran
  const ouvrir = (oui) => {
    menu.classList.toggle('est-ouvert', oui);
    menu.setAttribute('aria-hidden', String(!oui));
    bouton.setAttribute('aria-expanded', String(oui));
    $('.entete__menu-texte', bouton).textContent = oui ? 'Fermer' : 'Menu';
    document.body.classList.toggle('menu-ouvert', oui);
    if (oui) {
      entete.classList.remove('est-cache');
      bloquerScroll();
    } else debloquerScroll();
  };
  bouton.addEventListener('click', () => ouvrir(!menu.classList.contains('est-ouvert')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('est-ouvert')) ouvrir(false);
  });

  // Liens internes : défilement doux, et fermeture du menu
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const cible = document.querySelector(id);
    if (!cible) return;
    e.preventDefault();
    if (menu.classList.contains('est-ouvert')) ouvrir(false);
    allerA(cible, { offset: id === '#accueil' ? 0 : -10 });
    history.replaceState(null, '', id);
  });
}
