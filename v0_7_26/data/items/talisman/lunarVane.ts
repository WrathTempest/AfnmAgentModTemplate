import { Buff, TalismanItem } from '../../../types';
import { flag } from '../../../util/flag';
import { moonlight, sunlight } from '../../techniques/celestial/celestial';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import iconAsset from '../../../assets/item/talisman/LunarVane.png';

const talismanBuff: Buff = {
  name: 'Call of the Night',
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  tooltip:
    'At the end of each round, if your <name>Moonlight</name> is higher than your <name>Sunlight</name>, gain {[0].amount} of {[0].buff}.<br>If your <name>Sunlight</name> is higher than your <name>Moonlight</name> gain {[1].amount} of {[1].buff}.',
  onRoundEffects: [
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `${flag(moonlight.name)} > ${flag(sunlight.name)}`,
      },
      buff: sunlight,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'lightGain',
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `${flag(sunlight.name)} > ${flag(moonlight.name)}`,
      },
      buff: moonlight,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'lightGain',
      },
    },
  ],
  stacks: 1,
};

export const lunarVane: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: talismanBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  combatStats: {
    celestialBoost: 5,
  },
  name: 'Lunar Vane',
  description:
    "A lunar feather excels in absorbing moonlight, but struggles to do the same to it's contrary celestial energy. When the Huiren were a more common creature, it's feathers were often harvested to create talismen to staunch up a celestial cultivator's lacking ability to harmonize with lunar energy. An ironic fate, such that the Huiren was forever trying to break free from the moon's shackles and embrace the sun, only to be used even after death for it's lunar affinity.",
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const lunarVanePlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: talismanBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  combatStats: {
    celestialBoost: 10,
  },
  name: 'Lunar Vane+',
  description:
    "A lunar feather excels in absorbing moonlight, but struggles to do the same to it's contrary celestial energy. When the Huiren were a more common creature, it's feathers were often harvested to create talismen to staunch up a celestial cultivator's lacking ability to harmonize with lunar energy. An ironic fate, such that the Huiren was forever trying to break free from the moon's shackles and embrace the sun, only to be used even after death for it's lunar affinity.",
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const lunarVaneS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: talismanBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  combatStats: {
    celestialBoost: 15,
  },
  name: 'Lunar Vane S',
  description:
    "A lunar feather excels in absorbing moonlight, but struggles to do the same to it's contrary celestial energy. When the Huiren were a more common creature, it's feathers were often harvested to create talismen to staunch up a celestial cultivator's lacking ability to harmonize with lunar energy. An ironic fate, such that the Huiren was forever trying to break free from the moon's shackles and embrace the sun, only to be used even after death for it's lunar affinity.",
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    alchemical: harmonyStatUpgrade('stats_celestialBoost', 'Celestial Boost'),
    resonance: harmonyStatStep('lightGain', 'Moonlight', 13, {
        step: 1,
        tooltip:
          'Increase <name>Moonlight</name> and <name>Sunlight</name> gained each round by <num>{change}</num>',
      }),
  },
};

export const lunarVanes = [lunarVane, lunarVanePlus, lunarVaneS];
