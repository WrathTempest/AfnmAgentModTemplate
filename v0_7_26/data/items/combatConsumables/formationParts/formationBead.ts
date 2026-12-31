import { formationVfx } from '../../../vfx/techniques/formation';
import { Buff, CombatItem } from '../../../../types';
import { formationCoreFlag, formationPartFlag } from './formationFlag';
import icon from '../../../../assets/item/combatConsumable/formationBead.png';
import { formationTooltip } from './formationTooltip';

const beadBuff: Buff = {
  vfx: [formationVfx],
  name: `Formation: Bead`,
  icon: icon,
  canStack: false,
  tooltip: `Deals {round.damage.amount} damage once at the end of each round, increased by <num>+10%</num> per <name>Formation Part</name>. Each activation of your <name>Formation</name> will cause the bead to shoot forth, dealing an additional {triggered.damage.amount} damage, increased by <num>+10%</num> per <name>Formation Part</name> immediately.`,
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
      kind: 'damage',
      amount: {
        value: 4.5,
        stat: 'artefactpower',
        isItem: true,
        customScaling: {
          multiplier: 0.1,
          scaling: formationPartFlag,
        },
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 8.75,
            stat: 'artefactpower',
            isItem: true,
            customScaling: {
              multiplier: 0.1,
              scaling: formationPartFlag,
            },
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const formationBead: CombatItem = {
  effects: [
    {
      kind: 'buffSelf',
      buff: beadBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  kind: 'consumable',
  name: `Formation Bead`,
  description: `A small bead, beautifully ornate and stunningly quick. The bead is also inscribed with delicate glyphs and complex runes defining qi flow and control programs. When used alone its might is limited, but combined within a formation, it can unleash devastating power.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};
