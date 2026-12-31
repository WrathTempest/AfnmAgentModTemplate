import { TalismanItem, expectedPowerPerMuscle } from '../../../types';
import { getScaledStat } from '../../../util/entityUtils';
import { shadowSickness } from '../../mine/shadowSickness';

import icon from '../../../assets/item/talisman/darkRageTalisman.png';

export const darkRageTalismanR3: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Dark Rage (Tainted)',
        icon: icon,
        canStack: false,
        stats: {
          power: {
            value: Math.floor(getScaledStat('coreFormation', 'Late', expectedPowerPerMuscle) * 0.2),
            stat: undefined,
          },
          critchance: {
            value: 0.75,
            stat: undefined,
            scaling: shadowSickness.name,
            max: {
              value: 30,
              stat: undefined,
            },
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
    {
      buff: shadowSickness,
      buffStacks: {
        value: 6,
        stat: undefined,
      },
    },
  ],
  name: 'Dark Rage Talisman (Tainted)',
  description:
    'A talisman twisted by the powers of shadows that infest the Yinying mine. An almost unstoppable rage surges through any who wear this talisman, pushing them to the brink of madness.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const darkRageTalismanR4: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Dark Rage (Ominous)',
        icon: icon,
        canStack: false,
        stats: {
          power: {
            value: Math.floor(
              getScaledStat('coreFormation', 'Late', expectedPowerPerMuscle) * 0.35,
            ),
            stat: undefined,
          },
          critchance: {
            value: 0.75,
            stat: undefined,
            scaling: shadowSickness.name,
            max: {
              value: 35,
              stat: undefined,
            },
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
    {
      buff: shadowSickness,
      buffStacks: {
        value: 6,
        stat: undefined,
      },
    },
  ],
  name: 'Dark Rage Talisman (Ominous)',
  description:
    'A talisman twisted by the powers of shadows that infest the Yinying mine. An almost unstoppable rage surges through any who wear this talisman, pushing them to the brink of madness.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const darkRageTalismanR5: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Dark Rage (Seething)',
        icon: icon,
        canStack: false,
        stats: {
          power: {
            value: Math.floor(getScaledStat('coreFormation', 'Late', expectedPowerPerMuscle) * 0.5),
            stat: undefined,
          },
          critchance: {
            value: 0.75,
            stat: undefined,
            scaling: shadowSickness.name,
            max: {
              value: 40,
              stat: undefined,
            },
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
    {
      buff: shadowSickness,
      buffStacks: {
        value: 6,
        stat: undefined,
      },
    },
  ],
  name: 'Dark Rage Talisman (Seething)',
  description:
    'A talisman twisted by the powers of shadows that infest the Yinying mine. An almost unstoppable rage surges through any who wear this talisman, pushing them to the brink of madness.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};

export const darkRageTalismans = [darkRageTalismanR3, darkRageTalismanR4, darkRageTalismanR5];
