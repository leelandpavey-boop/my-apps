// Races on the page, soonest first. To add one, add a line: [year, month, day].
// `from` is the day its countdown started, which sets how far the plane has climbed.
const RACES = [
  { name: 'Tokyo Marathon', day: [2027, 3, 7], from: [2026, 12, 16] },
  { name: 'London Marathon', day: [2027, 4, 25], from: [2026, 12, 16] },
];
const dayNo = ([y, m, d]) => Date.UTC(y, m - 1, d) / 86400000;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
// Counts calendar days from the date on this phone.
function countdown(race, now) {
  const end = dayNo(race.day), total = end - dayNo(race.from);
  const left = end - dayNo([now.getFullYear(), now.getMonth() + 1, now.getDate()]);
  const passed = Math.max(0, Math.min(total, total - left)), w = Math.floor(left / 7), d = left % 7;
  return { left, total, passed, share: passed / total,
    big: left > 0 ? plural(left, 'day') : left === 0 ? 'Today' : 'Done',
    toGo: left < 0 ? 'Done' : left === 0 ? 'Race day' : [w && plural(w, 'week'), d && plural(d, 'day')].filter(Boolean).join(', '),
    date: new Date(end * 86400000).toLocaleDateString(undefined, { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) };
}
if (typeof module !== 'undefined') module.exports = { RACES, countdown };
