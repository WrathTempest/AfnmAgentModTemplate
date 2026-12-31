import { illusionVfx } from '../../../vfx/techniques/illusion';
import { Buff, CombatItem } from '../../../../types';
import { formationCoreFlag, formationPartFlag } from './formationFlag';
import icon from '../../../../assets/item/combatConsumable/myriadMirror.png';
import countIcon from '../../../../assets/item/combatConsumable/reflections.png';
import { formationTooltip } from './formationTooltip';

const reflectionBuff: Buff = {
  name: 'Myriad Reflections',
  tooltip:
    'At the start of a round if you have <num>4</num> stacks, remove to activate your <name>Formation</name> {trigger.amount} time.',
  icon: countIcon,
  canStack: true,
  stats: undefined,
  onRoundStartEffects: [
    {
      kind: 'trigger',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 4,
        mode: 'equal',
      },
      triggerKey: formationCoreFlag,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'negate',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 4,
        mode: 'equal',
      },
    },
  ],
  stacks: 1,
};

const mirrorBuff: Buff = {
  vfx: [illusionVfx],
  name: `Formation: Mirror`,
  icon,
  canStack: false,
  tooltip: `Adds <num>1</num> count to {round.buffSelf.buff} at the end of each round.`,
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
      kind: 'buffSelf',
      buff: reflectionBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const myriadMirror: CombatItem = {
  kind: 'consumable',
  effects: [
    {
      kind: 'buffSelf',
      buff: mirrorBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  name: 'Myriad Mirror',
  description:
    'A formation mirror designed by the Forgelord. Its activation will cause the mirror to build up a reflection of the battlefield. When the reflection is complete, the mirror will unleashes its power, mimicking the formation and activating the surrounding formation parts. The forgelord believed that by utilizing the mirror, he could review and reflect on his own actions as a third party, and achieve enlightenment.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};
