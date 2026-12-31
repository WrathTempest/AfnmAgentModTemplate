import { CharacterRelationshipDefinition } from '../../../../types/character';
import { liangTiaoVillageName } from '../../../locations/locationNames';
import { ziLiangName } from '../ziLiangFlags';
import { ziLiangDualCultivationTraits } from './dualCultivationTraits';

export const partner: CharacterRelationshipDefinition = {
  relationshipCategory: 'Intimate',
  requiredApproval: 5,
  name: 'Partner',
  tooltip: 'Your souls and paths have become one, united in purpose and love.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"Together?" His eyes light up with warmth. "Always."`,
      },
    ],
    duration: 'permanent',
    buff: {
      canStack: false,
      stats: {
        power: {
          value: 0.28,
          scalesWithCharisma: true,
          stat: 'power',
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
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
        intensity: { value: 0.11, scalesWithCharisma: true, stat: 'intensity' },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 3,
    supportsJoiningParty: true,
    expeditionRole: {
      role: 'surveyor',
      rarity: 'empowered',
    },
    dissolveParty: [
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"I need to help set up the new teaching hall. Come find me later?"`,
      },
    ],
  },
  progressionEvent: {
    name: 'Hearts United',
    tooltip: 'Zi Liang has news. He is waiting for you at the teaching hall in Liang Tiao.',
    locationOverride: liangTiaoVillageName,
    event: [
      {
        kind: 'location',
        location: liangTiaoVillageName,
      },
      {
        kind: 'text',
        text: "The teaching hall in Liang Tiao has changed since you last saw it. The walls are covered in scrolls showing Zi Liang's breathing technique, annotated in a dozen different hands. Children's practice drawings of qi circulation are pinned up beside formal diagrams. Lanterns hang from the rafters, still warm.",
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `Zi Liang is standing by the far wall, holding a letter. His hands are shaking. "Three more villages have opened teaching halls. Twenty students have passed through their first breakthrough safely." He holds up the letter. "And the Nine Mountain Sect has agreed to review our methods."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"They're finally listening."`,
            children: [
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'startled',
                text: `"They are." He sets the letter down on the table and walks toward you. "They actually are."`,
              },
            ],
          },
          {
            text: `"You earned this."`,
            children: [
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'smiling',
                text: `"We earned this." He sets the letter down and reaches for your hands. "Every part of it."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'serious',
        text: `"My father never got to see any of this." His grip tightens on your hands. "But you did. You were here for every part of it."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Pull him close.',
            children: [
              {
                kind: 'text',
                text: 'He leans into you. His pulse is hammering under your fingertips where your hands rest against his wrists.',
              },
            ],
          },
          {
            text: 'Kiss him.',
            children: [
              {
                kind: 'text',
                text: 'His hand finds the back of your neck and pulls you in closer. When you break apart his eyes are bright and his breathing is unsteady.',
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'blushing',
        text: `"I don't want to do any of this without you." He presses his forehead against yours. "Not one day of it."`,
      },
      {
        kind: 'dualCultivation',
        character: ziLiangName,
        success: [
          {
            kind: 'qi',
            amount: 'maxqi * 0.4',
          },
          {
            kind: 'text',
            text: 'He pulls you down beside him and the lantern light catches the flush spreading up his neck. His hands are shaking when they find the front of your robe.',
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'blushing',
            text: `His mouth presses against your collarbone, breathing hard. "I've wanted this since the shrine."`,
          },
        ],
        failure: [
          {
            kind: 'text',
            text: 'A knock at the door startles you apart. A frozen moment, then you both break into breathless laughter.',
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'blushing',
            text: `"Somewhere more private next time." He pulls you close again. "And there will be a next time."`,
          },
        ],
        traits: ziLiangDualCultivationTraits,
      },
      {
        kind: 'progressRelationship',
        character: ziLiangName,
      },
      {
        kind: 'text',
        text: 'Later, you lie side by side in the quiet hall, the lantern light shifting across the scroll-covered walls. Zi Liang traces the qi flow diagram on the nearest scroll with one idle finger, then traces the same pattern along your arm.',
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'flushed',
        text: `Zi Liang's hand finds the crook of your elbow. "Don't move yet. Five more minutes."`,
      },
      {
        kind: 'text',
        text: 'Tomorrow the work begins again, the long roads between villages, the skeptics, the next batch of students, but his shoulder is warm against yours and the morning is still hours away.',
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"Stay? I want to show you the sunrise from here."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Stay.',
            children: [
              {
                kind: 'text',
                text: 'He settles against you, and his breathing slows until it matches yours.',
              },
            ],
          },
        ],
      },
    ],
  },
};
