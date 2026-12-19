// Starts the app and switches between the map, missions and the playground.
import { CHAPTERS, PLAYGROUND } from './curriculum/index.js';
import { warmUp } from './engine/runner.js';
import { levelOpen } from './progress.js';
import { createStage } from './scene/stage.js';
import { getState } from './store.js';
import { closeModals } from './ui/dom.js';
import { homeScreen } from './ui/home.js';
import { levelScreen } from './ui/level.js';

const root = document.getElementById('app');
const stage = createStage();
let screen = null;

function pathFor(route) {
  if (route.name === 'level') return `#/${CHAPTERS[route.chapter].levels[route.level].id}`;
  return route.name === 'playground' ? '#/playground' : '#/';
}

function routeFor(hash) {
  if (hash === '#/playground') return { name: 'playground' };
  for (let c = 0; c < CHAPTERS.length; c++) {
    const l = CHAPTERS[c].levels.findIndex((level) => `#/${level.id}` === hash);
    if (l >= 0 && levelOpen(getState(), CHAPTERS, c, l)) return { name: 'level', chapter: c, level: l };
  }
  return { name: 'home' };
}

function render(route) {
  screen?.leave();
  closeModals();
  if (route.name === 'level') {
    const level = CHAPTERS[route.chapter].levels[route.level];
    screen = levelScreen({ stage, level, chapterIndex: route.chapter, levelIndex: route.level, go });
  } else if (route.name === 'playground') {
    screen = levelScreen({ stage, level: PLAYGROUND, chapterIndex: 0, levelIndex: 0, go });
  } else screen = homeScreen({ stage, go });
  root.replaceChildren(screen.element);
  screen.enter();
}

// The address bar keeps the place, so the tablet's Back button works.
function go(route) {
  const path = pathFor(route);
  if (location.hash === path || (path === '#/' && !location.hash)) render(route);
  else location.hash = path;
}

window.addEventListener('hashchange', () => render(routeFor(location.hash)));
render(routeFor(location.hash));
warmUp();

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
