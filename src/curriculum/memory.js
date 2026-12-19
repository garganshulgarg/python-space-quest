const clean = { text: 'Solve it without any mistakes', test: (r) => r.mistakes === 0 };
const valueOf = (r, name) => r.vars.find(([k]) => k === name)?.[1].replace(/^['"]|['"]$/g, '');
const ISLAND = [['...', '.v.', '...']];

export default {
  id: 'memory', title: 'Memory Nebula', topic: 'Variables: boxes that remember', color: '#c084fc',
  levels: [
    {
      id: 'memory-1', title: 'The name box', kind: 'grid', maps: ISLAND,
      story: 'Bit forgets everything! Give Bit a memory box to keep a hero\'s name.',
      goal: 'Put a name in a box called hero, then print the box',
      learn: [{ blocks: 'set [hero] to [Maya]\nsay (hero)', python: 'hero = "Maya"\nprint(hero)', note: 'A variable is a box with a label. No quotes around the label when you open the box.' }],
      quiz: { q: 'hero = "Maya"  then  print("hero")  says...', options: ['hero', 'Maya'], answer: 0, why: 'Quotes mean the word itself. Without quotes you open the box.' },
      starter: 'hero = \n', chips: ['hero', ' = ', '"', 'print(', ')'],
      hints: ['After = put a name inside quotes.', 'Second line: print the box, with no quotes.', 'hero = "Maya"\nprint(hero)'],
      solution: 'hero = "Maya"\nprint(hero)',
      needs: [{ pattern: /print\s*\(\s*hero\s*[,)+]/, message: 'Now open the box: print(hero) with no quotes.' }],
      check: (r) => {
        const hero = valueOf(r, 'hero');
        if (!hero) return 'Make a box: hero = "a name"';
        return r.output.some((s) => s.includes(hero)) || 'Say what is inside the hero box.';
      },
      bonus: { text: 'Make a second box called pet and print it too', test: (r) => Boolean(valueOf(r, 'pet')) && r.output.some((s) => s.includes(valueOf(r, 'pet'))) },
    },
    {
      id: 'memory-2', title: 'Step counter', kind: 'grid', maps: [['>....*']],
      story: 'Boxes can keep numbers too. Store the distance, then use it to walk.',
      goal: 'Make a box called steps and use move(steps)',
      learn: [{ blocks: 'set [steps] to (5)\nmove (steps) steps', python: 'steps = 5\nmove(steps)', note: 'Python looks inside the box and uses the number it finds.' }],
      quiz: { q: 'n = 2 then n = 7. What is in n now?', options: ['7', '2'], answer: 0, why: 'A box holds only the newest thing.' },
      starter: 'steps = \nmove(steps)\n', chips: ['steps', ' = ', '5', 'move(', ')'],
      hints: ['Count the squares to the gem.', 'It is 5 squares away. Put that in the box.', 'steps = 5\nmove(steps)'],
      solution: 'steps = 5\nmove(steps)',
      needs: [
        { pattern: /^\s*steps\s*=/m, message: 'Use a box called steps.' },
        { pattern: /move\(\s*steps\s*\)/, message: 'Walk using the box: move(steps)' },
      ],
      check: (r) => r.gemsLeft === 0 || 'Bit stopped early. What number should be in steps?',
      bonus: clean,
    },
    {
      id: 'memory-3', title: 'Nice to meet you', kind: 'grid', maps: ISLAND,
      story: 'Now Bit wants to ask a question and remember your answer. A real conversation!',
      goal: 'Ask for a name, then say Hello with that name',
      learn: [{ blocks: 'ask [Name?] and wait\nsay (join [Hello ] (answer))', python: 'name = input("Name? ")\nprint("Hello " + name)', note: 'input asks and waits. + glues words together.' }],
      quiz: { q: '"Hi " + "Bit" makes...', options: ['Hi Bit', 'Hi + Bit'], answer: 0, why: '+ glues the words.' },
      starter: 'name = input("What is your name? ")\n', chips: ['print(', '"Hello "', ' + ', 'name', ')'],
      hints: ['The answer is kept in the box called name.', 'print "Hello " glued to name.', 'print("Hello " + name)'],
      solution: 'name = input("What is your name? ")\nprint("Hello " + name)',
      check: (r) => {
        if (!r.inputs.length) return 'Ask a question with input( ).';
        const answer = r.inputs[0].toLowerCase();
        const greeted = r.output.slice(1).some((s) => s.toLowerCase().includes('hello') && s.toLowerCase().includes(answer));
        return greeted || 'Say Hello together with the answer: "Hello " + name';
      },
      bonus: { text: 'Ask a second question', test: (r) => r.inputs.length >= 2 },
    },
  ],
};
