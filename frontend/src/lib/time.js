const pad = n => String(n).padStart(2, '0');

const format = (iso, options) => new Date(iso).toLocaleString('en-IN', options);
export const clock = iso => format(iso, { hour: 'numeric', minute: '2-digit' });
export const day = iso => format(iso, { weekday: 'long', day: 'numeric', month: 'short' });

/** The next two weeks, as [value, label] pairs. */
export const days = () =>
  Array.from({ length: 14 }, (_, ahead) => {
    const d = new Date();
    d.setDate(d.getDate() + ahead);
    const value = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    return [value, ['today', 'tomorrow'][ahead] ?? day(d)];
  });

/** Every half hour from 5:00 am, as [value, label] pairs. */
export const TIMES = Array.from({ length: 38 }, (_, i) => {
  const value = `${pad(5 + Math.floor(i / 2))}:${i % 2 ? '30' : '00'}`;
  return [value, clock(`2000-01-01T${value}`)];
});

export const tomorrowMorning = () => ({ date: days()[1][0], time: '09:00' });
export const toISO = ({ date, time }) => new Date(`${date}T${time}`).toISOString();
