// These lessons use the real MicroPython names for the ESP32-S3: green light on pin 4,
// red light on pin 6, the same wiring as the family's whack-a-mole board.
const GREEN = 4;
const RED = 6;

// The lights as they were during each sleep, e.g. "10" means green on, red off.
function phases(r) {
  const lit = { [GREEN]: 0, [RED]: 0 };
  const seen = [];
  for (const e of r.events) {
    if (e.t === 'led') lit[e.pin] = e.on;
    if (e.t === 'sleep') seen.push(`${lit[GREEN]}${lit[RED]}`);
  }
  return { seen, final: `${lit[GREEN]}${lit[RED]}` };
}

const greenFlashes = (r) => {
  const { seen } = phases(r);
  return seen.filter((p, i) => p[0] === '1' && seen[i + 1]?.[0] === '0').length;
};

export default {
  id: 'board', title: 'Circuit City', topic: 'Light up an ESP32-S3', color: '#2dd4bf',
  levels: [
    {
      id: 'board-1', title: 'Let there be light', kind: 'board',
      story: 'This is a real kind of computer chip: the ESP32-S3! Turn on its green light with Python.',
      goal: 'Turn the green light (pin 4) on',
      learn: [{ blocks: 'set pin (4) ON', python: 'from machine import Pin\nled = Pin(4, Pin.OUT)\nled.on()', note: 'A pin is a tiny metal leg on the chip. Electricity comes out when it is on.' }],
      quiz: { q: 'What does Pin.OUT mean?', options: ['The pin sends power OUT', 'The pin is thrown out'], answer: 0, why: 'OUT pins control things like lights.' },
      starter: 'from machine import Pin\n\nled = Pin(4, Pin.OUT)\n', chips: ['led', '.on()', '.off()'],
      hints: ['The light is called led. Tell it what to do.', 'led has an on button.', 'led.on()'],
      solution: 'from machine import Pin\n\nled = Pin(4, Pin.OUT)\nled.on()',
      check: (r) => phases(r).final[0] === '1' || 'The green light is still off. Use led.on()',
      bonus: { text: 'Turn the red light (pin 6) on too', test: (r) => phases(r).final === '11' },
    },
    {
      id: 'board-2', title: 'Blink blink', kind: 'board',
      story: 'A blinking light can send a signal. Make it flash like a lighthouse!',
      goal: 'Blink the green light 3 times with a loop',
      learn: [{ blocks: 'repeat (3)\n    on\n    wait 1 sec\n    off\n    wait 1 sec', python: 'for i in range(3):\n    led.on()\n    sleep(1)\n    led.off()\n    sleep(1)', note: 'The chip is SO fast that without sleep you cannot see the blink.' }],
      quiz: { q: 'Why do we need sleep?', options: ['So our eyes can see the change', 'Because the chip is tired'], answer: 0, why: 'The chip can blink millions of times a second.' },
      starter: 'from machine import Pin\nfrom time import sleep\n\nled = Pin(4, Pin.OUT)\n\nfor i in range(3):\n    led.on()\n    ', chips: ['sleep(1)', 'led.on()', 'led.off()', '    '],
      hints: ['On, wait, off, wait.', 'After led.on() add sleep(1), then led.off(), then sleep(1).', 'for i in range(3):\n    led.on()\n    sleep(1)\n    led.off()\n    sleep(1)'],
      solution: 'from machine import Pin\nfrom time import sleep\n\nled = Pin(4, Pin.OUT)\n\nfor i in range(3):\n    led.on()\n    sleep(1)\n    led.off()\n    sleep(1)',
      needs: [{ pattern: /^\s*(for|while)\b/m, message: 'Nice blinking! Now use a loop so you write it only once.' }],
      check: (r) => greenFlashes(r) >= 3 || 'I did not see 3 blinks. Each blink is: on, sleep, off, sleep.',
      bonus: { text: 'Blink 5 times or more', test: (r) => greenFlashes(r) >= 5 },
    },
    {
      id: 'board-3', title: 'BOSS: Space police', kind: 'board',
      story: 'Stop, space pirates! Flash green, then red, then green, like a police car.',
      goal: 'Take turns: only green, then only red (at least 3 rounds)',
      learn: [{ blocks: 'forever\n    green ON, red OFF\n    wait\n    green OFF, red ON\n    wait', python: 'while True:\n    green.on()\n    red.off()\n    sleep(0.3)\n    ...', note: 'Real boards use "while True" to run until the power is off.' }],
      quiz: { q: 'What does while True do?', options: ['Repeats forever', 'Runs once'], answer: 0, why: 'True is always yes.' },
      starter: 'from machine import Pin\nfrom time import sleep\n\ngreen = Pin(4, Pin.OUT)\nred = Pin(6, Pin.OUT)\n\n', chips: ['while True:', 'for i in range(3):', 'green.on()', 'green.off()', 'red.on()', 'red.off()', 'sleep(0.3)', '    '],
      hints: ['Make one round first: green on + red off, wait, green off + red on, wait.', 'Put the round inside a loop.', 'for i in range(3):\n    green.on()\n    red.off()\n    sleep(0.3)\n    green.off()\n    red.on()\n    sleep(0.3)'],
      solution: 'from machine import Pin\nfrom time import sleep\n\ngreen = Pin(4, Pin.OUT)\nred = Pin(6, Pin.OUT)\n\nfor i in range(3):\n    green.on()\n    red.off()\n    sleep(0.3)\n    green.off()\n    red.on()\n    sleep(0.3)',
      needs: [{ pattern: /^\s*(for|while)\b/m, message: 'Use a loop for the rounds.' }],
      check: (r) => {
        const { seen } = phases(r);
        const turns = seen.filter((p, i) => p !== seen[i - 1]);
        if (seen.length < 6) return 'I need at least 3 rounds with a sleep after each color.';
        if (turns.slice(0, 6).some((p) => p !== '10' && p !== '01')) return 'Only ONE light at a time: turn one on AND the other off.';
        return turns.length >= 6 || 'The lights must take turns: green, red, green, red...';
      },
      bonus: { text: 'Use "while True" like a real board', test: (r) => /^\s*while\s+True/m.test(r.plain) },
    },
  ],
};
