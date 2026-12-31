import { Quest } from '../../types/quest';
import { forewomanKuangName } from '../characters/characterNames';
import { flare } from '../items/flares/flares';
import { spiritOreMineName } from '../locations/locationNames';
import { yinyingMine, yinyingQitherCliff, yinyingQitherVein } from '../locations/sect/yinyingMine';
import { yinyingShadowIV } from '../monsters/mine/yinyingShadow';
import { forewomanKuangSpokenTo } from './questFlags';
import { createQuestionAnswerList } from '../../util/createQuestionAnswerList';
import { alpha } from '../../util/alphaBuff';
import { shadowSpewer } from '../monsters/mine/shadowSpewer';
import { abyssalFury } from '../monsters/mine/abyssalFury';
import { yinyingshiIV } from '../monsters/mine/yinyingshi';
import { yingniaoIV } from '../monsters/mine/yingniao';
import { getNumericReward } from '../../util/getNumericReward';

// Quest flags
const shadowsBeneathPillarDiscovered = 'shadowsBeneathPillarDiscovered';
const shadowsBeneathJournalFound = 'shadowsBeneathJournalFound';
export const minePillarDiscovered = 'minePillarDiscovered';
export const minePillarCompleted = 'minePillarCompleted';
export const theWoundFound = 'theWoundFound';

export const shadowsBeneath: Quest = {
  name: 'Shadows Beneath',
  description:
    'The Yinying Mine serves as a trial ground for cultivators, and a source of crucial resources, but a sinister shadow lurks deep within.',
  category: 'main',
  steps: [
    {
      kind: 'condition',
      completionCondition: forewomanKuangSpokenTo,
      hint: 'Go to the Yinying Mine and talk to the Forewoman.',
    },
    {
      kind: 'condition',
      completionCondition: 'shadowSickness >= 1',
      hint: 'Explore deeper into the mine.',
    },
    {
      kind: 'event',
      hint: 'Return to Forewoman Kuang and ask about the deeper areas of the Yinying Mine.',
      event: {
        location: spiritOreMineName,
        steps: [
          {
            kind: 'text',
            text: 'You find Forewoman Kuang examining a map of the mine tunnels, her brow furrowed in concentration.',
          },
          {
            kind: 'speech',
            character: forewomanKuangName,
            text: `"Ah, {boy/girl}, back again? What is it this time?"`,
          },
          ...createQuestionAnswerList(
            'q',
            [
              {
                question: `"What can you tell me about the history of this mine?"`,
                answer: [
                  {
                    kind: 'speech',
                    character: forewomanKuangName,
                    text: `"Curious about history, are we?" She sets down her brush. "The mine itself is old. Very old. Story has it that it was here long before our sect claimed these mountains, before Dong Tiang's empire even."`,
                  },
                  {
                    kind: 'speech',
                    character: forewomanKuangName,
                    pose: 'shrugging',
                    text: `"At this point most of it is speculation, but legend says Ru Gong himself discovered this place. The ore here is unique, infused with intense and unique spiritual essence. One of the few places in the world with the natural resources to fuel his ascension. But the shadows... apparently, they weren't always here."`,
                  },
                  {
                    kind: 'speech',
                    character: forewomanKuangName,
                    text: `"The old scrolls speak of a cataclysm during the first ascender's final years. Something about 'the boundary weakening' and 'the pillars that hold back the void.' What it means is unclear, and current scholarly thought says its all poetic exaggeration."`,
                  },
                  {
                    kind: 'text',
                    text: 'She pauses, glancing around as if to ensure no one else is listening.',
                  },
                  {
                    kind: 'speech',
                    character: forewomanKuangName,
                    pose: 'shrugging',
                    text: `"Though I've seen things in the deepest tunnels that make me wonder. Ancient formations, corridors that seem to shift when you're not looking. And sometimes, echoes of voices speaking a language no one understands. Maybe there's something to the legends after all."`,
                  },
                ],
              },
              {
                question: `"Have you lost any miners recently?"`,
                answer: [
                  {
                    kind: 'speech',
                    character: forewomanKuangName,
                    pose: 'stern',
                    text: `"Always." Her face hardens. "The shadows claim at least one or two each month. But recently..." She hesitates. "I sent three scouts to investigate strange readings from the lower depths. None returned."`,
                  },
                  {
                    kind: 'speech',
                    character: forewomanKuangName,
                    pose: 'weary',
                    text: `"The last scout, Feng Li, was experienced. Smart. Wouldn't take unnecessary risks. He reported something about 'formations activating' and 'ancient structures' before his communication crystal went dark."`,
                  },
                  {
                    kind: 'speech',
                    character: forewomanKuangName,
                    pose: 'stern',
                    text: `"If you're planning to go deeper, perhaps you could keep an eye out for their remains... or their journals. Feng Li always kept meticulous notes, and he had a specially treated, shadow-resistant satchel for his research materials. The satchel might have protected his journal even if he didn't make it."`,
                  },
                  {
                    kind: 'text',
                    text: 'She reaches into her pocket and pulls out a small metallic device shaped like a compass.',
                  },
                  {
                    kind: 'speech',
                    character: forewomanKuangName,
                    pose: 'offering',
                    text: `"This is a resonance tracker, keyed to the unique spiritual signature of Feng's research equipment. It might help you locate his journal if it survived. Take it, I've got others."`,
                  },
                ],
              },
            ],
            {
              question: `"I'd like to explore the deeper regions of the mine."`,
              answer: [
                {
                  kind: 'speech',
                  character: forewomanKuangName,
                  text: `"So the lichen wants to go deeper, eh? Most who delve too far never return, you know." She studies you with a critical eye. "But I suppose you've proven yourself capable enough with that shadow disciple business."`,
                },
                {
                  kind: 'speech',
                  character: forewomanKuangName,
                  pose: 'stern',
                  text: `"Before I let you go any further, I need to know you're prepared. The shadows down there... they're different. More concentrated. More... hungry. If you want to explore those depths, you'll need at least 50 Yinying Flares to cut through the darkness, and even then, I can't guarantee your safety."`,
                },
              ],
            },
            true,
          ),
        ],
      },
    },
    {
      kind: 'collect',
      item: flare.name,
      hint: 'Gather 50 Yinying Flares to explore the deep shadows ({held} held).',
      amount: 50,
    },
    {
      kind: 'event',
      hint: 'Return to Forewoman Kuang with the flares.',
      event: {
        location: spiritOreMineName,
        steps: [
          {
            kind: 'speech',
            character: forewomanKuangName,
            text: `"I see you've got the flares. Good." She points to a tunnel marked with a skull symbol on her map. "There's a disturbance in this area. The shadows are behaving... strangely. I've lost three scouts trying to investigate. If you're truly determined to go deeper, start there."`,
          },
          {
            kind: 'speech',
            character: forewomanKuangName,
            pose: 'stern',
            text: `"Listen carefully, {boy/girl}. The mine and its shadows have existed since long before the sect was founded. It has claimed more lives than I can count. If you find anything unusual, report back to me immediately. I don't want to lose another disciple."`,
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Search for signs of the missing scouts in the deep mine.',
      completionCondition: shadowsBeneathJournalFound,
      event: {
        location: spiritOreMineName,
        steps: [
          {
            kind: 'text',
            text: "Following the resonance tracker's guidance, you descend into the mine's lower reaches. The air grows thick with shadow-qi, each breath heavy in your lungs. Soon the regular mining tunnels give way to rougher passages, untouched and unexplored. The tracker's needle spins faster now, pointing insistently into the darkness ahead.",
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Enter the deep shadows',
                condition: {
                  kind: 'item',
                  item: { name: flare.name },
                  amount: 50,
                },
                children: [
                  {
                    kind: 'location',
                    location: yinyingMine.name,
                  },
                  {
                    kind: 'removeItem',
                    item: { name: flare.name },
                    amount: '50',
                  },
                  {
                    kind: 'text',
                    text: 'You light your flares and venture into the oppressive darkness. The shadows here seem to resist your intrusion, swirling and coalescing into grotesque shapes that vanish when you look directly at them. Then, they strike.',
                  },
                  {
                    kind: 'combat',
                    enemies: [alpha(yinyingshiIV), alpha(yingniaoIV), alpha(yinyingShadowIV)],
                    victory: [],
                    defeat: [
                      {
                        kind: 'text',
                        text: 'The shadows overwhelm you, forcing you to retreat. Your flares sputter and die as you flee back toward the safety of the upper mine.',
                      },
                      {
                        kind: 'exit',
                      },
                    ],
                  },
                  {
                    kind: 'text',
                    text: 'When the last of the shadows clear, you find yourself beside a collapsed alcove. The resonance tracker hums, its needle spinning wildly. You are evidently close to your destination.',
                  },
                  {
                    kind: 'text',
                    text: 'Looking around for a moment makes it obvious that this is the site of a recent struggle. The walls and floor are shattered, long petal-shaped gouges carved along the stone. To one side the wall is stained with a viscous black ichor, and the air is thick with the scent of corruption.',
                  },
                  {
                    kind: 'text',
                    text: 'Amidst the rubble, you spot a glint of treated leather. With careful movements, you shift the rock to reveal a shadow-resistant satchel, miraculously intact. Beside it is what seems to be a finger. Your heart drops as you realise the fate of the scouts. The mine has claimed them.',
                  },
                  {
                    kind: 'text',
                    text: 'Offering a quick prayer for their souls, you search the satchel. It is torn and bears signs of a desperate struggle, but its protective enchantments held against the violence. Within is a set of flares and some other supplies, and a pristine leather-bound journal.',
                  },
                  {
                    kind: 'addItem',
                    item: { name: flare.name },
                    amount: '100',
                  },
                  {
                    kind: 'choice',
                    choices: [
                      {
                        text: 'Read the journal',
                        children: [
                          {
                            kind: 'text',
                            text: 'The journal belongs to Feng Li, all scribed in scrawling, messy script that takes you some time to decipher. It seems to detail his research into the strange resonance readings:',
                          },
                          {
                            kind: 'text',
                            text: "<i>Initial descent. Standard shadow concentrations. Resonance tracker picking up faint & unusual energy signatures deeper in. Forewoman Kuang's concerns about readings seem justified.</i>",
                          },
                          {
                            kind: 'text',
                            text: '<i>Tunnel structure has changed. Walls are unnaturally smooth & bear traces of ancient formation work. But not consistent with known techniques or natural formations. Possible pre-sect activity? Must consult sect archives for historical details.</i>',
                          },
                          {
                            kind: 'text',
                            text: '<i>More readings deeper detected. Strangely consistent with qither. Source appears to be a large vein of something unknown. Stretches deeper than the detector can read. Must end close by.</i>',
                          },
                          {
                            kind: 'text',
                            text: '<i>Attempt to reach source failed. Shadows grow thick the closer we get. Other access points from readings seem deeper beyond our ability to reach. We need to break through here. Will regroup and retry.</i>',
                          },
                          {
                            kind: 'text',
                            text: 'The rest of the journal is a jumbled mess of notes on rock compositions, formation patterns, cooking recipes, and other random thoughts. But there is enough for you to piece together where the source he wrote of was located. If you really want to explore the secrets of the mine, you know where to go next.',
                          },
                          {
                            kind: 'flag',
                            flag: shadowsBeneathJournalFound,
                            value: '1',
                            global: true,
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
              {
                text: 'Turn back',
                children: [
                  {
                    kind: 'text',
                    text: 'You decide the risk is too great for now.',
                  },
                  {
                    kind: 'exit',
                  },
                ],
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Explore the qither source in the deep mine.',
      completionCondition: shadowsBeneathPillarDiscovered,
      event: {
        location: spiritOreMineName,
        steps: [
          {
            kind: 'text',
            text: "Feng Li's scrawled directions have led you here, to a jagged fissure in the rock that swallows your torchlight whole. Cold air seeps from within, carrying the faint hum of something vast. Whatever killed those scouts waits below. So does the qither source.",
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Enter the deep shadows',
                condition: {
                  kind: 'item',
                  item: { name: flare.name },
                  amount: 50,
                },
                children: [
                  {
                    kind: 'text',
                    text: "You light the first of your flares and step into the oppressive darkness. The shadow here is unlike any you've encountered before, it feels almost solid, pressing against you from all sides.",
                  },
                  {
                    kind: 'location',
                    location: yinyingMine.name,
                  },
                  {
                    kind: 'removeItem',
                    item: { name: flare.name },
                    amount: '50',
                  },
                  {
                    kind: 'text',
                    text: 'With each step deeper, the air grows colder and heavier with qi. The tunnel walls are no longer rough-hewn but smoothly polished, with strange, shifting patterns etched into their surface. Shadows almost thick enough to touch ooze from the patterns, falling and coiling around your feet like living things.',
                  },
                  {
                    kind: 'text',
                    text: 'Then the tunnel tightens, the darkness only barely illuminated by the eerie glow of your flares. The shadows here pulse and writhe, forming shapes that seem to watch you with countless eyes. You can feel their hunger, their desire to consume you.',
                  },
                  {
                    kind: 'combat',
                    enemies: [alpha(shadowSpewer), alpha(abyssalFury)],
                    victory: [
                      { kind: 'location', location: yinyingQitherVein.name },
                      {
                        kind: 'text',
                        text: 'As the last shadow dissipates, you notice the tunnel ahead opens into a vast chamber. The flares barely illuminate what lies before you, an impossible sight. The entire wall is threaded with veins of what appears to be milky jade, stretching upward into darkness and outward beyond the reach of your light, every inch of it pulsing with a power that shakes the very air.',
                      },
                      { kind: 'location', location: yinyingQitherCliff.name },
                      {
                        kind: 'text',
                        text: 'You approach it slowly, hands held out in wonder. It calls to you, a whisper in the back of your mind. But it is only when you are right up against its impossibly vast surface that you see the truth. It is not perfect and unblemished like it appeared from a distance. Corruption lies within it, ugly jagged cracks that pulse with the same shadows that surround you.',
                      },
                      {
                        kind: 'text',
                        text: 'This must be the qither vein Feng Li wrote about. A thing of unimaginable power, but broken. Tainted. You back away slowly, the shadows around you shifting and writhing as if in response to your presence. You can feel their anger, their hunger. With quick steps, you head back to report your discovery to Forewoman Kuang before they can strike once more.',
                      },
                      {
                        kind: 'flag',
                        flag: shadowsBeneathPillarDiscovered,
                        value: '1',
                        global: true,
                      },
                    ],
                    defeat: [
                      {
                        kind: 'text',
                        text: 'The shadows overwhelm you, forcing you to retreat. Your flares sputter and die as you flee back toward the safety of the upper mine.',
                      },
                      {
                        kind: 'exit',
                      },
                    ],
                  },
                ],
              },
              {
                text: 'Turn back',
                children: [
                  {
                    kind: 'text',
                    text: 'You decide the risk is too great for now.',
                  },
                  {
                    kind: 'exit',
                  },
                ],
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Report your discovery to Forewoman Kuang.',
      event: {
        location: spiritOreMineName,
        steps: [
          {
            kind: 'speech',
            character: forewomanKuangName,
            pose: 'startled',
            text: `"You found WHAT?" Forewoman Kuang's eyes widen in disbelief. "A structure of pure qither? And Feng Li's journal? Let me see that."`,
          },
          {
            kind: 'text',
            text: 'She reads through the journal quickly, her expression growing increasingly grim.',
          },
          {
            kind: 'speech',
            character: forewomanKuangName,
            pose: 'startled',
            text: `"So it's true then. The old legends weren't just stories." She pulls out a worn scroll from her robes and unrolls it hastily.`,
          },
          {
            kind: 'speech',
            character: forewomanKuangName,
            pose: 'weary',
            text: `"Now this is old, old history. Hard to determine if it's true or not. Scrolls this age have been copied and recopied so many times that the original meaning can be completely distorted and lost." She squints, and traces a finger along the parchment. "The nine mountains, and by extension the Yinying Mine, have been a center of cultivation efforts since the first ascender. And there's a reason for that."`,
          },
          {
            kind: 'speech',
            character: forewomanKuangName,
            text: `"The qi here, it is one of the only places in Linghe that has concentrations up to the ninth realm. But the question has always been, why? Why here? What makes the nine mountains so special?"`,
          },
          {
            kind: 'speech',
            character: forewomanKuangName,
            pose: 'pointing',
            text: `Finally her finger lands on a passage and freezes. Taking a breath, she begins to read aloud: "The great support upon which the world rests stands in multiples through the earths and skies. Break and reform, the world shall ascend. The first to the ninth, through the void it will be unmade for the hatred is eternal and unstoppable. The loss of what came first and what made them all is the key to the future. Six shall be one, and the way will open, for the seat of heaven remains empty."`,
          },
          {
            kind: 'speech',
            character: forewomanKuangName,
            pose: 'startled',
            text: `She turns to you, raising an eyebrow. "As you can see, much has been lost in the eons of transcriptions and retranslations. But with what you've found, I think some of it is clear. See at the start, 'The great support on which the world rests'? If there really is a qither source of the size and power you describe, I think what it means is that the depths hold a fragment of a <gold>soul pillar</gold>."`,
          },
          {
            kind: 'speech',
            character: forewomanKuangName,
            text: `"How it has managed to escape the confines of a cultivators soul, I do not know. Everything I have read about the realms beyond Core Formation suggest that such a thing is impossible. But regardless, such a thing would be a power beyond anything we have ever seen. And would perfectly explain the source of the qi that makes our nine mountains so special."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"What should I do about it?"`,
                children: [
                  {
                    kind: 'speech',
                    character: forewomanKuangName,
                    pose: 'stern',
                    text: `"You need to investigate further. The potential findings are too great to ignore. So please, go deeper. Find its source." Her eyes shine with an excitement that you haven't seen before. "But be careful. The shadows are restless, and I fear they may be drawn to the qither's power."`,
                  },
                ],
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'condition',
      hint: "Find the qither source's origin.",
      completionCondition: minePillarDiscovered,
    },
    {
      kind: 'condition',
      hint: "Enter the qither source's heart.",
      completionCondition: minePillarCompleted,
    },
    {
      kind: 'event',
      hint: 'Return to Forewoman Kuang with your discoveries.',
      event: {
        location: spiritOreMineName,
        steps: [
          {
            kind: 'text',
            text: `As you recount your discoveries in the depths, Forewoman Kuang listens intently, her expression shifting from disbelief to awe. Then to a rueful look of pride.`,
          },
          {
            kind: 'speech',
            character: forewomanKuangName,
            pose: 'startled',
            text: `"By the Heavens... What you have found is so beyond what I expected. Not such a little lichen after all, are you?" She reaches out and pats you on the shoulder. "You're beyond me, certainly."`,
          },
          {
            kind: 'speech',
            character: forewomanKuangName,
            pose: 'weary',
            text: `She pauses there for a moment, then shakes her head and continues. "Right, right. So you aren't the only one I've tasked with some investigations into this matter. The others too have come back with some interesting findings. The taint you described in the outer reaches of the qither vein? That seems to be a common theme. From what we can tell, the shadows are coming from it, each dense area of shadow can be traced back to a single sliver of the qither vein."`,
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: `realm > 5`,
                children: [
                  {
                    kind: 'speech',
                    character: forewomanKuangName,
                    pose: 'shrugging',
                    text: `"Now, correct me if I'm wrong as I'm no Pillar Creation cultivator myself, but a soul pillar should not be doing anything of this sort. The shadow corrosion sounds like a <i>corruption</i> of the qither, not a natural part of it. My opinion? It's the very source of the shadows in the mine. Ru Gong was the father of blood corruption, maybe this is a remnant of his pillar?" She shrugs. "But I don't know, I'm just speculating."`,
                  },
                ],
              },
              {
                condition: `realm == 5`,
                children: [
                  {
                    kind: 'speech',
                    character: forewomanKuangName,
                    pose: 'shrugging',
                    text: `"Now, correct me if I'm wrong as I'm no Pillar Creation cultivator myself unlike you, but a soul pillar should not be doing anything of this sort. The shadow corrosion sounds like a <i>corruption</i> of the qither, not a natural part of it. My opinion? It's the very source of the shadows in the mine. Ru Gong was the father of blood corruption, maybe this is a remnant of his pillar?" She shrugs. "But I don't know, I'm just speculating."`,
                  },
                ],
              },
              {
                condition: `realm < 5`,
                children: [
                  {
                    kind: 'speech',
                    character: forewomanKuangName,
                    pose: 'shrugging',
                    text: `"Now this is speculation, but a soul pillar should not be doing anything of this sort, no? I'm not yet a Pillar Creation cultivator after all. The shadow corrosion sounds like a <i>corruption</i> of the qither, not a natural part of it. My opinion? It's the very source of the shadows in the mine. Ru Gong was the father of blood corruption, maybe this is a remnant of his pillar?" She shrugs. "But I don't know, I'm just speculating."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: forewomanKuangName,
            text: `"Regardless, I think we finally have a lead on dealing with this awful shadow. If we can find a way to purify the qither, we might be able to restore the balance and drive the shadows back. Now, all the veins we have found so far seem to have the corruption emanating from much deeper. If you didn't see such a source in the thing you entered, then maybe it is deeper still."`,
          },
          {
            kind: 'speech',
            character: forewomanKuangName,
            pose: 'pointing',
            text: `"So please, go deeper. Find the source of the corruption. I know you can do it."`,
          },
          {
            kind: 'speech',
            character: forewomanKuangName,
            pose: 'offering',
            text: `"Here, for your efforts so far I can at least reward you with what is within my power."`,
          },
          {
            kind: 'favour',
            amount: '' + Math.floor(getNumericReward(1000, 'pillarCreation', 'Late')),
          },
          {
            kind: 'money',
            amount: '' + Math.floor(getNumericReward(2000, 'pillarCreation', 'Early')),
          },
          {
            kind: 'speech',
            character: forewomanKuangName,
            pose: 'weary',
            text: `"It's hardly enough for what you've accomplished, but it's all I can offer. Now go, rest. You've earned it."`,
          },
        ],
      },
    },
    {
      kind: 'condition',
      hint: 'Descend deeper into the mine and find the source of the corruption.',
      completionCondition: theWoundFound,
    },
    {
      kind: 'condition',
      hint: 'Seal the wound at the root of the mine. (Not available in this game version)',
      completionCondition: '0',
    },
  ],
  rewards: [],
};
