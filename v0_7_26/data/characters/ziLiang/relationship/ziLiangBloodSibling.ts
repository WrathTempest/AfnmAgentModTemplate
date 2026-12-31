import { CharacterRelationshipDefinition } from '../../../../types/character';
import { shouPlainsName } from '../../../locations/locationNames';
import { ziLiangName } from '../ziLiangFlags';

export const ziLiangBloodSibling: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 25,
  name: 'Blood Sibling',
  tooltip:
    'The deepest sworn bond. You and Zi Liang carry each other in every step you take, every person you help.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"Side by side, then. Let's show them what we can do."`,
      },
    ],
    duration: 6,
    buff: {
      canStack: false,
      stats: {
        power: {
          value: 0.31,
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
        intensity: { value: 0.12, scalesWithCharisma: true, stat: 'intensity' },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 3,
    supportsJoiningParty: true,
    dissolveParty: [
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"Until we meet again, {brother/sister}."`,
      },
    ],
  },
  progressionEvent: {
    name: 'What the Scrolls Cost',
    tooltip: 'Zi Liang has sent an urgent message. He needs you on the Shou Plains road.',
    locationOverride: shouPlainsName,
    event: [
      {
        kind: 'text',
        text: "You find Zi Liang kneeling in the grass at the edge of the road. A boy is lying beside him, fourteen at most, shaking hard. The skin along the boy's arms has gone grey-white where the meridians run, and Zi Liang has one hand flat on the boy's chest and the other pressing a soaked cloth to his neck.",
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'stern',
        text: `"Hold still. Stop trying to circulate." Zi Liang does not look up when you kneel beside him. "Press here. Both hands. Keep pressure on the upper meridian point."`,
      },
      {
        kind: 'text',
        text: "You press where he indicates. The boy's chest hitches under your palms.",
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'worried',
        text: `"He found one of my scrolls. A fragment from a teaching hall that got shut down two months ago." Zi Liang works with focused speed, his fingers tracing the disrupted qi channels. "He tried the breathing exercises on his own. Got the sequence wrong."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Talk me through what you need."`,
            children: [
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'stern',
                text: `"Hold that point steady. I need to redirect the flow back from his extremities toward the core."`,
              },
            ],
          },
          {
            text: 'Hold the meridian point and wait.',
            children: [],
          },
        ],
      },
      {
        kind: 'text',
        text: 'You hold the pressure while Zi Liang works. The qi under your hands shifts in stuttering pulses, fighting itself, until Zi Liang catches the current and pulls it back along the proper channels. It takes a long time. The boy stops shaking. Color comes back to his face. He falls asleep.',
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'weary',
        text: `"He'll live." Zi Liang sits back on his heels and wipes his hands on his knees. "The sequence he used was close. Close enough to start the flow, wrong enough to reverse the meridian pressure." He stares at the sleeping boy. "If I'd been an hour later he'd be dead."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"This isn't your fault."`,
            children: [
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'serious',
                text: `"The scroll is mine. The technique is mine. The hall got shut down because I pushed too hard and the local leader took offense." He does not look away from the boy. "So yeah. It is."`,
              },
            ],
          },
          {
            text: `"What do you want to do about it?"`,
            children: [
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'thoughtful',
                text: `He is quiet for a long time, watching the boy's chest rise and fall. "I want to make sure the next kid who finds a torn scroll on the road has someone close enough to get to him in time."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'thoughtful',
        text: `"I've been thinking about this for weeks. What it actually takes to do this work." He turns to face you. "I need someone who will carry it with me. Not help out, not visit when it's convenient. Carry it. The way family does."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I'm already carrying it."`,
            children: [
              {
                kind: 'text',
                text: 'He reaches for your wrist, not your hand, and presses his thumb where the pulse runs. He holds it there for a moment, then nods once.',
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"Soul siblings." He lets go of your wrist. "That's what this is now."`,
      },
      {
        kind: 'progressRelationship',
        character: ziLiangName,
      },
      {
        kind: 'text',
        text: "The boy wakes before sunset. Zi Liang walks him back toward the nearest village with one hand on the boy's shoulder, talking him through what went wrong in the breathing sequence. You follow behind and listen to him teach.",
      },
    ],
  },
};
