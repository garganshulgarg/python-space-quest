const allGems = (r) => r.gemsLeft === 0 || `There ${r.gemsLeft === 1 ? 'is 1 gem' : `are ${r.gemsLeft} gems`} left.`;
const loop = [{ pattern: /^\s*for\s+\w+\s+in\s+range/m, message: 'All done! But this planet is about loops. Try again with: for i in range( ):' }];

export default {
  id: 'loops', title: 'Loop Galaxy', topic: 'Repeat without retyping', color: '#fbbf24',
  levels: [
    {
      id: 'loops-1', title: 'Gem train', kind: 'grid', maps: [['>*****']],
      story: 'Five gems in a row! A clever coder does not write move() five times.',
      goal: 'Collect all 5 gems with a loop',
      learn: [{ blocks: 'repeat (5)\n    move 1 step', python: 'for i in range(5):\n    move()', note: 'The : opens the loop. Lines pushed in by 4 spaces are repeated.' }],
      quiz: { q: 'How many times does range(3) repeat?', options: ['3', '2'], answer: 0, why: 'range(3) counts 0, 1, 2. That is 3 times.' },
      starter: 'for i in range():\n    move()\n', chips: ['for i in range(', '):', '    ', 'move()', '5'],
      hints: ['How many gems? Put that number in range( ).', 'range(5) repeats five times.', 'for i in range(5):\n    move()'],
      solution: 'for i in range(5):\n    move()',
      needs: loop,
      check: allGems,
      bonus: { text: 'Use only 2 lines', test: (r) => r.lineCount <= 2 },
    },
    {
      id: 'loops-2', title: 'Square dance', kind: 'grid', maps: [['>.*', '. .', '*.*']],
      story: 'The gems sit on the corners of a square. A square does the same thing 4 times.',
      goal: 'Walk the square and collect every gem',
      learn: [{ blocks: 'repeat (4)\n    move 2 steps\n    turn right', python: 'for i in range(4):\n    move(2)\n    turn_right()', note: 'A loop can repeat many lines. Each one is pushed in the same way.' }],
      quiz: { q: 'Which lines repeat?', options: ['The pushed-in ones', 'All lines in the program'], answer: 0, why: 'Only the pushed-in lines belong to the loop.' },
      starter: 'for i in range(4):\n    ', chips: ['move(2)', 'turn_right()', '    '],
      hints: ['What does Bit do on ONE side of the square?', 'Walk 2, then turn right. Both lines pushed in.', 'for i in range(4):\n    move(2)\n    turn_right()'],
      solution: 'for i in range(4):\n    move(2)\n    turn_right()',
      needs: loop,
      check: allGems,
      bonus: { text: 'Use 3 lines or fewer', test: (r) => r.lineCount <= 3 },
    },
    {
      id: 'loops-3', title: 'BOSS: Star stairs', kind: 'grid', maps: [['   *', '  *.', ' *. ', '>.  ']],
      story: 'Climb the giant staircase to the stars! Find the step that repeats.',
      goal: 'Collect all the gems on the stairs',
      learn: [{ blocks: 'repeat (3)\n    one whole stair', python: 'for i in range(3):\n    move()\n    turn_left()\n    ...', note: 'Solve ONE stair first. Then put it inside a loop.' }],
      quiz: { q: 'Best way to solve a big problem?', options: ['Solve a small piece, then repeat it', 'Type 100 lines at once'], answer: 0, why: 'Coders break big problems into small ones.' },
      starter: 'for i in range(3):\n    ', chips: ['move()', 'turn_left()', 'turn_right()', '    '],
      hints: ['One stair: go forward, go up, face forward again.', 'move, turn left, move, turn right.', 'for i in range(3):\n    move()\n    turn_left()\n    move()\n    turn_right()'],
      solution: 'for i in range(3):\n    move()\n    turn_left()\n    move()\n    turn_right()',
      needs: loop,
      check: allGems,
      bonus: { text: 'Use 5 lines or fewer', test: (r) => r.lineCount <= 5 },
    },
  ],
};
