import { PillarShardItem } from '../../../../../../types/item';

import icon from '../../../../../../assets/item/pillarShard/ShimmeringMote.png';

export const shimmeringMote: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip: 'Emits <num>1</num> Qither.',
  output: {
    mode: 'flat',
    left: 0,
    top: 1,
    right: 0,
    bottom: 0,
  },
  name: 'Shimmering Mote',
  description:
    'A shimmering mote of ethereal energy, mined from the depths of the Yu Mai Mine. Though it carries a power reminiscent to that of a true qither source, it is fitful and weak. Flickering and fading over time. Only those who have been truely desperate have tried to incorporate it into their pillars, and all have quickly fractured mere months later. As a result, these motes remain little more than collectors curiosities.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};
