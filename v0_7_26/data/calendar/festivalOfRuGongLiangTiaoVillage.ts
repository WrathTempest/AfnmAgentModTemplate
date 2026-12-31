import { CalendarEvent } from '../../types/calendar';
import { ruGongLiangTiaoI } from '../tournament/configs/ruGongLiangTiaoI';
import { ruGongLiangTiaoII } from '../tournament/configs/ruGongLiangTiaoII';
import { getRealmQi } from '../../util/getMaxQi';
import { announcer } from '../characters/announcer';
import { fruitVendorsIIMap } from '../characters/fruitVendor';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { genericMan } from '../characters/genericMan';
import { genericOldMan } from '../characters/genericOldMan';
import { loremaster } from '../characters/loremaster';
import { ruGongChosenI, ruGongChosenII } from '../destinies/ruGongChosen';
import { fruitIIIMap, fruitIMap } from '../items/fruit/fruits';
import { crystalsIIIMap, crystalsIIMap, crystalsIMap } from '../items/technique/crystal';
import { bloodyArrowTrophy } from '../items/trophies/bloodyArrowTrophy';
import { liangTiaoVillageName } from '../locations/locationNames';
import {
  liangTiaoLowerRealmWin,
  liangTiaoTournamentWins,
  ruGongLiangTiaoWins,
  ltAll6WonCondition,
} from '../encounters/tournamentFlags';
import { tournamentRealmQualificationSteps } from '../encounters/tournamentRealmQualification';
import { getNumericReward } from '../../util/getNumericReward';

export const festivalofRuGongLiangTiaoVillage: CalendarEvent = {
  name: 'Ru Gong Festival',
  condition: '1',
  year: 1066,
  month: 12,
  recurrenceYears: 6,
  reentrant: true,
  event: {
    location: liangTiaoVillageName,
    steps: [
      {
        kind: 'text',
        text: `Now that the beast wave is over, and the village is still standing, the great Festival of Ru Gong is fully underway. To honour the progenitor of the <elem>blood</elem> school of techniques, scarlet streamers have been hung from every corner of every building, and each attendant is clad with red-detailed robes. Music and merriment sound from every direction, emanating from dozens of stalls designed to attract and amuse any arrival. So much excitement, in fact, that it is difficult to know where to start.`,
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
                text: 'As day turns to night, the music slowly fades and the crowds thin, until all that is left of the festival is scarlet streamers fluttering in the breeze.',
              },
              {
                kind: 'exit',
              },
            ],
          },
          {
            text: 'Attend the tournament',
            showCondition: 'ruGongLiangTiao_tournament != month',
            children: [
              {
                kind: 'text',
                text: `On the outskirts of the village a great tournament ground has been erected, with raised platforms surrounded by formation-protected seating. A wild energy fills the air, excitement from the spectators and nervousness from the competitors. Here is a chance for many to make their name, to prove their mastery of <elem>blood</elem> techniques and emerge as a champion. Here, legends are born.`,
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
                        text: `The attendant meets your gaze as you reach the booth. "Senior." He sets down his brush. "Forgive me. The tournaments today run at the Meridian Opening and Body Forging realm. There is no bracket here that would be appropriate for your cultivation."`,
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
                        pose: 'startled',
                        text: `The man ahead of you does a double take and steps out of the line entirely. Others follow his gaze, and a murmur swells through the queue. The attendant is already standing when you reach the counter. "Everyone, look who is here!" He holds a hand out toward you and the crowd surges with noise. "Our champion has come back to compete!" He turns to you, practically bouncing on his heels. "You have no idea how many people came to the festival today just to watch you fight."`,
                      },
                    ],
                  },
                  {
                    condition: `${ruGongLiangTiaoWins} >= 1 && liangTiaoLowerRealmWin == 1`,
                    children: [
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        pose: 'startled',
                        text: `You reach the head of the line. The attendant looks up from the ledger, and his pen goes still against the page. "I know your name. You won a bracket above your realm here." He taps the entry where your name is written. "Half the village still talks about it when they have had too much to drink at these festivals." He sets the pen down. "Blood techniques only."`,
                      },
                    ],
                  },
                  {
                    condition: `${ruGongLiangTiaoWins} >= 1`,
                    children: [
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        pose: 'examining',
                        text: `You reach the head of the line. The attendant looks up from the ledger and pauses on your face. "You have competed here before." He checks the page and nods. "I have your name from last time. Blood techniques only. Rules have not changed."`,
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
                        flag: 'ruGongLiangTiao_tournament',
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
                        text: `"Fantastic, just head over to the waiting area around that corner." The attendant says, handing you a numbered ticket. "The tournament will begin shortly, so make sure you're ready. And remember, <i>only</i> <elem>blood</elem> techniques are allowed. Good luck!"`,
                      },
                      {
                        kind: 'text',
                        text: `With the ticket in hand, you head over to wait with the other competitors, the sound of the crowd growing louder and louder as the tournament is about to begin. It doesn't take long for a man to enter the area, his voice booming out over the fighters.`,
                      },
                      {
                        kind: 'speech',
                        character: announcer.name,
                        pose: 'shouting',
                        text: `"Welcome all to the Meridian Opening tournament, held in honour of Ru Gong! Competitors are restricted to using only <elem>blood</elem> techniques, so adjust your stances now if you haven't already. I don't want to see any attempted cheating out there! Now rest, prepare, and may the ancestors guide your techniques!"`,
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
                        tournamentId: ruGongLiangTiaoII.id,
                        victory: [
                          {
                            kind: 'text',
                            text: 'As your final opponent falls before your mastery, the crowd erupts into wild applause. You throw your arms into the air in a gesture of victory, and the cheers redouble, washing over you like a wave.',
                          },
                          {
                            kind: 'speech',
                            character: announcer.name,
                            pose: 'shouting',
                            text: `"And {he/she} has done it! The champion of the Meridian Opening tournament is {fullname}! A truly impressive display of skill and strength, worthy of the great Ru Gong themselves!" The announcer shouts, his voice cutting over the crowd.`,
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
                                    pose: 'smiling',
                                    text: `The announcer stares at his record sheet, then back at you, then back at the sheet. He turns to the crowd. "{fullname} has done it again! Another championship at Liang Tiao!" He waves the record over his head. "How many is that now? I am losing track and I am the one HOLDING THE RECORDS!" The crowd erupts into laughter and cheers. He points at you, grinning. "Unstoppable! Absolutely unstoppable!"`,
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
                                condition: `${ruGongLiangTiaoWins} >= 1`,
                                children: [
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    pose: 'startled',
                                    text: `The announcer glances at his record sheet and his head snaps back up. "Hold on, I need the crowd to hear this! According to the records, {fullname} has won this tournament before! A returning champion, ladies and gentlemen, defending their title at the Ru Gong Festival!"`,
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
                            destiny: ruGongChosenII.name,
                          },
                          {
                            kind: 'flag',
                            flag: ruGongLiangTiaoWins,
                            value: `${ruGongLiangTiaoWins} + 1`,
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
                        flag: 'ruGongLiangTiao_tournament',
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
                        text: `"Fantastic, just head over to the waiting area around that corner." The attendant says, handing you a numbered ticket. "The tournament will begin shortly, so make sure you're ready. And remember, <i>only</i> <elem>blood</elem> techniques are allowed. Good luck!"`,
                      },
                      {
                        kind: 'text',
                        text: `With the ticket in hand, you head over to wait with the other competitors, the sound of the crowd growing louder and louder as the tournament is about to begin. It doesn't take long for a man to enter the area, his voice booming out over the fighters.`,
                      },
                      {
                        kind: 'speech',
                        character: announcer.name,
                        pose: 'shouting',
                        text: `"Welcome all to the Body Forging tournament, held in honour of Ru Gong! Competitors are restricted to using only <elem>blood</elem> techniques, so adjust your stances now if you haven't already. I don't want to see any attempted cheating out there! Now rest, prepare, and may the ancestors guide your techniques!"`,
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
                        tournamentId: ruGongLiangTiaoI.id,
                        victory: [
                          {
                            kind: 'text',
                            text: 'As your final opponent falls before your mastery, the crowd erupts into wild applause. You throw your arms into the air in a gesture of victory, and the cheers redouble, washing over you like a wave.',
                          },
                          {
                            kind: 'speech',
                            character: announcer.name,
                            pose: 'shouting',
                            text: `"And {he/she} has done it! The champion of the Body Forging tournament is {fullname}! A truly impressive display of skill and strength, worthy of the great Ru Gong themselves!" The announcer shouts, his voice cutting over the crowd.`,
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
                                    pose: 'bowing',
                                    text: `The announcer scans his record sheet and smacks it with the back of his hand. "Would you look at this record! {fullname} has been tearing through Liang Tiao's festivals for YEARS and nobody has figured out how to beat them!" He holds the sheet toward the crowd. "Championship after championship! The rest of the field must be pulling their hair out!" He turns and bows toward you. "All hail the champion!"`,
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
                                condition: `${ruGongLiangTiaoWins} >= 1`,
                                children: [
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    pose: 'startled',
                                    text: `The announcer's eyes snap wide as he reads his record sheet. He spins toward the crowd. "Did you all know this? {fullname} has taken the Ru Gong championship BEFORE!" He holds the sheet over his head. "A returning champion just proved that the first win was no fluke! Give them the noise they deserve!"`,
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
                            destiny: ruGongChosenI.name,
                          },
                          {
                            kind: 'flag',
                            flag: ruGongLiangTiaoWins,
                            value: `${ruGongLiangTiaoWins} + 1`,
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
            text: 'Visit the Bloody Arrow challenge',
            showCondition: 'ruGongLiangTiao_bloodyArrowChallenge != month',
            children: [
              {
                kind: 'text',
                text: 'You find yourself drawn to an long strip of ground, dotted with fifteen circular hoops at odd intervals and stained with streaks of crimson blood. A crowd has gathered around them, watching as challenger after challenger lines up to try to fling a drop of blood as far as they can through the hoops, guiding it with their qi. The air is filled with the cheers of the crowd as they encourage each competitor to outdo the last.',
              },
              {
                kind: 'speech',
                character: genericMan.name,
                text: `"Step right up, step right up! Test your control over blood and win a prize if you can demonstrate your mastery! <itm>Spirit Fruits</itm> and <itm>Blood Crystals</itm> for all who pass at least five hoops, and a special prize for the one who can guide their blood to the end! Just <num>2000</num> spirit stones to try your luck!"`,
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: 'Leave the challenge',
                    children: [
                      {
                        kind: 'text',
                        text: 'You turn away from the challenge, the sound of the crowd still ringing in your ears, and head back into the throng of the festival.',
                      },
                    ],
                  },
                  {
                    text: 'Try your luck at all fifteen hoops',
                    condition: {
                      kind: 'multiple',
                      conditions: [
                        {
                          kind: 'money',
                          amount: 2000,
                        },
                        {
                          kind: 'affinity',
                          element: 'blood',
                          amount: 50,
                        },
                      ],
                    },
                    children: [
                      {
                        kind: 'flag',
                        flag: 'ruGongLiangTiao_bloodyArrowChallenge',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '-2000',
                      },
                      {
                        kind: 'text',
                        text: 'You hand over the spirit stones, and step up to the start of the long strip of ground. The first five hoops are seemingly easy, set into an arc that simply requires the blood to be flung and curved in its flight. The second five are harder, doubling back on themselves, requiring far greater blood control than the previous. And the last are harder yet, tiny rings positioned in almost random positions, a trial that will test even a master. You take a deep breath, prick a fingertip, and send the blood drop flying with a blast of qi.',
                      },
                      {
                        kind: 'text',
                        text: 'It soars through the hoops in a perfect arc, reversing after the first five and soaring through the next with ease. You grit your teeth and focus, forcing the blood to obey your will as you guide it carefully through the final five. Then, finally, your control peters out and it splatters onto the blood-stained ground beyond. The crowd cheers, and you step back, a smile on your face at your victory.',
                      },
                      {
                        kind: 'speech',
                        character: genericMan.name,
                        pose: 'smiling',
                        text: `"We have ourselves a true master! All fifteen hoops passed, as if it was no more challenging than boiling an egg, most impressive! A prize for your achievement!" The man says, pressing a pouch into your hand. "Enjoy the festival, and good luck in the tournament!"`,
                      },
                      {
                        kind: 'addMultipleItem',
                        items: [
                          {
                            item: {
                              name: fruitIIIMap.blood.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: crystalsIMap.blood.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: crystalsIIMap.blood.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: crystalsIIIMap.blood.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: bloodyArrowTrophy.name,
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
                    text: 'Try your luck at ten hoops',
                    condition: {
                      kind: 'multiple',
                      conditions: [
                        {
                          kind: 'money',
                          amount: 2000,
                        },
                        {
                          kind: 'affinity',
                          element: 'blood',
                          amount: 20,
                        },
                      ],
                    },
                    children: [
                      {
                        kind: 'flag',
                        flag: 'ruGongLiangTiao_bloodyArrowChallenge',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '-2000',
                      },
                      {
                        kind: 'text',
                        text: 'You hand over the spirit stones, and step up to the start of the long strip of ground. The first five hoops are seemingly easy, set into an arc that simply requires the blood to be flung and curved in its flight. The second five are harder, doubling back on themselves, requiring far greater blood control than the previous. You take a deep breath, prick a fingertip, and send the blood drop flying with a blast of qi.',
                      },
                      {
                        kind: 'text',
                        text: 'It soars through the hoops in a perfect arc, reversing after the first five and soaring through the next with ease. Then, finally, your control peters out and it splatters onto the blood-stained ground beyond. The crowd cheers, and you step back, a smile on your face at your victory.',
                      },
                      {
                        kind: 'speech',
                        character: genericMan.name,
                        pose: 'smiling',
                        text: `"Well done, well done! A brilliant display of blood control to pass ten hoops with such grace, most impressive! A prize for your achievement!" The man says, pressing a pouch into your hand. "Enjoy the festival, and good luck in the tournament!"`,
                      },
                      {
                        kind: 'addMultipleItem',
                        items: [
                          {
                            item: {
                              name: fruitIMap.blood.name,
                            },
                            amount: '5',
                          },
                          {
                            item: {
                              name: crystalsIMap.blood.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: crystalsIIMap.blood.name,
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
                    text: 'Try your luck at five hoops',
                    condition: {
                      kind: 'money',
                      amount: 2000,
                    },
                    children: [
                      {
                        kind: 'flag',
                        flag: 'ruGongLiangTiao_bloodyArrowChallenge',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '-2000',
                      },
                      {
                        kind: 'text',
                        text: 'You hand over the spirit stones, and step up to the start of the long strip of ground. The first five hoops are seemingly easy, set into an arc that simply requires the blood to be flung and curved in its flight. You take a deep breath, prick a fingertip, and send the blood drop flying with a blast of qi.',
                      },
                      {
                        kind: 'text',
                        text: 'It soars through the hoops in a perfect arc, before splattering onto the blood-stained ground beyond. The crowd cheers, and you step back, a smile on your face at your victory.',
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
                              name: fruitIMap.blood.name,
                            },
                            amount: '2',
                          },
                          {
                            item: {
                              name: crystalsIMap.blood.name,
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
            showCondition: 'ruGongLiangTiao_loremaster != month',
            children: [
              {
                kind: 'flag',
                flag: 'ruGongLiangTiao_loremaster',
                value: 'month',
                global: true,
              },
              {
                kind: 'text',
                text: `You find yourself drawn to a small stage, where a loremaster is preparing to perform a tale of Ru Gong, the progenitor of the blood arts. Seated in a great arc around him are dozens upon dozens of people, their faces rapt with attention as he weaves his tale. You seat yourself amongst them, and wait for his story to begin.`,
              },

              {
                kind: 'text',
                text: 'Finally, the new loremaster steps onto the stage and raises a hand to quiet the crowd. He clears his throat and begins to recite, his voice carrying across the square.',
              },
              {
                kind: 'speech',
                character: loremaster.name,
                pose: 'thoughtful',
                text: `"In a time so ancient we do not have words to describe it, this world was harsh. The beasts that roamed its lands commanded terrible powers, of realms far above those of mere mortals. And the people of that time, they did not have anything to combat these primordial monsters. This was a time before the first blood techniques, before the first blossom techniques, before the first fist techniques. Life was a constant race of survival, and the people were losing."`,
              },
              {
                kind: 'speech',
                character: loremaster.name,
                text: `"This does not mean, of course, that there was no civilisation. Nations rose and nations fell, but it was always at the whims of the meanderings of the primordial monsters. The heavens themselves did not seem to smile upon our kind, and the gates to ascension were firmly shut."`,
              },
              {
                kind: 'speech',
                character: loremaster.name,
                pose: 'pointing',
                text: `"It was in that time that Ru Gong awakened. A powerful qi manipulator, he had long since sought a solution to the beasts that plagued the world. And in his quest, he found the answer. The blood techniques, the first of their kind, the first of their power. Techniques that could match the beasts blow for blow, and strike them down. Dangerous to the wielder, yes, but finally something that could liberate the people from their plight."`,
              },
              {
                kind: 'speech',
                character: loremaster.name,
                text: `"With that power in hand, he quickly rose to prominence, clearing the primordial monsters from his homeland, and growing in power as he did so. Then, he turned this eyes outward, to the rest of the world. If he was going to protect these people, he was going to <i>rule</i> these people."`,
              },
              {
                kind: 'speech',
                character: loremaster.name,
                pose: 'stern',
                text: `"The few who stood against him died. Many sought to replicate his strength, to fight on an equal ground with him, but none could match his power. And so, he ruled, for countless centuries, unchallenged and unchallengable. The first emperor of the world, the first to unite the realms under a single banner. The first to ascend."`,
              },
              {
                kind: 'speech',
                character: loremaster.name,
                text: `"When he finally left this world for good, an unprecedented event occurred. A fragment of his power was left behind, tainting the pure qi that flowed through every living thing. Shards of techniques started to form, within beasts and within the earth. Techniques that echoed <i>his</i> power, and could be wielded by those who sought to follow in his footsteps."`,
              },
              {
                kind: 'speech',
                character: loremaster.name,
                pose: 'thoughtful',
                text: `"The world lost Ru Gong, but they gained the blood arts in return. The first of the technique schools that has allowed us to stand strong against the ravages of the spirit beasts. That has allowed us to seek ascension, to seek the heavens themselves. And that is the tale of Ru Gong, the progenitor of the blood arts."`,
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
            showCondition: 'ruGongLiangTiao_fruitStalls != month',
            children: [
              {
                kind: 'flag',
                flag: 'ruGongLiangTiao_fruitStalls',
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
                        character: fruitVendorsIIMap.blood.name,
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
                        character: fruitVendorsIIMap.blood.name,
                        text: `"Come, come, try a Spirit Fruit! They're fresh from the orchards, and each one is guaranteed to give you a boost of energy and vitality!" The vendor gestures at the fruit, each one glowing with an inner light, and you feel the power emanating from their surface. These are true Spirit Fruits.`,
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'tradeWithCharacter',
                character: fruitVendorsIIMap.blood.name,
              },
              {
                kind: 'speech',
                character: fruitVendorsIIMap.blood.name,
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
            showCondition: 'ruGongLiangTiao_parade != month',
            children: [
              {
                kind: 'flag',
                flag: 'ruGongLiangTiao_parade',
                value: 'month',
                global: true,
              },
              {
                kind: 'text',
                text: 'You find yourself swept up in the great parade, a riot of colour and sound that winds its way through the village. Dancers in elaborate costumes twirl and leap, musicians play on every corner, and the air is filled with the scent of incense and flowers. The people around you cheer and clap, their faces alight with excitement and joy, and you move with the crowd, eventually arriving in the village square.',
              },
              {
                kind: 'text',
                text: "Here a raised stage has been erected, where a constant stream of dancers perform the great dance known as <i>The Red Moon</i>. An intricate performance detailing Ru Gong's rise and subsequent tyrannical rule over the world.",
              },
              {
                kind: 'text',
                text: `As dancers whirl on and off the stage, clad in a multitude of colours to represent the hordes of beasts Ru Gong felled, the square slowly fills with qi. It sends a tingle down your spine as you watch the performance detail the great progenitor of the <elem>blood</elem> arts contending with foes human and beast alike, dancers clashing into one another again and again and again. The qi in the air grows thicker and thicker, until it feels like you could reach out and touch it.`,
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
            showCondition: 'ruGongLiangTiao_foodStalls != month',
            children: [
              {
                kind: 'text',
                text: 'You find yourself drawn to the food stalls, where the air is thick with the smell of sizzling meat and the sound of bubbling oil. The spice let out from the myriad blazing woks burns at your eyes, yet the scent of the food is so potent your mouth cannot help but water.',
              },
              {
                kind: 'speech',
                character: genericOldMan.name,
                pose: 'shouting',
                text: `"Dixia Dumplings! Freshly fried, hot and juicy! Come, come, try some! Just <num>500</num> spirit stones each!" A vendor shouts from your side, gesturing at a griddle piled high with dumplings, each coated in a glistening ruby glaze.`,
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: 'Leave the food stalls',
                    children: [
                      {
                        kind: 'text',
                        text: 'You turn away from the food stalls, the smell of the cooking meat still clinging to your clothes, and head back into the throng of the festival.',
                      },
                    ],
                  },
                  {
                    text: 'Buy a skewer',
                    condition: {
                      kind: 'money',
                      amount: 500,
                    },
                    children: [
                      {
                        kind: 'flag',
                        flag: 'ruGongLiangTiao_foodStalls',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '-500',
                      },
                      {
                        kind: 'text',
                        text: 'You hand over the spirit stones, and the vendor hands you a paper cone containing a steaming dumpling. The first bite is a burst of flavour, the dough soft and the filling juicy, the glaze sweet and spicy. You finish it in moments, and find yourself wanting more.',
                      },
                      {
                        kind: 'text',
                        text: 'Then, a feeling of tingling power rushes through you, sending a shiver down your spine. You feel invigorated, as if you could take on the world.',
                      },
                      {
                        kind: 'createBuff',
                        buff: {
                          name: 'Dixia Dumpling',
                          icon: fruitIMap.blood.icon,
                          canStack: false,
                          stats: {
                            bloodBoost: {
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
                                text: `"Has a kick, doesn't it? That's the Ru Gong spice blend. Give your <elem>blood</elem> techniques a real boost." The vendor nods at you. "Enjoy the rest of the festival, Senior." He turns back to his work, calling out to the next customer.`,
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
                                text: `"Has a kick, doesn't it? That's the Ru Gong spice blend, guaranteed to give your <elem>blood</elem> techniques a real boost. I wish you luck in the tournament, young one." The vendor grins at you, then turns back to his griddle, calling out to the next customer.`,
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
