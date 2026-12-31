import { PillarShardItem } from '../../../../../../types';
import icon from '../../../../../../assets/item/pillarShard/sanwenqiShard.png';

export const stableSpread: PillarShardItem = {
  kind: 'pillar_shard',
  name: 'Sanwenqi Shard',
  description:
    "A cultivator's pillar is the foundational strength necessary for their potential advancement into <rlm>Life Flourishing</rlm>. Through years of research, dao discussions, partners dual cultivating, and even statements from this world's mighty ascenders, stability has been isolated as the single most important aspect of one's pillar. What has been snatched away will eventually return to it's source, and only a sufficiently stable pillar will fend off the firmament's assault for longer.",
  icon,
  tooltip:
    'Accepts a beam of qither, condensing it for a stabilizing effect, then sending the remnants out. Gives <num>5</num> stability to the <name>Soul Pillar</name>.',
  inputs: {
    bottom: 3,
  },
  stability: 5,
  output: {
    mode: 'multiply',
    top: 0.2,
    left: 0.3,
    right: 0.3,
    bottom: 0,
  },
  stacks: 1,
  maxInstances: 10,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};
