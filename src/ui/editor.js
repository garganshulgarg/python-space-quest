// A code box made for tablets: coloured words, line numbers, and buttons that type for you.
import { h, button } from './dom.js';

const TOKEN = /(#.*$)|("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?)|\b(for|in|if|elif|else|while|not|and|or|from|import|True|False|def|return)\b|\b(print|input|range|move|turn_left|turn_right|wall_ahead|floor_color|at_flag|jump|dance|party|color|sleep|Pin|int|str)\b|\b(\d+(?:\.\d+)?)\b/g;
const KINDS = ['comment', 'string', 'keyword', 'command', 'number'];
const STARTS_LINE = /^(if|elif|else|for|while|from)\b|^[a-z_.]+\(|^(led|green|red)\./i;

function paint(line) {
  const parts = [];
  let last = 0;
  for (const match of line.matchAll(TOKEN)) {
    const kind = KINDS[match.slice(1).findIndex((g) => g !== undefined)];
    parts.push(line.slice(last, match.index), h('span', { class: kind }, match[0]));
    last = match.index + match[0].length;
  }
  parts.push(line.slice(last));
  return parts;
}

export function createEditor({ value, chips, onChange }) {
  const area = h('textarea', {
    'aria-label': 'Your Python code', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off',
    autocorrect: 'off', wrap: 'off', inputmode: 'text',
  });
  const backdrop = h('pre', { 'aria-hidden': 'true' });
  let marked = { line: null, kind: '' };
  area.value = value;

  function render() {
    backdrop.replaceChildren(...area.value.split('\n').map((line, i) =>
      h('div', { class: `row ${marked.line === i + 1 ? marked.kind : ''}` }, paint(line), ' ')));
    backdrop.scrollTop = area.scrollTop;
    backdrop.scrollLeft = area.scrollLeft;
  }

  function changed() {
    marked = { line: null, kind: '' };
    render();
    onChange?.(area.value);
  }

  function replace(text, start = area.selectionStart, end = area.selectionEnd) {
    area.setRangeText(text, start, end, 'end');
    changed();
  }

  const lineStart = (at) => area.value.lastIndexOf('\n', at - 1) + 1;

  // Pressing Enter keeps the indent, and adds four spaces after a ":".
  function newLine() {
    const before = area.value.slice(lineStart(area.selectionStart), area.selectionStart);
    const indent = before.match(/^ */)[0] + (before.trimEnd().endsWith(':') ? '    ' : '');
    replace(`\n${indent}`);
  }

  function insert(chip) {
    const start = area.selectionStart;
    const from = lineStart(start);
    const before = area.value.slice(from, start);
    if (/^(else|elif)\b/.test(chip)) {
      // "else" must line up with its "if".
      const ifIndent = area.value.slice(0, start).split('\n').reverse().find((l) => /^\s*(if|elif)\b/.test(l))?.match(/^ */)[0] ?? '';
      if (before.trim()) replace(`\n${ifIndent}${chip}`);
      else replace(ifIndent + chip, from, start);
      newLine();
      return;
    }
    if (STARTS_LINE.test(chip) && before.trim() && !/[=(+,]\s*$/.test(before) && !before.endsWith('led') && !chip.startsWith('.')) newLine();
    replace(chip);
    if (chip.endsWith(':')) newLine();
  }

  area.addEventListener('input', () => {
    // Tablet keyboards like curly quotes; Python does not.
    if (/[“”‘’]/.test(area.value)) {
      const at = area.selectionStart;
      area.value = area.value.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
      area.setSelectionRange(at, at);
    }
    changed();
  });
  area.addEventListener('scroll', render);
  area.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); newLine(); }
    if (e.key === 'Tab') { e.preventDefault(); replace('    '); }
  });

  const keep = { onpointerdown: (e) => e.preventDefault() }; // don't close the keyboard
  const tools = [...new Set([...chips.filter((c) => c !== '    '), '(', ')', '"', ':', '='])];
  const bar = h('div', { class: 'chips' },
    button('⇥', () => replace('    '), { class: 'chip tool', 'aria-label': 'Push line in', ...keep }),
    button('↵', newLine, { class: 'chip tool', 'aria-label': 'New line', ...keep }),
    button('⌫', () => {
      const { selectionStart: a, selectionEnd: b } = area;
      if (a !== b) replace('');
      else if (a > 0) replace('', area.value.slice(0, a).endsWith('    ') ? a - 4 : a - 1, a);
    }, { class: 'chip tool', 'aria-label': 'Delete', ...keep }),
    tools.map((chip) => button(chip, () => insert(chip), { class: 'chip', ...keep })));

  render();
  return {
    element: h('div', { class: 'editor-wrap' }, bar, h('div', { class: 'editor' }, backdrop, area)),
    get value() { return area.value; },
    set value(next) { area.value = next; changed(); },
    mark(line, kind = 'running') {
      marked = { line, kind };
      render();
    },
  };
}
