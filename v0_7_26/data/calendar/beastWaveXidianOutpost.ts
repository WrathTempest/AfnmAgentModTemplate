import { battleEnemyAttributes } from '../../battle/enemyBalance';
import { battleInstructionComplete } from '../../battle/progressionFlags';
import { createBattleEnemy } from '../battles/sectBattleMonsters';
import { sectMonsterLoadouts } from '../battleArts/monster/sectMonsterLoadouts';
import { tr } from '../../util/translation';
import { beastWaveDefenders } from '../../battle/beastWaveDefenders';
import { itemFlag } from '../../util/flag';
import { outpostSignalLantern } from '../items/battleTreasures/outpostSignalLantern';
import { CalendarEvent } from '../../types/calendar';
import { alpha } from '../../util/alphaBuff';
import { getNumericReward } from '../../util/getNumericReward';
import { ziLiang } from '../characters/ziLiang/ziLiang';
import { xidianOutpostBeastWaveSuccesses } from '../flags/monthFlags';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { healingPillPlusMap } from '../items/pills/combatPills/healingPill';
import { recuperationPillMap } from '../items/pills/recuperationPill';
import { regenPillPlusMap } from '../items/pills/combatPills/regenPill';
import { healingPillRecipeBodyForging } from '../items/recipes/pill/healingPillRecipe';
import { recuperationPillRecipeBodyForging } from '../items/recipes/pill/recuperationPillRecipe';
import { regenPillRecipeI } from '../items/recipes/pill/regenPillRecipe';
import { xiDianOutpostName } from '../locations/locationNames';
import { gorashi } from '../monsters/bodyForging/gorashi';
import { ratascar } from '../monsters/bodyForging/ratascar';
import { ziLiangIntroComplete } from '../quests/questFlags';
import { beastWavesAssistTrophySteps } from './beastWaveAssistTrophySteps';
import { beastWavesTrophySteps } from './beastWavesTrophySteps';

const craftSuccesses = `craftSuccesses`;

const baseStats = battleEnemyAttributes('bodyForging', { difficulty: 'easy' });
const waveStats = {
  ...baseStats,
  maxhp: Math.round(baseStats.maxhp * 0.65 * 1.1),
  power: Math.round(baseStats.power * 0.5 * 1.1),
  maxbarrier: Math.round(baseStats.maxbarrier * 0.5 * 1.1),
};
const waveEnemies = [
  createBattleEnemy(ratascar, sectMonsterLoadouts.ratascar, { difficulty: 'easy' }),
  createBattleEnemy(ratascar, sectMonsterLoadouts.ratascar, { difficulty: 'easy' }),
  createBattleEnemy(gorashi, sectMonsterLoadouts.gorashi, { difficulty: 'easy' }),
  createBattleEnemy(gorashi, sectMonsterLoadouts.gorashi, { difficulty: 'easy' }),
  createBattleEnemy(alpha(ratascar), sectMonsterLoadouts.ratascar, { difficulty: 'easy' }),
  createBattleEnemy(alpha(gorashi), sectMonsterLoadouts.gorashi, { difficulty: 'easy' }),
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

export const beastWaveXidianOutpost: CalendarEvent = {
  name: 'Beast Wave',
  condition: '1',
  year: 1066,
  month: 11,
  realm: 'bodyForging',
  event: {
    location: xiDianOutpostName,
    steps: [
      {
        kind: 'conditional',
        branches: [
          {
            condition: `${xidianOutpostBeastWaveSuccesses} > 0`,
            children: [
              {
                kind: 'text',
                text: 'The outpost gates are still open when you arrive, and every hand inside is preparing for the beast wave. Traders drag canvas awnings from their frames and lash the cloth over supply carts, while guards roll barrels of water beneath the walls. Someone on the parapet shouts your name, and the call runs down the wall as the defenders turn to look.',
              },
            ],
          },
          {
            condition: '1',
            children: [
              {
                kind: 'text',
                text: 'The outpost gates are still open when you arrive, and every hand inside is preparing for the beast wave. Traders drag canvas awnings from their frames and lash the cloth over supply carts, while guards roll barrels of water beneath the walls. Wandering cultivators crowd the parapet beside caravan escorts who still have road dust on their boots. The defence captain hands out weapons and points each arrival toward a strip of wall.',
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: 'Beyond the ditch, ratascars and gorashi pour around thorn scrub, bunching together where the ground narrows and spreading out again wherever it opens. Their feet strike the packed earth hard enough to shake dust from the wall beneath you.',
      },
      {
        kind: 'conditional',
        branches: [
          {
            condition: `${ziLiangIntroComplete} == 1`,
            children: [
              {
                kind: 'speech',
                character: ziLiang.name,
                text: `Zi Liang moves along the parapet, checking shield straps as a caravan guard follows with a box of spare talismans. He stops at your position and points toward the road. "Good, you're here. The traders are moving the last carts inside. We hold until the gate shuts, then we drive the beasts back from the wall."`,
              },
            ],
          },
          {
            condition: '1',
            children: [],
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
                text: 'The outpost commander holds two bronze company markers above the wall map. One place waits on the eastern road. The other waits beside the field infirmary. Every runner at the table is looking at you.',
              },
            ],
          },
          {
            condition: 'realm < bodyForging',
            children: [
              {
                kind: 'text',
                text: 'The cultivator to your right clocks your cultivation and says something sideways to the man beside him, neither of them bothering to keep it quiet. The man on the left shifts his stance wider, putting more of himself between you and the horde.',
              },
            ],
          },
          {
            condition: 'realm == meridianOpening',
            children: [
              {
                kind: 'text',
                text: 'A cultivator at the front pauses, looks back at you, and steps a half-pace to the left without speaking. He faces forward again, and the gap stays open.',
              },
            ],
          },
          {
            condition: 'realm >= qiCondensation',
            children: [
              {
                kind: 'text',
                text: 'A quiet adjustment ripples down the wall line as cultivators shift left and right, clearing space around you without conferring. The best position at the front sits open, and no one moves to take it.',
              },
            ],
          },
        ],
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `Crush the wave beyond the outpost.`,
            condition: {
              kind: 'realm',
              realm: 'lifeFlourishing',
            },
            showCondition: 'realm >= lifeFlourishing',
            children: [
              {
                kind: 'text',
                text: 'You close your fist over the advancing horde. The earth drops beneath every rank at once. Beasts tumble together, filling the fissure with flesh, shell, and snapping bone. You bring your fist down against the parapet. The ground closes over the mass with a crack that shakes dust from every roof in the outpost. The entire wave lies crushed beneath the road.',
              },
              {
                kind: 'text',
                text: 'Dust falls from the watchtower roof onto rows of soldiers who never lifted their weapons. The tremor fades. Men along the wall lean over the stone, following the new seam in the road until it disappears eastward. Behind them, loaded supply packs remain stacked by company, enough for a month in the field.',
              },
              {
                kind: 'text',
                text: 'The commander clears the defense map with his forearm and turns it over. On the blank wood, he draws a line six miles east of the outpost. The bronze companies go onto the new line. Signal flags change above the gate, and soldiers who had expected to hold the walls march out with survey stakes and watchtower timbers.',
              },
              {
                kind: 'speech',
                character: genericMaleCultivator.name,
                text: `He plants the last marker beside a cluster of homesteads that had sat beyond the outpost patrols. "Those farms have spent three generations on the wrong side of this wall." His finger follows the fresh line. "The wave is under our road, and my companies have a month of provisions on their backs. We move the frontier today."`,
              },
              {
                kind: 'reputation',
                amount: '1',
                name: xiDianOutpostName,
                max: 'exalted',
              },
              {
                kind: 'money',
                amount: '' + getNumericReward(3000, 'bodyForging', 'Early'),
              },
              ...beastWavesTrophySteps,
            ],
          },
          {
            text: `Steel yourself to confront the beasts in battle.`,
            children: [
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: 'realm >= lifeFlourishing',
                    children: [
                      {
                        kind: 'text',
                        text: 'The commander sets both markers on the eastern road. Two companies file down from the battlements, leaving you alone above the gate as they march toward the scattered homesteads.',
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'text',
                text: 'A cultivator to your side lets out a cry of challenge, and leaps forward to enter the fray. Then, the rest of you charge along behind them, and crash into the horde.',
              },
              {
                kind: 'combat',
                enemies: [ratascar, ratascar, gorashi, gorashi, alpha(ratascar), alpha(gorashi)],
                victory: [
                  {
                    kind: 'conditional',
                    branches: [
                      {
                        condition: 'realm >= lifeFlourishing',
                        children: [
                          {
                            kind: 'text',
                            text: 'The gate crew sounds the all-clear while dust still hangs over the road. Supply wagons roll through the open doors, and the two companies sent east return with farmers riding among their packs. No one is carried.',
                          },
                        ],
                      },
                      {
                        condition: 'realm < bodyForging',
                        children: [
                          {
                            kind: 'text',
                            text: 'The last beast drops and you are still standing. The combined force finishes the stragglers and returns to the outpost, and at the gates, no one draws attention to the fact that you should not have been able to manage that.',
                          },
                        ],
                      },
                      {
                        condition: 'realm == bodyForging',
                        children: [
                          {
                            kind: 'text',
                            text: 'When the last of your foes fall, the wave is already breaking. The combined cultivators push the stragglers back and return to the outpost. Stories are swapped at the gates, and yours features in more than a few of them.',
                          },
                        ],
                      },
                      {
                        condition: 'realm >= meridianOpening',
                        children: [
                          {
                            kind: 'text',
                            text: 'The fighting at your position ends before it ends anywhere else on the wall, and the contrast is visible to everyone still fighting. By the time the outpost reassembles at the gates, the accounts of the day are already focused on one section of the wall.',
                          },
                        ],
                      },
                    ],
                  },
                  {
                    kind: 'reputation',
                    amount: '1',
                    name: xiDianOutpostName,
                    max: 'exalted',
                  },
                  {
                    kind: 'flag',
                    flag: xidianOutpostBeastWaveSuccesses,
                    value: `${xidianOutpostBeastWaveSuccesses} + 1`,
                    global: true,
                  },
                  {
                    kind: 'money',
                    amount: '' + getNumericReward(3000, 'bodyForging', 'Early'),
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
                        condition: 'realm < bodyForging',
                        children: [
                          {
                            kind: 'text',
                            text: 'The numbers close in and someone pulls you back through the line before the worst of it lands. The world goes dark on the way to the healers.',
                          },
                        ],
                      },
                      {
                        condition: 'realm == bodyForging',
                        children: [
                          {
                            kind: 'text',
                            text: 'The horde finally overwhelms you and you are only barely saved by another cultivator, the world fading to black as you are pulled away from the fray.',
                          },
                        ],
                      },
                      {
                        condition: 'realm >= meridianOpening',
                        children: [
                          {
                            kind: 'text',
                            text: 'Body Forging beasts should not have put you down. Someone has you by the collar and is moving before you register the ground coming up.',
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
                    amount: '' + getNumericReward(300, 'bodyForging', 'Early'),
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
            text: `Prepare your furnace and pills to tend to the injured defense force.`,
            children: [
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: 'realm >= lifeFlourishing',
                    children: [
                      {
                        kind: 'text',
                        text: `The commander places one marker at the eastern road and the other at the gate. Quartermasters carry the outpost's locked medicine chests to your table, then leave the infirmary aisle clear around you.`,
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'text',
                text: `As you stoke your flame, you hear the booming sounds of the cultivators roaring together, leaping into battle. You focus your attention, those warriors won't last without this small team of crafters providing them aid when they return.`,
              },
              {
                kind: 'crafting',
                recipe: recuperationPillRecipeBodyForging.name,
                basic: [
                  {
                    kind: 'text',
                    text: `Your furnace opens, and a rush of air flows in to cool the results. Well crafted Recuperation pills. Setting them aside on a prepared tray, you begin work on a few more sets, hoping to help as many as you can.`,
                  },
                  {
                    kind: 'flag',
                    flag: craftSuccesses,
                    value: `${craftSuccesses} + 1`,
                    global: false,
                  },
                ],
                perfect: [
                  { kind: 'addRecipe', recipe: recuperationPillRecipeBodyForging.name },
                  {
                    kind: 'text',
                    text: `Your furnace opens and releases a cloud of steam. The still hot to touch pills are perfect in all regards. Beautifully crafted Recuperation pills. Setting them aside on a prepared tray, you begin work on a few more sets, hoping to help as many as you can.`,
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
                text: `With your first crafting attempts completed, you see the first wave of returners from the battlefield. Some are injured and some unconscious. An even smaller portion you can tell were lucky to have even made it back to the walls at all.`,
              },
              {
                kind: 'text',
                text: `With another shout bringing back your attention, you refocus your flame and continue crafting.`,
              },
              {
                kind: 'crafting',
                recipe: healingPillRecipeBodyForging.name,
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
                  { kind: 'addRecipe', recipe: healingPillRecipeBodyForging.name },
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
                text: `As your second round of crafting ends, your attention once again wanders. You notice the noise outside the walls has decreased by more than half, but the area around your group of crafters has become an impromptu healing center. The array of injured take up much of the possible walking space.`,
              },
              {
                kind: 'text',
                text: `With one recipe left, you begin the draining task of crafting one final set of pills for those who will make it back to use them.`,
              },
              {
                kind: 'crafting',
                recipe: regenPillRecipeI.name,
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
                  { kind: 'addRecipe', recipe: regenPillRecipeI.name },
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
                    text: `With the groans, screams, and crying surrounding you ever increasing in frequency and volume, you cannot focus as you normally would. Expecting the worst, you open your furnace to nothing but a pile of ash.`,
                  },
                ],
              },
              {
                kind: 'text',
                text: `With your final crafts complete, you look around to find many people bustling around attending to all the injured. The noises past the wall have ceased, the beast wave repelled. Standing up yourself, you move to start attending to those near you.`,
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
                            condition: 'realm < bodyForging',
                            children: [
                              {
                                kind: 'text',
                                text: `After word gets around of who stocked those trays and what cultivation level they were working from, several of the fighters look your way with clear surprise. Your assistance is evaluated, and a heaping bag of spirit stones is sent to you.`,
                              },
                            ],
                          },
                          {
                            condition: 'realm == bodyForging',
                            children: [
                              {
                                kind: 'text',
                                text: `After word spreads of the pills you distributed during the fighting and their effects, countless fighters have an appreciative look when turning to you. Your assistance is evaluated, and a heaping bag of spirit stones is sent to you.`,
                              },
                            ],
                          },
                          {
                            condition: 'realm >= meridianOpening',
                            children: [
                              {
                                kind: 'text',
                                text: `When the accounting is done, the talk has turned to you: a cultivator of your rank spending the wave at a furnace rather than on the field. The fighters who consumed your pills have opinions on that choice. Your assistance is evaluated, and a heaping bag of spirit stones is sent to you.`,
                              },
                            ],
                          },
                        ],
                      },
                      ...beastWavesAssistTrophySteps,
                      {
                        kind: 'reputation',
                        amount: '1',
                        name: xiDianOutpostName,
                        max: 'exalted',
                      },
                      {
                        kind: 'flag',
                        flag: xidianOutpostBeastWaveSuccesses,
                        value: `${xidianOutpostBeastWaveSuccesses} + 1`,
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '' + getNumericReward(4000, 'bodyForging', 'Early'),
                      },
                      {
                        kind: 'addMultipleItem',
                        items: [
                          {
                            item: recuperationPillMap.bodyForging,
                            amount: `8`,
                          },
                          {
                            item: healingPillPlusMap.bodyForging,
                            amount: `6`,
                          },
                          {
                            item: regenPillPlusMap.bodyForging,
                            amount: `9`,
                          },
                        ],
                      },
                      {
                        kind: 'text',
                        text: 'Pocketing the rewards and excess pills, and accepting the waves of praise from those you helped, you promise to return for the wave next year.',
                      },
                    ],
                  },
                  {
                    condition: `${craftSuccesses} >= 3`,
                    children: [
                      {
                        kind: 'text',
                        text: `After word spreads of the pills you distributed during the fighting, many fighters have an appreciative look when turning to you. Your assistance is evaluated, and a reward is sent to you. A full bag of spirit stones, hefty and equal to the efforts expended.`,
                      },
                      {
                        kind: 'reputation',
                        amount: '1',
                        name: xiDianOutpostName,
                        max: 'exalted',
                      },
                      {
                        kind: 'flag',
                        flag: xidianOutpostBeastWaveSuccesses,
                        value: `${xidianOutpostBeastWaveSuccesses} + 1`,
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '' + getNumericReward(2000, 'bodyForging', 'Early'),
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
                      {
                        kind: 'text',
                        text: `After word spreads of your 'assistance', your evaluated reward is sent to you. A small pouch of spirit stones arrives, but its size is pitiful in comparison to what you could have earned.`,
                      },
                      {
                        kind: 'money',
                        amount: '' + getNumericReward(400, 'bodyForging', 'Early'),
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
                encounter: `beastWave:${xiDianOutpostName}`,
                title: 'Beast Wave Defence',
                realm: 'bodyForging',
                realmMode: 'fixed',
                setup: {
                  location: xiDianOutpostName,
                  arena: 'outpostYard',
                  capacity: 9,
                  allies: beastWaveDefenders('bodyForging'),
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
                  { kind: 'reputation', amount: '1', name: xiDianOutpostName, max: 'exalted' },
                  {
                    kind: 'flag',
                    flag: xidianOutpostBeastWaveSuccesses,
                    value: `${xidianOutpostBeastWaveSuccesses} + 1`,
                    global: true,
                  },
                  {
                    kind: 'money',
                    amount: String(getNumericReward(3000, 'bodyForging', 'Early') * 5),
                  },
                  {
                    kind: 'addItem',
                    item: { name: outpostSignalLantern.name },
                    amount: '1',
                    condition: `${itemFlag(outpostSignalLantern.name)} + storage_${itemFlag(outpostSignalLantern.name)} == 0`,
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
