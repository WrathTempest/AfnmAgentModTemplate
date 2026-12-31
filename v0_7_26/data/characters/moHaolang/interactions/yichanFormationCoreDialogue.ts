import { TalkCharacterInteraction } from '../../../../types';
import { itemFlag } from '../../../../util/flag';
import { yichanCoreLeftAlone, yichanCoreTaken, yichanGivenToMo } from '../../../flags/eventFlags';
import { tEnhanceExcessMirror } from '../../../items/pillarShards/pc/channelling/event/tEnhanceExcessMirror';
import { yichanFormationCore } from '../../../items/pillarShards/pc/sources/yichanFormationCore';
import { unseenCalamity } from '../../../quests/moHaolang/unseenCalamity';
import { yichanFormationCoreGiven } from '../../tidaoFeng/tidaoFengFlags';
import { moHaolangName } from '../moHaolangFlags';

export const yichanSituationExplained = 'yichanSituationExplained';

export const yichanCoreDialogues: TalkCharacterInteraction = {
  event: [
    {
      kind: 'text',
      text: `You find ${moHaolangName} resting, presumably recuperating after a hard battle at a fallen star.`,
    },
    {
      kind: 'speech',
      character: moHaolangName,
      pose: 'stern',
      text: `"{forename}. What do you need."`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${yichanFormationCoreGiven} == 1`, //tidao given route
          children: [
            {
              kind: 'choice',
              choices: [
                {
                  text: `Explain your dealings with Tidao Feng.`,
                  children: [
                    {
                      kind: 'text',
                      text: `Initially unenthused, but the more you reveal and especially as you broach the happenings within the Mystical Region, the more serious ${moHaolangName} gets.`,
                    },
                    {
                      kind: 'speech',
                      character: moHaolangName,
                      text: `"You definitely saw the formation lose luster, before you were ejected?"`,
                    },
                    {
                      kind: 'choice',
                      choices: [
                        {
                          text: `"Yes."`,
                          children: [],
                        },
                      ],
                    },
                    {
                      kind: 'speech',
                      character: moHaolangName,
                      pose: 'angry',
                      text: `"Just our luck. Fools who know not what they're touching. Give me time, I need to think of a way to remedy this."`,
                    },
                    {
                      kind: 'flag',
                      flag: yichanSituationExplained,
                      value: '1',
                      global: true,
                    },
                    {
                      kind: 'quest',
                      quest: unseenCalamity.name,
                    },
                    {
                      kind: 'speech',
                      character: moHaolangName,
                      pose: 'stern',
                      text: `"I know you were ignorant, but you've made a mess of things. Look forward to it, since you'll be cleaning this up as well."`,
                    },
                  ],
                },
                {
                  text: `"It's nothing."`,
                  children: [
                    {
                      kind: 'speech',
                      character: moHaolangName,
                      pose: 'weary',
                      text: `"Hmph, a waste of my time."`,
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
        {
          condition: `${yichanCoreLeftAlone} == 1`, //core not taken route
          children: [
            {
              kind: 'choice',
              choices: [
                {
                  text: `Explain your findings in the Tomb of Lu Bu Lin.`,
                  children: [
                    {
                      kind: 'speech',
                      character: moHaolangName,
                      pose: 'thoughtful',
                      text: `"You're certain on how vast the formation was?"`,
                    },
                    {
                      kind: 'choice',
                      choices: [
                        {
                          text: `Yes.`,
                          children: [],
                        },
                      ],
                    },
                    {
                      kind: 'speech',
                      character: moHaolangName,
                      pose: 'thoughtful',
                      text: `"That certainly sounds exactly what we are looking to preserve. It's a good thing you didn't touch it, who knows what would've happen if you did."`,
                    },
                    {
                      kind: 'speech',
                      character: moHaolangName,
                      pose: 'smiling',
                      text: `"You did well informing me of this. In the meantime, I'll look further into this. We can't just let it rot."`,
                    },
                    {
                      kind: 'quest',
                      quest: unseenCalamity.name,
                    },
                    {
                      kind: 'approval',
                      character: moHaolangName,
                      amount: `2`,
                    },
                    {
                      kind: 'flag',
                      flag: yichanSituationExplained,
                      value: '1',
                      global: true,
                    },
                    {
                      kind: 'speech',
                      character: moHaolangName,
                      pose: 'offering',
                      text: `"And as a reward... Here, I have this dusty heirloom. I kept it around as a reminder for what I'm doing, but your ambitions and your progress have impressed me. You'll make much better use of it than I do."`,
                    },
                    {
                      kind: 'addItem',
                      item: tEnhanceExcessMirror,
                      amount: '1',
                    },
                    {
                      kind: 'speech',
                      character: moHaolangName,
                      pose: 'thoughtful',
                      text: `"I had once fought to earn it as the best of my clan, but as the years passed and I learned the dangers, my confidence broke. That too is how I ended up here."`,
                    },
                    {
                      kind: 'speech',
                      character: moHaolangName,
                      pose: 'stern',
                      text: `"Enough, you have me spouting drivel. I've rested enough, so leave me."`,
                    },
                  ],
                },
                {
                  text: `"It's nothing."`,
                  children: [
                    {
                      kind: 'speech',
                      character: moHaolangName,
                      pose: 'weary',
                      text: `"Hmph, a waste of my time."`,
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
        {
          condition: `${yichanCoreTaken} == 1 && ${itemFlag(yichanFormationCore.name)} > 0 && realm <= 5`, //took core, option to give
          children: [
            {
              kind: 'choice',
              choices: [
                {
                  text: `Explain your dealings with Tidao Feng.`,
                  children: [],
                },
                {
                  text: `"It's nothing."`,
                  children: [
                    {
                      kind: 'speech',
                      character: moHaolangName,
                      pose: 'weary',
                      text: `"Hmph, a waste of my time."`,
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
              text: `Initially unenthused, but the more you reveal and especially as you broach the happenings within the Mystical Region, the more serious ${moHaolangName} gets.`,
            },
            { kind: 'pose', character: moHaolangName, pose: 'thoughtful' },
            {
              kind: 'text',
              text: `As you finish your explanation, with ${moHaolangName}'s face dark as the night, you reveal the item you retrieved from that vast formation.`,
            },
            {
              kind: 'speech',
              character: moHaolangName,
              pose: 'angry',
              text: `"Its no wonder that damned fool ignored the risks, this is truly a stupendously tempting item you found."`,
            },
            {
              kind: 'speech',
              character: moHaolangName,
              pose: 'pointing',
              text: `"I think you'd better leave this with me, perhaps we can fix what you've done."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `Hand over the core.`,
                  children: [
                    {
                      kind: 'removeItem',
                      item: {
                        name: yichanFormationCore.name,
                      },
                      amount: '1',
                    },
                    {
                      kind: 'analytics',
                      type: 'progression',
                      eventName: 'yichanCoreGivenToHaolang',
                    },
                    {
                      kind: 'flag',
                      flag: yichanGivenToMo,
                      value: `1`,
                      global: true,
                    },
                    {
                      kind: 'speech',
                      character: moHaolangName,
                      pose: 'startled',
                      text: `"I'm surprised. Honestly, I had little faith you'd be able to ignore the temptation." ${moHaolangName} stands and approaches you, leveling an intense stare at you.`,
                    },
                    {
                      kind: 'approval',
                      character: moHaolangName,
                      amount: '3',
                    },
                    {
                      kind: 'speech',
                      character: moHaolangName,
                      text: `"In the past, even I would not have had such willpower... perhaps that's why I..." He trails off before stopping and catching himself. "Nevermind that. I haven't had much hope in our past cooperations, but this is a huge lead. Because of this I won't let you leave empty handed."`,
                    },
                    {
                      kind: 'speech',
                      character: moHaolangName,
                      pose: 'thoughtful',
                      text: `"My race can choose someone to pair to."`,
                    },
                    {
                      kind: 'text',
                      text: `You briefly gape in shock, and ${moHaolangName} pauses when seeing that.`,
                    },
                    {
                      kind: 'speech',
                      character: moHaolangName,
                      pose: 'stern',
                      text: `"Forget the sappy nonsense, I'm the last of my bunch, and there are far more pressing things with the fate of the world at stake, so just focus." He takes a deep breath and continues. "By pairing, we impart a certain power, a blessing of sorts."`,
                    },
                    {
                      kind: 'speech',
                      character: moHaolangName,
                      condition: `realm < 5`,
                      text: `"While not immediately pertinent, this will be a huge boon to your cultivation in the future."`,
                    },
                    {
                      kind: 'speech',
                      character: moHaolangName,
                      pose: 'stern',
                      text: `"I can only do this for you once, so don't come crawling to me like some sort of cultivation bank. Now stand still, this takes a lot of focus."`,
                    },
                    {
                      kind: 'text',
                      text: `${moHaolangName} places one hand across your sternum and his other just above your dantian. You feel the air slowly still and ${moHaolangName}'s qi begins to accelerate faster and faster.`,
                    },
                    { kind: 'pose', character: moHaolangName, pose: 'shouting' },
                    {
                      kind: 'text',
                      text: `As the intensity rises, the surroundings begin to quake as his energy can no longer be contained within him. Right then he shouts, and all that energy is directed into you. Knocking you flying back with an intense pain that slowly cools.`,
                    },
                    {
                      kind: 'changeHp',
                      amount: `-(maxhp/5)`,
                    },
                    {
                      kind: 'increasePillarSlots',
                      amount: `2`,
                    },
                    { kind: 'pose', character: moHaolangName, pose: 'weary' },
                    {
                      kind: 'text',
                      text: `Left sprawled in the dust, you slowly recover and stand shakily. You look up to see ${moHaolangName} crouched to the ground drawing gulping breaths of air, clearly exhausted.`,
                    },
                    {
                      kind: 'speech',
                      character: moHaolangName,
                      pose: 'weary',
                      text: `"Ah damn, that was... harder than I thought..." He pants while shifting to a seated position before continuing. "Don't mind the pain, that was my slip up, it should pass. I didn't think this would be so difficult."`,
                    },
                    {
                      kind: 'speech',
                      character: moHaolangName,
                      pose: 'stern',
                      text: `"And I'll be fine, so don't bother me with worry. I'll just rest for a few days."`,
                    },
                  ],
                },
                {
                  text: `Decline and keep the core.`,
                  children: [
                    {
                      kind: 'text',
                      text: `Shaking your head, you return the core to your spatial ring.`,
                    },
                    {
                      kind: 'speech',
                      character: moHaolangName,
                      text: `"Let alone what your 'master' will do with it, we have no clue what will happen to the formation with it gone either." He shakes his head in disappointment before continuing. "So be it, you better not regret this choice."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'flag',
              flag: yichanSituationExplained,
              value: '1',
              global: true,
            },
            {
              kind: 'speech',
              character: moHaolangName,
              pose: 'weary',
              text: `"For now, act as you will. I'll go bury my head in some dusty books and scrolls. There will eventually be something we can do about this."`,
            },
            {
              kind: 'quest',
              quest: unseenCalamity.name,
            },
            {
              kind: 'speech',
              character: moHaolangName,
              pose: 'smiling',
              text: `"Despite your ignorance, you were right to inform me. You've made a damned big mess, so look forward to the future, since you'll be cleaning this up as well."`,
            },
          ],
        },
        {
          condition: `${yichanCoreTaken} == 1 && ${yichanFormationCoreGiven} != 1`, //took core, didn't give to tidao, don't have it in inventory and/or broke through with it
          children: [
            {
              kind: 'choice',
              choices: [
                {
                  text: `Explain your dealings with Tidao Feng and the Tomb of Lu Bu Lin.`,
                  children: [],
                },
                {
                  text: `"It's nothing."`,
                  children: [
                    {
                      kind: 'speech',
                      character: moHaolangName,
                      pose: 'weary',
                      text: `"Hmph, a waste of my time."`,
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
              text: `Initially unenthused, but the more you reveal and especially as you broach the happenings within the Mystical Region, the more serious ${moHaolangName} gets.`,
            },
            { kind: 'pose', character: moHaolangName, pose: 'thoughtful' },
            {
              kind: 'text',
              text: `As you finish your explanation ${moHaolangName}'s face darkens to a tone deep as the night.`,
            },
            {
              kind: 'speech',
              character: moHaolangName,
              pose: 'angry',
              text: `"You damned fools, the both of you! You ignored the risks for just a tempting treasure?!"`,
            },
            {
              kind: 'text',
              text: `You stand with your head bowed, waiting for ${moHaolangName}'s rage to cool. With a final huff of air ${moHaolangName} plops onto the ground and growls at you.`,
            },
            {
              kind: 'flag',
              flag: yichanSituationExplained,
              value: '1',
              global: true,
            },
            {
              kind: 'speech',
              character: moHaolangName,
              pose: 'weary',
              text: `"For now, act as you will. I'll go bury my head in some dusty books and scrolls. There will eventually be something we can do about this."`,
            },
            {
              kind: 'quest',
              quest: unseenCalamity.name,
            },
            {
              kind: 'speech',
              character: moHaolangName,
              pose: 'smiling',
              text: `"Despite your ignorance, you were right to inform me. You've made a damned big mess, so look forward to the future, since you'll be cleaning this up as well."`,
            },
          ],
        },
      ],
    },
  ],
  condition: `(${yichanCoreTaken} == 1 || ${yichanCoreLeftAlone} == 1) && realm > 2 && ${yichanSituationExplained} == 0`,
};
