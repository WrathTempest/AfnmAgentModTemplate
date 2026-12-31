import { PillarShardItem } from '../../../../../../types';
import icon from '../../../../../../assets/item/pillarShard/ronghuiShard.png';

export const tCombine: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip:
    'Gives <num>3</num> stability to the <name>Soul Pillar</name> and combines two opposing qither beams.',
  stability: 3,
  inputs: {
    left: 1,
    right: 1,
  },
  output: {
    mode: 'multiply',
    left: 0,
    top: 0,
    right: 0,
    bottom: 1,
  },
  name: 'Ronghui Shard',
  description:
    "One of the few accounts of success in manufacturing a pillar shard. Almost as if the heavens forsake this land, cultivator's innate primordial qither generation is lackluster at best. This desolate state prompted fervent research into the development of any means to improve internal qither. Unfortunately, amplification was deemed improbable, so they shifted to combining qither and attempting to maintain density. The results were scant and dissapointing, bar this shard, which had a modicum of success.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};
