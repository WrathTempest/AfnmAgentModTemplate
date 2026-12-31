import { PillarShardItem } from '../../../../../../types/item';
import { reinforcementRoom } from '../../../../../soulShardDelve/roomDefs/reinforcementRoom';
import { essencePoolMap } from '../../../../../soulShardDelve/rewardPools/essencePools';

import icon from '../../../../../../assets/item/pillarShard/RaptureoftheCeaseless.png';

export const raptureOfTheCeaseless: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: reinforcementRoom(essencePoolMap.elation.id),
  inputs: {
    bottom: 6,
  },
  name: 'Rapture of the Ceaseless',
  description:
    'It is strange, really, the world left behind by the shattering of a cultivator. Their soul-world is not immediately broken, but instead it is the protection of their pillar that is removed. What is left behind is a world exposed to the ravages of the firmament, slowly being eroded until it is completely gone.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};
