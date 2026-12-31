import { PillarShardItem } from '../../../../../../types';
import { tr } from '../../../../../../util/translation';
import { eliteRoom } from '../../../../../soulShardDelve/roomDefs/eliteRoom';
import { crystallineShellPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';

import bloodIcon from '../../../../../../assets/item/pillarShard/resistanceShardBlood.png';
import blossomIcon from '../../../../../../assets/item/pillarShard/resistanceShardBlossom.png';
import fistIcon from '../../../../../../assets/item/pillarShard/resistanceShardFist.png';
import cloudIcon from '../../../../../../assets/item/pillarShard/resistanceShardCloud.png';
import celestialIcon from '../../../../../../assets/item/pillarShard/resistanceShardCelestial.png';
import weaponIcon from '../../../../../../assets/item/pillarShard/resistanceShardWeapon.png';

export const resistanceShard: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip:
    'Grants <num>10%</num> <name>Resistance</name> and <name>Boost</name> to either <name>Blood</name>, <name>Blossom</name>, <name>Celestial</name>, <name>Cloud</name>, <name>Fist</name>, or <name>Weapon</name> when activated. The stat affected can be chosen when it is placed.',
  inputs: {
    bottom: 5,
  },
  delveRoomConfig: eliteRoom(crystallineShellPool.id),
  name: 'Internal Resistance Shard',
  displayName: tr('Origin Attunement Shard'),
  variants: [
    {
      title: 'Blood',
      displayName: tr('Blood', {}, 'element'),
      icon: bloodIcon,
      combatBuffs: [
        {
          buff: {
            name: 'Origin (Blood)',
            icon: bloodIcon,
            canStack: true,
            stats: {
              bloodResistance: {
                value: 10,
                stat: undefined,
                scaling: 'stacks',
              },
              bloodBoost: {
                value: 10,
                stat: undefined,
                scaling: 'stacks',
              },
            },
            stacks: 1,
          },
          buffStacks: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
    {
      title: 'Blossom',
      displayName: tr('Blossom', {}, 'element'),
      icon: blossomIcon,
      combatBuffs: [
        {
          buff: {
            name: 'Origin (Blossom)',
            icon: blossomIcon,
            canStack: true,
            stats: {
              blossomResistance: {
                value: 10,
                stat: undefined,
                scaling: 'stacks',
              },
              blossomBoost: {
                value: 10,
                stat: undefined,
                scaling: 'stacks',
              },
            },
            stacks: 1,
          },
          buffStacks: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
    {
      title: 'Celestial',
      displayName: tr('Celestial', {}, 'element'),
      icon: celestialIcon,
      combatBuffs: [
        {
          buff: {
            name: 'Origin (Celestial)',
            icon: celestialIcon,
            canStack: true,
            stats: {
              celestialResistance: {
                value: 10,
                stat: undefined,
                scaling: 'stacks',
              },
              celestialBoost: {
                value: 10,
                stat: undefined,
                scaling: 'stacks',
              },
            },
            stacks: 1,
          },
          buffStacks: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
    {
      title: 'Cloud',
      displayName: tr('Cloud', {}, 'element'),
      icon: cloudIcon,
      combatBuffs: [
        {
          buff: {
            name: 'Origin (Cloud)',
            icon: cloudIcon,
            canStack: true,
            stats: {
              cloudResistance: {
                value: 10,
                stat: undefined,
                scaling: 'stacks',
              },
              cloudBoost: {
                value: 10,
                stat: undefined,
                scaling: 'stacks',
              },
            },
            stacks: 1,
          },
          buffStacks: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
    {
      title: 'Fist',
      displayName: tr('Fist', {}, 'element'),
      icon: fistIcon,
      combatBuffs: [
        {
          buff: {
            name: 'Origin (Fist)',
            icon: fistIcon,
            canStack: true,
            stats: {
              fistResistance: {
                value: 10,
                stat: undefined,
                scaling: 'stacks',
              },
              fistBoost: {
                value: 10,
                stat: undefined,
                scaling: 'stacks',
              },
            },
            stacks: 1,
          },
          buffStacks: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
    {
      title: 'Weapon',
      displayName: tr('Weapon', {}, 'element'),
      icon: weaponIcon,
      combatBuffs: [
        {
          buff: {
            name: 'Origin (Weapon)',
            icon: weaponIcon,
            canStack: true,
            stats: {
              weaponResistance: {
                value: 10,
                stat: undefined,
                scaling: 'stacks',
              },
              weaponBoost: {
                value: 10,
                stat: undefined,
                scaling: 'stacks',
              },
            },
            stacks: 1,
          },
          buffStacks: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  maxInstances: 3,
  stability: -10,
  description:
    'There has always been a strangeness to the 6 technique schools. Why exactly do the beasts that roam the world contain shards of knowledge? How did the progenitors bring them into being? And why is it that as the beasts grow more in power, more in tune with the world, do they use more and more of true aspected techniques?',
  icon: weaponIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};
