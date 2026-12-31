import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { Buff } from '../../../types/buff';
import { ClothingItem } from '../../../types/item';

import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { bloomCorruption } from '../../mine/yuMai/bloomCorruption';

// TODO: replace placeholder asset with bespoke bloomvein carapace art
import iconAsset from '../../../assets/item/clothing/BloomveinCarapaceV.png';

const description =
  "Heavy armour made of curved jade panels veined with living bloom filaments. The bloom continues to exude the strange echo-life it harbours, and when struck the filaments swell and weep a pale resin that hardens into fresh shell across the impact site. Immensely protective, but such protection is just as likely to infect the wearer with the bloom's insidious taint as it is to save them from harm.";

const makeBuff = (name: string, regenPercent: number, weaknessPenalty: number): Buff => ({
  name,
  icon: iconAsset,
  canStack: false,
  stats: {
    weakness: { value: weaknessPenalty, stat: undefined },
  },
  // The regen is the field the forge harmony upgrades, so it renders from the
  // effect rather than the literal `regenPercent`: hardcoding it left the
  // harmony changing a number the tooltip never showed.
  tooltip: `Each time you take damage to your health, gain {barrier.amount} barrier, scaling with your <name>Max Barrier</name>.`,
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'barrier',
          amount: {
            value: regenPercent,
            stat: 'maxbarrier',
            eqn: '0.01',
            upgradeKey: 'regenPercent',
          },
        },
      ],
    },
  ],
  stacks: 1,
  cantUpgrade: true,
});

// One harmony per upgradeable field. Alchemical and Enhancing Echo are
// undeclared so they resolve to their own signature clothing stat instead of
// repeating the barrier gain and armour already claimed above.
const bloomveinCarapaceHarmonies: ClothingItem['upgradeHarmonies'] = {
  forge: harmonyStatUpgrade('regenPercent', 'Barrier'),
  inscription: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
  resonance: harmonyStatUpgrade('stats_defense', 'Armour'),
  eccentricDecree: harmonyStatUpgrade('stats_maxbarrier', 'Max Barrier'),
};

export const bloomveinCarapaceV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.8),
  stats: {
    defense: getClothingDefense('pillarCreation', 1.3),
    maxbarrier: Math.floor(getFlatHealth('pillarCreation', 'Late') * 0.15),
    barrierMitigation: 8,
  },
  buffs: [
    {
      buff: makeBuff('Bloomvein Carapace', 2, 10),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Bloomvein Carapace (V)',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  corruption: bloomCorruption,
  hiddenPotential: 10,
  upgradeHarmonies: bloomveinCarapaceHarmonies,
};

export const bloomveinCarapaceVI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.8),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 1.3),
    maxbarrier: Math.floor(getFlatHealth('lifeFlourishing', 'Late') * 0.25),
    barrierMitigation: 12,
  },
  buffs: [
    {
      buff: makeBuff('Bloomvein Carapace', 5, 10),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Bloomvein Carapace (VI)',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  corruption: bloomCorruption,
  hiddenPotential: 12,
  upgradeHarmonies: bloomveinCarapaceHarmonies,
};

export const bloomveinCarapaces = [bloomveinCarapaceV, bloomveinCarapaceVI];
