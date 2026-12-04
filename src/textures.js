// Textures dessinées au chargement : pas d'images à télécharger.
import { hasard } from './utils.js';

export function texturesFerme() {
  const s = document.documentElement.style;
  s.setProperty('--tex-foin', `url(${foin()})`);
  s.setProperty('--tex-grain', `url(${grain()})`);
  s.setProperty('--tex-usure', `url(${usure()})`);
}

// Brins de foin, raccordables dans les deux sens.
function foin(taille = 520) {
  const c = document.createElement('canvas');
  c.width = c.height = taille;
  const x = c.getContext('2d');
  const r = hasard(11);
  const teintes = ['#B8913A', '#C9A54A', '#A47F2E', '#DCC07A', '#EBD597', '#8E6C26'];
  x.lineCap = 'round';
  for (let i = 0; i < 240; i++) {
    const x0 = r() * taille;
    const y0 = r() * taille;
    const ang = (r() - 0.5) * Math.PI;
    const len = 24 + r() * 96;
    const courbe = (r() - 0.5) * 26;
    const x1 = x0 + Math.cos(ang) * len;
    const y1 = y0 + Math.sin(ang) * len;
    const cx = (x0 + x1) / 2 + Math.cos(ang + Math.PI / 2) * courbe;
    const cy = (y0 + y1) / 2 + Math.sin(ang + Math.PI / 2) * courbe;
    x.strokeStyle = teintes[(r() * teintes.length) | 0];
    x.globalAlpha = 0.22 + r() * 0.5;
    x.lineWidth = 0.6 + r() * 1.7;
    for (const dx of [-taille, 0, taille]) {
      for (const dy of [-taille, 0, taille]) {
        x.beginPath();
        x.moveTo(x0 + dx, y0 + dy);
        x.quadraticCurveTo(cx + dx, cy + dy, x1 + dx, y1 + dy);
        x.stroke();
      }
    }
  }
  return c.toDataURL('image/png');
}

// Grain de papier, en niveaux de gris.
function grain(taille = 220) {
  const c = document.createElement('canvas');
  c.width = c.height = taille;
  const x = c.getContext('2d');
  const img = x.createImageData(taille, taille);
  const r = hasard(5);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 150 + ((r() * 105) | 0);
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

// Masque d'encre usée pour les tampons et la peinture des portes.
function usure(taille = 260) {
  const c = document.createElement('canvas');
  c.width = c.height = taille;
  const x = c.getContext('2d');
  const r = hasard(23);
  x.fillStyle = '#000';
  x.fillRect(0, 0, taille, taille);
  x.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 520; i++) {
    x.globalAlpha = 0.25 + r() * 0.7;
    x.beginPath();
    x.arc(r() * taille, r() * taille, 0.4 + r() * r() * 3.2, 0, Math.PI * 2);
    x.fill();
  }
  return c.toDataURL('image/png');
}
