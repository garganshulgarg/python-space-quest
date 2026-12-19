// Small helpers for looking at Python source without running it.

// Replaces the inside of strings and comments with blanks, keeping line numbers.
export function scanLines(code) {
  return code.split('\n').map((text) => {
    let clean = '';
    let quote = '';
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (quote) {
        if (ch === '\\') { clean += '__'; i++; continue; }
        if (ch === quote) { quote = ''; clean += ch; } else clean += '_';
      } else if (ch === '#') break;
      else {
        if (ch === '"' || ch === "'") quote = ch;
        clean += ch;
      }
    }
    return { text, clean, openQuote: quote };
  });
}

export const codeOnly = (code) => scanLines(code).map((l) => l.clean).join('\n');

export const countLines = (code) => scanLines(code).filter((l) => l.clean.trim()).length;

export function distance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const keep = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = keep;
    }
  }
  return row[b.length];
}
