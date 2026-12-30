import { getCollection, getEntry } from 'astro:content';
import { z } from 'astro/zod';
import annualRaces from '../data/carreras.json';
import { defaultLang, languages, type Lang } from '../i18n/ui';
import { isLang } from '../i18n/utils';
import { getUpcomingRaces, toDay, type Race } from './races';

const monthDay = z.string().regex(/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, 'La fecha debe ser MM-DD');

const annualRacesSchema = z.array(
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

/** Races repeated every year (`src/data/carreras.json`) plus the one-off events of the `calendario` collection. */
export async function getRaces(lang: Lang): Promise<Race[]> {
  const km = new Intl.NumberFormat(languages[lang].locale, { style: 'unit', unit: 'kilometer' });
  const annual = annualRacesSchema.parse(annualRaces).map(({ distance, ...race }) => ({
    ...race,
    distance: distance === undefined ? undefined : km.format(distance),
  }));
  const oneOff = (await getCollection('calendario', isLang(lang))).map(({ data, rendered }) => ({
    ...data,
    date: toDay(data.date),
    html: rendered?.html,
  }));
  return [...oneOff, ...annual];
}

/** Content of the home page for one language, sorted as it is displayed. */
export async function getSiteContent(lang: Lang = defaultLang) {
  const [club, colaboradores, fichas, rutas, noticias, races] = await Promise.all([
    getCollection('club', isLang(lang)),
    getEntry('colaboradores', `${lang}/2_colaboradores`),
    getCollection('fichas', isLang(lang)),
    getCollection('rutas', isLang(lang)),
    getCollection('noticias', isLang(lang)),
    getRaces(lang),
  ]);

  const clubOrder = ['sobre-nosotros', 'compromiso', 'nuestra-piel'];
  return {
    club: club.sort((a, b) => clubOrder.indexOf(a.id.split('/').pop()!) - clubOrder.indexOf(b.id.split('/').pop()!)),
    colaboradores,
    fichas,
    rutas,
    noticias: noticias.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf()),
    carreras: getUpcomingRaces(races),
  };
}
