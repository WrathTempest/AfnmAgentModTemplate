import { battleEnemyAttributes } from '../../battle/enemyBalance';
import { battleInstructionComplete } from '../../battle/progressionFlags';
import { createBattleEnemy } from '../battles/sectBattleMonsters';
import { sectMonsterLoadouts } from '../battleArts/monster/sectMonsterLoadouts';
import { monsterLoadouts } from '../battleArts/monster/monsterLoadouts';
import { tr } from '../../util/translation';
import { beastWaveDefenders } from '../../battle/beastWaveDefenders';
import { itemFlag } from '../../util/flag';
import { lastLineGong } from '../items/battleTreasures/lastLineGong';
import { CalendarEvent } from '../../types/calendar';
import { alpha } from '../../util/alphaBuff';
import { flag } from '../../util/flag';
import { getNumericReward } from '../../util/getNumericReward';
import { shenHendaGuard } from '../characters/shenHendaGuard';
import { waveMaster } from '../destinies/waveMaster';
import { mausoleumGateBeastWaveWipes } from '../flags/monthFlags';
import { artefactBlankMap } from '../items/material/artefactBlank';
import { healingPillPlusMap } from '../items/pills/combatPills/healingPill';
import { recuperationPillMap } from '../items/pills/recuperationPill';
import { artefactBlankIIIRecipe } from '../items/recipes/material/artefactBlankRecipe';
import { healingPillRecipeIII } from '../items/recipes/pill/healingPillRecipe';
import { recuperationPillRecipeIII } from '../items/recipes/pill/recuperationPillRecipe';
import { mausoleumGateName, shenHendaCityName } from '../locations/locationNames';
import { caojing } from '../monsters/qiCondensation/caojing';
import { degui } from '../monsters/qiCondensation/degui';
import { empoweredGuimancer } from '../monsters/qiCondensation/empoweredGuimancer';
import { hucao } from '../monsters/qiCondensation/hucao';
import { linghunTorchbearer } from '../monsters/qiCondensation/linghunTorchbearer';
import { shougezhe } from '../monsters/qiCondensation/shougezhe';
import { siwangZhiling } from '../monsters/qiCondensation/siwangZhiling';
import { soulHoarder } from '../monsters/qiCondensation/soulHoarder';
import { beastWavesAssistTrophySteps } from './beastWaveAssistTrophySteps';
import { beastWavesTrophySteps } from './beastWavesTrophySteps';

const craftSuccesses = `craftSuccesses`;

const baseStats = battleEnemyAttributes('qiCondensation', { difficulty: 'easy' });
const waveStats = {
  ...baseStats,
  maxhp: Math.round(baseStats.maxhp * 0.65 * 1.1),
  power: Math.round(baseStats.power * 0.5 * 1.1),
  maxbarrier: Math.round(baseStats.maxbarrier * 0.5 * 1.1),
};
const waveEnemies = [
  createBattleEnemy(hucao, sectMonsterLoadouts.hucao, { difficulty: 'easy' }),
  createBattleEnemy(caojing, sectMonsterLoadouts.caojing, { difficulty: 'easy' }),
  createBattleEnemy(soulHoarder, monsterLoadouts.clawHunter, { difficulty: 'easy' }),
  createBattleEnemy(alpha(degui), monsterLoadouts.venomBrood, { difficulty: 'easy' }),
  createBattleEnemy(alpha(degui), monsterLoadouts.venomBrood, { difficulty: 'easy' }),
].map((enemy) => ({ ...enemy, stats: waveStats }));
const waveAlphas = waveEnemies.slice(0, 3).map((enemy) => ({
  ...enemy,
  name: `${enemy.name} Wave Alpha`,
  displayName: tr('{name} Alpha', { name: enemy.name }),
  scale: (enemy.scale ?? 1) * 1.75,
  stats: {
    ...waveStats,
    maxhp: waveStats.maxhp * 12,
    power: waveStats.power * 3,
    maxbarrier: waveStats.maxbarrier * 3,
  },
}));

export const beastWaveMausoleumGate: CalendarEvent = {
  name: 'Beast Wave',
  condition: '1',
  year: 1066,
  month: 11,
  realm: 'qiCondensation',
  event: {
    location: mausoleumGateName,
    steps: [
      {
        kind: 'text',
        text: 'Contrary to how most places react to the beast wave, the atmosphere outside the city is excited, eager. Crowds of spectators press themselves to the edges of the city walls, vendors hawking roasted meats and other delicacies to the audience. Thousands upon thousands of artefacts rim the city, wielded by grim-faced guards.',
      },
      {
        kind: 'speech',
        character: shenHendaGuard.name,
        pose: 'smiling',
        text: `"What'll it be, are you fighting?"`,
      },
      {
        kind: 'conditional',
        branches: [
          {
            condition: 'realm >= lifeFlourishing',
            children: [
              {
                kind: 'text',
                text: 'The guard lowers his register. A wall officer descends the nearest stair and unhooks the red command tally from his belt, holding it across both palms when he reaches you. The spectators nearest the rail fall quiet as the signal drums stop.',
              },
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: `${mausoleumGateBeastWaveWipes} >= 3`,
                    children: [
                      {
                        kind: 'speech',
                        character: shenHendaGuard.name,
                        pose: 'bowing',
                        text: `The guard's pen snaps between his fingers as the officer offers you the tally. He sets both halves on the register and bows. "Senior {forename}. Welcome back. The tally is yours, of course. Might I humbly suggest the spectator seats? We have reserved an entire box for you. Refreshments included."`,
                      },
                    ],
                  },
                  {
                    condition: `${mausoleumGateBeastWaveWipes} == 2`,
                    children: [
                      {
                        kind: 'speech',
                        character: shenHendaGuard.name,
                        pose: 'bowing',
                        text: `The guard presses his register against his chest as he bows to you. "Senior {forename}. A pleasure to receive you again. The lane fighters have spent months preparing for today. If you would permit them a few bouts before your strike, the city would be most grateful."`,
                      },
                    ],
                  },
                  {
                    condition: `${mausoleumGateBeastWaveWipes} == 1`,
                    children: [
                      {
                        kind: 'speech',
                        character: shenHendaGuard.name,
                        pose: 'bowing',
                        text: `"Senior {forename}. Welcome back." The guard glances at the ticket queue before bowing to you. "Your last strike is still much discussed. May I ask whether you intend to leave a few beasts for the lanes this time?"`,
                      },
                    ],
                  },
                  {
                    condition: '1',
                    children: [
                      {
                        kind: 'speech',
                        character: shenHendaGuard.name,
                        pose: 'bowing',
                        text: `"Senior {forename}. The city arrays and every lane crew are at your disposal for the duration of the wave."`,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            condition: 'realm < meridianOpening',
            children: [
              {
                kind: 'text',
                text: 'The guard glances up from his register, reads your cultivation in one pass, and the pen keeps moving.',
              },
              {
                kind: 'speech',
                character: shenHendaGuard.name,
                text: `"Spectating's free. Good view from the upper tiers." He is already looking at the next person in line.`,
              },
            ],
          },
          {
            condition: 'realm == meridianOpening',
            children: [
              {
                kind: 'text',
                text: 'The guard pauses over you, taking a deliberate, measured look before he speaks.',
              },
              {
                kind: 'speech',
                character: shenHendaGuard.name,
                text: `"Lane's built for cultivators peaking in their realm. No shame in the wall seat. Plenty of people use it to get a read on the fighting before they commit. It's your choice."`,
              },
            ],
          },
          {
            condition: 'realm == coreFormation',
            children: [
              {
                kind: 'text',
                text: "The guard's pen slows as he marks the register, and he looks up at you.",
              },
              {
                kind: 'speech',
                character: shenHendaGuard.name,
                pose: 'shouting',
                text: `"That's what I like to see." He raises his voice just enough for the nearest crowd section to catch. "A true fighter is heading to the lanes today. Front sections, you'll want your eyes on the field."`,
              },
            ],
          },
          {
            condition: 'realm >= pillarCreation',
            children: [
              { kind: 'pose', character: shenHendaGuard.name, pose: 'startled' },
              {
                kind: 'text',
                text: 'The guard drops the register, looks from you to the crowd pressed against the wall, and breaks into a wide grin.',
              },
              {
                kind: 'speech',
                character: shenHendaGuard.name,
                pose: 'shouting',
                text: `"Alright." He puts two fingers in his mouth and whistles, sharp and cutting over the crowd noise. "Everyone. I need everyone quiet for just a moment." He waits for it to settle. "We have someone very special joining the lane today. Upper tiers, get your eyes on the field."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `Take the command tally and end the wave.`,
            condition: {
              kind: 'realm',
              realm: 'lifeFlourishing',
            },
            showCondition: 'realm >= lifeFlourishing',
            children: [
              {
                kind: 'text',
                text: "The tally is warm from the officer's hand. You close your fingers around it and point toward the open ground beyond the competition lanes. Drums answer from tower to tower. Lane gates close, the crowd presses against the rails, and thousands of artefacts lower toward the stone.",
              },
              {
                kind: 'text',
                text: 'You step through the outer gate with the wall dark behind you. Beasts pour across the abandoned lanes and converge on your qi. You raise the tally and bring it down. The entire wave is smashed into the field in one stroke. Marked courses buckle. Blood and dust climb past the highest tier. Wind tears the cloud apart, revealing thousands of dead beasts and you standing alone among them.',
              },
              {
                kind: 'speech',
                character: shenHendaGuard.name,
                pose: 'shouting',
                text: `The officer stares down from the gatehouse. His command flag hangs loose in one hand. "All lanes stand down!" His shout breaks on the first word and returns twice as loud. "The wave is dead. Every lane, every crew, stand down!"`,
              },
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: `${mausoleumGateBeastWaveWipes} >= 2`,
                    children: [
                      {
                        kind: 'text',
                        text: 'The spectators nearest you salute as you turn towards the wall. Behind them, people crowd the ticket booths with their unused bout slips held overhead. Lane fighters pull their names from the boards while healers pack up the field station. Battery crews seal the unfired spirit stones into iron cases, stacking them beside the growing refund queues.',
                      },
                    ],
                  },
                  {
                    condition: '1',
                    children: [
                      {
                        kind: 'text',
                        text: 'Thousands of spectators rise together. Fists meet palms from the lowest rail to the roofed boxes, and the sound rolls along the city wall. Officials tear unused bout slips from their boards. Healers close the field station, and battery crews seal cartloads of unfired spirit stones into iron cases.',
                      },
                    ],
                  },
                ],
              },
              { kind: 'pose', character: shenHendaGuard.name, pose: 'smiling' },
              {
                kind: 'text',
                text: 'The outer gates open across the full width of the field. You walk back beneath the wall as lane fighters stand aside, leaving a clear road between ranks of lowered weapons. Beyond them, reserve carts are already turning south toward the districts still fighting.',
              },
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: `${mausoleumGateBeastWaveWipes} >= 3`,
                    children: [
                      {
                        kind: 'speech',
                        character: shenHendaGuard.name,
                        pose: 'examining',
                        text: `The officer receives your tally while the guard with the betting board bows beside him, gripping the wood until it creaks. "Another magnificent strike, Senior. I shall inform the treasurer." The guard draws a breath through his teeth as the refund queue reaches the stairs. "If you could kindly give us advance notice of your next visit, we could sell tickets for a single strike. It would simplify my report considerably."`,
                      },
                    ],
                  },
                  {
                    condition: `${mausoleumGateBeastWaveWipes} == 2`,
                    children: [
                      {
                        kind: 'speech',
                        character: shenHendaGuard.name,
                        pose: 'examining',
                        text: `The officer receives your tally with both hands. The guard with the betting board approaches beside him, bracing it against a shaking knee. "Three waves, Senior. Three splendid strikes." The guard lowers his voice as a fighter tears a bout slip in half behind him. "The competitors are asking why they should bother registering next year. I would be grateful for your advice on what to tell them."`,
                      },
                    ],
                  },
                  {
                    condition: `${mausoleumGateBeastWaveWipes} == 1`,
                    children: [
                      {
                        kind: 'speech',
                        character: shenHendaGuard.name,
                        pose: 'smiling',
                        text: `The officer takes back your tally as the guard with the betting board approaches. "A magnificent strike again, Senior." The guard's smile holds while an official beside him crosses out every bout on the schedule. "Might I repeat my request for next year, Senior? Even one small beast would be most welcome."`,
                      },
                    ],
                  },
                  {
                    condition: '1',
                    children: [
                      {
                        kind: 'speech',
                        character: shenHendaGuard.name,
                        pose: 'bowing',
                        text: `The officer descends to receive the tally with both hands. A second guard follows, carrying a board crowded with bout slips and betting marks. He surveys the silent lanes, tucks the useless board beneath his arm, and bows to you. "A magnificent strike, Senior." His eyes settle on officials refunding the spectators. "Next year, if it would not trouble you, could you leave us one? We sold tickets through sunset."`,
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: `${mausoleumGateBeastWaveWipes} >= 2`,
                    children: [
                      {
                        kind: 'reputation',
                        amount: '-1',
                        name: shenHendaCityName,
                      },
                    ],
                  },
                  {
                    condition: `${mausoleumGateBeastWaveWipes} == 0`,
                    children: [
                      {
                        kind: 'reputation',
                        amount: '2',
                        name: shenHendaCityName,
                        max: 'exalted',
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'flag',
                flag: mausoleumGateBeastWaveWipes,
                value: `${mausoleumGateBeastWaveWipes} + 1`,
                global: true,
              },
              ...beastWavesTrophySteps,
            ],
          },
          {
            text: `Join the fight.`,
            children: [
              {
                kind: 'speech',
                character: shenHendaGuard.name,
                pose: 'shouting',
                text: `"{fullname}, your slot is free! Step forward or lose it!" An official shouts, summoning you to the front.`,
              },
              {
                kind: 'text',
                text: 'You press through the mass of cultivators and are ushered onto the field beyond. A long lane stands before you, rimmed by scorch marks, and at its far end a segment of the wave barrels towards you. Any that step outside the clear route are immediately vaporised by the artefacts along the wall.',
              },
              { kind: 'pose', character: shenHendaGuard.name, pose: 'weary' },
              {
                kind: 'text',
                text: 'Here, the beast wave is no threat. No, here it is a <i>competition</i>.',
              },
              {
                kind: 'speech',
                character: shenHendaGuard.name,
                pose: 'pointing',
                text: `"The lane is yours until you fall." The official says, gesturing you forward. "What difficulty would you like to undertake."`,
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: `"I'll take them all on"`,
                    children: [
                      {
                        kind: 'conditional',
                        branches: [
                          {
                            condition: `${flag(waveMaster.name)} >= 1`,
                            children: [
                              {
                                kind: 'speech',
                                character: shenHendaGuard.name,
                                pose: 'startled',
                                text: `"The whole wave again? You brought them all down before." He signals to the wall. "Stand down the artefacts. Give the crowd a clear view." The artefacts fall silent, and the entire wave charges towards you.`,
                              },
                            ],
                          },
                          {
                            condition: 'realm >= coreFormation',
                            children: [
                              {
                                kind: 'speech',
                                character: shenHendaGuard.name,
                                pose: 'startled',
                                text: `"All of them? At your cultivation, this should be over quickly." He signals to the wall. "Stand down the artefacts. Give the crowd a clear view." The artefacts fall silent, and the entire wave charges towards you.`,
                              },
                            ],
                          },
                          {
                            condition: '1',
                            children: [
                              {
                                kind: 'speech',
                                character: shenHendaGuard.name,
                                pose: 'startled',
                                text: `"The lot? Well, you sure are ambitious." The man says, his eyes widening. "I hope that isn't just arrogance." He gestures, and this time the artefacts don't fire, leaving the entire wave to stampede towards you.`,
                              },
                            ],
                          },
                        ],
                      },
                      {
                        kind: 'combat',
                        enemies: [
                          alpha(hucao),
                          alpha(hucao),
                          alpha(caojing),
                          soulHoarder,
                          degui,
                          siwangZhiling,
                          alpha(siwangZhiling),
                          alpha(linghunTorchbearer),
                          empoweredGuimancer,
                          alpha(shougezhe),
                        ],
                        victory: [
                          {
                            kind: 'conditional',
                            branches: [
                              {
                                condition: 'realm < qiCondensation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'When the last of your foes fall, the crowd on the walls behind you let out an ear-splitting roar of approval, accompanied by the stamping of feet. Several people in the upper tiers are pointing.',
                                  },
                                ],
                              },
                              {
                                condition: 'realm == qiCondensation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'When the last of your foes fall, the crowd on the walls behind you let out an ear-splitting roar of approval, accompanied by the stamping of feet. The sound is so loud it gives the other lanes pause, if but for a moment.',
                                  },
                                ],
                              },
                              {
                                condition: 'realm >= coreFormation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'When the last of your foes fall, the crowd on the walls behind you let out an ear-splitting roar of approval, accompanied by the stamping of feet. The sound keeps going long after the other lanes have resumed.',
                                  },
                                ],
                              },
                            ],
                          },
                          {
                            kind: 'speech',
                            character: shenHendaGuard.name,
                            pose: 'offering',
                            text: `"Such power! Such perfection! It has been a long time since I last saw such a performance, you have gained yourself a fan." The official says, his eyes glistening. With shaking hands, he presents you with a bulging bag, so filled that it seems on the verge of exploding. "Please, do return to us again."`,
                          },
                          {
                            kind: 'reputation',
                            amount: '6',
                            name: shenHendaCityName,
                            max: 'exalted',
                          },
                          {
                            kind: 'money',
                            amount: '' + getNumericReward(7000, 'qiCondensation', 'Late'),
                          },
                          ...beastWavesTrophySteps,
                          {
                            kind: 'destiny',
                            destiny: waveMaster.name,
                          },
                          {
                            kind: 'text',
                            text: 'Pocketing the rewards, and adulating in the cheers of the crowd, you walk proudly away from the field a victor.',
                          },
                        ],
                        defeat: [
                          {
                            kind: 'conditional',
                            branches: [
                              {
                                condition: 'realm < qiCondensation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'Just before the horde overwhelms you, the artefacts fire again, blasting them all away. The crowd hesitates before the booing starts.',
                                  },
                                ],
                              },
                              {
                                condition: 'realm == qiCondensation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'Just before the horde overwhelms you, the artefacts fire again, blasting them all away. The crowds on the wall boo and jeer, evidently less than impressed with your performance.',
                                  },
                                ],
                              },
                              {
                                condition: 'realm >= coreFormation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'Just before the horde overwhelms you, the artefacts fire again, blasting them all away. The upper sections go quiet first. The booing takes longer to reach them.',
                                  },
                                ],
                              },
                            ],
                          },
                          {
                            kind: 'speech',
                            character: shenHendaGuard.name,
                            pose: 'shrugging',
                            text: `"It seems your ambition outreaches your talent. Train, and try again next year, {boy/girl}." The official says, pressing a small pouch into your hand and ushering you out of the lane.`,
                          },
                          {
                            kind: 'money',
                            amount: '' + getNumericReward(300, 'qiCondensation', 'Late'),
                          },
                          {
                            kind: 'text',
                            text: 'The humiliation of losing before such an audience burning your cheeks, you pocket the rewards and slip away into the crowd.',
                          },
                        ],
                      },
                    ],
                  },
                  {
                    text: `"Send me the strongest"`,
                    children: [
                      {
                        kind: 'speech',
                        character: shenHendaGuard.name,
                        text: `"The strongest it is." The man gestures, and the artefacts behind you fire once more, leaving only the strongest of the beasts behind.`,
                      },
                      {
                        kind: 'combat',
                        enemies: [
                          alpha(caojing),
                          linghunTorchbearer,
                          alpha(siwangZhiling),
                          alpha(linghunTorchbearer),
                          empoweredGuimancer,
                          alpha(shougezhe),
                        ],
                        victory: [
                          {
                            kind: 'conditional',
                            branches: [
                              {
                                condition: 'realm < qiCondensation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: "When the last of your foes fall, the crowd on the walls behind you let out an ear-splitting roar of approval. The official's head turns toward you before the others have registered it.",
                                  },
                                ],
                              },
                              {
                                condition: 'realm == qiCondensation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'When the last of your foes fall, the crowd on the walls behind you let out an ear-splitting roar of approval.',
                                  },
                                ],
                              },
                              {
                                condition: 'realm >= coreFormation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'When the last of your foes fall, the crowd on the walls behind you let out an ear-splitting roar of approval. From someone of your cultivation, it was expected. The crowd gives it to you anyway.',
                                  },
                                ],
                              },
                            ],
                          },
                          {
                            kind: 'speech',
                            character: shenHendaGuard.name,
                            pose: 'offering',
                            text: `"Wow! We haven't seen a performance like that in quite some time." The official says with a wide smile, pressing a bulging pouch into your hand and ushering you out of the lane. "I hope you'll return next year, and show us another show such as this."`,
                          },
                          {
                            kind: 'reputation',
                            amount: '4',
                            name: shenHendaCityName,
                            max: 'exalted',
                          },
                          {
                            kind: 'money',
                            amount: '' + getNumericReward(5000, 'qiCondensation', 'Late'),
                          },
                          ...beastWavesTrophySteps,
                          {
                            kind: 'text',
                            text: 'Pocketing the rewards, and adulating in the cheers of the crowd, you walk proudly away from the field a victor.',
                          },
                        ],
                        defeat: [
                          {
                            kind: 'conditional',
                            branches: [
                              {
                                condition: 'realm < qiCondensation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: "Just before the horde overwhelms you, the artefacts fire again, blasting them all away. The crowd's response is mixed — you chose the mode, they watched you fall.",
                                  },
                                ],
                              },
                              {
                                condition: 'realm == qiCondensation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'Just before the horde overwhelms you, the artefacts fire again, blasting them all away. The crowds on the wall boo and jeer, evidently less than impressed with your performance.',
                                  },
                                ],
                              },
                              {
                                condition: 'realm >= coreFormation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'Just before the horde overwhelms you, the artefacts fire again, blasting them all away. The upper sections take a moment to process what they saw before the jeering begins.',
                                  },
                                ],
                              },
                            ],
                          },
                          {
                            kind: 'speech',
                            character: shenHendaGuard.name,
                            pose: 'shrugging',
                            text: `"It seems your ambition outreaches your talent. Train, and try again next year, {boy/girl}." The official says, pressing a small pouch into your hand and ushering you out of the lane.`,
                          },
                          {
                            kind: 'money',
                            amount: '' + getNumericReward(300, 'qiCondensation', 'Late'),
                          },
                          {
                            kind: 'text',
                            text: 'The humiliation of losing before such an audience burning your cheeks, you pocket the rewards and slip away into the crowd.',
                          },
                        ],
                      },
                    ],
                  },
                  {
                    text: `"Give me a challenge"`,
                    children: [
                      {
                        kind: 'speech',
                        character: shenHendaGuard.name,
                        text: `"A challenge it is." The man gestures, and the artefacts behind you fire once more, blasting a good chunk of the beasts in the onrushing horde into nothingness.`,
                      },
                      {
                        kind: 'combat',
                        enemies: [
                          soulHoarder,
                          alpha(soulHoarder),
                          alpha(degui),
                          linghunTorchbearer,
                          alpha(siwangZhiling),
                        ],
                        victory: [
                          {
                            kind: 'conditional',
                            branches: [
                              {
                                condition: 'realm < qiCondensation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'When the last of your foes fall, the crowd on the walls behind you let out a roar of approval. Several in the nearer sections are still staring.',
                                  },
                                ],
                              },
                              {
                                condition: 'realm == qiCondensation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'When the last of your foes fall, the crowd on the walls behind you let out a roar of approval.',
                                  },
                                ],
                              },
                              {
                                condition: 'realm >= coreFormation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'When the last of your foes fall, the crowd on the walls behind you let out a roar of approval. It is genuine, if not thunderous. The official is already gesturing toward the higher difficulty gates.',
                                  },
                                ],
                              },
                            ],
                          },
                          {
                            kind: 'speech',
                            character: shenHendaGuard.name,
                            pose: 'smiling',
                            text: `"An impressive display, well done." The official says, pressing a pouch into your hand and ushering you out of the lane. "I hope you'll return next year, and show us something even more exciting."`,
                          },
                          {
                            kind: 'reputation',
                            amount: '2',
                            name: shenHendaCityName,
                            max: 'exalted',
                          },
                          {
                            kind: 'money',
                            amount: '' + getNumericReward(4000, 'qiCondensation', 'Late'),
                          },
                          ...beastWavesTrophySteps,
                          {
                            kind: 'text',
                            text: 'Pocketing the rewards, and adulating in the cheers of the crowd, you walk proudly away from the field a victor.',
                          },
                        ],
                        defeat: [
                          {
                            kind: 'conditional',
                            branches: [
                              {
                                condition: 'realm < qiCondensation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: "Just before the horde overwhelms you, the artefacts fire again. The crowd's booing comes with something that almost sounds like sympathy.",
                                  },
                                ],
                              },
                              {
                                condition: 'realm == qiCondensation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'Just before the horde overwhelms you, the artefacts fire again, blasting them all away. The crowds on the wall boo and jeer, evidently less than impressed with your performance.',
                                  },
                                ],
                              },
                              {
                                condition: 'realm >= coreFormation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'Just before the horde overwhelms you, the artefacts fire again. The crowd goes quiet first. The booing takes a moment to agree.',
                                  },
                                ],
                              },
                            ],
                          },
                          {
                            kind: 'speech',
                            character: shenHendaGuard.name,
                            pose: 'shrugging',
                            text: `"It seems your ambition outreaches your talent. Train, and try again next year, {boy/girl}." The official says, pressing a small pouch into your hand and ushering you out of the lane.`,
                          },
                          {
                            kind: 'money',
                            amount: '' + getNumericReward(300, 'qiCondensation', 'Late'),
                          },
                          {
                            kind: 'text',
                            text: 'The humiliation of losing before such an audience burning your cheeks, you pocket the rewards and slip away into the crowd.',
                          },
                        ],
                      },
                    ],
                  },
                  {
                    text: `"Keep it simple"`,
                    children: [
                      {
                        kind: 'speech',
                        character: shenHendaGuard.name,
                        text: `"Simple it is." The man gestures, and the artefacts behind you fire once more, blasting all but the weakest beasts in the onrushing horde into nothingness.`,
                      },
                      {
                        kind: 'combat',
                        enemies: [hucao, caojing, soulHoarder, alpha(degui), alpha(degui)],
                        victory: [
                          {
                            kind: 'conditional',
                            branches: [
                              {
                                condition: 'realm < qiCondensation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'When the last of your foes fall, the crowd on the walls behind you lets out a roar of approval. The mode was modest, but the crowd gives credit for what you made of it.',
                                  },
                                ],
                              },
                              {
                                condition: 'realm == qiCondensation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'When the last of your foes fall, the crowd on the walls behind you let out a roar of approval.',
                                  },
                                ],
                              },
                              {
                                condition: 'realm >= coreFormation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'When the last of your foes fall, the crowd on the walls behind you lets out a roar of approval. You can see the official already gesturing at the higher difficulty gates.',
                                  },
                                ],
                              },
                            ],
                          },
                          {
                            kind: 'speech',
                            character: shenHendaGuard.name,
                            pose: 'smiling',
                            text: `"A passable display, well done." The official says, pressing a pouch into your hand and ushering you out of the lane. "I hope you'll return next year, and show us something even more exciting."`,
                          },
                          {
                            kind: 'reputation',
                            amount: '1',
                            name: shenHendaCityName,
                            max: 'exalted',
                          },
                          {
                            kind: 'money',
                            amount: '' + getNumericReward(3000, 'qiCondensation', 'Late'),
                          },
                          ...beastWavesTrophySteps,
                          {
                            kind: 'text',
                            text: 'Pocketing the rewards, and adulating in the cheers of the crowd, you walk proudly away from the field a victor.',
                          },
                        ],
                        defeat: [
                          {
                            kind: 'conditional',
                            branches: [
                              {
                                condition: 'realm < qiCondensation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'Just before the horde overwhelms you, the artefacts fire again. The crowd had a feeling about it before they started booing.',
                                  },
                                ],
                              },
                              {
                                condition: 'realm == qiCondensation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'Just before the horde overwhelms you, the artefacts fire again, blasting them all away. The crowds on the wall boo and jeer, evidently less than impressed with your performance.',
                                  },
                                ],
                              },
                              {
                                condition: 'realm >= coreFormation',
                                children: [
                                  {
                                    kind: 'text',
                                    text: 'Just before the horde overwhelms you, the artefacts fire again. The crowd falls quiet for a moment before the jeering starts. Even for a city built around this event, you just lost in the simplest lane.',
                                  },
                                ],
                              },
                            ],
                          },
                          {
                            kind: 'speech',
                            character: shenHendaGuard.name,
                            pose: 'shrugging',
                            text: `"It seems your ambition outreaches your talent. Train, and try again next year, {boy/girl}." The official says, pressing a small pouch into your hand and ushering you out of the lane.`,
                          },
                          {
                            kind: 'money',
                            amount: '' + getNumericReward(300, 'qiCondensation', 'Late'),
                          },
                          {
                            kind: 'text',
                            text: 'The humiliation of losing before such an audience burning your cheeks, you pocket the rewards and slip away into the crowd.',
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
            text: `Ask to help maintain the city artefacts.`,
            condition: {
              kind: 'socialStatistic',
              stat: 'craftskill',
              amount: 75,
            },
            children: [
              {
                kind: 'speech',
                character: shenHendaGuard.name,
                pose: 'worried',
                text: `"Ah that... well you certainly look plenty capable. Alright then, can't risk them going bad with the amount of noble scions who bite off more than they can chew. Usually the embarassment scares them off from that, but still happens."`,
              },
              {
                kind: 'speech',
                character: shenHendaGuard.name,
                text: `"While you're at it, craft some pills for the poor fools who get hurt down there too, it'll help our healers."`,
              },
              {
                kind: 'text',
                text: `As you stoke your flame, you hear the booming sounds of each round, spectators and participants roaring alike. You focus your attention, the artefacts are complex and require your full focus.`,
              },
              {
                kind: 'crafting',
                recipe: artefactBlankIIIRecipe.name,
                basic: [
                  {
                    kind: 'text',
                    text: `Your furnace opens, and a rush of air flows in to cool the results. Well crafted Artefact Blanks. Handing them to an assigned attendant who rushes them off to be utilized for repairs, you continue with crafting a few more sets.`,
                  },
                  {
                    kind: 'flag',
                    flag: craftSuccesses,
                    value: `${craftSuccesses} + 1`,
                    global: false,
                  },
                ],
                perfect: [
                  {
                    kind: 'text',
                    text: `Your furnace opens and releases a cloud of steam. An impressive lineup of Artefact Blanks. Handing them to a shocked assigned attendant who rushes them off to be utilized for repairs, you continue with crafting a few more sets.`,
                  },
                  {
                    kind: 'flag',
                    flag: craftSuccesses,
                    value: `${craftSuccesses} + 2`,
                    global: false,
                  },
                ],
                basicCraftSkill: 1,
                perfectCraftSkill: 3,
                failed: [
                  {
                    kind: 'text',
                    text: `With a sharp crack, and an explosive boom, you open your furnace to find nothing but slag and ash. Try as you might, you cannot seem to finish forming the blanks.`,
                  },
                ],
              },
              {
                kind: 'text',
                text: `With your first crafting attempts completed, you see the crowd in a uproar as the various attempts become more and more lively. Recognizing that some participants are returning injured, you turn your attention to the pills the guard requested.`,
              },
              {
                kind: 'crafting',
                recipe: healingPillRecipeIII.name,
                basic: [
                  {
                    kind: 'text',
                    text: `With a final touch, the furnace opens to reveal a set of Healing pills. Pleased with the result, you place them aside on a prepared tray, and resume focus on making a few more sets for the returning fighters.`,
                  },
                  {
                    kind: 'flag',
                    flag: craftSuccesses,
                    value: `${craftSuccesses} + 1`,
                    global: false,
                  },
                ],
                perfect: [
                  { kind: 'addRecipe', recipe: healingPillRecipeIII.name },
                  {
                    kind: 'text',
                    text: `With a practiced flourish, the furnace opens to reveal a set of perfect Healing pills. Overjoyed with the perfect result, you place them aside on a prepared tray, and resume focus on making a few more sets for the returning fighters.`,
                  },
                  {
                    kind: 'flag',
                    flag: craftSuccesses,
                    value: `${craftSuccesses} + 2`,
                    global: false,
                  },
                ],
                basicCraftSkill: 1,
                perfectCraftSkill: 3,
                failed: [
                  {
                    kind: 'text',
                    text: `A shaking boom occurs outside the wall, breaking your focus and resulting in a wild increase in your flame's temperature. Opening the furnace in worry, you find nothing but an ash pile. Try as you might, you just can't seem to form the pills.`,
                  },
                ],
              },
              {
                kind: 'text',
                text: `As your second round of crafting ends, your attention once again wanders. You recognize the guard wasn't lying, the crowd is still in a frenzy, and the number of injured here is staggeringly low compared to other beast waves.`,
              },
              {
                kind: 'text',
                text: `With one recipe left, you begin the draining task of crafting one final set of pills.`,
              },
              {
                kind: 'crafting',
                recipe: recuperationPillRecipeIII.name,
                basic: [
                  {
                    kind: 'text',
                    text: `Carefully removing the lid to your furnace, you reveal a set of Recuperation pills. After briefly examining them, you place them to your side on a prepared tray. Refocusing, you begin a few more attempts.`,
                  },
                  {
                    kind: 'flag',
                    flag: craftSuccesses,
                    value: `${craftSuccesses} + 1`,
                    global: false,
                  },
                ],
                perfect: [
                  { kind: 'addRecipe', recipe: recuperationPillRecipeIII.name },
                  {
                    kind: 'text',
                    text: `Expertly and smoothly decreasing and lowering the flame from the furnace, you lean forward to examine your results. A set of perfectly round and aromatic Recuperation pills. After ensuring you aren't mistaken, you place them to your side on a prepared tray and begin a few more rounds of refining.`,
                  },
                  {
                    kind: 'flag',
                    flag: craftSuccesses,
                    value: `${craftSuccesses} + 2`,
                    global: false,
                  },
                ],
                basicCraftSkill: 1,
                perfectCraftSkill: 3,
                failed: [
                  {
                    kind: 'text',
                    text: `With the shouts of joy, screams of defiance, and embarrassed shouts surrounding you ever increasing in frequency and volume, you cannot focus as you normally would. Expecting the worst, you open your furnace to nothing but a pile of ash.`,
                  },
                ],
              },
              {
                kind: 'text',
                text: `With your final crafts complete, you look around to find many people bustling around discussing the beast wave. The noises past the wall have ceased, the beast wave repelled. Standing up yourself, you move to begin cleaning up your station.`,
              },
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: `${craftSuccesses} >=6`,
                    children: [
                      {
                        kind: 'conditional',
                        branches: [
                          {
                            condition: 'realm < qiCondensation',
                            children: [
                              { kind: 'pose', character: shenHendaGuard.name, pose: 'smiling' },
                              {
                                kind: 'text',
                                text: `Word spreads amongst the guards and artefact operators. The repair blanks you produced were of a quality that made two senior operators check the work twice. Your assistance is evaluated and a fitting reward is delivered.`,
                              },
                            ],
                          },
                          {
                            condition: 'realm == qiCondensation',
                            children: [
                              { kind: 'pose', character: shenHendaGuard.name, pose: 'smiling' },
                              {
                                kind: 'text',
                                text: `Word spreads amongst the guards and artefact operators, much of the provided repair blanks were created by you. Those who were injured in the festivities thank you for the pills as well, despite their overambitions. Your assistance is evaluated and a fitting reward is delivered to you.`,
                              },
                            ],
                          },
                          {
                            condition: 'realm >= coreFormation',
                            children: [
                              { kind: 'pose', character: shenHendaGuard.name, pose: 'smiling' },
                              {
                                kind: 'text',
                                text: `Word spreads amongst the guards and artefact operators. The repair blanks you produced left no room for complaint, and the guard who commissioned the work tells you so himself. Your assistance is evaluated and a fitting reward is delivered.`,
                              },
                            ],
                          },
                        ],
                      },
                      ...beastWavesAssistTrophySteps,
                      {
                        kind: 'reputation',
                        amount: '2',
                        name: shenHendaCityName,
                        max: 'exalted',
                      },
                      {
                        kind: 'money',
                        amount: '' + getNumericReward(4000, 'qiCondensation', 'Late'),
                      },
                      {
                        kind: 'addMultipleItem',
                        items: [
                          {
                            item: artefactBlankMap.qiCondensation,
                            amount: `4`,
                          },
                          {
                            item: healingPillPlusMap.qiCondensation,
                            amount: `8`,
                          },
                          {
                            item: recuperationPillMap.qiCondensation,
                            amount: `11`,
                          },
                        ],
                      },
                      {
                        kind: 'text',
                        text: 'Pocketing the rewards and excess items, and accepting the thanks of the guard, you walk off thinking of next year.',
                      },
                    ],
                  },
                  {
                    condition: `${craftSuccesses} >= 3`,
                    children: [
                      { kind: 'pose', character: shenHendaGuard.name, pose: 'smiling' },
                      {
                        kind: 'text',
                        text: `Word spreads amongst the guards and artefact operators, much of the provided repair blanks were created by you. And those who were injured in the festivities thank you for supplying them pills, despite their overambitions. Your assistance is evaluated and a fitting reward is delivered to you.`,
                      },
                      {
                        kind: 'reputation',
                        amount: '1',
                        name: shenHendaCityName,
                        max: 'exalted',
                      },
                      {
                        kind: 'money',
                        amount: '' + getNumericReward(2000, 'qiCondensation', 'Early'),
                      },
                      {
                        kind: 'text',
                        text: 'Pocketing the rewards, and accepting the thanks of the guard, you walk off thinking of next year.',
                      },
                    ],
                  },
                  {
                    condition: `${craftSuccesses} < 3`,
                    children: [
                      { kind: 'pose', character: shenHendaGuard.name, pose: 'stern' },
                      {
                        kind: 'text',
                        text: `After word spreads of your 'assistance', your evaluated reward is sent to you. A small pouch of spirit stones arrives, but its size is pitiful in comparison to what you could have earned.`,
                      },
                      {
                        kind: 'money',
                        amount: '' + getNumericReward(400, 'qiCondensation', 'Early'),
                      },
                      {
                        kind: 'text',
                        text: 'Pocketing the rewards, you vow to yourself to do better next year.',
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            text: 'Lead a squad of cultivators against the beast wave.',
            showCondition: battleInstructionComplete,
            children: [
              {
                kind: 'text',
                text: 'You take your place behind the cultivators assembling at the front. Nine Mountain disciples gather beside free cultivators in patched coats, while visiting disciples tighten their grips on swords and jade-bound weapons. At your signal they spread across the approach, leaving gaps wide enough to carry the wounded through. Beyond them, more beasts press forward behind the leading rank.',
              },
              {
                kind: 'battle',
                encounter: `beastWave:${mausoleumGateName}`,
                title: 'Beast Wave Defence',
                realm: 'qiCondensation',
                realmMode: 'fixed',
                setup: {
                  location: mausoleumGateName,
                  arena: 'outpostYard',
                  capacity: 9,
                  allies: beastWaveDefenders('qiCondensation'),
                  enemyEntry: 'farEdge',
                  enemies: Array.from(
                    { length: 10 },
                    (_, index) => waveEnemies[index % waveEnemies.length],
                  ),
                  waves: [
                    ...Array.from({ length: 6 }, (_, group) => ({
                      delay: (group + 1) * 15,
                      enemiesBelow: 5,
                      units: Array.from(
                        { length: 10 },
                        (_, index) => waveEnemies[((group + 1) * 10 + index) % waveEnemies.length],
                      ),
                    })),
                    { delay: 105, enemiesBelow: 5, units: waveAlphas },
                  ],
                },
                victory: [
                  { kind: 'reputation', amount: '1', name: shenHendaCityName, max: 'exalted' },
                  {
                    kind: 'money',
                    amount: String(getNumericReward(3000, 'qiCondensation', 'Late') * 5),
                  },
                  {
                    kind: 'addItem',
                    item: { name: lastLineGong.name },
                    amount: '1',
                    condition: `${itemFlag(lastLineGong.name)} + storage_${itemFlag(lastLineGong.name)} == 0`,
                  },
                  ...beastWavesTrophySteps,
                ],
                defeat: [
                  {
                    kind: 'text',
                    text: 'You call the retreat as beasts break through the formation. The remaining defenders drag their wounded past you while the reserve line advances to cover the withdrawal. You follow the last stretcher back to the healers.',
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  recurrenceYears: 1,
};
