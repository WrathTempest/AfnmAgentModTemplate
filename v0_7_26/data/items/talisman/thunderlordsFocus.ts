import { TalismanItem } from '../../../types/item';
import { Buff } from '../../../types/buff';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/talisman/ThunderlordsFocus.png';
import { thunderAspect } from '../../techniques/cloud/cloud';

const makeStormheartBuff = (
  name: string,
  furyName: string,
  powerPerStack: number,
  mitPerStack: number,
): Buff => ({
  name,
  icon,
  canStack: false,
  stats: undefined,
  tooltip: `For each <name>Thunder</name> you gain, gain <num>1</num> <name>${furyName}</name>.`,
  interceptBuffEffects: [
    {
      buff: thunderAspect,
      effects: [
        {
          kind: 'buffSelf',
          buff: {
            name: furyName,
            icon,
            canStack: true,
            stats: {
              power: {
                value: powerPerStack,
                stat: 'power',
                scaling: 'stacks',
                upgradeKey: 'furyPower',
                max: {
                  value: powerPerStack * 15,
                  stat: 'power',
                  upgradeKey: 'furyPower',
                },
              },
              barrierMitigation: {
                value: mitPerStack,
                stat: undefined,
                scaling: 'stacks',
                upgradeKey: 'furyMit',
                max: {
                  value: mitPerStack * 15,
                  stat: undefined,
                  upgradeKey: 'furyMit',
                },
              },
            },
            onRoundEffects: [
              {
                kind: 'negate',
              },
            ],
            stacks: 1,
          },
          amount: {
            value: 1,
            stat: undefined,
            eqn: 'intercepted',
          },
        },
      ],
    },
  ],
  stacks: 1,
});

const stormheartDescription =
  'Discovery and invention of new recipes is a cornerstone of cultivation. However, rarely does it prove fruitful. As a result, many artificers have turned their attention to the elevation of lower recipes, iterating on what is known to work to eke out more power. The most prominent funder of such research is the Chenmai family, and they make vast sums off selling the results in their auctions.';

export const thunderlordsFocus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makeStormheartBuff("Thunderlord's Focus", "Thunderlord's Fury", 0.05, 0.5),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: "Thunderlord's Focus",
  description: stormheartDescription,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const thunderlordsFocusPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makeStormheartBuff("Thunderlord's Focus+", "Thunderlord's Fury+", 0.075, 0.75),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: "Thunderlord's Focus+",
  description: stormheartDescription,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const thunderlordsFocusS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makeStormheartBuff("Thunderlord's Focus S", "Thunderlord's Fury S", 0.1, 1),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: "Thunderlord's Focus S",
  description: stormheartDescription,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    resonance: harmonyStatUpgrade('furyPower', 'Power', {
        tooltip:
          "Increase <name>Power</name> per stack of <name>Thunderlord's Fury</name> by <num>{change}%</num>",
      }),
    forge: harmonyStatUpgrade('furyMit', 'Barrier Effectiveness', {
        tooltip:
          "Increase <name>Barrier Effectiveness</name> per stack of <name>Thunderlord's Fury</name> by <num>{change}%</num>",
      }),
  },
};
