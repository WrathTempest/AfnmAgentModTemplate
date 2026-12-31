import { Quest } from '../../../types';
import { alpha } from '../../../util/alphaBuff';
import {
  echoesOfTheForgeLordStep3Complete,
  piLipName,
} from '../../characters/piLip/piLipFlags';
import { controlledForging, forcedForging } from '../../crafting/forgelordActions';
import { forgelordSphereChamber } from '../../locations/coreFormation/forgelordSphereChamber';
import { wastelandWorkshopName } from '../../locations/locationNames';
import { madForgespirit } from '../../monsters/coreFormation/madForgeSpirit';
import { forgelordRemains } from '../../monsters/piLip/forgelordRemains';

const echoesOfTheForgeLordStep2Complete = 'echoesOfTheForgeLordStep2Complete';
export const echoesOfTheForgeLord: Quest = {
  name: 'Echoes of the Forge Lord',
  description:
    'Pi Lip has asked you to help him explore the remnants of his mentor found within the workshop in the wastes.',
  category: 'side',
  steps: [
    {
      kind: 'event',
      hint: 'Go to the workshop in the wastes',
      event: {
        location: wastelandWorkshopName,
        steps: [
          {
            kind: 'teamUp',
            character: piLipName,
          },
          {
            kind: 'text',
            text: 'You return to the workshop with Pi Lip, who walks through the space with a strange mix of reverence and nostalgia on his face.',
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'thoughtful',
            text: `"It's strange being back here. Everything's exactly how I remember it, and yet..." He pauses by a workbench, running his hand over its scarred surface. "Something feels different. The qi flow isn't right."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Ask about the qi flow',
                children: [
                  {
                    kind: 'speech',
                    character: piLipName,
                    pose: 'thoughtful',
                    text: `"When I was here with Forgelord, the qi flowed like a river, powerful but controlled. Now it's... fractured. Like it's being pulled in different directions. Especially..." His eyes narrow as he looks at a section of wall. "...there."`,
                  },
                ],
              },
              {
                text: 'Let him investigate',
                children: [
                  {
                    kind: 'text',
                    text: 'You watch as Pi Lip moves through the workshop, his hand occasionally reaching out to touch a surface or tool, before stopping at a particular section of wall.',
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'smiling',
            text: `"There's something here. Forgelord always kept his most important work hidden away. He used to say..." He smiles faintly. "'The true treasures of artifice should remain hidden until they're ready to face the world.'"`,
          },
          { kind: 'pose', character: piLipName, pose: 'serious' },
          {
            kind: 'text',
            text: 'Pi Lip presses his hand against the wall, channeling qi into the stone. Ancient formations flicker to life, spreading out in a complex geometric pattern. With a grinding sound, the wall splits apart, revealing a dark passage beyond.',
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'sad',
            text: `"I knew it! But..." His excitement falters. "The dust, the stagnant qi... no one's been here in years."`,
          },
          {
            kind: 'text',
            text: 'The passage leads you both into a vast circular chamber. Unlike the functional workspace of the main workshop, this place feels more personal. Scattered workbenches hold half-finished projects, their purposes now obscure. The walls are lined with shelves containing countless journals and experimental materials.',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Examine the workbenches',
                children: [
                  { kind: 'pose', character: piLipName, pose: 'examining' },
                  {
                    kind: 'text',
                    text: 'Pi Lip walks to one of the benches, picking up a twisted piece of metal.',
                  },
                  {
                    kind: 'speech',
                    character: piLipName,
                    pose: 'smiling',
                    text: `"I remember making this. He said my technique was terrible, but my instincts were good." He sets it down carefully. "That was his way: never pure praise or criticism, always both together."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Look at the journals',
                children: [
                  {
                    kind: 'text',
                    text: 'You approach the shelves of journals. The spines are marked with dates and cryptic symbols.',
                  },
                  {
                    kind: 'speech',
                    character: piLipName,
                    pose: 'thoughtful',
                    text: `"He was obsessive about documentation. Said that proper records were the foundation of progress."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: "Suddenly, the air grows cold, and the qi in the room shifts. A figure appears in the center of the chamber, its form flickering and indistinct. A glowing mass of corrupted qi swirls around it, forming a twisted mockery of a forge spirit. It opens it's mouth and lets loose a ear-splitting wail of rage.",
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'worried',
            text: `"The mad spirits you talked of, even in here? {forename}, be careful, we can't let it destroy the sanctum!"`,
          },
          {
            kind: 'combat',
            enemies: [madForgespirit],
            victory: [
              {
                kind: 'text',
                text: 'The spirit dissipates, but you can feel the qi shift further, surely the sign of more of the mad creatures drawn to your presence. Pi Lip turns to you, having realised the same.',
              },
              {
                kind: 'speech',
                character: piLipName,
                pose: 'worried',
                text: `"A fight with those, it'll destroy this place. We need to leave, but wait!" He quickly grabs one of the journals. "We need to understand what happened here."`,
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The spirit proves too much, but before it can land a final blow Pi Lip is there, blasting it back with a barrage of forged weaponry.',
              },
              {
                kind: 'speech',
                character: piLipName,
                pose: 'shouting',
                text: `"We need to leave before any more arrive!" He shouts, quickly grabbing one of the journals. "And we need to understand what happened here."`,
              },
            ],
          },
          {
            kind: 'text',
            text: "Together, you quickly retreat out and back into the safety of the main workshop. It's only when you both can confirm the oncoming qi signatures of the spirits have faded into nothingness that you let out a sigh of relief and slump against a wall, Pi Lip by your side.",
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'weary',
            text: `"Well, that could have gone better." He says. "But at least we have this. Let's see what Forgelord was working on." Opening the journal with shaking hands he leafs through the dense script, a finger tracing down the page as he reads.`,
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'examining',
            text: `A minute passes before he speaks, his brow furrowed in confusion. "If I'm not mistaken, this talks about the Life Flourishing breakthrough. But it reads all... desperate. Here, listen." He clears his throat, then reads out loud. "<i>Another day, another failure. I'm missing something, I know it. What am I missing? I have to evolve them, I know. But in what way? I don't know, I don't...</i>"`,
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'thoughtful',
            text: `Pi Lip flips a few pages, then reads again. "<i>Shattered, like all those before. I can barely hold the borders now, the tribulation encroaches. I can't even look at the sky any more without horror at what is occurring within. My dreams are filled with the spirits, begging me to make them whole. I yearn for the simplicity of the forge, of the cauldron, of the cycle of refinement and fusion. This... creation, I despise it.</i>"`,
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'examining',
            text: `"<i>Maybe here, in this empty place, I will finally gain the answers that have eluded me. For I fear the worst may soon come to pass.</i>"`,
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'serious',
            text: `Closing the book, Pi Lip looks up at you. "I need time to study this properly. These last entries... something was wrong. This isn't the mentor I remember."`,
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'smiling',
            text: `"Thank you for coming with me, {forename}. I... I have a feeling we're going to find answers I'm not ready for."`,
          },
        ],
      },
    },
    {
      kind: 'wait',
      months: 2,
      hint: 'Wait for Pi Lip to finish his research',
    },
    {
      kind: 'event',
      hint: 'Return to the workshop with Pi Lip',
      completionCondition: echoesOfTheForgeLordStep2Complete,
      event: {
        location: wastelandWorkshopName,
        steps: [
          {
            kind: 'teamUp',
            character: piLipName,
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'worried',
            text: `"I've been studying that journal we found. The later entries... they're troubling. Forgelord was attempting something beyond my understanding - trying to create truly living spirits. But something went wrong. He kept writing about 'the firmament' and 'the beasts within'..."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Ask about the spirits',
                children: [
                  {
                    kind: 'speech',
                    character: piLipName,
                    pose: 'thoughtful',
                    text: `"He was obsessed with making them truly alive. Not just autonomous, but actual conscious beings that could grow and advance. The corrupted spirits we fought... they're wrong, twisted. Like something corrupted his work."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: 'As you approach the hidden sanctum, wisps of dark qi seep from beneath the door like curling smoke. The metal of the doorframe has corroded further since your last visit, its surface now covered in a lattice of dark lines that pulse in time with the qi flow.',
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'worried',
            text: `"Something's changed. The qi... it's stronger now, like our last visit disturbed something." Pi Lip hesitates a moment, his hand brushing the ancient formation that once hid the passageway within, then shakes his head and sighs.`,
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'worried',
            text: `"I almost don't want to go deeper, but I know we have to press on. The answers we need, what really happened to him... it'll be in his later journals." His voice wavers slightly. "And I would bet anything those lie deeper in the sanctum."`,
          },
          {
            kind: 'text',
            text: 'You step through the doorway together. The constant howl of wind and other miscellaneous sounds of the workshop ceases instantly, replaced by an unnatural silence. Then, between one step and the next, corrupt qi coalesces all around you. Three forge spirits rip their way from the walls, falling to the ground and turning to face you with glowing eyes.',
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'shouting',
            text: `"We have company {forename}!"`,
          },
          {
            kind: 'combat',
            enemies: [alpha(madForgespirit), alpha(madForgespirit), alpha(madForgespirit)],
            victory: [
              {
                kind: 'text',
                text: "As the last spirit falls, you notice its form doesn't completely dissipate. Instead, traces of its qi flow deeper into the sanctum, as if being drawn somewhere.",
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The spirits prove too strong, and the pair of you flee back to safety.',
              },
              {
                kind: 'exit',
              },
            ],
          },
          { kind: 'location', location: forgelordSphereChamber.name },
          {
            kind: 'text',
            text: 'Following the trail of dissipating qi leads you through twisting corridors into a new chamber. The ordered tranquillity of the previous room is gone - in its place lies devastation. Tools lie shattered on the ground, and every surface bears deep gouges, as if something tried to claw its way through the very walls. And in the very center, stands a vast sphere of shimmering metal, it surface covered in intricate patterns and arrays.',
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'startled',
            text: `"What that... Look at those formations..." Pi Lip gasps, approaching the sphere. "I recognize some of these arrays from my training, but they're... wrong. Containment, compression, enhancement. These are meant to process a truly massive amount of qi."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Examine the formations',
                children: [
                  {
                    kind: 'text',
                    text: 'The formations are still active. As you approach to examine them closer you feel them pull on your qi, a faint tug that just barely slips off the edge of your senses. Powerful things indeed, if they can even brush the edges of your internal qi flow.',
                  },
                  {
                    kind: 'speech',
                    character: piLipName,
                    pose: 'stern',
                    text: `"I wouldn't touch them, if I were you." Pi Lip says, putting a hand on your shoulder. "Formations of this level are dangerous, and these... they're not just dangerous, they're... wrong."`,
                  },
                  {
                    kind: 'choice',
                    choices: [
                      {
                        text: `"Wrong?"`,
                        children: [],
                      },
                    ],
                  },
                  {
                    kind: 'speech',
                    character: piLipName,
                    text: `"See this section over here?" He says, gesturing at a particularly complex whorl. "These are meant to force qi into something, at the core of the sphere. Except Forgelord taught me that qi cannot be forced into crafts like that, only through energising a cauldron. If only we could get inside. But..." He trails off, looking around at the room. "Maybe something here will help, let's look around."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Search the debris',
                children: [
                  {
                    kind: 'text',
                    text: 'The room is a mess. A hundred half-made parts of formations lie in discarded piles along every wall, interspersed with papers covered in barely-legible writing. It seems that Forgelord made various attempts at the sphere, each on a tiny scale, before moving to the final product.',
                  },
                  { kind: 'pose', character: piLipName, pose: 'examining' },
                  {
                    kind: 'text',
                    text: 'Picking one up, you examine it in detail. Though the outer surface is a sphere, inside it seems that Forgelord designed a raised pillar that ends in a flat disk at the very center of the formations. What it might hold, however, is a mystery.',
                  },
                  {
                    kind: 'speech',
                    character: piLipName,
                    pose: 'shouting',
                    text: `"Hey, {forename}! I found another journal." Comes Pi Lip's voice from the other side of the room. "This is from later... much later, judging by the state of it."`,
                  },
                ],
              },
            ],
          },
          { kind: 'pose', character: piLipName, pose: 'stern' },
          {
            kind: 'text',
            text: 'Pi Lip begins to read from the journal, but a frown quickly creases his brow.',
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'examining',
            text: `"This... It's unintelligible. Nothing more than random scrawlings. There are some bits that make sense, but the rest... Here, listen." He says, then begins to read. "<i>Failure, failure. Nothing else can describe it. If I can't evolve them right, then I only have one option. Forge a solution through force. I will not be beaten, I have come too far to end here. The firmament will not have me! My device, it is the only way.</i>"`,
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'worried',
            text: `"That's about all I can make out, the rest is gibberish. But this is nothing like him. He was always so precise, so controlled. This... this is madness." Pi Lip's eyes look haunted as he closes the journal with a firm thump, then takes a deep breath.`,
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'thoughtful',
            text: `"I think I know what happened to him, as I'm sure you do too. The seventh wall. Which means he is dead." He lets out a shuddering breath. "But I have to be sure, and the answers I know will be inside that sphere. We need to get inside."`,
          },
          {
            kind: 'flag',
            flag: echoesOfTheForgeLordStep2Complete,
            value: '1',
            global: true,
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'serious',
            text: `"Give me some time, I need to figure out how to open it. Then, we will finally know for sure."`,
          },
        ],
      },
    },
    {
      kind: 'wait',
      months: 2,
      hint: 'Wait for Pi Lip to discover how to open the sphere',
    },
    {
      kind: 'event',
      hint: 'Return to the workshop and open the sphere',
      completionCondition: echoesOfTheForgeLordStep3Complete,
      event: {
        location: wastelandWorkshopName,
        steps: [
          {
            kind: 'teamUp',
            character: piLipName,
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'serious',
            text: `"I've figured it out. The formations, they're not just for channelling qi. They're a lock. A lock that requires specific qi resonance to open. And after studying those prototype spheres..." He holds up one of the small models. "I think I know the sequence."`,
          },
          { kind: 'location', location: forgelordSphereChamber.name },
          {
            kind: 'text',
            text: 'You follow Pi Lip back to the sphere chamber. The formations coating its surface pulse stronger now, as if sensing your approach. The air itself feels heavy with anticipation.',
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'serious',
            text: `"Ready? Once we start this, there's no going back."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Begin the sequence',
                children: [
                  { kind: 'pose', character: piLipName, pose: 'examining' },
                  {
                    kind: 'text',
                    text: 'Pi Lip places his hands on specific points of the sphere, channelling qi in a complex pattern. The formations begin to glow, lines of power racing across the surface like lightning. With a grinding of metal, a seam appears in the perfect curve, slowly widening.',
                  },
                  {
                    kind: 'speech',
                    character: piLipName,
                    pose: 'shouting',
                    text: `"It's working! Just a little more..."`,
                  },
                ],
              },
              {
                text: 'Wait',
                children: [
                  {
                    kind: 'speech',
                    character: piLipName,
                    pose: 'smiling',
                    text: `"Need some more time? That's fine, just let me know when you're ready."`,
                  },
                  {
                    kind: 'exit',
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: 'The sphere splits open with a sound like tearing metal. Segments of its surface peel back layer by layer, each revealing more complex formations beneath. Finally, the last layer parts, and a wave of corrupted qi rushes out, nearly knocking you both off your feet.',
          },
          { kind: 'pose', character: piLipName, pose: 'examining' },
          {
            kind: 'text',
            text: 'As the qi settles, you peer into the darkness within. The interior of the sphere is a maze of crystalline formations, all spiralling inward towards a central pillar. And there, suspended in that web of power, is a sight that makes your blood run cold.',
          },
          { kind: 'pose', character: piLipName, pose: 'worried' },
          {
            kind: 'text',
            text: 'A figure hangs suspended above the pillar. Its flesh has been transformed, every inch covered in growths of corrupted qi crystal that pulse with an inner light. The crystalline structures branch outward like veins, merging with the formations around them. In places you can see straight through gaps in the crystal to the hollow cavity within, where traces of ancient robes still cling to desiccated flesh.',
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'sad',
            text: `"No... Master..." His voice breaks. "What did you do to yourself?"`,
          },
          {
            kind: 'text',
            text: "As if in response to Pi Lip's words, the crystals flare with brilliant light. The corpse's head snaps up, its eyes blazing with the same corrupt qi that poured from the maddened spirits. The same qi that pours from the spirit beasts you have felled in their thousands.",
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'stern',
            text: `"No, no, no. It isn't him, not any more." Pi Lip raises his hand, metal shards coalescing out of his qi to float around him. "Whatever is moving that corpse, it is nothing more than a beast. And it will fall. For him, and for me."`,
          },
          {
            kind: 'combat',
            enemies: [forgelordRemains],
            victory: [],
            defeat: [
              {
                kind: 'text',
                text: 'The power proves too much, and you are forced to retreat as the formations surge with renewed strength, the sphere slamming closed again behind you.',
              },
              {
                kind: 'exit',
              },
            ],
          },
          {
            kind: 'text',
            text: "With a final strike, the formations shatter. The crystals covering Forgelord's body crack and splinter, tearing the once-corpse into nothing but a pile of disintegrating refuse.",
          },
          { kind: 'pose', character: piLipName, pose: 'thoughtful' },
          {
            kind: 'text',
            text: 'But something remains. There, at the exact center of the sphere, floats a <shard>shard</shard> of... something indescribable. Simply looking at it hurts your mind, as if it is something truly <i>other</i>. As you watch, corrupt qi seeps from it in waves, twisting reality around it like heat waves rising from sun-baked stone.',
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'startled',
            text: `"W-what in the heavens is that..." Pi Lip's voice is barely a whisper. He reaches out to touch it, but the moment he does he flinches away as if burned, letting out a grunt of pain. "Argh! Its... its... him?"`,
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'weary',
            text: `He falls back to stand beside you, grimacing as he rubs his head. "It feels like him. I think. But its so beyond anything I've ever felt. I can't even begin to understand it. Is it a result of this-"`,
          },
          { kind: 'pose', character: piLipName, pose: 'startled' },
          {
            kind: 'text',
            text: 'Whatever he was trying to say is cut off when something begins to emerge from the <shard>shard</shard>. A corrupted amalgamation of qi, shifting and warping as it tears itself into reality. A recognisable figure.',
          },
          {
            kind: 'text',
            text: 'A mad forge spirit.',
          },
          { kind: 'pose', character: piLipName, pose: 'shouting' },
          {
            kind: 'text',
            text: 'With a yell, Pi Lip throws out a hand and blasts the spirit into tattered shreds of fading qi before it can do anything but look in your direction.',
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'startled',
            text: `"Did you see that {forename}. It wasn't my imagination right? The forge spirit... it came from that." He points at the <shard>shard</shard> with a shaking finger. "Is this the source of them? It was rather strange the spirits kept appearing here, over and over."`,
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'thoughtful',
            text: `"Is it a result of this... device?" Pi Lip looks around. "A forceful attempt to break through, that's all it can be. Forgelord himself taught me that true artifice can't be forced, it must emerge naturally. I guess, in the end, he forgot his own teachings."`,
          },
          {
            kind: 'text',
            text: 'Standing, Pi Lip looks up at the hovering <shard>shard</shard>, his expression hardening with resolve.',
          },
          {
            kind: 'flag',
            flag: echoesOfTheForgeLordStep3Complete,
            value: '1',
            global: true,
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'serious',
            text: `"Yet no matter the story of his end, we need to find a way to deal with that <shard>shard</shard>. As long as it remains here, it will keep creating those twisted spirits. But..." He shakes his head. "Not now. We need to research, to understand exactly what we're dealing with. Thank you, {forename}. I couldn't have done this alone."`,
          },
          {
            kind: 'analytics',
            type: 'progression',
            eventName: 'forgelordFinalConfrontation',
          },
        ],
      },
    },
    {
      kind: 'wait',
      months: 2,
      hint: 'Wait for Pi Lip to research the shard',
    },
    {
      kind: 'speakToCharacter',
      character: piLipName,
      hint: 'Speak to Pi Lip to discover what he has learned',
      event: [
        {
          kind: 'speech',
          character: piLipName,
          pose: 'smiling',
          text: `"Ah, {forename}. just the person I wanted to see. I've been studying that shard we found, and I think I've made some progress. It's... well, it's not good."`,
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'thoughtful',
          text: `"I have entirely too little cultivation to make sense of that... <i>thing</i>. But I can tell you this, qi passing through it creates the forge spirits we fought. And the more qi that passes through, the stronger they become. How or why, I can't say."`,
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'thoughtful',
          text: `"On what the sphere is, was, I have a little more information. I think Forgelord was trying to forcibly break through, to push a truly massive amount of qi into his soul to do something with it. As to what that is, however, I do not know. But I do know that it was a failure."`,
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'sad',
          text: `"He is gone. Truly, gone." Pi Lip lets out a long sigh. "I feel I should be more upset, but... I think I've been mourning him for years. I just didn't know it. The little signs I missed, the hints, I think I already knew of his fate since the moment he left me in Shen Henda all those years ago."`,
        },
        {
          kind: 'text',
          text: 'He pauses for a long moment, a hand over his face as he collects himself.',
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'offering',
          text: `"There was something, however. Some of the last techniques he developed before his end. Here, you deserve to know them as much as I do."`,
        },
        {
          kind: 'unlockCraftingTechnique',
          craftingTechnique: controlledForging.name,
        },
        {
          kind: 'unlockCraftingTechnique',
          craftingTechnique: forcedForging.name,
        },
        {
          kind: 'approval',
          character: piLipName,
          amount: '5',
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'smiling',
          text: `"At least by using these we can honour his memory. Thank you, {forename}. I couldn't have done this without you."`,
        },
      ],
    },
  ],
  rewards: [],
};
