// The space map: every planet, what is locked, and why.
import { CHAPTERS, COMING_SOON } from '../curriculum/index.js';
import { chapterStars, chapterStatus, levelOpen, starsNeeded, starsOf, totalStars } from '../progress.js';
import { createPlanets } from '../scene/planets.js';
import { COSTUMES } from '../scene/robot.js';
import { getState, resetState, setState } from '../store.js';
import { h, button, modal, stars } from './dom.js';
import { play } from './sound.js';

function askName(done) {
  const field = h('input', { type: 'text', maxlength: '20', autocomplete: 'off', value: getState().name, 'aria-label': 'Your name' });
  const save = () => { setState({ name: field.value.trim() }); dialog.close(); done(); };
  const dialog = modal(
    h('h2', {}, '👋 Hello, space coder!'),
    h('p', { class: 'what' }, "What is your name? It stays on this tablet only."),
    h('form', { onsubmit: (e) => { e.preventDefault(); save(); } }, field,
      h('div', { class: 'row-buttons' }, h('button', { type: 'submit', class: 'primary' }, 'Start'))),
  );
}

// A small sum keeps curious fingers out of the grown-up settings.
function grownUps(done) {
  const a = 6 + Math.floor(Math.random() * 4);
  const b = 12 + Math.floor(Math.random() * 7);
  const field = h('input', { type: 'number', inputmode: 'numeric', 'aria-label': `${a} times ${b}` });
  const settings = () => {
    dialog.card.replaceChildren(
      h('h2', {}, 'Grown-ups'),
      h('p', {}, `Stars won: ${totalStars(getState())}`),
      h('div', { class: 'row-buttons' },
        button(getState().unlockAll ? 'Lock planets again' : 'Unlock everything', () => { setState({ unlockAll: !getState().unlockAll }); dialog.close(); done(); }),
        button('Erase all progress', () => { if (window.confirm('Erase all stars and saved code on this device?')) { resetState(); dialog.close(); done(); } }),
        button('Close', () => dialog.close(), { class: 'primary' })));
  };
  const dialog = modal(
    h('h2', {}, 'Grown-ups only'),
    h('p', {}, `What is ${a} × ${b}?`),
    h('form', { onsubmit: (e) => { e.preventDefault(); if (Number(field.value) === a * b) settings(); else dialog.close(); } }, field,
      h('div', { class: 'row-buttons' }, button('Cancel', () => dialog.close()), h('button', { type: 'submit', class: 'primary' }, 'OK'))),
  );
}

export function homeScreen({ stage, go }) {
  const state = getState();
  const redraw = () => go({ name: 'home' });
  const playgroundOpen = state.unlockAll || CHAPTERS[0].levels.every((l) => starsOf(state, l.id));
  let current = null;

  const planets = CHAPTERS.map((chapter, c) => {
    const status = chapterStatus(state, CHAPTERS, c);
    const won = chapterStars(state, chapter);
    const card = h('article', { class: `planet ${status.open ? '' : 'locked'}`, style: `--tint:${chapter.color}` },
      h('div', { class: 'orb' }, status.open ? '' : '🔒'),
      h('h2', {}, chapter.title),
      h('p', {}, chapter.topic),
      h('div', { class: 'missions' }, chapter.levels.map((level, l) => {
        const open = levelOpen(state, CHAPTERS, c, l);
        return button([h('b', {}, open ? String(l + 1) : '🔒'), stars(starsOf(state, level.id))],
          () => { play('tap'); go({ name: 'level', chapter: c, level: l }); },
          { disabled: !open, 'aria-label': `${level.title}${open ? '' : ', locked'}` });
      })),
      h('small', {}, status.open ? `${won} ⭐  (next planet needs ${starsNeeded(chapter)})` : status.why));
    if (status.open && won < starsNeeded(chapter)) current ??= card;
    return card;
  });

  const soon = COMING_SOON.map((item) => h('article', { class: 'planet locked soon' },
    h('div', { class: 'orb' }, '🛠'), h('h2', {}, item.title), h('p', {}, item.topic), h('small', {}, 'Coming soon')));

  const element = h('main', { class: 'home' },
    h('header', {},
      h('h1', {}, "Bit's Python Quest"),
      button(`👤 ${state.name || 'Your name'}`, () => askName(redraw)),
      h('span', { class: 'total' }, `⭐ ${totalStars(state)}`),
      button(state.muted ? '🔇' : '🔊', () => { setState({ muted: !state.muted }); redraw(); }, { 'aria-label': 'Sound on or off' })),
    h('section', { class: 'hero' }, stage.element,
      h('div', { class: 'costumes' }, COSTUMES.map((c, i) => {
        const locked = totalStars(state) < c.stars && !state.unlockAll;
        return button(locked ? `${c.stars}⭐` : '', () => { setState({ costume: i }); redraw(); },
          { class: `swatch ${i === state.costume ? 'chosen' : ''}`, style: `--tint:${c.color}`, disabled: locked, 'aria-label': `${c.name} robot` });
      }))),
    h('nav', { class: 'planets' }, planets, soon),
    h('footer', {},
      button('🎪 Playground', () => go({ name: 'playground' }), { disabled: !playgroundOpen, class: 'primary' }),
      playgroundOpen ? null : h('small', {}, 'Finish Hello Planet to open the Playground'),
      button('Grown-ups', () => grownUps(redraw), { class: 'quiet' })));

  return {
    element,
    enter() {
      stage.show(createPlanets(COSTUMES[state.costume].color, CHAPTERS.map((c) => c.color)));
      stage.say(state.name ? `Hi ${state.name}!` : 'Hi! I am Bit.', 3500);
      current?.scrollIntoView({ inline: 'center', block: 'nearest' });
      if (!state.name && !sessionStorage.getItem('asked-name')) {
        sessionStorage.setItem('asked-name', 'yes');
        askName(redraw);
      }
    },
    leave() {},
  };
}
