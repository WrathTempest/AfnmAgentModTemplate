import { PillarShardItem } from '../../../../../../types';
import { soulVisceraPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';
import { swarmRoom } from '../../../../../soulShardDelve/roomDefs/swarmRoom';
import iconAsset from '../../../../../../assets/item/pillarShard/BloodedHeartShard.png';

export const bloodedHeartShard: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip: `Grants one of the following effects during combat:
    <br/>
    <ul>
    <li>Gain up to <num>+200%</num> power depending on how low health is, gaining the maximum effect when health is empty.</li>
    <li>Gain up to <num>+50%</num> power depending on how high health is, gaining the maximum effect when health is full.</li>
    </ul>
    The effect can be chosen when it is placed.`,
  inputs: {
    bottom: 5,
  },
  delveRoomConfig: swarmRoom(soulVisceraPool.id),
  name: 'Blooded Heart Shard',
  variants: [
    {
      title: 'Low Health',
      icon: iconAsset,
      combatBuffs: [
        {
          buff: {
            name: 'Blooded Death Shard',
            icon: iconAsset,
            canStack: false,
            statsTooltip:
              'Power: Up to <num>+200%</num> power depending on how low health is, gaining the maximum effect when health is empty.',
            stats: {
              power: {
                value: 2,
                stat: 'power',
                eqn: '1 - (hp / maxhp)',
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
      title: 'High Health',
      icon: iconAsset,
      combatBuffs: [
        {
          buff: {
            name: 'Blooded Life Shard',
            icon: iconAsset,
            canStack: false,
            stats: {
              power: {
                value: 0.5,
                stat: 'power',
                eqn: 'hp / maxhp',
              },
            },
            stacks: 1,
            statsTooltip:
              'Power: Up to <num>+50%</num> power depending on how high health is, gaining the maximum effect when health is full.',
          },
          buffStacks: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stability: -20,
  maxInstances: 1,
  description:
    'The Jade Forest has long stood as one of the centers of cultivation in the world. It is said that here the first ascender, Ru Gong, awakened and harnessed the power of the land itself. Truly, few other places in the world contain the sheer density of natural treasures that could have allowed someone to ascend without the aids we now take for granted. This gem too is a testament to the riches lying there, mined from beneath the bows of the crystalline trees that give the forest its name.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};
