import { Sex } from '../types/entity';
import { PlayerSpriteImages } from '../types/mod';
import { EntityImage, ImagePack, ResolvedImagePack } from '../types/entityImage';
import { playerSpriteRegistry } from '../mod/playerSpriteRegistry';
import { convertToObjectURL, convertUploadedEntityImage } from './customImageUrl';
import { resolveImagePack } from './resolveImagePack';
import type { PlayerAppearanceDefinition } from '../types/playerAppearance';
import { spiritMedium } from '../data/playerAppearances/paired/omenTouched/male';
import { omenSeer } from '../data/playerAppearances/paired/omenTouched/female';
import { ironOx } from '../data/playerAppearances/paired/martialPowerhouse/male';
import { stoneCrane } from '../data/playerAppearances/paired/martialPowerhouse/female';
import { jadeAspirant } from '../data/playerAppearances/paired/refinedAspirant/male';
import { vermilionAspirant } from '../data/playerAppearances/paired/refinedAspirant/female';
import { wastesRunner } from '../data/playerAppearances/paired/roadWanderer/male';
import { coastRunner } from '../data/playerAppearances/paired/roadWanderer/female';
import { inkStudent } from '../data/playerAppearances/paired/sectArtisan/male';
import { furnaceApprentice } from '../data/playerAppearances/paired/sectArtisan/female';
import { paintedGallant } from '../data/playerAppearances/paired/paintedPavilion/male';
import { silkCourtesan } from '../data/playerAppearances/paired/paintedPavilion/female';
import { swordHeir } from '../data/playerAppearances/paired/swordBound/male';
import { coldSwordVotary } from '../data/playerAppearances/paired/swordBound/female';
import { poisonPhysician } from '../data/playerAppearances/paired/poisonPath/male';
import { venomMaiden } from '../data/playerAppearances/paired/poisonPath/female';
import { crimsonHeir } from '../data/playerAppearances/paired/crimsonHeirs/male';
import { crimsonHeiress } from '../data/playerAppearances/paired/crimsonHeirs/female';
import { lightningMarked } from '../data/playerAppearances/shared/lightningMarked';
import { quietStranger } from '../data/playerAppearances/shared/quietStranger';
import { clayDisciple } from '../data/playerAppearances/retired/fieldDisciple/male';
import { reedDisciple } from '../data/playerAppearances/retired/fieldDisciple/female';

import male01 from '../assets/player/male/01.png';
import male02 from '../assets/player/male/02.png';
import male03 from '../assets/player/male/03.png';
import male04 from '../assets/player/male/04.png';
import male05 from '../assets/player/male/05.png';
import male06 from '../assets/player/male/06.png';
import male07 from '../assets/player/male/07.png';
import male08 from '../assets/player/male/08.png';
import male09 from '../assets/player/male/09.png';
import male10 from '../assets/player/male/10.png';
import male11 from '../assets/player/male/11.png';
import male12 from '../assets/player/male/12.png';
import male13 from '../assets/player/male/13.png';
import male14 from '../assets/player/male/14.png';
import male15 from '../assets/player/male/15.png';

import female01 from '../assets/player/female/01.png';
import female02 from '../assets/player/female/02.png';
import female03 from '../assets/player/female/03.png';
import female04 from '../assets/player/female/04.png';
import female05 from '../assets/player/female/05.png';
import female06 from '../assets/player/female/06.png';
import female07 from '../assets/player/female/07.png';
import female08 from '../assets/player/female/08.png';
import female09 from '../assets/player/female/09.png';
import female10 from '../assets/player/female/10.png';
import female11 from '../assets/player/female/11.png';
import female12 from '../assets/player/female/12.png';
import female13 from '../assets/player/female/13.png';
import female14 from '../assets/player/female/14.png';
import female15 from '../assets/player/female/15.png';
import female16 from '../assets/player/female/16.png';

import male01Hit from '../assets/player/male/01-hit.png';
import male01Support from '../assets/player/male/01-support.png';
import male01Defensive from '../assets/player/male/01-defensive.png';
import male01Utility from '../assets/player/male/01-utility.png';
import male01Offensive from '../assets/player/male/01-offensive.png';
import male01Aggressive from '../assets/player/male/01-aggressive.png';

import male02Hit from '../assets/player/male/02-hit.png';
import male02Support from '../assets/player/male/02-support.png';
import male02Defensive from '../assets/player/male/02-defensive.png';
import male02Utility from '../assets/player/male/02-utility.png';
import male02Offensive from '../assets/player/male/02-offensive.png';
import male02Aggressive from '../assets/player/male/02-aggressive.png';

import male03Hit from '../assets/player/male/03-hit.png';
import male03Support from '../assets/player/male/03-support.png';
import male03Defensive from '../assets/player/male/03-defensive.png';
import male03Utility from '../assets/player/male/03-utility.png';
import male03Offensive from '../assets/player/male/03-offensive.png';
import male03Aggressive from '../assets/player/male/03-aggressive.png';

import male04Hit from '../assets/player/male/04-hit.png';
import male04Support from '../assets/player/male/04-support.png';
import male04Defensive from '../assets/player/male/04-defensive.png';
import male04Utility from '../assets/player/male/04-utility.png';
import male04Offensive from '../assets/player/male/04-offensive.png';
import male04Aggressive from '../assets/player/male/04-aggressive.png';

import male05Hit from '../assets/player/male/05-hit.png';
import male05Support from '../assets/player/male/05-support.png';
import male05Defensive from '../assets/player/male/05-defensive.png';
import male05Utility from '../assets/player/male/05-utility.png';
import male05Offensive from '../assets/player/male/05-offensive.png';
import male05Aggressive from '../assets/player/male/05-aggressive.png';

import male06Hit from '../assets/player/male/06-hit.png';
import male06Support from '../assets/player/male/06-support.png';
import male06Defensive from '../assets/player/male/06-defensive.png';
import male06Utility from '../assets/player/male/06-utility.png';
import male06Offensive from '../assets/player/male/06-offensive.png';
import male06Aggressive from '../assets/player/male/06-aggressive.png';

import male07Hit from '../assets/player/male/07-hit.png';
import male07Support from '../assets/player/male/07-support.png';
import male07Defensive from '../assets/player/male/07-defensive.png';
import male07Utility from '../assets/player/male/07-utility.png';
import male07Offensive from '../assets/player/male/07-offensive.png';
import male07Aggressive from '../assets/player/male/07-aggressive.png';

import male08Hit from '../assets/player/male/08-hit.png';
import male08Support from '../assets/player/male/08-support.png';
import male08Defensive from '../assets/player/male/08-defensive.png';
import male08Utility from '../assets/player/male/08-utility.png';
import male08Offensive from '../assets/player/male/08-offensive.png';
import male08Aggressive from '../assets/player/male/08-aggressive.png';

import male09Hit from '../assets/player/male/09-hit.png';
import male09Support from '../assets/player/male/09-support.png';
import male09Defensive from '../assets/player/male/09-defensive.png';
import male09Utility from '../assets/player/male/09-utility.png';
import male09Offensive from '../assets/player/male/09-offensive.png';
import male09Aggressive from '../assets/player/male/09-aggressive.png';

import male10Hit from '../assets/player/male/10-hit.png';
import male10Support from '../assets/player/male/10-support.png';
import male10Defensive from '../assets/player/male/10-defensive.png';
import male10Utility from '../assets/player/male/10-utility.png';
import male10Offensive from '../assets/player/male/10-offensive.png';
import male10Aggressive from '../assets/player/male/10-aggressive.png';

import male11Hit from '../assets/player/male/11-hit.png';
import male11Support from '../assets/player/male/11-support.png';
import male11Defensive from '../assets/player/male/11-defensive.png';
import male11Utility from '../assets/player/male/11-utility.png';
import male11Offensive from '../assets/player/male/11-offensive.png';
import male11Aggressive from '../assets/player/male/11-aggressive.png';

import male12Hit from '../assets/player/male/12-hit.png';
import male12Support from '../assets/player/male/12-support.png';
import male12Defensive from '../assets/player/male/12-defensive.png';
import male12Utility from '../assets/player/male/12-utility.png';
import male12Offensive from '../assets/player/male/12-offensive.png';
import male12Aggressive from '../assets/player/male/12-aggressive.png';

import male13Hit from '../assets/player/male/13-hit.png';
import male13Support from '../assets/player/male/13-support.png';
import male13Defensive from '../assets/player/male/13-defensive.png';
import male13Utility from '../assets/player/male/13-utility.png';
import male13Offensive from '../assets/player/male/13-offensive.png';
import male13Aggressive from '../assets/player/male/13-aggressive.png';

import male14Hit from '../assets/player/male/14-hit.png';
import male14Support from '../assets/player/male/14-support.png';
import male14Defensive from '../assets/player/male/14-defensive.png';
import male14Utility from '../assets/player/male/14-utility.png';
import male14Offensive from '../assets/player/male/14-offensive.png';
import male14Aggressive from '../assets/player/male/14-aggressive.png';

import male15Hit from '../assets/player/male/15-hit.png';
import male15Support from '../assets/player/male/15-support.png';
import male15Defensive from '../assets/player/male/15-defensive.png';
import male15Utility from '../assets/player/male/15-utility.png';
import male15Offensive from '../assets/player/male/15-offensive.png';
import male15Aggressive from '../assets/player/male/15-aggressive.png';

import female01Hit from '../assets/player/female/01-hit.png';
import female01Support from '../assets/player/female/01-support.png';
import female01Defensive from '../assets/player/female/01-defensive.png';
import female01Utility from '../assets/player/female/01-utility.png';
import female01Offensive from '../assets/player/female/01-offensive.png';
import female01Aggressive from '../assets/player/female/01-aggressive.png';

import female02Hit from '../assets/player/female/02-hit.png';
import female02Support from '../assets/player/female/02-support.png';
import female02Defensive from '../assets/player/female/02-defensive.png';
import female02Utility from '../assets/player/female/02-utility.png';
import female02Offensive from '../assets/player/female/02-offensive.png';
import female02Aggressive from '../assets/player/female/02-aggressive.png';

import female03Hit from '../assets/player/female/03-hit.png';
import female03Support from '../assets/player/female/03-support.png';
import female03Defensive from '../assets/player/female/03-defensive.png';
import female03Utility from '../assets/player/female/03-utility.png';
import female03Offensive from '../assets/player/female/03-offensive.png';
import female03Aggressive from '../assets/player/female/03-aggressive.png';

import female04Hit from '../assets/player/female/04-hit.png';
import female04Support from '../assets/player/female/04-support.png';
import female04Defensive from '../assets/player/female/04-defensive.png';
import female04Utility from '../assets/player/female/04-utility.png';
import female04Offensive from '../assets/player/female/04-offensive.png';
import female04Aggressive from '../assets/player/female/04-aggressive.png';

import female05Hit from '../assets/player/female/05-hit.png';
import female05Support from '../assets/player/female/05-support.png';
import female05Defensive from '../assets/player/female/05-defensive.png';
import female05Utility from '../assets/player/female/05-utility.png';
import female05Offensive from '../assets/player/female/05-offensive.png';
import female05Aggressive from '../assets/player/female/05-aggressive.png';

import female06Hit from '../assets/player/female/06-hit.png';
import female06Support from '../assets/player/female/06-support.png';
import female06Defensive from '../assets/player/female/06-defensive.png';
import female06Utility from '../assets/player/female/06-utility.png';
import female06Offensive from '../assets/player/female/06-offensive.png';
import female06Aggressive from '../assets/player/female/06-aggressive.png';

import female07Hit from '../assets/player/female/07-hit.png';
import female07Support from '../assets/player/female/07-support.png';
import female07Defensive from '../assets/player/female/07-defensive.png';
import female07Utility from '../assets/player/female/07-utility.png';
import female07Offensive from '../assets/player/female/07-offensive.png';
import female07Aggressive from '../assets/player/female/07-aggressive.png';

import female08Hit from '../assets/player/female/08-hit.png';
import female08Support from '../assets/player/female/08-support.png';
import female08Defensive from '../assets/player/female/08-defensive.png';
import female08Utility from '../assets/player/female/08-utility.png';
import female08Offensive from '../assets/player/female/08-offensive.png';
import female08Aggressive from '../assets/player/female/08-aggressive.png';

import female09Hit from '../assets/player/female/09-hit.png';
import female09Support from '../assets/player/female/09-support.png';
import female09Defensive from '../assets/player/female/09-defensive.png';
import female09Utility from '../assets/player/female/09-utility.png';
import female09Offensive from '../assets/player/female/09-offensive.png';
import female09Aggressive from '../assets/player/female/09-aggressive.png';

import female10Hit from '../assets/player/female/10-hit.png';
import female10Support from '../assets/player/female/10-support.png';
import female10Defensive from '../assets/player/female/10-defensive.png';
import female10Utility from '../assets/player/female/10-utility.png';
import female10Offensive from '../assets/player/female/10-offensive.png';
import female10Aggressive from '../assets/player/female/10-aggressive.png';

import female11Hit from '../assets/player/female/11-hit.png';
import female11Support from '../assets/player/female/11-support.png';
import female11Defensive from '../assets/player/female/11-defensive.png';
import female11Utility from '../assets/player/female/11-utility.png';
import female11Offensive from '../assets/player/female/11-offensive.png';
import female11Aggressive from '../assets/player/female/11-aggressive.png';

import female12Hit from '../assets/player/female/12-hit.png';
import female12Support from '../assets/player/female/12-support.png';
import female12Defensive from '../assets/player/female/12-defensive.png';
import female12Utility from '../assets/player/female/12-utility.png';
import female12Offensive from '../assets/player/female/12-offensive.png';
import female12Aggressive from '../assets/player/female/12-aggressive.png';

import female13Hit from '../assets/player/female/13-hit.png';
import female13Support from '../assets/player/female/13-support.png';
import female13Defensive from '../assets/player/female/13-defensive.png';
import female13Utility from '../assets/player/female/13-utility.png';
import female13Offensive from '../assets/player/female/13-offensive.png';
import female13Aggressive from '../assets/player/female/13-aggressive.png';

import female14Hit from '../assets/player/female/14-hit.png';
import female14Support from '../assets/player/female/14-support.png';
import female14Defensive from '../assets/player/female/14-defensive.png';
import female14Utility from '../assets/player/female/14-utility.png';
import female14Offensive from '../assets/player/female/14-offensive.png';
import female14Aggressive from '../assets/player/female/14-aggressive.png';

import female15Hit from '../assets/player/female/15-hit.png';
import female15Support from '../assets/player/female/15-support.png';
import female15Defensive from '../assets/player/female/15-defensive.png';
import female15Utility from '../assets/player/female/15-utility.png';
import female15Offensive from '../assets/player/female/15-offensive.png';
import female15Aggressive from '../assets/player/female/15-aggressive.png';

import female16Hit from '../assets/player/female/16-hit.png';
import female16Support from '../assets/player/female/16-support.png';
import female16Defensive from '../assets/player/female/16-defensive.png';
import female16Utility from '../assets/player/female/16-utility.png';
import female16Offensive from '../assets/player/female/16-offensive.png';
import female16Aggressive from '../assets/player/female/16-aggressive.png';

// Built-in portraits, defined directly as EntityImage packs.
const maleEntityImages: EntityImage[] = [
  { idle: male01, hit: male01Hit, support: male01Support, defensive: male01Defensive, utility: male01Utility, offensive: male01Offensive, aggressive: male01Aggressive },
  { idle: male02, hit: male02Hit, support: male02Support, defensive: male02Defensive, utility: male02Utility, offensive: male02Offensive, aggressive: male02Aggressive },
  { idle: male03, hit: male03Hit, support: male03Support, defensive: male03Defensive, utility: male03Utility, offensive: male03Offensive, aggressive: male03Aggressive },
  { idle: male04, hit: male04Hit, support: male04Support, defensive: male04Defensive, utility: male04Utility, offensive: male04Offensive, aggressive: male04Aggressive },
  { idle: male05, hit: male05Hit, support: male05Support, defensive: male05Defensive, utility: male05Utility, offensive: male05Offensive, aggressive: male05Aggressive },
  { idle: male06, hit: male06Hit, support: male06Support, defensive: male06Defensive, utility: male06Utility, offensive: male06Offensive, aggressive: male06Aggressive },
  { idle: male07, hit: male07Hit, support: male07Support, defensive: male07Defensive, utility: male07Utility, offensive: male07Offensive, aggressive: male07Aggressive },
  { idle: male08, hit: male08Hit, support: male08Support, defensive: male08Defensive, utility: male08Utility, offensive: male08Offensive, aggressive: male08Aggressive },
  { idle: male09, hit: male09Hit, support: male09Support, defensive: male09Defensive, utility: male09Utility, offensive: male09Offensive, aggressive: male09Aggressive },
  { idle: male10, hit: male10Hit, support: male10Support, defensive: male10Defensive, utility: male10Utility, offensive: male10Offensive, aggressive: male10Aggressive },
  { idle: male11, hit: male11Hit, support: male11Support, defensive: male11Defensive, utility: male11Utility, offensive: male11Offensive, aggressive: male11Aggressive },
  { idle: male12, hit: male12Hit, support: male12Support, defensive: male12Defensive, utility: male12Utility, offensive: male12Offensive, aggressive: male12Aggressive },
  { idle: male13, hit: male13Hit, support: male13Support, defensive: male13Defensive, utility: male13Utility, offensive: male13Offensive, aggressive: male13Aggressive },
  { idle: male14, hit: male14Hit, support: male14Support, defensive: male14Defensive, utility: male14Utility, offensive: male14Offensive, aggressive: male14Aggressive },
  { idle: male15, hit: male15Hit, support: male15Support, defensive: male15Defensive, utility: male15Utility, offensive: male15Offensive, aggressive: male15Aggressive },
];
const femaleEntityImages: EntityImage[] = [
  { idle: female01, hit: female01Hit, support: female01Support, defensive: female01Defensive, utility: female01Utility, offensive: female01Offensive, aggressive: female01Aggressive },
  { idle: female02, hit: female02Hit, support: female02Support, defensive: female02Defensive, utility: female02Utility, offensive: female02Offensive, aggressive: female02Aggressive },
  { idle: female03, hit: female03Hit, support: female03Support, defensive: female03Defensive, utility: female03Utility, offensive: female03Offensive, aggressive: female03Aggressive },
  { idle: female04, hit: female04Hit, support: female04Support, defensive: female04Defensive, utility: female04Utility, offensive: female04Offensive, aggressive: female04Aggressive },
  { idle: female05, hit: female05Hit, support: female05Support, defensive: female05Defensive, utility: female05Utility, offensive: female05Offensive, aggressive: female05Aggressive },
  { idle: female06, hit: female06Hit, support: female06Support, defensive: female06Defensive, utility: female06Utility, offensive: female06Offensive, aggressive: female06Aggressive },
  { idle: female07, hit: female07Hit, support: female07Support, defensive: female07Defensive, utility: female07Utility, offensive: female07Offensive, aggressive: female07Aggressive },
  { idle: female08, hit: female08Hit, support: female08Support, defensive: female08Defensive, utility: female08Utility, offensive: female08Offensive, aggressive: female08Aggressive },
  { idle: female09, hit: female09Hit, support: female09Support, defensive: female09Defensive, utility: female09Utility, offensive: female09Offensive, aggressive: female09Aggressive },
  { idle: female10, hit: female10Hit, support: female10Support, defensive: female10Defensive, utility: female10Utility, offensive: female10Offensive, aggressive: female10Aggressive },
  { idle: female11, hit: female11Hit, support: female11Support, defensive: female11Defensive, utility: female11Utility, offensive: female11Offensive, aggressive: female11Aggressive },
  { idle: female12, hit: female12Hit, support: female12Support, defensive: female12Defensive, utility: female12Utility, offensive: female12Offensive, aggressive: female12Aggressive },
  { idle: female13, hit: female13Hit, support: female13Support, defensive: female13Defensive, utility: female13Utility, offensive: female13Offensive, aggressive: female13Aggressive },
  { idle: female14, hit: female14Hit, support: female14Support, defensive: female14Defensive, utility: female14Utility, offensive: female14Offensive, aggressive: female14Aggressive },
  { idle: female15, hit: female15Hit, support: female15Support, defensive: female15Defensive, utility: female15Utility, offensive: female15Offensive, aggressive: female15Aggressive },
  { idle: female16, hit: female16Hit, support: female16Support, defensive: female16Defensive, utility: female16Utility, offensive: female16Offensive, aggressive: female16Aggressive },
];

export const MALE_BUILT_IN_COUNT = maleEntityImages.length;
export const FEMALE_BUILT_IN_COUNT = femaleEntityImages.length;

interface PlayerAppearanceGroup {
  id: string;
  appearances: readonly PlayerAppearanceDefinition[];
}

/** Pairing is explicit here; array order affects presentation only. Saves resolve by appearance ID. */
const playerAppearanceGroups: readonly PlayerAppearanceGroup[] = [
  { id: 'refined-aspirant', appearances: [jadeAspirant, vermilionAspirant] },
  { id: 'omen-touched', appearances: [spiritMedium, omenSeer] },
  { id: 'road-wanderer', appearances: [wastesRunner, coastRunner] },
  { id: 'martial-powerhouse', appearances: [ironOx, stoneCrane] },
  { id: 'sect-artisan', appearances: [inkStudent, furnaceApprentice] },
  { id: 'painted-pavilion', appearances: [paintedGallant, silkCourtesan] },
  { id: 'sword-bound', appearances: [swordHeir, coldSwordVotary] },
  { id: 'poison-path', appearances: [poisonPhysician, venomMaiden] },
  { id: 'crimson-heirs', appearances: [crimsonHeir, crimsonHeiress] },
  { id: 'quiet-stranger', appearances: [quietStranger] },
  { id: 'lightning-marked', appearances: [lightningMarked] },
];

const selectablePlayerAppearances: readonly PlayerAppearanceDefinition[] =
  playerAppearanceGroups.flatMap((group) => group.appearances);

// Removed appearances remain resolvable by stable ID for existing characters,
// but are not offered when creating a new character.
const playerAppearances: readonly PlayerAppearanceDefinition[] = [
  ...selectablePlayerAppearances,
  clayDisciple,
  reedDisciple,
];

export interface PlayerImageOption {
  id: string;
  name: string;
  image: EntityImage;
}

export const getLegacyPlayerImageId = (sex: Sex, legacyIndex: number): string =>
  `legacy:${sex}:${legacyIndex}`;

const modImageId = (spriteId: string): string => `mod:${spriteId}`;

/** Convert a mod-registry sprite pack (`base`-keyed) into an `ImagePack`
 * (`idle`-keyed). URLs are already final, so no conversion is applied. */
const playerSpriteToImagePack = (sprites: PlayerSpriteImages): ImagePack => ({
  idle: sprites.base,
  hit: sprites.hit,
  support: sprites.support,
  defensive: sprites.defensive,
  utility: sprites.utility,
  offensive: sprites.offensive,
  aggressive: sprites.aggressive,
  craftingSupport: sprites.craftingSupport,
  craftingStabilize: sprites.craftingStabilize,
  craftingRefine: sprites.craftingRefine,
  craftingFusion: sprites.craftingFusion,
});

const playerSpriteToEntityImage = (
  sprite: ReturnType<typeof playerSpriteRegistry.getSpritesForGender>[number],
): EntityImage | undefined => {
  if (sprite.image) return sprite.image;
  if (!sprite.sprites) return undefined;
  return {
    ...playerSpriteToImagePack(sprite.sprites),
    variants: sprite.variants?.map((variant) => ({
      condition: variant.condition,
      ...playerSpriteToImagePack(variant.sprites),
    })),
  };
};

/**
 * Build the ordered list displayed by an appearance wheel. The array position
 * is deliberately transient UI state; persisted characters retain only `id`.
 */
export const getPlayerImageOptions = (
  sex: Sex,
  appendLegacyImages = false,
): PlayerImageOption[] => {
  const options: PlayerImageOption[] = selectablePlayerAppearances
    .filter((appearance) => appearance.gender === sex || appearance.gender === 'both')
    .map((appearance) => ({
      id: appearance.id,
      name: appearance.name,
      image: appearance.images,
    }));

  if (appendLegacyImages) {
    const legacyImages = sex === 'male' ? maleEntityImages : femaleEntityImages;
    options.push(
      ...legacyImages.map((image, index) => ({
        id: getLegacyPlayerImageId(sex, index),
        name: `Legacy ${index + 1}`,
        image,
      })),
    );
  }

  for (const sprite of playerSpriteRegistry.getSpritesForGender(sex)) {
    const image = playerSpriteToEntityImage(sprite);
    if (image) options.push({ id: modImageId(sprite.id), name: sprite.name, image });
  }

  return options;
};

/**
 * Build the player's `EntityImage` (base pack plus conditional variants) from
 * whichever image source applies, in priority order:
 *   1. Uploaded custom images (`customImages`), including their variants.
 *   2. Legacy single custom image path (`customImagePath`): idle only.
 *   3. Stable `imageId` from the current, legacy, or mod roster.
 *   4. Legacy `imageIndex`, only when loading a save that has no `imageId`.
 *
 * A missing stable ID falls back to the first current appearance for the
 * selected sex. An invalid legacy index retains the historical fallback to the
 * first legacy portrait.
 */
export const getPlayerEntityImage = (
  sex: Sex,
  imageIndex: number | undefined,
  customImagePath: string | undefined,
  customImages: EntityImage | undefined,
  imageId?: string,
): EntityImage => {
  // 1. Uploaded custom images, including conditional variants.
  if (customImages) {
    return convertUploadedEntityImage(customImages);
  }

  // 2. Legacy single custom image path: idle only (every pose derives from it).
  if (customImagePath) {
    return { idle: convertToObjectURL(customImagePath) };
  }

  const builtIns = sex === 'male' ? maleEntityImages : femaleEntityImages;

  // 3. Stable ID used by every newly-created character.
  if (imageId) {
    const appearance = playerAppearances.find(
      (candidate) =>
        candidate.id === imageId &&
        (candidate.gender === sex || candidate.gender === 'both'),
    );
    if (appearance) return appearance.images;

    const legacyMatch = /^legacy:(male|female):(\d+)$/.exec(imageId);
    if (legacyMatch?.[1] === sex) {
      const legacy = builtIns[Number(legacyMatch[2])];
      if (legacy) return legacy;
    }

    if (imageId.startsWith('mod:')) {
      const sprite = playerSpriteRegistry.getSprite(imageId.slice('mod:'.length));
      if (sprite && (sprite.gender === sex || sprite.gender === 'both')) {
        const image = playerSpriteToEntityImage(sprite);
        if (image) return image;
      }
    }

    return getPlayerImageOptions(sex)[0]?.image ?? builtIns[0];
  }

  // 4. Legacy index path. Never use this for a newly-created character.
  const legacyIndex = imageIndex ?? 0;
  if (legacyIndex < builtIns.length) {
    return builtIns[legacyIndex];
  }

  // Historical mod sprites were addressed after the built-in index range.
  const customSprites = playerSpriteRegistry.getSpritesForGender(sex);
  const customSprite = customSprites[legacyIndex - builtIns.length];
  if (!customSprite) {
    // Out of range (e.g. a mod sprite that is no longer installed).
    return builtIns[0];
  }

  // Prefer the new EntityImage format; fall back to the deprecated base-keyed
  // `sprites` + `variants` pose-pack format.
  return playerSpriteToEntityImage(customSprite) ?? builtIns[0];
};

/**
 * Resolve the fully-expanded pose pack for a player: the single source of truth
 * for every player image, anywhere it is shown (idle portrait, per-stance combat
 * poses, and crafting poses). Builds the player's `EntityImage` and resolves it
 * against the merged flag + local-variable context.
 *
 * `localVariables` carries context specific to where the sprite is rendered:
 * live combat stats (hp, maxhp, barrier, etc.) from `getVariablesFromEntity`,
 * live crafting stats (pool, control, intensity, etc.) from
 * `getVariablesFromCraftingEntity`, or any other ad-hoc numeric state a variant
 * condition should read. Locals override flags on collision so a flag named
 * `hp` cannot mask the combat-entity `hp`. To keep poses live, recompute the
 * pack as the relevant state changes (combat and crafting both re-resolve on
 * every state change). Always returns a fully-filled pack.
 */
export const getActivePlayerPosePack = (
  sex: Sex,
  imageIndex: number | undefined,
  customImagePath: string | undefined,
  customImages: EntityImage | undefined,
  gameFlags: Record<string, number> = {},
  localVariables?: Record<string, number> | (() => Record<string, number>),
  imageId?: string,
): ResolvedImagePack => {
  const image = getPlayerEntityImage(sex, imageIndex, customImagePath, customImages, imageId);
  // Most appearances have no conditional variants. Copying the entire save's
  // flag record on every combat update cannot affect those poses.
  if (!image.variants?.length) return resolveImagePack(image);
  const locals = typeof localVariables === 'function' ? localVariables() : localVariables;
  const context = locals ? { ...gameFlags, ...locals } : gameFlags;
  return resolveImagePack(image, context);
};

/**
 * Legacy positional roster size. Retained for compatibility checks and older
 * callers only; current selectors use `getPlayerImageOptions` and persist IDs.
 */
export const getPlayerImageCount = (
  sex: Sex,
  customImagePath?: string,
  customImages?: { idle?: string },
): number => {
  if (customImagePath || customImages?.idle) {
    return 1;
  }
  const builtInCount = sex === 'male' ? MALE_BUILT_IN_COUNT : FEMALE_BUILT_IN_COUNT;
  return builtInCount + playerSpriteRegistry.getSpritesForGender(sex).length;
};
