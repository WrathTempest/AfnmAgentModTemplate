import { CharacterRelationshipDefinition } from '../../../../types/character';
import { lingxiGianName } from '../lingxiGianFlags';

export const lingxiGianSoulSibling: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 25,
  name: 'Soul Sibling',
  tooltip:
    'The deepest bond two people can share without blood or love. Lingxi trusts you above anyone in her world.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: lingxiGianName,
        text: `"Together, then. I would have it no other way."`,
      },
    ],
    duration: 'permanent',
    buff: {
      canStack: false,
      stats: {
        maxtoxicity: {
          value: 0.21,
          scalesWithCharisma: true,
          stat: 'maxtoxicity',
        },
        pillsPerRound: {
          value: 2,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.231,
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
        control: { value: 0.14, scalesWithCharisma: true, stat: 'control' },
        pillsPerRound: { value: 1, stat: undefined },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    expeditionRole: {
      role: 'stabilizer',
      rarity: 'incandescent',
    },
    cooldown: 3,
    supportsJoiningParty: true,
    dissolveParty: [
      {
        kind: 'speech',
        character: lingxiGianName,
        text: `"Until next time, {brother/sister}."`,
      },
    ],
  },
};
