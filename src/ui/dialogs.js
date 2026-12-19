// Lesson card, questions from input(), and the celebration.
import { h, button, modal, stars } from './dom.js';
import { play, speak, hushVoice } from './sound.js';

export function showLesson(level) {
  const feedback = h('p', { class: 'feedback', 'aria-live': 'polite' });
  const { quiz } = level;
  const dialog = modal(
    h('h2', {}, `📘 ${level.title}`),
    h('p', { class: 'what' }, level.story),
    level.learn.map(({ blocks, python, note }) => h('div', { class: 'compare' },
      h('div', {}, h('small', {}, 'Blocks'), h('pre', { class: 'blocks' }, blocks.split('\n').map((b) => h('span', {}, b)))),
      h('div', { class: 'arrow' }, '➜'),
      h('div', {}, h('small', {}, 'Python'), h('pre', { class: 'python' }, python)),
      h('p', {}, note))),
    h('div', { class: 'puzzle' }, h('strong', {}, quiz.q), h('div', { class: 'options' },
      quiz.options.map((option, i) => button(option, (e) => {
        const right = i === quiz.answer;
        play(right ? 'gem' : 'oops');
        e.currentTarget.classList.add(right ? 'right' : 'wrong');
        feedback.textContent = right ? `Yes! ${quiz.why}` : 'Good try! Have another look.';
      }, { class: 'option' }))), feedback),
    h('div', { class: 'row-buttons' },
      button('🔈 Read it', () => speak(`${level.story} ${level.learn.map((l) => l.note).join(' ')}`)),
      button("Let's code!", () => { hushVoice(); dialog.close(); }, { class: 'primary' })),
  );
  return dialog;
}

export function askPython(prompt) {
  return new Promise((resolve) => {
    const field = h('input', { type: 'text', maxlength: '40', autocomplete: 'off', 'aria-label': prompt || 'Your answer' });
    const send = (value) => { dialog.close(); resolve(value); };
    const dialog = modal(
      h('h2', {}, '🤖 Your program is asking:'),
      h('p', { class: 'what' }, prompt || '…'),
      h('form', { onsubmit: (e) => { e.preventDefault(); send(field.value); } }, field,
        h('div', { class: 'row-buttons' }, button('Cancel', () => send(null)), h('button', { type: 'submit', class: 'primary' }, 'Answer'))),
    );
    field.focus();
  });
}

export function celebrate({ count, level, bonusDone, news, onNext, onReplay, onMap }) {
  play('win');
  const dialog = modal(
    h('h2', { class: 'big' }, 'Mission complete!'),
    h('div', { class: 'big-stars' }, stars(count)),
    h('ul', { class: 'goals' },
      h('li', {}, '✅ Solved it'),
      h('li', {}, `${count >= 2 ? '✅' : '⬜'} Without using hints`),
      h('li', {}, `${bonusDone && count > 1 ? '✅' : '⬜'} Bonus: ${level.bonus.text}`)),
    news.map((line) => h('p', { class: 'news' }, line)),
    h('div', { class: 'row-buttons' },
      button('🗺 Map', () => { dialog.close(); onMap(); }),
      button(count < 3 ? '↻ Get more stars' : '↻ Play again', () => { dialog.close(); onReplay(); }),
      onNext ? button('Next mission ➜', () => { dialog.close(); onNext(); }, { class: 'primary' }) : null),
  );
  return dialog;
}
