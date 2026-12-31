import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/anchoringTripod.png';
import { formationVfx } from '../../vfx/techniques/formation';

export const ravineCommandSeal: BattleTreasureItem = {
  kind: 'battle_treasure',
  name: 'Ravine Command Seal',
  realm: 'pillarCreation',
  rarity: 'resplendent',
  stacks: 1,
  icon,
  description:
    'Three bronze feet support a square jade seal. A deep cut crosses its face, with silver filling the channel beneath your thumb.',
  colour: '#b9d3b4',
  vfx: [formationVfx],
  targetting: { target: 'selfOrAlly', type: 'all' },
  allowTriggeredTreasures: false,
  grantsFinisherQi: false,
  triggeredEffects: [
    {
      trigger: 'martialReleased',
      scope: 'side',
      every: 12,
      cooldown: 8,
      effects: [
        {
          kind: 'barrier',
          amount: { value: 0.35, stat: 'power' },
          tooltip:
            "Grant each ally barrier equal to {barrier.amount.percent} of the triggering ally's Power.",
        },
      ],
    },
  ],
};
