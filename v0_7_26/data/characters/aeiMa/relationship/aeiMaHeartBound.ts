import { CharacterRelationshipDefinition } from '../../../../types/character';
import { aeiMaName } from '../aeiMaFlags';
import { aeiMaDualCultivationTraits } from './dualCultivationTraits';

export const aeiMaHeartBound: CharacterRelationshipDefinition = {
  relationshipCategory: 'Intimate',
  requiredApproval: 25,
  name: 'Heart Bound',
  tooltip:
    'You and Aei Ma are bound at the heart. No distance, no realm, no force in the world can separate what you have made together.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"You and me against the world? Always."`,
      },
    ],
    duration: 'permanent',
    buff: {
      canStack: false,
      stats: {
        critchance: {
          value: 14,
          scalesWithCharisma: true,
          stat: undefined,
        },
        critmultiplier: {
          value: 19,
          scalesWithCharisma: true,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.315,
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
        text: `"I'll be back before you know it. Try not to miss me too much."`,
      },
    ],
  },
  dualCultivation: {
    condition: '1',
    traits: aeiMaDualCultivationTraits,
    intro: [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'blushing',
        text: `Aei Ma catches your hand and pulls you close, her grin sharp and warm at once. "I can feel your qi from across the room. Get over here."`,
      },
    ],
    success: [
      {
        kind: 'qi',
        amount: 'maxqi * 0.5',
      },
      {
        kind: 'approval',
        character: aeiMaName,
        amount: '1',
      },
      {
        kind: 'text',
        text: 'Her hands know where to go. Yours know where she wants them. The familiarity makes it sharper, her breath catching at the spots you have mapped by now, her teeth against your collarbone when you find the right angle.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'blushing',
        text: `She pins your wrist above your head, breathing hard. "You're getting better at this."`,
      },
    ],
    failure: [
      {
        kind: 'text',
        text: 'You crack your elbow on the wall behind you and she snorts against your neck, the moment dissolving into laughter.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'blushing',
        text: `"Your fault." She pulls you away from the wall by the front of your robe. "Over here. More room."`,
      },
    ],
  },
};
