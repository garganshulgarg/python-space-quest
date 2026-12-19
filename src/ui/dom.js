// Tiny DOM helpers. Text is always added as text, never as HTML.
export function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props ?? {})) {
    if (value === null || value === undefined || value === false) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key === 'class') node.className = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return node;
}

export const button = (text, onclick, props = {}) => h('button', { type: 'button', onclick, ...props }, text);

export const stars = (count, of = 3) => h('span', { class: 'stars', 'aria-label': `${count} of ${of} stars` },
  Array.from({ length: of }, (_, i) => h('span', { class: i < count ? 'on' : '' }, '★')));

export function modal(...content) {
  const card = h('div', { class: 'card', role: 'dialog', 'aria-modal': 'true' }, ...content);
  const overlay = h('div', { class: 'overlay' }, card);
  document.body.append(overlay);
  return { card, close: () => overlay.remove() };
}

export const closeModals = () => document.querySelectorAll('.overlay').forEach((o) => o.remove());
