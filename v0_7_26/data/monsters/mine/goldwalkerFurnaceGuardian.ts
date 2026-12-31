import type { Buff, EnemyEntity, Technique } from '../../../types';
import { meridianGoldshard } from '../../items/material/meridianGoldshard';
import image from '../../../assets/monster/goldwalkerFurnaceGuardian.png';
import heatIcon from '../../../assets/monster/techniques/buffBig.png';
import strikeIcon from '../../../assets/monster/techniques/attack4.png';
import barrageIcon from '../../../assets/monster/techniques/attackBig3.png';
import goldwalkerFurnaceGuardianOffensiveImageAsset from '../../../assets/monster/goldwalkerFurnaceGuardian-offensive.png';
import goldwalkerFurnaceGuardianHitImageAsset from '../../../assets/monster/goldwalkerFurnaceGuardian-hit.png';

const furnaceHeat: Buff = {
  name: 'Furnace Heat',
  icon: heatIcon,
  canStack: true,
  stacks: 1,
  stats: { power: { value: 0.15, stat: 'power', scaling: 'stacks' } },
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.0025, stat: 'maxhp', scaling: 'stacks' },
      damageType: 'true',
    },
  ],
};
const stoke: Technique = {
  name: 'Stoke the Furnace',
  icon: heatIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: furnaceHeat, amount: { value: 1, stat: undefined } }],
};
const strike: Technique = {
  name: 'Searing Fist',
  icon: strikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
};
const moltenStrike: Technique = {
  name: 'Molten Gold Barrage',
  icon: barrageIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.9, stat: 'power' },
      hits: { value: 1, stat: undefined, scaling: furnaceHeat.name },
    },
    {
      kind: 'consumeSelf',
      buff: furnaceHeat,
      amount: { value: 1, stat: undefined, scaling: furnaceHeat.name },
    },
  ],
};

// Build and consume: two heating rounds feed a barrage at the end of the third round.
// Heat rises 1 -> 3 -> 5 for the first barrage, then 0 -> 2 -> 4 on later cycles.
// Defend against the discharge, then attack while its power drops and it rebuilds heat.
// Visuals: Goldwalker Furnace Guardian, barrel-chested gold humanoid, open amber furnace ribs, chimney shoulders, furnace golem, molten guardian, goldwalker
export const goldwalkerFurnaceGuardian: EnemyEntity = {
  name: 'Goldwalker Furnace Guardian',
  image,
  hitImage: { image: goldwalkerFurnaceGuardianHitImageAsset, imageOffset: { x: 0, y: 11 } },
  offensiveImage: { image: goldwalkerFurnaceGuardianOffensiveImageAsset },
  imageScale: 1.8,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong++',
  statMultipliers: { hp: 3, power: 0.75 },
  spawnRoar: 'GrowlMinotaur',
  spawnCondition: { hpMult: 1, buffs: [furnaceHeat] },
  stances: [
    { name: 'Heat Furnace', techniques: [stoke, strike, stoke, strike] },
    { name: 'Roaring Furnace', techniques: [strike, strike, strike, moltenStrike] },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Heat Furnace' },
    { kind: 'single', stance: 'Heat Furnace' },
    { kind: 'single', stance: 'Roaring Furnace' },
  ],
  rotationOverrides: [],
  drops: [{ item: meridianGoldshard, chance: 1, amount: 1 }],
};
