import { CharacterRelationshipDefinition } from '../../../../types/character';
import { starDrapedPeakName } from '../../../locations/locationNames';
import { aeiMaName } from '../aeiMaFlags';

export const aeiMaTrueSibling: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 5,
  name: 'True Sibling',
  tooltip:
    'Aei Ma considers you her truest companion, the one person she trusts to chase the unknown with her.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `Aei Ma grins fiercely. "Ready to chase another star?"`,
      },
    ],
    duration: 5,
    buff: {
      canStack: false,
      stats: {
        critchance: {
          value: 10,
          scalesWithCharisma: true,
          stat: undefined,
        },
        critmultiplier: {
          value: 10,
          scalesWithCharisma: true,
          stat: undefined,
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
        qiCostReduction: { value: 8, scalesWithCharisma: true, stat: undefined },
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
        pose: 'laughing',
        text: `"That was intense! No one else fights like you do."`,
      },
    ],
  },
  progressionEvent: {
    name: "The Star Map's Proof",
    tooltip:
      'Aei Ma says she has found a match on the celestial map. She wants you there when she confirms it.',
    locationOverride: starDrapedPeakName,
    event: [
      {
        kind: 'text',
        text: 'Aei Ma is sitting cross-legged on the bare rock of the peak with the celestial scroll unrolled across her knees, weighed down at the corners with loose stones. She has drawn a series of markings in charcoal on the rock beside her, matching characters from the scroll to positions on the horizon.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"You see this cluster here?" She taps a grouping of old characters on the scroll. "I spent three months working out what these coordinates reference. They match a ridge on the far side of this peak, exactly."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"You want to go check it."`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'serious',
                text: `"I already scouted the approach yesterday. Took me four hours to find a route that doesn't go over a cliff." She rolls up the scroll. "Come on."`,
              },
            ],
          },
          {
            text: 'Look at the charcoal markings.',
            children: [
              {
                kind: 'text',
                text: 'The markings trace a line from three stars on the scroll to a notch in the ridge visible from where you sit. Aei Ma has drawn the same notch from two different angles, correcting for parallax.',
              },
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'smiling',
                text: `"Thorough, right? I learned that the hard way after the glimmerstone cave." She grins. "Come on."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: 'The route she found is a goat track along the western face, barely wide enough for one person at a time. Aei Ma moves fast, her red hair catching the wind where the rock falls away to nothing on the left side. She points out handholds as she goes without looking back, trusting you to keep pace.',
      },
      { kind: 'pose', character: aeiMaName, pose: 'thoughtful' },
      {
        kind: 'text',
        text: 'The notch in the ridge turns out to be the mouth of a shallow overhang, sheltered from the wind. The back wall is covered in carved lines, too regular to be natural. They are old enough that lichen has filled most of the grooves, but where Aei Ma scrapes it away with her thumbnail, the cuts are sharp and deep.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"These are observation records." Aei Ma traces a column of characters with her finger. "Dates, positions, intervals. Someone sat up here and tracked falling stars. For years, from the look of it."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Help her clear more of the lichen.',
            children: [
              {
                kind: 'text',
                text: 'You work along the wall together, scraping with belt knives and fingernails. The records extend further than either of you expected. Dozens of entries, each one a date and a set of coordinates, carved into the stone by someone with steady hands and a lot of patience.',
              },
            ],
          },
          {
            text: `"How old are these?"`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'thoughtful',
                text: `"Old. The dating system doesn't match anything I've seen in the sect vaults." She pulls more lichen free. "Which means it might predate the sect entirely."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Look at this." Aei Ma crouches at the bottom of the wall, where the last few entries are carved. "The intervals get shorter. See? Twelve years, then eight, then five, then three." She sits back on her heels. "Whatever was falling, it was falling more often."`,
      },
      {
        kind: 'text',
        text: 'The last entry on the wall is unfinished. The date is carved, but the coordinate column is empty. A horizontal line has been scored through the space where the numbers should be.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'worried',
        text: `"They stopped recording." She stares at the scored line. "Either they left, or the last one landed close enough that they didn't get to finish."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"This is what the scroll was for. A guide to places like this."`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'thoughtful',
                text: `"A network of watchers, tracking the stars across the whole region." She pulls the scroll from her belt and holds it up against the wall. Two of the coordinate clusters align with entries on the stone. "There could be more sites like this. Other ridges, other records."`,
              },
            ],
          },
          {
            text: `"The intervals. They match the recent pattern."`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'serious',
                text: `Aei Ma goes still for a moment. "You're right. The stars have been falling faster in our lifetime too." She looks at the scored line again. "So this has happened before."`,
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
        text: 'She copies the wall entries onto the back of the scroll in quick, clean strokes, cross-referencing each one against the existing map. By the time she finishes, the sun has moved behind the ridge and the overhang is in shadow. You walk back along the goat track together, Aei Ma talking through the coordinate patterns and which peaks she wants to check next, the scroll tucked safely inside her coat.',
      },
    ],
  },
};
