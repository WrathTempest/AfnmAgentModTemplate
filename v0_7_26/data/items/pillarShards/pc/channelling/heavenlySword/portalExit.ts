import { PillarShardItem } from '../../../../../../types';

import icon from '../../../../../../assets/item/pillarShard/PortalExit.png';
import vermillionIcon from '../../../../../../assets/item/pillarShard/portalExit_vermillion.png';
import azureIcon from '../../../../../../assets/item/pillarShard/portalExit_azure.png';
import jadeIcon from '../../../../../../assets/item/pillarShard/portalExit_jade.png';
import violetIcon from '../../../../../../assets/item/pillarShard/portalExit_violet.png';
import goldenIcon from '../../../../../../assets/item/pillarShard/portalExit_golden.png';
import silverIcon from '../../../../../../assets/item/pillarShard/portalExit_silver.png';
import obsidianIcon from '../../../../../../assets/item/pillarShard/portalExit_obsidian.png';
import flameIcon from '../../../../../../assets/item/pillarShard/portalExit_flame.png';
import tealIcon from '../../../../../../assets/item/pillarShard/portalExit_teal.png';

export const portalExit: PillarShardItem = {
  kind: 'pillar_shard',
  portal: { type: 'exit' },
  output: {
    mode: 'multiply',
    top: 1,
    left: 0,
    right: 0,
    bottom: 0,
  },
  tooltip:
    'Emits qither upward from the combined power of all matching <name>Portal Entrance</name> shards. Power is shared equally among all exits of the same colour.',
  name: 'Portal Exit',
  description:
    'The paired counterpart to the entrance shard. Where the entrance swallows qither whole, the exit releases it. The beam that emerges from the top carries the accumulated force of every entrance bearing the same colour, arriving as if no distance was crossed at all. Scholars of formation theory argue about what lies between the two shards, but the qither does not seem to care.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
  variants: [
    {
      title: 'Vermillion',
      icon: vermillionIcon,
    },
    {
      title: 'Azure',
      icon: azureIcon,
    },
    {
      title: 'Jade',
      icon: jadeIcon,
    },
    {
      title: 'Violet',
      icon: violetIcon,
    },
    {
      title: 'Golden',
      icon: goldenIcon,
    },
    {
      title: 'Silver',
      icon: silverIcon,
    },
    {
      title: 'Obsidian',
      icon: obsidianIcon,
    },
    {
      title: 'Ember',
      icon: flameIcon,
    },
    {
      title: 'Teal',
      icon: tealIcon,
    },
  ],
};
