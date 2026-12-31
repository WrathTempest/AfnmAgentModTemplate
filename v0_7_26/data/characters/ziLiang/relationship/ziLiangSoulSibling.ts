import { CharacterRelationshipDefinition } from '../../../../types/character';
import { ziLiangName } from '../ziLiangFlags';

export const ziLiangSoulSibling: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 25,
  name: 'Soul Sibling',
  tooltip:
    'The deepest bond two people can share without blood or love. You carry each other in every step, every fight, every person you help.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"Side by side, then. Let's show them what we can do."`,
      },
    ],
    duration: 'permanent',
    buff: {
      canStack: false,
      stats: {
        power: {
          value: 0.31,
          scalesWithCharisma: true,
          stat: 'power',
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
        intensity: { value: 0.14, scalesWithCharisma: true, stat: 'intensity' },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    expeditionRole: {
      role: 'surveyor',
      rarity: 'incandescent',
    },
    cooldown: 2,
    supportsJoiningParty: true,
    dissolveParty: [
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"Until we meet again, {brother/sister}."`,
      },
    ],
  },
};
