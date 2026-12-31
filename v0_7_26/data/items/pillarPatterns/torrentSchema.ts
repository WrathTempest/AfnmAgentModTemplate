import { PillarPatternItem } from '../../../types/item';

import icon from '../../../assets/item/blueprint/blueprint.png';
import { separatorRight } from '../pillarShards/pc/channelling/jadeMine/separatorRight';
import { mergeAverage } from '../pillarShards/pc/channelling/craftable/mergeAverage';

export const torrentSchema: PillarPatternItem = {
  kind: 'pillar_pattern',
  name: 'Torrent Schema',
  description:
    'How exactly a shard can produce more qither than it consumes is what makes shards so curious to scholars and cultivators alike, and none are more curious than the Tiaofen. On its own it is next to worthless, but in careful hands it can be encouraged to produce an nearly endless stream of qither that can be bent to the will of the would-be ascender. This pattern exemplifies this concept, an infinitely repeatable loop of the shard forming an endless torrent of usable qither.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  shards: [
    {
      name: separatorRight.name,
      pos: { x: -1, y: 0, rotation: 0 },
    },
    { name: mergeAverage.name, pos: { x: 0, y: 0, rotation: 3 }, overrideInput: { left: 1 } },
    {
      name: separatorRight.name,
      pos: { x: -1, y: 1, rotation: 0 },
    },
    { name: mergeAverage.name, pos: { x: 0, y: 1, rotation: 3 }, overrideInput: { left: 1 } },
  ],
};
