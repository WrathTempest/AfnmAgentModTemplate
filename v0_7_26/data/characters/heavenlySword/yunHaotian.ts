import { Character } from '../../../types';
import { heavenlySwordSectName } from '../../locations/locationNames';
import { yunHaotianName } from '../characterNames';
import {
  firstTimeEnterSwordSect,
  swordSectApproval,
  swordSectSecondEnter,
} from '../../quests/questFlags';

// Art prompt: 1man, solo male character, only one person, elderly xianxia sect elder, full body, natural adult proportions, slender build, light-medium lined skin, swept-back white hair, long narrow moustache and beard, skeptical sharp expression, upright idle pose with the left hand resting calmly at his side, layered sage-green, pale cream, and moss robes, bronze shoulder panels, wide dark-green sash, small scroll case, loose trousers, black cloth shoes, holding sword, holding weapon, chinese sword, jian, straight sword, sword in right hand, visible blade, blade pointing down
import icon from '../../../assets/npc/yunHaotian.png';
import yunHaotianBowingPose from '../../../assets/npc/yunHaotian-bowing.png';
import yunHaotianLaughingPose from '../../../assets/npc/yunHaotian-laughing.png';
import yunHaotianSmilingPose from '../../../assets/npc/yunHaotian-smiling.png';
import yunHaotianThoughtfulPose from '../../../assets/npc/yunHaotian-thoughtful.png';
import portrait from '../../../assets/npc/yunHaotianPortrait.png';

export const yunHaotian: Character = {
  gender: 'male',
  name: yunHaotianName,
  allegiance: 'Heavenly Sword',
  bio: 'An elder of the Heavenly Sword Sect.',
  condition: '1',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'lifeFlourishing',
      realmProgress: 'Late',
      stats: [],
      talkInteraction: [
        {
          event: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: yunHaotianName,
                      pose: 'bowing',
                      text: `Yun Haotian lays his sword hand flat over his heart and lowers his eyes in a deep bow. "Senior {forename}. Every disciple on the peak knows your name. Is there something you need?"`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: yunHaotianName,
                      pose: 'bowing',
                      text: `"Greetings {forename}, is there something you need?"`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `Ask for advice on breaking through.`,
                  children: [
                    {
                      kind: 'speech',
                      character: yunHaotianName,
                      pose: 'smiling',
                      text: `"Gladly. I can tell you what I've learned here on the peak."`,
                    },
                    {
                      kind: 'conditional',
                      branches: [
                        {
                          condition: `realm == 4`,
                          children: [
                            {
                              kind: 'speech',
                              character: yunHaotianName,
                              text: `"For <rlm>Core Formation</rlm>, you must compress your qi at a core altar. Each altar provides the resonance necessary to link with your core, but that pathway also allows energies to enter the core while you are meditating. You must suppress the core to succeed in compression."`,
                            },
                            {
                              kind: 'speech',
                              character: yunHaotianName,
                              pose: 'thoughtful',
                              text: `"Additionally, you will need to consume <itm>Core Demon Pills</itm> each time you attempt to compress you core, so prepare those in advance."`,
                            },
                          ],
                        },
                        {
                          condition: `realm == 5`,
                          children: [
                            {
                              kind: 'speech',
                              character: yunHaotianName,
                              text: `"For <rlm>Pillar Creation</rlm>, you are creating the foundations for all future advancement. It is important to guide qither through the shards you acquire to impart powerful effects on yourself and your soon to be inner world."`,
                            },
                            {
                              kind: 'speech',
                              character: yunHaotianName,
                              pose: 'thoughtful',
                              text: `"Don't slouch on stability either. Much like a brittle foundation will topple a tower, without the necessary stability there is a chance it shatters from outward forces. Best case scenario, you just die. Many cultivators lose themselves after shattering, and its a blessing to perish instead."`,
                            },
                          ],
                        },
                        {
                          condition: `realm == 6`,
                          children: [
                            {
                              kind: 'speech',
                              character: yunHaotianName,
                              text: `"At <rlm>Life Flourishing</rlm>, you and I face the same danger. Every time we push the firmament back, it comes down harder on the life inside our worlds. I've seen cultivators shatter their pillars trying to force that last step."`,
                            },
                            {
                              kind: 'speech',
                              character: yunHaotianName,
                              pose: 'thoughtful',
                              text: `"I keep coming back to the same question. When my lifeform faces something I've never seen, can it decide for itself what to do? If I falter, it'll have to keep us both alive."`,
                            },
                          ],
                        },
                        {
                          condition: `1`,
                          children: [
                            {
                              kind: 'speech',
                              character: yunHaotianName,
                              pose: 'thoughtful',
                              text: `"I haven't seen anyone attempt a breakthrough under quite your circumstances. I'd be guessing. Come and tell me how it goes, will you?"`,
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
                {
                  text: `"My inner world has reached its full extent. May I offer some advice?"`,
                  showCondition: 'worldExpansion >= 100',
                  children: [
                    {
                      kind: 'text',
                      text: `You tell Yun Haotian about bringing your figment into Linghe. You describe how they learned to recognise what others needed and make choices of their own before you faced the firmament together again.`,
                    },
                    {
                      kind: 'speech',
                      character: yunHaotianName,
                      pose: 'bowing',
                      text: `"I've spent years teaching mine how to survive a fight. I wonder what it would do for a wounded disciple if I stepped aside." Yun Haotian inclines his head to you. "Thank you. Next time I visit the injured, I'll take it with me."`,
                    },
                  ],
                },
                {
                  text: `Ask to explain how expeditions work.`,
                  showCondition: `${swordSectSecondEnter} == 1`,
                  children: [
                    {
                      kind: 'speech',
                      character: yunHaotianName,
                      text: `"Ah, yes of course. Much like the Nine Mountains, we control territory that is dangerous for the average disciple. Here, we regulate and assist groups to organize and challenge these locations as a way of training."`,
                    },
                    {
                      kind: 'speech',
                      character: yunHaotianName,
                      pose: 'thoughtful',
                      text: `"These locations are ancient, spanning back centuries, or even entire eras. It is a hotly popular activity for disciples, and we encourage it as well. We gain fiercer disciples, and the treasures found within are their property. Its a win-win."`,
                    },
                    {
                      kind: 'speech',
                      character: yunHaotianName,
                      text: `"The reason they are controlled, is due to the danger. Once you enter, you must an exit to escape with all your findings. A peculiar law prevents items within from being stored in your rings, and only the 'true' exit allows them to be extracted."`,
                    },
                    {
                      kind: 'speech',
                      character: yunHaotianName,
                      pose: 'smiling',
                      text: `"We have developed methods to evict challengers in extreme danger, which is why they must go through us to enter. Otherwise, there would be hordes of people sending themselves to their deaths with no escape. Regardless, they are a good place to test yourself with little danger, and there are rewards if you succeed to boot!"`,
                    },
                  ],
                },
                {
                  text: `"Never mind."`,
                  children: [
                    {
                      kind: 'speech',
                      character: yunHaotianName,
                      pose: 'smiling',
                      text: `"Very well, if you need anything, feel free to ask."`,
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
              ],
            },
          ],
          condition: `${swordSectApproval} == 1`,
        },
      ],
      encounters: [],
      locations: [
        {
          condition: `(${firstTimeEnterSwordSect} == 1)`,
          kind: 'static',
          location: heavenlySwordSectName,
        },
      ],
    },
  ],
  image: icon,
  poses: {
    bowing: yunHaotianBowingPose,
    laughing: yunHaotianLaughingPose,
    smiling: yunHaotianSmilingPose,
    thoughtful: yunHaotianThoughtfulPose,
  },
  portrait: portrait,
};
