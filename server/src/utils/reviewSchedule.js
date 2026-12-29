// Spaced repetition: every successful recall makes the next gap longer.
// Position in this list = review stage, value = days until the next review.
const INTERVAL_DAYS = [1, 3, 7, 21, 60];

export const FIRST_INTERVAL_DAYS = INTERVAL_DAYS[0];

// Remembered: move one stage up. Forgotten: start again from one day.
export function scheduleReview(currentStage, remembered) {
  const stage = remembered ? Math.min(currentStage + 1, INTERVAL_DAYS.length - 1) : 0;
  return { stage, days: INTERVAL_DAYS[stage] };
}
