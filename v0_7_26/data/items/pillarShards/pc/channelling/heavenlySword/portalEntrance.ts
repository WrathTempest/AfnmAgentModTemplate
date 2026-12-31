import { PillarShardItem } from '../../../../../../types';

import icon from '../../../../../../assets/item/pillarShard/PortalEntrance.png';
import vermillionIcon from '../../../../../../assets/item/pillarShard/portalEntrance_vermillion.png';
import azureIcon from '../../../../../../assets/item/pillarShard/portalEntrance_azure.png';
import jadeIcon from '../../../../../../assets/item/pillarShard/portalEntrance_jade.png';
import violetIcon from '../../../../../../assets/item/pillarShard/portalEntrance_violet.png';
import goldenIcon from '../../../../../../assets/item/pillarShard/portalEntrance_golden.png';
import silverIcon from '../../../../../../assets/item/pillarShard/portalEntrance_silver.png';
import obsidianIcon from '../../../../../../assets/item/pillarShard/portalEntrance_obsidian.png';
import flameIcon from '../../../../../../assets/item/pillarShard/portalEntrance_flame.png';
import tealIcon from '../../../../../../assets/item/pillarShard/portalEntrance_teal.png';

export const portalEntrance: PillarShardItem = {
  kind: 'pillar_shard',
  portal: { type: 'entrance' },
  tooltip:
    'Absorbs qither beams from any direction and channels them to matching <name>Portal Exit</name> shards. All entrances of the same colour combine their power. Multiple exits share the total equally.',
  inputs: {
    top: 1,
    bottom: 1,
    left: 1,
    right: 1,
  },
  anyInputSuffices: true,
  name: 'Portal Entrance',
  description:
    'Some shards do not redirect qither so much as consume it entirely, folding it through the hidden seams between spaces. The qither vanishes into the shard and reappears somewhere else on the pillar, emerging from the paired exit without loss. Cultivators who have studied these artefacts report that the gap between entrance and exit feels, to a refined sense, like no distance at all.',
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
