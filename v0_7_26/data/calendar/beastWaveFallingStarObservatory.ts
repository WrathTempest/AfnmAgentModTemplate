import { battleEnemyAttributes } from '../../battle/enemyBalance';
import { battleInstructionComplete } from '../../battle/progressionFlags';
import { createBattleEnemy } from '../battles/sectBattleMonsters';
import { sectMonsterLoadouts } from '../battleArts/monster/sectMonsterLoadouts';
import { tr } from '../../util/translation';
import { beastWaveDefenders } from '../../battle/beastWaveDefenders';
import { itemFlag } from '../../util/flag';
import { starwatchRelayLens } from '../items/battleTreasures/starwatchRelayLens';
import { CalendarEvent } from '../../types/calendar';
import { alpha } from '../../util/alphaBuff';
import { getNumericReward } from '../../util/getNumericReward';
import { astronomerJia } from '../characters/astronomerJia';
import { fallingStarObservatoryBeastWaveSuccesses } from '../flags/monthFlags';
import { healingPillPlusMap } from '../items/pills/combatPills/healingPill';
import { recuperationPillMap } from '../items/pills/recuperationPill';
import { regenPillPlusMap } from '../items/pills/combatPills/regenPill';
import { healingPillRecipeII } from '../items/recipes/pill/healingPillRecipe';
import { recuperationPillRecipeMeridianOpening } from '../items/recipes/pill/recuperationPillRecipe';
import { regenPillRecipeII } from '../items/recipes/pill/regenPillRecipe';
import { fallingStarObservatoryName } from '../locations/locationNames';
import { observatoryEntered } from '../quests/questFlags';
import { fuyun } from '../monsters/meridianOpening/fuyun';
import { quijian } from '../monsters/meridianOpening/quijian';
import { xuanBian } from '../monsters/meridianOpening/xuanBian';
import { beastWavesAssistTrophySteps } from './beastWaveAssistTrophySteps';
import { beastWavesTrophySteps } from './beastWavesTrophySteps';

const craftSuccesses = `craftSuccesses`;

const baseStats = battleEnemyAttributes('meridianOpening', { difficulty: 'easy' });
const waveStats = {
  ...baseStats,
  maxhp: Math.round(baseStats.maxhp * 0.65 * 1.1),
  power: Math.round(baseStats.power * 0.5 * 1.1),
  maxbarrier: Math.round(baseStats.maxbarrier * 0.5 * 1.1),
};
const waveEnemies = [
  createBattleEnemy(xuanBian, sectMonsterLoadouts.xuanBian, { difficulty: 'easy' }),
  createBattleEnemy(xuanBian, sectMonsterLoadouts.xuanBian, { difficulty: 'easy' }),
  createBattleEnemy(xuanBian, sectMonsterLoadouts.xuanBian, { difficulty: 'easy' }),
  createBattleEnemy(fuyun, sectMonsterLoadouts.fuyun, { difficulty: 'easy' }),
  createBattleEnemy(quijian, sectMonsterLoadouts.quijian, { difficulty: 'easy' }),
  createBattleEnemy(alpha(fuyun), sectMonsterLoadouts.fuyun, { difficulty: 'easy' }),
].map((enemy) => ({ ...enemy, stats: waveStats }));
const waveAlphas = waveEnemies.slice(0, 2).map((enemy) => ({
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

export const beastWaveFallingStarObservatory: CalendarEvent = {
  name: 'Beast Wave',
  condition: `${observatoryEntered} == 1`,
  year: 1066,
  month: 11,
  realm: 'meridianOpening',
  event: {
    location: fallingStarObservatoryName,
    steps: [
      {
        kind: 'conditional',
        branches: [
          {
            condition: `${fallingStarObservatoryBeastWaveSuccesses} > 0`,
            children: [
              {
                kind: 'text',
                text: 'Warning plates chatter across the observatory courtyard as beasts descend from every slope. A dark mass spills down from Star Draped Peak while smaller packs pick their way across the ridges to either side, forcing the defenders to face three directions at once. The astronomers recognise you as you pass and wave you toward the most crowded section of the formation line.',
              },
              {
                kind: 'speech',
                character: astronomerJia.name,
                pose: 'stern',
                text: `Electricity crawls over Astronomer Jia's forearms as he points toward Star Draped Peak. "You returned. Excellent. The largest beasts are coming down that slope again, and we could use the help. We have more beasts approaching than defenders."`,
              },
            ],
          },
          {
            condition: '1',
            children: [
              {
                kind: 'text',
                text: 'Warning plates chatter across the observatory courtyard as beasts descend from every slope. A dark mass spills down from Star Draped Peak while smaller packs pick their way across the ridges to either side, forcing the defenders to face three directions at once. Astronomers hurry between the formation pillars, calling fresh sightings and scratching corrections onto crowded slate boards. You spot Astronomer Jia near the defensive line and push through to reach him.',
              },
              {
                kind: 'speech',
                character: astronomerJia.name,
                pose: 'smiling',
                text: `"Come to join the battle?" Electricity sparks across Astronomer Jia's skin as he points toward the slopes. "Good. There are more beasts than defenders."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'conditional',
        branches: [
          {
            condition: 'realm >= lifeFlourishing',
            children: [
              {
                kind: 'text',
                text: 'Jia stands among three groups of waiting runners. He points toward the central approach, then across the eastern and western slopes, holding all three groups in place while he looks to you.',
              },
              {
                kind: 'speech',
                character: astronomerJia.name,
                text: `"If you take the centre, I can reinforce both slopes. If you refine, I can empty the reserve stores into your hands." He raises one hand toward the waiting runners. "Choose."`,
              },
            ],
          },
          {
            condition: 'realm < bodyForging',
            children: [
              {
                kind: 'text',
                text: 'Jia looks from you to the oncoming wave and back, rubbing the side of his jaw.',
              },
              {
                kind: 'speech',
                character: astronomerJia.name,
                text: `"The formation line is behind the second pillar. Keep yourself inside it and do not advance under any circumstances."`,
              },
            ],
          },
          {
            condition: 'realm == bodyForging',
            children: [
              {
                kind: 'text',
                text: 'Jia runs a quick eye over you, taking your measure before his face settles on anything.',
              },
              {
                kind: 'speech',
                character: astronomerJia.name,
                text: `"These are Meridian Opening beasts. They move differently to what you've faced before. Watch the large ones breaking away from the Star Draped Peak slope, and keep your left open. The packs on the ridge will try to fold around you."`,
              },
            ],
          },
          {
            condition: 'realm == qiCondensation',
            children: [
              {
                kind: 'text',
                text: 'Jia stops mid-sentence, his gaze pulling off the beast line and settling on you.',
              },
              {
                kind: 'speech',
                character: astronomerJia.name,
                text: `"Glad you came. I was calculating the probability of a difficult afternoon." He gestures toward the front of the line. "Stand wherever you like."`,
              },
            ],
          },
          {
            condition: 'realm >= coreFormation',
            children: [
              {
                kind: 'text',
                text: 'Jia goes entirely still, and it takes him a visible moment to find his next sentence, during which his eyes stay on you with an expression that was not there before.',
              },
              {
                kind: 'speech',
                character: astronomerJia.name,
                pose: 'weary',
                text: `"I've been holding this wall for most of my life." His voice is quieter than usual. "Take whatever position you want. I mean that entirely."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `End the beast wave in a single strike.`,
            condition: {
              kind: 'realm',
              realm: 'lifeFlourishing',
            },
            showCondition: 'realm >= lifeFlourishing',
            children: [
              {
                kind: 'text',
                text: 'You step onto the observatory wall and raise one hand over the approaching horde. Qi floods down your arm, heavy enough to make every brass fitting behind you ring. You sweep your hand across the mountain. The strike tears through the central ranks, crosses both slopes, and overtakes the beasts still spilling over the distant ridge. Flesh bursts. Wings crumple. Bodies are driven into the stone hard enough to split it. In a single sweep, you kill every beast in the wave.',
              },
              {
                kind: 'speech',
                character: astronomerJia.name,
                pose: 'worried',
                text: `Jia grips a brass instrument rail hard enough to bend it. He searches the central approach, then each slope, while the needles hammer against their stops. "All batteries, stand down!" He seizes the signal rope and the all-clear bell booms above the terraces. "The entire wave is dead. Yes, all of it!" He turns to you, one hand still locked around the warped brass. "Senior... that was one strike."`,
              },
              {
                kind: 'text',
                text: 'The dust thins from the ridge downward. Every path is buried beneath motionless beasts. No shapes break from the heaps, no wings rise above them, and no calls answer from either slope. The warning gongs stop. Their echoes fade across the mountain, leaving crowds of cultivators standing in an unbroken line with their techniques still prepared. Formation crews pull charged spirit stones from the firing housings. Healers close their medicine cases and stack unused stretchers against the wall.',
              },
              { kind: 'pose', character: astronomerJia.name, pose: 'smiling' },
              {
                kind: 'text',
                text: 'You descend with the first survey crew. Dust coats your tongue and settles grey across your sleeves. The central approach is carpeted with beasts pressed deep into fractured stone. Farther up the slopes, collectors plant numbered flags among intact horns, scales, and cores. Pack mules are already picking their way down from the storehouses.',
              },
              {
                kind: 'speech',
                character: astronomerJia.name,
                text: `Jia catches up beside the first unopened rack of formation stones. "The defenses consumed less than one volley." He knocks his knuckles against the sealed wooden cases. "I can keep the sky mirrors heated through winter, replace the western lens, and still have enough left to pay the collection crews."`,
              },
              {
                kind: 'text',
                text: 'At the wall, the quartermaster opens the reward chest without removing any of the casualty payments set beside it. The remaining pouches are counted back into the observatory stores. Behind the table, defenders file past you on their way down to the field. Each stops, presses fist to palm, and leaves space for the next.',
              },
              {
                kind: 'speech',
                character: astronomerJia.name,
                pose: 'offering',
                text: `Jia sets your pouch in your hand and glances toward the open observatory dome. "We lose this night every year." Starlight catches on the exposed rim above you. "Not this one. Thank you again, Senior. I hope to see you next year."`,
              },
              {
                kind: 'reputation',
                amount: '1',
                name: fallingStarObservatoryName,
                max: 'exalted',
              },
              {
                kind: 'money',
                amount: '' + getNumericReward(3000, 'meridianOpening', 'Late'),
              },
              ...beastWavesTrophySteps,
            ],
          },
          {
            text: 'Nod, and turn yourself to prepare for the fight.',
            children: [
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: 'realm >= lifeFlourishing',
                    children: [
                      {
                        kind: 'text',
                        text: 'Jia strikes out the three central columns. Runners carry the new orders down the terraces, and the cultivators ahead of you divide between the eastern and western slopes.',
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: 'realm < bodyForging',
                    children: [
                      {
                        kind: 'speech',
                        character: astronomerJia.name,
                        pose: 'stern',
                        text: `"Keep to the line. That is not a suggestion."`,
                      },
                    ],
                  },
                  {
                    condition: 'realm >= coreFormation',
                    children: [
                      {
                        kind: 'speech',
                        character: astronomerJia.name,
                        pose: 'pointing',
                        text: `"Then take the front." He steps aside.`,
                      },
                    ],
                  },
                  {
                    condition: 'realm >= bodyForging',
                    children: [
                      {
                        kind: 'speech',
                        character: astronomerJia.name,
                        pose: 'smiling',
                        text: `"Always ready for a fight, aren't you? Well, you're in luck. Here they come."`,
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'combat',
                enemies: [xuanBian, xuanBian, xuanBian, fuyun, quijian, alpha(fuyun)],
                victory: [
                  {
                    kind: 'conditional',
                    branches: [
                      {
                        condition: 'realm >= lifeFlourishing',
                        children: [
                          {
                            kind: 'text',
                            text: 'Your stretch of ground lies buried beneath beasts while both flanks still hold. High on the terraces, crews keep the observatory instruments uncovered. Every formation that would have guarded the central approach is still working on the outer slopes.',
                          },
                        ],
                      },
                      {
                        condition: 'realm < meridianOpening',
                        children: [
                          {
                            kind: 'text',
                            text: "The last beast drops and you are still standing, in defiance of your lower realm. The main force finishes the stragglers and the cultivators return to the observatory in a cluster of quiet relief. At the gates, your portion of the reward is the same as everyone else's, but Jia holds your gaze when it changes hands, his eyes glowing with respect.",
                          },
                        ],
                      },
                      {
                        condition: 'realm == meridianOpening',
                        children: [
                          {
                            kind: 'text',
                            text: 'When the last of your foes fall, the wave is already breaking. The combined cultivators drive the stragglers back and return to the observatory in good spirits. By the time rewards are distributed at the gates, your name has come up in the accounts of the fighting more than once.',
                          },
                        ],
                      },
                      {
                        condition: 'realm >= qiCondensation',
                        children: [
                          {
                            kind: 'text',
                            text: 'The wave collapses at your position before it collapses anywhere else. The other cultivators reassemble at the observatory gates with something like disbelief still on their faces, and most of what is being traded in stories concerns your end of the field.',
                          },
                        ],
                      },
                    ],
                  },
                  {
                    kind: 'reputation',
                    amount: '1',
                    name: fallingStarObservatoryName,
                    max: 'exalted',
                  },
                  {
                    kind: 'flag',
                    flag: fallingStarObservatoryBeastWaveSuccesses,
                    value: `${fallingStarObservatoryBeastWaveSuccesses} + 1`,
                    global: true,
                  },
                  {
                    kind: 'money',
                    amount: '' + getNumericReward(3000, 'meridianOpening', 'Late'),
                  },
                  ...beastWavesTrophySteps,
                  {
                    kind: 'text',
                    text: 'Pocketing the rewards, and accepting the heapings of praise, you promise to return to help with the wave next year.',
                  },
                ],
                defeat: [
                  {
                    kind: 'conditional',
                    branches: [
                      {
                        condition: 'realm < meridianOpening',
                        children: [
                          {
                            kind: 'text',
                            text: 'The numbers close in and someone hauls you clear before the line breaks over you, the world going dark as they drag you back toward the gates.',
                          },
                        ],
                      },
                      {
                        condition: 'realm == meridianOpening',
                        children: [
                          {
                            kind: 'text',
                            text: 'The horde finally overwhelms you and you are only barely saved by another cultivator, the world fading to black as you are pulled away from the fray.',
                          },
                        ],
                      },
                      {
                        condition: 'realm >= qiCondensation',
                        children: [
                          {
                            kind: 'text',
                            text: 'Something goes wrong in a way it should not at your level, and you are on the ground before you have accounted for it. Someone drags you clear before you can recover.',
                          },
                        ],
                      },
                    ],
                  },
                  {
                    kind: 'text',
                    text: 'You wake up a day later in a bed at the Healers, the wave having been beaten back whilst you were unconscious. A small pouch of spirit stones sits beside you, but its size is pitiful in comparison to what you could have earned.',
                  },
                  {
                    kind: 'money',
                    amount: '' + getNumericReward(300, 'meridianOpening', 'Late'),
                  },
                  {
                    kind: 'text',
                    text: 'Pocketing the rewards, you vow to yourself to do better next year.',
                  },
                ],
              },
            ],
          },
          {
            text: `Pulling your furnace out, you prepare an area for yourself.`,
            children: [
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: 'realm >= lifeFlourishing',
                    children: [
                      { kind: 'pose', character: astronomerJia.name, pose: 'stern' },
                      {
                        kind: 'text',
                        text: 'Jia sweeps the reserve-store seals into a tray and sets it beside your furnace. The observatory alchemists shoulder their own cases and descend toward the two slopes.',
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: 'realm >= coreFormation',
                    children: [
                      {
                        kind: 'speech',
                        character: astronomerJia.name,
                        pose: 'smiling',
                        text: `"Then we'll have the best-supplied front line we've had in years." He turns back to the wave, something easier in the set of his shoulders.`,
                      },
                    ],
                  },
                  {
                    condition: 'realm < coreFormation',
                    children: [
                      {
                        kind: 'speech',
                        character: astronomerJia.name,
                        pose: 'smiling',
                        text: `"Interesting! I may have to visit you later for pills myself."`,
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'crafting',
                recipe: recuperationPillRecipeMeridianOpening.name,
                basic: [
                  {
                    kind: 'text',
                    text: `Your furnace opens, and a rush of air flows in to cool the results. Well crafted Recuperation pills. Setting them aside on a prepared tray, you begin work on a few more sets, the more the better.`,
                  },
                  {
                    kind: 'flag',
                    flag: craftSuccesses,
                    value: `${craftSuccesses} + 1`,
                    global: false,
                  },
                ],
                perfect: [
                  { kind: 'addRecipe', recipe: recuperationPillRecipeMeridianOpening.name },
                  {
                    kind: 'text',
                    text: `Your furnace opens and releases a cloud of steam. The still hot to touch pills are perfect in all regards. Beautifully crafted Recuperation pills. Setting them aside on a prepared tray, you begin work on a few more sets, every additional pill counts.`,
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
                    text: `With a sharp crack, and an explosive boom, you open your furnace to find nothing but ash. Try as you might, you cannot seem to finish forming any pills.`,
                  },
                ],
              },
              {
                kind: 'text',
                text: `Your first round of crafting completed, you assess the situation around the observatory. Luckily, due to the resources here coveted by the Nine Mountain sect a sizable force is always present yearly.`,
              },
              { kind: 'pose', character: astronomerJia.name, pose: 'worried' },
              {
                kind: 'text',
                text: `Watching as fellow disciples and free cultivators return injured, or worse, dead, it reminds you to refocus and continue your work.`,
              },
              {
                kind: 'crafting',
                recipe: healingPillRecipeII.name,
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
                  { kind: 'addRecipe', recipe: healingPillRecipeII.name },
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
                    text: `An otherworldly roar echoes through the observatory, breaking your focus and resulting in a wild increase in your flame's temperature. Opening the furnace in worry, you find nothing but an ash pile. Try as you might, you just can't seem to form the pills.`,
                  },
                ],
              },
              {
                kind: 'text',
                text: `With your second round of crafting over, you turn to find a group has assembled around you, meditating and occasionally consuming pills from the supplied stores. One member of the group grabs a final pill, consumes it and dashes off to return to the battle.`,
              },
              {
                kind: 'text',
                text: `Watching another dashing back into the fray bolsters your resolve, and you continue with your crafting efforts.`,
              },
              {
                kind: 'crafting',
                recipe: regenPillRecipeII.name,
                basic: [
                  {
                    kind: 'text',
                    text: `Carefully removing the lid to your furnace, you reveal a set of Regneration pills. After briefly examining them, you place them to your side on a prepared tray. Refocusing, you begin a few more attempts, hoping to help thin the crowd of injured surrounding you.`,
                  },
                  {
                    kind: 'flag',
                    flag: craftSuccesses,
                    value: `${craftSuccesses} + 1`,
                    global: false,
                  },
                ],
                perfect: [
                  { kind: 'addRecipe', recipe: regenPillRecipeII.name },
                  {
                    kind: 'text',
                    text: `Expertly and smoothly decreasing and lowering the flame from the furnace, you lean forward to examine your results. A set of perfectly round and aromatic Regeneration pills. After ensuring you aren't mistaken, you place them to your side on a prepared tray and begin a few more rounds of refining. With a few more sets like that, the medicinal effectiveness should help many more people.`,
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
                    text: `The constant movement of cultivators around you is enough to briefly lapse your concentration. Fearing the worst, you open your furnace to nothing but ash.`,
                  },
                ],
              },
              {
                kind: 'text',
                text: `With your final attempts wrapping up, you hear the fighting has ceased. The beast wave repelled, you turn your attention to assist anyone who was injured.`,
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
                            condition: 'realm < meridianOpening',
                            children: [
                              { kind: 'pose', character: astronomerJia.name, pose: 'smiling' },
                              {
                                kind: 'text',
                                text: 'With the calm returning to the mountaintop, word of your contribution to the pill stores has spread quietly through the returning fighters. Those who took them seek you out without fanfare, one at a time, bowing their heads in respect at your skill. You step forward when the rewards are distributed.',
                              },
                            ],
                          },
                          {
                            condition: 'realm == meridianOpening',
                            children: [
                              { kind: 'pose', character: astronomerJia.name, pose: 'smiling' },
                              {
                                kind: 'text',
                                text: 'With the calm returning to the mountaintop, the pills you contributed are spoken of well by the fighters who used them. When rewards are distributed at the gates, your portion reflects what they said.',
                              },
                            ],
                          },
                          {
                            condition: 'realm >= qiCondensation',
                            children: [
                              { kind: 'pose', character: astronomerJia.name, pose: 'smiling' },
                              {
                                kind: 'text',
                                text: 'With the calm returning to the mountaintop, the quality of what you produced has drawn specific attention. Jia finds you before the rewards are out, notes in hand, and asks about your process. You collect your portion, and the amount reflects more than a polite acknowledgment.',
                              },
                            ],
                          },
                        ],
                      },
                      ...beastWavesAssistTrophySteps,
                      {
                        kind: 'reputation',
                        amount: '1',
                        name: fallingStarObservatoryName,
                        max: 'exalted',
                      },
                      {
                        kind: 'flag',
                        flag: fallingStarObservatoryBeastWaveSuccesses,
                        value: `${fallingStarObservatoryBeastWaveSuccesses} + 1`,
                        global: true,
                      },
                      {
                        kind: 'addMultipleItem',
                        items: [
                          {
                            item: recuperationPillMap.meridianOpening,
                            amount: `8`,
                          },
                          {
                            item: healingPillPlusMap.meridianOpening,
                            amount: `6`,
                          },
                          {
                            item: regenPillPlusMap.meridianOpening,
                            amount: `9`,
                          },
                        ],
                      },
                      {
                        kind: 'money',
                        amount: '' + getNumericReward(4000, 'meridianOpening', 'Late'),
                      },
                      {
                        kind: 'text',
                        text: 'Pocketing the rewards, and accepting the waves of praise from those you helped, you promise to return for the wave next year.',
                      },
                    ],
                  },
                  {
                    condition: `${craftSuccesses} >= 3`,
                    children: [
                      { kind: 'pose', character: astronomerJia.name, pose: 'smiling' },
                      {
                        kind: 'text',
                        text: `With a calm returning to the mountaintop, stories are swapped back and forth, many of them revolving around your own exploits. Your contribution to the pill stores were of great help to those waiting for healing. Embarrassed but pleased, you notice rewards being divvied out, so you step forward for your portion.`,
                      },
                      {
                        kind: 'reputation',
                        amount: '1',
                        name: fallingStarObservatoryName,
                        max: 'exalted',
                      },
                      {
                        kind: 'flag',
                        flag: fallingStarObservatoryBeastWaveSuccesses,
                        value: `${fallingStarObservatoryBeastWaveSuccesses} + 1`,
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '' + getNumericReward(2000, 'meridianOpening', 'Late'),
                      },
                      {
                        kind: 'text',
                        text: 'Pocketing the rewards, and accepting the praise from those you helped, you promise to return for the wave next year.',
                      },
                    ],
                  },
                  {
                    condition: `${craftSuccesses} < 3`,
                    children: [
                      { kind: 'pose', character: astronomerJia.name, pose: 'stern' },
                      {
                        kind: 'text',
                        text: `After word spreads of your 'assistance', your evaluated reward is sent to you. A small pouch of spirit stones arrives, but its size is pitiful in comparison to what you could have earned.`,
                      },
                      {
                        kind: 'money',
                        amount: '' + getNumericReward(400, 'meridianOpening', 'Late'),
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
                encounter: `beastWave:${fallingStarObservatoryName}`,
                title: 'Beast Wave Defence',
                realm: 'meridianOpening',
                realmMode: 'fixed',
                setup: {
                  location: fallingStarObservatoryName,
                  arena: 'observatoryFloor',
                  capacity: 9,
                  allies: beastWaveDefenders('meridianOpening'),
                  enemyEntry: 'farEdge',
                  enemies: Array.from(
                    { length: 8 },
                    (_, index) => waveEnemies[index % waveEnemies.length],
                  ),
                  waves: [
                    ...Array.from({ length: 6 }, (_, group) => ({
                      delay: (group + 1) * 15,
                      enemiesBelow: 4,
                      units: Array.from(
                        { length: 8 },
                        (_, index) => waveEnemies[((group + 1) * 8 + index) % waveEnemies.length],
                      ),
                    })),
                    { delay: 105, enemiesBelow: 4, units: waveAlphas },
                  ],
                },
                victory: [
                  {
                    kind: 'reputation',
                    amount: '1',
                    name: fallingStarObservatoryName,
                    max: 'exalted',
                  },
                  {
                    kind: 'flag',
                    flag: fallingStarObservatoryBeastWaveSuccesses,
                    value: `${fallingStarObservatoryBeastWaveSuccesses} + 1`,
                    global: true,
                  },
                  {
                    kind: 'money',
                    amount: String(getNumericReward(3000, 'meridianOpening', 'Late') * 5),
                  },
                  {
                    kind: 'addItem',
                    item: { name: starwatchRelayLens.name },
                    amount: '1',
                    condition: `${itemFlag(starwatchRelayLens.name)} + storage_${itemFlag(starwatchRelayLens.name)} == 0`,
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
