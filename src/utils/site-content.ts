import { getCollection, getEntry } from 'astro:content';
import { z } from 'astro/zod';
import races from '../data/carreras.json';
import { defaultLang, languages, type Lang } from '../i18n/ui';
import { isLang } from '../i18n/utils';
import { getUpcomingRaces, type Race } from './races';

const monthDay = z.string().regex(/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, 'La fecha debe ser MM-DD');

const racesSchema = z.array(
  z.strictObject({
    date: monthDay,
    dates: z.record(z.string().regex(/^\d{4}$/), monthDay).optional(),
    title: z.string(),
    location: z.string(),
    /** Kilometres. */
    distance: z.number().optional(),
    url: z.url().optional(),
  }),
);

/** All the races of the year (`src/data/carreras.json`), with the distance written for one language. */
export function getRaces(lang: Lang): Race[] {
  const km = new Intl.NumberFormat(languages[lang].locale, { style: 'unit', unit: 'kilometer' });
  return racesSchema.parse(races).map(({ distance, ...race }) => ({
    ...race,
    distance: distance === undefined ? undefined : km.format(distance),
  }));
}

/** Content of the home page for one language, sorted as it is displayed. */
export async function getSiteContent(lang: Lang = defaultLang) {
  const [club, colaboradores, fichas, rutas, noticias] = await Promise.all([
    getCollection('club', isLang(lang)),
    getEntry('colaboradores', `${lang}/2_colaboradores`),
    getCollection('fichas', isLang(lang)),
    getCollection('rutas', isLang(lang)),
    getCollection('noticias', isLang(lang)),
  ]);

  const clubOrder = ['sobre-nosotros', 'compromiso', 'nuestra-piel'];
  return {
    club: club.sort((a, b) => clubOrder.indexOf(a.id.split('/').pop()!) - clubOrder.indexOf(b.id.split('/').pop()!)),
    colaboradores,
    fichas,
    rutas,
    noticias: noticias.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf()),
    carreras: getUpcomingRaces(getRaces(lang)),
  };
}
