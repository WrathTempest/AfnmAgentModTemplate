import { PillarShardItem } from '../../../../../../types';
import icon from '../../../../../../assets/item/pillarShard/xengzieShard.png';

export const tEnhanceExcessMirror: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip:
    'Vastly empowers the qither beam that passes through it. Additionally, excess by-product of the empowerment is released as well.',
  inputs: {
    left: 1,
  },
  output: {
    mode: 'multiply',
    left: 0,
    top: 0,
    right: 1.5,
    bottom: 0.5,
  },
  maxInstances: 1,
  name: 'Xengzie Shard',
  description:
    "A completely unique shard to the people of Linghe. No records or instances of utilization can be found anywhere, almost as if the shard itself doesn't exist. Passed down through a clan that doesn't exist, from a world that doesn't exist, to the lone survivor of a calamity that encompasses the world. The vast qither this shard creates would cause a frenzy amongst the most crazed shard hunters. The meager sources rarely found around Linghe flourish through it's channeling effects.",
  icon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'pillarCreation',
  // Quest reward from Mo Haolang's yichanFormationCoreDialogue. A unique
  // heirloom with no replacement source, so pinning it to valueTier: 0 keeps
  // it out of the market's sell tab the same way starter items are protected.
  valueTier: 0,
};
