import { TalismanItem } from '../../../types';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/talisman/impenetrableSphereTalisman.png';

export const impenetrableSphereTalisman: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Impenetrable Sphere Talisman',
        icon,
        canStack: false,
        stats: {
          maxbarrier: {
            value: 0.2,
            stat: 'maxbarrier',
          },
          barrierMitigation: {
            value: 5,
            stat: undefined,
          },
        },
        onCombatStartEffects: [
          {
            kind: 'barrier',
            amount: {
              value: 1,
              stat: 'maxbarrier',
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Impenetrable Sphere Talisman',
  description:
    'Packed with compressed energy from the powerful materials used in its construction, this talisman can project a sphere of qi that deflects and absorbs all incoming damage. Its use was popularised by Fong Ji when he fell from a walkway in the Shen Tian Court, and was barely saved from death by the talisman absorbing the eventual impact.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const impenetrableSphereTalismanPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Impenetrable Sphere Talisman+',
        icon,
        canStack: false,
        stats: {
          maxbarrier: {
            value: 0.25,
            stat: 'maxbarrier',
          },
          barrierMitigation: {
            value: 7,
            stat: undefined,
          },
        },
        onCombatStartEffects: [
          {
            kind: 'barrier',
            amount: {
              value: 1.3,
              stat: 'maxbarrier',
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Impenetrable Sphere Talisman+',
  description:
    'Packed with compressed energy from the powerful materials used in its construction, this talisman can project a sphere of qi that deflects and absorbs all incoming damage. Its use was popularised by Fong Ji when he fell from a walkway in the Shen Tian Court, and was barely saved from death by the talisman absorbing the eventual impact.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const impenetrableSphereTalismanS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Impenetrable Sphere Talisman S',
        icon,
        canStack: false,
        stats: {
          maxbarrier: {
            value: 0.3,
            stat: 'maxbarrier',
            upgradeKey: 'maxbarrier',
          },
          barrierMitigation: {
            value: 10,
            stat: undefined,
            upgradeKey: 'barrierMit',
          },
        },
        onCombatStartEffects: [
          {
            kind: 'barrier',
            amount: {
              value: 1.6,
              stat: 'maxbarrier',
              upgradeKey: 'startingBarrier',
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Impenetrable Sphere Talisman S',
  description:
    'Packed with compressed energy from the powerful materials used in its construction, this talisman can project a sphere of qi that deflects and absorbs all incoming damage. Its use was popularised by Fong Ji when he fell from a walkway in the Shen Tian Court, and was barely saved from death by the talisman absorbing the eventual impact.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    inscription: harmonyStatUpgrade('startingBarrier', 'Barrier gained at combat start'),
    forge: harmonyStatUpgrade('maxbarrier', 'Max Barrier', {
      tooltip: 'Increase <name>Max Barrier</name> by <num>{change}%</num>',
    }),
    alchemical: harmonyStatUpgrade('barrierMit', 'Barrier Effectiveness', {
      tooltip: 'Increase <name>Barrier Effectiveness</name> by <num>{change}%</num>',
    }),
  },
};

export const impenetrableSphereTalismanUVI: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Impenetrable Sphere Talisman U (VI)',
        icon,
        canStack: false,
        stats: {
          maxbarrier: {
            value: 0.4,
            stat: 'maxbarrier',
            upgradeKey: 'maxbarrier',
          },
          barrierMitigation: {
            value: 13,
            stat: undefined,
            upgradeKey: 'barrierMit',
          },
        },
        onCombatStartEffects: [
          {
            kind: 'barrier',
            amount: {
              value: 1.9,
              stat: 'maxbarrier',
              upgradeKey: 'startingBarrier',
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Impenetrable Sphere Talisman U (VI)',
  description:
    'Packed with compressed energy from the powerful materials used in its construction, this talisman can project a sphere of qi that deflects and absorbs all incoming damage. Its use was popularised by Fong Ji when he fell from a walkway in the Shen Tian Court, and was barely saved from death by the talisman absorbing the eventual impact.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: impenetrableSphereTalismanS,
  upgradeHarmonies: impenetrableSphereTalismanS.upgradeHarmonies,
};

export const impenetrableSphereTalismans = [
  impenetrableSphereTalisman,
  impenetrableSphereTalismanPlus,
  impenetrableSphereTalismanS,
  impenetrableSphereTalismanUVI,
];
