import { PillarShardItem } from '../../../../../../types';

import icon from '../../../../../../assets/item/pillarShard/mergeShard.png';

export const mergeShard: PillarShardItem = {
  kind: 'pillar_shard',
  name: 'Hebing Shard',
  description:
    'It is rare to encounter qither in the mundane world, but any such source is a treasure to be fought over. Rarer yet are qither sources, natural treasures that can be absorbed by a cultivator to introduce a source of the esoteric energy into their soul pillar. The majority of cultivators never have such a fortuitous encounter, and instead simply wait at the peak of the realm until their eventual death.',
  icon,
  tooltip:
    'Gives <num>3</num> stability to the <name>Soul Pillar</name> and merges multiple qither beams together.',
  stability: 3,
  inputs: {
    left: 1,
    bottom: 1,
    right: 1,
  },
  output: {
    mode: 'multiply',
    top: 0.8,
    left: 0,
    right: 0,
    bottom: 0,
  },
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};
