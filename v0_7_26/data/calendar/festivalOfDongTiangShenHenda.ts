import { CalendarEvent } from '../../types/calendar';
import { dongTiangShenHendaIII } from '../tournament/configs/dongTiangShenHendaIII';
import { dongTiangShenHendaIV } from '../tournament/configs/dongTiangShenHendaIV';
import { announcer } from '../characters/announcer';
import { fruitVendorsIIIMap } from '../characters/fruitVendor';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { genericMan } from '../characters/genericMan';
import { genericWoman2 } from '../characters/genericWoman2';
import { trinketVendorsMap } from '../characters/trinketVendor';
import { tiangChosenIII, tiangChosenIV } from '../destinies/tiangChosen';
import { fruitIMap } from '../items/fruit/fruits';
import { craftingChallengeChoice } from './craftingChallengeSteps';
import { shenHendaCityName } from '../locations/locationNames';
import {
  shenHendaLowerRealmWin,
  shenHendaTournamentWins,
  dongTiangShenHendaWins,
  shAll6WonCondition,
} from '../encounters/tournamentFlags';
import { tournamentRealmQualificationSteps } from '../encounters/tournamentRealmQualification';
import { getNumericReward } from '../../util/getNumericReward';

export const festivalOfDongTiangShenHenda: CalendarEvent = {
  name: 'Dong Tiang Festival',
  condition: '1',
  year: 1067,
  month: 12,
  recurrenceYears: 6,
  reentrant: true,
  event: {
    location: shenHendaCityName,
    steps: [
      {
        kind: 'text',
        text: `Now that the beast wave has been thoroughly crushed, the great Festival of Dong Tiang is fully underway. The city is decked out in splendour to celebrate the progenitor of the <elem>blossom</elem> school of techniques, tapestries, streamers, and lanterns adorning every wall or surface. Music and merriment sound from every direction, emanating from dozens of stalls designed to attract and amuse any arrival. So much excitement, in fact, that it is difficult to know where to start.`,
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
                text: 'Done with the excitement, you leave the bustle of the merriment behind.',
              },
              {
                kind: 'exit',
              },
            ],
          },
          {
            text: 'Attend the tournament',
            showCondition: 'dongTiangShenHenda_tournament != month',
            children: [
              {
                kind: 'text',
                text: `You find yourself standing before the Great Shen Henda Arena, a majestic construction packed to bursting with people. A wild energy fills the air, excitement from the spectators and nervousness from the competitors. Here is a chance for many to make their name, to prove their mastery of <elem>blossom</elem> techniques and emerge as a champion. Here, legends are born.`,
              },
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: 'realm >= pillarCreation',
                    children: [
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        pose: 'bowing',
                        text: `The attendant at the registration desk presses fist to palm, dipping his head slightly. "Senior, welcome." He straightens. "I must ask your pardon. The tournaments today are at the Qi Condensation and Core Formation realm. It would not be fitting for us to place you in either bracket."`,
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
                    condition: `${shAll6WonCondition}`,
                    children: [
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        text: `A woman near the front of the line turns and stares. She tugs the sleeve of the man beside her, pointing at you. Your name passes from mouth to mouth until the attendant hears it and rises from his stool. "Get up here!" He beckons you past the queue and nobody protests. "Ladies and gentlemen, your champion is competing today!" The crowd behind you erupts. He grabs the ledger, already flipping to a fresh page. "The whole city was hoping you would come back."`,
                      },
                    ],
                  },
                  {
                    condition: `${dongTiangShenHendaWins} >= 1 && shenHendaLowerRealmWin == 1`,
                    children: [
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        pose: 'startled',
                        text: `You reach the head of the line. The attendant looks up from the ledger, and his pen goes still against the page. "I know your name. You won a bracket above your realm here." He taps the entry where your name is written. "Half the city still talks about it. The merchants bring it up every festival season." He sets the pen down. "Blossom techniques only."`,
                      },
                    ],
                  },
                  {
                    condition: `${dongTiangShenHendaWins} >= 1`,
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
                    condition: 'realm >= qiCondensation',
                    children: [
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        text: `"Looking to compete today?" He asks, sitting up as you approach. "Just bear in mind that only <elem>blossom</elem> techniques are permitted inside."`,
                      },
                    ],
                  },
                  {
                    condition: '1',
                    children: [
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        text: `"Looking to compete?" The attendant asks as you reach the head of the line. "We have a Qi Condensation and a Core Formation bracket running today. Only <elem>blossom</elem> techniques are permitted inside, so adjust your stances before entering."`,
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
                    text: `"I want to participate in the Qi Condensation tournament."`,
                    condition: {
                      kind: 'multiple',
                      conditions: [
                        {
                          kind: 'money',
                          amount: getNumericReward(1000, 'qiCondensation', 'Early'),
                        },
                        {
                          kind: 'realm',
                          realm: 'qiCondensation',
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
                        flag: 'dongTiangShenHenda_tournament',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: `-${getNumericReward(1000, 'qiCondensation', 'Early')}`,
                      },
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        pose: 'offering',
                        text: `"Fantastic, just head over to the waiting area around that corner." The attendant says, handing you a numbered ticket. "The tournament will begin shortly, so make sure you're ready. And remember, <i>only</i> <elem>blossom</elem> techniques are allowed. Good luck!"`,
                      },
                      {
                        kind: 'text',
                        text: `With the ticket in hand, you head over to wait with the other competitors, the sound of the crowd growing louder and louder as the tournament is about to begin. It doesn't take long for a man to enter the waiting room, his voice booming out over the fighters.`,
                      },
                      {
                        kind: 'speech',
                        character: announcer.name,
                        pose: 'shouting',
                        text: `"Welcome all to the Qi Condensation tournament, held in honour of Dong Tiang! Competitors are restricted to using only <elem>blossom</elem> techniques, so adjust your stances now if you haven't already. I don't want to see any attempted cheating out there! Now rest, prepare, and may the ancestors guide your techniques!"`,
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
                        text: `You don't have to wait much longer before a giant gong sounds, and you shuffle out amongst the others to stand on the arena ground. The crowd roars, and the tournament begins.`,
                      },
                      {
                        kind: 'tournament',
                        tournamentId: dongTiangShenHendaIII.id,
                        victory: [
                          {
                            kind: 'text',
                            text: 'As your final opponent falls before your mastery, the crowd erupts into wild applause. You throw your arms into the air in a gesture of victory, and the cheers redouble, washing over you like a wave.',
                          },
                          {
                            kind: 'speech',
                            character: announcer.name,
                            pose: 'shouting',
                            text: `"And {he/she} has done it! The champion of the Qi Condensation tournament is {fullname}! A truly impressive display of skill and strength, worthy of the great Dong Tiang themselves!" The announcer shouts, his voice cutting over the crowd.`,
                          },
                          {
                            kind: 'conditional',
                            branches: [
                              {
                                condition: 'realm < qiCondensation',
                                children: [
                                  {
                                    kind: 'flag',
                                    flag: shenHendaLowerRealmWin,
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
                                condition: `shenHendaTournamentWins >= 4`,
                                children: [
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    text: `The announcer looks at his record sheet and throws his hands wide. "How many times can one person win in this city? Because {fullname} just keeps doing it!" He waves the sheet at the crowd. "Tournament after tournament, discipline after discipline! At what point do we just hand them the trophy when they walk in the door?" The crowd roars, and he points at you. "Your champion, ladies and gentlemen!"`,
                                  },
                                ],
                              },

                              {
                                condition: 'realm < bodyForging',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'The crowd near the scorekeeping table has gone oddly quiet. People are exchanging glances, and two attendants are moving toward the announcer at the same time.',
                                  },
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    text: `He reads what both attendants hand him. He stands very still. Then he draws a breath and his voice goes out across the entire arena. "PEOPLE OF SHEN HENDA. What I am about to tell you will sound like an error. It is not an error. Our champion {fullname} has not broken through to Body Forging. Not a single meridian opened. They stand at the MUNDANE realm, THREE FULL REALMS below every opponent in this bracket!" He points directly at you. "Three realms, and they are standing there holding the championship. In all my years I have NEVER said anything like what I just said. Look at your champion. You may never see this again in your lifetime!"`,
                                  },
                                ],
                              },
                              {
                                condition: 'realm < meridianOpening',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'A stir moves through the crowd around you. Someone near the scorekeeping table is gesturing urgently at the announcer.',
                                  },
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    text: `He leans in to hear, then whips back to face the crowd. "Wait, WAIT. I need a moment to be sure I have this right." He checks again, gets a confirming nod. "Our champion {fullname} stands at the Body Forging realm, TWO full realms below the Qi Condensation bracket! Two full realms of cultivation above them, and they defeated every single competitor in this field anyway!" He gestures toward you. "I don't know how. But I watched it happen, and so did every one of you. THAT is your champion!"`,
                                  },
                                ],
                              },
                              {
                                condition: 'realm < qiCondensation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: "A runner reaches the announcer's side and passes up a folded note. The announcer reads it.",
                                  },
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    pose: 'startled',
                                    text: `He reads the note and his eyebrows climb. He turns to face the crowd with fresh energy. "Competitors, one more fact for the record! Our champion {fullname} achieved this victory from the Meridian Opening realm, one full realm below the Qi Condensation bracket! They entered this competition at a disadvantage and fought straight to the top anyway!" He gestures toward you. "That is not just skill. Give your champion the recognition they deserve!"`,
                                  },
                                ],
                              },
                              {
                                condition: `${dongTiangShenHendaWins} >= 1`,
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
                            destiny: tiangChosenIII.name,
                          },
                          {
                            kind: 'flag',
                            flag: dongTiangShenHendaWins,
                            value: `${dongTiangShenHendaWins} + 1`,
                            global: true,
                          },
                          {
                            kind: 'flag',
                            flag: shenHendaTournamentWins,
                            value: `${shenHendaTournamentWins} + 1`,
                            global: true,
                          },

                          ...tournamentRealmQualificationSteps('qiCondensation'),
                          {
                            kind: 'text',
                            text: 'With the audience still cheering, you leave the arena, and return to the bustle of the festival.',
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
                    text: `"I want to participate in the Core Formation tournament."`,
                    condition: {
                      kind: 'multiple',
                      conditions: [
                        {
                          kind: 'money',
                          amount: getNumericReward(1000, 'coreFormation', 'Early'),
                        },
                        {
                          kind: 'realm',
                          realm: 'coreFormation',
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
                        flag: 'dongTiangShenHenda_tournament',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: `-${getNumericReward(1000, 'coreFormation', 'Early')}`,
                      },
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        pose: 'offering',
                        text: `"Fantastic, just head over to the waiting area around that corner." The attendant says, handing you a numbered ticket. "The tournament will begin shortly, so make sure you're ready. And remember, <i>only</i> <elem>blossom</elem> techniques are allowed. Good luck!"`,
                      },
                      {
                        kind: 'text',
                        text: `With the ticket in hand, you head over to wait with the other competitors, the sound of the crowd growing louder and louder as the tournament is about to begin. It doesn't take long for a man to enter the waiting room, his voice booming out over the fighters.`,
                      },
                      {
                        kind: 'speech',
                        character: announcer.name,
                        pose: 'shouting',
                        text: `"Welcome all to the Core Formation tournament, held in honour of Dong Tiang! Competitors are restricted to using only <elem>blossom</elem> techniques, so adjust your stances now if you haven't already. I don't want to see any attempted cheating out there! Now rest, prepare, and may the ancestors guide your techniques!"`,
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
                        text: `You don't have to wait much longer before a giant gong sounds, and you shuffle out amongst the others to stand on the arena ground. The crowd roars, and the tournament begins.`,
                      },
                      {
                        kind: 'tournament',
                        tournamentId: dongTiangShenHendaIV.id,
                        victory: [
                          {
                            kind: 'text',
                            text: 'As your final opponent falls before your mastery, the crowd erupts into wild applause. You throw your arms into the air in a gesture of victory, and the cheers redouble, washing over you like a wave.',
                          },
                          {
                            kind: 'speech',
                            character: announcer.name,
                            pose: 'shouting',
                            text: `"And {he/she} has done it! The champion of the Core Formation tournament is {fullname}! A truly impressive display of skill and strength, worthy of the great Dong Tiang themselves!" The announcer shouts, his voice cutting over the crowd.`,
                          },
                          {
                            kind: 'conditional',
                            branches: [
                              {
                                condition: 'realm < coreFormation',
                                children: [
                                  {
                                    kind: 'flag',
                                    flag: shenHendaLowerRealmWin,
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
                                condition: `shenHendaTournamentWins >= 4`,
                                children: [
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    pose: 'laughing',
                                    text: `The announcer flips through his record sheet and starts laughing. He turns to the crowd. "{fullname} has won in this city so many times that the record sheet is running out of room!" He slaps the sheet against his thigh. "Weapon, cloud, fist, it does not matter! You put {fullname} in a bracket and the bracket ends the same way every time!" He sweeps a hand toward you. "Bow to your champion!"`,
                                  },
                                ],
                              },

                              {
                                condition: 'realm < bodyForging',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'The entire scorekeeping section has come to a stop. Every attendant is gathered around the announcer, and the arena has gone quiet.',
                                  },
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    pose: 'examining',
                                    text: `He reads the note once, twice, then sets it down. When he speaks, it is slow and deliberate, filling every corner of the silent arena. "I need each of you to understand what has just happened here. Our champion {fullname} stands at the mundane realm. They have not cultivated a single step on the path. No Body Forging. No Meridian Opening." He lets that settle. "They just won the Core Formation bracket. Four full realms above where they stand. Four." He looks at you across the arena floor, then raises both hands and begins to clap, one deliberate beat at a time. "In a thousand years of recorded tournament history, this has never happened. You are here. You saw it. Make sure everyone who was not here knows what they missed."`,
                                  },
                                ],
                              },
                              {
                                condition: 'realm < meridianOpening',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'The crowd near the scorekeeping table has gone oddly quiet. People are exchanging glances, and two attendants are moving toward the announcer at the same time.',
                                  },
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    pose: 'shouting',
                                    text: `Both attendants step back and he faces the crowd. "Everyone in this arena, remember where you are standing right now." His voice carries its full weight. "Our champion {fullname} has just won the Core Formation bracket from the Body Forging realm. Three full realms below the competition level. Three." He lets that settle. "In over two decades announcing every major tournament in this region, I have never said those words. Not once. You were here when I said them for the first time." He looks directly at you. "Look at your champion."`,
                                  },
                                ],
                              },
                              {
                                condition: 'realm < qiCondensation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'A stir moves through the crowd around you. Someone near the scorekeeping table is gesturing urgently at the announcer.',
                                  },
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    pose: 'shouting',
                                    text: `He leans in, listens, then turns and faces the crowd squarely. "I want everyone here to hear this clearly." His voice rises. "Our champion {fullname} has just won the Core Formation bracket from the Meridian Opening realm, TWO full realms below the competition level! Two! They came in two realms behind every opponent, fought through a full bracket of Core Formation cultivators, and stood at the end!" He looks toward you. "In all my years in this arena, that is the most extraordinary result I have ever announced. Remember this moment."`,
                                  },
                                ],
                              },
                              {
                                condition: 'realm < coreFormation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: "A runner reaches the announcer's side and passes up a folded note. The announcer reads it.",
                                  },
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    pose: 'smiling',
                                    text: `He reads the note and turns to the crowd with a grin. "One more thing worth knowing, ladies and gentlemen! Our champion {fullname} entered this bracket at the Qi Condensation realm, one full realm below Core Formation! They stepped up to a higher bracket and walked straight through it, defeating every Core Formation cultivator in their path!" He sweeps a hand toward you. "One realm behind, and they still stood at the end. That is a champion!"`,
                                  },
                                ],
                              },
                              {
                                condition: `${dongTiangShenHendaWins} >= 1`,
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
                            destiny: tiangChosenIV.name,
                          },
                          {
                            kind: 'flag',
                            flag: dongTiangShenHendaWins,
                            value: `${dongTiangShenHendaWins} + 1`,
                            global: true,
                          },
                          {
                            kind: 'flag',
                            flag: shenHendaTournamentWins,
                            value: `${shenHendaTournamentWins} + 1`,
                            global: true,
                          },

                          ...tournamentRealmQualificationSteps('coreFormation'),
                          {
                            kind: 'text',
                            text: 'With the audience still cheering, you leave the arena, and return to the bustle of the festival.',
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
            text: "Listen to the talesinger's story",
            showCondition: 'dongTiangShenHenda_talesinger != month',
            children: [
              {
                kind: 'flag',
                flag: 'dongTiangShenHenda_talesinger',
                value: 'month',
                global: true,
              },
              {
                kind: 'text',
                text: `You find yourself drawn to a small stage, where a talesinger is regaling a crowd with a story of the great Dong Tiang, the progenitor of the <elem>blossom</elem> school of techniques. Each of the man's words are accompanied by a flurry of notes from the guzheng across his lap, weaving into a whole that enraptures every listener in the tale.`,
              },
              {
                kind: 'speech',
                character: genericMan.name,
                pose: 'pointing',
                text: `"The ninth realm. The pinnacle of power, the goal of all cultivation. So few ever reach its hallowed heights, and those that do have shaped the world eternally. Dong Tiang was no different."`,
              },
              {
                kind: 'speech',
                character: genericMan.name,
                text: `"In his time, untold eons ago, where we stand right now was a corner of his empire. Yet, if you were transported back all those years, you would be hard pressed to recognise this fact. Under the power of his <elem>blossom</elem> arts, the people lived at the top of towering trees, abodes suspended far above the roaming spirit beasts, connected by hanging walkways and arching bridges. A kingdom of the sky, of the trees, and of the blossoms. A kingdom made possible by Dong Tiang."`,
              },
              {
                kind: 'speech',
                character: genericMan.name,
                pose: 'stern',
                text: `"But not even a ninth realm cultivator persists forever. There is, after all, a reason we call them <i>ascenders</i>. And Dong Tiang too eventually took that most final of steps. A millennia of rule, of guarding and controlling the world, vanishing in a heartbeat."`,
              },
              {
                kind: 'speech',
                character: genericMan.name,
                text: `"It is said that the moment he ascended, the verdant kingdom he'd built began to wither. Trees buckled under the weight of the palaces constructed so precariously atop them, the luscious fruit blooming along their branches rotted and turned to dust. The thorn walls that had kept the spirit beasts at bay crumbled. Without the power of the ninth realm to support it, without the foundation that society had built itself around, the world collapsed into chaos."`,
              },
              {
                kind: 'speech',
                character: genericMan.name,
                pose: 'smiling',
                text: `"Yet, even in such a devastating time, it was the impact that Dong Tiang had that allowed the world to rise back up. The flourishing desire to regrow in the ashes of what came before, the power of <elem>blossom</elem> he'd unleashed into the world. The knowledge that there was a way to progress that did not rely on blood. Hope, in its most raw and pure form. That was his most lasting impact, and one which we will never forget."`,
              },
              {
                kind: 'text',
                text: 'As the tale reaches its climax, the crowd erupts into applause. The talesinger gives a flourishing bow, before moving away off behind the stage and out of sight. Slowly, the onlookers start to disperse, murmuring to each other, their faces filled with wonder and awe. You stand there for a moment, the story still filling your mind, before heading back into the throng of the festival.',
              },
              {
                kind: 'gotoLabel',
                label: 'choices',
              },
            ],
          },
          {
            text: "Visit the fruit vendor's stall",
            showCondition: 'dongTiangShenHenda_fruitStalls != month',
            children: [
              {
                kind: 'flag',
                flag: 'dongTiangShenHenda_fruitStalls',
                value: 'month',
                global: true,
              },
              {
                kind: 'text',
                text: 'You find yourself drawn to a stall piled high with Spirit Fruits, each one more vibrant and enticing than the last. The vendor, a young woman with a wide smile and a quick laugh, greets you warmly as you approach.',
              },
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: 'realm >= pillarCreation',
                    children: [
                      {
                        kind: 'speech',
                        character: fruitVendorsIIIMap.blossom.name,
                        pose: 'bowing',
                        text: `She presses fist to palm and bows her head briefly. "Senior. Grade Three Spirit Fruits, all fresh from the orchards today." She gestures at the display, the fruit glowing with inner light you can feel from here.`,
                      },
                    ],
                  },
                  {
                    condition: 'realm >= qiCondensation',
                    children: [
                      {
                        kind: 'speech',
                        character: fruitVendorsIIIMap.blossom.name,
                        pose: 'smiling',
                        text: `"Oh, welcome!" She brightens as you approach. "I have Grade Three Spirit Fruits today, fresh from the orchards, and well worth your time." She gestures at the display, the fruit glowing with inner light.`,
                      },
                    ],
                  },
                  {
                    condition: '1',
                    children: [
                      {
                        kind: 'speech',
                        character: fruitVendorsIIIMap.blossom.name,
                        text: `"Come, come, try a Spirit Fruit! They're fresh from the orchards, and each one is guaranteed to give you a boost of energy and vitality!" The vendor gestures at the fruit, each one glowing with an inner light, and you feel the power emanating from their surface. These are true Spirit Fruits.`,
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'tradeWithCharacter',
                character: fruitVendorsIIIMap.blossom.name,
              },
              {
                kind: 'speech',
                character: fruitVendorsIIIMap.blossom.name,
                pose: 'smiling',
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
            text: "Visit the trinket vendor's stall",
            showCondition: 'dongTiangShenHenda_trinketStalls != month',
            children: [
              {
                kind: 'flag',
                flag: 'dongTiangShenHenda_trinketStalls',
                value: 'month',
                global: true,
              },
              {
                kind: 'text',
                text: 'You end up in front of a dingy stall piled high with an assortment of trinkets and novelties, each one more peculiar and intriguing than the last. The vendor, an old man with a stuck scowl and a grunt, greets you as you approach.',
              },
              {
                kind: 'speech',
                character: trinketVendorsMap.blossom.name,
                text: `"Come on then, see anything you like? Be warned, I know the worth of what I've got!" He grumbles out, as he gestures to his assortment of items.`,
              },
              {
                kind: 'tradeWithCharacter',
                character: trinketVendorsMap.blossom.name,
              },
              {
                kind: 'speech',
                character: trinketVendorsMap.blossom.name,
                pose: 'smiling',
                text: `"A pleasure, now go enjoy the festival and leave this old man alone." The vendor says with a dry wave.`,
              },
              {
                kind: 'text',
                text: 'With a thoughtful look on your face, you head back into the throng of the festival.',
              },
              {
                kind: 'gotoLabel',
                label: 'choices',
              },
            ],
          },
          craftingChallengeChoice('dongTiangShenHenda'),
          {
            text: 'Visit the candied fruit stall',
            showCondition: 'dongTiangShenHenda_candiedFruit != month',
            children: [
              {
                kind: 'text',
                text: `The smell of sugar and fruit hits you as you approach the stall, the bright colours of the candied fruit on display catching your eye. The vendor, a round-faced woman with a wide smile, greets you as you approach.`,
              },
              {
                kind: 'speech',
                character: genericWoman2.name,
                pose: 'smiling',
                text: `"Welcome, welcome! Would you like to try some candied spirit fruit? It's a speciality of the festival, and is sure to give your <elem>blossom</elem> techniques a real boost. I promise you won't be disappointed!"`,
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: 'Leave the food stalls',
                    children: [
                      {
                        kind: 'text',
                        text: 'You turn away from the food stalls and head back into the throng of the festival.',
                      },
                    ],
                  },
                  {
                    text: 'Buy a piece of candied fruit',
                    condition: {
                      kind: 'money',
                      amount: 2000,
                    },
                    children: [
                      {
                        kind: 'flag',
                        flag: 'dongTiangShenHenda_candiedFruit',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '-2000',
                      },
                      {
                        kind: 'text',
                        text: 'You hand over the spirit stones, and the vendor hands you a paper cone containing the sticky morsel of fruit. You take a bite, and the taste explodes in your mouth, sending a shiver of power down your spine. You feel invigorated, as if you could take on the world.',
                      },
                      {
                        kind: 'createBuff',
                        buff: {
                          name: 'Jade Petal Candy',
                          icon: fruitIMap.blossom.icon,
                          canStack: false,
                          stats: {
                            blossomBoost: {
                              value: 10,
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
                        kind: 'speech',
                        character: genericWoman2.name,
                        pose: 'smiling',
                        text: `"Has a kick, doesn't it? I wish you luck in the tournament, young one." The vendor grins at you, then turns back to calling out to the next customer.`,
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
