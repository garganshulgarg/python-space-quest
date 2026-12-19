import talk from './talk.js';
import move from './move.js';
import memory from './memory.js';
import loops from './loops.js';
import choices from './choices.js';
import board from './board.js';

// To add a planet: write a file like the others and add it to this list.
export const CHAPTERS = [talk, move, memory, loops, choices, board];

export const COMING_SOON = [
  { title: 'Button Base', topic: 'Press a real button to control things' },
  { title: 'Sensor Station', topic: 'Build your own motion radar' },
  { title: 'Wi-Fi Wonderland', topic: 'Control your board from your tablet' },
];

export const PLAYGROUND = {
  id: 'playground', title: 'Playground', kind: 'grid',
  maps: [['.......', '.r...b.', '...*...', '..*v*..', '...*...', '.b...r.', '.......']],
  starter: 'for i in range(4):\n    jump()\n    turn_right()\ncolor("pink")\nparty()\n',
  chips: ['move()', 'turn_left()', 'turn_right()', 'jump()', 'dance()', 'party()', 'color("gold")', 'print("Wow")', 'for i in range(3):', '    '],
  story: 'No mission here. Invent your own robot show!',
  goal: 'Try jump(), dance(), party() and color("green")',
};
