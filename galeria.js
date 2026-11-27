// Galería de fotos estilo polaroid. Las fotos NO están en este repositorio: se piden a la
// Google Sheet del organizador y solo se entregan con la clave que va dentro de los links privados.
(() => {
'use strict';
const KEY = 'amigoSecreto.v1';
const unb64u = str => { str = str.replace(/-/g,'+').replace(/_/g,'/'); while (str.length % 4) str += '='; return Uint8Array.from(atob(str), c => c.charCodeAt(0)); };
function decode(tok){
  const raw = unb64u(tok); const k = raw.slice(0,4);
  const data = raw.slice(4).map((b,i) => b ^ k[i%4] ^ ((i*31+7) & 255));
  return JSON.parse(new TextDecoder().decode(data));
}
function access(){
  if (location.hash.startsWith('#r=')) {
    try { const d = decode(location.hash.slice(3)); return d.gk && d.a ? {gk: d.gk, api: d.a} : null; } catch (e) { return null; }
  }
  try { const S = JSON.parse(localStorage.getItem(KEY)); return S && S.galleryKey && S.api ? {gk: S.galleryKey, api: S.api} : null; } catch (e) { return null; }
}
const acc = access();
if (!acc) return;

const reveal = document.body.classList.contains('reveal');
const anchor = reveal ? document.getElementById('opened') : document.querySelector('header.top');
if (!anchor) return;

const css = document.createElement('style');
css.textContent = `
.gal{margin:26px -16px 6px;overflow:hidden;text-align:center}
.gal h3{margin:0 16px;font-size:30px;line-height:1.1}
.gal-sub{margin:4px 16px 0;font-size:14px;opacity:.85}
.gal-track{display:flex;gap:18px;width:max-content;padding:18px 9px 22px;animation:gal-move var(--dur,90s) linear infinite}
.gal:hover .gal-track,.gal:active .gal-track{animation-play-state:paused}
@keyframes gal-move{to{transform:translateX(-50%)}}
.pol{flex:none;background:#fff;padding:8px 8px 0;box-shadow:0 10px 22px rgba(0,0,0,.28);transform:rotate(var(--r));border-radius:3px}
.pol img{width:128px;height:150px;object-fit:cover;display:block;cursor:zoom-in;background:#eee}
.pol span{display:block;height:28px;line-height:28px;font-size:16px}
body:not(.reveal) .gal{margin:0 0 18px}
body:not(.reveal) .gal h3{color:var(--red)}
@media (prefers-reduced-motion:reduce){.gal{overflow-x:auto}.gal-track{animation:none}}
`;
document.head.appendChild(css);

const box = document.createElement('section');
box.className = 'gal';
box.innerHTML = `<h3 class="xmas">📸 Los protagonistas de esta Navidad</h3>
  <p class="gal-sub">Toca una foto para verla en grande</p><div class="gal-track"></div>`;
box.hidden = true;
anchor.after(box);

const TAGS = ['🎄','⭐','🎁','❄️','🦌','🎅','🔔','🍪','☃️','✨'];
fetch(acc.api + '?gallery=1&gk=' + encodeURIComponent(acc.gk))
  .then(r => r.json())
  .then(j => {
    if (!j.ok || !j.photos || !j.photos.length) { box.remove(); return; }
    const ph = j.photos.slice();
    for (let i = ph.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [ph[i], ph[k]] = [ph[k], ph[i]]; }
    const one = ph.map((src, i) => `<div class="pol" style="--r:${(Math.random() * 8 - 4).toFixed(1)}deg">
      <img src="${src}" alt="" loading="lazy" data-zoom><span>${TAGS[i % TAGS.length]}</span></div>`).join('');
    const track = box.querySelector('.gal-track');
    track.innerHTML = one + one;              // duplicado para que el carrusel no tenga fin
    track.style.setProperty('--dur', (ph.length * 4) + 's');
    box.hidden = false;
  })
  .catch(() => box.remove());
})();
