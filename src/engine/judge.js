// Decides whether a run solved the level, and what to say if it did not.
import { explain, explainStop, foreverCard } from './explain.js';
import { codeOnly, countLines } from './scan.js';

export function judge(level, code, outcome) {
  if (outcome.timeout) return { status: 'error', card: foreverCard(), variant: 0 };
  if (outcome.crash) {
    return { status: 'error', variant: 0, card: { kind: 'crash', title: 'Python took a tumble', what: `Please press Run again. (${outcome.crash})` } };
  }
  const { results } = outcome;
  const asking = results.find((r) => r.needPrompt !== undefined);
  if (asking) return { status: 'input', prompt: asking.needPrompt };

  for (let variant = 0; variant < results.length; variant++) {
    const result = results[variant];
    if (result.error) return { status: 'error', card: explain(code, result.error), variant };
    // On a real board "while True" is normal, so running forever is fine there.
    if (result.stop && !(level.kind === 'board' && result.stop === 'too-long')) {
      return { status: 'error', card: explainStop(code, result), variant };
    }
  }

  if (!level.check) return { status: 'pass', variant: 0 };
  const plain = codeOnly(code);
  for (let variant = 0; variant < results.length; variant++) {
    const verdict = level.check({ ...results[variant], code, plain });
    if (verdict !== true) return { status: 'fail', message: verdict, variant };
  }
  const missing = (level.needs ?? []).find((need) => !need.pattern.test(plain));
  if (missing) return { status: 'fail', message: missing.message, variant: 0 };
  return { status: 'pass', variant: 0 };
}

export function bonusPassed(level, code, outcome, mistakes) {
  return level.bonus.test({ ...outcome.results[0], code, plain: codeOnly(code), lineCount: countLines(code), mistakes });
}

// 1 star: solved. 2nd: solved without hints. 3rd: the bonus challenge.
export function starsFor({ hints, revealed, bonus }) {
  if (revealed) return 1;
  return 1 + (hints === 0 ? 1 : 0) + (bonus ? 1 : 0);
}
