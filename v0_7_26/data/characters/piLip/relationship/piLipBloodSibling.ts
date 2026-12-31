import { CharacterRelationshipDefinition } from '../../../../types/character';
import { firstMountainName } from '../../../locations/locationNames';
import { piLipName } from '../piLipFlags';

export const piLipBloodSibling: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 25,
  name: 'Blood Sibling',
  tooltip:
    'You and Pi Lip have made an unbreakable oath. He would give his life for yours, and you for his.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: piLipName,
        text: `"Wherever you're going, I'm with you."`,
      },
    ],
    duration: 6,
    buff: {
      canStack: false,
      stats: {
        protection: {
          value: 21,
          scalesWithCharisma: true,
          stat: undefined,
        },
        barrierMitigation: {
          value: 4,
          scalesWithCharisma: true,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.105,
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
        intensity: { value: 0.09, scalesWithCharisma: true, stat: 'intensity' },
        control: { value: 0.09, scalesWithCharisma: true, stat: 'control' },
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
        character: piLipName,
        pose: 'smiling',
        text: `"Until next time, {brother/sister}."`,
      },
    ],
  },
  progressionEvent: {
    name: 'The Iron Promise',
    tooltip:
      'Pi Lip has asked you to meet him at the First Mountain at dusk. He says it is important.',
    locationOverride: firstMountainName,
    event: [
      {
        kind: 'text',
        text: 'The summit catches violet and gold from the sun sitting fat on the horizon. Pi Lip is waiting at the edge in a clean outer robe instead of his workshop apron, both talisman halves in one hand and a small knife turning slowly in the other.',
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'thoughtful',
        text: `"I've been thinking about the oath we made. Brothers in spirit, in purpose. But I want to make it something more permanent." He holds up the talisman halves. "Something the arrays can remember."`,
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'serious',
        text: `"A blood oath. Small cut each, pressed to the stone, the arrays absorb the resonance." He turns the knife over in his fingers. "No grand ceremony. No witnesses. Just us and the mountain."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Then let's do it."`,
            children: [
              { kind: 'pose', character: piLipName, pose: 'offering' },
              {
                kind: 'text',
                text: 'He nods and turns the knife handle-first toward you.',
              },
            ],
          },
          {
            text: `"You already have my word, Pi Lip."`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                text: `"I know. But I want the talisman to hold it too. Something that can't be forgotten or talked away."`,
              },
            ],
          },
        ],
      },
      { kind: 'pose', character: piLipName, pose: 'worried' },
      {
        kind: 'text',
        text: 'He makes the cut quickly and presses his thumb to the stone. You press yours beside it, and the arrays light up the moment the two impressions meet, a bright, steady pulse that fills the mountain air with the taste of copper and coming rain.',
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'serious',
        text: `"From this point, what I make is partly yours. What I know is yours to ask for. And if you're ever in a situation I can help with, I want you to come to me first. No pride, no distance."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"The same goes for you. Always."`,
            children: [],
          },
        ],
      },
      {
        kind: 'text',
        text: 'The sun drops below the horizon, and the talisman halves pulse once together before going still.',
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'smiling',
        text: `"I've never had a {brother/sister} before." He picks up his talisman half and turns it over in his fingers. "But I think this is what it's supposed to feel like."`,
      },
      {
        kind: 'progressRelationship',
        character: piLipName,
      },
      {
        kind: 'text',
        text: 'You descend the mountain together in the dark, the talisman halves glowing faintly through your robes, lighting the trail between you.',
      },
    ],
  },
};
