import { CharacterRelationshipDefinition } from '../../../../types/character';
import { beishiJiName } from '../beishiJiFlags';

export const swornSibling: CharacterRelationshipDefinition = {
  requiredApproval: 20,
  relationshipCategory: 'Friendly',
  name: 'Sworn Sibling',
  tooltip:
    'Your resolve to assist and defend her despite stacked odds has forged an unbreakable connection.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'laughing',
        text: `"Travel together? I thought you'd never ask!"`,
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'blushing',
        text: `"I'll make sure to stick to you like glue {forename}."`,
      },
    ],
    duration: 5,
    buff: {
      canStack: false,
      stats: {
        maxbarrier: {
          value: 0.12,
          scalesWithCharisma: true,
          stat: 'maxbarrier',
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'heal',
          amount: {
            value: 0.21,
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
        successChanceBonus: { value: 0.07, scalesWithCharisma: true, stat: undefined },
        itemEffectiveness: { value: 9, scalesWithCharisma: true, stat: undefined },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 3,
    dissolveParty: [
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'serious',
        text: `"If I'm gone too long, the city may revoke my position, so I must be heading back."`,
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'smiling',
        text: `"Until next time, {forename}. I had a blast."`,
      },
    ],
  },
  progressionEvent: {
    name: '',
    tooltip: '',
    event: [],
  },
};
