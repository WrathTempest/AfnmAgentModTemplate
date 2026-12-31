import { Quest } from '../../../types';
import { jiaohuaLinName, jiaohuaLinUnlocked } from '../../characters/jiaohuaLin/jiaohuaLinFlags';
import { moHaolangName } from '../../characters/moHaolang/moHaolangFlags';
import {
  unseenCalamityGuardianDefeated,
  unseenCalamityPassageRepaired,
  unseenCalamityPlateRepaired,
  unseenCalamityStepsVersion,
  unseenCalamityTombMeeting,
} from './unseenCalamityFlags';
import { mysticalRegionProgress } from '../questFlags';
import { flag, itemFlag } from '../../../util/flag';
import { getRelPathFlag } from '../../../util/getRelPathFlag';
import { yichanFormationCoreGiven } from '../../characters/tidaoFeng/tidaoFengFlags';
import { yichanCoreLeftAlone, yichanCoreTaken, yichanGivenToMo } from '../../flags/eventFlags';
import { yichanFormationCore } from '../../items/pillarShards/pc/sources/yichanFormationCore';
import { settlementNames, tombOfLuBuLinName } from '../../locations/locationNames';
import { mysticalRegionPillar } from '../../locations/qiCondensation/mysticalRegion';
import { roarOfTheEmperorGlitch } from '../../monsters/mysticalRegion/roarOfTheEmperor';
import { glitchPlusBlessing } from '../../mysticalRegion/blessings/glitch';
import { genericMaleCultivator2 } from '../../characters/genericMaleCultivator2';

export const unseenCalamity: Quest = {
  name: 'Unseen Calamity',
  displayName: `Unseen Calamity - Tomb of Lu Bu Lin`,
  description:
    'Your recount of your findings in the Mystical Region to Mo Haolang has him researching options that may shed light on the full picture.',
  category: 'main',
  acceptFlags: { [unseenCalamityStepsVersion]: 1 },
  steps: [
    {
      kind: 'wait',
      months: 9,
      hint: 'Wait for Mo Haolang to summon you after his research.',
    },
    {
      kind: 'event',
      hint: 'Continue your travels while you await word from Mo Haolang.',
      locations: settlementNames,
      event: {
        location: '',
        steps: [
          {
            kind: 'text',
            text: `A cultivator catches up with you as you make your way through the settlement. He holds out a folded note with your name written across it.`,
          },
          {
            kind: 'speech',
            character: genericMaleCultivator2.name,
            text: `"{forename}? I've been asking after you. Mo Haolang sent me to deliver this."`,
          },
          {
            kind: 'text',
            text: `You unfold the note. Mo wants to see you about the tomb. Beneath his message, cramped annotations surround a sketch of joined formation channels.`,
          },
        ],
      },
    },
    {
      kind: 'speakToCharacter',
      character: moHaolangName,
      hint: 'Mo Haolang has sent word that he wishes to see you. Answer his summons.',
      event: [
        {
          kind: 'text',
          text: `You find Mo Haolang seated with a scroll stretched across his knees and hand him the note his messenger delivered. He lays it beside the scroll, moves a stack of papers aside, and gestures for you to sit beside him.`,
        },
        {
          kind: 'speech',
          character: moHaolangName,
          pose: 'offering',
          text: `"Hmph. I've spent quite enough time digging through these damned scrolls." He spreads a diagram between you and hands you a brush and a blank sheet. "Now let's see how much you actually remember. Draw the nearest few cores and the channels joining them."`,
        },
        {
          kind: 'text',
          text: `You draw the nearest cradle and the rows of cores behind it, joining them with the channels you remember. Beyond those, you leave the sheet blank.`,
        },
        {
          kind: 'speech',
          character: moHaolangName,
          pose: 'thoughtful',
          text: `"I've repaired formations built like this. When a core failed, the others took over. Useful, until you had two doing the work of three and nobody had noticed." He taps the neighbouring cradles. "If this works the same way, the trials could carry on while the remaining cores take the strain."`,
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${yichanFormationCoreGiven} == 1`,
              children: [
                {
                  kind: 'speech',
                  character: moHaolangName,
                  pose: 'thoughtful',
                  text: `"And you felt it shudder when you took the core for Tidao. That could have been the others taking the strain. Your 'master' got her treasure, and the rest of us may be left dealing with the consequences."`,
                },
              ],
            },
            {
              condition: `${yichanGivenToMo} == 1`,
              children: [
                {
                  kind: 'speech',
                  character: moHaolangName,
                  text: `"The core you gave me is still sealed away. Shoving it back into a formation we barely understand could make things worse."`,
                },
              ],
            },
            {
              condition: `${yichanCoreLeftAlone} == 1 && ${yichanCoreTaken} != 1`,
              children: [
                {
                  kind: 'speech',
                  character: moHaolangName,
                  text: `"At least you had the sense to leave the core alone. Now we need to get in there and check it. We can't just let it rot."`,
                },
              ],
            },
            {
              condition: `${itemFlag(yichanFormationCore.name)} + storage_${itemFlag(yichanFormationCore.name)} > 0`,
              children: [
                {
                  kind: 'speech',
                  character: moHaolangName,
                  pose: 'stern',
                  text: `"You still have the core. Keep it that way. You've done enough damage without trying to put it back blindly."`,
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'speech',
                  character: moHaolangName,
                  text: `"And we no longer have the core you took. You've made this considerably harder than it needed to be. There may be another way to supply that section, but I'll need to see it."`,
                },
              ],
            },
          ],
        },
        {
          kind: 'speech',
          character: moHaolangName,
          pose: 'pointing',
          text: `"There's a Lin princess who is obsessed with the mystical regions. Take this to her, I've heard she's gathering every scrap of the inheritance she can get her hands on. If anyone has a record of another way into that formation, it'll be among her papers."`,
        },
      ],
    },
    {
      kind: 'condition',
      completionCondition: `${mysticalRegionProgress} >= coreFormation || ${jiaohuaLinUnlocked}`,
      hint: 'Reach Core Formation, then complete a Mystical Region at that realm or higher.',
    },
    {
      kind: 'condition',
      completionCondition: jiaohuaLinUnlocked,
      hint: 'Find Jiaohua Lin at the Tomb of Lu Bu Lin.',
    },
    {
      kind: 'speakToCharacter',
      character: jiaohuaLinName,
      hint: "Compare your drawing of the formation with Jiaohua Lin's research.",
      event: [
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${flag(jiaohuaLinName)}_Partner == 1 || ${getRelPathFlag(jiaohuaLinName, 'sub')} == 1 || ${getRelPathFlag(jiaohuaLinName, 'dom')} == 1`,
              children: [
                {
                  kind: 'speech',
                  character: jiaohuaLinName,
                  pose: 'sensuous',
                  text: `Jiaohua sets her transcription aside, steps close, and kisses you with her hand resting against your cheek. "You can spare me a little time, I hope." Her gaze drops to the paper in your hand. "Though I see I may have competition."`,
                },
              ],
            },
            {
              condition: `${getRelPathFlag(jiaohuaLinName, 'sworn')} == 1`,
              children: [
                {
                  kind: 'speech',
                  character: jiaohuaLinName,
                  pose: 'smiling',
                  text: `Jiaohua sets her transcription aside and clasps your forearm. "There you are. Come and sit with me, {forename}. You can help me settle something."`,
                },
              ],
            },
            {
              condition: `${flag(jiaohuaLinName)}_relationshipIndex >= 1`,
              children: [
                {
                  kind: 'speech',
                  character: jiaohuaLinName,
                  pose: 'smiling',
                  text: `"{forename}." She smiles at you over her transcription. "Have you found something for us to puzzle over, or may I distract you with mine?"`,
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'speech',
                  character: jiaohuaLinName,
                  text: `"{forename}. Have you brought me something interesting?"`,
                },
              ],
            },
          ],
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Mo Haolang helped me draw this. I found this part of a formation between the mystical regions."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: jiaohuaLinName,
          pose: 'startled',
          text: `"Between them?" Jiaohua freezes, then grabs for your drawing. "What!? You must tell what you saw! I <i>need</i> to know."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Cores. Thousands of them, with golden channels running everywhere. I could barely look at the formation without my head hurting."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: jiaohuaLinName,
          pose: 'examining',
          text: `Jiaohua unfolds your drawing across her papers, pushing a scroll aside as she reaches its edge. "And you could walk among them? All these years we've been collecting whatever the trials give us, and you got into the formation itself!" She turns back to you, still holding the sheet flat. "What key did you use?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"My... Master, Tidao, gave me a twisted void key. She wanted an object from the end of the trial, and described exactly what it would look like. One of the cores laid within the channels."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: jiaohuaLinName,
          pose: 'startled',
          text: `"Tidao, your sect elder?" Jiaohua lets go of the drawing. "She knew how to get in there? She even knew what to take? Where could she possibly have found that key?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"She said she had 'liberated' the recipe from the Lin."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: jiaohuaLinName,
          pose: 'stern',
          text: `"From <i>my family</i>?" She pauses, rubbing a hand over her eyes. When she looks up, her normally smiling face is twisted with anger. "That... that... Bitch! Is that why I wasn't able to find a route deeper, because she <i>stole</i> the secrets I've been looking for!?"`,
        },
        {
          kind: 'speech',
          character: jiaohuaLinName,
          pose: 'serious',
          text: `She takes a deep breath, and her face clears. "No, I can't assume theft. It is far more likely some fool in my family sold it to her, unknowning of how valuable such a thing could be." She pulls a blank sheet from the stack beside you and writes out the request, then beckons an attendant. "Take this to the Lin compound. Tell them this is of the utmost urgency. I will find the source."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"The key is spent. Can we find another way in while they look for the recipe?"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: jiaohuaLinName,
          pose: 'examining',
          text: `"Maybe? Show me your diagrams again." Together you pour over the spiralling drawings, before Jiaohua slams a finger down on an intersection. "Hmm, it is strange. The key you entered, you said Tidao mentioned that it was only accessible to those of a lower realm? That likely means the qi within the region has an enhancing effect on the formation itself. So... maybe we need to reduce it?"`,
        },
        {
          kind: 'speech',
          character: jiaohuaLinName,
          pose: 'thoughtful',
          text: `"I have an idea. If we can distort a key to have only a <i>single</i> chamber, maybe that will be low enough for us to be able to pass through the regions barrier to the formation itself beyond." She stands up, stretching. "Leave it with me, and go fetch that friend of yours. I have a feeling that it will need all three of us to keep a region of this kind open long enough for us to enter."`,
        },
        { kind: 'flag', flag: unseenCalamityTombMeeting, value: '1', global: true },
      ],
    },
    {
      kind: 'event',
      hint: 'Join Jiaohua Lin and Mo Haolang at the tomb to open the passage.',
      completionCondition: unseenCalamityPassageRepaired,
      event: {
        location: tombOfLuBuLinName,
        steps: [
          {
            kind: 'text',
            text: `Mo waves you over to the courtyard pedestal. Jiaohua has laid out the entrance plate beside her transcriptions, with brass fittings and engraving tools within reach and a small mystical key placed atop an engravers table. They are both surrounded by a spiralling formation carved into the stone and set with golden metal.`,
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: `${unseenCalamityPlateRepaired} == 0`,
                children: [
                  {
                    kind: 'speech',
                    character: moHaolangName,
                    text: `"{forename}, finally." Mo says, pointing at the formation lines. "Help me finish the inscription. We are distorting the usual region entrance, so we need take up the slack Lu Bu Lin would normally have handled. You take that side, I'll do this."`,
                  },
                  {
                    kind: 'formationPuzzle',
                    flagPrefix: 'unseenCalamityPlate',
                    displayName: 'Entrance Plate Repair',
                    layout: `
    # # .  . #        . s7:v . #
    . . .  # .        . .    . .
    . # .  . .        . .    . .
    . . .  # .        # .    . .
    . . .  . eLRB448  . .    . .
    . # .  # .        # .    . .
    . . .  . .        . .    . .
    . . .  . eTB44:>  . .    . .
    # # s9 . #        . .    # #
  `,
                    pool: {
                      nodes: [
                        { nodeId: 'forkAsymmetricLeft', count: 1 },
                        { nodeId: 'forkAsymmetricRight', count: 1 },
                        { nodeId: 'splitTwo', count: 4 },
                        { nodeId: 'mergeOpposite', count: 3 },
                        { nodeId: 'addTwo', count: 2 },
                        { nodeId: 'turnLeft', count: 5 },
                        { nodeId: 'turnRight', count: 5 },
                      ],
                      glyphs: [],
                    },
                    winCondition: [
                      { glyph: 'eLRB448', minActivated: 1 },
                      { glyph: 'eTB44', minActivated: 1 },
                    ],
                    success: [
                      {
                        kind: 'text',
                        text: `You hold the fittings level as Jiaohua fastens them into the plate, while Mo steadily increases the flow. The brass grows warm beneath your fingers. After some time, light holds all the way around both glyphs.`,
                      },
                      {
                        kind: 'speech',
                        character: moHaolangName,
                        text: `"Good, looks like we are ready. Miss Lin, it is over to you."`,
                      },
                      { kind: 'flag', flag: unseenCalamityPlateRepaired, value: '1', global: true },
                    ],
                    failure: [
                      {
                        kind: 'speech',
                        character: moHaolangName,
                        pose: 'startled',
                        text: `A spark of qi flashes out and hits Mo on the nose, causing him flinch back. "Argh, damnit! {forename}, watch your glyphs. We need to start over, be more attentive next time."`,
                      },
                      { kind: 'exit', preventQuestStepCompletion: true },
                    ],
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: `You nod to Jiaohua. She seats the plate while Mo presses his palm against the pedestal's base. Light spreads through the grooves until an opening stretches between the columns, wide enough for you to step through onto warm stone.`,
          },
          {
            kind: 'text',
            text: `A crowned figure takes shape across the passage ahead of you, its form hazy and continually flickering with a strange force. White robes stir around its feet, and a red light burns in its raised palm. The glow spreads across the walls around you as you set your stance.`,
          },
          {
            kind: 'combat',
            enemies: [
              {
                ...roarOfTheEmperorGlitch,
                statMultipliers: { power: 2, hp: 2 },
                spawnCondition: {
                  hpMult: roarOfTheEmperorGlitch.spawnCondition?.hpMult ?? 1,
                  buffs: [
                    ...(roarOfTheEmperorGlitch.spawnCondition?.buffs ?? []),
                    { ...glitchPlusBlessing.buff, stacks: glitchPlusBlessing.stacks },
                  ],
                },
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: `You stumble back through the opening with heat searing your back. Mo catches your arm and pulls you clear as Jiaohua lifts the plate. A flash of red fills the narrowing gap, and the opening vanishes behind you.`,
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
            victory: [
              {
                kind: 'flag',
                flag: unseenCalamityGuardianDefeated,
                value: '1',
                global: true,
              },
            ],
          },
          { kind: 'clearCharacter' },
          {
            kind: 'text',
            text: `As the creature falls the passage blazes gold, the mists of the region solidifying into something more tangible. Then, with a crack, part of the passage shatters with a jagged crack. And through it you can see wonders.`,
          },
          { kind: 'location', location: mysticalRegionPillar.name },
          {
            kind: 'text',
            text: `Beyond the fracture in the region is a vast plain. Stretching out of sight to every side are rows upon rows of small shining cores, radiating power that seems to warm the very air around you. But it is what's at the center of the plain that catches your attention, a bottomless pit, where something slowly begins rising from the depths. Something colossal.`,
          },
          {
            kind: 'text',
            text: `A translucent expanse stretches above you and plunges into the depths below, glittering with light buried deep within its layers. Through the jagged crack you can see only a portion of it, yet even that leaves you struggling to judge its size. A pillar of radiance and light and power. Around it stretches a formation of staggering complexity. Tens of thousands of interlocking glyphs, each wrapping a core and blazing with qi.`,
          },
          {
            kind: 'text',
            text: `Suddenly, a crack echoes through the space. A glittering piece of the pillar tears free high above you. It tumbles down the face of the fracture, growing from a bright speck into a jagged mass larger than your body. You clutch the seams of the crack as it plunges past the opening and down towards the pit around the pillar. But, before it can disappear from sight the cores erupt with light, a deep vibration surges through the stone beneath your hands, and the falling mass stops dead.`,
          },
          {
            kind: 'text',
            text: `It hangs in the gulf, caught by something. Then, slowly, it begins to rise. Golden light wraps it, bearing it upward to the fracture it tore free. Then, with almost gentle reverence, the shard presses home with a grinding rumble that carries through your bones. But you can see it is not truely repaired. A crooked seam remains around the piece, and as you look further you can see the vast pillar spiderwebbed with similar fractures. Golden light burns around each, holding fast, while countless other glyphs stretch endlessly across the fractured expanse. Each and every core tuned to the singular task of keeping this <i>thing</i> whole.`,
          },
          {
            kind: 'speech',
            character: jiaohuaLinName,
            pose: 'shouting',
            text: `"{forename}! Time's up!" You hear Jiaohua shout, her voice strained and strangely distant. Then the walls of the region shift and warp, and suddenly you are being flung from the entrance to tumble to the stone floor of the tomb.`,
          },
          { kind: 'location', location: tombOfLuBuLinName },
          {
            kind: 'speech',
            character: moHaolangName,
            pose: 'startled',
            text: `"What was there, what did you see?"`,
          },

          {
            kind: 'choice',
            choices: [
              {
                text: `"A pillar, cracked all over. A piece broke off while I was watching, and the formation caught it. It guided it back, but the crack remained. There were cores everywhere, and they all seemed to be holding the whole thing together."`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: moHaolangName,
            pose: 'thoughtful',
            text: `"All that power, just to keep it from falling apart?" Mo looks down at the key. "And Tidao wanted to pull a core out of it for a breakthrough. Damn fool."`,
          },
          {
            kind: 'speech',
            character: jiaohuaLinName,
            pose: 'worried',
            text: `"That's what he sealed away?" Jiaohua takes your arm and helps you up. "{forename}, you have no idea how long I've wanted to see beyond those trials! Could you reach it through the opening?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"I only had time to look. We'd need to keep the region open longer."`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: moHaolangName,
            pose: 'weary',
            text: `"Hmph. Getting you in was hard enough. Still, we've something to work with now." He crouches beside the inscription. "Leave me these drawings, Miss Lin. I'll see what we can do about the time."`,
          },
          {
            kind: 'speech',
            character: jiaohuaLinName,
            pose: 'stern',
            text: `"And I'll find out how Tidao's key let her send you straight inside. My family can spare me the excuses this time." She squeezes your arm. "Next time, {forename}, I want to go with you."`,
          },

          {
            kind: 'speech',
            character: jiaohuaLinName,
            pose: 'smiling',
            text: `"Though we've already done something I've wanted to try for years. We changed a region! If you find any formation patterns you'd like to work into the trials, bring them to me. Let's see what else we can do!"`,
          },
          { kind: 'approval', character: jiaohuaLinName, amount: '2' },
          { kind: 'approval', character: moHaolangName, amount: '2' },
          {
            kind: 'flag',
            flag: unseenCalamityPassageRepaired,
            value: '1',
            global: true,
          },
        ],
      },
    },
    {
      kind: 'condition',
      hint: 'Wait for Jiaohua Lin and Mo Haolang to find a way deeper into the formation. (Not available in this game version.)',
      completionCondition: '0',
    },
  ],
  rewards: [],
};

//quest at the wound for ru gong's formation

//quest at the crucible? ruins, the one the convergence of beasts in the wastes happens, for dong tiang's formation

//quest at the ninth mountain for ying meihua's formation

//quest involving the chunks of land that floated down from the firmasphere for diao gian's formation

//quest in the far far north for te jinshu's formation?
