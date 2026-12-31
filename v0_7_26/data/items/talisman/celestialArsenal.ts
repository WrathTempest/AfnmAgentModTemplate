import { TalismanItem } from '../../../types/item';
import { Buff } from '../../../types/buff';
import { celestialRotation } from '../../techniques/celestial/celestial';
import { dancingWeaponFlag, metalFragment } from '../../techniques/weapon/weapon';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/talisman/CelestialArsenal.png';

const makePerfectedBuff = (
  name: string,
  fragmentsPerRotation: number,
  boostPerWeapon: number,
): Buff => ({
  name,
  icon,
  canStack: false,
  stats: {
    celestialBoost: {
      stat: undefined,
      value: boostPerWeapon,
      scaling: dancingWeaponFlag,
      upgradeKey: 'celestialBoost',
    },
  },
  tooltip: `Each time you convert between <name>Sunlight</name> and <name>Moonlight</name>, gain {triggered.buffSelf.amount} of <name>Metal Fragment</name>.`,
  triggeredBuffEffects: [
    {
      trigger: celestialRotation,
      effects: [
        {
          kind: 'buffSelf',
          buff: metalFragment,
          amount: {
            value: fragmentsPerRotation,
            stat: undefined,
            upgradeKey: 'fragments',
          },
        },
      ],
    },
  ],
  stacks: 1,
});

const perfectedDescription =
  'The heavens shifting unleashes powerful bursts of energy that seemingly are pulled from the firmament itself. Most of this power is lost back to the winds, and as such it has long been a goal of celestial artificers to find a way to harness it. This is the fruit of one such effort, a talisman that directly manifests the power into physical form.';

export const celestialArsenal: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makePerfectedBuff('Celestial Arsenal', 1, 3),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Celestial Arsenal',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const celestialArsenalPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makePerfectedBuff('Celestial Arsenal+', 2, 4),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Celestial Arsenal+',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const celestialArsenalS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makePerfectedBuff('Celestial Arsenal S', 3, 5),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Celestial Arsenal S',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    enhancingEcho: harmonyStatUpgrade('celestialBoost', 'Celestial Boost', {
        tooltip:
          'Increase <name>Celestial Boost</name> per <name>Dancing Weapon</name> by <num>{change}%</num>',
      }),
    resonance: harmonyStatStep('fragments', 'Metal Fragment', 6, {
        step: 1,
        tooltip:
          'Increase <name>Metal Fragment</name> gained on each conversion by <num>{change}</num>',
      }),
  },
};
