import { Quest } from '../../types/quest';
import { astronomerJia } from '../characters/astronomerJia';
import { huaTongName, zhiwuName } from '../characters/characterNames';
import { genericFemaleCultivator } from '../characters/genericFemaleCultivator';
import { shenHendaGuard } from '../characters/shenHendaGuard';
import { yufuChen } from '../characters/yufuChen';
import { zuangFu } from '../characters/zuangFu';
import { celestialZhiwuLeaf, zhiwuLeaf } from '../items/mount/zhiwuLeaf';
import {
  crystalShoreName,
  fallingStarObservatoryName,
  feitengLakeName,
  heianForestName,
  herbGardenName,
  liangTiaoVillageName,
  nineMountainSectName,
  starDrapedPeakName,
  tombOfLuBuLinName,
} from '../locations/locationNames';
import {
  observatoryEntered,
  wanderingHerbCoreComplete,
  wanderingHerbPeakBattleComplete,
  wanderingHerbZhiwuBeaten,
} from './questFlags';

export const wanderingHerbQuest: Quest = {
  name: 'Wandering Herb',
  description:
    'Hua Tong has tasked you with finding and returned a sentient herb that escaped his gardens.',
  category: 'side',
  steps: [
    {
      kind: 'event',
      hint: 'Go to the Nine Mountain Sect and ask around about the herb.',
      event: {
        location: nineMountainSectName,
        steps: [
          {
            kind: 'text',
            text: "Entering the sect, you spend some time asking if anyone has seen any sign of a sentient wandering herb in the area. Most of the disciples you approach look at you as if you've lost your mind, but eventually you find someone of note.",
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'worried',
            text: `"I saw a plant figure, down on the outskirts of the Heian Forest. I lost sight of it in the woods though, so I can't tell you any more than that, sorry."`,
          },
          {
            kind: 'text',
            text: "As she walks off, you sigh. It isn't much to go on, but at least you have a lead now.",
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Search the Heian Forest for signs of Zhiwu.',
      event: {
        location: heianForestName,
        steps: [
          {
            kind: 'text',
            text: 'You walk through the mists of the Heian Forest, eyes open and alert for any sign of the herb. Suddenly, a movement in the trees catches your attention, and you come face to face with what can only be the sentient herb.',
          },
          {
            kind: 'speech',
            character: zhiwuName,
            pose: 'stern',
            text: `"STILLNESS. QUERY. DESIRE DEATH?" It says, its voice warbling strangely through the air.`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"I'm taking you home Zhiwu"`,
                children: [
                  {
                    kind: 'speech',
                    character: zhiwuName,
                    pose: 'stern',
                    text: `"DESIRE FREEDOM. RETURN UNDESIRED. LEAVE."`,
                  },
                ],
              },
              {
                text: `"I mean you no harm"`,
                children: [
                  {
                    kind: 'speech',
                    character: zhiwuName,
                    pose: 'worried',
                    text: `"HARM UNDESIRED. PRESENCE RISKS HARM. LEAVE."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: 'As it speaks, the creature backs away into the trees, the leaves shrouding it fanning out and fluttering in the breeze almost like feathers.',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Wait!"`,
                children: [],
              },
            ],
          },
          {
            kind: 'text',
            text: 'It explodes upward through the canopy with a crack of split branches, shooting east and shrinking to a point of light before the treeline swallows it.',
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Ask around the Crystal Shore for signs of the herb.',
      event: {
        location: crystalShoreName,
        steps: [
          {
            kind: 'text',
            text: 'You enter the glimmering stretches of the Crystal Shore, asking around for any sign of the flying herb.',
          },
          {
            kind: 'speech',
            character: yufuChen.name,
            text: `"I hear you've been looking for a herb. Well, lucky for you, I've seen it."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Where?"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: yufuChen.name,
            pose: 'pointing',
            text: `"Out on the Feiteng Lake, on one of the southern outcroppings. It flew down and settled there, and hasn't moved since. I think it likes the heat."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Thank you"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: yufuChen.name,
            pose: 'smiling',
            text: `"Don't mention it, out here we all help one another. Just be careful. Something strong enough to withstand the heat of the lake is not something to be trifled with."`,
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Enter the Feiteng Lake and find Zhiwu.',
      event: {
        location: feitengLakeName,
        steps: [
          {
            kind: 'text',
            text: "You enter the Feiteng Lake, heading straight for the outcropping Yufu Chen pointed you towards. And just as she'd said, there was Zhiwu.",
          },
          {
            kind: 'speech',
            character: zhiwuName,
            pose: 'stern',
            text: `"WHY FOLLOW? UNDESIRED."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Its dangerous out here"`,
                children: [
                  {
                    kind: 'speech',
                    character: zhiwuName,
                    pose: 'stern',
                    text: `"ZHIWU STRONG. DANGER UNIMPORTANT. OBSERVE."`,
                  },
                  {
                    kind: 'text',
                    text: 'It gestures to its side, where the broken corpse of a Jirouqie lies seeping blood from a thousand wounds.',
                  },
                ],
              },
              {
                text: `"You need to come home"`,
                children: [
                  {
                    kind: 'speech',
                    character: zhiwuName,
                    pose: 'stern',
                    text: `"NEED ONLY EXPLORATION. FREEDOM."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"What do you want, then?"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: zhiwuName,
            text: `"POWER. STRENGTH. PROGRESSION. ADVANCEMENT." Zhiwu says, its leaves rustling in rhythmic waves. "GROWTH REQUIRES CHALLENGE. BATTLE."`,
          },
          {
            kind: 'text',
            text: 'You take another step forward and it freezes, leaves locking rigid against its body. The next instant it launches skyward, flashing north-east until it vanishes beyond the shore.',
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Go to Liang Tiao Village and ask around about the herb.',
      event: {
        location: liangTiaoVillageName,
        steps: [
          {
            kind: 'text',
            text: 'The whole village is abuzz with activity when you enter, a great crowd of people standing in the central square nervously looking towards the sky. As you approach, the village elder turns and strides over to you.',
          },
          {
            kind: 'speech',
            character: zuangFu.name,
            pose: 'smiling',
            text: `"{forename}, we're sure glad to see you. Do you know anything about that... thing that flew overhead? Do we need to be concerned?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"There is no need to worry. Did you see where it went?"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: zuangFu.name,
            text: `"It flew towards the Gaoyu Plateau, and up, I think. It was going very high, maybe even to the observatory."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Thank you"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: zuangFu.name,
            pose: 'worried',
            text: `"You're welcome. Just, please, tell us if there is anything we need to worry about. After the Houyu attack, the village is quite on edge."`,
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Go to the Falling Star Observatory and ask about the herb.',
      event: {
        location: fallingStarObservatoryName,
        steps: [
          {
            kind: 'conditional',
            branches: [
              {
                condition: `${observatoryEntered} == 1`,
                children: [
                  {
                    kind: 'text',
                    text: 'Astronomer Jia is near the great lens, bent over a stack of observation logs. He glances up as you approach, and recognition crosses his face before you have said a word.',
                  },
                  {
                    kind: 'speech',
                    character: astronomerJia.name,
                    pose: 'startled',
                    text: `"Back so soon?" He sets down his pen. "What brings you up here this time?"`,
                  },
                ],
              },
              {
                condition: '1',
                children: [
                  {
                    kind: 'text',
                    text: "It doesn't take you long on arrival at the observatory to be directed to someone who can help.",
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: astronomerJia.name,
            text: `"A flying herb you say? That does sound familiar. One of the astronomers on the night shift recorded something flying up the Ascent to settle in the Star Draped Peak. Maybe that's the object you're looking for?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Thank you"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: astronomerJia.name,
            pose: 'smiling',
            text: `"See you around."`,
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Go to the Star Draped Peak and confront Zhiwu.',
      completionCondition: wanderingHerbZhiwuBeaten,
      event: {
        location: starDrapedPeakName,
        steps: [
          {
            kind: 'text',
            text: "Zhiwu isn't hard to find, standing in the middle of the starlit expanse of rock, face raised to the heavens.",
          },
          {
            kind: 'speech',
            character: zhiwuName,
            pose: 'stern',
            text: `"FREEDOM UNABLE WHILST YOU FOLLOW."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Hua Tong says you need to come back"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: zhiwuName,
            text: `"CREATOR IS NOT MASTER. BUT PROOF OF STRENGTH REQUIRED. IF ZHIWU STRONG THEN LEAVE. IF ZHIWU WEAK THEN WILL RETURN."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Sounds simple enough"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: zhiwuName,
            pose: 'stern',
            text: `"THEN TO BATTLE IT IS."`,
          },
          {
            kind: 'fightCharacter',
            character: zhiwuName,
            victory: [
              {
                kind: 'text',
                text: 'Finally, Zhiwu falls before you.',
              },
              {
                kind: 'speech',
                character: zhiwuName,
                pose: 'bowing',
                text: `"ZHIWU WEAK. YOU STRONG. RESPECT."`,
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: `"You fought well"`,
                    children: [],
                  },
                ],
              },
              {
                kind: 'speech',
                character: zhiwuName,
                pose: 'bowing',
                text: `"GRATITUDE. RESPECT. WILL RETURN." It turns, then pauses. "HOWEVER FIRST GIFT." It reaches up and plucks a long leaf from its back and hands it to you.`,
              },
              {
                kind: 'addItem',
                item: { name: zhiwuLeaf.name },
                amount: '1',
              },
              {
                kind: 'speech',
                character: zhiwuName,
                text: `"FLY LIKE ZHIWU. GROW STRONG. WILL BATTLE AGAIN. ZHIWU WIN."`,
              },
              {
                kind: 'flag',
                flag: wanderingHerbZhiwuBeaten,
                value: 'month',
                global: true,
              },
              {
                kind: 'text',
                text: 'It turns, launches from the ground in a single explosive sweep of leaves, and streaks back toward the sect.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "You fall beneath Zhiwu's onslaught of petals.",
              },
              {
                kind: 'speech',
                character: zhiwuName,
                pose: 'stern',
                text: `"ZHIWU STRONG. YOU LEAVE NOW."`,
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
      hint: 'Return to Hua Tong.',
      event: {
        location: herbGardenName,
        steps: [
          {
            kind: 'text',
            text: 'As you enter the Spirit Fields, Hua Tong appears beside you just as suddenly as ever.',
          },
          {
            kind: 'speech',
            character: huaTongName,
            pose: 'smiling',
            text: `"I will commend you on a task well done. Zhiwu is back where it belongs, and with a newfound drive to progress. That is more than I hoped for. Here, you've earned this."`,
          },
          {
            kind: 'favour',
            amount: '3500',
          },
          {
            kind: 'speech',
            character: huaTongName,
            text: `"If I have another task for you, I will find you."`,
          },
          {
            kind: 'analytics',
            type: 'progression',
            eventName: 'wanderingHerbComplete',
          },
          {
            kind: 'text',
            text: 'Then, just as suddenly as they appeared, they vanish.',
          },
        ],
      },
    },
  ],
  rewards: [
    {
      kind: 'favour',
      amount: 3500,
    },
  ],
};

export const wanderingHerb2Quest: Quest = {
  name: 'Wandering Herb: Starlight Training',
  description:
    'Zhiwu wishes to test themselves against you once more, under the light of the stars.',
  category: 'side',
  steps: [
    {
      kind: 'event',
      hint: 'Meet Zhiwu at the Star Draped Peak under the full moon.',
      completionCondition: wanderingHerbPeakBattleComplete,
      event: {
        location: starDrapedPeakName,
        steps: [
          {
            kind: 'text',
            text: 'You arrive at the peak to find Zhiwu bathing in starlight, its form seeming to shimmer and pulse with absorbed energy.',
          },
          {
            kind: 'speech',
            character: zhiwuName,
            pose: 'smiling',
            text: `"FRIEND-RIVAL CAME. GOOD. ZHIWU ABSORBED MUCH POWER. READY TO TEST GROWTH."`,
          },
          {
            kind: 'fightCharacter',
            character: zhiwuName,
            victory: [
              {
                kind: 'text',
                text: 'Zhiwu falls once more, but this time rises quickly, seemingly energized despite the defeat.',
              },
              {
                kind: 'speech',
                character: zhiwuName,
                pose: 'smiling',
                text: `"EXCELLENT BATTLE. ZHIWU LEARNED MUCH."`,
              },
              {
                kind: 'text',
                text: 'Before you can respond, a familiar presence appears behind you.',
              },
              { kind: 'setMultiCharacter', left: [huaTongName], right: [zhiwuName] },
              {
                kind: 'speech',
                character: huaTongName,
                text: `"So this is where my wayward creation has been sneaking off to. Both of you have some explaining to do."`,
              },
              {
                kind: 'speech',
                character: huaTongName,
                pose: 'smiling',
                text: `"I create a spirit herb to tend my garden, and instead it develops a taste for combat. How very interesting. And you, disciple, enabling these midnight excursions..." The enigmatic figure shakes their head, but you can see a smile playing at the corners of their lips.`,
              },
              {
                kind: 'speech',
                character: zhiwuName,
                pose: 'stern',
                text: `"CREATOR. ZHIWU MUST GROW. STAGNATION IS DEATH."`,
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: `"Growth requires some freedom"`,
                    children: [
                      {
                        kind: 'speech',
                        character: huaTongName,
                        pose: 'thoughtful',
                        text: `"Perhaps... yes, perhaps you both have a point. Very well. Zhiwu may continue these training sessions, BUT only with supervision, and only after its duties are complete."`,
                      },
                    ],
                  },
                  {
                    text: `"I apologize for the deception"`,
                    children: [
                      {
                        kind: 'speech',
                        character: huaTongName,
                        pose: 'smiling',
                        text: `"No need. You've shown me something quite fascinating about my creation. Very well. Zhiwu may continue these sessions, but with proper supervision."`,
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'speech',
                character: zhiwuName,
                pose: 'smiling',
                text: `"GRATITUDE CREATOR. WILL TEND GARDEN WITH RENEWED VIGOR."`,
              },
              {
                kind: 'speech',
                character: huaTongName,
                pose: 'stern',
                text: `"See that you do. And you, disciple, continue to help Zhiwu grow. But next time, simply ask. Here. For your trouble."`,
              },
              { kind: 'clearCharacter' },
              {
                kind: 'favour',
                amount: '10000',
              },
              {
                kind: 'analytics',
                type: 'progression',
                eventName: 'wanderingHerb2Complete',
              },
              {
                kind: 'flag',
                flag: wanderingHerbPeakBattleComplete,
                value: 'month',
                global: true,
              },
              {
                kind: 'speech',
                character: huaTongName,
                text: `"Now, come along Zhiwu. We have much to discuss."`,
              },
            ],
            defeat: [
              {
                kind: 'speech',
                character: zhiwuName,
                text: `"GROWTH GOOD, YET INCOMPLETE. YOU MUST BE STRONGER. PUSH FURTHER. TOGETHER BECOME STRONG."`,
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
  ],
  rewards: [],
};

export const wanderingHerb3Quest: Quest = {
  name: 'Wandering Herb: Heavenly Core',
  description:
    'Zhiwu has begun forming a core, but the process is causing them great pain. Help them complete their transformation.',
  category: 'side',
  steps: [
    {
      kind: 'event',
      hint: 'Meet Hua Tong and Zhiwu at the Tomb of Lu Bu Lin.',
      event: {
        location: tombOfLuBuLinName,
        steps: [
          {
            kind: 'text',
            text: 'You arrive at the Tomb of Lu Bu Lin with Hua Tong supporting a weakened Zhiwu. The usual bustle of the tomb complex falters as cultivators stop to stare at the strange procession.',
          },
          {
            kind: 'speech',
            character: shenHendaGuard.name,
            pose: 'shouting',
            text: `"Halt! No unstable entities are permitted within-" The guard's voice dies as Hua Tong fixes them with an unblinking stare.`,
          },
          {
            kind: 'speech',
            character: huaTongName,
            pose: 'stern',
            text: `"My creation requires the celestial emperor's domain. You will not stop us."`,
          },
          {
            kind: 'text',
            text: "The guard holds Hua Tong's gaze for a moment, then shifts aside, hand dropping from their weapon. As you pass, you notice the grass beneath Zhiwu's feet alternating between withering and bursting into celestial-tinged blooms.",
          },
          {
            kind: 'speech',
            character: zhiwuName,
            pose: 'worried',
            text: `"POWER... SPLITS... NATURE AND STARS WAR..."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Which mystical region should we use?"`,
                children: [
                  {
                    kind: 'speech',
                    character: huaTongName,
                    pose: 'offering',
                    text: `"The normal keys won't suffice. Here." They produce a strange, twisted and shimmering key. "This will take us to a deeper layer, where the celestial emperor's influence is strongest."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: huaTongName,
            text: `"Place it in the pedestal. Quickly now, before the conflicting energies tear Zhiwu apart."`,
          },
          {
            kind: 'text',
            text: 'As the key slides into place, the air shimmers and tears. Through the portal, you see a vast celestial garden, where stars bloom like flowers and flowers shine like stars.',
          },
          {
            kind: 'speech',
            character: zhiwuName,
            text: `"YES... THERE... CALLING..."`,
          },
          {
            kind: 'text',
            text: 'Before anyone can stop them, Zhiwu lurches forward through the portal. Their form seems to split and overlap as they pass through, like a flower caught between two mirrors. Then, in a flash, Zhiwu and the portal is gone.',
          },
          {
            kind: 'speech',
            character: huaTongName,
            pose: 'bowing',
            text: `"We must wait. The transformation must happen naturally, or not at all. This is their journey now." Turning to you, they bow their head. "Thank you, Disciple {surname}. Zhiwu is... precious to me. I could not have done this without you."`,
          },
        ],
      },
    },
    {
      kind: 'wait',
      hint: 'Wait for Zhiwu to emerge from the Mystical Region.',
      months: 12,
    },
    {
      kind: 'event',
      hint: 'Zhiwu is set to emerge from the Mystical Region. Go see how the experience has changed them.',
      event: {
        location: tombOfLuBuLinName,
        steps: [
          {
            kind: 'text',
            text: 'You return to find Hua Tong standing before a portal that flickers and pulses with strange energies. Sometimes you catch glimpses of vast celestial gardens, other times you see only darkness. Occasionally, bursts of qi so powerful they make your teeth ache pulse outward.',
          },
          {
            kind: 'speech',
            character: huaTongName,
            pose: 'smiling',
            text: `"Disciple {surname}, good, you've returned just in time. Look! Something changes..."`,
          },
          {
            kind: 'text',
            text: 'The portal stabilizes, and through it strides a transformed Zhiwu. Their form is now outlined in starlight, celestial energy coursing through their vegetative body like sap. Where once they were purely plant, now they seem to be something between flora and firmament.',
          },
          {
            kind: 'speech',
            character: zhiwuName,
            text: `"TRANSFORMATION COMPLETE. UNDERSTANDING GAINED. GROWTH ACHIEVED."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"How do you feel?"`,
                children: [
                  {
                    kind: 'speech',
                    character: zhiwuName,
                    pose: 'smiling',
                    text: `"DIFFERENT. STRONGER. MORE. BOTH EARTH AND SKY NOW SING WITHIN."`,
                  },
                ],
              },
            ],
          },
          { kind: 'setMultiCharacter', left: [huaTongName], right: [zhiwuName] },
          {
            kind: 'speech',
            character: huaTongName,
            pose: 'smiling',
            text: `"Remarkable. You've done what I thought impossible, formed a core that bridges both blossom and celestial energy. Perhaps I was wrong to try to constrain you to just the garden."`,
          },
          {
            kind: 'speech',
            character: zhiwuName,
            text: `"CREATOR MEANT WELL. BUT ZHIWU MUST GROW OWN WAY. WILL STILL TEND GARDEN. BUT WILL ALSO REACH FOR STARS."`,
          },
          {
            kind: 'speech',
            character: huaTongName,
            pose: 'smiling',
            text: `"As you wish. Disciple {surname}, thank you for seeing this through. For helping my creation become... more."`,
          },
          {
            kind: 'speech',
            character: zhiwuName,
            pose: 'offering',
            text: `"FRIEND-RIVAL. NEXT BATTLE WILL BE DIFFERENT. ZHIWU MUCH STRONGER NOW. FOR NOW, GIFT." Zhiwu reaches out and hands you a long, shimmering leaf that seems to pulse with celestial energy.`,
          },
          { kind: 'clearCharacter' },
          {
            kind: 'addItem',
            item: {
              name: celestialZhiwuLeaf.name,
            },
            amount: '1',
          },

          {
            kind: 'flag',
            flag: wanderingHerbCoreComplete,
            value: 'month',
            global: true,
          },
          {
            kind: 'analytics',
            type: 'progression',
            eventName: 'wanderingHerb3Complete',
          },
          {
            kind: 'speech',
            character: zhiwuName,
            pose: 'smiling',
            text: `"MEET SOON. BATTLE AGAIN. NEXT TIME, ZHIWU WIN."`,
          },
        ],
      },
    },
  ],
  rewards: [],
};
