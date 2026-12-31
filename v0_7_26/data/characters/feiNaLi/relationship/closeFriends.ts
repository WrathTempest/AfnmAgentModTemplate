import { CharacterRelationshipDefinition } from '../../../../types/character';
import { feiNaLiName } from '../feiNaLiFlags';

export const closeFriends: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 15,
  name: 'Close Friends',
  tooltip:
    'Holds together better with you near, and says so plainly. She travels at your side and will work a thread of true life into your gear.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: feiNaLiName,
        pose: 'smiling',
        text: `"You came to fetch me yourself. Good." She's already reaching for her thread. "I hold together better with you near. Let's go."`,
      },
      {
        kind: 'speech',
        character: feiNaLiName,
        text: `"Whatever the road throws at us, I'll mend what I can and learn the rest. Lead on, {forename}."`,
      },
    ],
    duration: 4,
    buff: {
      canStack: false,
      stats: {
        protection: {
          value: 11,
          scalesWithCharisma: true,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'heal',
          amount: {
            value: 0.14,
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
        stabilityCostReduction: { value: 5, scalesWithCharisma: true, stat: undefined },
      },
      effects: [
        {
          kind: 'pool',
          amount: {
            value: 0.7,
            scalesWithCharisma: true,
            stat: undefined,
          },
        },
      ],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 3,
    supportsJoiningParty: false,
    dissolveParty: [
      {
        kind: 'speech',
        character: feiNaLiName,
        pose: 'smiling',
        text: `"I'll stay here a while. I've got work to do with my own hands, and I can hold steady through it now, even on my own." She smiles. "You did that. Strange thing to say, but I'll take it."`,
      },
      {
        kind: 'speech',
        character: feiNaLiName,
        pose: 'smiling',
        text: `"Come back soon, {forename}. You always know where to find me."`,
      },
    ],
  },
};
