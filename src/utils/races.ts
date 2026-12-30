// Shared by the build and the browser: keep it free of `astro:*` imports.

export interface Race {
  /** `MM-DD` for races repeated every year, `YYYY-MM-DD` for one-off events. */
  date: string;
  /** `MM-DD` published for a given year, when it differs from `date`. */
  dates?: Record<string, string>;
  title: string;
  location: string;
  distance?: string;
  url?: string;
  /** Rendered description. */
  html?: string;
}

/** Calendar day (`YYYY-MM-DD`) in the club's time zone. */
export function toDay(date: Date) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Madrid',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/** Next races from `today` (included), with their full `YYYY-MM-DD` date. */
export function getUpcomingRaces(races: Race[], today = toDay(new Date()), count = 6): Race[] {
  const year = Number(today.slice(0, 4));
  return races
    .map((race) => {
      if (race.date.length > 5) return race;
      const dateIn = (y: number) => `${y}-${race.dates?.[y] ?? race.date}`;
      return { ...race, date: dateIn(year) >= today ? dateIn(year) : dateIn(year + 1) };
    })
    .filter(({ date }) => date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, count);
}

/** Day and short month of a `YYYY-MM-DD` date, as printed on the bib. */
export function getDayAndMonth(date: string, locale: string) {
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(new Date(date));
  return { day: format({ day: 'numeric' }), month: format({ month: 'short' }).replace('.', '') };
}
