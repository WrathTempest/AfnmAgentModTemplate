import { Quest } from '../../../types';
import { shiShu } from '../../characters/shiShu';
import { formationsLearned } from '../../flags/unlockFlags';
import { arcaneLilly } from '../../items/material/arcaneLilly';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { zongshiIngot } from '../../items/material/zongshiIngot';
import {
  shenHendaCityName,
  shenHendaLibraryName,
  shugouChasmName,
} from '../../locations/locationNames';
import { chasmAltarComplete } from '../questFlags';

export const chasmAltar: Quest = {
  name: 'The Deep Altar',
  description:
    'Deep within the Shugou Chasm you have discovered the perfect location for a compression altar. With some work, this natural qi-spring could be transformed into a powerful tool to aid you in your cultivation.',
  category: 'side',
  failureCondition: 'realm != coreFormation',
  steps: [
    // Go to the library to read up on altars
    {
      kind: 'event',
      hint: 'Visit the Lower City Archives in Shen Henda to learn about compression altar design.',
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'location',
            location: shenHendaLibraryName,
          },
          {
            kind: 'text',
            text: 'As you enter the archives, the librarian looks up from her work and gives you a nod of recognition.',
          },
          {
            kind: 'speech',
            character: shiShu.name,
            pose: 'smiling',
            text: `"Welcome back, young {master/mistress}. Is there anything I can help you with?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"I was wondering if you had any books on compression altar design?"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: shiShu.name,
            pose: 'startled',
            text: `She raises her eyebrows. "Quite the ambitious project you have there I see. But at your realm I'm not surprised. You can never have enough tools to help you toward ascension, right? Well, we have a whole section on formation design, sections 4 through 7. You should be able to find some useful information in there. If you have any questions, you can ask me."`,
          },
          {
            kind: 'text',
            text: 'Heading up to the indicated shelves, you find tomes after tomes of information, from basic formation design principles to detailed instructions on how to build various types of arrays large and small. You spend some time reading through them, taking notes on the information that seems most relevant to your project.',
          },
          {
            kind: 'text',
            text: "<i>Compression altars are tools to focus and amplify qi in just the right way to allow it to penetrate deeper into a cultivator. Normal qi manipulation affects the body, but for the more meta-physical requirements of the soul realms it must go further than that. Tuning it just right is crucial for effective cultivation and spiritual advancement. The specific conditions it imparts to the core are myriad and seemingly affected by numerous factors, including the alignment of the stars, the energies of the environment, and the cultivator's own spiritual resonance. No two altars have ever been constructed perfectly alike.</i>",
          },
          {
            kind: 'text',
            text: '<i>There are two elements to an altar formation. The first is materials. Spirit Cores to be inscribed into the glyphs, enhanced metals to inlay the formation channels, and qi-infused herbs to burn during the setting. The second is the lines of the formation itself. The open trine is the best for attuning the formation, normally to a total of twice the strength of the source being built upon.</i>',
          },
          {
            kind: 'text',
            text: 'Closing the final tome, you stand, massaging a neck grown stiff from hunching over a desk for hours. However, you feel confident in your understanding of the principles behind compression altars, and are ready to begin work on building one of your own.',
          },
        ],
      },
    },
    // Collect materials
    {
      kind: 'collect',
      item: spiritCoreMap.coreFormation.name,
      amount: 6,
      hint: `Acquire 6 ${spiritCoreMap.coreFormation.name}s to be inscribed into the glyphs ({held} held).`,
    },
    {
      kind: 'collect',
      item: zongshiIngot.name,
      amount: 20,
      hint: `Acquire 20 ${zongshiIngot.name}s to inlay the formation channels ({held} held).`,
    },
    {
      kind: 'collect',
      item: arcaneLilly.name,
      amount: 1,
      hint: `Acquire an ${arcaneLilly.name} to use to set the formation ({held} held).`,
    },
    {
      kind: 'condition',
      completionCondition: formationsLearned,
      hint: `Find someone to teach you how to inscribe formations.`,
    },
    // Do formation puzzle
    {
      kind: 'event',
      hint: 'Return to the Shugou Chasm and inscribe the formation.',
      event: {
        location: shugouChasmName,
        steps: [
          {
            kind: 'text',
            text: 'You return to the spot in the chasm you had in mind for the altar, and set down your materials. You take a deep breath, and begin to inscribe the formation onto the stone.',
          },
          {
            kind: 'removeItem',
            item: {
              name: spiritCoreMap.coreFormation.name,
            },
            amount: '6',
          },
          {
            kind: 'removeItem',
            item: {
              name: zongshiIngot.name,
            },
            amount: '20',
          },
          {
            kind: 'removeItem',
            item: {
              name: arcaneLilly.name,
            },
            amount: '1',
          },
          {
            kind: 'formationPuzzle',
            flagPrefix: 'chasm',
            displayName: 'Shugou Chasm Altar',
            layout: `
                               . . . . . . . . .
                               . . . . . . . . .
                               . . . . . . . . .
                               . . . . . . . . .
                               . . . . . . . . .
                               . . . . . . . . .
                               . . . . . . . . .
                               . . . . . . . . .
                               . . . . s9 . . . .
                              `,
            pool: {
              nodes: [
                {
                  nodeId: 'turnRight',
                  count: 9,
                },
                {
                  nodeId: 'turnLeft',
                  count: 9,
                },
                {
                  nodeId: 'forkRight',
                  count: 9,
                },
                {
                  nodeId: 'forkLeft',
                  count: 9,
                },
                {
                  nodeId: 'splitTwo',
                  count: 9,
                },
                {
                  nodeId: 'splitThree',
                  count: 9,
                },
                {
                  nodeId: 'mergeOpposite',
                  count: 9,
                },
                {
                  nodeId: 'mergeThree',
                  count: 9,
                },
                {
                  nodeId: 'addOne',
                  count: 3,
                },
              ],
              glyphs: [
                {
                  nodeId: 'absorberAll3',
                  count: 6,
                },
              ],
            },
            winCondition: [
              {
                glyph: 'a3',
                minActivated: 6,
              },
            ],
            success: [
              {
                kind: 'text',
                text: `With a final pulse, the formation bursts into glowing life. It is complete.`,
              },
              {
                kind: 'flag',
                flag: chasmAltarComplete,
                value: '1',
                global: true,
              },
            ],
            failure: [
              {
                kind: 'text',
                text: `With a sigh of frustration you get up and leave.`,
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
          },
        ],
      },
    },
  ],
  rewards: [],
};
