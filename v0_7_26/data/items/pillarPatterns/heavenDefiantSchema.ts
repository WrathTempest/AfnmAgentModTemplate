import { PillarPatternItem } from '../../../types/item';

import icon from '../../../assets/item/blueprint/blueprint.png';
import { tSplitter } from '../pillarShards/pc/channelling/jadeMine/tSplitter';
import { splitRight } from '../pillarShards/pc/channelling/jadeMine/splitRight';
import { splitLeft } from '../pillarShards/pc/channelling/jadeMine/splitLeft';
import { diandengShard } from '../pillarShards/pc/channelling/fallenStar/diandengShard';
import { mergeAverage } from '../pillarShards/pc/channelling/craftable/mergeAverage';
import { stablizerSplitter } from '../pillarShards/pc/channelling/fallenStar/stablizerSplitter';

export const heavenDefiantSchema: PillarPatternItem = {
  kind: 'pillar_pattern',
  name: 'Heaven Defiant Schema',
  description:
    'Rare, precious, and highly sought after, the Diandeng Shard is likely the most powerful shard known to exist. Easily overlooked in its simplicity, in reality it forms the backbone of nearly every powerful pillar known to exist. A shame, truely, that such power can only be claimed by risking ones life against the world shattering calamities that fall to Linghe from the stars.',
  icon: icon,
  stacks: 1,
  valueTier: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  shards: [
    { name: stablizerSplitter.name, pos: { x: -2, y: 1, rotation: 3 } },
    { name: mergeAverage.name, pos: { x: -1, y: 1, rotation: 2 }, overrideInput: { top: 1 } },
    { name: tSplitter.name, pos: { x: 0, y: 1, rotation: 0 }, overrideInput: { bottom: 3 } },
    { name: mergeAverage.name, pos: { x: 1, y: 1, rotation: 3 }, overrideInput: { left: 1 } },
    { name: stablizerSplitter.name, pos: { x: 2, y: 1, rotation: 1 } },

    { name: diandengShard.name, pos: { x: -2, y: 0, rotation: 3 } },
    { name: splitRight.name, pos: { x: -1, y: 0, rotation: 0 } },
    { name: diandengShard.name, pos: { x: 0, y: 0, rotation: 0 } },
    { name: splitLeft.name, pos: { x: 1, y: 0, rotation: 0 } },
    { name: diandengShard.name, pos: { x: 2, y: 0, rotation: 1 } },
  ],
};
