// Reference browser renderer for .yash v0.1. Builds DOM with textContent only (no innerHTML, no scripts).
import { SAFE_URL, SAFE_SRC, COLOR } from './yash.js';

const CSS = `
.yash-stage{position:relative;width:min(100%,var(--yash-max,420px));aspect-ratio:var(--ar);container-type:inline-size;overflow:hidden;margin:auto;font-family:system-ui,sans-serif;border-radius:12px}
.yash-scene{position:absolute;inset:0}
.yash-el{position:absolute;box-sizing:border-box;line-height:1.15}
.yash-button{display:flex;align-items:center;justify-content:center;border-radius:99px;font-weight:700;text-align:center}
.yash-image img{width:100%;height:100%;object-fit:cover;display:block}
.yash-el.tap{cursor:pointer}
.yash-el.tap:focus-visible{outline:.8cqw solid #000;outline-offset:.6cqw}
[hidden]{display:none!important}
@keyframes y-fade{from{opacity:0}}
@keyframes y-slide-up{from{opacity:0;transform:translateY(6cqw)}}
@keyframes y-pop{from{opacity:0;transform:scale(.6)}60%{transform:scale(1.08)}}
@keyframes y-float{50%{transform:translateY(-3cqw)}}
@keyframes y-pulse{50%{transform:scale(1.06)}}
@media (prefers-reduced-motion:reduce){.yash-el{animation:none!important}}`;

const col = (v, d) => (typeof v === 'string' && COLOR.test(v) ? v : d);
const div = cls => Object.assign(document.createElement('div'), { className: cls });

export function render(doc, root) {
  if (!document.getElementById('yash-css')) {
    const s = document.createElement('style');
    s.id = 'yash-css'; s.textContent = CSS; document.head.append(s);
  }
  root.replaceChildren();
  const [aw, ah] = String(doc.meta.aspect || '9:16').split(':').map(Number);
  const stage = div('yash-stage');
  stage.style.setProperty('--ar', `${aw || 9}/${ah || 16}`);
  const byId = new Map(), scenes = new Map();
  const go = id => scenes.forEach((n, k) => { n.hidden = k !== id; });
  const run = actions => (actions || []).forEach(a => {
    if (a.do === 'goto' && scenes.has(a.scene)) go(a.scene);
    else if (a.do === 'toggle' && byId.has(a.target)) byId.get(a.target).hidden = !byId.get(a.target).hidden;
    else if (a.do === 'url' && SAFE_URL.test(a.href)) window.open(a.href, '_blank', 'noopener,noreferrer');
  });
  for (const s of doc.scenes) {
    const sc = div('yash-scene');
    sc.style.background = col(s.background, col(doc.meta.background, '#fff'));
    (s.elements || []).forEach(e => sc.append(makeEl(e, run, byId)));
    scenes.set(s.id, sc); stage.append(sc);
  }
  root.append(stage);
  go(doc.scenes[0].id);
}

function makeEl(e, run, byId) {
  const n = div(`yash-el yash-${e.type}`), st = n.style;
  st.left = (e.x ?? 0) + '%'; st.top = (e.y ?? 0) + '%';
  if (e.w != null) st.width = e.w + '%';
  if (e.h != null) st.height = e.h + '%';
  if (e.type === 'text' || e.type === 'button') {
    n.textContent = e.text ?? '';
    st.fontSize = (e.size ?? 6) + 'cqw';
    st.color = col(e.color, '#111');
    if (e.bold) st.fontWeight = 700;
    if (e.align) st.textAlign = ['left', 'center', 'right'].includes(e.align) ? e.align : 'left';
  }
  if (e.type === 'button') st.background = col(e.fill, '#fff');
  if (e.type === 'shape') { st.background = col(e.fill, '#ccc'); if (e.shape === 'circle') st.borderRadius = '50%'; }
  if (e.type === 'image' && SAFE_SRC.test(e.src || '')) {
    const i = document.createElement('img');
    i.src = e.src; i.alt = e.alt || ''; n.append(i);
  }
  if (e.hidden) n.hidden = true;
  if (e.anim) {
    const a = e.anim, loop = a.loop ?? ['float', 'pulse'].includes(a.name);
    st.animation = `y-${a.name} ${+a.duration || 0.8}s ease ${+a.delay || 0}s ${loop ? 'infinite' : 1} both`;
  }
  if (e.on?.tap) {
    n.classList.add('tap'); n.tabIndex = 0; n.setAttribute('role', 'button');
    n.onclick = () => run(e.on.tap);
    n.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); run(e.on.tap); } };
  }
  if (e.id) byId.set(e.id, n);
  return n;
}
