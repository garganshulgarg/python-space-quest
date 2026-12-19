// One mission (or the playground): story, code box, 3D world and the Run button.
import { CHAPTERS } from '../curriculum/index.js';
import { lint } from '../engine/explain.js';
import { bonusPassed, judge, starsFor } from '../engine/judge.js';
import { runPython } from '../engine/runner.js';
import { award, chapterStatus, levelOpen, starsOf, totalStars } from '../progress.js';
import { createBoard } from '../scene/chip.js';
import { createIsland } from '../scene/island.js';
import { COSTUMES } from '../scene/robot.js';
import { getState, setState } from '../store.js';
import { showBug, showNotYet } from './buddy.js';
import { askPython, celebrate, showLesson } from './dialogs.js';
import { h, button, stars } from './dom.js';
import { createEditor } from './editor.js';
import { playback } from './playback.js';
import { hushVoice, play, speak } from './sound.js';

export function levelScreen({ stage, level, chapterIndex, levelIndex, go }) {
  const isPlayground = level.id === 'playground';
  const costume = COSTUMES[getState().costume].color;
  const session = { hints: 0, revealed: false, mistakes: 0 };
  let signal = { stopped: false };
  let busy = false;
  let view = null;
  let advance = null;

  const show = (variant = 0) => {
    view = level.kind === 'board' ? createBoard(stage, costume) : createIsland(stage, level.maps[variant], costume);
    stage.show(view);
  };

  const editor = createEditor({
    value: getState().drafts[level.id] ?? level.starter,
    chips: level.chips,
    onChange: (code) => { if (!session.revealed) setState({ drafts: { ...getState().drafts, [level.id]: code } }); },
  });

  const banner = h('div', { class: 'banner', hidden: true });
  const output = h('div', { class: 'console', 'aria-live': 'polite' });
  const memory = h('div', { class: 'memory' });
  const hintBox = h('div', { class: 'hint', hidden: true });
  const runButton = button('▶ Run', () => run(false), { class: 'primary run' });
  const stepButton = button('👣 Step', () => (advance ? advance() : run(true)));
  const stopButton = button('■ Stop', () => stop(), { hidden: true, class: 'stop' });
  const speedButton = button('', () => { setState({ slow: !getState().slow }); paintSpeed(); }, { 'aria-label': 'Animation speed' });
  const paintSpeed = () => { speedButton.textContent = getState().slow ? '🐢' : '🐇'; };
  paintSpeed();

  const showVars = (vars) => memory.replaceChildren(...vars.map(([name, value]) =>
    h('div', { class: 'box' }, h('small', {}, name), h('b', {}, value))));

  function clearRun() {
    output.replaceChildren();
    showVars([]);
    banner.hidden = true;
    stage.hush();
  }

  function setBusy(next, stepping = false) {
    busy = next;
    runButton.disabled = next;
    stopButton.hidden = !next;
    stepButton.disabled = next && !stepping;
    stepButton.textContent = next && stepping ? '👣 Next step' : '👣 Step';
  }

  function stop() {
    signal.stopped = true;
    advance?.();
    stage.hush();
    editor.mark(null);
    setBusy(false);
    show();
  }

  async function animate(results, variants, stepping) {
    const mine = signal;
    for (const variant of variants) {
      if (mine.stopped) return;
      show(variant);
      clearRun();
      if (results.length > 1) {
        banner.hidden = false;
        banner.textContent = `Path ${variant + 1} of ${results.length}`;
      }
      await stage.tween(300, () => {});
      await playback({
        stage, view, result: results[variant], signal: mine, slow: getState().slow,
        stepper: stepping ? () => new Promise((next) => { advance = () => { advance = null; next(); }; }) : null,
        onLine: (line, vars) => { if (mine.stopped) return; editor.mark(line); showVars(vars); },
        onSay: (text) => output.append(h('div', {}, `💬 ${text}`)),
      });
    }
  }

  async function run(stepping) {
    if (busy) return;
    hushVoice();
    const code = editor.value;
    const early = lint(code);
    if (early) {
      session.mistakes++;
      editor.mark(early.line, 'broken');
      showBug(early);
      return;
    }
    signal = { stopped: false };
    const mine = signal;
    setBusy(true, stepping);
    runButton.textContent = '⏳ Thinking…';

    const answers = [];
    let outcome;
    let verdict;
    for (;;) {
      outcome = await runPython({ maps: level.maps ?? [['v']], code, answers });
      if (mine.stopped) break;
      verdict = judge(level, code, outcome);
      if (verdict.status !== 'input' || answers.length >= 8) break;
      const answer = await askPython(verdict.prompt);
      if (answer === null || mine.stopped) { mine.stopped = true; break; }
      answers.push(answer);
    }
    runButton.textContent = '▶ Run';
    if (mine.stopped) { setBusy(false); return; }

    if (outcome.results) {
      // Show the path that went wrong, or every path when all went well.
      const variants = verdict.status === 'pass' ? outcome.results.map((_, i) => i) : [verdict.variant];
      await animate(outcome.results, variants, stepping);
    }
    if (mine.stopped) return;
    setBusy(false);
    finish(code, outcome, verdict);
  }

  function finish(code, outcome, verdict) {
    if (verdict.status === 'error') {
      session.mistakes++;
      editor.mark(verdict.card.line, 'broken');
      showBug(verdict.card);
    } else if (verdict.status === 'fail') {
      session.mistakes++;
      editor.mark(null);
      showNotYet(verdict.message, () => run(true));
    } else if (verdict.status === 'pass' && !isPlayground) {
      editor.mark(null);
      win(code, outcome);
    } else editor.mark(null);
  }

  function win(code, outcome) {
    const before = getState();
    const bonus = bonusPassed(level, code, outcome, session.mistakes);
    const count = starsFor({ ...session, bonus });
    const after = setState(award(before, level.id, count));
    const news = [];
    const next = CHAPTERS[chapterIndex + 1];
    const wasShut = next && !chapterStatus(before, CHAPTERS, chapterIndex + 1).open;
    if (wasShut) {
      const now = chapterStatus(after, CHAPTERS, chapterIndex + 1);
      if (now.open) news.push(`🚀 New planet unlocked: ${next.title}!`);
      else if (levelIndex === CHAPTERS[chapterIndex].levels.length - 1) news.push(`🔒 ${next.title}: ${now.why}`);
    }
    const costumeWon = COSTUMES.find((c) => c.stars > totalStars(before) && c.stars <= totalStars(after));
    if (costumeWon) news.push(`🎨 New ${costumeWon.name} robot color! Find it on the map.`);

    let target = null;
    if (levelOpen(after, CHAPTERS, chapterIndex, levelIndex + 1) && CHAPTERS[chapterIndex].levels[levelIndex + 1]) target = [chapterIndex, levelIndex + 1];
    else if (next && levelIndex === CHAPTERS[chapterIndex].levels.length - 1 && chapterStatus(after, CHAPTERS, chapterIndex + 1).open) target = [chapterIndex + 1, 0];

    stage.celebrate();
    celebrate({
      count, level, bonusDone: bonus, news,
      onNext: target ? () => go({ name: 'level', chapter: target[0], level: target[1] }) : null,
      onReplay: () => {
        const drafts = { ...getState().drafts };
        delete drafts[level.id];
        setState({ drafts });
        go({ name: 'level', chapter: chapterIndex, level: levelIndex });
      },
      onMap: () => go({ name: 'home' }),
    });
  }

  function hint() {
    if (session.hints >= level.hints.length) return;
    session.hints++;
    play('tap');
    const last = session.hints === level.hints.length;
    hintBox.hidden = false;
    hintBox.replaceChildren(h('b', {}, last ? 'Answer (type it yourself!)' : `Hint ${session.hints}`), h('pre', {}, level.hints[session.hints - 1]));
    if (last) session.revealed = true;
    hintButton.textContent = session.hints === level.hints.length - 1 ? '💡 Show answer' : '💡 Hint';
    hintButton.disabled = last;
  }
  const hintButton = button('💡 Hint', hint);

  const element = h('main', { class: 'level' },
    h('header', {},
      button('🗺 Map', () => go({ name: 'home' })),
      h('h1', {}, level.title),
      isPlayground ? null : stars(starsOf(getState(), level.id))),
    h('section', { class: 'world' }, stage.element, banner, memory, output),
    h('section', { class: 'work' },
      h('div', { class: 'mission' },
        h('strong', {}, `🎯 ${level.goal}`),
        level.bonus ? h('small', {}, `⭐ Bonus: ${level.bonus.text}`) : h('small', {}, level.story),
        h('div', { class: 'row-buttons' },
          button('🔈', () => speak(`${level.story} Your mission: ${level.goal}`), { 'aria-label': 'Read the mission aloud' }),
          level.learn ? button('📘 Learn', () => showLesson(level)) : null,
          level.hints ? hintButton : null)),
      hintBox,
      editor.element,
      h('div', { class: 'controls' }, runButton, stepButton, stopButton,
        button('↺', () => { if (!busy) { editor.value = level.starter; show(); clearRun(); } }, { 'aria-label': 'Start over' }),
        speedButton)));

  return {
    element,
    enter() {
      show();
      if (level.learn && !starsOf(getState(), level.id)) showLesson(level);
    },
    leave() {
      signal.stopped = true;
      advance?.();
      hushVoice();
    },
  };
}
