import { CalendarEvent } from '../../types/calendar';
import { teJinshuLiangTiaoI } from '../tournament/configs/teJinshuLiangTiaoI';
import { teJinshuLiangTiaoII } from '../tournament/configs/teJinshuLiangTiaoII';
import { getRealmQi } from '../../util/getMaxQi';
import { announcer } from '../characters/announcer';
import { fruitVendorsIIMap } from '../characters/fruitVendor';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { genericMan } from '../characters/genericMan';
import { genericOldMan } from '../characters/genericOldMan';
import { loremaster } from '../characters/loremaster';
import { jinshuChosenI, jinshuChosenII } from '../destinies/jinshuChosen';
import { fruitIIIMap, fruitIMap } from '../items/fruit/fruits';
import { crystalsIIIMap, crystalsIIMap, crystalsIMap } from '../items/technique/crystal';
import { jugglingSphereTrophy } from '../items/trophies/jugglingSphereTrophy';
import { liangTiaoVillageName } from '../locations/locationNames';
import {
  liangTiaoLowerRealmWin,
  liangTiaoTournamentWins,
  teJinshuLiangTiaoWins,
  ltAll6WonCondition,
} from '../encounters/tournamentFlags';
import { tournamentRealmQualificationSteps } from '../encounters/tournamentRealmQualification';
import { getNumericReward } from '../../util/getNumericReward';

export const festivalofTeJinshuLiangTiaoVillage: CalendarEvent = {
  name: 'Te Jinshu Festival',
  condition: '1',
  year: 1070,
  month: 12,
  recurrenceYears: 6,
  reentrant: true,
  event: {
    location: liangTiaoVillageName,
    steps: [
      {
        kind: 'text',
        text: `Now that the beast wave is over, and the village is still standing, the great Festival of Te Jinshu is fully underway. To honour the progenitor of the <elem>weapon</elem> school of techniques, grey streamers threaded with small bells have been hung from every corner, tinkling pleasantly as they sway in the breeze. Music and merriment sound from every direction, emanating from dozens of stalls designed to attract and amuse any arrival. So much excitement, in fact, that it is difficult to know where to start.`,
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
            showCondition: 'teJinshuLiangTiao_tournament != month',
            children: [
              {
                kind: 'text',
                text: `On the outskirts of the village a great tournament ground has been erected, with raised platforms surrounded by formation-protected seating. A wild energy fills the air, excitement from the spectators and nervousness from the competitors. Here is a chance for many to make their name, to prove their mastery of <elem>weapon</elem> techniques and emerge as a champion. Here, legends are born.`,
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
                        text: `The attendant sets down his brush and presses fist to palm. "Senior." He lowers his eyes briefly. "My apologies. Today's tournaments are at the Meridian Opening and Body Forging realm. I cannot place someone of your standing in either bracket."`,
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
                        text: `Someone in the line calls your name and the queue ripples with turning heads. The cultivator ahead of you presses fist to palm and moves aside. The attendant sees you coming and drops his pen to wave you forward. "Our champion! The champion is entering again!" The cheer starts at the front of the line and rolls all the way to the back. He snatches up the ledger, already flipping to a fresh page. "The village has been buzzing about you for weeks. Nobody was sure you would come."`,
                      },
                    ],
                  },
                  {
                    condition: `${teJinshuLiangTiaoWins} >= 1 && liangTiaoLowerRealmWin == 1`,
                    children: [
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        pose: 'startled',
                        text: `You reach the head of the line. The attendant looks up from the ledger, and his pen goes still against the page. "I know your name. You won a bracket above your realm here." He taps the entry where your name is written. "Half the village still talks about it when they have had too much to drink at these festivals." He sets the pen down. "Weapon techniques only."`,
                      },
                    ],
                  },
                  {
                    condition: `${teJinshuLiangTiaoWins} >= 1`,
                    children: [
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        pose: 'examining',
                        text: `You reach the head of the line. The attendant looks up from the ledger and pauses on your face. "You have competed here before." He checks the page and nods. "I have your name from last time. Weapon techniques only. Rules have not changed."`,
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
                        flag: 'teJinshuLiangTiao_tournament',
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
                        text: `"Fantastic, just head over to the waiting area around that corner." The attendant says, handing you a numbered ticket. "The tournament will begin shortly, so make sure you're ready. And remember, <i>only</i> <elem>weapon</elem> techniques are allowed. Good luck!"`,
                      },
                      {
                        kind: 'text',
                        text: `With the ticket in hand, you head over to wait with the other competitors, the sound of the crowd growing louder and louder as the tournament is about to begin. It doesn't take long for a man to enter the area, his voice booming out over the fighters.`,
                      },
                      {
                        kind: 'speech',
                        character: announcer.name,
                        pose: 'shouting',
                        text: `"Welcome all to the Meridian Opening tournament, held in honour of Te Jinshu! Competitors are restricted to using only <elem>weapon</elem> techniques, so adjust your stances now if you haven't already. I don't want to see any attempted cheating out there! Now rest, prepare, and may the ancestors guide your techniques!"`,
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
                        tournamentId: teJinshuLiangTiaoII.id,
                        victory: [
                          {
                            kind: 'text',
                            text: 'As your final opponent falls before your mastery, the crowd erupts into wild applause. You throw your arms into the air in a gesture of victory, and the cheers redouble, washing over you like a wave.',
                          },
                          {
                            kind: 'speech',
                            character: announcer.name,
                            pose: 'shouting',
                            text: `"And {he/she} has done it! The champion of the Meridian Opening tournament is {fullname}! A truly impressive display of skill and strength, worthy of the great Te Jinshu himself!" The announcer shouts, his voice cutting over the crowd.`,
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
                                    pose: 'startled',
                                    text: `The announcer checks his record sheet and his eyes go wide. He grabs the edge of the podium and leans toward the crowd. "{fullname} has won at this village more times than some of you have ATTENDED!" He shakes the record sheet at them. "Year after year, discipline after discipline, same name at the top! Is there a fighter alive who can take this champion down?" The crowd roars back at him. He turns to you, beaming. "Apparently not!"`,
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
                                condition: `${teJinshuLiangTiaoWins} >= 1`,
                                children: [
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    pose: 'startled',
                                    text: `The announcer glances at his record sheet and his head snaps back up. "Hold on, I need the crowd to hear this! According to the records, {fullname} has won this tournament before! A returning champion, ladies and gentlemen, defending their title at the Te Jinshu Festival!"`,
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
                            destiny: jinshuChosenII.name,
                          },
                          {
                            kind: 'flag',
                            flag: teJinshuLiangTiaoWins,
                            value: `${teJinshuLiangTiaoWins} + 1`,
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
                        flag: 'teJinshuLiangTiao_tournament',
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
                        text: `"Fantastic, just head over to the waiting area around that corner." The attendant says, handing you a numbered ticket. "The tournament will begin shortly, so make sure you're ready. And remember, <i>only</i> <elem>weapon</elem> techniques are allowed. Good luck!"`,
                      },
                      {
                        kind: 'text',
                        text: `With the ticket in hand, you head over to wait with the other competitors, the sound of the crowd growing louder and louder as the tournament is about to begin. It doesn't take long for a man to enter the area, his voice booming out over the fighters.`,
                      },
                      {
                        kind: 'speech',
                        character: announcer.name,
                        pose: 'shouting',
                        text: `"Welcome all to the Body Forging tournament, held in honour of Te Jinshu! Competitors are restricted to using only <elem>weapon</elem> techniques, so adjust your stances now if you haven't already. I don't want to see any attempted cheating out there! Now rest, prepare, and may the ancestors guide your techniques!"`,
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
                        tournamentId: teJinshuLiangTiaoI.id,
                        victory: [
                          {
                            kind: 'text',
                            text: 'As your final opponent falls before your mastery, the crowd erupts into wild applause. You throw your arms into the air in a gesture of victory, and the cheers redouble, washing over you like a wave.',
                          },
                          {
                            kind: 'speech',
                            character: announcer.name,
                            pose: 'shouting',
                            text: `"And {he/she} has done it! The champion of the Body Forging tournament is {fullname}! A truly impressive display of skill and strength, worthy of the great Te Jinshu himself!" The announcer shouts, his voice cutting over the crowd.`,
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
                                    pose: 'smiling',
                                    text: `The announcer reads his record sheet and breaks into a grin so wide you can see it from the arena floor. He holds the sheet up. "{fullname} just keeps winning! Championship after championship across Liang Tiao's festivals, and today they have added yet another!" He tucks the sheet under his arm and cups his hands around his mouth. "If you are not on your feet already, GET UP! Your champion deserves it!"`,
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
                                condition: `${teJinshuLiangTiaoWins} >= 1`,
                                children: [
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    pose: 'startled',
                                    text: `The announcer nearly chokes on his own words as he reads his record sheet. He recovers and thrusts it at the crowd. "{fullname} has won the Te Jinshu tournament BEFORE!" His voice climbs. "A returning champion! They walked back in here and took the title AGAIN! Show them what that means to you!"`,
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
                            destiny: jinshuChosenI.name,
                          },
                          {
                            kind: 'flag',
                            flag: teJinshuLiangTiaoWins,
                            value: `${teJinshuLiangTiaoWins} + 1`,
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
            text: 'Visit the Juggling Sphere challenge',
            showCondition: 'teJinshuLiangTiao_jugglingSphereChallenge != month',
            children: [
              {
                kind: 'text',
                text: 'You find yourself drawn to a great commotion on the outskirts of the festival. A crowd has gathered in a great circle, watching as challenger after challenger lines up to try to juggle the most metal palls using nothing but their qi. The air is filled with the cheers of the crowd as they encourage each competitor to outdo the last.',
              },
              {
                kind: 'speech',
                character: genericMan.name,
                text: `"Step right up, step right up! Test your control over metal and win a prize if you can demonstrate your mastery! <itm>Spirit Fruits</itm> and <itm>Weapon Crystals</itm> for all who can manage ten, and a special prize to whoever can reach the full fifty! Just <num>2000</num> spirit stones to try your luck!"`,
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
                    text: 'Try to juggle all fifty',
                    condition: {
                      kind: 'multiple',
                      conditions: [
                        {
                          kind: 'money',
                          amount: 2000,
                        },
                        {
                          kind: 'affinity',
                          element: 'weapon',
                          amount: 50,
                        },
                      ],
                    },
                    children: [
                      {
                        kind: 'flag',
                        flag: 'teJinshuLiangTiao_jugglingSphereChallenge',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '-2000',
                      },
                      {
                        kind: 'text',
                        text: 'You hand over the spirit stones, and step up to the pile of metal orbs. You take a deep breath, raise your hand, and fling the entire pile into the air.',
                      },
                      {
                        kind: 'text',
                        text: 'You frown in concentration as you focus on maintaining controlling the falling spheres, sending them spinning around and up again just before they hit the floor. You maintain this juggle for a minute, before the judge gestures that you are done. The crowd cheers, and you step back, a smile on your face at your victory.',
                      },
                      {
                        kind: 'speech',
                        character: genericMan.name,
                        pose: 'smiling',
                        text: `"A true masterclass in metal manipulation, most impressive! A prize for your achievement!" The man says, pressing a pouch into your hand. "Enjoy the festival, and good luck in the tournament!"`,
                      },
                      {
                        kind: 'addMultipleItem',
                        items: [
                          {
                            item: {
                              name: fruitIIIMap.weapon.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: crystalsIMap.weapon.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: crystalsIIMap.weapon.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: crystalsIIIMap.weapon.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: jugglingSphereTrophy.name,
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
                    text: 'Try to juggle twenty-five',
                    condition: {
                      kind: 'multiple',
                      conditions: [
                        {
                          kind: 'money',
                          amount: 2000,
                        },
                        {
                          kind: 'affinity',
                          element: 'weapon',
                          amount: 20,
                        },
                      ],
                    },
                    children: [
                      {
                        kind: 'flag',
                        flag: 'teJinshuLiangTiao_jugglingSphereChallenge',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '-2000',
                      },
                      {
                        kind: 'text',
                        text: 'You hand over the spirit stones, and step up to the pile of metal orbs. Picking out half of the pile, you take a deep breath, raise your hand, and fling them into the air.',
                      },
                      {
                        kind: 'text',
                        text: 'You frown in concentration as you focus on maintaining controlling the falling spheres, sending them spinning around and up again just before they hit the floor. You maintain this juggle for a minute, before the judge gestures that you are done. The crowd cheers, and you step back, a smile on your face at your victory.',
                      },
                      {
                        kind: 'speech',
                        character: genericMan.name,
                        pose: 'smiling',
                        text: `"Well done, well done! A brilliant display of metal control, most impressive! A prize for your achievement!" The man says, pressing a pouch into your hand. "Enjoy the festival, and good luck in the tournament!"`,
                      },
                      {
                        kind: 'addMultipleItem',
                        items: [
                          {
                            item: {
                              name: fruitIMap.weapon.name,
                            },
                            amount: '5',
                          },
                          {
                            item: {
                              name: crystalsIMap.weapon.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: crystalsIIMap.weapon.name,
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
                    text: 'Try to juggle ten',
                    condition: {
                      kind: 'money',
                      amount: 2000,
                    },
                    children: [
                      {
                        kind: 'flag',
                        flag: 'teJinshuLiangTiao_jugglingSphereChallenge',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '-2000',
                      },
                      {
                        kind: 'text',
                        text: 'You hand over the spirit stones, and step up to the pile of metal orbs. Picking ten from the pile, you take a deep breath, raise your hand, and fling them into the air.',
                      },
                      {
                        kind: 'text',
                        text: 'You frown in concentration as you focus on maintaining controlling the falling spheres, sending them spinning around and up again just before they hit the floor. You maintain this juggle for a minute, before the judge gestures that you are done. The crowd cheers, and you step back, a smile on your face at your victory.',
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
                              name: fruitIMap.weapon.name,
                            },
                            amount: '2',
                          },
                          {
                            item: {
                              name: crystalsIMap.weapon.name,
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
            showCondition: 'teJinshuLiangTiao_loremaster != month',
            children: [
              {
                kind: 'flag',
                flag: 'teJinshuLiangTiao_loremaster',
                value: 'month',
                global: true,
              },
              {
                kind: 'text',
                text: `You find yourself drawn to a small stage, where a loremaster is preparing to perform a tale of Te Jinshu, the progenitor of the weapon arts. Seated in a great arc around him are dozens upon dozens of people, their faces rapt with attention as he weaves his tale. You seat yourself amongst them, and wait for his story to begin.`,
              },
              {
                kind: 'text',
                text: 'Finally, the new loremaster steps onto the stage and raises a hand to quiet the crowd. He clears his throat and begins to recite, his voice carrying across the square.',
              },
              {
                kind: 'speech',
                character: loremaster.name,
                pose: 'thoughtful',
                text: `"Te Jinshu's tale is a strange one. All remaining accounts of the man say he was physically weak, sickly and frail. Bullied by his peers, looked down upon by his family and his sect alike. For anyone else, this would have been the end of the story, a mere footnote in the account of someone far more impressive."`,
              },
              {
                kind: 'speech',
                character: loremaster.name,
                pose: 'thoughtful',
                text: `"Yet, there was something to Te Jinshu. A cleverness that strove to understand the world around him, a determination that refused to be beaten down. His body could not withstand the powers of the qi required to fight, but he had a plan. If he could not fight, he would create a weapon that could fight for him."`,
              },
              {
                kind: 'speech',
                character: loremaster.name,
                text: `"Now, even back then spirit beasts were regularly hunted for the materials they could provide, no least of which was the Spirit Core that held the ability of a beast to manipulate qi. It was an item used in formations only as a power source, but otherwise languished as a mere curiosity. Yet in that humble orb, Te Jinshu saw the key to his salvation."`,
              },
              {
                kind: 'speech',
                character: loremaster.name,
                pose: 'thoughtful',
                text: `"We do not know what inspired him to create the first Artefacts. But create them he did. Weapons that would dance through the air at his command, acting as his hands and fists in the battles he could not fight for himself. First, a pair of daggers that he used to deliver revenge upon his tormentors. Then a sword, a spear. More and more, tens. Hundreds. Thousands."`,
              },
              {
                kind: 'speech',
                character: loremaster.name,
                text: `"It took him mere years to become unstoppable. A storm of iron, steel, and fury that could not be contained. The sects that had once tormented him were crushed beneath his feet, their power broken, their leaders dead. His former-family received the same treatment, eliminated without even a shred of pity. So deep were the scars their treatment of him had left."`,
              },
              {
                kind: 'speech',
                character: loremaster.name,
                pose: 'thoughtful',
                text: `"That was where he faced a crossroads. On one side he could continue his path of vengeance, and bathe the world in oceans of blood. On the other, he could turn his back on the world that had wronged him, and seek a new path. A path that would lead him to the heavens themselves. The fact that we are here today, that the world still stands, is a testament to the choice he made."`,
              },
              {
                kind: 'speech',
                character: loremaster.name,
                text: `"The weapon techniques we wield are but a shadow of his overwhelming power, a mere sliver of his mastery over metal. He gave us artefacts, puppets, innovations in formations and arrays. And he showed us, that even the weakest of us can rise to the heavens, if we but have the will to do so."`,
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
            showCondition: 'teJinshuLiangTiao_fruitStalls != month',
            children: [
              {
                kind: 'flag',
                flag: 'teJinshuLiangTiao_fruitStalls',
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
                        character: fruitVendorsIIMap.weapon.name,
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
                        character: fruitVendorsIIMap.weapon.name,
                        text: `"Come, come, try a Spirit Fruit! They're fresh from the orchards, and each one is guaranteed to give you a boost of energy and vitality!" The vendor gestures at the fruit, each one glowing with an inner light, and you feel the power emanating from their surface. These are true Spirit Fruits.`,
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'tradeWithCharacter',
                character: fruitVendorsIIMap.weapon.name,
              },
              {
                kind: 'speech',
                character: fruitVendorsIIMap.weapon.name,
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
            showCondition: 'teJinshuLiangTiao_parade != month',
            children: [
              {
                kind: 'flag',
                flag: 'teJinshuLiangTiao_parade',
                value: 'month',
                global: true,
              },
              {
                kind: 'text',
                text: 'You find yourself swept up in the great parade, a riot of colour and sound that winds its way through the village. Dancers in elaborate costumes twirl and leap, musicians play on every corner, and the air is filled with the scent of incense and flowers. The people around you cheer and clap, their faces alight with excitement and joy, and you move with the crowd, eventually arriving in the village square.',
              },
              {
                kind: 'text',
                text: "Here a raised stage has been erected, where a constant stream of dancers perform the great dance known as <i>Steel Army</i>. An intricate performance detailing Te Jinshu's implacable animated army and its march to capture the world.",
              },
              {
                kind: 'text',
                text: `As dancers whirl on and off the stage, clad in a silver robes and featureless masks to represent the puppet army of Te Jinshu, the square slowly fills with qi. It sends a tingle down your spine as you watch the performance detail the great progenitor of the <elem>weapon</elem> arts constructing the endless forces that he was so known for, dancers clashing into one another again and again and again. The qi in the air grows thicker and thicker, until it feels like you could reach out and touch it.`,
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
            showCondition: 'teJinshuLiangTiao_foodStalls != month',
            children: [
              {
                kind: 'text',
                text: 'You find yourself drawn to the food stalls, where the air is thick with an earthy, acrid scent. Root vegetables of all kinds are being roasted over open fires, the scent of their charred skin making your mouth water.',
              },
              {
                kind: 'speech',
                character: genericOldMan.name,
                pose: 'shouting',
                text: `"Roast Bayun Tuber! Freshly crisped, and tossed with spices! Come, come, try some! Just <num>500</num> spirit stones each!" A vendor shouts from your side, gesturing at a rack of skewered roots, cut into long spirals and crisping over a fire.`,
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
                    text: 'Buy a Roast Bayun Tuber',
                    condition: {
                      kind: 'money',
                      amount: 500,
                    },
                    children: [
                      {
                        kind: 'flag',
                        flag: 'teJinshuLiangTiao_foodStalls',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '-500',
                      },
                      {
                        kind: 'text',
                        text: 'You hand over the spirit stones, and the vendor hands you a stick on which is skewered a spiral of the roasted vegetable. It is crisp, yet fluffy on the inside, and the seasoning on its surface sends your tongue tingling. You finish it in moments, and find yourself wanting more.',
                      },
                      {
                        kind: 'text',
                        text: 'Then, a feeling of power rushes through you, sending a shiver down your spine. You feel invigorated, as if you could take on the world.',
                      },
                      {
                        kind: 'createBuff',
                        buff: {
                          name: 'Roast Bayun Tuber',
                          icon: fruitIMap.weapon.icon,
                          canStack: false,
                          stats: {
                            weaponBoost: {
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
                                text: `"Tastes good, doesn't it? That's the Te Jinshu seasoning. Give your <elem>weapon</elem> techniques a real boost." The vendor nods at you. "Enjoy the rest of the festival, Senior." He turns back to his work, calling out to the next customer.`,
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
                                text: `"Tastes good, doesn't it? That's the Te Jinshu seasoning, guaranteed to give your <elem>weapon</elem> techniques a real boost. I wish you luck in the tournament, young one." The vendor grins at you, then turns back to his griddle, calling out to the next customer.`,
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
