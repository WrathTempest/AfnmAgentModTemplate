import { Buff, MountItem } from '../../../types';
import { getMountSpeed } from '../../../util/getMountSpeed';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { bloomCorruption } from '../../mine/yuMai/bloomCorruption';

// TODO: replace placeholder asset with bespoke jadeshell tortoise art
import icon from '../../../assets/item/mount/JadeshellTortoise.png';

const description =
  'An ancient mining formation fashioned into the likeness of a tortoise. Once, it was used to haul ore carts through the deepest chasms of the Yu Mai depths. Even then, such depths were dangerous and so its inscriptions hold both protective and utilitarian function, allowing it to shield its rider from harm as they make their escape.';

const makeAegis = (
  name: string,
  interceptPercent: number,
  hpFraction: number,
  realm: 'pillarCreation' | 'lifeFlourishing',
): Buff => ({
  name,
  icon,
  canStack: false,
  stats: undefined,
  tooltip: 'When destroyed, lose <num>20%</num> of max health as <name>True Damage</name>',
  guardianIntercept: {
    percent: { value: interceptPercent, stat: undefined, upgradeKey: 'guardIntercept' },
    maxHp: {
      value: getFlatHealth(realm, 'Late', hpFraction),
      stat: undefined,
      upgradeKey: 'guardMaxHp',
    },
  },
  triggeredBuffEffects: [
    {
      trigger: `guardianBroken.${name}`,
      effects: [
        {
          kind: 'damageSelf',
          amount: { value: 0.2, stat: 'maxhp' },
        },
      ],
    },
  ],
  stacks: 1,
  combatImage: {
    position: 'guardian',
    image: icon,
  },
});

const transform = 'translate3d(0px, 75px, 0) scale(1.1)';

// One harmony per upgradeable field. Enhancing Echo and Eccentric Decree are
// undeclared so they resolve to their own signature mount stat instead of
// repeating the guardian intercept and charisma already claimed above.
const jadeshellTortoiseHarmonies: MountItem['upgradeHarmonies'] = {
  forge: harmonyStatUpgrade('guardIntercept', 'Guardian Intercept'),
  alchemical: harmonyStatUpgrade('guardMaxHp', 'Guardian Health'),
  inscription: harmonyStatUpgrade('stats_speed', 'Speed'),
  resonance: harmonyStatUpgrade('stats_charisma', 'Charisma'),
};

export const jadeshellTortoiseV: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('pillarCreation', 'Middle', 0.7),
  charisma: getClothingCharisma('pillarCreation', 0.4),
  buffs: [
    {
      buff: makeAegis('Jade Aegis', 30, 1, 'pillarCreation'),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Jadeshell Tortoise (V)',
  description,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  corruption: bloomCorruption,
  customTransform: transform,
  hiddenPotential: 10,
  upgradeHarmonies: jadeshellTortoiseHarmonies,
};

export const jadeshellTortoiseVI: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('lifeFlourishing', 'Middle', 0.75),
  charisma: getClothingCharisma('lifeFlourishing', 0.4),
  buffs: [
    {
      buff: makeAegis('Jade Aegis (VI)', 35, 1, 'lifeFlourishing'),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Jadeshell Tortoise (VI)',
  description,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  corruption: bloomCorruption,
  customTransform: transform,
  hiddenPotential: 12,
  upgradeHarmonies: jadeshellTortoiseHarmonies,
};

export const jadeshellTortoises = [jadeshellTortoiseV, jadeshellTortoiseVI];
