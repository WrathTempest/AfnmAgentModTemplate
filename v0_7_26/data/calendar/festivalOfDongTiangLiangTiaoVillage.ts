import { CalendarEvent } from '../../types/calendar';
import { dongTiangLiangTiaoI } from '../tournament/configs/dongTiangLiangTiaoI';
import { dongTiangLiangTiaoII } from '../tournament/configs/dongTiangLiangTiaoII';
import { getRealmQi } from '../../util/getMaxQi';
import { announcer } from '../characters/announcer';
import { fruitVendorsIIMap } from '../characters/fruitVendor';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { genericMan } from '../characters/genericMan';
import { genericOldMan } from '../characters/genericOldMan';
import { loremaster } from '../characters/loremaster';
import { tiangChosenI, tiangChosenII } from '../destinies/tiangChosen';
import { fruitIIIMap, fruitIMap } from '../items/fruit/fruits';
import { crystalsIIIMap, crystalsIIMap, crystalsIMap } from '../items/technique/crystal';
import { crushingBlossomTrophy } from '../items/trophies/crushingBlossomTrophy';
import { liangTiaoVillageName } from '../locations/locationNames';
import {
  liangTiaoLowerRealmWin,
  liangTiaoTournamentWins,
  dongTiangLiangTiaoWins,
  ltAll6WonCondition,
} from '../encounters/tournamentFlags';
import { tournamentRealmQualificationSteps } from '../encounters/tournamentRealmQualification';
import { getNumericReward } from '../../util/getNumericReward';

export const festivalofDongTiangLiangTiaoVillage: CalendarEvent = {
  name: 'Dong Tiang Festival',
  condition: '1',
  year: 1067,
  month: 12,
  recurrenceYears: 6,
  reentrant: true,
  event: {
    location: liangTiaoVillageName,
    steps: [
      {
        kind: 'text',
        text: `Now that the beast wave is over, and the village is still standing, the great Festival of Dong Tiang is fully underway. To honour the progenitor of the <elem>blossom</elem> school of techniques, flowers of all kinds have been hung from every building, and each attendant is clad with brightly-decorated floral robes. Music and merriment sound from every direction, emanating from dozens of stalls designed to attract and amuse any arrival. So much excitement, in fact, that it is difficult to know where to start.`,
      },
      {
        kind: 'label',
        label: 'choices',
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Leave the festival',
            children: [
              {
                kind: 'text',
                text: 'As day turns to night, the music slowly fades and the crowds thin, until all that is left of the festival is lonely flowers, fluttering in the breeze.',
              },
              {
                kind: 'exit',
              },
            ],
          },
          {
            text: 'Attend the tournament',
            showCondition: 'dongTiangLiangTiao_tournament != month',
            children: [
              {
                kind: 'text',
                text: `On the outskirts of the village a great tournament ground has been erected, with raised platforms surrounded by formation-protected seating. A wild energy fills the air, excitement from the spectators and nervousness from the competitors. Here is a chance for many to make their name, to prove their mastery of <elem>blossom</elem> techniques and emerge as a champion. Here, legends are born.`,
              },
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: 'realm >= qiCondensation',
                    children: [
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        pose: 'bowing',
                        text: `The attendant at the booth rises slightly as you reach him. "Senior." He bows his head. "I must ask your pardon. The tournaments today are at the Meridian Opening and Body Forging realm. It would not be right for us to enter someone of your cultivation against these competitors."`,
                      },
                      {
                        kind: 'text',
                        text: `You step aside and head back into the festival.`,
                      },
                      {
                        kind: 'gotoLabel',
                        label: 'choices',
                      },
                    ],
                  },

                  {
                    condition: `${ltAll6WonCondition}`,
                    children: [
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        text: `A woman near the front of the line turns and stares. She tugs the sleeve of the man beside her, pointing at you. Your name passes from mouth to mouth until the attendant hears it and rises from his stool. "Get up here!" He beckons you past the queue and nobody protests. "Ladies and gentlemen, your champion is competing today!" The crowd behind you erupts. He grabs the ledger, already flipping to a fresh page. "The whole village was hoping you would come back."`,
                      },
                    ],
                  },
                  {
                    condition: `${dongTiangLiangTiaoWins} >= 1 && liangTiaoLowerRealmWin == 1`,
                    children: [
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        pose: 'startled',
                        text: `You reach the head of the line. The attendant looks up from the ledger, and his pen goes still against the page. "I know your name. You won a bracket above your realm here." He taps the entry where your name is written. "Half the village still talks about it when they have had too much to drink at these festivals." He sets the pen down. "Blossom techniques only."`,
                      },
                    ],
                  },
                  {
                    condition: `${dongTiangLiangTiaoWins} >= 1`,
                    children: [
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        pose: 'examining',
                        text: `You reach the head of the line. The attendant looks up from the ledger and pauses on your face. "You have competed here before." He checks the page and nods. "I have your name from last time. Blossom techniques only. Rules have not changed."`,
                      },
                    ],
                  },
                  {
                    condition: '1',
                    children: [
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        text: `"Looking to compete?" The attendant asks as you reach the head of the line. "We have a Meridian Opening and a Body Forging bracket running today."`,
                      },
                    ],
                  },
                ],
              },

              {
                kind: 'choice',
                choices: [
                  {
                    text: `"Actually, I'll give it a miss this year."`,
                    children: [
                      {
                        kind: 'text',
                        text: 'You turn away from the tournament booth, the sound of the crowd still ringing in your ears, and head back into the throng of the festival.',
                      },
                    ],
                  },
                  {
                    text: `"I want to participate in the Meridian Opening tournament."`,
                    condition: {
                      kind: 'multiple',
                      conditions: [
                        {
                          kind: 'money',
                          amount: getNumericReward(1000, 'meridianOpening', 'Early'),
                        },
                        {
                          kind: 'realm',
                          realm: 'meridianOpening',
                          mode: 'lessOrEqual',
                        },
                        {
                          kind: 'injured',
                          injured: false,
                        },
                      ],
                    },
                    children: [
                      {
                        kind: 'flag',
                        flag: 'dongTiangLiangTiao_tournament',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: `-${getNumericReward(1000, 'meridianOpening', 'Early')}`,
                      },
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        pose: 'offering',
                        text: `"Fantastic, just head over to the waiting area around that corner." The attendant says, handing you a numbered ticket. "The tournament will begin shortly, so make sure you're ready. And remember, <i>only</i> <elem>blossom</elem> techniques are allowed. Good luck!"`,
                      },
                      {
                        kind: 'text',
                        text: `With the ticket in hand, you head over to wait with the other competitors, the sound of the crowd growing louder and louder as the tournament is about to begin. It doesn't take long for a man to enter the area, his voice booming out over the fighters.`,
                      },
                      {
                        kind: 'speech',
                        character: announcer.name,
                        pose: 'shouting',
                        text: `"Welcome all to the Meridian Opening tournament, held in honour of Dong Tiang! Competitors are restricted to using only <elem>blossom</elem> techniques, so adjust your stances now if you haven't already. I don't want to see any attempted cheating out there! Now rest, prepare, and may the ancestors guide your techniques!"`,
                      },
                      {
                        kind: 'conditional',
                        branches: [
                          {
                            condition: 'hp < maxhp',
                            children: [
                              {
                                kind: 'text',
                                text: 'A man approaches you in the waiting area, carrying a tray of pills.',
                              },
                              {
                                kind: 'speech',
                                character: genericMaleCultivator.name,
                                text: `"Hey, I couldn't help but notice you look a little worse for wear. Here, have a restorative pill, on the house. Wouldn't want you to get knocked out before the tournament even starts!" He says, pressing a pill into your hand.`,
                              },
                              {
                                kind: 'changeHp',
                                amount: 'maxhp-hp',
                              },
                            ],
                          },
                        ],
                      },
                      {
                        kind: 'text',
                        text: `You don't have to wait much longer before a giant gong sounds, and you shuffle out amongst the others to stand on the tournament grounds. The crowd roars, and the tournament begins.`,
                      },
                      {
                        kind: 'tournament',
                        tournamentId: dongTiangLiangTiaoII.id,
                        victory: [
                          {
                            kind: 'text',
                            text: 'As your final opponent falls before your mastery, the crowd erupts into wild applause. You throw your arms into the air in a gesture of victory, and the cheers redouble, washing over you like a wave.',
                          },
                          {
                            kind: 'speech',
                            character: announcer.name,
                            pose: 'shouting',
                            text: `"And {he/she} has done it! The champion of the Meridian Opening tournament is {fullname}! A truly impressive display of skill and strength, worthy of the great Dong Tiang himself!" The announcer shouts, his voice cutting over the crowd.`,
                          },

                          {
                            kind: 'conditional',
                            branches: [
                              {
                                condition: 'realm < meridianOpening',
                                children: [
                                  {
                                    kind: 'flag',
                                    flag: liangTiaoLowerRealmWin,
                                    value: '1',
                                    global: true,
                                  },
                                ],
                              },
                            ],
                          },
                          {
                            kind: 'conditional',
                            branches: [
                              {
                                condition: `liangTiaoTournamentWins >= 4`,
                                children: [
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    text: `The announcer looks at his record sheet and throws his hands wide. "How many times can one person win at this village? Because {fullname} just keeps doing it!" He waves the sheet at the crowd. "Tournament after tournament, discipline after discipline! At what point do we just hand them the trophy when they walk in the door?" The crowd roars, and he points at you. "Your champion, ladies and gentlemen!"`,
                                  },
                                ],
                              },

                              {
                                condition: 'realm < bodyForging',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'Two runners reach the announcer at the same time, both with notes.',
                                  },
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    pose: 'shouting',
                                    text: `He takes one note, grabs the second, reads both, and just looks at you. Then he turns to the crowd. "People of Liang Tiao, what you have just witnessed is IMPOSSIBLE. {fullname}, your Meridian Opening bracket champion, has not opened a single meridian. Not one. They stand at the MUNDANE realm, TWO full realms below every cultivator they just defeated!" His voice rises with the sheer scale of it. "That is not supposed to happen. It has never happened. And it just happened in front of every single one of us!"`,
                                  },
                                ],
                              },
                              {
                                condition: 'realm < meridianOpening',
                                children: [
                                  {
                                    kind: 'text',
                                    text: "A runner reaches the announcer's side and passes up a folded note. The announcer reads it.",
                                  },
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    pose: 'smiling',
                                    text: `He reads the note and a grin spreads across his face. He turns to the crowd. "Competitors, spectators, our champion {fullname} came into this bracket at the Body Forging realm, one full realm below the Meridian Opening bracket! One realm behind, and they still fought through every single opponent in this field and came out as champion!" He sweeps a hand toward you. "That is what an exceptional cultivator looks like. Give them the applause they have EARNED!"`,
                                  },
                                ],
                              },
                              {
                                condition: `${dongTiangLiangTiaoWins} >= 1`,
                                children: [
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    pose: 'startled',
                                    text: `The announcer glances at his record sheet and his head snaps back up. "Hold on, I need the crowd to hear this! According to the records, {fullname} has won this tournament before! A returning champion, ladies and gentlemen, defending their title at the Dong Tiang Festival!"`,
                                  },
                                ],
                              },
                            ],
                          },
                          {
                            kind: 'text',
                            text: 'Then you feel something... more behind the adulation of the crowd. The sense of a powerful presence, approving of your victory. And with it, a surge of power that sends tingles down your spine.',
                          },
                          {
                            kind: 'destiny',
                            destiny: tiangChosenII.name,
                          },
                          {
                            kind: 'flag',
                            flag: dongTiangLiangTiaoWins,
                            value: `${dongTiangLiangTiaoWins} + 1`,
                            global: true,
                          },
                          {
                            kind: 'flag',
                            flag: liangTiaoTournamentWins,
                            value: `${liangTiaoTournamentWins} + 1`,
                            global: true,
                          },
                          ...tournamentRealmQualificationSteps('meridianOpening'),
                          {
                            kind: 'text',
                            text: 'With the audience still cheering, you leave the tournament grounds, and return to the bustle of the festival.',
                          },
                        ],
                        defeat: [
                          {
                            kind: 'text',
                            text: 'The competition proves too strong for you, and you are knocked out of the running. Still, you fought well, and the crowd cheers for your effort as you leave the grounds and return to the rest of the festival.',
                          },
                        ],
                      },
                    ],
                  },
                  {
                    text: `"I want to participate in the Body Forging tournament."`,
                    condition: {
                      kind: 'multiple',
                      conditions: [
                        {
                          kind: 'money',
                          amount: getNumericReward(1000, 'bodyForging', 'Early'),
                        },
                        {
                          kind: 'realm',
                          realm: 'bodyForging',
                          mode: 'lessOrEqual',
                        },
                        {
                          kind: 'injured',
                          injured: false,
                        },
                      ],
                    },
                    children: [
                      {
                        kind: 'flag',
                        flag: 'dongTiangLiangTiao_tournament',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: `-${getNumericReward(1000, 'bodyForging', 'Early')}`,
                      },
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        pose: 'offering',
                        text: `"Fantastic, just head over to the waiting area around that corner." The attendant says, handing you a numbered ticket. "The tournament will begin shortly, so make sure you're ready. And remember, <i>only</i> <elem>blossom</elem> techniques are allowed. Good luck!"`,
                      },
                      {
                        kind: 'text',
                        text: `With the ticket in hand, you head over to wait with the other competitors, the sound of the crowd growing louder and louder as the tournament is about to begin. It doesn't take long for a man to enter the area, his voice booming out over the fighters.`,
                      },
                      {
                        kind: 'speech',
                        character: announcer.name,
                        pose: 'shouting',
                        text: `"Welcome all to the Body Forging tournament, held in honour of Dong Tiang! Competitors are restricted to using only <elem>blossom</elem> techniques, so adjust your stances now if you haven't already. I don't want to see any attempted cheating out there! Now rest, prepare, and may the ancestors guide your techniques!"`,
                      },
                      {
                        kind: 'conditional',
                        branches: [
                          {
                            condition: 'hp < maxhp',
                            children: [
                              {
                                kind: 'text',
                                text: 'A man approaches you in the waiting area, carrying a tray of pills.',
                              },
                              {
                                kind: 'speech',
                                character: genericMaleCultivator.name,
                                text: `"Hey, I couldn't help but notice you look a little worse for wear. Here, have a restorative pill, on the house. Wouldn't want you to get knocked out before the tournament even starts!" He says, pressing a pill into your hand.`,
                              },
                              {
                                kind: 'changeHp',
                                amount: 'maxhp-hp',
                              },
                            ],
                          },
                        ],
                      },
                      {
                        kind: 'text',
                        text: `You don't have to wait much longer before a giant gong sounds, and you shuffle out amongst the others to stand on the tournament grounds. The crowd roars, and the tournament begins.`,
                      },
                      {
                        kind: 'tournament',
                        tournamentId: dongTiangLiangTiaoI.id,
                        victory: [
                          {
                            kind: 'text',
                            text: 'As your final opponent falls before your mastery, the crowd erupts into wild applause. You throw your arms into the air in a gesture of victory, and the cheers redouble, washing over you like a wave.',
                          },
                          {
                            kind: 'speech',
                            character: announcer.name,
                            pose: 'shouting',
                            text: `"And {he/she} has done it! The champion of the Body Forging tournament is {fullname}! A truly impressive display of skill and strength, worthy of the great Dong Tiang himself!" The announcer shouts, his voice cutting over the crowd.`,
                          },
                          {
                            kind: 'conditional',
                            branches: [
                              {
                                condition: 'realm < bodyForging',
                                children: [
                                  {
                                    kind: 'flag',
                                    flag: liangTiaoLowerRealmWin,
                                    value: '1',
                                    global: true,
                                  },
                                ],
                              },
                            ],
                          },
                          {
                            kind: 'conditional',
                            branches: [
                              {
                                condition: `liangTiaoTournamentWins >= 4`,
                                children: [
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    pose: 'laughing',
                                    text: `The announcer flips through his record sheet and starts laughing. He turns to the crowd. "{fullname} has won at this village so many times that the record sheet is running out of room!" He slaps the sheet against his thigh. "Weapon, cloud, fist, it does not matter! You put {fullname} in a bracket and the bracket ends the same way every time!" He sweeps a hand toward you. "Bow to your champion!"`,
                                  },
                                ],
                              },

                              {
                                condition: 'realm < bodyForging',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'A runner sprints up to the announcer, note in hand.',
                                  },
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    text: `He snatches the note from the runner's hand, reads it, then turns to the crowd with his voice at full volume. "Ladies and gentlemen, confirmation has just arrived that our Body Forging bracket champion has NOT broken through to Body Forging! {fullname} stands at the MUNDANE realm, one full realm below every opponent they just defeated!" He points directly at you. "That is your champion right there. I have been doing this job for a long time, and I have NEVER seen anything like it!"`,
                                  },
                                ],
                              },
                              {
                                condition: `${dongTiangLiangTiaoWins} >= 1`,
                                children: [
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    pose: 'startled',
                                    text: `The announcer freezes mid-sentence, eyes locked on his record sheet. He whips it toward the crowd. "{fullname} is a previous champion of the Dong Tiang Festival! This is not their first title!" He jabs a finger at the sheet. "They won it before, and they just won it again! That is a RETURNING CHAMPION!"`,
                                  },
                                ],
                              },
                            ],
                          },
                          {
                            kind: 'text',
                            text: 'Then you feel something... more behind the adulation of the crowd. The sense of a powerful presence, approving of your victory. And with it, a surge of power that sends tingles down your spine.',
                          },
                          {
                            kind: 'destiny',
                            destiny: tiangChosenI.name,
                          },
                          {
                            kind: 'flag',
                            flag: dongTiangLiangTiaoWins,
                            value: `${dongTiangLiangTiaoWins} + 1`,
                            global: true,
                          },
                          {
                            kind: 'flag',
                            flag: liangTiaoTournamentWins,
                            value: `${liangTiaoTournamentWins} + 1`,
                            global: true,
                          },

                          ...tournamentRealmQualificationSteps('bodyForging'),
                          {
                            kind: 'text',
                            text: 'With the audience still cheering, you leave the tournament grounds, and return to the bustle of the festival.',
                          },
                        ],
                        defeat: [
                          {
                            kind: 'text',
                            text: 'The competition proves too strong for you, and you are knocked out of the running. Still, you fought well, and the crowd cheers for your effort as you leave the grounds and return to the rest of the festival.',
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'gotoLabel',
                label: 'choices',
              },
            ],
          },
          {
            text: 'Visit the Crushing Blossom challenge',
            showCondition: 'dongTiangLiangTiao_crushingBlossomChallenge != month',
            children: [
              {
                kind: 'text',
                text: 'You find yourself drawn to a great set of scales, with a single blossom on one side and a set of weights on the other. A crowd has gathered around it, watching as challenger after challenger lines up to try to manipulate the blossom to balance with the weights, using nothing but their qi. The air is filled with the cheers of the crowd as they encourage each competitor to outdo the last.',
              },
              {
                kind: 'speech',
                character: genericMan.name,
                text: `"Step right up, step right up! Test your control over blossom and win a prize if you can demonstrate your mastery! <itm>Spirit Fruits</itm> and <itm>Blossom Crystals</itm> for all who can raise it to the first marker, and a special prize for the one who can raise it all the way! Just <num>2000</num> spirit stones to try your luck!"`,
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: 'Leave the challenge',
                    children: [
                      {
                        kind: 'text',
                        text: 'You turn away from the challenge, the roar of the crowd still ringing in your ears, and head back into the throng of the festival.',
                      },
                    ],
                  },
                  {
                    text: 'Try to raise it all the way',
                    condition: {
                      kind: 'multiple',
                      conditions: [
                        {
                          kind: 'money',
                          amount: 2000,
                        },
                        {
                          kind: 'affinity',
                          element: 'blossom',
                          amount: 50,
                        },
                      ],
                    },
                    children: [
                      {
                        kind: 'flag',
                        flag: 'dongTiangLiangTiao_crushingBlossomChallenge',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '-2000',
                      },
                      {
                        kind: 'text',
                        text: 'You hand over the spirit stones, and step up to the scales. You take a deep breath, raise your hand, and force the blossom down with a blast of qi.',
                      },
                      {
                        kind: 'text',
                        text: 'With a creak, the scales shudder and the weights begin to rise. Inch by excruciating inch, it rises past the first and second markers, shuddering up and finally settling at the highest point. With relief you let your qi go, and the scales slam back down with a boom. The crowd cheers, and you step back, a smile on your face at your victory.',
                      },
                      {
                        kind: 'speech',
                        character: genericMan.name,
                        pose: 'smiling',
                        text: `"We have ourselves a true master! Raising those scales all the way to the top, most impressive! A prize for your achievement!" The man says, pressing a pouch into your hand. "Enjoy the festival, and good luck in the tournament!"`,
                      },
                      {
                        kind: 'addMultipleItem',
                        items: [
                          {
                            item: {
                              name: fruitIIIMap.blossom.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: crystalsIMap.blossom.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: crystalsIIMap.blossom.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: crystalsIIIMap.blossom.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: crushingBlossomTrophy.name,
                            },
                            amount: '1',
                          },
                        ],
                      },
                      {
                        kind: 'text',
                        text: 'With a smile on your face, and the taste of victory sweet in your mouth, you head back into the throng of the festival.',
                      },
                    ],
                  },
                  {
                    text: 'Try to raise it to the second marker',
                    condition: {
                      kind: 'multiple',
                      conditions: [
                        {
                          kind: 'money',
                          amount: 2000,
                        },
                        {
                          kind: 'affinity',
                          element: 'blossom',
                          amount: 20,
                        },
                      ],
                    },
                    children: [
                      {
                        kind: 'flag',
                        flag: 'dongTiangLiangTiao_crushingBlossomChallenge',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '-2000',
                      },
                      {
                        kind: 'text',
                        text: 'You hand over the spirit stones, and step up to the scales. You take a deep breath, raise your hand, and force the blossom down with a blast of qi.',
                      },
                      {
                        kind: 'text',
                        text: 'With a creak, the scales shudder and the weights begin to rise. Inch by excruciating inch, it rises until it touches the first marker then on to settle at the second, and with relief you let your qi go. The crowd cheers, and you step back, a smile on your face at your victory.',
                      },
                      {
                        kind: 'speech',
                        character: genericMan.name,
                        pose: 'smiling',
                        text: `"Well done, well done! A brilliant display of blossom control to impart such weight, most impressive! A prize for your achievement!" The man says, pressing a pouch into your hand. "Enjoy the festival, and good luck in the tournament!"`,
                      },
                      {
                        kind: 'addMultipleItem',
                        items: [
                          {
                            item: {
                              name: fruitIMap.blossom.name,
                            },
                            amount: '5',
                          },
                          {
                            item: {
                              name: crystalsIMap.blossom.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: crystalsIIMap.blossom.name,
                            },
                            amount: '1',
                          },
                        ],
                      },
                      {
                        kind: 'text',
                        text: 'With a smile on your face, and the taste of victory sweet in your mouth, you head back into the throng of the festival.',
                      },
                    ],
                  },
                  {
                    text: 'Try to raise it to the first marker',
                    condition: {
                      kind: 'money',
                      amount: 2000,
                    },
                    children: [
                      {
                        kind: 'flag',
                        flag: 'dongTiangLiangTiao_crushingBlossomChallenge',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '-2000',
                      },
                      {
                        kind: 'text',
                        text: 'You hand over the spirit stones, and step up to the scales. You take a deep breath, raise your hand, and force the blossom down with a blast of qi.',
                      },
                      {
                        kind: 'text',
                        text: 'With a creak, the scales shudder and the weights begin to rise. Inch by excruciating inch, it rises until it touches the first marker, and with relief you let your qi go. The crowd cheers, and you step back, a smile on your face at your victory.',
                      },
                      {
                        kind: 'speech',
                        character: genericMan.name,
                        pose: 'offering',
                        text: `"Well done, well done! A prize for your achievement!" The man says, pressing a pouch into your hand. "Enjoy the festival, and good luck in the tournament!"`,
                      },
                      {
                        kind: 'addMultipleItem',
                        items: [
                          {
                            item: {
                              name: fruitIMap.blossom.name,
                            },
                            amount: '2',
                          },
                          {
                            item: {
                              name: crystalsIMap.blossom.name,
                            },
                            amount: '1',
                          },
                        ],
                      },
                      {
                        kind: 'text',
                        text: 'With a smile on your face, and the taste of victory sweet in your mouth, you head back into the throng of the festival.',
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'gotoLabel',
                label: 'choices',
              },
            ],
          },
          {
            text: "Visit the loremaster's performance",
            showCondition: 'dongTiangLiangTiao_loremaster != month',
            children: [
              {
                kind: 'flag',
                flag: 'dongTiangLiangTiao_loremaster',
                value: 'month',
                global: true,
              },
              {
                kind: 'text',
                text: `You find yourself drawn to a small stage, where a loremaster is preparing to perform a tale of Dong Tiang, the progenitor of the blossom arts. Seated in a great arc around him are dozens upon dozens of people, their faces rapt with attention as he weaves his tale. You seat yourself amongst them, and wait for his story to begin.`,
              },
              {
                kind: 'text',
                text: 'Finally, the new loremaster steps onto the stage and raises a hand to quiet the crowd. He clears his throat and begins to recite, his voice carrying across the square.',
              },
              {
                kind: 'speech',
                character: loremaster.name,
                pose: 'thoughtful',
                text: `"Uncounted eons ago, back when the only school of techniques available was blood, chaos ruled our world. Demonic sects, practising arts that used the lifeforce of others in place of their own, roamed the land, destabilizing nations and destroying any who might raise even a semblance of resistance. The only thing that mattered was the drive to advance, to break through the realms and ascend."`,
              },
              {
                kind: 'speech',
                character: loremaster.name,
                text: `"It was in this world that Dong Tiang was born. A simple farmer, he was content to live out his days tending to his crops and his family. But such a peaceful life was not to be. The demonic sects came, sacrificing his family in one of their profane rituals, and left him for dead. But he did not die. When his heart was about to stop, something pushed him to stand, a force. An energy. A will."`,
              },
              {
                kind: 'speech',
                character: loremaster.name,
                pose: 'thoughtful',
                text: `"Yet, how could he stand against the power of those sects? Without a true art of his own, he was helpless, and the thought of using the blood techniques that took so much from him filled him with disgust. So, he turned to what he knew best. His plants. His flowers."`,
              },
              {
                kind: 'speech',
                character: loremaster.name,
                pose: 'thoughtful',
                text: `"With a singular determination, he forced his qi into their fragrant leaves and blossoms with as much force as he could muster. Days turned into weeks turned into months turned into years. Yet he did not relent, did not give up. For if he did, he knew that the sorrow would overtake him and he would die."`,
              },
              {
                kind: 'speech',
                character: loremaster.name,
                text: `"And then, he finally made the breakthrough he desired. The blossoms he had so carefully nurtured, so carefully imbued with his qi, began to glow with an inner light. They began to move, to strike out at the air around them, to cut through the very fabric of reality itself. And with that, the first of the blossom techniques was born."`,
              },
              {
                kind: 'speech',
                character: loremaster.name,
                pose: 'stern',
                text: `"Dong Tiang would go on to bring his wrath upon who had wronged him. Oceans of blood were spilled. Mountains of corpses were left on torn fields, riddled with parasitic flowers that made the land itself weep. Yet, he succeeded in breaking the power of the demonic sects, sending them into the shadows from which they have never again truly emerged. He brought an end to the chaos, and with it, the world was saved."`,
              },
              {
                kind: 'text',
                text: "As the loremaster's tale reaches its climax, the crowd erupts into applause. He gives a flourishing bow, before moving away off behind the stage and out of sight. Slowly, the onlookers start to disperse, murmuring to each other, their faces filled with wonder and awe. You sit for a moment, the story still filling your mind, before you rise and head back into the throng of the festival.",
              },
              {
                kind: 'gotoLabel',
                label: 'choices',
              },
            ],
          },
          {
            text: "Visit the fruit vendor's stall",
            showCondition: 'dongTiangLiangTiao_fruitStalls != month',
            children: [
              {
                kind: 'flag',
                flag: 'dongTiangLiangTiao_fruitStalls',
                value: 'month',
                global: true,
              },
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: 'realm >= qiCondensation',
                    children: [
                      {
                        kind: 'text',
                        text: 'You find yourself drawn to a stall piled high with Spirit Fruits, each one glowing with an inner light you can feel from where you stand. The vendor, a young woman, glances up as you approach and sets down what she was sorting.',
                      },
                      {
                        kind: 'speech',
                        character: fruitVendorsIIMap.blossom.name,
                        pose: 'bowing',
                        text: `"Senior." She gives a small bow. "Spirit Fruits, fresh from the orchards today. Take a look at what I have." She gestures at the display, the fruit casting a warm glow across the counter.`,
                      },
                    ],
                  },
                  {
                    condition: '1',
                    children: [
                      {
                        kind: 'text',
                        text: 'You find yourself drawn to a stall piled high with Spirit Fruits, each one more vibrant and enticing than the last. The vendor, a young woman with a wide smile and a quick laugh, greets you warmly as you approach.',
                      },
                      {
                        kind: 'speech',
                        character: fruitVendorsIIMap.blossom.name,
                        text: `"Come, come, try a Spirit Fruit! They're fresh from the orchards, and each one is guaranteed to give you a boost of energy and vitality!" The vendor gestures at the fruit, each one glowing with an inner light, and you feel the power emanating from their surface. These are true Spirit Fruits.`,
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'tradeWithCharacter',
                character: fruitVendorsIIMap.blossom.name,
              },
              {
                kind: 'speech',
                character: fruitVendorsIIMap.blossom.name,
                pose: 'bowing',
                text: `"Enjoy, and I hope to see you next year!" The vendor says, before turning to wave down her next customer.`,
              },
              {
                kind: 'text',
                text: 'With a smile on your face, you head back into the throng of the festival.',
              },
              {
                kind: 'gotoLabel',
                label: 'choices',
              },
            ],
          },
          {
            text: 'Visit the parade',
            showCondition: 'dongTiangLiangTiao_parade != month',
            children: [
              {
                kind: 'flag',
                flag: 'dongTiangLiangTiao_parade',
                value: 'month',
                global: true,
              },
              {
                kind: 'text',
                text: 'You find yourself swept up in the great parade, a riot of colour and sound that winds its way through the village. Dancers in elaborate costumes twirl and leap, musicians play on every corner, and the air is filled with the scent of incense and flowers. The people around you cheer and clap, their faces alight with excitement and joy, and you move with the crowd, eventually arriving in the village square.',
              },
              {
                kind: 'text',
                text: "Here a raised stage has been erected, where a constant stream of dancers perform the great dance known as <i>Growing Future</i>. An intricate performance detailing Dong Tiang's quest to right a world consumed by chaos.",
              },
              {
                kind: 'text',
                text: `As dancers whirl on and off the stage, clad in a red and black to represent the demonic sects Dong Tiang toppled, the square slowly fills with qi. It sends a tingle down your spine as you watch the performance detail the great progenitor of the <elem>blossom</elem> arts contending with foes human and beast alike, dancers clashing into one another again and again and again. The qi in the air grows thicker and thicker, until it feels like you could reach out and touch it.`,
              },
              {
                kind: 'qi',
                amount: '' + Math.floor(getRealmQi('bodyForging', 'Late')),
              },
              {
                kind: 'text',
                text: 'With a bow of respect to the performance, and the long-lost cultivator whose tale it tells, you leave the square and return to the rest of the festival.',
              },
              {
                kind: 'gotoLabel',
                label: 'choices',
              },
            ],
          },
          {
            text: 'Visit the food stalls',
            showCondition: 'dongTiangLiangTiao_foodStalls != month',
            children: [
              {
                kind: 'text',
                text: 'You find yourself drawn to the food stalls, where the air is thick with a smell of fragrant sweetness. Candied fruits, small pastries, decorative sweets. A myriad of tasty delights so potent your mouth cannot help but water.',
              },
              {
                kind: 'speech',
                character: genericOldMan.name,
                pose: 'shouting',
                text: `"Lixia Cloud! Freshly made, flavoured with a glaze to die for! Come, come, try some! Just <num>500</num> spirit stones each!" A vendor shouts from your side, gesturing at a large metal bowl within which a cloud of pink strands of sugar whirls.`,
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: 'Leave the food stalls',
                    children: [
                      {
                        kind: 'text',
                        text: 'You turn away from the food stalls, the smell of delicacies still clinging to your clothes, and head back into the throng of the festival.',
                      },
                    ],
                  },
                  {
                    text: 'Buy a Lixia Cloud',
                    condition: {
                      kind: 'money',
                      amount: 500,
                    },
                    children: [
                      {
                        kind: 'flag',
                        flag: 'dongTiangLiangTiao_foodStalls',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '-500',
                      },
                      {
                        kind: 'text',
                        text: 'You hand over the spirit stones, and the vendor hands you a stick wrapped in a ball of the cloud-like substance. The first bite is a burst of sweet flavour, the pink strands melting on your tongue. You finish it in moments, and find yourself wanting more.',
                      },
                      {
                        kind: 'text',
                        text: 'Then, a feeling of tingling power rushes through you, sending a shiver down your spine. You feel invigorated, as if you could take on the world.',
                      },
                      {
                        kind: 'createBuff',
                        buff: {
                          name: 'Lixia Cloud',
                          icon: fruitIMap.blossom.icon,
                          canStack: false,
                          stats: {
                            blossomBoost: {
                              value: 5,
                              stat: undefined,
                            },
                          },
                          stacks: 1,
                          stacksAreDays: true,
                        },
                        amount: '365',
                        persistBeyondEvent: true,
                      },
                      {
                        kind: 'conditional',
                        branches: [
                          {
                            condition: 'realm >= qiCondensation',
                            children: [
                              {
                                kind: 'speech',
                                character: genericOldMan.name,
                                pose: 'smiling',
                                text: `"Tastes good, doesn't it? That's the Dong Tiang glaze. Give your <elem>blossom</elem> techniques a real boost." The vendor nods at you. "Enjoy the rest of the festival, Senior." He turns back to his work, calling out to the next customer.`,
                              },
                            ],
                          },
                          {
                            condition: '1',
                            children: [
                              {
                                kind: 'speech',
                                character: genericOldMan.name,
                                pose: 'smiling',
                                text: `"Tastes good, doesn't it? That's the Dong Tiang glaze, guaranteed to give your <elem>blossom</elem> techniques a real boost. I wish you luck in the tournament, young one." The vendor grins at you, then turns back to his griddle, calling out to the next customer.`,
                              },
                            ],
                          },
                        ],
                      },
                      {
                        kind: 'text',
                        text: 'With your belly full and your spirit bolstered, you head back into the throng of the festival.',
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'gotoLabel',
                label: 'choices',
              },
            ],
          },
        ],
      },
    ],
  },
};
