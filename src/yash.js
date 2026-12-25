// Reference parser + validator for the .yash format (spec v0.1). No dependencies.
export const VERSION = '0.1';
export const TYPES = ['text', 'image', 'shape', 'button'];
export const ANIMS = ['fade', 'slide-up', 'pop', 'float', 'pulse'];
export const ACTIONS = ['goto', 'toggle', 'url'];
export const SAFE_URL = /^(https?:|mailto:|tel:)/i;
export const SAFE_SRC = /^(https:|data:image\/(png|jpeg|gif|webp|svg\+xml)[;,])/i;
export const COLOR = /^(#[0-9a-f]{3,8}|[a-z]{3,20}|rgba?\([\d\s.,%]+\)|hsla?\([\d\s.,%deg]+\))$/i;

export function parse(text) {
  try { return JSON.parse(text); }
  catch (e) { throw new Error('Not valid JSON: ' + e.message); }
}

// Returns a list of human-readable problems. Empty list = valid.
export function validate(doc) {
  const errs = [];
  const err = (path, msg) => errs.push(`${path}: ${msg}`);
  if (!doc || typeof doc !== 'object') return ['(root): must be an object'];
  if (!/^0\.\d+$/.test(doc.yash || '')) err('yash', 'version string like "0.1" required');
  if (!doc.meta || typeof doc.meta.title !== 'string') err('meta.title', 'string required');
  if (doc.meta?.background && !COLOR.test(doc.meta.background)) err('meta.background', 'plain color required');
  if (!Array.isArray(doc.scenes) || !doc.scenes.length) { err('scenes', 'non-empty array required'); return errs; }

  const sceneIds = new Set(), elIds = new Set();
  doc.scenes.forEach((s, i) => {
    if (!s.id || typeof s.id !== 'string') err(`scenes[${i}].id`, 'string required');
    else if (sceneIds.has(s.id)) err(`scenes[${i}].id`, `duplicate "${s.id}"`);
    else sceneIds.add(s.id);
    if (s.background && !COLOR.test(s.background)) err(`scenes[${i}].background`, 'plain color required');
    (s.elements || []).forEach(e => e && e.id && elIds.add(e.id));
  });

  doc.scenes.forEach((s, i) => (s.elements || []).forEach((e, j) => {
    const p = `scenes[${i}].elements[${j}]`;
    if (!e || !TYPES.includes(e.type)) return err(p + '.type', `one of ${TYPES.join(', ')}`);
    for (const k of ['x', 'y', 'w', 'h'])
      if (e[k] !== undefined && !(e[k] >= 0 && e[k] <= 100)) err(`${p}.${k}`, 'number 0-100 (percent of scene)');
    for (const k of ['fill', 'color'])
      if (e[k] !== undefined && !COLOR.test(e[k])) err(`${p}.${k}`, 'plain color required (hex, name, rgb(), hsl())');
    if (e.type === 'image' && !SAFE_SRC.test(e.src || '')) err(p + '.src', 'https: or data:image/ URL required');
    if (e.anim && !ANIMS.includes(e.anim.name)) err(p + '.anim.name', `one of ${ANIMS.join(', ')}`);
    for (const a of e.on?.tap || []) {
      if (!ACTIONS.includes(a.do)) err(p + '.on.tap', `unknown action "${a.do}"`);
      else if (a.do === 'goto' && !sceneIds.has(a.scene)) err(p + '.on.tap', `unknown scene "${a.scene}"`);
      else if (a.do === 'toggle' && !elIds.has(a.target)) err(p + '.on.tap', `unknown element "${a.target}"`);
      else if (a.do === 'url' && !SAFE_URL.test(a.href || '')) err(p + '.on.tap', 'href must be http(s), mailto or tel');
    }
  }));
  return errs;
}
