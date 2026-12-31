import { PillarPatternItem } from '../../../types/item';

import icon from '../../../assets/item/blueprint/blueprint.png';
import { separatorRight } from '../pillarShards/pc/channelling/jadeMine/separatorRight';
import { separatorLeft } from '../pillarShards/pc/channelling/jadeMine/separatorLeft';
import { mergeShard } from '../pillarShards/pc/channelling/jadeMine/mergeShard';

export const luXiansLadder: PillarPatternItem = {
  kind: 'pillar_pattern',
  name: "Lu Xian's Ladder",
  description:
    'Named after the infamous scholar Lu Xian, this shard pattern demonstrates the escalation of power achievable through a connected series of Hebing shards. Simple yet effective, this allows even the most meagre source of qither to be amplified to usable heights. There was a great surge in breakthroughts to early Life Flourishing in the years after this pattern was published, though every one of those who did vanished shortly after. As such, the pattern is often seen as a trap for the unwary, and many cultivators avoid it entirely.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  shards: [
    { name: separatorRight.name, pos: { x: -1, y: 1, rotation: 0 } },
    { name: mergeShard.name, pos: { x: 0, y: 1, rotation: 0 } },
    { name: separatorLeft.name, pos: { x: 1, y: 1, rotation: 0 } },

    { name: separatorRight.name, pos: { x: -1, y: 0, rotation: 0 } },
    { name: mergeShard.name, pos: { x: 0, y: 0, rotation: 0 } },
    { name: separatorLeft.name, pos: { x: 1, y: 0, rotation: 0 } },
  ],
};
