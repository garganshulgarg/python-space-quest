// Runs every lesson's solution through the real MicroPython engine.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadMicroPython } from '../vendor/micropython.mjs';
import { execute } from '../src/engine/execute.js';
import { bonusPassed, judge } from '../src/engine/judge.js';
import { lint } from '../src/engine/explain.js';
import { CHAPTERS, PLAYGROUND } from '../src/curriculum/index.js';
import { award, chapterStatus, levelOpen } from '../src/progress.js';


async function play(level, code, answers = ['Maya', 'blue']) {
  const results = [];
  for (const map of level.maps ?? [['v']]) results.push(await execute(loadMicroPython, null, { map, code, answers }));
  return { outcome: { results }, verdict: judge(level, code, { results }) };
}

const levels = CHAPTERS.flatMap((c) => c.levels);
const byId = (id) => levels.find((l) => l.id === id);

for (const level of levels) {
  test(`${level.id}: the solution passes`, async () => {
    const { verdict } = await play(level, level.solution);
    assert.equal(verdict.status, 'pass', JSON.stringify(verdict));
    assert.equal(lint(level.solution), null);
    assert.ok(level.hints.length === 3 && level.quiz.options[level.quiz.answer]);
  });
  test(`${level.id}: the starter code does not already pass`, async () => {
    const { verdict } = await play(level, level.starter);
    assert.notEqual(verdict.status, 'pass');
  });
}

test('playground starter runs', async () => {
  const { outcome } = await play(PLAYGROUND, PLAYGROUND.starter);
  assert.equal(outcome.results[0].error, null);
});

const mistakes = [
  ['print("Hello)', 'quote'],
  ['print("Hello"', 'bracket'],
  ['print("Hello"))', 'bracket'],
  ['print "Hello"', 'print-brackets'],
  ['Print("Hello")', 'capital'],
  ['print(Hello)', 'words'],
  ['prnt("Hello")', 'spelling'],
  ['for i in range(3)\n    move()', 'colon'],
  ['for i in range(3):\nmove()', 'indent'],
  ['x = 1\n  y = 2', 'indent'],
  ['x = 5\nif x = 5:\n    print(x)', 'equals'],
  ['print("a" + 1)', 'types'],
  ['print(hero)\nhero = "A"', 'order'],
  ['led = Pin(4, Pin.OUT)', 'import'],
  ['print(1 / 0)', 'zero'],
];

for (const [code, kind] of mistakes) {
  test(`explains ${JSON.stringify(code)} as ${kind}`, async () => {
    const { verdict } = await play(byId('talk-1'), code);
    assert.equal(verdict.status, 'error', JSON.stringify(verdict));
    assert.equal(verdict.card.kind, kind, JSON.stringify(verdict.card));
    assert.ok(verdict.card.puzzle.options[verdict.card.puzzle.answer]);
  });
}

test('a command without brackets is caught before running', () => {
  assert.equal(lint('move()\nmove\n').line, 2);
});

test('walking off the island is a gentle bonk on the right line', async () => {
  const { verdict } = await play(byId('move-1'), 'move(3)\nmove()');
  assert.equal(verdict.card.kind, 'bonk');
  assert.equal(verdict.card.line, 2);
});

// A silent "while True: pass" has no events; the browser stops it with the worker's timer.
test('endless loops that do something are stopped', async () => {
  for (const code of ['while True:\n    turn_left()', 'x = 0\nwhile True:\n    x = x + 1\n    x = x - 1']) {
    const { verdict } = await play(byId('talk-1'), code);
    assert.equal(verdict.card.kind, 'forever');
  }
});

test('a timed-out worker is explained as an endless loop', () => {
  assert.equal(judge(byId('talk-1'), 'while True:\n    pass', { timeout: true }).card.kind, 'forever');
});

test('the highlight visits lines in the order a child expects', async () => {
  const { outcome } = await play({ maps: [['>**']] }, 'for i in range(2):\n    if wall_ahead():\n        turn_right()\n    move()');
  const visited = outcome.results[0].events.filter((e) => e.t === 'line').map((e) => e.line);
  assert.deepEqual(visited, [1, 2, 4, 1, 2, 4]);
});

test('input asks the grown-up side for an answer', async () => {
  const { verdict } = await play(byId('memory-3'), byId('memory-3').solution, []);
  assert.deepEqual(verdict, { status: 'input', prompt: 'What is your name? ' });
});

test('hard-coding one path fails the other', async () => {
  const { verdict } = await play(byId('choices-1'), 'move(2)\nif 1 == 1:\n    turn_left()\nmove(2)');
  assert.notEqual(verdict.status, 'pass');
});

test('loop lessons insist on a loop', async () => {
  const { verdict } = await play(byId('loops-1'), 'move(5)');
  assert.match(verdict.message, /loops/);
});

test('bonus is judged from the run', async () => {
  const level = byId('loops-1');
  const { outcome } = await play(level, level.solution);
  assert.equal(bonusPassed(level, level.solution, outcome, 0), true);
});

test('planets unlock only with enough stars', () => {
  let state = { stars: {} };
  for (const l of CHAPTERS[0].levels) state = award(state, l.id, 1);
  assert.equal(chapterStatus(state, CHAPTERS, 1).open, false);
  for (const l of CHAPTERS[0].levels) state = award(state, l.id, 2);
  assert.equal(chapterStatus(state, CHAPTERS, 1).open, true);
  assert.equal(levelOpen(state, CHAPTERS, 1, 1), false);
  assert.equal(chapterStatus(state, CHAPTERS, 2).open, false);
});

