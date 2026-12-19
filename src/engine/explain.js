// Turns a Python mistake into something an 8-year-old can understand and fix.
// Each explanation has: title, what happened, the line, and a two-choice puzzle.
import { distance, scanLines } from './scan.js';

export const COMMANDS = ['print', 'input', 'move', 'turn_left', 'turn_right', 'jump', 'dance', 'party', 'color',
  'wall_ahead', 'floor_color', 'at_flag', 'gems_left', 'range', 'sleep', 'int', 'str', 'len'];
const WORDS = ['for', 'in', 'if', 'else', 'elif', 'while', 'not', 'and', 'or', 'from', 'import', 'True', 'False'];
const NEEDS_COLON = /^\s*(for|if|elif|else|while)\b/;

function puzzle(question, right, wrong, why) {
  // Keep the right answer's position steady for one question but varied between questions.
  const rightFirst = (question.length + right.length) % 2 === 0;
  return { question, options: rightFirst ? [right, wrong] : [wrong, right], answer: rightFirst ? 0 : 1, why };
}

function card(kind, line, lines, title, what, extra = {}) {
  const yours = line ? (lines[line - 1]?.text ?? '') : '';
  return { kind, line, yours, title, what, ...extra };
}

function fixLine(kind, lines, number, title, what, fixed, why, question = 'Which line will work?') {
  const yours = lines[number - 1].text;
  return card(kind, number, lines, title, what, { fixed, puzzle: puzzle(question, fixed.trim(), yours.trim(), why) });
}

// Mistakes we can spot by reading the code, before or after Python complains.
function findSyntaxMistake(lines) {
  let open = [];
  for (let i = 0; i < lines.length; i++) {
    const { text, clean, openQuote } = lines[i];
    const n = i + 1;
    const trimmed = clean.trim();
    if (openQuote) {
      const fixed = /\)\s*$/.test(text) ? text.replace(/\)\s*$/, `${openQuote})`) : text + openQuote;
      return fixLine('quote', lines, n, 'A quote is missing',
        `Words need a ${openQuote} at the start AND at the end, like two bookends. One bookend is missing.`,
        fixed, 'Quotes always come in pairs.');
    }
    const print = text.match(/^(\s*)print\s+(?![(=\s])(.+?)\s*$/);
    if (print) {
      return fixLine('print-brackets', lines, n, 'print needs brackets',
        'print is like a machine. You put things INTO it using round brackets ( ).',
        `${print[1]}print(${print[2]})`, 'Commands use brackets to receive things.');
    }
    for (const ch of clean) {
      if ('([{'.includes(ch)) open.push({ ch, n });
      else if (')]}'.includes(ch)) {
        const last = open.pop();
        if (!last || '([{'.indexOf(last.ch) !== ')]}'.indexOf(ch)) {
          return fixLine('bracket', lines, n, 'One bracket too many',
            `There is a ${ch} with no partner. Brackets work in pairs: one opens, one closes.`,
            text.replace(ch, ''), 'Count them: every ( needs exactly one ).');
        }
      }
    }
    if (open.length && NEEDS_COLON.test(clean) && trimmed.endsWith(':')) break;
    if (open.length === 0 && NEEDS_COLON.test(clean) && trimmed && !trimmed.includes(':')) {
      return fixLine('colon', lines, n, 'The : is missing',
        `A "${trimmed.split(/[\s(]/)[0]}" line ends with two dots  :  . It means "here comes what to do".`,
        `${text.trimEnd()}:`, 'The colon opens the door to the lines inside.');
    }
    if (/^\s*(if|elif|while)\b[^=<>!]*[^=<>!]=(?!=)/.test(clean)) {
      return fixLine('equals', lines, n, 'Use == to compare',
        'One = puts something in a box. Two == asks a question: "are these the same?"',
        text.replace(/([^=<>!])=(?!=)/, '$1=='), '== asks, = stores.');
    }
    if (trimmed.endsWith(':') && NEEDS_COLON.test(clean)) {
      const nextIndex = lines.findIndex((l, j) => j > i && l.clean.trim());
      const indent = (s) => s.length - s.trimStart().length;
      if (nextIndex === -1) {
        return card('empty-block', n, lines, 'Nothing inside yet',
          'After the : line, write at least one line that starts with 4 spaces. That is what gets done.',
          { puzzle: puzzle('Where does the work of a loop go?', 'On the next line, pushed to the right', 'Nowhere, the first line is enough', 'The pushed-in lines are the work.') });
      }
      if (indent(lines[nextIndex].text) <= indent(text)) {
        const fixed = ' '.repeat(indent(text) + 4) + lines[nextIndex].text.trimStart();
        return card('indent', nextIndex + 1, lines, 'Push this line in',
          `Lines that belong to the "${trimmed.split(/[\s(]/)[0]}" must start with 4 spaces, like items inside a bag. Use the ⇥ button.`,
          { fixed, puzzle: puzzle('How does Python know a line is inside the loop or if?', 'It starts with spaces', 'It has a bigger letter', 'Spaces at the start put the line inside.') });
      }
    }
  }
  if (open.length) {
    const { ch, n } = open[0];
    const close = ')]}'['([{'.indexOf(ch)];
    return fixLine('bracket', lines, n, 'A bracket is still open',
      `You opened ${ch} but never closed it with ${close}.`,
      lines[n - 1].text.trimEnd() + close, `Every ${ch} needs a ${close}.`);
  }
  return null;
}

// Mistakes that don't make Python complain, or that deserve a clearer message first.
export function lint(code) {
  const lines = scanLines(code);
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].clean.trim();
    if (['move', 'turn_left', 'turn_right', 'jump', 'dance', 'party', 'print'].includes(trimmed)) {
      return fixLine('no-call', lines, i + 1, 'Add ( ) to make it go',
        `"${trimmed}" is only the NAME of the command. The ( ) are like pressing its GO button.`,
        `${lines[i].text.trimEnd()}()`, '( ) means "do it now".', 'Which one makes it happen?');
    }
  }
  return null;
}

function nameError(name, lines, number) {
  const text = lines[number - 1]?.text ?? '';
  const swap = (to) => text.replace(new RegExp(`\\b${name}\\b`), to);
  const sameWord = [...COMMANDS, ...WORDS].find((w) => w.toLowerCase() === name.toLowerCase() && w !== name);
  if (sameWord) {
    return fixLine('capital', lines, number, 'Check the capital letters',
      `Python is picky! It knows "${sameWord}" but not "${name}". Big and small letters are different to it.`,
      swap(sameWord), 'Letters must match exactly.');
  }
  const made = lines.map((l) => l.clean.match(/^\s*(\w+)\s*=(?!=)/)?.[1] ?? l.clean.match(/^\s*for\s+(\w+)/)?.[1]).filter(Boolean);
  const close = [...COMMANDS, ...made].find((w) => w !== name && distance(w, name) <= (name.length > 4 ? 2 : 1) && name.length > 2);
  if (close) {
    return fixLine('spelling', lines, number, 'Spelling check!',
      `I don't know "${name}". Did you mean "${close}"?`, swap(close), 'One wrong letter and Python gets lost.');
  }
  if (made.includes(name)) {
    return card('order', number, lines, 'Make the box first',
      `You use "${name}" before you make it. Python reads from top to bottom, so put the "${name} = ..." line higher up.`,
      { puzzle: puzzle('In what order does Python read your code?', 'Top to bottom', 'Bottom to top', 'It starts at line 1 and goes down.') });
  }
  if (['Pin', 'sleep'].includes(name)) {
    const from = name === 'Pin' ? 'from machine import Pin' : 'from time import sleep';
    return card('import', number, lines, 'Bring the tool first',
      `"${name}" lives in a toolbox. Add this as your first line:  ${from}`,
      { puzzle: puzzle(`How do we get ${name}?`, from, `get ${name}`, 'import brings tools into your program.') });
  }
  return fixLine('words', lines, number, 'Are those words?',
    `If "${name}" is a word you want to say, wrap it in quotes. Without quotes, Python thinks it is the name of a box.`,
    swap(`"${name}"`), 'Quotes mean "these are just words".');
}

export function explain(code, error) {
  const lines = scanLines(code);
  const number = Math.min(Math.max(error.line ?? 1, 1), lines.length);
  if (error.type === 'SyntaxError' || error.type === 'IndentationError') {
    const found = findSyntaxMistake(lines);
    if (found) return found;
    if (error.type === 'IndentationError') {
      return fixLine('indent', lines, number, 'Spaces in the wrong place',
        'This line starts with spaces it should not have (or has too few). Only lines inside a loop or if are pushed in.',
        lines[number - 1].text.trimStart(), 'Start at the left edge unless the line is inside something.');
    }
    return card('syntax', number, lines, 'Python got confused here',
      `Look closely at line ${number} (and the line above). Is a quote, a bracket, a comma or a : missing?`,
      { puzzle: puzzle('What should you do when code is confusing for Python?', 'Read the line slowly, sign by sign', 'Type it all again super fast', 'Coders find bugs by reading slowly.') });
  }
  if (error.type === 'NameError') {
    const name = error.message.match(/name '(.+?)'/)?.[1];
    if (name) return nameError(name, lines, number);
  }
  if (error.type === 'TypeError' && /str.*int|int.*str/.test(error.message)) {
    return card('types', number, lines, "Words and numbers don't glue",
      'You mixed words and a number. Use str(number) to turn a number into words, or int(words) to turn words into a number.',
      { puzzle: puzzle('What does "2" + "3" make?', '"23"', '5', 'With quotes they are words, so they are glued side by side.') });
  }
  if (error.type === 'ZeroDivisionError') {
    return card('zero', number, lines, "Can't share by zero",
      'You tried to divide by 0. Imagine sharing sweets between zero friends. It makes no sense!',
      { puzzle: puzzle('Which one can Python work out?', '6 / 2', '6 / 0', 'Never divide by zero.') });
  }
  if (error.type === 'ValueError' && /light on pin/.test(error.message)) {
    return card('pin', number, lines, 'No light there', error.message,
      { puzzle: puzzle('Which pin has the green light?', '4', '40', 'Green is on pin 4, red is on pin 6.') });
  }
  return card('other', number, lines, 'Something went wrong',
    `Python says: ${error.type}: ${error.message}. Look at line ${number}. What is different from the example?`,
    { puzzle: puzzle('A bug is...', 'a mistake we can find and fix', 'a reason to give up', 'Every coder makes bugs, every single day!') });
}

// The program ran, but Bit ended up somewhere unhappy.
export function explainStop(code, result) {
  const lines = scanLines(code);
  const bonk = result.events.find((e) => e.t === 'bonk');
  if (bonk) {
    const thing = bonk.kind === 'wall' ? 'a rock' : 'the edge of space';
    return card('bonk', bonk.line, lines, bonk.kind === 'wall' ? 'Bonk! A rock' : 'Whoa! The edge',
      `On line ${bonk.line}, Bit tried to walk into ${thing}. Press Step to watch one move at a time and spot where Bit should turn.`,
      { puzzle: puzzle(`Bit is facing ${thing}. What should Bit do first?`, 'Turn, then move', 'Move harder', 'A turn changes where "forward" is.') });
  }
  if (result.stop === 'too-long') return foreverCard();
  return null;
}

export function foreverCard() {
  return card('forever', null, [], 'The loop never stops!',
    'Your program kept going and going. Check the line with "while": what has to happen for it to stop?',
    { puzzle: puzzle('When does "while not at_flag():" stop?', 'When Bit reaches the flag', 'After one time', 'It repeats until the question changes its answer.') });
}
