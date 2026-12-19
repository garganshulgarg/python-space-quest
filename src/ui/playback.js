// Turns the recorded events of a run into animation, one after another.
import { play } from './sound.js';

const FOREVER_PREVIEW = 80; // how much of an endless blink to show

export async function playback({ stage, view, result, slow, stepper, signal, onLine, onSay }) {
  const ms = slow ? 750 : 380;
  const wait = (t) => stage.tween(t, () => {});
  const endless = result.stop === 'too-long';
  const events = endless ? result.events.slice(0, FOREVER_PREVIEW) : result.events;

  for (const event of events) {
    if (signal.stopped) return;
    switch (event.t) {
      case 'line':
        onLine(event.line, event.vars);
        if (stepper) await stepper();
        else await wait(ms * 0.3);
        break;
      case 'done':
        onLine(null, event.vars);
        break;
      case 'say':
        stage.say(event.text, 2600);
        onSay(event.text);
        play('tap');
        await wait(ms * 2);
        break;
      case 'move':
        play(event.gem ? 'gem' : 'move');
        await view.move?.(event, ms);
        break;
      case 'turn':
        play('turn');
        await view.turn?.(event, ms);
        break;
      case 'bonk':
        play('bonk');
        stage.say('Bonk!', 1400);
        await view.bonk?.(event, ms * 1.6);
        break;
      case 'led':
        if (event.on) play('led');
        await view.led?.(event, ms);
        break;
      case 'sleep':
        await wait(Math.min(event.seconds, 2) * (slow ? 1000 : 700));
        break;
      case 'jump':
        play('move');
        await view.jump?.(ms);
        break;
      case 'dance':
        play('win');
        await view.dance?.(ms);
        break;
      case 'party':
        play('win');
        stage.celebrate();
        await wait(ms);
        break;
      case 'color':
        view.paint?.(safeColor(event.arg));
        await wait(ms * 0.5);
        break;
    }
  }
  if (endless && !signal.stopped) {
    stage.say('…and it goes on forever!', 2000);
    await wait(900);
  }
}

const safeColor = (name) => (CSS.supports('color', name) && /^#?[a-z0-9]+$/i.test(name) ? name : '#38bdf8');
