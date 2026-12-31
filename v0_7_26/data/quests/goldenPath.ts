import { Buff, Quest } from '../../types';
import {
  firstPeak,
  secondPeak,
  thirdPeak,
  fourthPeak,
  fifthPeak,
} from '../crafting/ninePeaksActions';
import {
  goldenPath1,
  goldenPath2,
  goldenPath3,
  goldenPath4,
  goldenPath5,
} from '../flags/questFlags';
import { firstMountainName } from '../locations/locationNames';
import { goldenPathSpiritMap } from '../monsters/goldenPath';

const goldenPathBuff: Buff = {
  name: 'Challenge of the Golden Path',
  icon: goldenPathSpiritMap.bodyForging.image,
  canStack: false,
  stats: {
    bloodDisabled: {
      value: 1,
      stat: undefined,
    },
    blossomDisabled: {
      value: 1,
      stat: undefined,
    },
    cloudDisabled: {
      value: 1,
      stat: undefined,
    },
    celestialDisabled: {
      value: 1,
      stat: undefined,
    },
    fistDisabled: {
      value: 1,
      stat: undefined,
    },
    weaponDisabled: {
      value: 1,
      stat: undefined,
    },
  },
  stacks: 1,
};

export const goldenPath: Quest = {
  name: 'The Golden Path',
  description:
    'It is said that in the times before the Nine Mountain sect was founded, those who lived in the mountain followed the Golden Path of crafting to combat the beasts that roamed its slopes. If you can prove your mastery of that way, you may be able to learn some of their ancient crafting techniques.',
  category: 'side',
  steps: [
    {
      kind: 'event',
      completionCondition: goldenPath1,
      hint: 'Go to the remnants of the Golden Path and prove yourself.',
      event: {
        location: firstMountainName,
        steps: [
          {
            kind: 'text',
            text: "It doesn't take you long to find the remnants the forge spirit spoke of. A circle of standing stones, inscribed with writing worn and faded by time into total incomprehensibility. But power still lingers in the air, an electric charge that sends tingles down your spine.",
          },
          {
            kind: 'text',
            text: 'Stepping into the circle, you feel something shift in the air. Then, between one moment and the next, a figure appears before you. A ghostly spectre, as much a reflection of your own qi as it is that of the stones. But there is a terrible intensity to its presence. A questioning energy. And a challenge.',
          },
          {
            kind: 'text',
            text: "You raise a hand, ready to unleash the techniques of your school. But the moment you begin to channel your qi, the spirit's energy flares. A sharp, rejecting force that stops you cold. The message is clear, the schools of the progenitors have no place here. This challenge demands something older, something purer.",
          },
          {
            kind: 'text',
            text: 'You think a moment. Then it comes to you. <name>Formation Parts</name>, <name>Neutral techniques</name>, <name>Concoctions</name>, <name>Artefacts</name>. These are the tools you must use. You will prove yourself worthy of the Golden Path on its own terms.',
          },
          {
            kind: 'combat',
            enemies: [goldenPathSpiritMap.bodyForging],
            playerBuffs: [goldenPathBuff],
            victory: [
              {
                kind: 'text',
                text: 'As the spirit fades, you sense a powerful satisfaction emanating from its depths. Then, a flood of knowledge bursts into your mind.',
              },
              {
                kind: 'unlockCraftingTechnique',
                craftingTechnique: firstPeak.name,
              },
              {
                kind: 'text',
                text: '<i>Once, the beasts were weak. The time before, when the glorious empire of fungi and flowers flourished between the nine peaks. They were crushed out by the relentless growth, shredded by petals that billowed in storms that blotted out the sun.</i>',
              },
              {
                kind: 'text',
                text: '<i>It is in that time that we were formed. Students of the alchemical ways, distillation, crystallisation, and pill formation. It made us strong, and we thrived.</i>',
              },
              {
                kind: 'text',
                text: 'The voice of the spirit echoes in your mind, before finally fading away. You will need to return if you wish to learn more.',
              },
              {
                kind: 'flag',
                flag: goldenPath1,
                global: true,
                value: '1',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'As you fall, the spectre turns away, its form fading into the air. You feel a sense of disappointment, but also a strange sense of understanding. The Golden Path is not one that can be walked lightly. It requires dedication and mastery. You will have to try again.',
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'event',
      completionCondition: goldenPath2,
      hint: 'Return to the remnants of the Golden Path and prove yourself.',
      event: {
        location: firstMountainName,
        steps: [
          {
            kind: 'text',
            text: 'Returning to the remnants, you step within. Just as before, the air pulses with power before the figure appears before you. Instantly questioning, challenging, and demanding.',
          },
          {
            kind: 'combat',
            enemies: [goldenPathSpiritMap.meridianOpening],
            playerBuffs: [goldenPathBuff],
            victory: [
              {
                kind: 'text',
                text: 'As the spirit fades, you sense a powerful satisfaction emanating from its depths. Then, a flood of knowledge bursts into your mind.',
              },
              {
                kind: 'unlockCraftingTechnique',
                craftingTechnique: secondPeak.name,
              },
              {
                kind: 'text',
                text: '<i>When the great lord of blossom ascended, we were arrogant. With our creations, our weapons, our art, we thought ourselves unstoppable. What beast could overcome the might of a formation?</i>',
              },
              {
                kind: 'text',
                text: '<i>Arrogance brought us low. Time marched on, our skills faded. We grew complacent. Forgot what it was to fight to survive. We paid for such hubris.</i>',
              },
              {
                kind: 'text',
                text: 'The voice of the spirit echoes in your mind, before finally fading away. You will need to return if you wish to learn more.',
              },
              {
                kind: 'flag',
                flag: goldenPath2,
                global: true,
                value: '1',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'As you fall, the spectre turns away, its form fading into the air. You feel a sense of disappointment, but also a strange sense of understanding. The Golden Path is not one that can be walked lightly. It requires dedication and mastery. You will have to try again.',
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'event',
      completionCondition: goldenPath3,
      hint: 'Return to the remnants of the Golden Path and prove yourself.',
      event: {
        location: firstMountainName,
        steps: [
          {
            kind: 'text',
            text: 'Once more you enter the ancient circle, and once more the spirit materializes before you. This time there is a weight to its presence, a gravitas that speaks of trials to come.',
          },
          {
            kind: 'combat',
            enemies: [goldenPathSpiritMap.qiCondensation],
            playerBuffs: [goldenPathBuff],
            victory: [
              {
                kind: 'text',
                text: 'As the spirit fades, you sense a powerful satisfaction emanating from its depths. Then, a flood of knowledge bursts into your mind.',
              },
              {
                kind: 'unlockCraftingTechnique',
                craftingTechnique: thirdPeak.name,
              },
              {
                kind: 'text',
                text: '<i>The beasts grew stronger. Adaptation, evolution, the hunger of the world itself drove them to new heights. Our formations crumbled before creatures that fed on qi itself, that turned our own power against us.</i>',
              },
              {
                kind: 'text',
                text: '<i>It was then that she came. A young woman from the northern valleys, fierce and determined. Ying Meihua. While we cowered behind our walls, she walked among the beasts as an equal.</i>',
              },
              {
                kind: 'text',
                text: 'The voice of the spirit echoes in your mind, before finally fading away. You will need to return if you wish to learn more.',
              },
              {
                kind: 'flag',
                flag: goldenPath3,
                global: true,
                value: '1',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'As you fall, the spectre turns away, its form fading into the air. You feel a sense of disappointment, but also a strange sense of understanding. The Golden Path is not one that can be walked lightly. It requires dedication and mastery. You will have to try again.',
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'event',
      completionCondition: goldenPath4,
      hint: 'Return to the remnants of the Golden Path and prove yourself.',
      event: {
        location: firstMountainName,
        steps: [
          {
            kind: 'text',
            text: 'The circle pulses with greater intensity now as you step within it. The spirit that appears seems more solid, more real, as if drawing strength from your repeated victories.',
          },
          {
            kind: 'combat',
            enemies: [goldenPathSpiritMap.coreFormation],
            playerBuffs: [goldenPathBuff],
            victory: [
              {
                kind: 'text',
                text: 'As the spirit fades, you sense a powerful satisfaction emanating from its depths. Then, a flood of knowledge bursts into your mind.',
              },
              {
                kind: 'unlockCraftingTechnique',
                craftingTechnique: fourthPeak.name,
              },
              {
                kind: 'text',
                text: '<i>She studied us. Watched as we worked our crafts, learned our techniques, understood our failures. Where we saw only method, she saw truth. Where we saw only tools, she saw the essence of power itself.</i>',
              },
              {
                kind: 'text',
                text: '<i>When the great beasts finally came for our city, she stood before the gates alone. No formations, no artifacts, no pills. Only her fists and the martial way she had forged from our scattered wisdom and fused into something far, far greater.</i>',
              },
              {
                kind: 'text',
                text: 'The voice of the spirit echoes in your mind, before finally fading away. You will need to return if you wish to learn more.',
              },
              {
                kind: 'flag',
                flag: goldenPath4,
                global: true,
                value: '1',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'As you fall, the spectre turns away, its form fading into the air. You feel a sense of disappointment, but also a strange sense of understanding. The Golden Path is not one that can be walked lightly. It requires dedication and mastery. You will have to try again.',
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'event',
      completionCondition: goldenPath5,
      hint: 'Return to the remnants of the Golden Path and prove yourself one final time.',
      event: {
        location: firstMountainName,
        steps: [
          {
            kind: 'text',
            text: 'As you step into the circle for the final time, the very air seems to sing with power. The spirit that manifests before you is no longer a mere echo—it is a testament to the legacy of the Golden Path itself.',
          },
          {
            kind: 'combat',
            enemies: [goldenPathSpiritMap.pillarCreation],
            playerBuffs: [goldenPathBuff],
            victory: [
              {
                kind: 'text',
                text: 'As the spirit fades, you sense a powerful satisfaction emanating from its depths. Then, a flood of knowledge bursts into your mind.',
              },
              {
                kind: 'unlockCraftingTechnique',
                craftingTechnique: fifthPeak.name,
              },
              {
                kind: 'text',
                text: '<i>She saved us all. The beasts fell before her might, and from their defeat she forged the techniques that would echo through the ages. We, the people of the Golden Path, became her first students.</i>',
              },
              {
                kind: 'text',
                text: '<i>Our ways did not die with our city. They lived on, transformed, in the martial arts she created. The distillation techniques became focused strikes. The crystallisation arts became defensive stances. The pill formation became the perfect circulation of qi.</i>',
              },
              {
                kind: 'text',
                text: '<i>But she did not stop there. She took as much from the beasts as she did from us. Golden power, an art strong enough to break the reign of terror that blanketed us for so long.</i>',
              },
              {
                kind: 'text',
                text: 'The voice of the spirit echoes in your mind, before finally fading away. You will need to return if you wish to learn more.',
              },
              {
                kind: 'flag',
                flag: goldenPath5,
                global: true,
                value: '1',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'As you fall, the spectre turns away, its form fading into the air. You feel a sense of disappointment, but also a strange sense of understanding. The Golden Path is not one that can be walked lightly. It requires dedication and mastery. You will have to try again.',
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'condition',
      completionCondition: '0',
      hint: 'Not available in this game version.',
    },
  ],
  rewards: [],
};
