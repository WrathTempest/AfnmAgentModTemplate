import { formationVfx } from '../../../vfx/techniques/formation';
import { Buff, CombatItem } from '../../../../types';
import { formationCoreFlag, formationPartFlag } from './formationFlag';
import { formationTooltip } from './formationTooltip';
import icon from '../../../../assets/item/combatConsumable/formationWhetstone.png';
import buffIcon from '../../../../assets/item/artefact/techniques/icon16.png';

const powerBuff: Buff = {
  name: 'Sharpened Edge',
  icon: buffIcon,
  canStack: true,
  maxStacks: 5,
  stats: {
    artefactpower: {
      value: 0.1,
      stat: 'artefactpower',
      scaling: 'stacks',
      isItem: true,
      max: {
        value: 0.5,
        stat: 'artefactpower',
        isItem: true,
      },
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const whetstoneBuff: Buff = {
  vfx: [formationVfx],
  name: `Formation: Whetstone`,
  icon: icon,
  canStack: false,
  tooltip: `Adds {roundStart.buffSelf.amount} of {buffSelf.buff} at the start of each round. Each activation of your <name>Formation</name> will cause the whetstone to further enhance your tools, adding an additional {triggered.buffSelf.amount} of {buffSelf.buff} immediately.`,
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
      kind: 'buffSelf',
      buff: powerBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'buffSelf',
          buff: powerBuff,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const formationWhetstone: CombatItem = {
  effects: [
    {
      kind: 'buffSelf',
      buff: whetstoneBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  kind: 'consumable',
  name: `Formation Whetstone`,
  description: `A hardened whetstone, delicate and quick. The whetstone is also inscribed with delicate glyphs and complex runes defining qi flow and control programs. When used alone its effect is limited, but combined within a formation, it can empower your tools to untold heights.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};
