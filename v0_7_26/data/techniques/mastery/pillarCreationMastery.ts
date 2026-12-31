import {
  TechniqueMastery,
  TechniqueMasteryKindMap,
  TechniqueMasteryRarityMap,
} from '../../../types/technique';

import empoweredIcon from '../../../assets/techniques/mastery/empowered.png';
import cuttingIcon from '../../../assets/techniques/mastery/cutting.png';
import armouredIcon from '../../../assets/techniques/mastery/armoured.png';
import weakenedIcon from '../../../assets/techniques/mastery/weakened.png';
import vulnerableIcon from '../../../assets/techniques/mastery/vulnerable.png';
import shieldedIcon from '../../../assets/techniques/mastery/shielded.png';
import critDamIcon from '../../../assets/techniques/mastery/critDam.png';
import barrierIcon from '../../../assets/techniques/mastery/barrier.png';
import healthIcon from '../../../assets/techniques/mastery/health.png';
import { rarities, Rarity } from '../../../types/rarity';
import { createFullKindMap } from './createFullKindMap';

const power: TechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, TechniqueMastery] => [
      e,
      {
        kind: 'effect',
        effects: [
          {
            kind: 'buffSelf',
            buff: {
              name: `Surge: Power`,
              icon: empoweredIcon,
              canStack: false,
              deweight: true,
              stats: {
                power: {
                  value: (i + 1) * 0.02,
                  stat: 'power',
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
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, TechniqueMastery>),
};

const crit: TechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, TechniqueMastery] => [
      e,
      {
        kind: 'effect',
        effects: [
          {
            kind: 'buffSelf',
            buff: {
              name: `Surge: Crit Chance`,
              icon: cuttingIcon,
              canStack: false,
              deweight: true,
              stats: {
                critchance: {
                  value: i + 1,
                  stat: undefined,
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
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, TechniqueMastery>),
};

const critDam: TechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, TechniqueMastery] => [
      e,
      {
        kind: 'effect',
        effects: [
          {
            kind: 'buffSelf',
            buff: {
              name: `Surge: Crit Damage`,
              icon: critDamIcon,
              canStack: false,
              deweight: true,
              stats: {
                critmultiplier: {
                  value: (i + 1) * 4,
                  stat: undefined,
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
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, TechniqueMastery>),
};

const defense: TechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, TechniqueMastery] => [
      e,
      {
        kind: 'effect',
        effects: [
          {
            kind: 'buffSelf',
            buff: {
              name: `Surge: Protection`,
              icon: armouredIcon,
              canStack: false,
              deweight: true,
              stats: {
                protection: {
                  value: (i + 1) * 10,
                  stat: undefined,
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
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, TechniqueMastery>),
};

const barrierMit: TechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, TechniqueMastery] => [
      e,
      {
        kind: 'effect',
        effects: [
          {
            kind: 'buffSelf',
            buff: {
              name: `Surge: Barrier Effectiveness`,
              icon: shieldedIcon,
              canStack: false,
              deweight: true,
              stats: {
                barrierMitigation: {
                  value: i + 1,
                  stat: undefined,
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
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, TechniqueMastery>),
};

const barrier: TechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, TechniqueMastery] => [
      e,
      {
        kind: 'effect',
        effects: [
          {
            kind: 'buffSelf',
            buff: {
              name: `Kindle: Barrier`,
              icon: barrierIcon,
              canStack: false,
              deweight: true,
              stats: {},
              beforeTechniqueEffects: [
                {
                  kind: 'barrier',
                  amount: {
                    value: 0.01 * (i + 1),
                    stat: 'power',
                  },
                },
              ],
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
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, TechniqueMastery>),
};

const health: TechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, TechniqueMastery] => [
      e,
      {
        kind: 'effect',
        effects: [
          {
            kind: 'buffSelf',
            buff: {
              name: `Kindle: Health`,
              icon: healthIcon,
              canStack: false,
              deweight: true,
              stats: {},
              afterTechniqueEffects: [
                {
                  kind: 'heal',
                  amount: {
                    value: 0.005 * (i + 1),
                    stat: 'power',
                  },
                },
              ],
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
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, TechniqueMastery>),
};

const temporaryHealth: TechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, TechniqueMastery] => [
      e,
      {
        kind: 'effect',
        effects: [
          {
            kind: 'buffSelf',
            buff: {
              name: `Kindle: Temporary Health`,
              icon: healthIcon,
              canStack: false,
              deweight: true,
              stats: {},
              beforeTechniqueEffects: [
                {
                  kind: 'temporaryHealth',
                  amount: {
                    value: 0.005 * (i + 1),
                    stat: 'power',
                  },
                },
              ],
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
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, TechniqueMastery>),
};

const weakened: TechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, TechniqueMastery] => [
      e,
      {
        kind: 'effect',
        effects: [
          {
            kind: 'buffTarget',
            buff: {
              name: `Blight: Weakness`,
              icon: weakenedIcon,
              canStack: false,
              deweight: true,
              stats: {
                weakness: {
                  value: 2 * (i + 1),
                  stat: undefined,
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
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, TechniqueMastery>),
};

const vulnerable: TechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, TechniqueMastery] => [
      e,
      {
        kind: 'effect',
        effects: [
          {
            kind: 'buffTarget',
            buff: {
              name: `Blight: Vulnerability`,
              icon: vulnerableIcon,
              canStack: false,
              deweight: true,
              stats: {
                vulnerability: {
                  value: 2 * (i + 1),
                  stat: undefined,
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
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, TechniqueMastery>),
};

const masteryMap: Record<string, TechniqueMasteryRarityMap> = {
  power,
  crit,
  critDam,
  defense,
  weakened,
  vulnerable,
  barrierMit,
  barrier,
  health,
  temporaryHealth,
};

export const pillarCreationMasteryPool: TechniqueMasteryKindMap = createFullKindMap(masteryMap);
