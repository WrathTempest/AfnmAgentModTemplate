import { Realm } from '../../../types/realm';
import { getCharacterRealmFlag } from '../../../util/getCharacterRealmFlag';

export const lingxiGianName = 'Lingxi Gian';

export const lingxiGianUnlocked = 'lingxiGianUnlocked';
export const lingxiGianFriendshipUnlocked = 'lingxiGianFriendshipUnlocked';

export const lingxiGianAidFlag = 'lingxiGianAid';
const advancement = `(month + ${lingxiGianAidFlag} + (realm*12+realmProgress*3))`;

const yearToMonth = (year: number) => {
  return Math.floor(year * 12);
};

export const lingxiGian4LateMonth = `${yearToMonth(20)}`;
export const lingxiGian5LateMonth = `${yearToMonth(55)}`;

export const lingxiGian3Late = `1`; //`${advancement} > ${yearToMonth(20)}`;
export const lingxiGian4Late = `${advancement} > ${lingxiGian4LateMonth}`;
export const lingxiGian5Late = `${advancement} > ${lingxiGian5LateMonth}`;

export const lingxiGianCraftingMonth = 'lingxiGianCraftingMonth';

/**
 * Whether Lingxi stands in a tournament bracket fought at `realm`.
 *
 * She has to have been met, since a card cannot enter a woman the player has never
 * heard of, and the bracket has to be the one she currently belongs in: a named
 * participant fights at her own realm rather than being scaled to the field, so she
 * is either three realms above the sand or hopelessly under it everywhere else.
 * Her definitions carry her from Qi Condensation to Core Formation to Pillar
 * Creation, so which bracket that is moves as the years do.
 */
export const lingxiGianInBracket = (realm: Realm): string =>
  `${lingxiGianUnlocked} && ${getCharacterRealmFlag(lingxiGianName)} == ${realm}`;
