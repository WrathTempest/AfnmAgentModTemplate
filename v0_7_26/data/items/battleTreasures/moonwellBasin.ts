import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/moonwellBasin.png';
import { formationVfx } from '../../vfx/techniques/formation';
import { tr } from '../../../util/translation';

export const moonwellBasin: BattleTreasureItem = {
  kind: 'battle_treasure',
  name: 'Moonwell Basin',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',

  description: 'Dark water fills the silver basin. A crescent of pale jade follows its inner rim.',
  family: 'moonwellBasin',
  colour: '#cab582',
  vfx: [formationVfx],
  allowTriggeredTreasures: false,
  grantsFinisherQi: false,

  targetting: { target: 'self' },
  intervalEffects: [
    {
      interval: 1,
      perUnit: true,
      casterCondition: {
        kind: 'condition',
        condition: 'isCreation == 0',
      },
      condition: {
        kind: 'condition',
        condition: 'barrier >= 0.5 * basePower',
      },
      effects: [
        {
          kind: 'grantResource',
          resource: 'Lunar Shroud',
          amount: {
            value: 1,
            stat: undefined,
          },
          normalizePower: true,
          sharedLimit: { perSecond: 1.5, burst: 3 },
          limit: {
            perSecond: {
              value: 1,
              stat: undefined,
            },
            burst: {
              value: 1,
              stat: undefined,
            },
          },
        },
      ],
    },
  ],
  tooltip: tr(
    'Every <num>{seconds}s</num>, allies with barrier equal to at least <num>{percent}%</num> of their Base Power gain {grantResource.amount} <name>Lunar Shroud</name>.',
    { seconds: 1, percent: 50 },
  ),
};
