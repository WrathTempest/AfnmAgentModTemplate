import { Quest } from '../../../types';
import { lingzhiScholar } from '../../characters/lingzhiScholar';
import { formationsLearned } from '../../flags/unlockFlags';
import { memoryEssence } from '../../life/essence/memoryEssence';
import { shardHollowName, shenTianCourtName } from '../../locations/locationNames';
import { memoryFormationComplete, memoryFormationLastCollected } from '../questFlags';

// Unlocked at the end of the final Yanshi Yun threshold vision (thresholdEvent4).
// The player witnessed the four overload the ancient working and die; this quest
// is the investigation of the same formation, still turning in the Shard Hollow.
// A hard formation puzzle re-inscribes it to condense slowly and safely, then
// the player reports the restored design to the Upper City Archives. Completion
// sets memoryFormationComplete, which the annual calendar event reads to grant
// Memory Essence.
export const theRecordedWorking: Quest = {
  name: 'The Recorded Working',
  description:
    'You saw a vision of a formation that slew four cultivators in the Life Flourishing realm. However, its power might be harnessed if its restoration is approached with care.',
  category: 'side',
  steps: [
    // Must know how to inscribe formations before re-cutting the working.
    {
      kind: 'condition',
      completionCondition: formationsLearned,
      hint: 'Learn how to inscribe formations.',
    },
    // Re-inscribe the working in the Shard Hollow.
    {
      kind: 'event',
      hint: 'Return to the Shard Hollow and re-inscribe the working.',
      event: {
        location: shardHollowName,
        steps: [
          {
            kind: 'text',
            text: 'Cold meets you at the bottom of the stair. Black roots hang through the ceiling and run down into the old lines cut across the floor, and at the centre the distortion of the <shard>shard</shard> turns slowly on itself. Below it run shimmering golden lines, faded, but still just barely visible beneath the dust of eons.',
          },
          {
            kind: 'text',
            text: 'You kneel at the edge of the channels and set your palms flat to the stone. From your vision, you know what are the consequences of activating the formation with too much haste. Slow and steady, and you can make it yours.',
          },
          {
            kind: 'formationPuzzle',
            flagPrefix: 'memoryWorking',
            displayName: 'The Recorded Working',
            layout: `
  .   . . . #          . . . .
  .    . . . #         . . . .
  #    # . . .         . . . .
  .    . . # .         . # . .
  .    . # . eLTRB4499 . # . .
  .    . # . .         # . . .
  .    . . . .         . . # #
  .    . . . .         . . . .
  s3:> . . . s3        . . . s3:<
   `,
            pool: {
              nodes: [
                { nodeId: 'forkAsymmetricLeft', count: 7 },
                { nodeId: 'flatForward', count: 7 },
                { nodeId: 'forkAsymmetricRight', count: 7 },
                { nodeId: 'mergeThree', count: 7 },
                { nodeId: 'turnRight', count: 11 },
                { nodeId: 'turnLeft', count: 11 },
                { nodeId: 'addOne', count: 2 },
                { nodeId: 'mergeCornerLeft', count: 5 },
                { nodeId: 'mergeCornerRight', count: 5 },
                { nodeId: 'splitTwo', count: 5 },
              ],
              glyphs: [],
            },
            winCondition: [{ glyph: 'eLTRB4499', minActivated: 1 }],
            success: [
              {
                kind: 'text',
                text: 'Your qi runs into the last line and the formation flickers into life. It shimmers a moment. Then, power pulses through the room, a force that you feel down to your core. It rises and rises, then... It stabilizes. Even.',
              },
              {
                kind: 'text',
                text: 'Slowly, you feel something crystallize out of the air. A purple bead, shimmering with power. An essence of something long lost. Reaching out, you draw it into yourself, and the formation dims.',
              },
              {
                kind: 'addItem',
                item: {
                  name: memoryEssence.name,
                },
                amount: '1',
              },
              {
                kind: 'flag',
                flag: memoryFormationComplete,
                value: '1',
                global: true,
              },
              {
                kind: 'flag',
                flag: memoryFormationLastCollected,
                value: 'month',
                global: true,
              },
              {
                kind: 'text',
                text: 'The formation continues to hum, but you sense it will take time to produce more.',
              },
            ],
            failure: [
              {
                kind: 'text',
                text: 'Gritting your teeth in frustration, you stand and leave the formation behind.',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: `Report the restored working to Scholar Lingzhi at ${shenTianCourtName}.`,
      event: {
        location: shenTianCourtName,
        steps: [
          {
            kind: 'text',
            text: "You spread your channel diagram across Scholar Lingzhi's desk and set the purple essence beside it. Fine golden lines still turn within the bead, but their pulse remains steady against the wood.",
          },
          {
            kind: 'speech',
            character: lingzhiScholar.name,
            pose: 'examining',
            text: `Scholar Lingzhi follows the altered channels with a blunt ivory pointer. "The old working stored every measure of power it drew. Your outlet gives that pressure somewhere to go, and the essence proves the cycle remains stable."`,
          },
          {
            kind: 'speech',
            character: lingzhiScholar.name,
            pose: 'bowing',
            text: `"The archives will preserve this record, and the Court will record who made it possible. You have turned a fatal relic into a working formation."`,
          },
          {
            kind: 'reputation',
            amount: '3',
            name: shenTianCourtName,
            max: 'exalted',
          },
        ],
      },
    },
  ],
  rewards: [
    {
      kind: 'reputation',
      amount: 3,
      name: shenTianCourtName,
      max: 25,
    },
  ],
};
