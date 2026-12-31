import { CharacterRelationshipDefinition } from '../../../../types/character';
import { lingxiGianName } from '../lingxiGianFlags';
import { lingxiGianDualCultivationTraits } from './dualCultivationTraits';

export const lingxiGianBoundAgain: CharacterRelationshipDefinition = {
  relationshipCategory: 'Intimate',
  requiredApproval: 25,
  name: 'Bound Again',
  tooltip:
    'You lost her once and earned her back. The bond between you was broken, rebuilt, and holds stronger for the mending.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'smiling',
        text: `"You need only ask." The corner of her mouth lifts. "I was waiting."`,
      },
    ],
    duration: 6,
    buff: {
      canStack: false,
      stats: {
        maxtoxicity: {
          value: 0.21,
          scalesWithCharisma: true,
          stat: 'maxtoxicity',
        },
        pillsPerRound: {
          value: 1,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.252,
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
    cooldown: 3,
    dissolveParty: [
      {
        kind: 'speech',
        character: lingxiGianName,
        text: `"I have my own work to see to. But I will find you when it is done."`,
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
        text: `Lingxi sets her work aside and turns to you. The composure holds for a moment, then her gaze drops to your mouth. "I have been trying to focus for the last hour." The corner of her mouth lifts. "You are making that impossible."`,
      },
    ],
    success: [
      {
        kind: 'qi',
        amount: 'maxqi * 0.4',
      },
      {
        kind: 'approval',
        character: lingxiGianName,
        amount: '1',
      },
      {
        kind: 'text',
        text: `You close the distance and her breath catches before you even touch her. She is still under your hands at first, precise and controlled, and then the control slips and her back arches and her fingers curl into the fabric beneath her.`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'blushing',
        text: `Her eyes are closed and her head is turned to the side, throat bared. "I cannot-" Her breath hitches. "Do not stop. Please."`,
      },
    ],
    failure: [
      {
        kind: 'text',
        text: `Your elbow catches a side table and something ceramic hits the floor. The sound is sharp in the quiet room.`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'blushing',
        text: `Lingxi flinches at the sound, then settles back against you. "It was not important." Her eyes are half-closed. "Come back."`,
      },
    ],
  },
};
