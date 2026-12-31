import firstElderEmblemIcon from '../../../assets/ui/location/buildings/first-elder.png';
import trialsOfWorthinessEmblemIcon from '../../../assets/ui/location/buildings/trials-of-worthiness.png';
import forgelordsWorkshopEmblemIcon from '../../../assets/ui/location/buildings/forgelords-workshop.png';
import firstMountainSceneImage from '../../../assets/locations/isometric/firstMountain.jpg';
import { GameLocation } from '../../../types/location';
import { tr } from '../../../util/translation';

import icon from '../../../assets/locations/icon/firstMountain.png';
import bg from '../../../assets/locations/bg/firstMountain.png';

import {
  fleshAnnihalationPillRecipe,
  fleshIncinerationPillRecipe,
  fleshMoldingPillRecipe,
} from '../../items/recipes/breakthrough/fleshAnnihalationPillRecipe';
import {
  spiritCoreGiven,
  forgeQuestGiven,
  forgelordsWorkshopQuest1,
} from '../../quests/forgelordsWorkshop';
import {
  trialOfStrengthPassed,
  trialOfSkillPassed,
  trialsEntered,
  trialsPassed,
  trialBeastsBeaten,
} from '../../quests/trialsOfWorthinessQuest';
import { firstElder } from '../../characters/firstElder';
import { forgeSpirit } from '../../characters/forgeSpirit';
import {
  firstMountainName,
  herbGardenName,
  nineMountainSectName,
  secondMountainName,
  thirdMountainName,
} from '../locationNames';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { goldenPath4 } from '../../flags/questFlags';
import iconAsset from '../../../assets/locations/icon/MeditativeNeutrality.png';
import { fleshAnnihalationPill } from '../../items/breakthrough/bodyForgingPill';
import { eighthMountainUnlocked, forgingElderGuidanceUnlocked } from '../../flags/unlockFlags';
import { gorashi } from '../../monsters/bodyForging/gorashi';
import { restlessAncestor } from '../../monsters/bodyForging/restlessAncestor';
import { lierentis } from '../../monsters/bodyForging/lierentis';
import { deepHeianForest } from '../bodyForging/deepHeianForest';
import { wastelandNodes } from '../coreFormation/northernWastes';
import { worthyTrialRecipeI } from '../../items/recipes/misc/encounterTrialRecipe';
import { furnacePagoda } from '../miscLocations/furnacePagoda';
import { heavyMist } from '../miscLocations/heavyMist';
import {
  curatorName,
  forewomanKuangName,
  huaTongName,
  needleFairyName,
} from '../../characters/characterNames';
import { spiritMine } from './spiritMine';
import { firstElderGuidance } from '../../quests/bodyForgingGuidance/firstElderGuidance';
import { huaTongGuidance } from '../../quests/bodyForgingGuidance/huaTongGuidance';
import { fairyGuidance } from '../../quests/bodyForgingGuidance/fairyGuidance';
import { forewomanGuidance } from '../../quests/bodyForgingGuidance/forewomanGuidance';
import { curatorGuidance } from '../../quests/bodyForgingGuidance/curatorGuidance';
import { peersMet } from '../../quests/questFlags';

export const firstMountainUnlocked = 'firstMountainUnlocked';

export const firstMountain: GameLocation = {
  locationArt: firstMountainSceneImage,
  name: firstMountainName,
  battleArena: 'courtyard',
  description:
    'The first mountain of the Nine Mountain Sect. The qi here is kept at the Body Forging realm, allowing outer disciples to train on its slopes. Those who wish to excel, however, can brave the Trials of Worthiness, to seek knowledge from the Elder that resides at the peak.',
  image: bg,
  screenEffect: 'driftingLeaves',
  music: 'Sect',
  ambience: 'WoodlandPath',
  icon: icon,
  size: 'small',
  unlocks: [],
  position: { x: 550, y: 59 },
  buildings: [
    {
      kind: 'custom',
      name: 'First Elder',
      icon: firstElderEmblemIcon,
      condition: trialsPassed,
      eventSteps: [
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${forgingElderGuidanceUnlocked} == 1 || realm > bodyForging`,
              children: [
                {
                  kind: 'text',
                  text: 'The figure of the First Elder sits at the far end of the room as you approach, the back of the spirit beast towards you. Yet, you feel an oppressive presence focusing on you.',
                },
                {
                  kind: 'talkToCharacter',
                  character: firstElder.name,
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'text',
                  text: 'You enter the pagoda at the peak of the mountain, looking around in interest. All along the walls are mounted talismans and artefacts that radiate overwhelming power, crafted with such an elegant delicateness that it almost makes you weep to look at. At the far end of the room sits a figure, its back to you. It is small and twisted, more beast than man, and when it stands your blood runs cold. It is no person at all, but a spirit beast. A Ratascar.',
                },
                {
                  kind: 'speech',
                  character: firstElder.name,
                  text: `"What's wrong, young disciple? You look pale. Had a rough journey to get up here?" The beast says in a deep, gravelly voice.`,
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: `"You're a Ratascar!"`,
                      children: [],
                    },
                  ],
                },
                {
                  kind: 'speech',
                  character: firstElder.name,
                  pose: 'smiling',
                  text: `"And you're an overgrown monkey, so what? Enlightenment is a gift granted to beings beyond just humans, you know."`,
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: `"My apologies, First Elder"`,
                      children: [],
                    },
                  ],
                },
                {
                  kind: 'speech',
                  character: firstElder.name,
                  text: `"Bah, you aren't the first to have that reaction, and neither will you be the last. Come, sit and ask your questions. I'm sure you have much you wish to know, and giving knowledge to worthy disciples is the reason I reside in this place."`,
                },
                {
                  kind: 'text',
                  text: 'The First Elder gestures to a cushion beside him, and you settle yourself down on it. Then, he gestures for you to speak.',
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: `"Tidao Feng said you could teach me about the Body Forging breakthrough?"`,
                      children: [
                        {
                          kind: 'speech',
                          character: firstElder.name,
                          pose: 'startled',
                          text: `"Did she now?" The Elder says, his large eyes widening even further in shock. "What did you do to draw the attention of <i>that</i> particular woman?" Before you can speak, he holds up a hand. "No, there is no need to tell me. I have no interest in getting involved in whatever scheme she's drawn you in to. No, you came here for knowledge, and that is what I will provide."`,
                        },
                        {
                          kind: 'speech',
                          character: firstElder.name,
                          text: tr(
                            `"The finest breakthrough you can achieve in the Body Forging realm is <name>Sparkling Body</name>. You must forge three different parts of your body to prepare for it. Each forging is excruciatingly painful, and gathering the materials takes considerable effort. You have reached me through the trials, however, so you have already shown some of the determination you will need."`,
                          ),
                        },
                        {
                          kind: 'speech',
                          character: firstElder.name,
                          pose: 'pointing',
                          text: `The First Elder waves a hand, and a trio of scrolls fly off a nearby shelf and settle into your lap. "Here, these recipes will be of use in your endeavours." He says. "A breakthrough such as this will require you to forge your own destiny, instead of relying on someone else. Such is the way the greatest are made."`,
                        },
                        {
                          kind: 'addRecipe',
                          recipe: fleshMoldingPillRecipe.name,
                        },
                        {
                          kind: 'addRecipe',
                          recipe: fleshIncinerationPillRecipe.name,
                        },
                        {
                          kind: 'addRecipe',
                          recipe: fleshAnnihalationPillRecipe.name,
                        },
                        {
                          kind: 'speech',
                          character: firstElder.name,
                          text: tr(
                            `"Use a <itm>Flesh Molding Pill</itm> for your first forging, then a <itm>Flesh Incineration Pill</itm> for your second. Your third requires the <itm>{itm_pill}</itm>. Each forging consumes one primer pill and an infusion reagent suited to the part you choose. You can forge each part only once, and your body can withstand at most three forgings."`,
                            {
                              itm_pill:
                                fleshAnnihalationPill.displayName ?? fleshAnnihalationPill.name,
                            },
                          ),
                        },
                        {
                          kind: 'speech',
                          character: firstElder.name,
                          pose: 'thoughtful',
                          text: `"As for the infusion reagents... that's more complicated. Exactly what material provides the safest and most effective method to forge that part of your form has been a topic of extensive research. All of us sect elders have our own opinions. I, for example, have focused my efforts on the forging of muscles. If you wish to know more, I'm always available to guide our more dedicated disciples."`,
                        },
                        {
                          kind: 'quest',
                          quest: firstElderGuidance.name,
                        },
                        {
                          kind: 'flag',
                          flag: eighthMountainUnlocked,
                          global: true,
                          value: `1`,
                        },
                        {
                          kind: 'speech',
                          character: firstElder.name,
                          text: `"As for the rest, speak with the other elders and your senior disciples. I'm sure you'll find many useful perspectives on how to approach reforging your body."`,
                        },
                        {
                          kind: 'speech',
                          character: firstElder.name,
                          pose: 'smiling',
                          text: tr(
                            `"I'll send word ahead to <char>{char_huaTong}</char> at the <loc>{loc_herbGarden}</loc> and <char>{char_needleFairy}</char> on <loc>{loc_secondMountain}</loc>. They are absorbed in their own tasks and cultivation, but they should be able to find time for a rising star like yourself."`,
                            {
                              char_huaTong: huaTongName,
                              loc_herbGarden: herbGardenName,
                              char_needleFairy: needleFairyName,
                              loc_secondMountain: secondMountainName,
                            },
                          ),
                        },
                        {
                          kind: 'quest',
                          quest: huaTongGuidance.name,
                        },
                        {
                          kind: 'quest',
                          quest: fairyGuidance.name,
                        },
                        {
                          kind: 'speech',
                          character: firstElder.name,
                          pose: 'thoughtful',
                          text: tr(
                            `"Hmmm... I'll also contact <char>{char_forewomanKuang}</char> in the <loc>{loc_spiritMine}</loc>. She's a little rough, but she cares for her juniors quite a bit."`,
                            {
                              char_forewomanKuang: forewomanKuangName,
                              loc_spiritMine: spiritMine.displayName ?? spiritMine.name,
                            },
                          ),
                        },
                        {
                          kind: 'quest',
                          quest: forewomanGuidance.name,
                        },
                        {
                          kind: 'speech',
                          character: firstElder.name,
                          text: tr(
                            `"Lastly, make sure you attend the sect resource distribution. It happens every year in the <num>6th</num> month. That will get you acquainted with our <char>{char_curator}</char>. Though his cultivation has stalled, he has served the sect diligently for longer than most would expect. There are many things he knows that might be of use."`,
                            { char_curator: tr(curatorName, {}, 'character') },
                          ),
                        },
                        {
                          kind: 'quest',
                          quest: curatorGuidance.name,
                        },
                        {
                          kind: 'flag',
                          flag: forgingElderGuidanceUnlocked,
                          global: true,
                          value: '1',
                        },
                        {
                          kind: 'flag',
                          flag: peersMet,
                          global: true,
                          value: `${peersMet} + 1`,
                        },
                        {
                          kind: 'speech',
                          character: firstElder.name,
                          pose: 'stern',
                          text: tr(
                            `"Now that that's sorted, a word of advice. You've already proven yourself, but if you wish to enhance your crafting skills further, seek out knowledge inside {value}, on the lower slopes of this mountain. Inside there, the absent old fool will have left all manner of legacies for you to learn from, and I suspect he will not be returning to claim them. Best they go to someone who would make use of their secrets."`,
                            { value: `<loc>Forgelord's Workshop</loc>` },
                          ),
                        },
                        {
                          kind: 'speech',
                          character: firstElder.name,
                          pose: 'smiling',
                          text: `"Now go, seek out perfection, and make the sect proud."`,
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

      position: { x: 0.629966237681737, y: 0.10766706969384862 },
    },
    {
      kind: 'custom',
      name: 'Trials of Worthiness',
      icon: trialsOfWorthinessEmblemIcon,
      condition: trialsPassed + ' == 0',
      eventSteps: [
        {
          kind: 'text',
          text: "Before you stands a great gate, with 'Trials of Worthiness' inscribed across its apex, and the words 'Strength' and 'Skill' below. The mountain beyond the gate is shrouded in thick fog, obscuring what the trials contain.",
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Enter the trials',
              showCondition: `${trialOfSkillPassed} == 0`,
              children: [
                {
                  kind: 'conditional',
                  branches: [
                    {
                      condition: `${trialOfStrengthPassed} == 0`,
                      children: [
                        {
                          kind: 'label',
                          label: `combatConditions`,
                        },
                        {
                          kind: 'location',
                          location: heavyMist.name,
                        },
                        {
                          kind: 'conditional',
                          branches: [
                            {
                              condition: `${trialBeastsBeaten} == 0`,
                              children: [
                                {
                                  kind: 'text',
                                  text: 'You step into the trials, the thick fog swirling out to envelop you. Instantly, the sounds of the world around you vanish, replaced with a deep pulsing beat, like that of a colossal heart. Qi pounds down onto you, more powerful than anything you have experienced before.',
                                },
                                {
                                  kind: 'text',
                                  text: 'You walk through the fog for what feels like an eternity, the ground beneath your feet perfectly flat and featureless, no landmarks or entities breaking up the monotonous endless grey. Then, suddenly, the fog parts revealing an expansive sparring stage.',
                                },
                                {
                                  kind: 'location',
                                  location: thirdMountainName,
                                },
                                {
                                  kind: 'flag',
                                  flag: trialsEntered,
                                  value: '1',
                                  global: true,
                                },
                                {
                                  kind: 'text',
                                  text: `A voice booms in your head, almost painfully loud. "Power is the foundation of the world. Without sufficient strength neither justice nor tyranny matters. You will be helpless to outside forces, helpless to enact change, helpless to protect what needs protecting. Prove that you were born to achieve greatness. Prove that you write your own fate. Prove that history will be forced to remember your name."`,
                                },
                                {
                                  kind: 'text',
                                  text: `As the voice fades and it's echoing ceases, thin tendrils of the fog coalesce onto the sparring ground. Illusory and shifting, it finally settles into beastly forms which stand silent and frozen as if waiting. You slowly walk up the steps before you, and the moment your foot lands on the stage at the top the beasts spring to life and charge towards you.`,
                                },
                                {
                                  kind: 'combat',
                                  enemies: [
                                    {
                                      ...gorashi,
                                      ghostly: 'gray',
                                      displayName: 'Illusory ' + gorashi.name,
                                      realmProgress: 'Late',
                                      shardMult: 0,
                                      qiMult: 0,
                                      difficulty: 'hard',
                                      drops: [],
                                      imageScale: 1.3,
                                    },
                                  ],
                                  numEnemies: 2,
                                  victory: [
                                    {
                                      kind: 'text',
                                      text: `A well timed strike sends the remaining beast tumbling backwards, its smoky body unraveling and spreading back into the environment.`,
                                    },
                                    {
                                      kind: 'flag',
                                      flag: trialBeastsBeaten,
                                      value: `${trialBeastsBeaten} + 1`,
                                      global: true,
                                    },
                                    {
                                      kind: 'text',
                                      text: `The booming voice rings out as the ring fully clears. "One."`,
                                    },
                                    {
                                      kind: 'text',
                                      text: `You wait in anticipation, but the voice doesn't continue. As uncertainty begins growing within you, the fog parts and an ethereal path appears ahead leading straight to a large arch. Evidently this trial is not over.`,
                                    },
                                    {
                                      kind: 'choice',
                                      choices: [
                                        {
                                          text: 'Continue',
                                          children: [
                                            {
                                              kind: 'text',
                                              text: `Not wanting to lose momentum, you trudge forth through the arch, your senses raised and ready for whatever may appear next.`,
                                            },
                                            {
                                              kind: 'gotoLabel',
                                              label: 'combatConditions',
                                            },
                                          ],
                                        },
                                        {
                                          text: 'Continue later',
                                          children: [
                                            {
                                              kind: 'text',
                                              text: `Despite earning a victory, the beasts were no easy foes. You decide to return here after tending to your injuries and preparing for whatever may lie ahead.`,
                                            },
                                            {
                                              kind: 'exit',
                                            },
                                          ],
                                        },
                                      ],
                                    },
                                  ],
                                  defeat: [
                                    {
                                      kind: 'text',
                                      text: `You are overwhelmed by the beasts and are forced off the stage. You catch your footing on a loose stone and tumble, hitting the ground hard. But, by the time you look up, the beasts are gone. You calm your breathing and begin working your way back through the fog, pondering ways to best the beasts.`,
                                    },
                                    {
                                      kind: 'exit',
                                    },
                                  ],
                                },
                              ],
                            },
                            {
                              condition: `${trialBeastsBeaten} == 1`,
                              children: [
                                {
                                  kind: 'text',
                                  text: `You step through the fog, visibility so low you can barely make out the ground beneath your feet. The dull thumping is the only noise you can hear, even your footsteps masked by the suffocating gray. You walk and walk, eyes wide for any change.`,
                                },
                                {
                                  kind: 'text',
                                  text: `Then, eventually, you step out into what appears to be a forest clearing.`,
                                },
                                {
                                  kind: 'location',
                                  location: deepHeianForest.name,
                                },
                                {
                                  kind: 'text',
                                  text: `Just as you are acclimating to the new space an echoing voice comes from all directions. "The past is a guide, and a target to overcome." The trees silently billow and fog begins to flow through the leaves and condense into humanoid forms in the center of the clearing.`,
                                },
                                {
                                  kind: 'text',
                                  text: `Familiar with the process you prepare yourself for combat before stepping forth. Just as before your approach seems to awake the creatures and they rush to meet you.`,
                                },
                                {
                                  kind: 'combat',
                                  enemies: [
                                    {
                                      ...restlessAncestor,
                                      ghostly: 'gray',
                                      displayName: 'Illusory ' + restlessAncestor.name,
                                      realmProgress: 'Late',
                                      shardMult: 0,
                                      qiMult: 0,
                                      difficulty: 'medium',
                                      drops: [],
                                      imageScale: 1.4,
                                    },
                                  ],
                                  numEnemies: 3,
                                  victory: [
                                    {
                                      kind: 'text',
                                      text: `The fog momentarily thickens around you after you strike down the final combatant. It drifts slowly to the ground before spreading out and back into the trees.`,
                                    },
                                    {
                                      kind: 'text',
                                      text: `The unsettling silence continues for a breath before the now familiar voice booms in your ears. "Two. Twice means it isn't luck. Very well, the next is the final battle." Far quicker than before, the fog parts ahead to reveal a gateway of branches.`,
                                    },
                                    {
                                      kind: 'flag',
                                      flag: trialBeastsBeaten,
                                      value: `${trialBeastsBeaten} + 1`,
                                      global: true,
                                    },
                                    {
                                      kind: 'text',
                                      text: `With another portion of the trial cleared, you assess yourself and decide what your next course of action will be.`,
                                    },
                                    {
                                      kind: 'choice',
                                      choices: [
                                        {
                                          text: 'Continue',
                                          children: [
                                            {
                                              kind: 'text',
                                              text: 'Steeling your resolve, you step forward to take on the final challenge immediately.',
                                            },
                                            {
                                              kind: 'gotoLabel',
                                              label: 'combatConditions',
                                            },
                                          ],
                                        },
                                        {
                                          text: 'Continue later',
                                          children: [
                                            {
                                              kind: 'text',
                                              text: `After fighting a fierce battle, your wounds are clear to see. You decide to return here after tending to your injuries and preparing for whatever may lie ahead.`,
                                            },
                                            {
                                              kind: 'exit',
                                            },
                                          ],
                                        },
                                      ],
                                    },
                                  ],
                                  defeat: [
                                    {
                                      kind: 'text',
                                      text: `You are overwhelmed by the beasts and are forced back, tumbling and hitting the ground hard. But, by the time you look up, the beasts are gone. You calm your breathing and begin working your way back through the fog, pondering ways to best the beasts.`,
                                    },
                                    {
                                      kind: 'exit',
                                    },
                                  ],
                                },
                              ],
                            },
                            {
                              condition: `${trialBeastsBeaten} == 2`,
                              children: [
                                {
                                  kind: 'text',
                                  text: `The unnatural silence presses in on you, until all you can feel is the pounding pulse of qi all around you. Then, suddenly, the fog clears once more.`,
                                },
                                {
                                  kind: 'location',
                                  location: wastelandNodes[0].name,
                                },
                                {
                                  kind: 'text',
                                  text: `Glancing around you are standing in an expanse of sand. Dreary, dead, dry. Empty but for sand that stretches as far as you can see, ending only in the wall of fog that surrounds you on all sides. As if on cue, the voice rings out, only louder than ever.`,
                                },
                                {
                                  kind: 'text',
                                  text: `"Your commitment is noted. This will be your fiercest fight yet. Prevail once more. Prove your capability." The voice fades and you watch as fog seeps out from underneath the sand. It slowly drifts together into claws, mandibles, and antennae. The bug creatures stand poised awaiting your movement.`,
                                },
                                {
                                  kind: 'combat',
                                  enemies: [
                                    {
                                      ...lierentis,
                                      ghostly: 'gray',
                                      displayName: 'Illusory ' + lierentis.name,
                                      realmProgress: 'Late',
                                      shardMult: 0,
                                      qiMult: 0,
                                      difficulty: 'hard',
                                      drops: [],
                                      imageScale: 1.5,
                                    },
                                  ],
                                  numEnemies: 4,
                                  victory: [
                                    {
                                      kind: 'text',
                                      text: `You step back, content. The final beast breaks apart and seeps back into the sands. You look around at the mess that was made, sand piled everywhere. It was not an easy fight, but you emerged victorious.`,
                                    },
                                    {
                                      kind: 'flag',
                                      flag: trialOfStrengthPassed,
                                      value: `1`,
                                      global: true,
                                    },
                                    {
                                      kind: 'text',
                                      text: `The voice rings out and the sand shakes at its intensity. "You have proven yourself through combat, you have passed the Trial of Strength. You have earned access to the second portion of the trial, the Trial of Skill."`,
                                    },
                                  ],
                                  defeat: [
                                    {
                                      kind: 'text',
                                      text: `You are overwhelmed by the beasts and fall to the ground. But, before the final blow can land they vanish back into the fog. You calm your breathing and begin working your way back through the mist, pondering ways to best the beasts.`,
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
                      ],
                    },
                  ],
                },
                {
                  kind: 'location',
                  location: heavyMist.name,
                },
                {
                  kind: 'text',
                  text: `Before you can react the fog collapses towards you, smothering your senses until you cannot tell up from down. Wind whips by you in all direction, until suddenly it is over. The fog falls from your side revealing the sight and smells of a furnace pagoda.`,
                },
                {
                  kind: 'location',
                  location: furnacePagoda.name,
                },
                {
                  kind: 'text',
                  text: `The pagoda begins shaking and the same voice speaks, clearer, as if closer than before. "Strength is only part of what makes a true cultivator. But no {man/woman} can be great with strength alone. Dong Tiang created alchemy in hopes that even the powerless can rise to the top. Show that you have not ignored that wish."`,
                },

                {
                  kind: 'text',
                  text: `As the final word echoes out, a pedestal appears bearing a single scroll. Unfurling it reveals an alchemy formula. You prep the area to your liking and take a look through the steps detailed within.`,
                },
                {
                  kind: 'crafting',
                  recipe: worthyTrialRecipeI.name,
                  basicCraftSkill: 0,
                  perfectCraftSkill: 1,
                  perfect: [
                    {
                      kind: 'text',
                      text: `Intense steam shoots from the lid as you open. Sitting perfectly in the center of your furnace is a beautiful pill, shining with an inner light. You pull it out with deep satisfaction.`,
                    },
                    {
                      kind: 'text',
                      text: `Before you can inspect it any futher the voice echoes out once more. "Good, you have talent and skill. You will find it difficult to rise relying solely on others. A lasting destiny must be forged by ones own hand."`,
                    },
                    {
                      kind: 'flag',
                      flag: trialsPassed,
                      global: true,
                      value: '1',
                    },
                    {
                      kind: 'analytics',
                      type: 'progression',
                      eventName: 'trialsOfWorthinessPassed',
                    },
                    {
                      kind: 'text',
                      text: `"Thus concludes the trials. You are a worthy member of the sect of our great founder, at the very heart of the world. Ascend. An audience with the First Elder awaits you." The fog billows and clears, a long stairway appearing that winds away up the mountain, and you can just barely spot a pagoda visible on the peak.`,
                    },
                  ],
                  basic: [
                    {
                      kind: 'text',
                      text: `You open your furnace to find the pill you just condensed sitting slightly askew. A bit disappointed in the suboptimal result, you take solace in the fact that you still succeeded in condensing the pill.`,
                    },
                    {
                      kind: 'text',
                      text: `Right as you are wondering how it will be graded the voice echoes out. "Take pride, few can master the arts of refining. But to be worthy of the sect you must go beyond simple rote memorisation. You must be perfect. Return, and try again."`,
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                  failed: [
                    {
                      kind: 'text',
                      text: `Your face pales as the cauldron shakes and falls from its stand. Opening the furnace you find nothing but ash. Before you can think to say anything the voice rings out. "Failure is but a stumbling block. Go, meditate on your mistakes, and return once you are ready to show you can achieve perfection."`,
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
              ],
            },
            {
              text: 'Leave',
              children: [
                {
                  kind: 'text',
                  text: 'You decide to leave the trials for now.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
          ],
        },
      ],

      position: { x: 0.5659406231701696, y: 0.28679026166912963 },
    },
    {
      kind: 'custom',
      name: "Forgelord's Workshop",
      icon: forgelordsWorkshopEmblemIcon,
      condition: '1',
      eventSteps: [
        {
          kind: 'conditional',
          branches: [
            {
              condition: spiritCoreGiven,
              children: [
                {
                  kind: 'text',
                  text: 'As you enter the building, the Forge Spirit rises up out of the ground.',
                },
                {
                  kind: 'talkToCharacter',
                  character: forgeSpirit.name,
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              condition: forgeQuestGiven,
              children: [
                {
                  kind: 'text',
                  text: 'As you enter the building, the Forge Spirit rises up out of the ground.',
                },
                {
                  kind: 'talkToCharacter',
                  character: forgeSpirit.name,
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'text',
                  text: 'On the lower slopes of the mountain stands a lonely building. The ground around it is marred with burn marks, and a strong smell of the detritus of an alchemy furnace hangs thick in the air. The building itself is dilapidated, worn from many long years exposed to the elements. Yet, something about it gives off a feeling of defiance, like it will bend but never break. An echo of its former owner, it seems.',
                },
                {
                  kind: 'text',
                  text: 'The interior is deathly silent, layers of dust lying thick over every surface. The walls are lined with shelves, holding rows of neatly labelled containers, all of them now standing empty. At the centre of the central chamber stands a great cauldron above a furnace, the flame pit beneath it stained with soot but otherwise empty. The entire place feels dead and abandoned.',
                },
                {
                  kind: 'text',
                  text: 'So, when a spectral form walks through a wall to your right you nearly jump out of your skin.',
                },
                {
                  kind: 'speech',
                  character: forgeSpirit.name,
                  pose: 'shouting',
                  text: `"Thief! Trespasser!" It screeches, spectral hair whipping through the air violently. Yet, despite its evident fury, it didn't even manage to disturb a single piece of dust.`,
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: `"I'm not a thief, I'm a disciple!"`,
                      children: [
                        {
                          kind: 'speech',
                          character: forgeSpirit.name,
                          text: `"A Disciple? Well that is different." It says, its mood changing in an instant. "Here to learn from Forgelord's inspirations, are you?"`,
                        },
                      ],
                    },
                    {
                      text: `"Stand down, spirit! I mean no harm!"`,
                      children: [
                        {
                          kind: 'speech',
                          character: forgeSpirit.name,
                          pose: 'shouting',
                          text: `"No harm! NO HARM!" It roars. "You break in here, as if you own the-" Suddenly it stops, looking you over, and the fury drains from it in an instant. "Oh, you're a Disciple? Well, that is different. Here to learn from Forgelord's inspirations, are you?"`,
                        },
                      ],
                    },
                  ],
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: `"I was told I can learn to craft better here."`,
                      children: [],
                    },
                  ],
                },
                {
                  kind: 'speech',
                  character: forgeSpirit.name,
                  pose: 'smiling',
                  text: `"And that you can!" The spirit says with a twirl and a flourish. "I, Forgelord's most accomplished spirit, can teach you!"`,
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: `"Fantastic, let's get started."`,
                      children: [],
                    },
                    {
                      text: `"Well, let's get on with it then."`,
                      children: [],
                    },
                  ],
                },
                {
                  kind: 'speech',
                  character: forgeSpirit.name,
                  pose: 'thoughtful',
                  text: `"Ah, about that. As you can see, I'm a little weakened as of late." It waves a hand through a shelf, its strangely twisted appendage passing through the solid surface like it isn't even there. "I can't even dust this place, let alone teach you. I'll need restoring before I can be of use."`,
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: `"What do you need?"`,
                      children: [],
                    },
                  ],
                },
                {
                  kind: 'speech',
                  character: forgeSpirit.name,
                  pose: 'smiling',
                  text: tr(
                    `"I knew you'd be of help! What I need is a {computed_value}. With one of those, I will be able to restore my form enough to be able to interact with the physical plane once more."`,
                    { computed_value: `<itm>${spiritCoreMap.bodyForging.name}</itm>` },
                  ),
                },
                {
                  kind: 'quest',
                  quest: forgelordsWorkshopQuest1.name,
                },
                {
                  kind: 'flag',
                  flag: forgeQuestGiven,
                  value: '1',
                  global: true,
                },
                {
                  kind: 'speech',
                  character: forgeSpirit.name,
                  pose: 'smiling',
                  text: `"Once you find the core, bring it back to me and I can help you elevate your crafting talents to new levels. In the meantime, however, feel free to browse the Material Compendium next door. Forgelord kept extensive notes on material locations, and that might help you find the core faster. Good luck!"`,
                },
              ],
            },
          ],
        },
      ],

      position: { x: 0.3737001258300422, y: 0.6378717179406803 },
    },
    {
      kind: 'reforge',

      position: { x: 0.728277424097076, y: 0.665098443120923 },
    },
    {
      kind: 'tenThousandFlames',

      position: { x: 0.5568495645782202, y: 0.8037929335900768 },
    },
    {
      kind: 'compendium',
      condition: forgeQuestGiven,

      position: { x: 0.5119600832222457, y: 0.6246697416147956 },
    },
    {
      kind: 'altar',
      condition: goldenPath4,
      buff: {
        name: 'Meditative Neutrality',
        icon: iconAsset,
        canStack: true,
        stats: {
          protection: {
            value: 5,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        onCombatStartEffects: [
          {
            kind: 'buffTarget',
            buff: {
              name: 'Neutrality',
              icon: iconAsset,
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
            },
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      breakthroughReward: {
        combatStats: {
          itemEffectiveness: {
            value: 5,
            stat: undefined,
          },
        },
        craftingStats: {
          itemEffectiveness: {
            value: 5,
            stat: undefined,
          },
        },
      },

      position: { x: 0.6207185019995765, y: 0.4272228441777499 },
    },
  ],
  reputationName: nineMountainSectName,
};
