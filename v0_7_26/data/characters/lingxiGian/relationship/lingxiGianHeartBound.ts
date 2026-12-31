import { CharacterRelationshipDefinition } from '../../../../types/character';
import { lingxiGianName } from '../lingxiGianFlags';
import { lingxiGianDualCultivationTraits } from './dualCultivationTraits';

export const lingxiGianHeartBound: CharacterRelationshipDefinition = {
  relationshipCategory: 'Intimate',
  requiredApproval: 25,
  name: 'Heart Bound',
  tooltip:
    'You and Lingxi Gian are bound at the heart. She chose you over her house, her name, and every expectation that came with them.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'smiling',
        text: `"You need only ask." The corner of her mouth lifts. "I was waiting."`,
      },
    ],
    duration: 'permanent',
    buff: {
      canStack: false,
      stats: {
        maxtoxicity: {
          value: 0.24,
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
            value: 0.266,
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
    cooldown: 2,
    supportsJoiningParty: true,
    dissolveParty: [
      {
        kind: 'speech',
        character: lingxiGianName,
        text: `"The formations require my attention. But I will return to you. I always do."`,
      },
    ],
  },
  dualCultivation: {
    condition: '1',
    traits: lingxiGianDualCultivationTraits,
    intro: [
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'blushing',
        text: `Lingxi sets her work aside and turns to you. The composure is already gone. "I have been trying to focus for the last hour." The corner of her mouth lifts. "You are making that impossible."`,
      },
    ],
    success: [
      {
        kind: 'qi',
        amount: 'maxqi * 0.5',
      },
      {
        kind: 'approval',
        character: lingxiGianName,
        amount: '1',
      },
      {
        kind: 'text',
        text: 'You push her back against the cushions and the last of her composure dissolves. Her skin is warm under your hands, and the faint smell of ozone clings to her hair. Her breath comes in short, sharp gasps and her fingers curl into the fabric beneath her.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'blushing',
        text: `Her eyes are closed, her head turned to the side, throat bared. "I cannot-" A shaky breath. "Do not stop. Please."`,
      },
    ],
    failure: [
      {
        kind: 'text',
        text: 'A static discharge snaps between you hard enough to sting. You both flinch and Lingxi draws back with a sharp breath.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'blushing',
        text: `Lingxi leans into you, her forehead against your chest. "My fault. Too much in my head." Her voice drops. "Help me stop thinking."`,
      },
    ],
  },
};
