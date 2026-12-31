import type { BattleTreasureItem } from '../../../types/item';

import { formationVfx } from '../../vfx/techniques/formation';
import lens from '../../../assets/item/battleTreasures/starwatchRelayLens.png';

export const starwatchRelayLens: BattleTreasureItem = {
  kind: 'battle_treasure',
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
  vfx: [formationVfx],
  name: 'Starwatch Relay Lens',
  description:
    'A clear lens sits inside two nested brass rings. You can rotate the outer ring until the engraved stars line up across both rims.',
  icon: lens,
  colour: '#9bc8f4',
  targetting: { target: 'selfOrAlly', type: 'all' },
  triggeredEffects: [
    {
      trigger: 'martialReleased',
      every: 8,
      scope: 'side',
      cooldown: 4,
      effects: [{ kind: 'finisherQi', amount: { value: 8, stat: undefined } }],
    },
  ],
};
