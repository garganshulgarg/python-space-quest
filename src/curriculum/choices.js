const clean = { text: 'Solve it without any mistakes', test: (r) => r.mistakes === 0 };
const gems = (r) => r.gemsLeft === 0 || 'On this path the gem was missed. Your code must work on EVERY path: let Bit decide!';
const hasIf = { pattern: /^\s*if\b.*:/m, message: 'Lucky! But the path can change. Use "if" so Bit can decide.' };

export default {
  id: 'choices', title: 'Choice Comet', topic: 'if and else: robots that think', color: '#fb7185',
  levels: [
    {
      id: 'choices-1', title: 'Red or blue?', kind: 'grid',
      maps: [['  *', '  .', '>.r', '  .', '  .'], ['  .', '  .', '>.b', '  .', '  *']],
      story: 'The gem keeps jumping! If the tile is red it is up the left way. Otherwise it is the other way.',
      goal: 'Find the gem on BOTH paths',
      learn: [{ blocks: 'if <color is red>\n    turn left\nelse\n    turn right', python: 'if floor_color() == "red":\n    turn_left()\nelse:\n    turn_right()', note: '== asks a question. if runs when the answer is yes, else runs when it is no.' }],
      quiz: { q: 'The tile is blue. Which part runs?', options: ['The else part', 'The if part'], answer: 0, why: 'Blue is not red, so the answer is no.' },
      starter: 'move(2)\n', chips: ['if floor_color() == "red":', 'else:', '    ', 'turn_left()', 'turn_right()', 'move(2)'],
      hints: ['After move(2), Bit stands on the colored tile.', 'Ask: if floor_color() == "red": turn left, else: turn right. Then walk.', 'move(2)\nif floor_color() == "red":\n    turn_left()\nelse:\n    turn_right()\nmove(2)'],
      solution: 'move(2)\nif floor_color() == "red":\n    turn_left()\nelse:\n    turn_right()\nmove(2)',
      needs: [hasIf],
      check: gems,
      bonus: clean,
    },
    {
      id: 'choices-2', title: 'Rock sensor', kind: 'grid',
      maps: [['>..#', '##.#', '*..#'], ['>...#', '###.#', '##*.#']],
      story: 'Bit has a new rock sensor. Look before you step, and turn when something is in the way.',
      goal: 'Take 6 steps, turning right whenever a wall is ahead',
      learn: [{ blocks: 'repeat (6)\n    if <wall ahead?>\n        turn right\n    move', python: 'for i in range(6):\n    if wall_ahead():\n        turn_right()\n    move()', note: 'An if inside a loop is pushed in twice: 8 spaces for its own lines.' }],
      quiz: { q: 'When should Bit turn?', options: ['Only when a wall is ahead', 'Every single step'], answer: 0, why: 'The if checks first.' },
      starter: 'for i in range(6):\n    ', chips: ['if wall_ahead():', 'turn_right()', 'move()', '    '],
      hints: ['Inside the loop: first check, then move.', 'turn_right() is inside the if. move() is inside the loop but NOT inside the if.', 'for i in range(6):\n    if wall_ahead():\n        turn_right()\n    move()'],
      solution: 'for i in range(6):\n    if wall_ahead():\n        turn_right()\n    move()',
      needs: [hasIf],
      check: gems,
      bonus: { text: 'Use 4 lines or fewer', test: (r) => r.lineCount <= 4 },
    },
    {
      id: 'choices-3', title: 'BOSS: Color maze', kind: 'grid',
      maps: [['    F', '  b.r', '  .  ', '>.r  '], ['>b  ', ' .  ', ' r.b', '   F']],
      story: 'Final boss of the comet! Red tiles say LEFT, blue tiles say RIGHT. Keep going until the flag.',
      goal: 'Reach the flag in BOTH mazes',
      learn: [{ blocks: 'repeat until <at flag>\n    move\n    if red: turn left\n    else if blue: turn right', python: 'while not at_flag():\n    move()\n    if floor_color() == "red":\n        turn_left()\n    elif floor_color() == "blue":\n        turn_right()', note: 'while repeats as long as the question is yes. elif means "or else, if".' }],
      quiz: { q: 'while not at_flag(): means...', options: ['Keep going until Bit is at the flag', 'Do it only once'], answer: 0, why: 'not flips the answer.' },
      starter: 'while not at_flag():\n    move()\n    ', chips: ['if floor_color() == "red":', 'elif floor_color() == "blue":', 'turn_left()', 'turn_right()', '    '],
      hints: ['After each move, look at the floor.', 'Use if for red and elif for blue.', 'while not at_flag():\n    move()\n    if floor_color() == "red":\n        turn_left()\n    elif floor_color() == "blue":\n        turn_right()'],
      solution: 'while not at_flag():\n    move()\n    if floor_color() == "red":\n        turn_left()\n    elif floor_color() == "blue":\n        turn_right()',
      needs: [{ pattern: /^\s*while\b/m, message: 'Try it with "while not at_flag():" so it works for any maze.' }, hasIf],
      check: (r) => r.atFlag || 'Bit did not finish on the flag in this maze.',
      bonus: clean,
    },
  ],
};
