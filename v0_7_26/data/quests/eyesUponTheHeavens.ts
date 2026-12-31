import { Quest } from '../../types/quest';
import { secondMountainName } from '../locations/locationNames';
import { celestialInfusionReagentIIRecipe } from '../items/recipes/reagents/celestialInfusionReagentRecipe';
import { livingMeteor } from '../items/material/livingMeteor';
import {
  needleFairyDisappearedFlag,
  needleFairyShardFoundFlag,
} from './needleFairysDisappearance/questFlags';
import { needleFairyQuestComplete } from './questFlags';

const needleFairyName = 'Needle Fairy';

export const eyesUponTheHeavensQuest: Quest = {
  name: 'Eyes Upon the Heavens',
  description:
    'Elder Tidao Feng has volunteered you to assist the Needle Fairy with collecting stellar materials.',
  category: 'side',
  failureCondition: `${needleFairyShardFoundFlag} > 0 || ${needleFairyDisappearedFlag} > 0`,
  steps: [
    {
      kind: 'speakToCharacter',
      character: needleFairyName,
      hint: `Speak to the ${needleFairyName} at the <loc>${secondMountainName}</loc>.`,
      event: [
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${needleFairyQuestComplete} == 1`,
              children: [
                {
                  kind: 'speech',
                  character: needleFairyName,
                  pose: 'thoughtful',
                  text: 'The needlework stills in her fingers when she hears your step. "You were the one bringing me Heart Fibers." She sets the thread aside and studies you. "Feng lent you to me. Good. I was going to request you specifically. You can follow instructions and survive in the field. The task is harder than hunting escaped stitches. I need someone to bring back a Living Meteor from a Xing Kuilei."',
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'text',
                  text: "Threads of light weave intricate patterns around the Needle Fairy's fingers as you approach her workbench. She doesn't look up from her work.",
                },
                {
                  kind: 'speech',
                  character: needleFairyName,
                  pose: 'thoughtful',
                  text: '"The disciple Tidao Feng mentioned. Good." Her eyes flick toward you, appraising for a moment. "I need someone strong enough to hunt a Xing Kuilei. You should be capable of that by now."',
                },
              ],
            },
          ],
        },
        {
          kind: 'choice',
          choices: [
            {
              text: '"Why?"',
              children: [],
            },
            {
              text: '"Elder Feng didn\'t explain much..."',
              children: [
                {
                  kind: 'speech',
                  character: needleFairyName,
                  pose: 'weary',
                  text: 'She waves a hand dismissively. "Of course she didn\'t. That woman treats everyone like errand runners. But this errand serves us both, so listen carefully."',
                },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: 'She sets down her needlework and produces a small glass vial from her robes, empty and perfectly crystalline.',
        },
        {
          kind: 'speech',
          character: needleFairyName,
          text: '"I\'ve been weaving firmament, otherwise known as celestial, qi into my creations. Threads touched by starlight hold shapes that normal qi simply cannot achieve. They resist unraveling, maintain tension indefinitely, and can even self-repair when exposed to enough ambient qi."',
        },
        {
          kind: 'speech',
          character: needleFairyName,
          pose: 'thoughtful',
          text: '"The problem is that firmament qi only exists in materials touched directly by the firmament. The Xing Kuilei are heavenly rocks imbued with celestial life, fallen from above. Their fragments carry concentrated stellar qi."',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: '"So you need me to hunt one?"',
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: needleFairyName,
          text: `"Precisely. Bring me a ${livingMeteor.name} from a Xing Kuilei, and I'll teach you how to weave celestial qi into your own crafts. The technique produces reagents that amplify creations well beyond normal limits."`,
        },
        {
          kind: 'speech',
          character: needleFairyName,
          pose: 'thoughtful',
          text: `She pauses, considering. "The beasts congregate at high altitudes where starlight is strongest. You'll likely find them near the peaks, where the world touches heaven. Go to the east, and climb the plateau to the very peak."`,
        },
        {
          kind: 'speech',
          character: needleFairyName,
          text: `"One ${livingMeteor.name}. In return, knowledge that crafters throughout the realm would pay fortunes for. Now go."`,
        },
      ],
    },
    {
      kind: 'collect',
      item: livingMeteor.name,
      hint: `Hunt a Xing Kuilei in the Star Draped Peak to the east of the sect and collect a ${livingMeteor.name}. ({held} held)`,
      amount: 1,
    },
    {
      kind: 'speakToCharacter',
      character: needleFairyName,
      hint: `Return the ${livingMeteor.name} to the ${needleFairyName} at the <loc>${secondMountainName}</loc>.`,
      event: [
        {
          kind: 'text',
          text: "The Living Meteor resonates faintly in your pack as you approach. Even from across the room, the Needle Fairy's eyes light up when she senses it.",
        },
        {
          kind: 'speech',
          character: needleFairyName,
          pose: 'thoughtful',
          text: 'She sets down her work and stands. "I can feel the stellar saturation from here. Perfect." Taking the fragment from you, she turns it over with obvious satisfaction. "So you managed to bring one down. Impressive work."',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: '"It was a difficult fight"',
              children: [
                {
                  kind: 'speech',
                  character: needleFairyName,
                  pose: 'smiling',
                  text: '"Of course it was. Xing Kuilei are firmament beasts, imbued with celestial power. But you survived, and that\'s what matters. The fragment is exactly what I need."',
                },
              ],
            },
            {
              text: '"What makes the fragment so special?"',
              children: [
                {
                  kind: 'speech',
                  character: needleFairyName,
                  text: '"Celestial qi is fundamentally distinct from worldly qi. Purer, but purity does not mean easier to control. It requires precise weaving techniques to harness effectively. That\'s where my research comes in."',
                },
              ],
            },
          ],
        },
        {
          kind: 'removeItem',
          item: {
            name: livingMeteor.name,
          },
          amount: '1',
        },
        {
          kind: 'text',
          text: 'She sets the meteor aside and retrieves a scroll from within her robes, the parchment shimmering faintly with woven qi patterns.',
        },
        {
          kind: 'speech',
          character: needleFairyName,
          pose: 'offering',
          text: '"This is the Celestial Infusion reagent recipe. It allows you to weave stellar qi into your crafts. Not just fabric, mind you, but pills, formations, any creation that accepts qi shaping. The celestial resonance will amplify the finished product beyond normal limits."',
        },
        {
          kind: 'addItem',
          item: { name: celestialInfusionReagentIIRecipe.name },
          amount: '1',
        },
        {
          kind: 'speech',
          character: needleFairyName,
          pose: 'offering',
          text: `She hands you the scroll. "Use it wisely. ${livingMeteor.name}s aren't common, and the technique requires precise control. But when properly executed, your creations will carry a touch of the heavens themselves."`,
        },
        {
          kind: 'speech',
          character: needleFairyName,
          text: 'She turns back to her workbench. "Now go. This fragment won\'t weave itself into my latest design."',
        },
        {
          kind: 'analytics',
          type: 'progression',
          eventName: 'eyesUponTheHeavensComplete',
        },
      ],
    },
  ],
  rewards: [
    {
      kind: 'item',
      item: { name: celestialInfusionReagentIIRecipe.name },
      amount: 1,
    },
  ],
};
