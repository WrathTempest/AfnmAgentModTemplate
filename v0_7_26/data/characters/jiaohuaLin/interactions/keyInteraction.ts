import { VpnKey } from '@mui/icons-material';
import { CustomCharacterInteractionBlock } from '../../../../types/character';
import { jiaohuaLinKeyMonth, jiaohuaLinName } from '../jiaohuaLinFlags';
import { linKeyIV, linKeyV, linKeyVI } from '../../../mysticalRegion/keys/linKey';

export const keyInteraction: CustomCharacterInteractionBlock = {
  condition: '1',
  name: 'Get a twisted key',
  tooltip: 'Collect a twisted key that allows access to the depths of a Mystical Region.',
  icon: VpnKey,
  cooldown: 2,
  interaction: {
    condition: `month >= ${jiaohuaLinKeyMonth}`,
    event: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `Jiaohua greets you with a warm smile as you approach. "So, looking to try your luck in the unexplored depths of my ancestor's inheritance? Good. Here you go."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `Take the key to the <rlm>Life Flourishing</rlm> depths.`,
            showCondition:
              'realm <= lifeFlourishing && max(realm, contentRealmOverride) >= lifeFlourishing',
            children: [
              {
                kind: 'addItem',
                item: {
                  name: linKeyVI.name,
                },
                amount: '1',
              },
            ],
          },
          {
            text: `Take the key to the <rlm>Pillar Creation</rlm> depths.`,
            showCondition:
              'realm <= pillarCreation && max(realm, contentRealmOverride) >= pillarCreation',
            children: [
              {
                kind: 'addItem',
                item: {
                  name: linKeyV.name,
                },
                amount: '1',
              },
            ],
          },
          {
            text: `Take the key to the <rlm>Core Formation</rlm> depths.`,
            showCondition: 'realm <= coreFormation',
            children: [
              {
                kind: 'addItem',
                item: {
                  name: linKeyIV.name,
                },
                amount: '1',
              },
            ],
          },
        ],
      },
      {
        kind: 'flag',
        flag: jiaohuaLinKeyMonth,
        value: 'month + 2',
        global: true,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'thoughtful',
        text: `"This key will let you break through the borders that constrain a region and explore the depths beyond. Bring me the shards of the inheritance you find in there, and maybe together we can figure out what it all means!"`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `"Good luck, {forename}. See you soon!"`,
      },
    ],
  },
};
