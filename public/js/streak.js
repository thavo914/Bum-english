import { addDays } from './common.js';

// One policy for the learner banner, calendar and administrator day counts.
// Timers, checkboxes and self-reported paper time never qualify on their own.
export const streakMinimum = 10 * 60;
export const qualifiesStudyDay = seconds => Number.isFinite(seconds) && seconds >= streakMinimum;

export function studyStreak(days, today) {
  const seconds = days.get(today)?.total ?? 0;
  const earned = qualifiesStudyDay(seconds);
  const last = earned ? today : addDays(today, -1);
  let count = 0;
  while (qualifiesStudyDay(days.get(addDays(last, -count))?.total)) count++;
  return { count, seconds, earned, remaining: Math.max(0, streakMinimum - seconds) };
}
