// A thousand things, a test, and who it beeps at. Counts are whole things; the chance is worked out from the rates themselves.
export const TOTAL = 1000;
export const CASES = [
  { id: 'eggs', said: 'beeps', name: 'Dragon eggs', shape: 'egg', one: 'egg', many: 'eggs', yes: 'a dragon', yeses: 'dragons', no: 'ordinary eggs', common: .01, catch: .9, fooled: .09, tool: 'beeper', sure: 'are for a dragon', note: 'Made up, so nobody gets hurt. The sums are the same as the real ones.' },
  { id: 'scan', said: 'people called back', name: 'Cancer screening', shape: 'person', one: 'person', many: 'people', yes: 'cancer', yeses: 'with cancer', no: 'without it', common: .0059, catch: .869, fooled: .111, tool: 'mammogram', sure: 'have breast cancer', note: '1.7 million real US mammograms. Being called back is a reason to look closer, and most people called back are fine. Screening still finds most of the cancers there.' },
  { id: 'essay', said: 'flagged essays', name: 'AI writing', shape: 'page', one: 'essay', many: 'essays', yes: 'written by AI', yeses: 'written by AI', no: 'written by people', common: .1, catch: .26, fooled: .09, tool: 'detector', sure: 'were written by AI', note: 'What OpenAI reported for its own detector in 2023, before it took it down. One in ten being AI is our guess. Slide it.' },
  { id: 'virus', said: 'positive tests', name: 'Virus test', shape: 'person', one: 'person', many: 'people', yes: 'the virus', yeses: 'with the virus', no: 'without it', common: .005, catch: .547, fooled: .004, tool: 'swab', sure: 'are right', note: 'Rapid COVID tests on people who feel fine. It almost never raises a false alarm, and still about half the yeses are wrong, because so few people have it.' }];
export const chance = c => { const a = c.common * c.catch, b = (1 - c.common) * c.fooled; return a + b ? a / (a + b) : 0; };
export function counts(c) { const real = Math.round(TOTAL * c.common), hit = Math.round(real * c.catch), wrong = Math.round((TOTAL - real) * c.fooled); return { real, hit, wrong, missed: real - hit, yes: hit + wrong }; }
/* asked again: the chance after the first yes becomes the starting point for the second */
export const again = c => ({ ...c, common: chance(c) });
export function twice(c) { const n = counts(c), hit = Math.round(n.hit * c.catch), wrong = Math.round(n.wrong * c.fooled); return { hit, wrong, yes: hit + wrong, chance: chance(again(c)) }; }
export const oneIn = p => (p >= .995 ? 'all of them' : p > .62 ? `about ${Math.round(p * 10)} in 10` : p > .4 ? 'about half' : p <= 0 ? 'none' : `about 1 in ${Math.round(1 / p)}`);
/* sliders for rare things need a stretched scale */
export const LOW = .001, HIGH = .5; export const toRare = u => LOW * Math.pow(HIGH / LOW, u), fromRare = p => Math.log(p / LOW) / Math.log(HIGH / LOW);
