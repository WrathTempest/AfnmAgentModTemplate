import { CharacterRelationshipDefinition } from '../../../../types/character';
import { aeiMaName } from '../aeiMaFlags';
import { aeiMaDualCultivationTraits } from './dualCultivationTraits';
import { gaoyuPlateauName } from '../../../locations/locationNames';

export const aeiMaDaoPartner: CharacterRelationshipDefinition = {
  relationshipCategory: 'Intimate',
  requiredApproval: 25,
  name: 'Dao Partner',
  tooltip:
    'Your souls are bound together in an unbreakable bond, your paths forever intertwined. Together you face any challenge with fierce joy.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `A wild grin breaks across Aei Ma's face. "Finally! Let's show them what we can do together."`,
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
        qiCostReduction: { value: 10, scalesWithCharisma: true, stat: undefined },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 2,
    supportsJoiningParty: true,
    expeditionRole: {
      role: 'fighter',
      rarity: 'resplendent',
    },
    dissolveParty: [
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"That was incredible! Find me again when you want to raise more hell."`,
      },
    ],
  },
  progressionEvent: {
    name: 'Higher Ground',
    tooltip:
      'Aei Ma wants to show you something on the Gaoyu Plateau. She has been up there since dawn.',
    locationOverride: gaoyuPlateauName,
    event: [
      {
        kind: 'text',
        text: 'The trail above the treeline ends at a flat shelf of rock where the wind hits hard enough to press your robe flat against your body. Aei Ma is sitting at the far edge with her legs dangling over a sheer drop, her red hair loose and snapping in the gale. A clay flask sits beside her on the stone.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Took you long enough." She holds up the flask without turning. "Sit down. Drink."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Take the flask and sit.',
            children: [
              {
                kind: 'text',
                text: 'The liquor is harsh and burns all the way down. The view from the shelf drops away into cloud on three sides, and the wind pulls at everything that is not pinned down.',
              },
            ],
          },
          {
            text: `"How long have you been up here?"`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'thoughtful',
                text: `"Since dawn." She takes a pull from the flask. "I like it up here before the wind gets civilized."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'thoughtful',
        text: `"I used to come up here alone. When I was angry, or when I couldn't sleep, or when I needed to hit something and there was nothing left to hit." She sets the flask on the rock between you. "Nobody comes up this far. That's the point."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'blushing',
        text: `Aei Ma sets the flask down and turns to face you, one knee drawn up. "I never brought anyone up here before. You're the first."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"What changed?"`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'sensuous',
                text: `"You don't try to slow me down. You don't flinch." She grins. "And you keep up."`,
              },
            ],
          },
          {
            text: 'Move closer to her.',
            children: [
              { kind: 'pose', character: aeiMaName, pose: 'smiling' },
              {
                kind: 'text',
                text: 'Her grin breaks wide when you close the distance. The wind batters at your backs.',
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `Aei Ma hooks a finger through your collar and pulls you toward her. "I brought you up here because I wanted you to see it. The place I go when I'm at my worst." Her grip tightens on your collar. "And you're still here."`,
      },
      {
        kind: 'dualCultivation',
        character: aeiMaName,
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
            text: 'She drags you down onto the bare rock and the cold stone bites at exposed skin and neither of you cares. The wind cuts across the shelf and her laugh is sharp against your throat when you gasp at the chill.',
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'blushing',
            text: `Aei Ma's teeth find your shoulder, her nails dug into your back, breathing hard. "There. Right there. Don't you dare stop."`,
          },
        ],
        failure: [
          {
            kind: 'text',
            text: 'A gust of wind hits the shelf hard enough to roll you both sideways. Your hip cracks against bare rock and the pain cuts through everything.',
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'blushing',
            text: `Aei Ma laughs, already pulling you back. "Ow. Okay. Maybe not this close to the edge." She drags you toward the lee side of the shelf. "Over here. Less wind. More you."`,
          },
        ],
        traits: aeiMaDualCultivationTraits,
      },
      {
        kind: 'progressRelationship',
        character: aeiMaName,
      },
      {
        kind: 'text',
        text: 'Aei Ma is lying on her back on the bare rock, her head on your arm, watching the sky. The wind has dropped to something survivable. Goosebumps stand out along her arms and she has not moved to get dressed.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'blushing',
        text: `"This spot is ours now." She tilts her head to look at you. "Next time I come up here, you're coming with me."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Try and stop me."`,
            children: [
              { kind: 'pose', character: aeiMaName, pose: 'smiling' },
              {
                kind: 'text',
                text: 'Her grin sharpens and she pulls your arm tighter around her. The wind picks up again and the plateau stretches out below, vast and empty.',
              },
            ],
          },
        ],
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
        text: `Aei Ma hooks her fingers into your collar and pulls you down to her. "Get over here."`,
      },
    ],
    success: [
      {
        kind: 'qi',
        amount: 'maxqi * 0.4',
      },
      {
        kind: 'approval',
        character: aeiMaName,
        amount: '1',
      },
      {
        kind: 'text',
        text: 'She is all heat and urgency, her nails raking down your back, her laugh sharp against your throat when you gasp.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'blushing',
        text: `Aei Ma bites your shoulder, breathing hard. "Again?"`,
      },
    ],
    failure: [
      {
        kind: 'text',
        text: 'She rolls you both sideways and you crack your elbow on something hard. The pain is immediate and sharp.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'blushing',
        text: `"Sorry." Aei Ma winces, already pulling you back. "My fault. Come here, I'll make it up to you."`,
      },
    ],
  },
};
