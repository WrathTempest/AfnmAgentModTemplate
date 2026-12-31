import { CharacterRelationshipDefinition } from '../../../../types';
import { shenHendaCityName, shenHendaLibraryName } from '../../../locations/locationNames';
import { lingxiGianName } from '../lingxiGianFlags';

export const lingxiGianTrueSibling: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 5,
  name: 'True Sibling',
  tooltip:
    'Lingxi Gian considers you her truest companion, someone she trusts above the politics of her house.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'offering',
        text: `"You have my support. Lead on."`,
      },
    ],
    duration: 5,
    buff: {
      canStack: false,
      stats: {
        maxtoxicity: {
          value: 0.14,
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
        control: { value: 0.1, scalesWithCharisma: true, stat: 'control' },
        pillsPerRound: { value: 1, stat: undefined },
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
        character: lingxiGianName,
        text: `"Until next time, {forename}."`,
      },
    ],
  },
  progressionEvent: {
    name: 'The Sealed Archive',
    tooltip:
      'Lingxi Gian needs access to a formation text her family will not give her. She has another idea.',
    locationOverride: shenHendaCityName,
    event: [
      {
        kind: 'text',
        text: 'Lingxi Gian is waiting outside the Lower City Archives when you arrive, arms folded, her expression set in the flat calm that means she is angry. A clerk is retreating back through the archive doors, walking fast.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'stern',
        text: `"My family's archivists have sealed the formation maintenance records. All of them. My father's order." Lightning flickers once across her knuckles before she closes her fist. "The texts I need to continue my research are sitting in a vault I am no longer permitted to enter."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Why would he seal them?"`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'sad',
                text: `"Because I was making progress, and progress means questions he does not want answered." She flicks her hair back. "If I demonstrate that the formations need active maintenance, it implies the family has been neglecting its duty. He cannot afford that politically."`,
              },
            ],
          },
          {
            text: `"Is there another copy?"`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'thoughtful',
                text: `Lingxi's expression shifts. "That is why I asked you here. The Gian archive is sealed, but the texts were compiled from older sources. The original records may still exist somewhere outside my family's control."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'thoughtful',
        text: `"The Lower City Archives hold texts from before the noble houses consolidated their collections. If the formation records were transcribed from an older source, there may be a reference here that predates my family's copies."`,
      },
      {
        kind: 'location',
        location: shenHendaLibraryName,
      },
      {
        kind: 'text',
        text: 'The archive interior is cool and dim, shelves of bound tablets and scrolls running floor to ceiling. Lingxi moves through the catalogue system with the efficiency of someone who has done this before, pulling index tablets and scanning them one after another, replacing each one precisely before taking the next.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'offering',
        text: `"Here." She holds up an index tablet. "A survey of anchor point locations compiled three hundred years before the Gian family took custody of the formation records. Referenced as a source in two later works, both of which are in the sealed vault." She turns the tablet over. "But this one is filed under municipal infrastructure. My father's seal does not reach it."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Help her locate the referenced text.',
            children: [
              {
                kind: 'text',
                text: 'You split the search between two sections of the archive. The filing system is old and inconsistent, with tablets shelved by date in some rows and by subject in others. You find it twenty minutes later in a stack of municipal engineering records, wedged between a water channel survey and a tax assessment.',
              },
            ],
          },
        ],
      },
      { kind: 'pose', character: lingxiGianName, pose: 'examining' },
      {
        kind: 'text',
        text: 'The text is a thin sheaf of pressed bamboo slips, brittle with age, bound in cord that crumbles when Lingxi unties it. She lays the slips out on a reading table, her hands careful and precise, and begins scanning the contents.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'examining',
        text: `"Anchor point locations, resonance frequencies, maintenance intervals." Lingxi reads quickly, her finger tracing down each slip. "This is older than the Gian copies. Some of these anchor points are listed at coordinates my family's records do not include."`,
      },
      {
        kind: 'text',
        text: 'She counts under her breath, her finger moving down each slip until it stops at a section near the end.',
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'startled',
        text: `"Thirty-one anchor points." She looks up at you. "My family's records list twenty-three. There are eight points in this survey that were dropped from later copies." She sits back. "Eight anchor points that nobody has been maintaining, because nobody knew they existed."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"That could explain the degradation pattern."`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'thoughtful',
                text: `"It would explain exactly the degradation pattern." For a moment, something close to excitement shows through her composure. "If those eight points are still intact, restoring them could stabilize sections of the formation that I assumed were beyond repair."`,
              },
            ],
          },
          {
            text: `"Your father cannot seal a text he does not know about."`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'smug',
                text: `The corner of Lingxi's mouth twitches. "No. He cannot." She begins copying the coordinates onto a fresh tablet with quick, precise strokes. "And by the time he learns of this, I intend to have already visited the first three."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'progressRelationship',
        character: lingxiGianName,
      },
      {
        kind: 'text',
        text: 'She finishes the copy and returns the original bamboo slips to their shelf, placing them back between the water survey and the tax record where they have sat undisturbed for centuries. You leave the archive together into the afternoon light. Lingxi is already studying the coordinate list, marking the three closest anchor points with small, decisive circles.',
      },
    ],
  },
};
