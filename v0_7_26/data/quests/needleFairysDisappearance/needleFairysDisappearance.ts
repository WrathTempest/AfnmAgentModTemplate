import { EventStep, Quest } from '../../../types';
import { alpha } from '../../../util/alphaBuff';
import { firstElder } from '../../characters/firstElder';
import { innerMaleSectDiscipleActor } from '../../sect/sectEventDiscipleActors';
import { delayActions } from '../../crafting/delayActions';
import { fairysBlessing } from '../../crafting/poolActions';
import { gentleStabilize } from '../../crafting/stabilizeActions';
import { firstMountainName, secondMountainName } from '../../locations/locationNames';
import { needleFairySanctum } from '../../locations/sect/needleFairySanctum';
import { animatedMasterpieceDefeated } from '../../locations/sect/secondMountain';
import { feralMasterpiece } from '../../monsters/meridianOpening/animatedMasterpiece';
import { feralStitchV } from '../../monsters/meridianOpening/animatedStitch';
import {
  needleFairyHomeFoundFlag,
  needleFairyResearchFoundFlag,
  needleFairyShardFoundFlag,
  needleFairyQuestCompletedFlag,
} from './questFlags';

// Event completion flags
const step2Complete = 'nfDisappearanceStep2Complete';
const step3Complete = 'nfDisappearanceStep3Complete';

const firstElderName = firstElder.name;

export const needleFairysDisappearance: Quest = {
  name: 'Threads Unraveled',
  description:
    'Needle Fairy, the Second Elder of the Nine Mountains Sect, has mysteriously vanished. The stitches on Second Mountain have gone wild, and you must discover what happened to her.',
  steps: [
    {
      kind: 'event',
      hint: 'Speak with a sect disciple on Second Mountain',
      event: {
        location: secondMountainName,
        steps: [
          {
            kind: 'text',
            text: 'As you approach Second Mountain, something feels different. The normal serene atmosphere is disturbed, with disciples rushing about in what appears to be controlled panic.',
          },
          {
            kind: 'text',
            text: 'A young disciple spots you and rushes over, relief evident on his face.',
          },
          {
            kind: 'speech',
            character: innerMaleSectDiscipleActor,
            pose: 'shouting',
            text: `"Senior {brother/sister}! Thank the heavens you're here! We've been trying to manage the situation, but it's getting worse by the hour!"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Tell me what happened."`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: innerMaleSectDiscipleActor,
            pose: 'worried',
            text: `"No one knows! One day, she was here, accepting heart fibers like always, and the next... she just vanished! The stitches have gone wild, attacking anyone who gets too close. We think something happened in one of her higher workshops. We searched the lower one, but nothing was out of place."`,
          },
          {
            kind: 'speech',
            character: innerMaleSectDiscipleActor,
            text: `"And worse is that we've lost contact with several disciples who went to investigate her workshop higher up the mountain. The Elders have ordered everyone to stay away until a senior disciple can assess the situation."`,
          },
          {
            kind: 'speech',
            character: innerMaleSectDiscipleActor,
            pose: 'worried',
            text: `"Please, can you help us find out what happened to Second Elder? You're one of the few who might be able to handle those creatures in their current state."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Agree to help',
                children: [
                  {
                    kind: 'speech',
                    character: innerMaleSectDiscipleActor,
                    pose: 'smiling',
                    text: `"Thank you! The path up the mountain is dangerous now, you'll need to fight your way through. The stitches seem to be converging around Second Elder's workshop near the peak. That might be the best place to start looking."`,
                  },

                  {
                    kind: 'speech',
                    character: innerMaleSectDiscipleActor,
                    pose: 'worried',
                    text: `"Be careful, senior {brother/sister}. These aren't the same docile creatures we normally hunt for heart fibers. They've... changed. Become more feral without the Second Elder's presence."`,
                  },
                ],
              },
              {
                text: 'Decline for now',
                children: [
                  {
                    kind: 'speech',
                    character: innerMaleSectDiscipleActor,
                    pose: 'weary',
                    text: `"I understand. Please return when you're ready, the situation isn't getting any better."`,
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
      hint: 'Fight your way up Second Mountain',
      completionCondition: step2Complete,
      event: {
        location: secondMountainName,
        steps: [
          {
            kind: 'text',
            text: "You cross into Second Mountain's territory, and the atmosphere shifts palpably. The air hangs unnaturally still, charged with lingering qi that prickles your skin. Gone are the familiar chants and cultivation hums. Instead, deathly silence blankets the slopes, broken only by whispers from within the trees. The path bears fresh scars, gouges in earth and splintered vegetation. Above, scraps of vibrant silk dance between branches like wounded butterflies, their threads gleaming with fading enchantment.",
          },
          {
            kind: 'text',
            text: 'As you round a misty bend, the path constricts. Three figures block your way, animated stitches with forms twisted into nightmarish parodies that twitch with unnatural purpose. Their fabric skin ripples sickly, and where embroidered faces once were, hungry voids now gape. They sense you and turn with bone-chilling synchronicity, limbs cracking into impossible angles as they lunge forward.',
          },
          {
            kind: 'combat',
            enemies: [feralStitchV, feralStitchV, feralStitchV],
            victory: [
              {
                kind: 'text',
                text: "Your final strike tears through the last creature's core with an agonized wail. The animated forms collapse in heaps of writhing fabric that gradually stills, their enchantment unravelling thread by thread.",
              },
              {
                kind: 'text',
                text: 'Examining the remains, you search for the familiar glow of Heart Fibers. But where this essence should pulse with nascent life, you find only hollow emptiness, as though something has consumed these beings from within, leaving nothing but husks.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The feral stitches move with impossible speed, their fabric limbs extending to ensnare you. Thread by thread, they overwhelm your defences, empty faces somehow conveying malicious hunger. With qi reserves depleting and blood seeping from your wounds, you make the desperate decision to retreat, tumbling down the path as their haunting, threadlike fingers grasp at your heels.',
              },
              {
                kind: 'exit',
              },
            ],
          },
          {
            kind: 'text',
            text: 'The path steepens sharply as you press onward. Abandoned cultivation sites appear frozen in time, meditation cushions still bear indentations, half-drawn formations spark with unstable energy. Personal belongings lie scattered: warm teacups, brushes with wet ink. Most telling are defensive talismans hastily placed on trees and rocks, some still flickering with the last reserves of their power.',
          },
          {
            kind: 'text',
            text: 'The path steepens as you climb higher. Ahead, you spot a larger group of animated stitches blocking a narrow pass. These appear different, their fabric seems to pulse with an angry red glow, and their movements are more coordinated, almost predatory.',
          },
          {
            kind: 'combat',
            enemies: [alpha(feralStitchV), feralStitchV, alpha(feralStitchV), feralStitchV],
            victory: [
              {
                kind: 'text',
                text: 'The battle leaves you breathless, your cultivation techniques pushed to their limits against these unnaturally coordinated foes. As your final strike cleaves through the last creature, all four bodies collapse simultaneously, as though puppets with severed strings. The crimson glow flickers, pulsing desperately before fading to embers.',
              },
              {
                kind: 'text',
                text: 'Probing the remains with your qi, you find the fabric now feels slick and warm, more like flesh than cloth. Pulling back the outer layer reveals something that makes you freeze. A crystalline core, malformed but unmistakable. A Spirit Core.',
              },
              {
                kind: 'text',
                text: 'The stitches are... spirit beasts? But how? They were never alive in the first place, at least Needle Fairy never seemed to be close to a breakthrough. And yet... you reach out to brush a finger over the spirit core, sensing the qi within it. Evidence that no matter what they once were, these are now spirit beasts. You can only hope that the summit will provide answers.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'These creatures anticipate your movements with unnerving precision. One drives you back while another flanks, their attacks perfectly synchronized. With cultivation reserves depleted and wounds bleeding freely, you retreat in desperation. Behind you echoes something chillin, not pursuit, but laughter, a chorus of whispering threads mocking your failure.',
              },
              {
                kind: 'exit',
              },
            ],
          },
          {
            kind: 'text',
            text: "You press onward past discarded cultivation tools and torn scrolls. Cresting a ridge, you finally glimpse your destination. Second Elder's legendary workshop emerges from mountain mists like a spectral palace.",
          },
          {
            kind: 'text',
            text: 'The structure defies natural architecture with walls that undulate subtly as if breathing. Once-majestic fabric banners now hang in tatters, their edges writhing with unsettling animation, like fingers beckoning you closer. At the entrance stands the largest animated creation you\'ve ever seen, a massive figure of countless fabric layers moving independently. Its blank silk "face" somehow watches you intently.',
          },
          {
            kind: 'combat',
            enemies: [alpha(feralMasterpiece)],
            victory: [
              {
                kind: 'text',
                text: "With a final devastating blow, you tear through the creature's core and it emits a sound like tearing silk as it collapses, the countless layers of fabric falling away to lie in tattered heaps. The workshop entrance now lies open before you, dark and foreboding.",
              },
              {
                kind: 'flag',
                flag: step2Complete,
                value: '1',
                global: true,
              },
              {
                kind: 'analytics',
                type: 'progression',
                eventName: 'needleFairyWorkshopReached',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The guardian proves too powerful. You are forced to retreat, knowing you must grow stronger before attempting to enter the workshop.',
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
      hint: "Explore Needle Fairy's workshop",
      completionCondition: needleFairyHomeFoundFlag,
      event: {
        location: secondMountainName,
        steps: [
          {
            kind: 'text',
            text: 'You step into the workshop, finding a meticulously organized interior despite signs of struggle. Shelves hold jars of strange materials, uniquely coloured thread spools, and notebooks filled with cramped writing. A large workbench centers the room, its surface marred by what looks like an explosion. Half-finished projects lie scattered, and crystalline dust covers everything. Something violent happened, but where is the Second Elder?',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Examine the workbench',
                children: [
                  {
                    kind: 'text',
                    text: "The workbench is scorched in a perfect circle, as if energy erupted from one point. At its center lies a partially completed silk humanoid figure, its chest cavity open and empty. Beside it lies an open journal with Needle Fairy's distinctive handwriting, filled with scrawled notes that grow increasingly erratic as you flip through the pages.",
                  },
                ],
              },
            ],
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Read the journal',
                children: [
                  { kind: 'text', text: 'You turn the journal pages, scanning for clues:' },
                  {
                    kind: 'text',
                    text: '<i>The heart fibers are still insufficient. They contain life essence, yes, but not true consciousness. My creations move and fight, but they do not think. I can improve them with the stronger fibers, but they do not grow themselves. They are not truly alive in the way the texts describe Life Flourishing should produce.</i>',
                  },
                  {
                    kind: 'text',
                    text: "<i>Forgelord reports similar issues, though he's further gone than I. His letters grow less frequent, his visits even less so. I must focus on my own progress, as he his. Or we will both be lost.</i>",
                  },
                  {
                    kind: 'text',
                    text: "<i>A breakthrough! My error was trying to create life from nothing. True Life Flourishing is about extending one's inner universe outward. Internal creation. Internal growth. I must look inward.</i>",
                  },
                  {
                    kind: 'text',
                    text: "<i>I felt Forgelord shatter, our bond broken. It hurt more than I expected. Is it weak to miss him? I'm not sure I should continue, the firmament pushes back so viciously. I'm so close to breaking, and tired. Here I am, journaling like an outer disciple, seeking solace.</i>",
                  },
                  {
                    kind: 'text',
                    text: 'The entries grow increasingly scrawling and desperate until they become unintelligible and strange twisting shapes unlike any language you know. Then they stop. Whatever meaning they held is now lost, but you can feel the pain in the ink.',
                  },
                  {
                    kind: 'flag',
                    flag: needleFairyResearchFoundFlag,
                    value: '1',
                    global: true,
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: "As you finish reading, a disturbance from deeper in the workshop catches your attention. A grinding sound and a pulse of qi that feels almost familiar. Placing the journal back on the workbench, you step cautiously toward the source of the noise, towards the inner sanctum of the Second Elder's workshop.",
          },
          { kind: 'location', location: needleFairySanctum.name },
          {
            kind: 'text',
            text: 'It is a large, circular chamber with tall windows set in the wall to let in golden shafts of light. It houses racks upon racks of cloth, and at the center stands a massive loom laden with threads shimmering with qi. A partially completed tapestry that moves as if alive. But it is what is above the loom that draws your attention.',
          },
          {
            kind: 'text',
            text: "There in the empty air floats a <shard>shard</shard> of... something indescribable. Simply looking at it hurts your mind, as if it is from a place truly <i>other</i>. Yet, you recognize something with it. Needle Fairy's unique cultivation energy. This is a part of her, somehow, you feel certain of it.",
          },
          {
            kind: 'text',
            text: 'As you watch, qi pulses through the air and into the <shard>shard</shard>. Then, as if responding to your attention, flesh-like fibers pull themselves from within the unknowable thing and fall to the ground, reforming into a familiar figure of one of the feral stitches. The moment it notices you, it lunges forward, its fabric limbs twisting and writhing with a life of their own.',
          },
          {
            kind: 'combat',
            enemies: [feralMasterpiece],
            victory: [
              {
                kind: 'text',
                text: 'As your final attack lands, the animated threads collapse once more. You look up at the <shard>shard</shard>, to see if it has reacted to your slaying of its creation. But it remains still, unchanged and uncaring. Just... pulsing in the disturbing way it has been since you entered the room.',
              },
              {
                kind: 'text',
                text: "But with that you've seen enough. Needle Fairy is gone, dead, and this is all that remains of her. You can only hope that the Nine Mountains Sect will be able to find a way to stabilize it, or at least put it to rest. You should report back to the First Elder with your findings.",
              },
              {
                kind: 'flag',
                flag: needleFairyHomeFoundFlag,
                value: '1',
                global: true,
              },
              {
                kind: 'flag',
                flag: needleFairyShardFoundFlag,
                value: '1',
                global: true,
              },
              {
                kind: 'flag',
                flag: step3Complete,
                value: '1',
                global: true,
              },
              {
                kind: 'analytics',
                type: 'progression',
                eventName: 'needleFairySoulShardFound',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The animated creation proves too powerful, forcing you to retreat from the inner sanctum.',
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
      hint: 'Report your findings to the First Elder',
      completionCondition: needleFairyQuestCompletedFlag,
      event: {
        location: firstMountainName,
        steps: [
          {
            kind: 'text',
            text: "You make your way to the First Elder's chambers. As you arrive, contemplating how to explain what you've witnessed, you sense the Elder already knows something grave has happened.",
          },
          {
            kind: 'speech',
            character: firstElderName,
            text: `"Ah, disciple. Your qi carries a shadow of foreboding. I take it you've discovered what happened to our Second Elder?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Explain what you found in the workshop',
                children: [
                  {
                    kind: 'text',
                    text: "You describe the chaos on Second Mountain, the feral stitches, and the disturbing scene in Needle Fairy's workshop. You explain the journal entries and the strange shard floating above the loom, how it seemed to contain some part of Needle Fairy's essence but was clearly something alien and otherworldly.",
                  },
                  {
                    kind: 'speech',
                    character: firstElderName,
                    pose: 'serious',
                    text: `"I feared as much. What you've described confirms my worst suspicions." The First Elder rises from his seat and walks to a window, gazing out at Second Mountain in the distance. He remains silent for a moment, his form silhouetted against the view, before you hear him murmur. "So we really have lost her."`,
                  },
                  {
                    kind: 'speech',
                    character: firstElderName,
                    pose: 'stern',
                    text: `Turning back to you, his face is grim. "What do you know of the Life Flourishing realm?"`,
                  },
                  {
                    kind: 'choice',
                    choices: [
                      {
                        text: `"Not much."`,
                        children: [
                          {
                            kind: 'speech',
                            character: firstElderName,
                            pose: 'thoughtful',
                            text: `"As expected, information on the path through it is scarce indeed. Only those with fortuitous encounters ever manage to enter it, and almost none pass through it."`,
                          },
                        ],
                      },
                      {
                        text: `"You have to create... life?"`,
                        children: [
                          {
                            kind: 'speech',
                            character: firstElderName,
                            pose: 'thoughtful',
                            text: `"Of a sorts, yes. Now, I'm no expert. I will not pass beyond the Pillar Creation realm. But I have studied the path, and I know that it is a dangerous one."`,
                          },
                        ],
                      },
                    ],
                  },
                  {
                    kind: 'speech',
                    character: firstElderName,
                    text: `"The sect texts say the realm involves building a budding soul world, supported by your soul pillar. Within you must nurture and form a new life, one that can grow and flourish and push back the firmament. It is those creatures that will be what allows you to pass through to the next realm."`,
                  },
                  {
                    kind: 'speech',
                    character: firstElderName,
                    pose: 'serious',
                    text: `"But it is not simple. The texts warn that the firmament will push back against you, and if you are not careful it will consume you. We have lost many an elder to the seventh wall, the insurmountable barrier."`,
                  },
                  {
                    kind: 'text',
                    text: "You recall the unsettling journal entries, how they became increasingly desperate and eventually unintelligible. It makes sense now, you were witnessing Needle Fairy's gradual disintegration as she pushed against the boundaries of creation itself. And lost.",
                  },
                  {
                    kind: 'choice',
                    choices: [
                      {
                        text: 'Ask about her research',
                        children: [
                          {
                            kind: 'conditional',
                            branches: [
                              {
                                condition: animatedMasterpieceDefeated,
                                children: [
                                  {
                                    kind: 'speech',
                                    character: firstElderName,
                                    pose: 'smiling',
                                    text: `"Her research? You do her an honour by your interest. She did often speak highly of you, and your contributions to her work. One of the reasons I sent you to investigate."`,
                                  },
                                ],
                              },
                              {
                                condition: '1',
                                children: [
                                  {
                                    kind: 'speech',
                                    character: firstElderName,
                                    pose: 'smiling',
                                    text: `"Her research? You do her an honour by your interest."`,
                                  },
                                ],
                              },
                            ],
                          },
                          {
                            kind: 'text',
                            text: "The First Elder moves to his desk and retrieves a small, ornate box. He opens it to reveal a scroll sealed with the Needle Fairy's personal mark.",
                          },
                          {
                            kind: 'speech',
                            character: firstElderName,
                            pose: 'offering',
                            text: `"She left this with me some time ago, concerned about her future. It contains her writings on crafting techniques, her explorations of weaving and stitching. I think it would be best if you took it. You may find it useful, and perhaps even find a way to honour her memory."`,
                          },
                          {
                            kind: 'unlockCraftingTechnique',
                            craftingTechnique: fairysBlessing.name,
                          },
                          ...delayActions.map(
                            (e): EventStep => ({
                              kind: 'unlockCraftingTechnique',
                              craftingTechnique: e.name,
                            }),
                          ),
                          {
                            kind: 'unlockCraftingTechnique',
                            craftingTechnique: gentleStabilize.name,
                          },
                          {
                            kind: 'flag',
                            flag: needleFairyQuestCompletedFlag,
                            value: '1',
                            global: true,
                          },
                          {
                            kind: 'analytics',
                            type: 'progression',
                            eventName: 'needleFairyQuestCompleted',
                          },
                          {
                            kind: 'speech',
                            character: firstElderName,
                            pose: 'weary',
                            text: `The first elder lets out a long sigh. "I will have to inform the sect of her passing. Your work in this has been exemplary, as always."`,
                          },
                          {
                            kind: 'speech',
                            character: firstElderName,
                            pose: 'thoughtful',
                            text: `"We will need to find a way to stabilize what remains of her, and perhaps put her to rest. For now, I will have the sect issue culling tasks to contain the feral stitches on Second Mountain's slopes. Thank you for bringing us word."`,
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    },
  ],
  rewards: [],
  category: 'side',
};
