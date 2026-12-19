// Unlock rules. A level opens when the one before it is solved.
// A planet opens when every level on the planet before is solved with enough stars.

export const starsOf = (state, id) => state.stars[id] ?? 0;

export const chapterStars = (state, chapter) => chapter.levels.reduce((sum, l) => sum + starsOf(state, l.id), 0);

export const starsNeeded = (chapter) => chapter.levels.length * 2;

export function chapterStatus(state, chapters, index) {
  if (index === 0 || state.unlockAll) return { open: true };
  const before = chapters[index - 1];
  if (!chapterStatus(state, chapters, index - 1).open) return { open: false, why: `Finish ${before.title} first` };
  const left = before.levels.filter((l) => !starsOf(state, l.id)).length;
  if (left) return { open: false, why: `Solve ${left} more on ${before.title}` };
  const short = starsNeeded(before) - chapterStars(state, before);
  if (short > 0) return { open: false, why: `Win ${short} more ⭐ on ${before.title}` };
  return { open: true };
}

export function levelOpen(state, chapters, chapterIndex, levelIndex) {
  if (state.unlockAll) return true;
  if (!chapterStatus(state, chapters, chapterIndex).open) return false;
  return levelIndex === 0 || starsOf(state, chapters[chapterIndex].levels[levelIndex - 1].id) > 0;
}

export const totalStars = (state) => Object.values(state.stars).reduce((a, b) => a + b, 0);

export const award = (state, id, stars) => ({ ...state, stars: { ...state.stars, [id]: Math.max(starsOf(state, id), stars) } });
