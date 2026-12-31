import { CharacterRelationshipDefinition } from '../../../../types/character';
import { aeiMaName } from '../aeiMaFlags';

export const aeiMaSoulSibling: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 25,
  name: 'Soul Sibling',
  tooltip:
    'The deepest bond two people can share without blood or love. Wherever the road leads, you walk it together.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Let's go. No one else I'd rather have at my back."`,
      },
    ],
    duration: 'permanent',
    buff: {
      canStack: false,
      stats: {
        critchance: {
          value: 12,
          scalesWithCharisma: true,
          stat: undefined,
        },
        critmultiplier: {
          value: 17,
          scalesWithCharisma: true,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.28,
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
        qiCostReduction: { value: 11, scalesWithCharisma: true, stat: undefined },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    expeditionRole: {
      role: 'fighter',
      rarity: 'incandescent',
    },
    cooldown: 2,
    supportsJoiningParty: true,
    dissolveParty: [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Until next time, {brother/sister}."`,
      },
    ],
  },
};
