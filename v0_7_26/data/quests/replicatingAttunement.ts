import { moHaolangName } from '../characters/moHaolang/moHaolangFlags';
import { shiShuName, diaoShuName } from '../characters/characterNames';
import type { Quest } from '../../types/quest';
import { attunementGem } from '../items/attunementGems';
import { attunementMatrix } from '../items/heavenfall/attunementMatrix';
import { tombOfLuBuLinName } from '../locations/locationNames';
import { jiaohuaLinName } from '../characters/jiaohuaLin/jiaohuaLinFlags';
import { shadowOfTheEmperorVIGlitch } from '../monsters/mysticalRegion/shadowOfTheEmperor';
import { glitchPlusBlessing } from '../mysticalRegion/blessings/glitch';
import { unseenCalamityPassageRepaired } from './moHaolang/unseenCalamityFlags';
import {
  attunementResearchPrepared,
  attunementPatternAdapted,
  attunementReplicationComplete,
} from './questFlags';

export const replicatingAttunement: Quest = {
  name: 'A Pattern of Your Own',
  category: 'side',
  description:
    "You recovered the matrix that imprinted the inheritance's equipment. Find someone who can help you understand the ancient formation and reproduce its work.",
  rewards: [],
  steps: [
    {
      kind: 'condition',
      hint: 'Find someone who knows how to work with reward formations.',
      completionCondition: unseenCalamityPassageRepaired,
    },
    {
      kind: 'speakToCharacter',
      character: jiaohuaLinName,
      hint: 'Bring the attunement matrix to Jiaohua Lin.',
      optionalDialogues: [
        {
          character: moHaolangName,
          name: 'Ask about the attunement matrix',
          event: [
            {
              kind: 'text',
              text: 'You explain what you found in the ruins and hold out the matrix. Mo Haolang takes it by the bronze rim, turning it to examine the connections underneath.',
            },
            {
              kind: 'speech',
              character: moHaolangName,
              pose: 'thoughtful',
              text: `"Hmph. You brought the drawings too, I hope."`,
            },
            {
              kind: 'text',
              text: 'You pass them over. He spreads the sheets across his knee, following the channels from the pillars to the recesses. When you describe the pattern beneath the relic casing, he brings the frame closer to his eyes.',
            },
            {
              kind: 'speech',
              character: moHaolangName,
              pose: 'thoughtful',
              text: `"So it leaves the pattern in the equipment. Useful. And you want to make more." He taps the inlet beneath the frame. "What fed this?"`,
            },
            {
              kind: 'text',
              text: 'You point out the supply channel on your drawing and explain how far you could trace it before it disappeared into the walls.',
            },
            {
              kind: 'speech',
              character: moHaolangName,
              text: `"Then start there. You can copy every mark on these plates and still get nothing if you feed them the wrong flow. You need to see the rest working."`,
            },
            {
              kind: 'speech',
              character: moHaolangName,
              pose: 'offering',
              text: `He hands you the frame. "Find the Lin princess. After what we did in that mystical region, I'm sure she can find a way to use its formation to integrate this."`,
            },
          ],
        },
        {
          character: shiShuName,
          name: 'Research the attunement matrix',
          event: [
            {
              kind: 'speech',
              character: shiShuName,
              text: `"Of course. What have you brought me?" Shi Shu moves her open book aside as you set the frame on her desk. "Oh, you have recovered quite a substantial piece. May I?"`,
            },
            {
              kind: 'text',
              text: 'You turn it towards her and lay your drawings beside it. She listens while you describe the hall, stopping you once to ask whether the relic retained its pattern after you removed it.',
            },
            {
              kind: 'speech',
              character: shiShuName,
              pose: 'thoughtful',
              text: `"How interesting. Usually the treasure reaches us and everything that made it possible stays buried. Here you have brought back both."`,
            },
            {
              kind: 'text',
              text: 'You ask if she can help you reproduce the attunements. Shi Shu studies the plates through her glasses, then carefully lowers the frame onto your drawings.',
            },
            {
              kind: 'speech',
              character: shiShuName,
              pose: 'smiling',
              text: `"I would be delighted to help with the research. But I should send you to someone who can examine the formation first. Otherwise we may spend weeks looking under the wrong subject."`,
            },
            {
              kind: 'speech',
              character: shiShuName,
              pose: 'pointing',
              text: `"Jiaohua Lin oversees the research at the Tomb of Lu Bu Lin. The Mystical Region still produces its rewards, so she may be able to compare your discovery with a complete formation. Take the drawings as well. The position of a piece can tell us as much as the piece itself."`,
            },
            {
              kind: 'speech',
              character: shiShuName,
              text: `"Would you leave me a copy? If you succeed, I would very much like an account for the archives. A method other cultivators can actually follow, with the difficult parts included."`,
            },
            {
              kind: 'text',
              text: 'She brings you paper and ink. You copy the arrangement of the hall while she records the visible inscriptions, then gather the matrix and your original drawings.',
            },
          ],
        },
        {
          character: diaoShuName,
          name: 'Show the attunement matrix',
          event: [
            {
              kind: 'speech',
              character: diaoShuName,
              pose: 'smiling',
              text: `"Ah, {forename}! Something from the ruins? Come in, let me clear a space." Diao Shu scoops a pile of papers onto another pile as you bring out the matrix. "You managed to get all of that out intact?"`,
            },
            {
              kind: 'text',
              text: 'You tell her about the guardian and the formation exposed beneath the fallen stone. She leans across the table to look between the plates, asking you to tilt the frame towards the light.',
            },
            {
              kind: 'speech',
              character: diaoShuName,
              pose: 'startled',
              text: `"There are more carvings inside! How many layers... no, leave it together for now. Did you mark which way it sat? And the height of the recesses? We should get someone into that hall before it shifts again."`,
            },
            {
              kind: 'text',
              text: 'You unfold your drawings over the cleared space. Diao Shu reaches for her brush, but you keep a hand on the frame and explain what you want to do with it.',
            },
            {
              kind: 'speech',
              character: diaoShuName,
              pose: 'thoughtful',
              text: `"Make the attunements yourself? Oh, that would be worth trying! We could compare the results against the relics, see which parts of the pattern survive..." She pulls a fresh sheet towards her, then looks back up at you. "You should take this to Jiaohua Lin."`,
            },
            {
              kind: 'speech',
              character: diaoShuName,
              text: `"At the Tomb of Lu Bu Lin. She is working on the Mystical Region, and its reward formations are still running. Much better than trying to put your hall back together from whatever survives the fall. Let her see the matrix beside a working example."`,
            },
            {
              kind: 'speech',
              character: diaoShuName,
              pose: 'examining',
              text: `"But let me copy these first! And show me where the entrance was. Even if she gets this working, there is still a whole hall up there to investigate."`,
            },
            {
              kind: 'text',
              text: 'You pull up a stool and go through the drawings with her. By the time you put the matrix away, she has filled two sheets with notes and begun sketching your route through the ruins.',
            },
          ],
        },
      ],
      completionCondition: attunementResearchPrepared,
      event: [
        {
          kind: 'speech',
          character: jiaohuaLinName,
          pose: 'serious',
          text: `Jiaohua clears her drawings from the table as you approach with the matrix. "Set it here. Let me see the underside."`,
        },
        {
          kind: 'text',
          text: 'You place the matrix on the table. Jiaohua leans in close, poking the strange device with one hand.',
        },
        {
          kind: 'speech',
          character: jiaohuaLinName,
          pose: 'thoughtful',
          text: `"Interesting." She says, lifting it and turning it over. "It really is similar to the formation of a mystical region. I'm sure we can integrate this into the regions as a whole, and combine the reward formations into one."`,
        },
        {
          kind: 'speech',
          character: jiaohuaLinName,
          pose: 'serious',
          text: `"We'll use a single chamber again. Help me join the matrix to its reward formation, and you can test it inside." Jiaohua sets a key beside your matrix. "Mind you, I still haven't worked out how to get rid of the guardian. You'll have to handle that part."`,
        },
        { kind: 'flag', flag: attunementResearchPrepared, value: '1', global: true },
      ],
    },
    {
      kind: 'event',
      hint: 'Help Jiaohua integrate the matrix at the tomb, then defeat the guardian of the altered trial.',
      completionCondition: attunementReplicationComplete,
      event: {
        location: tombOfLuBuLinName,
        steps: [
          {
            kind: 'speech',
            character: jiaohuaLinName,
            text: `Jiaohua beckons you to the pedestal, where a bronze frame stands beside her key. "Bring the matrix over, {forename}. Everything's ready."`,
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: `${attunementPatternAdapted} == 0`,
                children: [
                  {
                    kind: 'text',
                    text: 'You seat the matrix in a bronze frame beside the pedestal and join its channels to the inscription. Jiaohua feeds qi through the key, and three sets of glyphs flare beneath your hands. The jade plates begin to rattle in their frame.',
                  },
                  {
                    kind: 'speech',
                    character: jiaohuaLinName,
                    pose: 'shouting',
                    text: `"Too much through the imprint! Here, split the supply." Jiaohua holds the plates apart while you reach for the loose nodes. "I'll keep these channels open. You connect them to the reward formation."`,
                  },
                  {
                    kind: 'formationPuzzle',
                    displayName: 'The Divided Current',
                    flagPrefix: 'attunementIntegration',
                    layout: `
      # # # # # _ _ _ # # a6 # #
      . . . . . _ _ _ . . . . .
      . . eLR34 . . _ _ _ . . . . .
      . . . . . _ _ _ . . . . .
      # # # # # _ _ _ # # # # #
      _ _ _ _ _ _ _ _ _ _ _ _ _
      _ _ . . . . . . . . . _ _
      _ _ . . . . . . . . . _ _
      _ _ . . . . . . . . . _ _
      _ _ . . . . . . . . . _ _
      _ _ s3 . . . . . . . s6 _ _
                    `,
                    pool: {
                      nodes: [
                        { nodeId: 'portalEntranceVermillion', count: 1 },
                        { nodeId: 'portalExitVermillion', count: 3 },
                        { nodeId: 'mergeOpposite', count: 1 },
                        { nodeId: 'multiplyForward', count: 1 },
                        { nodeId: 'addOne', count: 1 },
                        { nodeId: 'turnLeft', count: 2 },
                        { nodeId: 'turnRight', count: 2 },
                      ],
                      glyphs: [],
                    },
                    winCondition: [
                      { glyph: 'eLR34', minActivated: 1 },
                      { glyph: 'a6', minActivated: 1 },
                    ],
                    success: [
                      {
                        kind: 'speech',
                        character: jiaohuaLinName,
                        pose: 'smiling',
                        text: `"There!" Jiaohua releases the plates, and they settle into place without a tremor. "It's taking the pattern. Let me open it for you!"`,
                      },
                      { kind: 'flag', flag: attunementPatternAdapted, value: '1', global: true },
                    ],
                    failure: [
                      {
                        kind: 'text',
                        text: 'The jade plates slam together. Jiaohua snatches the key from its socket as you pull your hands clear of the hot frame. You lift the matrix out together and set it aside to cool.',
                      },
                      { kind: 'exit', preventQuestStepCompletion: true },
                    ],
                  },
                ],
              },
              {
                condition: '1',
                children: [
                  {
                    kind: 'speech',
                    character: jiaohuaLinName,
                    pose: 'serious',
                    text: `"The pattern is still holding. You only need to deal with the guardian." Jiaohua fits the key into the pedestal as you take your place beside the entrance.`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: 'Jiaohua presses the key into its socket, opening a doorway between the columns. You step through into a chamber flooded with moonlight. Across it stands the Shadow of the Emperor, its robes breaking into strips of colour that stretch across the floor. It lifts a hand. A ring of stars ignites above you.',
          },
          {
            kind: 'combat',
            enemies: [
              {
                ...shadowOfTheEmperorVIGlitch,
                statMultipliers: { power: 3, hp: 3 },
                spawnCondition: {
                  hpMult: shadowOfTheEmperorVIGlitch.spawnCondition?.hpMult ?? 1,
                  buffs: [
                    ...(shadowOfTheEmperorVIGlitch.spawnCondition?.buffs ?? []),
                    { ...glitchPlusBlessing.buff, stacks: glitchPlusBlessing.stacks },
                  ],
                },
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You throw yourself back through the entrance as starlight tears across the chamber. Jiaohua pulls the key free, cutting off the glare. The matrix still glows beside the pedestal.',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
            victory: [
              {
                kind: 'text',
                text: 'The last stars go dark as the creature falls. Light gathers where it stood, compressing into a gem small enough to close your hand around. Through its surface you can see the pattern from the matrix, etched deep into the crystal.',
              },
              {
                kind: 'addItem',
                item: {
                  name: attunementGem.name,
                  dropAttunements: { realm: 'lifeFlourishing', count: 2 },
                },
                amount: '1',
              },
              {
                kind: 'text',
                text: 'You carry it through the entrance. Jiaohua reaches for your hand, turning the gem towards the light while you still hold it.',
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'smiling',
                text: `"We did it! Look, even the inner channels!" Jiaohua runs a finger over the gem, then looks up at you. "And you can carry the imprint away. Choose your own equipment for it!"`,
              },
              {
                kind: 'text',
                text: "Together you secure the matrix beneath the pedestal. A spare key on Jiaohua's table begins to shine. She holds it beside the gem in your hand, and you trace the same pattern through both.",
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'thoughtful',
                text: `"It's in this one too. The regions can produce these gems now! You'll need a key capable of yielding transcendent rewards. The weaker trials won't have enough power for the imprint."`,
              },
              { kind: 'removeItem', item: { name: attunementMatrix.name }, amount: '1' },
              { kind: 'flag', flag: attunementReplicationComplete, value: '1', global: true },
            ],
          },
        ],
      },
    },
  ],
};
