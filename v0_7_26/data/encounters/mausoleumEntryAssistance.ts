import { LocationEvent } from '../../types/location';
import { freeCultivatorIII } from '../characters/freeCultivators/freeCultivatorIII';
import { shenHendaGuard } from '../characters/shenHendaGuard';
import { shenHendaCityName } from '../locations/locationNames';

export const mausoleumEntryAssistance: LocationEvent = {
  event: [
    {
      kind: 'text',
      text: `Passing near the gates, you hear a clamor of aggravated shouts from behind you.`,
    },
    { kind: 'setMultiCharacter', left: [shenHendaGuard.name], right: [freeCultivatorIII.name] },
    {
      kind: 'speech',
      character: shenHendaGuard.name,
      pose: 'stern',
      text: `"I've already explained that without proper identification, you cannot enter the city currently. Continue to cause problems and we'll be forced to take a more heavy handed approach to convincing you."`,
    },
    {
      kind: 'speech',
      character: freeCultivatorIII.name,
      text: `"Some grand city this is. You lot can't handle some renegade cultivators, so you lock up tight and afraid? I have important business and your sorry excuse to filter gate entry is going to cause more problems than you can handle."`,
    },
    {
      kind: 'speech',
      character: shenHendaGuard.name,
      pose: 'stern',
      text: `A threatening glint is now clearly visible in the guard's eyes. His expression dark, he says, "One more word and we won't hesitate."`,
    },
    {
      kind: 'text',
      text: `The tensions between the two have reached a boiling point and you noticed a number of the nearby guards have closed in.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Speak up on the behalf of the Free Cultivator.`,
          children: [
            {
              kind: 'text',
              text: `Quickly rushing between the guard and the Free Cultivator, you turn to address the guard.`,
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'shouting',
              text: `Stepping back in surprise, and anger quickly blossoming onto his face, the guard shouts. "Who are you interfering in city business!? Are you associated with this man?" The guard then falters briefly before recognition appears, replacing his anger. "You're that Nine Mountains disciple I just let in, what are you doing?"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"I'm here to vouch for this man, as a Nine Mountains disciple. I believe this has gone too far and caused too much of a disturbance, so I'll bring him in with me."`,
                  showCondition: 'sectRank_outerDisciple == 1',
                  children: [
                    {
                      kind: 'speech',
                      character: shenHendaGuard.name,
                      text: `"Unfortunately, while your sect has enough reputation and ability to secure your authentication, that same privilege is not offered to individuals, let alone an outer disciple like yourself. Head back inside and wash your hands of this."`,
                    },
                    {
                      kind: 'text',
                      text: `With a heavy sigh, you turn and clasp your hands to the Free Cultivator before heading into the city.`,
                    },
                    {
                      kind: 'reputation',
                      name: shenHendaCityName,
                      amount: '1',
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
                {
                  text: `"I'm an inner disciple of the Nine Mountains Sect. I'll take responsibility for bringing him in and keeping him clear of trouble."`,
                  showCondition: 'sectRank_innerDisciple == 1',
                  children: [
                    {
                      kind: 'speech',
                      character: shenHendaGuard.name,
                      pose: 'examining',
                      text: `The guard checks the insignia on your robes, then looks to the cultivator. "An inner disciple willing to put their name behind him? Fine. He can enter under your escort. If he causes trouble, I will come looking for you both."`,
                    },
                    {
                      kind: 'speech',
                      character: freeCultivatorIII.name,
                      pose: 'bowing',
                      text: `"You have my thanks. I'll keep to my business and stay out of your way."`,
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
                {
                  text: `"I'm a core disciple of the Nine Mountains Sect. Let him through with me. I will answer for his conduct."`,
                  showCondition: 'sectRank_coreDisciple == 1',
                  children: [
                    {
                      kind: 'speech',
                      character: shenHendaGuard.name,
                      text: `The guard straightens and glances at the other guards closing in. "A core disciple's word carries weight. Take him inside, and make sure he leaves the gate staff in peace."`,
                    },
                    {
                      kind: 'speech',
                      character: freeCultivatorIII.name,
                      pose: 'bowing',
                      text: `"I can manage that. Thank you for stepping in."`,
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
                {
                  text: `"I'm an elder of the Nine Mountains Sect. This man is under my protection. Open the gate and let us pass."`,
                  showCondition: 'sectRank_elder == 1',
                  children: [
                    {
                      kind: 'speech',
                      character: shenHendaGuard.name,
                      pose: 'worried',
                      text: `The guard lowers his voice and steps aside. "Of course, Elder. He may enter with you. I'll have the gate watch record that you have taken responsibility for him."`,
                    },
                    {
                      kind: 'speech',
                      character: freeCultivatorIII.name,
                      pose: 'bowing',
                      text: `"I appreciate the help. I'll be on my way."`,
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
                {
                  text: `"Not only am I a sect disciple, I'm sure many people recognize me. My dedication to the city is apparant, so I'll vouch for this man to defuse this situation."`,
                  condition: {
                    kind: 'reputation',
                    name: shenHendaCityName,
                    tier: 'exalted',
                  },
                  children: [
                    {
                      kind: 'speech',
                      character: shenHendaGuard.name,
                      pose: 'worried',
                      text: `His eyes show struggle while hesitating before saying, "I can't argue that you've helped the city greatly, but the procedure is still..."`,
                    },
                    {
                      kind: 'choice',
                      choices: [
                        {
                          text: '"I see, if theres nothing you can do, then so be it."',
                          children: [
                            {
                              kind: 'speech',
                              character: shenHendaGuard.name,
                              pose: 'weary',
                              text: `"Its not that there isn't..." The guard sighs and waves the Free Cultivator closer. "You may enter, and you have {him/her} to thank."`,
                            },
                            {
                              kind: 'speech',
                              character: freeCultivatorIII.name,
                              text: `"I'm not sure what your goal is, but at least someone acts right around here. I have business, so I'll be leaving first." With a final arrogant look at the guard, the man heads into the city.`,
                            },
                            {
                              kind: 'speech',
                              character: shenHendaGuard.name,
                              pose: 'weary',
                              text: `"To the end he acts as such. I'm not sure why you vouched for someone like that, but so be it. You head in as well, I must continue my work."`,
                            },
                            {
                              kind: 'reputation',
                              amount: '-1',
                              name: shenHendaCityName,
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
                  text: `"Surely merchants and trade must go on within the city, even with the checks going on. This man seems to be part of some important transactions, must you be so rigid?"`,
                  condition: {
                    kind: 'multiple',
                    conditions: [
                      {
                        kind: 'socialStatistic',
                        stat: 'charisma',
                        amount: 1100,
                      },
                      {
                        kind: 'money',
                        amount: 50000,
                      },
                    ],
                  },
                  children: [
                    {
                      kind: 'speech',
                      character: shenHendaGuard.name,
                      text: `"You're correct, but those affiliated all have forms of identification, shipping schedules, or understand that theres a fee to become one such figure. This man has none of those, and refuses to cooperate."`,
                    },
                    {
                      kind: 'speech',
                      character: freeCultivatorIII.name,
                      text: `"My business is well above you gate guards, and you demand I pay a fee to enter? I must quickly finish this business to not cause this time sensitive opportunity to slip through my employer's fingers.`,
                    },
                    {
                      kind: 'choice',
                      choices: [
                        {
                          text: `"I understand, perhaps this might help smooth some of the remaining issues..."`,
                          showCondition: 'money > 50000',
                          condition: {
                            kind: 'money',
                            amount: 50000,
                          },
                          children: [
                            {
                              kind: 'speech',
                              character: shenHendaGuard.name,
                              pose: 'worried',
                              text: `"I- I see, if you're going to go so far..." Laughing awkwardly, the guard steps aside.`,
                            },
                            {
                              kind: 'money',
                              amount: '-50000',
                            },
                            {
                              kind: 'speech',
                              character: freeCultivatorIII.name,
                              pose: 'startled',
                              text: `Shock on his face, he breaks from his stupor to step forward and speak. "I'm not sure what brought this grace and magnamity, but I thank you. I was truly in a rush and a bind, so you've saved me a lot of face."`,
                            },
                            { kind: 'clearCharacter' },
                            {
                              kind: 'text',
                              text: `The man rushes off, and the crowd looks at you with a mix of pity and confusion. Furthermore, some step forward to commend your selflessness.`,
                            },
                            {
                              kind: 'reputation',
                              name: shenHendaCityName,
                              amount: '3',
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
          text: `Hurry further into the city to avoid getting wrapped up.`,
          children: [
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
  ],
  rarity: 'incandescent',
  condition: 'realm <= coreFormation',
};
