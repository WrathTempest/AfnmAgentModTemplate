import { PillarShardItem } from '../../../../../../types';
import { tr } from '../../../../../../util/translation';
import { dualRoom } from '../../../../../soulShardDelve/roomDefs/dualRoom';
import { crystallineShellPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';

import stabilityIcon from '../../../../../../assets/item/pillarShard/craftingCapstoneStability.png';
import completionIcon from '../../../../../../assets/item/pillarShard/craftingCapstoneCompletion.png';
import insightIcon from '../../../../../../assets/item/pillarShard/craftingCapstoneInsight.png';
import focusIcon from '../../../../../../assets/item/pillarShard/craftingCapstoneFocus.png';
import { insight } from '../../../../../crafting/insightActions';
import { focus } from '../../../../../crafting/focusActions';

export const craftingCapstoneGem: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip: `Grants one of the following effects during crafting:
    <br/>
    <ul>
    <li>The first <num>5</num> stability actions of a craft also restore <num>2</num> <name>Max Stability</name>.</li>
    <li>Gain <num>+10%</num> <name>Qi Control</name> for every <num>100%</num> the recipe is completed.</li>
    <li>Gain <num>+5%</num> <name>Qi Control</name> per <name>Insight</name> up to a maximum of <num>+50%</num>.</li>
    <li>Gain <num>+10%</num> <name>Qi Intensity</name> per <name>Focus</name> up to a maximum of <num>+100%</num>.</li>
    </ul>
    The effect can be chosen when it is placed.`,
  inputs: {
    bottom: 6,
  },
  delveRoomConfig: dualRoom(crystallineShellPool.id),
  name: 'Sublime Eye Shard',
  variants: [
    {
      title: 'Max Stability',
      icon: stabilityIcon,
      craftingBuffs: [
        {
          buff: {
            name: 'Sublime Eye Max Stability',
            icon: stabilityIcon,
            canStack: false,
            stats: {},
            stacks: 5,
            effects: [],
            onStabilize: [
              {
                kind: 'maxStability',
                amount: {
                  value: 2,
                  stat: undefined,
                },
              },
              {
                kind: 'addStack',
                stacks: {
                  value: -1,
                  stat: undefined,
                },
              },
            ],
            displayLocation: 'none',
          },
          buffStacks: {
            value: 5,
            stat: undefined,
          },
        },
      ],
    },
    {
      title: 'Completion Control',
      icon: completionIcon,
      craftingBuffs: [
        {
          buff: {
            name: 'Sublime Eye Completion Control',
            icon: completionIcon,
            canStack: false,
            statsTooltip:
              'For every <num>100%</num> you have completed the recipe, gain <num>10%</num> control.',
            stats: {
              control: {
                value: 0.1,
                stat: 'control',
                eqn: 'floor(completionPercentage / 100)',
              },
            },
            effects: [],
            onSupport: [],
            stacks: 1,
            displayLocation: 'none',
          },
          buffStacks: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
    {
      title: 'Insight',
      displayName: tr('Insight', {}, 'craftingBuff'),
      icon: insightIcon,
      craftingBuffs: [
        {
          buff: {
            name: 'Sublime Eye Insight',
            icon: insightIcon,
            canStack: false,
            stats: {
              control: {
                value: 0.05,
                stat: 'control',
                scaling: insight.name,
                max: {
                  value: 0.5,
                  stat: 'control',
                },
              },
            },
            effects: [],
            onSupport: [],
            stacks: 1,
            displayLocation: 'none',
          },
          buffStacks: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
    {
      title: 'Focus',
      icon: focusIcon,
      craftingBuffs: [
        {
          buff: {
            name: 'Sublime Eye Focus',
            icon: focusIcon,
            canStack: false,
            stats: {
              intensity: {
                value: 0.1,
                stat: 'intensity',
                scaling: focus.name,
                max: {
                  value: 1,
                  stat: 'intensity',
                },
              },
            },
            effects: [],
            onSupport: [],
            stacks: 1,
            displayLocation: 'none',
          },
          buffStacks: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stability: -50,
  maxInstances: 1,
  description:
    "Crafting is the true expression of a cultivator's ability to shape the world to their will. Through the application of Qi and carefully curated materials, a new creation that defies the heavens can be born. A similar approach can be applied to a cultivator's inner world, from their soul pillar to beyond. Qi, and careful foundational building can form something truly extraordinary.",
  icon: insightIcon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'pillarCreation',
};
