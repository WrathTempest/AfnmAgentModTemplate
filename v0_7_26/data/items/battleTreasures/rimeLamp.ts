import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/rimeLamp.png';
import { formationVfx } from '../../vfx/techniques/formation';
import type { BattleBuff } from '../../../types/battleArt';
import { tr } from '../../../util/translation';
import { flag } from '../../../util/flag';

const immunity: BattleBuff = {
  name: 'Rime Immunity',
  icon: icon,
  canStack: false,
  unique: true,
  duration: {
    value: 4,
    stat: undefined,
  },
};
const mark: BattleBuff = {
  name: 'Rime Mark',
  icon: icon,
  canStack: false,
  duration: {
    value: 2,
    stat: undefined,
  },
  targetting: { target: 'self' },
  triggeredEffects: [
    {
      trigger: 'damageTaken',
      condition: {
        kind: 'condition',
        condition:
          'event.direct && event.attacker != status.writer && source.hp > 0 && target.' +
          flag('Frostbite') +
          ' >= 2 && target.' +
          flag(immunity.name) +
          ' == 0',
      },
      effects: [
        {
          kind: 'consumeBuff',
          buff: 'Frostbite',
          amount: {
            value: 2,
            stat: undefined,
          },
        },
        {
          kind: 'stun',
          duration: {
            value: 0.6,
            stat: undefined,
          },
        },
        {
          kind: 'createBuff',
          buff: immunity,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
        { kind: 'removeStatus', status: 'Rime Mark' },
      ],
    },
  ],
};
export const rimeLamp: BattleTreasureItem = {
  kind: 'battle_treasure',
  name: 'Rime Lamp',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',

  description:
    "Frost coats the lamp's blue glass. Its silver handle leaves a cold line across your palm.",
  family: 'rimeLamp',
  colour: '#cab582',
  vfx: [formationVfx],
  allowTriggeredTreasures: false,
  grantsFinisherQi: false,

  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    condition: {
      kind: 'condition',
      condition:
        'target.id == event.actionTarget && target.' +
        flag('Frostbite') +
        ' >= 2 && target.' +
        flag(immunity.name) +
        ' == 0',
    },
  },
  triggeredEffects: [
    {
      trigger: 'martialReleased',
      martialResource: 'Hoarfrost',
      condition: {
        kind: 'condition',
        condition: 'isCreation == 0',
      },
      cooldown: 3,
      requireUseful: true,
      effects: [
        {
          kind: 'createBuff',
          buff: mark,
          amount: {
            value: 1,
            stat: undefined,
          },
          initialState: {
            writer: {
              value: 1,
              stat: undefined,
              scaling: 'id',
            },
          },
          resourceCost: {
            resource: 'Hoarfrost',
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        },
      ],
    },
  ],
  tooltip: tr(
    "After an ally uses a Martial Battle Art that generates <name>Hoarfrost</name>, spend <num>{cost}</num> <name>Hoarfrost</name> to mark an enemy with <num>{frost}</num> <name>Frostbite</name> for <num>{window}s</num>, letting another ally's next direct hit consume those stacks to stun for <num>{duration}s</num> (<num>{cooldown}s</num> cooldown per ally, <num>{immunity}s</num> per enemy).",
    { cost: 1, frost: 2, window: 2, duration: 0.6, cooldown: 3, immunity: 4 },
  ),
};
