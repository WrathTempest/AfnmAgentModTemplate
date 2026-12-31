import { PillarShardItem } from '../../../../../../types';
import { tr } from '../../../../../../util/translation';
import { blessingSelectRoom } from '../../../../../soulShardDelve/roomDefs/blessingSelectRoom';

import controlIcon from '../../../../../../assets/item/pillarShard/ConsolidatedSkillGemControl.png';
import intensityIcon from '../../../../../../assets/item/pillarShard/ConsolidatedSkillGemIntensity.png';

export const craftingScalingGem: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip: `Grants one of the following effects during crafting:
    <br/>
    <ul>
    <li>After each action gain <num>+5%</num> <name>Qi Intensity</name>.</li>
    <li>After each action gain <num>+5%</num> <name>Qi Control</name>.</li>
    </ul>
    The effect can be chosen when it is placed.`,
  inputs: {
    bottom: 5,
  },
  delveRoomConfig: blessingSelectRoom(),
  name: 'Consolidated Skill Gem',
  variants: [
    {
      title: 'Qi Control',
      displayName: tr('Qi Control', {}, 'craftingStat'),
      icon: controlIcon,
      craftingBuffs: [
        {
          buff: {
            name: 'Consolidated Control',
            icon: controlIcon,
            canStack: true,
            stats: {
              control: {
                value: 0.05,
                stat: 'control',
                scaling: 'stacks',
              },
            },
            stacks: 1,
            effects: [
              {
                kind: 'addStack',
                stacks: {
                  value: 1,
                  stat: undefined,
                },
              },
            ],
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
      title: 'Qi Intensity',
      displayName: tr('Qi Intensity', {}, 'craftingStat'),
      icon: intensityIcon,
      craftingBuffs: [
        {
          buff: {
            name: 'Consolidated Intensity',
            icon: intensityIcon,
            canStack: true,
            stats: {
              intensity: {
                value: 0.05,
                stat: 'intensity',
                scaling: 'stacks',
              },
            },
            stacks: 1,
            effects: [
              {
                kind: 'addStack',
                stacks: {
                  value: 1,
                  stat: undefined,
                },
              },
            ],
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
  stability: -25,
  maxInstances: 1,
  description:
    'The brutal truth of the world is that few are able to obtain the resources to cultivate a soul pillar effectively. Most who enter the hallowed halls of Life Flourishing do so with the barest of stable pillars, without the means to truly harness their potential. Greed, impatience, or simple bad luck are the primary obstacles that prevent success. Those who take the time to cultivate their pillars with care and precision, however, can unlock incredible potential. It is only those who have the potential to ascend.',
  icon: intensityIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};
