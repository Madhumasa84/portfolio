interface Day {
  date: string;
  count: number;
  level: number;
}

export function parseCalendar(data: { contributions?: Day[] }) {
  const days = data?.contributions;
  if (!Array.isArray(days) || days.length < 365 || days.length > 371) throw new Error('Incomplete calendar');
  const start = Date.parse(days[0].date);
  const offset = new Date(start).getUTCDay();
  let total = 0;
  for (const [i, day] of days.entries()) {
    const date = new Date(start + i * 86400000).toISOString().slice(0, 10);
    if (day.date !== date || !Number.isSafeInteger(day.count) || day.count < 0 ||
        !Number.isInteger(day.level) || day.level < 0 || day.level > 4) {
      throw new Error('Invalid calendar day');
    }
    total += day.count;
  }
  return { days, total, offset, weeks: Math.ceil((offset + days.length) / 7) };
}
