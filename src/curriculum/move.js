const allGems = (r) => r.gemsLeft === 0 || `There ${r.gemsLeft === 1 ? 'is 1 gem' : `are ${r.gemsLeft} gems`} left. Keep going!`;
const clean = { text: 'Solve it without any mistakes', test: (r) => r.mistakes === 0 };

export default {
  id: 'move', title: 'Moon Walk', topic: 'Commands and directions', color: '#a3e635',
  levels: [
    {
      id: 'move-1', title: 'First steps', kind: 'grid', maps: [['>..*']],
      story: 'A shiny energy gem is just ahead. Walk Bit to it!',
      goal: 'Collect the gem',
      learn: [{ blocks: 'move 1 step', python: 'move()', note: 'move() walks one square. The ( ) press the GO button.' }],
      quiz: { q: 'The gem is 3 squares away. How many move() lines?', options: ['3', '1'], answer: 0, why: 'One move() for each square.' },
      starter: 'move()\n', chips: ['move()'],
      hints: ['Count the squares between Bit and the gem.', 'You need move() three times, each on its own line.', 'move()\nmove()\nmove()'],
      solution: 'move()\nmove()\nmove()',
      check: allGems,
      bonus: clean,
    },
    {
      id: 'move-2', title: 'Turn around the corner', kind: 'grid', maps: [['  *', '  .', '>..']],
      story: 'The path bends! Bit must turn, like you do at a street corner.',
      goal: 'Turn the corner and collect the gem',
      learn: [{ blocks: 'turn left ↺\nturn right ↻', python: 'turn_left()\nturn_right()', note: 'Turning does not move Bit. It only changes where Bit looks. Left and right are BIT\'S left and right.' }],
      quiz: { q: 'Does turn_left() move Bit to a new square?', options: ['No, it only turns', 'Yes, one square'], answer: 0, why: 'Turn first, then move().' },
      starter: 'move()\nmove()\n', chips: ['move()', 'turn_left()', 'turn_right()'],
      hints: ['After two moves Bit is at the corner. Which way is up the path?', 'At the corner use turn_left(), then keep moving.', 'move()\nmove()\nturn_left()\nmove()\nmove()'],
      solution: 'move()\nmove()\nturn_left()\nmove()\nmove()',
      check: allGems,
      bonus: clean,
    },
    {
      id: 'move-3', title: 'Super steps', kind: 'grid', maps: [['>....', '    .', '    .', '    .', ' *...']],
      story: 'This road is LONG. Typing move() again and again is tiring. There is a shortcut!',
      goal: 'Reach the gem using numbers inside move( )',
      learn: [{ blocks: 'move (4) steps', python: 'move(4)', note: 'The number inside the brackets says how many squares.' }],
      quiz: { q: 'What does move(3) do?', options: ['Walks 3 squares', 'Walks 1 square, on line 3'], answer: 0, why: 'The number is how many steps.' },
      starter: '', chips: ['move(', ')', 'turn_right()', 'turn_left()', '4', '3'],
      hints: ['First road: 4 squares. Then turn.', 'move(4), turn_right(), move(4), then one more turn and a short walk.', 'move(4)\nturn_right()\nmove(4)\nturn_right()\nmove(3)'],
      solution: 'move(4)\nturn_right()\nmove(4)\nturn_right()\nmove(3)',
      needs: [{ pattern: /move\(\s*\d+\s*\)/, message: 'Great walking! Now try the shortcut: put a number inside move( ).' }],
      check: allGems,
      bonus: { text: 'Use 5 lines or fewer', test: (r) => r.lineCount <= 5 },
    },
  ],
};
