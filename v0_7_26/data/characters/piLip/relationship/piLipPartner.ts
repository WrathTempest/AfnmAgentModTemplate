import { CharacterRelationshipDefinition } from '../../../../types/character';
import { piLipName } from '../piLipFlags';
import { piLipDualCultivationTraits } from './dualCultivationTraits';

export const piLipPartner: CharacterRelationshipDefinition = {
  relationshipCategory: 'Intimate',
  requiredApproval: 5,
  name: 'Partner',
  tooltip: 'Sworn to you, bound to you, Pi Lip would do anything for you.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: piLipName,
        pose: 'smiling',
        text: `Pi Lip's eyes light up. "Together we're unstoppable. Let's go."`,
      },
    ],
    duration: 'permanent',
    buff: {
      canStack: false,
      stats: {
        protection: {
          value: 19,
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
            value: 0.07,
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
    expeditionRole: {
      role: 'archaeologist',
      rarity: 'empowered',
    },
    cooldown: 3,
    supportsJoiningParty: true,
    dissolveParty: [
      {
        kind: 'speech',
        character: piLipName,
        pose: 'serious',
        text: `"It's been fun, but I need to focus on my own project and my own cultivation for a bit."`,
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'smiling',
        text: `"I'll see you later, {forename}."`,
      },
    ],
  },
  progressionEvent: {
    name: 'Hope for Tomorrow',
    tooltip:
      'Pi Lip has made a breakthrough with his protective talismans. Find him in his workshop.',
    event: [
      {
        kind: 'text',
        text: "Pi Lip's workshop is busier than you have ever seen it. Tables are covered with half-finished talismans, racks of completed ones line the walls, and Pi Lip is hunched over the central workbench with dark circles under his eyes and charcoal dust on his sleeves.",
      },
      {
        kind: 'speech',
        character: piLipName,
        text: `"Perfect timing!" He straightens and waves you over. "Come here, look at this."`,
      },
      {
        kind: 'text',
        text: `He holds up a talisman similar to the one you share, but simpler. The <elem>weapon</elem> arrays are pared down, the inscription lines wider and less precise, clearly designed to work without a cultivation base behind them.`,
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'thoughtful',
        text: `"Remember how our talisman works through our willing bond? I've been thinking. What if we could create something similar, powered by family bonds? The bond between parent and child, the trust between siblings."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Examine the talisman.',
            children: [
              {
                kind: 'text',
                text: 'The arrays are simpler than the one you share, the inscription channels wide enough that imprecise qi would still flow through them. You can feel a faint pull when you hold it, the arrays searching for a bond to latch onto.',
              },
            ],
          },
          {
            text: `"You cracked it."`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'smiling',
                text: `"Three weeks of no sleep and a lot of burned prototypes." He grins. "But yes. I cracked it."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'serious',
        text: `"These won't be as powerful as ours. They can't be, without cultivation behind them. But a parent could share one with their child and know instantly if they were in danger. Siblings could warn each other of approaching spirit beasts."`,
      },
      {
        kind: 'text',
        text: 'He turns to a map pinned to the wall behind him, covered in small marks and notes in his cramped handwriting. Dozens of villages are circled, each one annotated with population counts and distances from the nearest sect outpost.',
      },
      {
        kind: 'speech',
        character: piLipName,
        text: `"I've been marking villages like the one I grew up in. Places without sect protection, without cultivators." His finger traces the empty spaces between the circles. "If we can get these talismans to them, {forename}, we can close those gaps."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"How many can you build?"`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'thoughtful',
                text: `"With the materials I have? Forty, maybe fifty." He picks up one of the finished talismans and turns it in his fingers. "Enough for three villages. And then I build more."`,
              },
            ],
          },
          {
            text: `"No other child will have to go through what you did."`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'serious',
                text: `Pi Lip goes still. He sets down the talisman he is holding and looks at you. "That's the whole point, {forename}. That's the whole point."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: 'He stands close to you in front of the map, both of you looking at the scattering of villages that need help, your talisman half warm against your chest where it hangs.',
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'blushing',
        text: `Pi Lip's hand finds yours. His fingers are trembling slightly. "I've been thinking about something else, too." He does not look at you. "Our bond through the talisman, it's already strong. But it could be stronger. We could be..." He swallows. "If you wanted to dual cultivate. With me."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Kiss him.',
            children: [
              {
                kind: 'text',
                text: 'His hands find your shoulders and he kisses you back, clumsy at first, then steady.',
              },
            ],
          },
          {
            text: `"I want to."`,
            children: [
              {
                kind: 'text',
                text: 'The colour rises in his face. He turns toward you and his hand tightens on yours.',
              },
            ],
          },
        ],
      },
      { kind: 'pose', character: piLipName, pose: 'laughing' },
      {
        kind: 'text',
        text: 'The first kiss is clumsy. He bumps your nose and laughs against your mouth, and then his hands settle at your waist and the laughing stops.',
      },
      {
        kind: 'dualCultivation',
        character: piLipName,
        success: [
          {
            kind: 'qi',
            amount: 'maxqi * 0.4',
          },
          {
            kind: 'text',
            text: 'He is careful at first, deliberate the way he is with everything he builds, learning where to put his hands, how hard to press. And then the care gives way and his grip tightens and his mouth finds the hollow of your throat.',
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'blushing',
            text: `"Don't move." His breath is ragged against your skin. "Stay right there."`,
          },
        ],
        failure: [
          {
            kind: 'text',
            text: 'He knocks a rack of talisman blanks off the workbench with his elbow and they scatter across the floor with a clatter that makes you both freeze.',
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'blushing',
            text: `Pi Lip stares at the mess, then back at you, his face red. "Ignore those. I'll pick them up later." He pulls you close again. "Much later."`,
          },
        ],
        traits: piLipDualCultivationTraits,
      },
      {
        kind: 'progressRelationship',
        character: piLipName,
      },
      { kind: 'pose', character: piLipName, pose: 'smiling' },
      {
        kind: 'text',
        text: 'Later, the workshop is quiet. Pi Lip lies beside you with his head on your shoulder, tracing the array lines on a talisman blank with one idle finger.',
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'flushed',
        text: `"Stay?" He asks. "Just stay."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Always."`,
            children: [],
          },
        ],
      },
      {
        kind: 'text',
        text: 'You fall asleep to the sound of his breathing and the faint pulse of the talisman between you.',
      },
    ],
  },
};
