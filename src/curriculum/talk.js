const said = (r) => r.output.map((s) => s.toLowerCase().replace(/[^a-z0-9+ ]/g, '').trim());
const clean = { text: 'Solve it without any mistakes', test: (r) => r.mistakes === 0 };
const ISLAND = [['...', '.v.', '...']];

export default {
  id: 'talk', title: 'Hello Planet', topic: 'Make the robot talk', color: '#38bdf8',
  levels: [
    {
      id: 'talk-1', title: 'Wake up Bit', kind: 'grid', maps: ISLAND,
      story: 'Bit the robot has been asleep for 100 years. Teach Bit to say hello!',
      goal: 'Make Bit say Hello',
      learn: [{ blocks: 'say [ Hello ]', python: 'print("Hello")', note: 'print means "say this out loud". The words go inside quotes, inside brackets.' }],
      quiz: { q: 'What goes around the words?', options: ['Quotes " "', 'Stars * *'], answer: 0, why: 'Quotes tell Python: these are words.' },
      starter: '', chips: ['print(', '"', 'Hello', ')'],
      hints: ['Start with the word print.', 'print(" your words here ")', 'Type:  print("Hello")'],
      solution: 'print("Hello")',
      check: (r) => said(r).some((s) => s.includes('hello')) || 'Bit is waiting to hear "Hello". Put that word between the quotes.',
      bonus: { text: 'Say a second thing on a new line', test: (r) => r.output.length >= 2 },
    },
    {
      id: 'talk-2', title: 'Rocket talk', kind: 'grid', maps: ISLAND,
      story: 'Mission control is listening. Bit needs to send two messages, one after the other.',
      goal: 'Say "I am Bit" and then "Blast off"',
      learn: [{ blocks: 'say [ one ]\nsay [ two ]', python: 'print("one")\nprint("two")', note: 'Python reads from top to bottom. Each command gets its own line.' }],
      quiz: { q: 'Which line runs first?', options: ['The top one', 'The bottom one'], answer: 0, why: 'Just like blocks: top first.' },
      starter: 'print("I am Bit")\n', chips: ['print(', '"', 'Blast off', ')'],
      hints: ['You already have the first message. Add one more line under it.', 'The second line looks like the first, with different words.', 'Add:  print("Blast off")'],
      solution: 'print("I am Bit")\nprint("Blast off")',
      check: (r) => {
        const s = said(r);
        const first = s.indexOf('i am bit');
        const second = s.indexOf('blast off');
        if (first < 0) return 'First say exactly: I am Bit';
        if (second < 0) return 'Now say: Blast off';
        return second > first || 'The order is swapped! "I am Bit" comes first.';
      },
      bonus: { text: 'Count down too (say at least 3 lines)', test: (r) => r.output.length >= 3 },
    },
    {
      id: 'talk-3', title: 'Number magic', kind: 'grid', maps: ISLAND,
      story: 'The fuel tank got 27 drops, then 15 more. Bit cannot count yet. Can Python?',
      goal: 'Make Python work out 27 + 15 and say the answer',
      learn: [
        { blocks: 'say ( 2 + 3 )', python: 'print(2 + 3)', note: 'No quotes: Python does the maths and says 5.' },
        { blocks: 'say [ 2 + 3 ]', python: 'print("2 + 3")', note: 'With quotes: Python just reads the words 2 + 3.' },
      ],
      quiz: { q: 'What will print(4 + 4) say?', options: ['8', '4 + 4'], answer: 0, why: 'No quotes, so Python calculates.' },
      starter: '', chips: ['print(', '27', ' + ', '15', ')', '"'],
      hints: ['Numbers do not need quotes.', 'Put the whole sum inside print( ).', 'Type:  print(27 + 15)'],
      solution: 'print(27 + 15)',
      needs: [{ pattern: /\d+\s*\+\s*\d+/, message: 'You know the answer, clever! Now make PYTHON add it: use + inside print.' }],
      check: (r) => said(r).includes('42') || 'Bit needs the answer of 27 + 15. Try it without quotes.',
      bonus: { text: 'Also say the question "27 + 15" as words', test: (r) => r.output.some((s) => s.replace(/\s/g, '') === '27+15') },
    },
  ],
};
