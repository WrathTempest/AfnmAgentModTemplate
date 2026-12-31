import { mendingFungus } from './summons/mendingFungus';
import type { BattleCreation } from '../../types/battle';
import { greatSword } from './summons/greatSword';
import { flyingSword } from './summons/flyingSword';
import { boundPuppet } from './summons/boundPuppet';
import { deathbloomFungus } from './summons/deathbloomFungus';
import { blightFungus } from './summons/blightFungus';
import { attackingReflection } from './summons/attackingReflection';
import { guardianReflection } from './summons/guardianReflection';

export const battleCreations: BattleCreation[] = [
  mendingFungus,
  greatSword,
  flyingSword,
  boundPuppet,
  deathbloomFungus,
  blightFungus,
  attackingReflection,
  guardianReflection,
];
