import { Quest } from '../../../types/quest';
import {
  cloakOfShadows2,
  cloakOfShadows3,
  cloakOfShadows4,
  cloakOfShadows5,
  forbiddenTextsUnlocked,
} from '../questFlags';
import { shenHendaCityName, shenTianCourtName } from '../../locations/locationNames';
import { meiChenmaiMeetEvent } from './meiChenmaiMeetEvent';
import { meiChenmaiSecondMeetEvent } from './meiChenmaiSecondMeetEvent';

export const cloakOfShadows: Quest = {
  name: 'A Cloak of Shadows',
  description:
    'A mysterious note has directed you to what seems to be an underground organisation opposing the noble families.',
  category: 'side',
  steps: [
    {
      kind: 'event',
      completionCondition: cloakOfShadows2,
      hint: 'Go to the Chenmai Auction to meet the note giver.',
      event: {
        location: shenHendaCityName,
        steps: meiChenmaiMeetEvent,
      },
    },
    {
      kind: 'condition',
      completionCondition: cloakOfShadows3,
      hint: 'Await the next message from Mei Chenmai.',
    },
    {
      kind: 'condition',
      completionCondition: `${forbiddenTextsUnlocked} == 1`,
      hint: 'Look for a way to gain access to the deeper archives.',
    },
    {
      kind: 'event',
      hint: 'Use your archive access to investigate what the message mentioned.',
      completionCondition: cloakOfShadows4,
      event: {
        location: shenTianCourtName,
        steps: [
          {
            kind: 'text',
            text: "Moonlight cascades through crystal formations, painting silver paths across the Upper Archives' floating towers. Each spire holds countless texts suspended in shimmering barriers, their knowledge tantalizingly close yet utterly forbidden.",
          },
          {
            kind: 'text',
            text: 'As you approach the deepest section, light pulses through the formation arrays. Their patterns twist over the crystal towers as they whisper of incineration and souls torn apart for daring to trespass. The barriers part easily for you.',
          },
          {
            kind: 'text',
            text: 'Your heart pounds as you move deeper into sections most will never see. Whatever your mysterious contact wanted you to find, it lies somewhere in these jealously guarded depths.',
          },
          {
            kind: 'text',
            text: 'A familiar spine catches your eye, "Foundation Meridian Arts." The same text you struggled through as a mundane, memorizing its incomplete teachings until your eyes bled. Nostalgia tugs at your chest. You pull it from the shelf with reverent hands, expecting to revisit old frustrations. Instead, your breath catches in your throat.',
          },
          {
            kind: 'text',
            text: "This version is three times thicker than the one you learned from. Entire chapters you've never seen. Advanced meridian mapping. Qi deviation prevention techniques. Safety procedures that would have saved countless lives. And, on the center of its first page, a single damning word: 'SEALED'.",
          },
          {
            kind: 'text',
            text: 'Ice spreads through your veins as the implications hit. The public version, the one that left you fumbling blind through dangerous techniques, was deliberately incomplete.',
          },
          {
            kind: 'text',
            text: 'You pick up another volume, a partner to the first. Page after page reveals the same pattern. Healing arts stripped of their most effective components. Breakthrough methods with fatal flaws deliberately introduced.',
          },
          {
            kind: 'text',
            text: 'Editorial notes in the margins reveal the systematic nature of this deception. The page is crowded with dozens of notes, but two instructions stand out: "Remove sections 4-7 before public release" and "Ensure breakthrough failure rate remains above 60%."',
          },
          {
            kind: 'text',
            text: 'You move to another shelf, finding more texts with similar editorial notes. Older and older texts, all with the same pattern of corruption. Then, the seals change. "By order of the Emperor." The sigil of the Yichan Court. Lu Bu Lin\'s government.',
          },
          {
            kind: 'text',
            text: 'The scope of this deception makes your blood run cold. For over a millennium, from the sixth progenitor onward, the noble houses have systematically crippled public cultivation knowledge while hoarding the complete versions for themselves.',
          },
          {
            kind: 'text',
            text: 'Time becomes liquid as you sink deeper into forbidden knowledge. Then, something that shocks you from your reverie. The "Foundation Stability Manual" sits innocuously among apocalyptic tomes. Inside: cultivation methods that make fifty years of progress in five. Breakthrough failures become mathematical impossibilities.',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Study the cultivation acceleration techniques',
                children: [
                  {
                    kind: 'text',
                    text: "Revolutionary doesn't begin to describe it. These methods render everything you've learned laughably primitive. Core Formation in five years rather than fifty.",
                  },
                  {
                    kind: 'text',
                    text: 'The requirements seem almost insultingly simple: precise qi control, specific meditation chambers. Why teach the masses inferior techniques when perfection is this achievable?',
                  },
                  {
                    kind: 'text',
                    text: 'A sheet falls from where it was trapped between pages. Picking it up, a number of brush styles covering the page. A conversation in ink and parchment.',
                  },
                  {
                    kind: 'text',
                    text: '"Probability of social destabilization upon mass distribution: 87%. Complete hierarchical collapse within single generation."',
                  },
                  {
                    kind: 'text',
                    text: 'Below it, different ink, angrier strokes: "Social collapse, or noble collapse? The distinction matters. - H.C."',
                  },
                  {
                    kind: 'text',
                    text: 'Numbers are scrawled underneath: "Foundation degradation at 34%, accelerating. Conservative projection: cascading failure in 400-700 years. Aiding general cultivation advancement brings us to decades."',
                  },
                  {
                    kind: 'text',
                    text: 'In final, formal hand: "Agreed, risk far too high. We follow in the steps of the Emperor. Release denied." And below that, the same word you saw on the first tome: "SEALED".',
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: "You look around at the rows upon rows of manuals, tomes, and treatises. How much knowledge is sealed in this place? This must have been what your mysterious contact led you here to see, a conspiracy of the highest order. And now you understand why someone would form a shadow organization to oppose this. But if they're willing to share this knowledge with you, what do they want in return?",
          },
          {
            kind: 'text',
            text: "There's only one place to get an answer to that question. You need to find Mei Chenmai once more.",
          },
          {
            kind: 'flag',
            flag: cloakOfShadows4,
            value: '1',
            global: true,
          },
        ],
      },
    },
    {
      kind: 'event',
      completionCondition: cloakOfShadows5,
      hint: 'Go to the Chenmai Auction to meet Mei Chenmai.',
      event: {
        location: shenHendaCityName,
        steps: meiChenmaiSecondMeetEvent,
      },
    },
    {
      kind: 'condition',
      completionCondition: '0',
      hint: 'Await the next message from Mei Chenmai. (Not available in this game version.)',
    },
  ],
  rewards: [],
};
