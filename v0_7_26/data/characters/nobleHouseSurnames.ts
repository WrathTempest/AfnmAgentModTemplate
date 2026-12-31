import { tr } from '../../util/translation';

/**
 * The surnames of the three noble houses that govern Linghe.
 *
 * These surnames are reserved during character creation. Players may not
 * name a character with any of them, in any language. Use
 * {@link isNobleHouseSurname} to test a surname against both the English
 * form and its current-language translation.
 *
 * @see lore/factions.md for the lore background on these houses.
 */
export const nobleHouseSurnames = [
  tr('Lin', undefined, 'nobleHouseSurname'),
  tr('Gian', undefined, 'nobleHouseSurname'),
  tr('Jinshu', undefined, 'nobleHouseSurname'),
];

/**
 * Returns true if the given surname matches one of the noble house surnames
 * in either English or the current language's translation. The comparison is
 * case-insensitive.
 */
export const isNobleHouseSurname = (surname: string, translatedSurnames: string[]): boolean => {
  if (!surname) return false;
  const lower = surname.toLowerCase();
  return translatedSurnames.some((s) => s.toLowerCase() === lower);
};