import { CharacterRelationshipDefinition } from '../../../../types/character';
import { fallingStarObservatoryName } from '../../../locations/locationNames';
import { aeiMaName } from '../aeiMaFlags';

export const aeiMaBloodSibling: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 25,
  name: 'Blood Sibling',
  tooltip:
    'Aei Ma trusts you completely. You are the person she fights beside, plans with, and does not have to explain herself to.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Let's go. No one else I'd rather have at my back."`,
      },
    ],
    duration: 6,
    buff: {
      canStack: false,
      stats: {
        critchance: {
          value: 14,
          scalesWithCharisma: true,
          stat: undefined,
        },
        critmultiplier: {
          value: 14,
          scalesWithCharisma: true,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.245,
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
    cooldown: 3,
    supportsJoiningParty: true,
    dissolveParty: [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Until next time, {brother/sister}."`,
      },
    ],
  },
  progressionEvent: {
    name: 'The Sealed Gallery',
    tooltip:
      'Aei Ma has found a sealed passage beneath the Falling Star Observatory. She wants you there when she opens it.',
    locationOverride: fallingStarObservatoryName,
    event: [
      {
        kind: 'text',
        text: 'Aei Ma is on her hands and knees at the base of the observatory foundation, scraping dirt away from a stone seam with a belt knife. Her red hair is tied back with a strip of cloth and her knuckles are scraped raw. A section of the foundation wall has been cleared to reveal carved characters running along the bottom edge, half-buried in packed earth.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"I've walked past this wall a dozen times. Never looked down." She sits back on her heels and grins up at you. "The carvings describe a gallery beneath the foundation. Sealed when the observatory was built over it." She taps the seam with the knife. "This is the door."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"How do we open it?"`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'serious',
                text: `"The inscription says it responds to qi channelled along the seam. I tried alone." She holds up her scraped hands. "It needs two points of input, one at each end. That's where you come in."`,
              },
            ],
          },
          {
            text: `"What's inside?"`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'smiling',
                text: `"That's the whole point. Nobody knows." Her grin widens. "The inscription just says 'gallery.' Could be anything. Could be nothing. Could be glimmerstone again." She laughs. "Only one way to find out."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: 'You kneel at opposite ends of the seam. The stone is cold under your palms. When you both channel qi into the carved grooves, the lines glow faintly and the seam splits apart with a grinding sound, revealing a narrow staircase descending into the dark. Air rushes up from below, dry and old, carrying the mineral smell of deep stone.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `Aei Ma is already on the first step, pulling a light stone from her pack. "Come on."`,
      },
      {
        kind: 'text',
        text: 'The stairs open into a long, low chamber cut from bedrock. The walls are covered in painted panels, each one showing a different landscape seen from above: mountain ranges, river systems, coastlines, all rendered in pigments that still hold their colour after centuries underground. Aei Ma holds the light stone up and the painted land stretches away in both directions, a continuous panorama wrapping the entire gallery.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'thoughtful',
        text: `"These are maps." Aei Ma walks along the wall, the light moving with her, each panel coming alive as the glow reaches it. "Look at the detail. River branches, mountain passes, settlements marked with dots." She stops at a panel showing a coastline you do not recognize. "Some of these places aren't on any map I've seen."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Follow the panels deeper into the gallery.',
            children: [
              {
                kind: 'text',
                text: 'The panels continue for another thirty paces. The landscapes shift as you walk: grasslands give way to desert, desert to frozen coast, frozen coast to a chain of islands painted in green and copper. At the far end of the gallery, the last panel shows a view from an immense height, looking down through cloud cover at a landscape that curves at the edges.',
              },
            ],
          },
          {
            text: 'Examine the settlement markings.',
            children: [
              {
                kind: 'text',
                text: 'The dots are not uniform. Some are painted in red, some in white, and a few in gold. The gold ones are clustered near mountain peaks and high ridges. You count seven of them across all the panels.',
              },
              {
                kind: 'speech',
                character: aeiMaName,
                text: `Aei Ma traces the gold dots with her finger. "Observatories. Or something like them. Positions with a clear view of the sky." She counts them twice. "Seven that we can see. Some of these are in places I've never heard of."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"Whoever painted these could see the whole world. Not just Linghe, not just the mountains." Aei Ma stands in the middle of the gallery and turns a slow circle, the light stone casting her shadow across painted continents. "There are places out there that nobody in any sect has ever set foot in."`,
      },
      {
        kind: 'text',
        text: 'She is quiet for a long time, turning the light stone in her hand as the painted landscapes glow around her.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'thoughtful',
        text: `"I used to think the sect was the whole world. Then I thought the mountains were." She looks at you. "This is bigger than I thought. All of it."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Where do you want to go first?"`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'laughing',
                text: `She laughs, the sound bouncing off the gallery walls. "Everywhere. Obviously." She turns back to the painted coastline. "But this one first. I want to know what's on that shore."`,
              },
            ],
          },
          {
            text: `"We'll need a bigger map."`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'smiling',
                text: `"We'll need a dozen maps. And supplies. And time." She grins at you. "Good thing I know someone who doesn't scare easy."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'progressRelationship',
        character: aeiMaName,
      },
      {
        kind: 'text',
        text: 'You climb back out of the gallery together as the sun drops behind the observatory. Aei Ma is sketching the panel layouts from memory in a notebook, marking the gold dots and the unfamiliar coastlines, already planning the route to the nearest one.',
      },
    ],
  },
};
