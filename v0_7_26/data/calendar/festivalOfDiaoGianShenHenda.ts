import { CalendarEvent } from '../../types/calendar';
import { diaoGianShenHendaIII } from '../tournament/configs/diaoGianShenHendaIII';
import { diaoGianShenHendaIV } from '../tournament/configs/diaoGianShenHendaIV';
import { announcer } from '../characters/announcer';
import { fruitVendorsIIIMap } from '../characters/fruitVendor';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { genericMan } from '../characters/genericMan';
import { genericWoman2 } from '../characters/genericWoman2';
import { trinketVendorsMap } from '../characters/trinketVendor';
import { diaoGianChosenIII, diaoGianChosenIV } from '../destinies/diaoGianChosen';
import { fruitIMap } from '../items/fruit/fruits';
import { craftingChallengeChoice } from './craftingChallengeSteps';
import { shenHendaCityName } from '../locations/locationNames';
import {
  shenHendaLowerRealmWin,
  shenHendaTournamentWins,
  diaoGianShenHendaWins,
  shAll6WonCondition,
} from '../encounters/tournamentFlags';
import { tournamentRealmQualificationSteps } from '../encounters/tournamentRealmQualification';
import { getNumericReward } from '../../util/getNumericReward';

export const festivalOfDiaoGianShenHenda: CalendarEvent = {
  name: 'Diao Gian Festival',
  condition: '1',
  year: 1069,
  month: 12,
  recurrenceYears: 6,
  reentrant: true,
  event: {
    location: shenHendaCityName,
    steps: [
      {
        kind: 'text',
        text: `Now that the beast wave has been thoroughly crushed, the great Festival of Diao Gian is fully underway. The city is decked out in splendour to celebrate the progenitor of the <elem>cloud</elem> school of techniques, tapestries, streamers, and lanterns adorning every wall or surface. Music and merriment sound from every direction, emanating from dozens of stalls designed to attract and amuse any arrival. So much excitement, in fact, that it is difficult to know where to start.`,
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
            showCondition: 'diaoGianShenHenda_tournament != month',
            children: [
              {
                kind: 'text',
                text: `You find yourself standing before the Great Shen Henda Arena, a majestic construction packed to bursting with people. A wild energy fills the air, excitement from the spectators and nervousness from the competitors. Here is a chance for many to make their name, to prove their mastery of <elem>cloud</elem> techniques and emerge as a champion. Here, legends are born.`,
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
                        text: `The attendant in the booth holds your gaze as you approach. "Senior, forgive me." He sets his pen aside. "The brackets today are at the Qi Condensation and Core Formation realm. I'm not able to register someone of your cultivation in good faith."`,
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
                        pose: 'smiling',
                        text: `Someone in the line spots you and your name carries back through the crowd. The man ahead of you steps aside without being asked. The attendant is on his feet by the time you reach the counter, waving you forward. "The champion is back! Everyone, the champion is entering again!" A cheer tears through the line and spreads into the streets behind you. He turns back to you, beaming. "Half the city has been asking if you would show up this year."`,
                      },
                    ],
                  },
                  {
                    condition: `${diaoGianShenHendaWins} >= 1 && shenHendaLowerRealmWin == 1`,
                    children: [
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        pose: 'startled',
                        text: `You reach the head of the line. The attendant looks up from the ledger, and his pen goes still against the page. "I know your name. You won a bracket above your realm here." He taps the entry where your name is written. "Half the city still talks about it. The merchants bring it up every festival season." He sets the pen down. "Cloud techniques only."`,
                      },
                    ],
                  },
                  {
                    condition: `${diaoGianShenHendaWins} >= 1`,
                    children: [
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        pose: 'examining',
                        text: `You reach the head of the line. The attendant looks up from the ledger and pauses on your face. "You have competed here before." He checks the page and nods. "I have your name from last time. Cloud techniques only. Rules have not changed."`,
                      },
                    ],
                  },
                  {
                    condition: 'realm >= qiCondensation',
                    children: [
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        text: `"Here to enter?" He asks, with a little more attention than the others in line received. "Only <elem>cloud</elem> techniques are permitted inside. Best to know before you commit."`,
                      },
                    ],
                  },
                  {
                    condition: '1',
                    children: [
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        text: `"Looking to compete?" The attendant asks as you reach the head of the line. He glances at your cultivation. "We have a Qi Condensation and a Core Formation bracket running today. Only <elem>cloud</elem> techniques are permitted inside, so adjust your stances before entering."`,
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
                        flag: 'diaoGianShenHenda_tournament',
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
                        text: `"Fantastic, just head over to the waiting area around that corner." The attendant says, handing you a numbered ticket. "The tournament will begin shortly, so make sure you're ready. And remember, <i>only</i> <elem>cloud</elem> techniques are allowed. Good luck!"`,
                      },
                      {
                        kind: 'text',
                        text: `With the ticket in hand, you head over to wait with the other competitors, the sound of the crowd growing louder and louder as the tournament is about to begin. It doesn't take long for a man to enter the waiting room, his voice booming out over the fighters.`,
                      },
                      {
                        kind: 'speech',
                        character: announcer.name,
                        pose: 'shouting',
                        text: `"Welcome all to the Qi Condensation tournament, held in honour of Diao Gian! Competitors are restricted to using only <elem>cloud</elem> techniques, so adjust your stances now if you haven't already. I don't want to see any attempted cheating out there! Now rest, prepare, and may the ancestors guide your techniques!"`,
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
                        tournamentId: diaoGianShenHendaIII.id,
                        victory: [
                          {
                            kind: 'text',
                            text: 'As your final opponent falls before your mastery, the crowd erupts into wild applause. You throw your arms into the air in a gesture of victory, and the cheers redouble, washing over you like a wave.',
                          },
                          {
                            kind: 'speech',
                            character: announcer.name,
                            pose: 'shouting',
                            text: `"And {he/she} has done it! The champion of the Qi Condensation tournament is {fullname}! A truly impressive display of skill and strength, worthy of the great Diao Gian themselves!" The announcer shouts, his voice cutting over the crowd.`,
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
                                    pose: 'examining',
                                    text: `The announcer checks his record sheet and slams his palm on the podium. "{fullname} has won tournament after tournament in this city! Year after year, discipline after discipline, and nobody can stop them!" He grabs the sheet and holds it over his head. "This is what a champion looks like, people! On your feet for {fullname}!"`,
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
                                condition: `${diaoGianShenHendaWins} >= 1`,
                                children: [
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    pose: 'startled',
                                    text: `The announcer glances at his record sheet and his head snaps back up. "Hold on, I need the crowd to hear this! According to the records, {fullname} has won this tournament before! A returning champion, ladies and gentlemen, defending their title at the Diao Gian Festival!"`,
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
                            destiny: diaoGianChosenIII.name,
                          },
                          {
                            kind: 'flag',
                            flag: diaoGianShenHendaWins,
                            value: `${diaoGianShenHendaWins} + 1`,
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
                        flag: 'diaoGianShenHenda_tournament',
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
                        text: `"Fantastic, just head over to the waiting area around that corner." The attendant says, handing you a numbered ticket. "The tournament will begin shortly, so make sure you're ready. And remember, <i>only</i> <elem>cloud</elem> techniques are allowed. Good luck!"`,
                      },
                      {
                        kind: 'text',
                        text: `With the ticket in hand, you head over to wait with the other competitors, the sound of the crowd growing louder and louder as the tournament is about to begin. It doesn't take long for a man to enter the waiting room, his voice booming out over the fighters.`,
                      },
                      {
                        kind: 'speech',
                        character: announcer.name,
                        pose: 'shouting',
                        text: `"Welcome all to the Core Formation tournament, held in honour of Diao Gian! Competitors are restricted to using only <elem>cloud</elem> techniques, so adjust your stances now if you haven't already. I don't want to see any attempted cheating out there! Now rest, prepare, and may the ancestors guide your techniques!"`,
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
                        tournamentId: diaoGianShenHendaIV.id,
                        victory: [
                          {
                            kind: 'text',
                            text: 'As your final opponent falls before your mastery, the crowd erupts into wild applause. You throw your arms into the air in a gesture of victory, and the cheers redouble, washing over you like a wave.',
                          },
                          {
                            kind: 'speech',
                            character: announcer.name,
                            pose: 'shouting',
                            text: `"And {he/she} has done it! The champion of the Core Formation tournament is {fullname}! A truly impressive display of skill and strength, worthy of the great Diao Gian themselves!" The announcer shouts, his voice cutting over the crowd.`,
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
                                    pose: 'startled',
                                    text: `The announcer scans his record sheet and his jaw drops. He spins toward the crowd, sheet in hand. "{fullname} has done it AGAIN! How many times is that now across Shen Henda's festivals?" He flips through the entries, shaking his head. "I have lost count! That is how many! On your feet, people, your champion has won AGAIN!"`,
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
                                condition: `${diaoGianShenHendaWins} >= 1`,
                                children: [
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    pose: 'startled',
                                    text: `The announcer does a double take at his record sheet. He grabs it with both hands and holds it up. "Wait, wait, wait. {fullname} has won at the Diao Gian Festival BEFORE!" He turns to the crowd. "You are watching a returning champion, people! They came back to prove the first time was no accident!"`,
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
                            destiny: diaoGianChosenIV.name,
                          },
                          {
                            kind: 'flag',
                            flag: diaoGianShenHendaWins,
                            value: `${diaoGianShenHendaWins} + 1`,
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
            showCondition: 'diaoGianShenHenda_talesinger != month',
            children: [
              {
                kind: 'flag',
                flag: 'diaoGianShenHenda_talesinger',
                value: 'month',
                global: true,
              },
              {
                kind: 'text',
                text: `You find yourself drawn to a small stage, where a talesinger is regaling a crowd with a story of the great Diao Gian, the progenitor of the <elem>cloud</elem> school of techniques. Each of the man's words are accompanied by a flurry of notes from the guzheng across his lap, weaving into a whole that enraptures every listener in the tale.`,
              },
              {
                kind: 'speech',
                character: genericMan.name,
                pose: 'stern',
                text: `"Not all the ancient ascenders turned to empire building upon their arrival in the ninth realm. Diao Gian, the greatest adventurer that ever lived, had more exciting endeavours in mind for her time at the pinnacle of the world. Delving the ancient ruins in the Laobai Firmasphere."`,
              },
              {
                kind: 'speech',
                character: genericMan.name,
                text: `"Though we venerate the six ascenders, those whose stories have been passed down through the generations, and to whom we can trace the techniques we all use, it does not mean they were the only ones to ascend. The ancient ruins of the Laobai Firmasphere, on the very edge of the firmament, where the world meets the heavens, is proof of that. Treasures from cultivators long gone, with power that should be reserved to those of the realms beyond the seventh wall."`,
              },
              {
                kind: 'speech',
                character: genericMan.name,
                pose: 'pointing',
                text: `"And yet, they were not created by Ru Gong or Dong Tiang, and were ancient even in Diao Gian's time. So from where did they come? The answers to these questions elude us, as no cultivator alive today has the strength to delve within. Diao Gian, however, did."`,
              },
              {
                kind: 'speech',
                character: genericMan.name,
                text: `"Centuries she spent within their occult depths, emerging only to smite any beasts that might threaten the destruction of the kingdoms far below. A sudden bolt from the heavens, a flash of light, and the beast was no more. Then, she would disappear within once more, doing who knows what in those ancient ruins."`,
              },
              {
                kind: 'speech',
                character: genericMan.name,
                pose: 'smiling',
                text: `"When she ascended, it was without fanfare or ceremony. A shuddering of the heavens, a shift in the qi of the world. That was the only indication that anything had changed for the world. Only when <elem>cloud</elem> crystals began to appear out of the bodies of beasts was the horrible truth confirmed. Diao Gian, the silent protector of the world, had ascended."`,
              },
              {
                kind: 'speech',
                character: genericMan.name,
                text: `"That selfless guardianship is something we could all learn from."`,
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
            showCondition: 'diaoGianShenHenda_fruitStalls != month',
            children: [
              {
                kind: 'flag',
                flag: 'diaoGianShenHenda_fruitStalls',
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
                        character: fruitVendorsIIIMap.cloud.name,
                        pose: 'bowing',
                        text: `"Senior." She inclines her head and gestures at the display. "Grade Three Spirit Fruits, freshly in today." The fruit glows with inner warmth you can feel from where you stand.`,
                      },
                    ],
                  },
                  {
                    condition: 'realm >= qiCondensation',
                    children: [
                      {
                        kind: 'speech',
                        character: fruitVendorsIIIMap.cloud.name,
                        text: `"Come take a look." She calls as you approach, a little more interested than she's been with the others. "Grade Three Spirit Fruits, fresh today." She gestures at the display, the fruit glowing with inner warmth you can feel from where you stand.`,
                      },
                    ],
                  },
                  {
                    condition: '1',
                    children: [
                      {
                        kind: 'speech',
                        character: fruitVendorsIIIMap.cloud.name,
                        text: `"Come, come, try a Spirit Fruit! They're fresh from the orchards, and each one is guaranteed to give you a boost of energy and vitality!" The vendor gestures at the fruit, each one glowing with an inner light, and you feel the power emanating from their surface. These are true Spirit Fruits.`,
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'tradeWithCharacter',
                character: fruitVendorsIIIMap.cloud.name,
              },
              {
                kind: 'speech',
                character: fruitVendorsIIIMap.cloud.name,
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
            text: "Visit the trinket vendor's stall",
            showCondition: 'diaoGianShenHenda_trinketStalls != month',
            children: [
              {
                kind: 'flag',
                flag: 'diaoGianShenHenda_trinketStalls',
                value: 'month',
                global: true,
              },
              {
                kind: 'text',
                text: 'You end up in front of a dingy stall piled high with an assortment of trinkets and novelties, each one more peculiar and intriguing than the last. The vendor, an old man with a stuck scowl and a grunt, greets you as you approach.',
              },
              {
                kind: 'speech',
                character: trinketVendorsMap.cloud.name,
                text: `"Come on then, see anything you like? Be warned, I know the worth of what I've got!" He grumbles out, as he gestures to his assortment of items.`,
              },
              {
                kind: 'tradeWithCharacter',
                character: trinketVendorsMap.cloud.name,
              },
              {
                kind: 'speech',
                character: trinketVendorsMap.cloud.name,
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
          craftingChallengeChoice('diaoGianShenHenda'),
          {
            text: 'Visit the candied fruit stall',
            showCondition: 'diaoGianShenHenda_candiedFruit != month',
            children: [
              {
                kind: 'text',
                text: `The smell of sugar and fruit hits you as you approach the stall, the bright colours of the candied fruit on display catching your eye. The vendor, a round-faced woman with a wide smile, greets you as you approach.`,
              },
              {
                kind: 'speech',
                character: genericWoman2.name,
                pose: 'smiling',
                text: `"Welcome, welcome! Would you like to try some candied spirit fruit? It's a speciality of the festival, and is sure to give your <elem>cloud</elem> techniques a real boost. I promise you won't be disappointed!"`,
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
                        flag: 'diaoGianShenHenda_candiedFruit',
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
                          name: 'Azure Cloud Candy',
                          icon: fruitIMap.cloud.icon,
                          canStack: false,
                          stats: {
                            cloudBoost: {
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
