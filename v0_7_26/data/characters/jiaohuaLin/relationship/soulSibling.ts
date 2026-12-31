import { CharacterRelationshipDefinition } from '../../../../types';
import { jiaohuaLinName } from '../jiaohuaLinFlags';

export const soulSibling: CharacterRelationshipDefinition = {
  requiredApproval: 25,
  relationshipCategory: 'Friendly',
  name: 'Soul Sibling',
  tooltip:
    'Jiaohua Lin trusts you above her family, her helpers, and every courtier in Shen Henda City. Whatever comes next, you face it together.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `"Oh, wonderful! Come, come." She hooks her arm through yours and pulls you along. "I have been wanting to get out of that compound all week."`,
      },
    ],
    duration: 'permanent',
    buff: {
      canStack: false,
      stats: {
        bloodBoost: {
          value: 21,
          scalesWithCharisma: true,
          stat: undefined,
        },
        blossomBoost: {
          value: 21,
          scalesWithCharisma: true,
          stat: undefined,
        },
        celestialBoost: {
          value: 21,
          scalesWithCharisma: true,
          stat: undefined,
        },
        cloudBoost: {
          value: 21,
          scalesWithCharisma: true,
          stat: undefined,
        },
        fistBoost: {
          value: 21,
          scalesWithCharisma: true,
          stat: undefined,
        },
        weaponBoost: {
          value: 21,
          scalesWithCharisma: true,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.245,
            scalesWithCharisma: true,
            stat: 'power',
          },
        },
      ],
      stacks: 1,
    },
    craftingBuff: {
      canStack: false,
      stats: {
        stabilityCostReduction: { value: 11, scalesWithCharisma: true, stat: undefined },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    expeditionRole: {
      role: 'qiflow',
      rarity: 'incandescent',
    },
    cooldown: 2,
    supportsJoiningParty: true,
    dissolveParty: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smug',
        text: `"Off you go, {forename}. Do not keep me waiting too long, or I will come find you myself."`,
      },
    ],
  },
};
