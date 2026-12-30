// Shared by the build and the browser: keep it free of `astro:*` imports.

const DAYS_SHOWN = 8;
const MIN_RACES = 3;

export interface Race {
  /** `MM-DD`: races are repeated every year. */
  date: string;
  /** `MM-DD` published for a given year, when it differs from `date`. */
  dates?: Record<string, string>;
  title: string;
  location: string;
  distance?: string;
  url?: string;
}

/** Today (`YYYY-MM-DD`) in the club's time zone. */
function getToday() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Madrid',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/** `YYYY-MM-DD` date some days after another one. */
function addDays(date: string, days: number) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

/** Races from today to the next 8 days, or the next 3 if there are fewer, with their full `YYYY-MM-DD` date. */
export function getUpcomingRaces(races: Race[]): Race[] {
  const today = getToday();
  const lastDay = addDays(today, DAYS_SHOWN);
  const year = Number(today.slice(0, 4));
  return races
    .map((race) => {
      const dateIn = (y: number) => `${y}-${race.dates?.[y] ?? race.date}`;
      return { ...race, date: dateIn(year) >= today ? dateIn(year) : dateIn(year + 1) };
    })
    .sort((a, b) => a.date.localeCompare(b.date))
    .filter(({ date }, i) => i < MIN_RACES || date <= lastDay);
}

/** Day and short month of a `YYYY-MM-DD` date, as printed on the bib. */
export function getDayAndMonth(date: string, locale: string) {
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(new Date(date));
  return { day: format({ day: 'numeric' }), month: format({ month: 'short' }).replace('.', '') };
}
