let minuteur = 0;

export function toast(message, duree = 4500) {
  const el = document.querySelector('.toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('est-visible');
  clearTimeout(minuteur);
  minuteur = setTimeout(() => el.classList.remove('est-visible'), duree);
}
