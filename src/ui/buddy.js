// "Bug Buddy": explains a mistake, then asks the child to pick the fix.
import { h, button, modal } from './dom.js';
import { play, speak } from './sound.js';

const codeLine = (text, cls) => h('code', { class: cls }, text.replace(/^ /gm, '·'));

export function showBug(cardData) {
  const { title, what, line, yours, puzzle } = cardData;
  const feedback = h('p', { class: 'feedback', 'aria-live': 'polite' });
  const done = button('I will fix it!', () => dialog.close(), { class: 'primary' });
  const options = puzzle?.options.map((option, i) => button(option, (e) => {
    if (i === puzzle.answer) {
      play('gem');
      e.currentTarget.classList.add('right');
      feedback.textContent = `Yes! ${puzzle.why} Now change it in your code.`;
    } else {
      play('oops');
      e.currentTarget.classList.add('wrong');
      feedback.textContent = 'Not that one. Look very carefully and try the other.';
    }
  }, { class: 'option' }));

  const dialog = modal(
    h('div', { class: 'buddy-head' }, h('span', { class: 'bug' }, '🐞'), h('div', {},
      h('h2', {}, title), h('small', {}, line ? `Bug Buddy found something on line ${line}` : 'Bug Buddy found something'))),
    h('p', { class: 'what' }, what),
    yours ? codeLine(yours, 'yours') : null,
    puzzle ? h('div', { class: 'puzzle' }, h('strong', {}, puzzle.question), h('div', { class: 'options' }, options), feedback) : null,
    h('div', { class: 'row-buttons' }, button('🔈 Read it', () => speak(`${title}. ${what}`)), done),
  );
  play('oops');
  return dialog;
}

export function showNotYet(message, onStep) {
  play('oops');
  const dialog = modal(
    h('div', { class: 'buddy-head' }, h('span', { class: 'bug' }, '🤔'), h('h2', {}, 'Almost there!')),
    h('p', { class: 'what' }, message),
    h('div', { class: 'row-buttons' },
      button('🔈 Read it', () => speak(message)),
      button('👣 Watch step by step', () => { dialog.close(); onStep(); }),
      button('Try again', () => dialog.close(), { class: 'primary' })),
  );
  return dialog;
}
