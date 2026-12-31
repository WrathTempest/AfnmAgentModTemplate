import { TalismanItem } from '../../../types';
import { flag } from '../../../util/flag';
import { lunarAttunement, solarAttunement } from '../../techniques/celestial/celestial';
import { dancingWeaponFlag } from '../../techniques/weapon/weapon';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/talisman/steelthreadTelescopeCharm.png';

export const steelthreadTelescopeCharm: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Steelthread Telescope Charm',
        icon,
        canStack: false,
        statsTooltip: `
        Celestial Boost: {celestialBoost} per <name>Dancing Weapon</name>.
        <br/>
        Weapon Boost: {weaponBoost} per <name>Lunar Attunement</name> and <name>Solar Attunement</name>.
        `,
        stats: {
          celestialBoost: {
            value: 7,
            stat: undefined,
            eqn: `${flag(dancingWeaponFlag)}`,
          },
          weaponBoost: {
            value: 4,
            stat: undefined,
            eqn: `${flag(lunarAttunement.name)} + ${flag(solarAttunement.name)}`,
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Steelthread Telescope Charm',
  description:
    'Many crafters and cultivators subscribe to the belief that limiting yourself to a single school of thought is a mistake. It is only through the combinations, the cycle between the schools, that one can truly achieve power. This talisman is a testament to that belief, each element feeding into the other and bringing the whole to unprecedented heights.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const steelthreadTelescopeCharmPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Steelthread Telescope Charm+',
        icon,
        canStack: false,
        statsTooltip: `
        Celestial Boost: {celestialBoost} per <name>Dancing Weapon</name>.
        <br/>
        Weapon Boost: {weaponBoost} per <name>Lunar Attunement</name> and <name>Solar Attunement</name>.
        `,
        stats: {
          celestialBoost: {
            value: 10,
            stat: undefined,
            eqn: `${flag(dancingWeaponFlag)}`,
          },
          weaponBoost: {
            value: 5,
            stat: undefined,
            eqn: `${flag(lunarAttunement.name)} + ${flag(solarAttunement.name)}`,
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Steelthread Telescope Charm+',
  description:
    'Many crafters and cultivators subscribe to the belief that limiting yourself to a single school of thought is a mistake. It is only through the combinations, the cycle between the schools, that one can truly achieve power. This talisman is a testament to that belief, each element feeding into the other and bringing the whole to unprecedented heights.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const steelthreadTelescopeCharmS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Steelthread Telescope Charm S',
        icon,
        canStack: false,
        statsTooltip: `
        Celestial Boost: {celestialBoost} per <name>Dancing Weapon</name>.
        <br/>
        Weapon Boost: {weaponBoost} per <name>Lunar Attunement</name> and <name>Solar Attunement</name>.
        `,
        stats: {
          celestialBoost: {
            value: 13,
            stat: undefined,
            eqn: `${flag(dancingWeaponFlag)}`,
            upgradeKey: 'celestialBoost',
          },
          weaponBoost: {
            value: 6,
            stat: undefined,
            eqn: `${flag(lunarAttunement.name)} + ${flag(solarAttunement.name)}`,
            upgradeKey: 'weaponBoost',
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Steelthread Telescope Charm S',
  description:
    'Many crafters and cultivators subscribe to the belief that limiting yourself to a single school of thought is a mistake. It is only through the combinations, the cycle between the schools, that one can truly achieve power. This talisman is a testament to that belief, each element feeding into the other and bringing the whole to unprecedented heights.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('celestialBoost', 'Celestial Boost', {
        tooltip:
          'Increase <name>Celestial Boost</name> per <name>Dancing Weapon</name> by <num>{change}%</num>',
      }),
    alchemical: harmonyStatUpgrade('weaponBoost', 'Weapon Boost', {
        tooltip:
          'Increase <name>Weapon Boost</name> per <name>Lunar Attunement</name> and <name>Solar Attunement</name> by <num>{change}%</num>',
      }),
  },
};

export const steelthreadTelescopeCharmUVI: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Steelthread Telescope Charm U (VI)',
        icon,
        canStack: false,
        statsTooltip: `
        Celestial Boost: {celestialBoost} per <name>Dancing Weapon</name>.
        <br/>
        Weapon Boost: {weaponBoost} per <name>Lunar Attunement</name> and <name>Solar Attunement</name>.
        `,
        stats: {
          celestialBoost: {
            value: 17,
            stat: undefined,
            eqn: `${flag(dancingWeaponFlag)}`,
            upgradeKey: 'celestialBoost',
          },
          weaponBoost: {
            value: 8,
            stat: undefined,
            eqn: `${flag(lunarAttunement.name)} + ${flag(solarAttunement.name)}`,
            upgradeKey: 'weaponBoost',
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Steelthread Telescope Charm U (VI)',
  description:
    'Many crafters and cultivators subscribe to the belief that limiting yourself to a single school of thought is a mistake. It is only through the combinations, the cycle between the schools, that one can truly achieve power. This talisman is a testament to that belief, each element feeding into the other and bringing the whole to unprecedented heights.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: steelthreadTelescopeCharmS,
  upgradeHarmonies: steelthreadTelescopeCharmS.upgradeHarmonies,
};

export const steelthreadTelescopeCharms = [
  steelthreadTelescopeCharm,
  steelthreadTelescopeCharmPlus,
  steelthreadTelescopeCharmS,
  steelthreadTelescopeCharmUVI,
];
