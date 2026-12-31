import { CalendarEvent } from '../../types/calendar';
import { yingMeihuaLiangTiaoI } from '../tournament/configs/yingMeihuaLiangTiaoI';
import { yingMeihuaLiangTiaoII } from '../tournament/configs/yingMeihuaLiangTiaoII';
import { getRealmQi } from '../../util/getMaxQi';
import { announcer } from '../characters/announcer';
import { fruitVendorsIIMap } from '../characters/fruitVendor';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { genericMan } from '../characters/genericMan';
import { genericOldMan } from '../characters/genericOldMan';
import { loremaster } from '../characters/loremaster';
import { meihuaChosenI, meihuaChosenII } from '../destinies/meihuaChosen';
import { fruitIIIMap, fruitIMap } from '../items/fruit/fruits';
import { crystalsIIIMap, crystalsIIMap, crystalsIMap } from '../items/technique/crystal';
import { strikingDragonTrophy } from '../items/trophies/strikingDragonTrophy';
import { liangTiaoVillageName } from '../locations/locationNames';
import {
  liangTiaoLowerRealmWin,
  liangTiaoTournamentWins,
  yingMeihuaLiangTiaoWins,
  ltAll6WonCondition,
} from '../encounters/tournamentFlags';
import { tournamentRealmQualificationSteps } from '../encounters/tournamentRealmQualification';
import { getNumericReward } from '../../util/getNumericReward';

export const festivalofYingMeihuaLiangTiaoVillage: CalendarEvent = {
  name: 'Ying Meihua Festival',
  condition: '1',
  year: 1068,
  month: 12,
  recurrenceYears: 6,
  reentrant: true,
  event: {
    location: liangTiaoVillageName,
    steps: [
      {
        kind: 'text',
        text: `Now that the beast wave is over, and the village is still standing, the great Festival of Ying Meihua is fully underway. To honour the progenitor of the <elem>fist</elem> school of techniques, golden streamers and decorative lanterns adorn every building, and each excited attendant is dressed in intricate yellow-threaded robes, transforming the village into a riot of luxurious colour. Music and merriment sound from every direction, emanating from dozens of stalls designed to attract and amuse any arrival. So much excitement, in fact, that it is difficult to know where to start.`,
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
                text: 'As day turns to night, the music slowly fades and the crowds thin, until all that is left of the festival is golden lanterns swaying in the breeze.',
              },
              {
                kind: 'exit',
              },
            ],
          },
          {
            text: 'Attend the tournament',
            showCondition: 'yingMeihuaLiangTiao_tournament != month',
            children: [
              {
                kind: 'text',
                text: `On the outskirts of the village a great tournament ground has been erected, with raised platforms surrounded by formation-protected seating. A wild energy fills the air, excitement from the spectators and nervousness from the competitors. Here is a chance for many to make their name, to prove their mastery of <elem>fist</elem> techniques and emerge as a champion. Here, legends are born.`,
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
                        text: `The attendant looks up as you reach the booth. "Senior." He closes the ledger. "I'm sorry. The tournaments today are at the Meridian Opening and Body Forging realm. Your cultivation is well beyond what either bracket can match."`,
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
                        text: `You are three places from the front when the attendant spots you over the heads in line. He stands up so fast his stool scrapes the ground behind him. "Is that who I think it is?" The people between you and the counter part without a word. "The champion is here! Our champion is competing!" The line dissolves into cheering, festival-goers crowding in from the nearby stalls to see. He reaches across the counter to clasp your hand. "The whole village talks about you. You know that, right?"`,
                      },
                    ],
                  },
                  {
                    condition: `${yingMeihuaLiangTiaoWins} >= 1 && liangTiaoLowerRealmWin == 1`,
                    children: [
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        pose: 'startled',
                        text: `You reach the head of the line. The attendant looks up from the ledger, and his pen goes still against the page. "I know your name. You won a bracket above your realm here." He taps the entry where your name is written. "Half the village still talks about it when they have had too much to drink at these festivals." He sets the pen down. "Fist techniques only."`,
                      },
                    ],
                  },
                  {
                    condition: `${yingMeihuaLiangTiaoWins} >= 1`,
                    children: [
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        pose: 'examining',
                        text: `You reach the head of the line. The attendant looks up from the ledger and pauses on your face. "You have competed here before." He checks the page and nods. "I have your name from last time. Fist techniques only. Rules have not changed."`,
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
                        flag: 'yingMeihuaLiangTiao_tournament',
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
                        text: `"Fantastic, just head over to the waiting area around that corner." The attendant says, handing you a numbered ticket. "The tournament will begin shortly, so make sure you're ready. And remember, <i>only</i> <elem>fist</elem> techniques are allowed. Good luck!"`,
                      },
                      {
                        kind: 'text',
                        text: `With the ticket in hand, you head over to wait with the other competitors, the sound of the crowd growing louder and louder as the tournament is about to begin. It doesn't take long for a man to enter the area, his voice booming out over the fighters.`,
                      },
                      {
                        kind: 'speech',
                        character: announcer.name,
                        pose: 'shouting',
                        text: `"Welcome all to the Meridian Opening tournament, held in honour of Ying Meihua! Competitors are restricted to using only <elem>fist</elem> techniques, so adjust your stances now if you haven't already. I don't want to see any attempted cheating out there! Now rest, prepare, and may the ancestors guide your fists!"`,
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
                        tournamentId: yingMeihuaLiangTiaoII.id,
                        victory: [
                          {
                            kind: 'text',
                            text: 'As your final opponent falls before your mastery, the crowd erupts into wild applause. You throw your arms into the air in a gesture of victory, and the cheers redouble, washing over you like a wave.',
                          },
                          {
                            kind: 'speech',
                            character: announcer.name,
                            pose: 'shouting',
                            text: `"And {he/she} has done it! The champion of the Meridian Opening tournament is {fullname}! A truly impressive display of skill and strength, worthy of the great Ying Meihua herself!" The announcer shouts, his voice cutting over the crowd.`,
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
                                    pose: 'laughing',
                                    text: `The announcer looks at his record sheet and lets out a bark of laughter. He turns the sheet so the crowd can see the column of entries. "Do you see this? {fullname} has won at this village AGAIN! Tournament after tournament, year after year!" He sets the sheet down and claps his hands together. "At this point I think the other competitors enter just to say they shared an arena with {fullname}!" The crowd cheers, and he sweeps both arms toward you. "Your champion!"`,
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
                                condition: `${yingMeihuaLiangTiaoWins} >= 1`,
                                children: [
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    pose: 'startled',
                                    text: `The announcer glances at his record sheet and his head snaps back up. "Hold on, I need the crowd to hear this! According to the records, {fullname} has won this tournament before! A returning champion, ladies and gentlemen, defending their title at the Ying Meihua Festival!"`,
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
                            destiny: meihuaChosenII.name,
                          },
                          {
                            kind: 'flag',
                            flag: yingMeihuaLiangTiaoWins,
                            value: `${yingMeihuaLiangTiaoWins} + 1`,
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
                        flag: 'yingMeihuaLiangTiao_tournament',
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
                        text: `"Fantastic, just head over to the waiting area around that corner." The attendant says, handing you a numbered ticket. "The tournament will begin shortly, so make sure you're ready. And remember, <i>only</i> <elem>fist</elem> techniques are allowed. Good luck!"`,
                      },
                      {
                        kind: 'text',
                        text: `With the ticket in hand, you head over to wait with the other competitors, the sound of the crowd growing louder and louder as the tournament is about to begin. It doesn't take long for a man to enter the area, his voice booming out over the fighters.`,
                      },
                      {
                        kind: 'speech',
                        character: announcer.name,
                        pose: 'shouting',
                        text: `"Welcome all to the Body Forging tournament, held in honour of Ying Meihua! Competitors are restricted to using only <elem>fist</elem> techniques, so adjust your stances now if you haven't already. I don't want to see any attempted cheating out there! Now rest, prepare, and may the ancestors guide your fists!"`,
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
                        tournamentId: yingMeihuaLiangTiaoI.id,
                        victory: [
                          {
                            kind: 'text',
                            text: 'As your final opponent falls before your mastery, the crowd erupts into wild applause. You throw your arms into the air in a gesture of victory, and the cheers redouble, washing over you like a wave.',
                          },
                          {
                            kind: 'speech',
                            character: announcer.name,
                            pose: 'shouting',
                            text: `"And {he/she} has done it! The champion of the Body Forging tournament is {fullname}! A truly impressive display of skill and strength, worthy of the great Ying Meihua herself!" The announcer shouts, his voice cutting over the crowd.`,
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
                                    pose: 'examining',
                                    text: `The announcer traces the entries on his record sheet with one finger, counting under his breath. He gives up and looks at the crowd. "I stopped counting. {fullname} has won so many championships at this village that I genuinely stopped counting!" He holds the sheet over his head with both hands. "Discipline after discipline, year after year, and STILL nobody can touch them! On your FEET for your champion!"`,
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
                                condition: `${yingMeihuaLiangTiaoWins} >= 1`,
                                children: [
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    pose: 'smiling',
                                    text: `The announcer goes still as he reads his record sheet. Then his whole face lights up. He wheels on the crowd. "{fullname} won the Ying Meihua championship before and they just did it AGAIN!" He waves the sheet overhead. "A returning champion, people! The crowd should be twice as loud for that!"`,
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
                            destiny: meihuaChosenI.name,
                          },
                          {
                            kind: 'flag',
                            flag: yingMeihuaLiangTiaoWins,
                            value: `${yingMeihuaLiangTiaoWins} + 1`,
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
            text: 'Visit the Striking Dragon challenge',
            showCondition: 'yingMeihuaLiangTiao_strikingDragonChallenge != month',
            children: [
              {
                kind: 'text',
                text: 'You find yourself drawn to an arc of large wooden dummies, each one painted with a snarling dragon. A crowd has gathered around them, watching as challenger after challenger lines up to try their hand at knocking them down. The air is filled with the sound of fists striking wood, and the cheers of the crowd as each dummy falls to the ground.',
              },
              {
                kind: 'speech',
                character: genericMan.name,
                text: `"Step right up, step right up! Test your strength against the Striking Dragon, and win a prize if you can knock it down! <itm>Spirit Fruits</itm> and <itm>Fist Crystals</itm> for all who succeed, and a special prize for the one who can knock down all three in a single strike! Just <num>2000</num> spirit stones to try your luck!"`,
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: 'Leave the challenge',
                    children: [
                      {
                        kind: 'text',
                        text: 'You turn away from the challenge, the sound of fists striking wood still ringing in your ears, and head back into the throng of the festival.',
                      },
                    ],
                  },
                  {
                    text: 'Try your luck at felling all three dummies',
                    condition: {
                      kind: 'multiple',
                      conditions: [
                        {
                          kind: 'money',
                          amount: 2000,
                        },
                        {
                          kind: 'affinity',
                          element: 'fist',
                          amount: 50,
                        },
                      ],
                    },
                    children: [
                      {
                        kind: 'flag',
                        flag: 'yingMeihuaLiangTiao_strikingDragonChallenge',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '-2000',
                      },
                      {
                        kind: 'text',
                        text: 'You hand over the spirit stones, and step up to the arc of dummies. They are large, solid things, marked with the dents of countless blows, but still standing strong. Stopping before them, you take a deep breath. Your punch will have to penetrate through the first and second, and into the third if you are to fell them all. Then, when you are ready, you strike out with all your strength.',
                      },
                      {
                        kind: 'text',
                        text: 'The impact slams through the first two dummies, sending them flying back, and continues on into the third with a crash. The third dummy sways back, before topping to the ground with a reverberating boom. The crowd cheers, and you step back, a smile on your face at your victory.',
                      },
                      {
                        kind: 'speech',
                        character: genericMan.name,
                        pose: 'smiling',
                        text: `"We have ourselves a true master! All three felled in a single punch, most impressive! A prize for your achievement!" The man says, pressing a pouch into your hand. "Enjoy the festival, and good luck in the tournament!"`,
                      },
                      {
                        kind: 'addMultipleItem',
                        items: [
                          {
                            item: {
                              name: fruitIIIMap.fist.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: crystalsIMap.fist.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: crystalsIIMap.fist.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: crystalsIIIMap.fist.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: strikingDragonTrophy.name,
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
                    text: 'Try your luck at felling two dummies',
                    condition: {
                      kind: 'multiple',
                      conditions: [
                        {
                          kind: 'money',
                          amount: 2000,
                        },
                        {
                          kind: 'affinity',
                          element: 'fist',
                          amount: 20,
                        },
                      ],
                    },
                    children: [
                      {
                        kind: 'flag',
                        flag: 'yingMeihuaLiangTiao_strikingDragonChallenge',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '-2000',
                      },
                      {
                        kind: 'text',
                        text: 'You hand over the spirit stones, and step up to the first two dummies. They are large, solid things, marked with the dents of countless blows, but still standing strong. Stopping before them, you take a deep breath. Your punch will have to penetrate through the first and into the second if you are to fell both. Then, when you are ready, you strike out with all your strength.',
                      },
                      {
                        kind: 'text',
                        text: 'The impact slams into the first dummy, sending it flying back, and continues on into the second with a crash. The second dummy sways back, before topping to the ground with a reverberating boom. The crowd cheers, and you step back, a smile on your face at your victory.',
                      },
                      {
                        kind: 'speech',
                        character: genericMan.name,
                        pose: 'smiling',
                        text: `"Well done, well done! Two felled in a single punch, most impressive! A prize for your achievement!" The man says, pressing a pouch into your hand. "Enjoy the festival, and good luck in the tournament!"`,
                      },
                      {
                        kind: 'addMultipleItem',
                        items: [
                          {
                            item: {
                              name: fruitIMap.fist.name,
                            },
                            amount: '5',
                          },
                          {
                            item: {
                              name: crystalsIMap.fist.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: crystalsIIMap.fist.name,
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
                    text: 'Try your luck at felling one dummy',
                    condition: {
                      kind: 'money',
                      amount: 2000,
                    },
                    children: [
                      {
                        kind: 'flag',
                        flag: 'yingMeihuaLiangTiao_strikingDragonChallenge',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '-2000',
                      },
                      {
                        kind: 'text',
                        text: 'You hand over the spirit stones, and step up to the first dummy. Its a large, solid thing, marked with the dents of countless blows, but still standing strong. Stopping before it, you take a deep breath. Then, you strike out with all your strength.',
                      },
                      {
                        kind: 'text',
                        text: 'The impact slams into the dummy, and it sways back, before topping to the ground with a reverberating boom. The crowd cheers, and you step back, a smile on your face at your victory.',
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
                              name: fruitIMap.fist.name,
                            },
                            amount: '2',
                          },
                          {
                            item: {
                              name: crystalsIMap.fist.name,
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
            showCondition: 'yingMeihuaLiangTiao_loremaster != month',
            children: [
              {
                kind: 'flag',
                flag: 'yingMeihuaLiangTiao_loremaster',
                value: 'month',
                global: true,
              },
              {
                kind: 'text',
                text: `You find yourself drawn to a small stage, where a loremaster is preparing to perform a tale of Ying Meihua, the progenitor of the fist arts. Seated in a great arc around him are dozens upon dozens of people, their faces rapt with attention as he weaves his tale. You seat yourself amongst them, and wait for his story to begin.`,
              },

              {
                kind: 'text',
                text: 'Finally, the new loremaster steps onto the stage and raises a hand to quiet the crowd. He clears his throat and begins to recite, his voice carrying across the square.',
              },
              {
                kind: 'speech',
                character: loremaster.name,
                text: '"In the time when the Nine Mountains had not yet risen, when the qi of the world was still untamed, there lived a young maiden named Ying Meihua. She was fierce of spirit and quick of mind, yet her martial prowess was yet to bloom. Life was difficult in those times. The beasts were larger than those we face, more ferocious, more hungry. And the people struggled to find any way they could to survive."',
              },
              {
                kind: 'speech',
                character: loremaster.name,
                pose: 'smiling',
                text: '"Ying Meihua was no different. She journeyed far and wide, searching for any sign of a way to overcome the horrors that her people had to face. The techniques of the ancestors of those times, Blood and Blossom, they did little in the face of the explosive power the beasts threatening the people held."',
              },
              {
                kind: 'speech',
                character: loremaster.name,
                text: '"It was during that journey that Ying Meihua came across a great battle between two spirit beasts. A Wyrm Tiger, with scales that gleamed like molten gold, and a Colossal Se, with fangs sharper than even the best-honed blade. The earth trembled beneath their might, and the air crackled with power as the beasts clashed."',
              },
              {
                kind: 'speech',
                character: loremaster.name,
                pose: 'thoughtful',
                text: '"Now, Ying Meihua was clever. She knew that only by studying the world around her could she gain power. So, in the face of this titanic struggle that would have sent any lesser cultivator fleeing, she sat down. And she watched. And she studied. In those moments of quiet, yet keen, observation, she made a breakthrough. For the first time in her life, she saw the essence of combat, the dance of life and death, and the qi that flowed through all beings."',
              },
              {
                kind: 'text',
                text: "The loremaster's voice weaves through the air, transporting you to a place so far back in time that words do not exist to describe it. The audience leans in, captivated by the tale unfolding before them, and you lean in with them.",
              },
              {
                kind: 'speech',
                character: loremaster.name,
                text: `"With this revelation, Ying Meihua began her journey to create the first fist techniques. She practised tirelessly, channelling the qi she had witnessed in that fateful battle, honing her body and spirit to match the beasts\' strength. From the Wyrm Tiger she took its golden power and flowing movement, from the Colossal Se she took its mountain shattering strength. And step by step, she began to fuse them together."`,
              },
              {
                kind: 'speech',
                character: loremaster.name,
                pose: 'smiling',
                text: '"Those techniques would form the basis of the art she would go on to use to dominate the realms. The Golden Tiger Fist, the Mountain Crash, the Rending Claw. Each one a testament to the power of the beasts she had witnessed, and the power she had taken from them. A strength that ruled unparalleled for eons."',
              },
              {
                kind: 'speech',
                character: loremaster.name,
                pose: 'thoughtful',
                text: `"Now, though she has long since ascended, part of her still persists. In the technique shards that we all use, in the movements that we all practice. In the spirit of the fist arts, she lives on. And in the hearts of those who seek to follow in her footsteps, she will never die."`,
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
            showCondition: 'yingMeihuaLiangTiao_fruitStalls != month',
            children: [
              {
                kind: 'flag',
                flag: 'yingMeihuaLiangTiao_fruitStalls',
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
                        character: fruitVendorsIIMap.fist.name,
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
                        character: fruitVendorsIIMap.fist.name,
                        text: `"Come, come, try a Spirit Fruit! They're fresh from the orchards, and each one is guaranteed to give you a boost of energy and vitality!" The vendor gestures at the fruit, each one glowing with an inner light, and you feel the power emanating from their surface. These are true Spirit Fruits.`,
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'tradeWithCharacter',
                character: fruitVendorsIIMap.fist.name,
              },
              {
                kind: 'speech',
                character: fruitVendorsIIMap.fist.name,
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
            showCondition: 'yingMeihuaLiangTiao_parade != month',
            children: [
              {
                kind: 'flag',
                flag: 'yingMeihuaLiangTiao_parade',
                value: 'month',
                global: true,
              },
              {
                kind: 'text',
                text: 'You find yourself swept up in the great parade, a riot of colour and sound that winds its way through the village. Dancers in elaborate costumes twirl and leap, musicians play on every corner, and the air is filled with the scent of incense and flowers. The people around you cheer and clap, their faces alight with excitement and joy, and you move with the crowd, eventually arriving in the village square.',
              },
              {
                kind: 'text',
                text: "Here a raised stage has been erected, where a constant stream of dancers perform the great dance known as <i>Tiptoeing over the waves</i>. An intricate performance detailing Ying Meihua's most famous battle, her clash with against the Starhorror above the Jiaodong Sea.",
              },
              {
                kind: 'text',
                text: `As dancers whirl on and off the stage, clad in the alternating gold of Ying Meihua and the black of the Starhorror, the square slowly fills with qi. It sends a tingle down your spine as you watch the performance detail the great progenitor of the <elem>fist</elem> arts contending with the eldritch beast, dancers clashing into one another again and again and again. The qi in the air grows thicker and thicker, until it feels like you could reach out and touch it.`,
              },
              {
                kind: 'qi',
                amount: '' + Math.floor(getRealmQi('bodyForging', 'Late')),
              },
              {
                kind: 'text',
                text: 'With a bow of respect to the performance, and the long-lost woman whose tale it tells, you leave the square and return to the rest of the festival.',
              },
              {
                kind: 'gotoLabel',
                label: 'choices',
              },
            ],
          },
          {
            text: 'Visit the food stalls',
            showCondition: 'yingMeihuaLiangTiao_foodStalls != month',
            children: [
              {
                kind: 'text',
                text: 'You find yourself drawn to the food stalls, where the air is thick with the smell of sizzling meat and the sound of bubbling oil. The spice let out from the myriad blazing woks burns at your eyes, yet the scent of the food is so potent your mouth cannot help but water.',
              },
              {
                kind: 'speech',
                character: genericOldMan.name,
                pose: 'shouting',
                text: `"Shaokao, Shaokao! Freshly grilled meat, hot and juicy! Come, come, try some! Just <num>500</num> spirit stones a skewer!" A vendor shouts from your side, gesturing at a griddle piled high with skewers of meat, each coated in a glistening golden glaze.`,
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
                        flag: 'yingMeihuaLiangTiao_foodStalls',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '-500',
                      },
                      {
                        kind: 'text',
                        text: 'You hand over the spirit stones, and the vendor hands you a skewer of meat, still sizzling and steaming. The first bite is a burst of flavour, the meat tender and juicy, the glaze sweet and spicy. You finish it in moments, and find yourself wanting more.',
                      },
                      {
                        kind: 'text',
                        text: 'Then, a feeling of tingling power rushes through you, sending a shiver down your spine. You feel invigorated, as if you could take on the world.',
                      },
                      {
                        kind: 'createBuff',
                        buff: {
                          name: 'Shaokao Skewer',
                          icon: fruitIMap.fist.icon,
                          canStack: false,
                          stats: {
                            fistBoost: {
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
                                text: `"Has a kick, doesn't it? That's the Ying Meihua spice blend. Give your <elem>fist</elem> techniques a real boost." The vendor nods at you. "Enjoy the rest of the festival, Senior." He turns back to his work, calling out to the next customer.`,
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
                                text: `"Has a kick, doesn't it? That's the Ying Meihua spice blend, guaranteed to give your <elem>fist</elem> techniques a real boost. I wish you luck in the tournament, young one." The vendor grins at you, then turns back to his griddle, calling out to the next customer.`,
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
