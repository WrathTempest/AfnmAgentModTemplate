import { CharacterRelationshipDefinition } from '../../../../types/character';
import { piLipName } from '../piLipFlags';

export const piLipSoulSibling: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 25,
  name: 'Soul Sibling',
  tooltip:
    'The deepest bond two people can share without blood or love. His work is yours, your road is his, and neither of you walks it alone.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: piLipName,
        text: `"Wherever you're going, I'm with you."`,
      },
    ],
    duration: 'permanent',
    buff: {
      canStack: false,
      stats: {
        protection: {
          value: 21,
          scalesWithCharisma: true,
          stat: undefined,
        },
        barrierMitigation: {
          value: 5,
          scalesWithCharisma: true,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.07,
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
        intensity: { value: 0.1, scalesWithCharisma: true, stat: 'intensity' },
        control: { value: 0.1, scalesWithCharisma: true, stat: 'control' },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    expeditionRole: {
      role: 'archaeologist',
      rarity: 'incandescent',
    },
    cooldown: 2,
    supportsJoiningParty: true,
    dissolveParty: [
      {
        kind: 'speech',
        character: piLipName,
        pose: 'smiling',
        text: `"Until next time, {brother/sister}."`,
      },
    ],
  },
};
