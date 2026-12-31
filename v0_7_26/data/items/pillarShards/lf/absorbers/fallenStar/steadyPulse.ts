import { PillarShardItem } from '../../../../../../types/item';
import { eliteRoom } from '../../../../../soulShardDelve/roomDefs/eliteRoom';
import { essencePoolMap } from '../../../../../soulShardDelve/rewardPools/essencePools';

import icon from '../../../../../../assets/item/pillarShard/SteadyPulse.png';

export const steadyPulse: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: eliteRoom(essencePoolMap.pulse.id),
  inputs: {
    bottom: 5,
  },
  name: 'Steady Pulse',
  description:
    'Life comes in many forms. Putting aside that which is born of this world, theres are three known. Life formed by a cultivator, shaped in the image they desire. The life that pulls itself from the shattered soul of another, after their creators death. And life that falls from the heavens, born of unknowable places and twisted into raw madness. Whether it is malevolence or insanity that drives them is unknown, but their fury is unquestionable.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};
