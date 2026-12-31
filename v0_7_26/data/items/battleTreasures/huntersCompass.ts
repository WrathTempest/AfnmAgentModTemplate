import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/huntersCompass.png';
import { formationVfx } from '../../vfx/techniques/formation';
import { tr } from '../../../util/translation';

export const huntersCompass: BattleTreasureItem = {
  kind: 'battle_treasure',
  name: "Hunter's Compass",
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',

  description:
    "An ivory fang turns over the compass's jade dial. Its bronze lid closes with a firm click.",
  family: 'huntersCompass',
  colour: '#cab582',
  vfx: [formationVfx],
  allowTriggeredTreasures: false,
  grantsFinisherQi: false,

  conditionalStats: [
    {
      condition: {
        kind: 'condition',
        condition: 'isCreation == 0 && target.isCreation && target.side != side',
      },
      stats: {
        damageBoost: {
          value: 25,
          stat: undefined,
        },
      },
    },
  ],
  tooltip: tr(
    'Allies other than creations deal <num>{amount}%</num> more damage to enemy creations.',
    { amount: 25 },
  ),
};
