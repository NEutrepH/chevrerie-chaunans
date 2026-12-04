import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mouvementReduit } from './utils.js';

export let lenis = null;

export function initScroll() {
  if (mouvementReduit) return;
  lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

export function allerA(cible, options = {}) {
  const el = typeof cible === 'string' ? document.querySelector(cible) : cible;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.6, ...options });
  else el.scrollIntoView({ behavior: mouvementReduit ? 'auto' : 'smooth' });
}

let verrous = 0;
export function bloquerScroll() {
  verrous++;
  lenis?.stop();
  document.documentElement.classList.add('scroll-bloque');
}
export function debloquerScroll() {
  verrous = Math.max(0, verrous - 1);
  if (verrous) return;
  lenis?.start();
  document.documentElement.classList.remove('scroll-bloque');
}
