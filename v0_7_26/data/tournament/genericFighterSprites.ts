import { pick } from 'lodash';
import { Character } from '../../types/character';
import { genericMan } from '../characters/generic/genericMan';
import { genericMan2 } from '../characters/generic/genericMan2';
import { genericMan3 } from '../characters/generic/genericMan3';
import { genericMan4 } from '../characters/generic/genericMan4';
import { genericMan5 } from '../characters/generic/genericMan5';
import { genericMan6 } from '../characters/generic/genericMan6';
import { genericMan7 } from '../characters/generic/genericMan7';
import { genericMan8 } from '../characters/generic/genericMan8';
import { genericWoman } from '../characters/generic/genericWoman';
import { genericWoman2 } from '../characters/generic/genericWoman2';
import { genericWoman3 } from '../characters/generic/genericWoman3';
import { genericWoman4 } from '../characters/generic/genericWoman4';
import { genericWoman5 } from '../characters/generic/genericWoman5';
import { genericWoman6 } from '../characters/generic/genericWoman6';
import { genericWoman7 } from '../characters/generic/genericWoman7';
import { genericWoman8 } from '../characters/generic/genericWoman8';
import Prando from 'prando';

/** The shared character image fields used by tournament fighters. */
export type FighterSpritePack = Pick<
  Character,
  | 'image'
  | 'hitImage'
  | 'offensiveImage'
  | 'defensiveImage'
  | 'supportImage'
  | 'utilityImage'
  | 'aggressiveImage'
>;

export const fighterSpriteKeys: (keyof FighterSpritePack)[] = [
  'image',
  'hitImage',
  'offensiveImage',
  'defensiveImage',
  'supportImage',
  'utilityImage',
  'aggressiveImage',
];

export const maleFighterSprites: FighterSpritePack[] = [
  genericMan,
  genericMan2,
  genericMan3,
  genericMan4,
  genericMan5,
  genericMan6,
  genericMan7,
  genericMan8,
];

export const femaleFighterSprites: FighterSpritePack[] = [
  genericWoman,
  genericWoman2,
  genericWoman3,
  genericWoman4,
  genericWoman5,
  genericWoman6,
  genericWoman7,
  genericWoman8,
];

/** Picks the shared character's imagery without its NPC identity or definitions. */
export function pickFighterSprite(sex: 'male' | 'female', rng: Prando): FighterSpritePack {
  const pool = sex === 'female' ? femaleFighterSprites : maleFighterSprites;
  return pick(pool[rng.nextInt(0, pool.length - 1)], fighterSpriteKeys);
}
