import { CalendarEvent } from '../../types/calendar';
import { luBuLinLiangTiaoI } from '../tournament/configs/luBuLinLiangTiaoI';
import { luBuLinLiangTiaoII } from '../tournament/configs/luBuLinLiangTiaoII';
import { getRealmQi } from '../../util/getMaxQi';
import { announcer } from '../characters/announcer';
import { fruitVendorsIIMap } from '../characters/fruitVendor';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { genericMan } from '../characters/genericMan';
import { genericOldMan } from '../characters/genericOldMan';
import { loremaster } from '../characters/loremaster';
import { luBuLinChosenI, luBuLinChosenII } from '../destinies/luBuLinChosen';
import { fruitIIIMap, fruitIMap } from '../items/fruit/fruits';
import { crystalsIIIMap, crystalsIIMap, crystalsIMap } from '../items/technique/crystal';
import { lockedDiskTrophy } from '../items/trophies/lockedDiskTrophy';
import { liangTiaoVillageName } from '../locations/locationNames';
import {
  liangTiaoLowerRealmWin,
  liangTiaoTournamentWins,
  luBuLinLiangTiaoWins,
  ltAll6WonCondition,
} from '../encounters/tournamentFlags';
import { tournamentRealmQualificationSteps } from '../encounters/tournamentRealmQualification';
import { getNumericReward } from '../../util/getNumericReward';

export const festivalofLuBuLinLiangTiaoVillage: CalendarEvent = {
  name: 'Lu Bu Lin Festival',
  condition: '1',
  year: 1071,
  month: 12,
  recurrenceYears: 6,
  reentrant: true,
  event: {
    location: liangTiaoVillageName,
    steps: [
      {
        kind: 'text',
        text: `Now that the beast wave is over, and the village is still standing, the great Festival of Lu Bu Lin is fully underway. To honour the progenitor of the <elem>celestial</elem> school of techniques, white streamers threaded with small black beads have been hung from every corner, tinkling pleasantly as they sway in the breeze. Music and merriment sound from every direction, emanating from dozens of stalls designed to attract and amuse any arrival. So much excitement, in fact, that it is difficult to know where to start.`,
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
            showCondition: 'luBuLinLiangTiao_tournament != month',
            children: [
              {
                kind: 'text',
                text: `On the outskirts of the village a great tournament ground has been erected, with raised platforms surrounded by formation-protected seating. A wild energy fills the air, excitement from the spectators and nervousness from the competitors. Here is a chance for many to make their name, to prove their mastery of <elem>celestial</elem> techniques and emerge as a champion. Here, legends are born.`,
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
                        text: `The attendant straightens as you approach. "Senior." He presses fist to palm. "I'm sorry. Today's brackets are at the Meridian Opening and Body Forging realm. I can't in good conscience register you against cultivators at that stage."`,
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
                        pose: 'smiling',
                        text: `You join the line, but you do not get far before someone recognizes you. A ripple of turned heads moves through the queue. The attendant cranes his neck to see what the fuss is, and when he spots you he slaps the counter with both hands. "I knew it! I told them you would be back!" He waves you to the front. "Our champion is entering! Spread the word!" A roar builds through the line and washes across the festival grounds. He leans toward you, grinning ear to ear. "Every booth in the village has been taking bets on whether you would show."`,
                      },
                    ],
                  },
                  {
                    condition: `${luBuLinLiangTiaoWins} >= 1 && liangTiaoLowerRealmWin == 1`,
                    children: [
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        pose: 'startled',
                        text: `You reach the head of the line. The attendant looks up from the ledger, and his pen goes still against the page. "I know your name. You won a bracket above your realm here." He taps the entry where your name is written. "Half the village still talks about it when they have had too much to drink at these festivals." He sets the pen down. "Celestial techniques only."`,
                      },
                    ],
                  },
                  {
                    condition: `${luBuLinLiangTiaoWins} >= 1`,
                    children: [
                      {
                        kind: 'speech',
                        character: genericMaleCultivator.name,
                        pose: 'examining',
                        text: `You reach the head of the line. The attendant looks up from the ledger and pauses on your face. "You have competed here before." He checks the page and nods. "I have your name from last time. Celestial techniques only. Rules have not changed."`,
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
                        flag: 'luBuLinLiangTiao_tournament',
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
                        text: `"Fantastic, just head over to the waiting area around that corner." The attendant says, handing you a numbered ticket. "The tournament will begin shortly, so make sure you're ready. And remember, <i>only</i> <elem>celestial</elem> techniques are allowed. Good luck!"`,
                      },
                      {
                        kind: 'text',
                        text: `With the ticket in hand, you head over to wait with the other competitors, the sound of the crowd growing louder and louder as the tournament is about to begin. It doesn't take long for a man to enter the area, his voice booming out over the fighters.`,
                      },
                      {
                        kind: 'speech',
                        character: announcer.name,
                        pose: 'shouting',
                        text: `"Welcome all to the Meridian Opening tournament, held in honour of Lu Bu Lin! Competitors are restricted to using only <elem>celestial</elem> techniques, so adjust your stances now if you haven't already. I don't want to see any attempted cheating out there! Now rest, prepare, and may the ancestors guide your techniques!"`,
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
                        tournamentId: luBuLinLiangTiaoII.id,
                        victory: [
                          {
                            kind: 'text',
                            text: 'As your final opponent falls before your mastery, the crowd erupts into wild applause. You throw your arms into the air in a gesture of victory, and the cheers redouble, washing over you like a wave.',
                          },
                          {
                            kind: 'speech',
                            character: announcer.name,
                            pose: 'shouting',
                            text: `"And {he/she} has done it! The champion of the Meridian Opening tournament is {fullname}! A truly impressive display of skill and strength, worthy of the great Lu Bu Lin himself!" The announcer shouts, his voice cutting over the crowd.`,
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
                                    pose: 'examining',
                                    text: `The announcer reads his record sheet and whistles through his teeth. He holds the sheet up and jabs at the entries. "Ladies and gentlemen, {fullname} has won championship after championship at this village, and they just added another one to the pile!" He crumples the sheet against his chest. "Discipline after discipline, year after year! Is there anyone left who can challenge this fighter?" He throws a hand toward you. "Your champion! Again!"`,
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
                                condition: `${luBuLinLiangTiaoWins} >= 1`,
                                children: [
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    pose: 'startled',
                                    text: `The announcer glances at his record sheet and his head snaps back up. "Hold on, I need the crowd to hear this! According to the records, {fullname} has won this tournament before! A returning champion, ladies and gentlemen, defending their title at the Lu Bu Lin Festival!"`,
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
                            destiny: luBuLinChosenII.name,
                          },
                          {
                            kind: 'flag',
                            flag: luBuLinLiangTiaoWins,
                            value: `${luBuLinLiangTiaoWins} + 1`,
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
                        flag: 'luBuLinLiangTiao_tournament',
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
                        text: `"Fantastic, just head over to the waiting area around that corner." The attendant says, handing you a numbered ticket. "The tournament will begin shortly, so make sure you're ready. And remember, <i>only</i> <elem>celestial</elem> techniques are allowed. Good luck!"`,
                      },
                      {
                        kind: 'text',
                        text: `With the ticket in hand, you head over to wait with the other competitors, the sound of the crowd growing louder and louder as the tournament is about to begin. It doesn't take long for a man to enter the area, his voice booming out over the fighters.`,
                      },
                      {
                        kind: 'speech',
                        character: announcer.name,
                        pose: 'shouting',
                        text: `"Welcome all to the Body Forging tournament, held in honour of Lu Bu Lin! Competitors are restricted to using only <elem>celestial</elem> techniques, so adjust your stances now if you haven't already. I don't want to see any attempted cheating out there! Now rest, prepare, and may the ancestors guide your techniques!"`,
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
                        tournamentId: luBuLinLiangTiaoI.id,
                        victory: [
                          {
                            kind: 'text',
                            text: 'As your final opponent falls before your mastery, the crowd erupts into wild applause. You throw your arms into the air in a gesture of victory, and the cheers redouble, washing over you like a wave.',
                          },
                          {
                            kind: 'speech',
                            character: announcer.name,
                            pose: 'shouting',
                            text: `"And {he/she} has done it! The champion of the Body Forging tournament is {fullname}! A truly impressive display of skill and strength, worthy of the great Lu Bu Lin himself!" The announcer shouts, his voice cutting over the crowd.`,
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
                                    text: `The announcer double-checks his record sheet and shakes his head in disbelief. "People of Liang Tiao, I need you to understand something. {fullname} does not just win tournaments. {fullname} COLLECTS them!" He holds the sheet up so the crowd can see the entries. "Look at this record! Have you ever seen anything like it?" The crowd answers with a wall of noise. He grins and points at you. "Neither have I!"`,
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
                                condition: `${luBuLinLiangTiaoWins} >= 1`,
                                children: [
                                  {
                                    kind: 'speech',
                                    character: announcer.name,
                                    pose: 'examining',
                                    text: `The announcer squints at his record sheet, then looks up at the crowd with wide eyes. "People, {fullname} has WON this tournament before! A previous Lu Bu Lin champion, back in the arena and back on top!" He slaps the sheet against his palm. "Once was impressive. Coming back and doing it again? That is something else!"`,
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
                            destiny: luBuLinChosenI.name,
                          },
                          {
                            kind: 'flag',
                            flag: luBuLinLiangTiaoWins,
                            value: `${luBuLinLiangTiaoWins} + 1`,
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
            text: 'Visit the Locked Disk challenge',
            showCondition: 'luBuLinLiangTiao_lockedDiskChallenge != month',
            children: [
              {
                kind: 'text',
                text: 'You find yourself drawn to a great commotion on the outskirts of the festival. A crowd has gathered around a great trio of disks, watching as challenger after challenger lines up to try to stop the monolithic rings from turning using nothing but their qi. The air is filled with the cheers of the crowd as they encourage each competitor to outdo the last.',
              },
              {
                kind: 'speech',
                character: genericMan.name,
                text: `"Step right up, step right up! Test your control over the celestial and win a prize if you can demonstrate your mastery! <itm>Spirit Fruits</itm> and <itm>Celestial Crystals</itm> for all who can manage to halt one ring, and a special prize to whoever can halt all three! Just <num>2000</num> spirit stones to try your luck!"`,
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
                    text: 'Try to halt all three rings',
                    condition: {
                      kind: 'multiple',
                      conditions: [
                        {
                          kind: 'money',
                          amount: 2000,
                        },
                        {
                          kind: 'affinity',
                          element: 'celestial',
                          amount: 50,
                        },
                      ],
                    },
                    children: [
                      {
                        kind: 'flag',
                        flag: 'luBuLinLiangTiao_lockedDiskChallenge',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '-2000',
                      },
                      {
                        kind: 'text',
                        text: 'You hand over the spirit stones, and step up to the trio of disks. They are giant things, emblazoned with the symbols of the sun and moon. Immediately, you see what you need to do. Infuse your qi into the moonlight symbols, to lock them in place and prevent the disk from turning. So, you begin.',
                      },
                      {
                        kind: 'text',
                        text: 'Qi floods out of you as you push it into all three of the disks, and slowly they grind to a halt, before stopping entirely. The crowd cheers, and you step back, a smile on your face at your victory.',
                      },
                      {
                        kind: 'speech',
                        character: genericMan.name,
                        pose: 'smiling',
                        text: `"A true masterclass in celestial manipulation, most impressive! A prize for your achievement!" The man says, pressing a pouch into your hand. "Enjoy the festival, and good luck in the tournament!"`,
                      },
                      {
                        kind: 'addMultipleItem',
                        items: [
                          {
                            item: {
                              name: fruitIIIMap.celestial.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: crystalsIMap.celestial.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: crystalsIIMap.celestial.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: crystalsIIIMap.celestial.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: lockedDiskTrophy.name,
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
                    text: 'Try to halt two rings',
                    condition: {
                      kind: 'multiple',
                      conditions: [
                        {
                          kind: 'money',
                          amount: 2000,
                        },
                        {
                          kind: 'affinity',
                          element: 'celestial',
                          amount: 20,
                        },
                      ],
                    },
                    children: [
                      {
                        kind: 'flag',
                        flag: 'luBuLinLiangTiao_lockedDiskChallenge',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '-2000',
                      },
                      {
                        kind: 'text',
                        text: 'You hand over the spirit stones, and step up to the trio of disks. They are giant things, emblazoned with the symbols of the sun and moon. Immediately, you see what you need to do. Infuse your qi into the moonlight symbols, to lock them in place and prevent the disk from turning. So, you begin.',
                      },
                      {
                        kind: 'text',
                        text: 'Qi floods out of you as you push it into two of the disks, and slowly they grind to a halt, before stopping entirely. The crowd cheers, and you step back, a smile on your face at your victory.',
                      },
                      {
                        kind: 'speech',
                        character: genericMan.name,
                        pose: 'smiling',
                        text: `"Well done, well done! A brilliant display of celestial prowess, most impressive! A prize for your achievement!" The man says, pressing a pouch into your hand. "Enjoy the festival, and good luck in the tournament!"`,
                      },
                      {
                        kind: 'addMultipleItem',
                        items: [
                          {
                            item: {
                              name: fruitIMap.celestial.name,
                            },
                            amount: '5',
                          },
                          {
                            item: {
                              name: crystalsIMap.celestial.name,
                            },
                            amount: '1',
                          },
                          {
                            item: {
                              name: crystalsIIMap.celestial.name,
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
                    text: 'Try to halt the first ring',
                    condition: {
                      kind: 'money',
                      amount: 2000,
                    },
                    children: [
                      {
                        kind: 'flag',
                        flag: 'luBuLinLiangTiao_lockedDiskChallenge',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '-2000',
                      },
                      {
                        kind: 'text',
                        text: 'You hand over the spirit stones, and step up to the trio of disks. They are giant things, emblazoned with the symbols of the sun and moon. Immediately, you see what you need to do. Infuse your qi into the moonlight symbols, to lock them in place and prevent the disk from turning. So, you begin.',
                      },
                      {
                        kind: 'text',
                        text: 'Qi floods out of you as you push it into the disk, and slowly it grinds to a halt, before stopping entirely. The crowd cheers, and you step back, a smile on your face at your victory.',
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
                              name: fruitIMap.celestial.name,
                            },
                            amount: '2',
                          },
                          {
                            item: {
                              name: crystalsIMap.celestial.name,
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
            showCondition: 'luBuLinLiangTiao_loremaster != month',
            children: [
              {
                kind: 'flag',
                flag: 'luBuLinLiangTiao_loremaster',
                value: 'month',
                global: true,
              },
              {
                kind: 'text',
                text: `You find yourself drawn to a small stage, where a loremaster is preparing to perform a tale of Lu Bu Lin, the progenitor of the celestial arts. Seated in a great arc around him are dozens upon dozens of people, their faces rapt with attention as he weaves his tale. You seat yourself amongst them, and wait for his story to begin.`,
              },
              {
                kind: 'text',
                text: 'Finally, the new loremaster steps onto the stage and raises a hand to quiet the crowd. He clears his throat and begins to recite, his voice carrying across the square.',
              },
              {
                kind: 'speech',
                character: loremaster.name,
                pose: 'thoughtful',
                text: `"What are the heavens? Some of you may never have considered this fundamental question. The sun comes up, the sun goes down. The moon wheels past overhead, swimming through a tapestry of twinkling stars. Perpetual. Unchangeable. Eternal. Yet, there was one other who sought an answer to this question. Lu Bu Lin."`,
              },
              {
                kind: 'speech',
                character: loremaster.name,
                pose: 'pointing',
                text: `"Even in his youth he was a powerful cultivator, wielding the cloud arts to smite those who would stand in his way. But such power made him curious. It derived from the skies above, a majestic, visible manifestation of a natural phenomenon, harnessed and shared by the lost ascender Diao Gian. Yet there was something greater above the clouds, above the storms and the hurricanes. So, surely a power derived from that would be the greatest of all."`,
              },
              {
                kind: 'speech',
                character: loremaster.name,
                text: `"Lu Bu Lin poured all the wealth he had accumulated over his years into building a very particular flying sword. Designed to do little but go up, higher than any had ever ventured before. Then, one day, with barely a word to anyone, he left on his journey."`,
              },
              {
                kind: 'speech',
                character: loremaster.name,
                pose: 'thoughtful',
                text: `"It took him nearly a century to return. There is no record of what he encountered in the heavens, but what he did bring back was overwhelming power. The majesty of the heavens, the power of the stars, the fury of the sun. All of it was his to command, and command it he did."`,
              },
              {
                kind: 'speech',
                character: loremaster.name,
                pose: 'stern',
                text: `"With ruthless efficiency he crushed all his opposition, quickly rising to a position of power that none could challenge. The first emperor of the world seen in eons. An empire he ruled reportedly with a just hand, forming a bureaucratic court that carefully maintained order. His inquisitors sought out dissenters, his dervishes cut down spirit beasts in their thousands. The world was at peace."`,
              },
              {
                kind: 'speech',
                character: loremaster.name,
                pose: 'thoughtful',
                text: `"And yet, Lu Bu Lin was changed. <i>Something</i> that he'd experienced on that journey had tainted him, had twisted him. He was often distracted, eyes looking beyond the present at some unknown far off place. Maybe he yearned to return to the heavens that had claimed him for that lost century. Maybe it was something more. Such answers are now lost to time."`,
              },
              {
                kind: 'speech',
                character: loremaster.name,
                text: `"That same curiosity, that same drive to understand the heavens, is what touches every cultivator who uses Lu Bu Lin's celestial arts. We are all his children, in a way. And we all seek to understand the heavens, to reach out and touch the stars."`,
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
            showCondition: 'luBuLinLiangTiao_fruitStalls != month',
            children: [
              {
                kind: 'flag',
                flag: 'luBuLinLiangTiao_fruitStalls',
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
                        character: fruitVendorsIIMap.celestial.name,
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
                        character: fruitVendorsIIMap.celestial.name,
                        text: `"Come, come, try a Spirit Fruit! They're fresh from the orchards, and each one is guaranteed to give you a boost of energy and vitality!" The vendor gestures at the fruit, each one glowing with an inner light, and you feel the power emanating from their surface. These are true Spirit Fruits.`,
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'tradeWithCharacter',
                character: fruitVendorsIIMap.celestial.name,
              },
              {
                kind: 'speech',
                character: fruitVendorsIIMap.celestial.name,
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
            showCondition: 'luBuLinLiangTiao_parade != month',
            children: [
              {
                kind: 'flag',
                flag: 'luBuLinLiangTiao_parade',
                value: 'month',
                global: true,
              },
              {
                kind: 'text',
                text: 'You find yourself swept up in the great parade, a riot of colour and sound that winds its way through the village. Dancers in elaborate costumes twirl and leap, musicians play on every corner, and the air is filled with the scent of incense and flowers. The people around you cheer and clap, their faces alight with excitement and joy, and you move with the crowd, eventually arriving in the village square.',
              },
              {
                kind: 'text',
                text: "Here a raised stage has been erected, where a constant stream of dancers perform the great dance known as <i>Descending Star</i>. An intricate performance detailing Lu Bu Lin's journey to the heavens above and the wonders he discovered there.",
              },
              {
                kind: 'text',
                text: `As dancers whirl on and off the stage, clad in a black robes dotted with specks of sparkling white, giving the illusion of a tapestry of shifting stars. It sends a tingle down your spine as you watch the performance detail the great progenitor of the <elem>celestial</elem> arts travel through that chaotic space, dancers clashing into one another again and again and again. The qi in the air grows thicker and thicker, until it feels like you could reach out and touch it.`,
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
            showCondition: 'luBuLinLiangTiao_foodStalls != month',
            children: [
              {
                kind: 'text',
                text: 'You find yourself drawn to the food stalls, where the air is thick with the scent of sugar and oil. Great frying-vats have been setup alongside a number of stalls, within which the stall runners fry strips of batter.',
              },
              {
                kind: 'speech',
                character: genericOldMan.name,
                pose: 'shouting',
                text: `"Youzha! Freshly fried Youzha! Come, come, try some! Just <num>500</num> spirit stones each!" A vendor shouts from your side.`,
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
                    text: 'Buy a Youzha',
                    condition: {
                      kind: 'money',
                      amount: 500,
                    },
                    children: [
                      {
                        kind: 'flag',
                        flag: 'luBuLinLiangTiao_foodStalls',
                        value: 'month',
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '-500',
                      },
                      {
                        kind: 'text',
                        text: 'You hand over the spirit stones, and the vendor hands you a paper cone containing three of the fried delicacies, coated in a glistening white powder. It is crisp, yet fluffy on the inside, and the seasoning on its surface sends your tongue tingling. You finish it in moments, and find yourself wanting more.',
                      },
                      {
                        kind: 'text',
                        text: 'Then, a feeling of power rushes through you, sending a shiver down your spine. You feel invigorated, as if you could take on the world.',
                      },
                      {
                        kind: 'createBuff',
                        buff: {
                          name: 'Youzha',
                          icon: fruitIMap.celestial.icon,
                          canStack: false,
                          stats: {
                            celestialBoost: {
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
                                text: `"Tastes good, doesn't it? That's the Lu Bu Lin seasoning. Give your <elem>celestial</elem> techniques a real boost." The vendor nods at you. "Enjoy the rest of the festival, Senior." He turns back to his work, calling out to the next customer.`,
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
                                text: `"Tastes good, doesn't it? That's the Lu Bu Lin seasoning, guaranteed to give your <elem>celestial</elem> techniques a real boost. I wish you luck in the tournament, young one." The vendor grins at you, then turns back to his griddle, calling out to the next customer.`,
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
