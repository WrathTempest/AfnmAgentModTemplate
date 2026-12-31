import { PillarShardItem } from '../../../../../../types/item';
import { augmentedEliteRoom } from '../../../../../soulShardDelve/roomDefs/augmentedEliteRoom';
import { essencePoolMap } from '../../../../../soulShardDelve/rewardPools/essencePools';

import icon from '../../../../../../assets/item/pillarShard/GuardiansVow.png';

export const guardiansVow: PillarShardItem = {
  kind: 'pillar_shard',
  delveRoomConfig: augmentedEliteRoom(essencePoolMap.devotion.id),
  inputs: {
    bottom: 5,
  },
  name: "Guardian's Vow",
  description:
    'Many pillar creation cultivators have tried to push the shards from a higher star into their souls. This, however, is always fatal. An unformed pillar shard is unable to handle the power of these fragments, and every recorded case of trying this has instantly resulted in the shattering of the cultivation of the one who tried it.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};
