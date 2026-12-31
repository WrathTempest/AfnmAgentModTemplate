import { formationVfx } from '../../../vfx/techniques/formation';
//barrier per round

import { Buff, CombatItem } from '../../../../types';
import { formationCoreFlag, formationPartFlag } from './formationFlag';
import icon from '../../../../assets/item/combatConsumable/formationShield.png';
import iconV from '../../../../assets/item/combatConsumable/formationShieldV.png';
import { formationTooltip } from './formationTooltip';

const shieldBuff: Buff = {
  vfx: [formationVfx],
  name: `Formation: Shield`,
  icon: icon,
  canStack: false,
  tooltip: `Gain {roundStart.barrier.amount} barrier once at the start of each round. Each activation of your <name>Formation</name> will cause the shield to flare to life, further adding {triggered.barrier.amount} barrier immediately.`,
  buffType: 'Formation',
  buffTypeTooltip: formationTooltip,
  combatImage: {
    image: icon,
    position: 'formation',
  },
  stats: {},
  flag: formationPartFlag,
  onRoundStartEffects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.69,
        stat: 'artefactpower',
        isItem: true,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'barrier',
          amount: {
            value: 1.31,
            stat: 'artefactpower',
            isItem: true,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

const shieldBuffV: Buff = {
  vfx: [formationVfx],
  name: `Formation: Shield (V)`,
  icon: iconV,
  canStack: false,
  tooltip: `Gain {roundStart.barrier.amount} barrier once at the start of each round. Each activation of your <name>Formation</name> will cause the shield to flare to life, further adding {triggered.barrier.amount} barrier immediately.`,
  buffType: 'Formation',
  buffTypeTooltip: formationTooltip,
  combatImage: {
    image: iconV,
    position: 'formation',
  },
  stats: {},
  flag: formationPartFlag,
  onRoundStartEffects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.84,
        stat: 'artefactpower',
        isItem: true,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'barrier',
          amount: {
            value: 1.55,
            stat: 'artefactpower',
            isItem: true,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const formationShield: CombatItem = {
  effects: [
    {
      kind: 'buffSelf',
      buff: shieldBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  kind: 'consumable',
  name: `Formation Shield`,
  description: `A deft shield, quick and precise in its movements and impressively firm. The shield is also inscribed with delicate glyphs and complex runes defining qi flow and control programs. When used alone its might is limited, but combined within a formation, it can defend against any onslaught.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const formationShieldV: CombatItem = {
  effects: [
    {
      kind: 'buffSelf',
      buff: shieldBuffV,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  kind: 'consumable',
  name: `Formation Shield (V)`,
  description: `A deft shield, quick and precise in its movements and impressively firm. The shield is also inscribed with delicate glyphs and complex runes defining qi flow and control programs. When used alone its might is limited, but combined within a formation, it can defend against any onslaught.`,
  icon: iconV,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};
