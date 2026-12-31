import { formationVfx } from '../../../vfx/techniques/formation';
//heals per round

import { Buff, CombatItem } from '../../../../types';
import { formationCoreFlag, formationPartFlag } from './formationFlag';
import icon from '../../../../assets/item/combatConsumable/formationTonic.png';
import iconV from '../../../../assets/item/combatConsumable/formationTonicV.png';
import { formationTooltip } from './formationTooltip';

const tonicBuff: Buff = {
  vfx: [formationVfx],
  name: `Formation: Tonic`,
  icon: icon,
  canStack: false,
  tooltip: `Restores {round.heal.amount} health once at the end of each round. Each activation of your <name>Formation</name> will cause the mist to recondense, further restoring an additional {triggered.heal.amount} health immediately.`,
  buffType: 'Formation',
  buffTypeTooltip: formationTooltip,
  combatImage: {
    image: icon,
    position: 'formation',
  },
  stats: {},
  flag: formationPartFlag,
  onRoundEffects: [
    {
      kind: 'heal',
      amount: {
        value: 0.45,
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
          kind: 'heal',
          amount: {
            value: 0.95,
            stat: 'artefactpower',
            isItem: true,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

const tonicBuffV: Buff = {
  vfx: [formationVfx],
  name: `Formation: Tonic (V)`,
  icon: iconV,
  canStack: false,
  tooltip: `Restores {round.heal.amount} health once at the end of each round. Each activation of your <name>Formation</name> will cause the mist to recondense, further restoring an additional {triggered.heal.amount} health immediately.`,
  buffType: 'Formation',
  buffTypeTooltip: formationTooltip,
  combatImage: {
    image: iconV,
    position: 'formation',
  },
  stats: {},
  flag: formationPartFlag,
  onRoundEffects: [
    {
      kind: 'heal',
      amount: {
        value: 0.6,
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
          kind: 'heal',
          amount: {
            value: 1.1,
            stat: 'artefactpower',
            isItem: true,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const formationTonic: CombatItem = {
  effects: [
    {
      kind: 'buffSelf',
      buff: tonicBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  kind: 'consumable',
  name: `Formation Tonic`,
  description: `A tonic mist that when released has healing properties. This tonic can be further infused into a formation to be released upon each activation. When used alone its restorative nature is limited, but combined within a formation, it can save someone even during their dying breath.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const formationTonicV: CombatItem = {
  effects: [
    {
      kind: 'buffSelf',
      buff: tonicBuffV,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  kind: 'consumable',
  name: `Formation Tonic (V)`,
  description: `A tonic mist that when released has healing properties. This tonic can be further infused into a formation to be released upon each activation. When used alone its restorative nature is limited, but combined within a formation, it can save someone even during their dying breath.`,
  icon: iconV,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};
