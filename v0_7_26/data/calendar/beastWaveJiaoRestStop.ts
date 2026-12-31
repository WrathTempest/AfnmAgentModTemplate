import { battleEnemyAttributes } from '../../battle/enemyBalance';
import { battleInstructionComplete } from '../../battle/progressionFlags';
import { createBattleEnemy } from '../battles/sectBattleMonsters';
import { sectMonsterLoadouts } from '../battleArts/monster/sectMonsterLoadouts';
import { tr } from '../../util/translation';
import { beastWaveDefenders } from '../../battle/beastWaveDefenders';
import { itemFlag } from '../../util/flag';
import { wayfarersRainJar } from '../items/battleTreasures/wayfarersRainJar';
import { CalendarEvent } from '../../types/calendar';
import { alpha } from '../../util/alphaBuff';
import { getNumericReward } from '../../util/getNumericReward';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { healingPillPlusMap } from '../items/pills/combatPills/healingPill';
import { recuperationPillMap } from '../items/pills/recuperationPill';
import { regenPillPlusMap } from '../items/pills/combatPills/regenPill';
import { healingPillRecipeIII } from '../items/recipes/pill/healingPillRecipe';
import { recuperationPillRecipeIII } from '../items/recipes/pill/recuperationPillRecipe';
import { regenPillRecipeIII } from '../items/recipes/pill/regenPillRecipe';
import { jiaoRestStopName } from '../locations/locationNames';
import { caojing } from '../monsters/qiCondensation/caojing';
import { geziKite } from '../monsters/qiCondensation/geziKite';
import { maLingzhuLord } from '../monsters/qiCondensation/malingzhuLord';
import { yingKite } from '../monsters/qiCondensation/yingKite';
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
  createBattleEnemy(maLingzhuLord, sectMonsterLoadouts.maLingzhu, { difficulty: 'easy' }),
  createBattleEnemy(maLingzhuLord, sectMonsterLoadouts.maLingzhu, { difficulty: 'easy' }),
  createBattleEnemy(caojing, sectMonsterLoadouts.caojing, { difficulty: 'easy' }),
  createBattleEnemy(alpha(yingKite), sectMonsterLoadouts.geziKite, { difficulty: 'easy' }),
  createBattleEnemy(alpha(geziKite), sectMonsterLoadouts.geziKite, { difficulty: 'easy' }),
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

export const beastWaveJiaoRestStop: CalendarEvent = {
  name: 'Beast Wave',
  condition: '1',
  year: 1066,
  month: 11,
  realm: 'qiCondensation',
  event: {
    location: jiaoRestStopName,
    steps: [
      {
        kind: 'text',
        text: 'You find yourself standing shoulder to shoulder outside the sheltered buildings on top of the walls of the rest stop, alongside a ragtag assortment of other cultivators. Ahead of you races a vast wave of beasts, bearing down upon the defenders with terrible hunger blazing within their eyes.',
      },
      {
        kind: 'text',
        text: 'For a moment, the field is silent, bar for the crashing of a hundred hundred beast feet against the packed earth.',
      },
      {
        kind: 'conditional',
        branches: [
          {
            condition: 'realm >= lifeFlourishing',
            children: [
              {
                kind: 'text',
                text: 'A cultivator directing the runners cuts himself off when he sees you. Two messengers wait at either shoulder while he looks from you to the western wall and the medicine tables.',
              },
            ],
          },
          {
            condition: 'realm < meridianOpening',
            children: [
              {
                kind: 'text',
                text: 'A man two spots down the line cuts his eye across you and says something to the woman beside him, not quietly. She looks over, checks your cultivation, and the two of them exchange a brief look before she adjusts her footing.',
              },
            ],
          },
          {
            condition: 'realm == meridianOpening',
            children: [
              {
                kind: 'text',
                text: 'The woman to your left senses your cultivation and checks it twice, then angles her shoulder forward, putting the edge of her body between her flank and yours. She makes no comment on it.',
              },
            ],
          },
          {
            condition: 'realm == coreFormation',
            children: [
              {
                kind: 'text',
                text: 'Those nearest you register the difference in cultivation. A man to your right loosens his grip on his weapon, and the tension goes out of the line one set of shoulders at a time.',
              },
            ],
          },
          {
            condition: 'realm >= pillarCreation',
            children: [
              {
                kind: 'text',
                text: 'People pull back from either side of you until you have open ground to your left and right, and no one moves to fill it. A man ten paces down looks at you, then at the wave bearing down on them, and whatever he was braced for has clearly been revised.',
              },
            ],
          },
        ],
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `Sweep the road clear in an instant.`,
            condition: {
              kind: 'realm',
              realm: 'lifeFlourishing',
            },
            showCondition: 'realm >= lifeFlourishing',
            children: [
              {
                kind: 'text',
                text: 'You step onto the parapet and sweep one hand down the northern road. Your qi tears through the first ranks and races on beneath the dust, bursting hide, shell, and bone. The last beasts vanish over the ridge at a charge. Your strike overtakes them on the far side. One final impact trembles through the wall beneath your feet. In a single sweep, you kill the entire wave.',
              },
              {
                kind: 'text',
                text: `Silence holds along the parapet. A spear slips from someone's hand and rings against the stone. Far below, a mule answers the sound with a bray. Another takes it up, then a whole stable. Stable hands spill into the yard and begin pulling the barricades apart without waiting for an order.`,
              },
              {
                kind: 'text',
                text: 'Gate chains rattle through the rest stop. Merchants who had stripped their wagons for barricade timber drag the beams aside and rebuild their axles in the road. Toll clerks reopen their windows. By the time handlers lead the first animals through the gate, three caravans are arguing over which of them reached the cleared road first. Their bells carry north between heaps of dead beasts.',
              },
              {
                kind: 'text',
                text: 'The queue continues through the night. Northbound caravans carry news of your strike toward Shen Henda. Southbound wagons arrive empty and return piled with hides and cores. Rooms meant for wounded cultivators fill with merchants sleeping three to a bed, and the tavern serves the food prepared for the defense until its pots are bare.',
              },
              {
                kind: 'reputation',
                amount: '1',
                name: jiaoRestStopName,
                max: 'exalted',
              },
              {
                kind: 'money',
                amount: '' + getNumericReward(3000, 'qiCondensation', 'Early'),
              },
              ...beastWavesTrophySteps,
            ],
          },
          {
            text: `Steel yourself to fight the beasts.`,
            children: [
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: 'realm >= lifeFlourishing',
                    children: [
                      {
                        kind: 'text',
                        text: 'The cultivator directing the runners sends everyone assigned beside you toward the stables and western wall, leaving the road below you empty to the first barricade.',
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
                enemies: [maLingzhuLord, maLingzhuLord, caojing, alpha(yingKite), alpha(geziKite)],
                victory: [
                  {
                    kind: 'conditional',
                    branches: [
                      {
                        condition: 'realm >= lifeFlourishing',
                        children: [
                          {
                            kind: 'text',
                            text: 'The last beast falls on an empty road. Behind you, the western gate is already open. Caravan hands lead their animals out between intact wagons while the cultivators reassigned from your position carry the wounded in from the wall.',
                          },
                        ],
                      },
                      {
                        condition: 'realm < qiCondensation',
                        children: [
                          {
                            kind: 'text',
                            text: 'When the last of your foes fall, you look about to find the wave already broken. The combined force finishes the stragglers and returns to the rest stop. At the gates, you catch more than a few looks, cultivators reassessing what they thought they saw. Spirit stone rewards are handed out to each of those who fought.',
                          },
                        ],
                      },
                      {
                        condition: 'realm == qiCondensation',
                        children: [
                          {
                            kind: 'text',
                            text: 'When the last of your foes fall, you look about to find nothing left of the beast wave but stragglers. It takes little longer for the combined cultivators to wipe out the remainder, then return to the rest stop in victory. Stories are swapped back and forth, many of them revolving around your own exploits. At the gates, spirit stone rewards are handed out to each of those who fought in the battle.',
                          },
                        ],
                      },
                      {
                        condition: 'realm >= coreFormation',
                        children: [
                          {
                            kind: 'text',
                            text: 'When the last of your foes fall, the fighting at your position has been done long enough that the people around you had time to watch. By the time the rest stop reassembles at the gates, the stories of the day have settled around one section of the field.',
                          },
                        ],
                      },
                    ],
                  },
                  {
                    kind: 'reputation',
                    amount: '1',
                    name: jiaoRestStopName,
                    max: 'exalted',
                  },
                  {
                    kind: 'money',
                    amount: '' + getNumericReward(3000, 'qiCondensation', 'Early'),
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
                        condition: 'realm < qiCondensation',
                        children: [
                          {
                            kind: 'text',
                            text: 'The numbers reach you before you can adjust, and someone drags you clear of the worst of it. The world goes dark on the way to the healers.',
                          },
                        ],
                      },
                      {
                        condition: 'realm == qiCondensation',
                        children: [
                          {
                            kind: 'text',
                            text: 'The horde finally overwhelms you and you are only barely saved by another cultivator, the world fading to black as you are pulled away from the fray.',
                          },
                        ],
                      },
                      {
                        condition: 'realm >= coreFormation',
                        children: [
                          {
                            kind: 'text',
                            text: 'Qi Condensation beasts should not have put you down. Someone pulls you clear, you never see who, and the world drops out before you finish registering the ground.',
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
                    amount: '' + getNumericReward(300, 'qiCondensation', 'Early'),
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
            text: `Prepare your cauldron and a temporary space to refine pills.`,
            children: [
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: 'realm >= lifeFlourishing',
                    children: [
                      {
                        kind: 'text',
                        text: `The cultivator directing the runners clears the central medicine table for your cauldron. He sends the waiting refiners to the wall stations, and porters stack the rest stop's sealed herb cases within your reach.`,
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
                recipe: recuperationPillRecipeIII.name,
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
                  { kind: 'addRecipe', recipe: recuperationPillRecipeIII.name },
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
                text: `As your second round of crafting ends, your attention once again wanders. You notice the noise outside the walls has decreased by more than half, but the area around your group of crafters has become an impromptu healing center. The array of injured take up much of the possible walking space.`,
              },
              {
                kind: 'text',
                text: `With one recipe left, you begin the draining task of crafting one final set of pills for those who will make it back to use them.`,
              },
              {
                kind: 'crafting',
                recipe: regenPillRecipeIII.name,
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
                  { kind: 'addRecipe', recipe: regenPillRecipeIII.name },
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
                            condition: 'realm < qiCondensation',
                            children: [
                              {
                                kind: 'text',
                                text: `After word gets around of who was behind those pill trays and what cultivation level they were working from, several of the fighters look your way with clear surprise. Your assistance is evaluated, and a heaping bag of spirit stones is delivered to you.`,
                              },
                            ],
                          },
                          {
                            condition: 'realm == qiCondensation',
                            children: [
                              {
                                kind: 'text',
                                text: `After word spreads of the pills you distributed during the fighting and their effects, countless fighters have an appreciative look when turning to you. Your assistance is evaluated, and a heaping bag of spirit stones is delivered to you.`,
                              },
                            ],
                          },
                          {
                            condition: 'realm >= coreFormation',
                            children: [
                              {
                                kind: 'text',
                                text: `When the accounting is done, the talk has turned to a cultivator of your rank choosing a furnace over the field during the wave. The fighters who consumed your pills have a view on that. Your assistance is evaluated, and a heaping bag of spirit stones is delivered to you.`,
                              },
                            ],
                          },
                        ],
                      },
                      ...beastWavesAssistTrophySteps,
                      {
                        kind: 'reputation',
                        amount: '1',
                        name: jiaoRestStopName,
                        max: 'exalted',
                      },
                      {
                        kind: 'money',
                        amount: '' + getNumericReward(4000, 'qiCondensation', 'Early'),
                      },
                      {
                        kind: 'addMultipleItem',
                        items: [
                          {
                            item: recuperationPillMap.qiCondensation,
                            amount: `8`,
                          },
                          {
                            item: healingPillPlusMap.qiCondensation,
                            amount: `6`,
                          },
                          {
                            item: regenPillPlusMap.qiCondensation,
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
                        name: jiaoRestStopName,
                        max: 'exalted',
                      },
                      {
                        kind: 'money',
                        amount: '' + getNumericReward(2000, 'qiCondensation', 'Early'),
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
                kind: 'speech',
                character: genericMaleCultivator.name,
                text: `"I heard you completed the command drills." The cultivator looks you over, then checks the beasts beyond the first rank. "I haven't seen you lead a defense yet. Give the signal, and we'll hold the gaps."`,
              },
              {
                kind: 'text',
                text: 'You take your place behind the cultivators assembling at the front. Nine Mountain disciples gather beside free cultivators in patched coats, while visiting disciples tighten their grips on swords and jade-bound weapons. At your signal they spread across the approach, leaving gaps wide enough to carry the wounded through. Beyond them, more beasts press forward behind the leading rank.',
              },
              {
                kind: 'battle',
                encounter: `beastWave:${jiaoRestStopName}`,
                title: 'Beast Wave Defence',
                realm: 'qiCondensation',
                realmMode: 'fixed',
                setup: {
                  location: jiaoRestStopName,
                  arena: 'roadsideDust',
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
                  {
                    kind: 'speech',
                    character: genericMaleCultivator.name,
                    pose: 'smiling',
                    text: `"That was a good call at the front. You kept us together." A smile spreads across the cultivator's dust-streaked face. "I'll follow your signal next year, too."`,
                  },
                  { kind: 'reputation', amount: '1', name: jiaoRestStopName, max: 'exalted' },
                  {
                    kind: 'money',
                    amount: String(getNumericReward(3000, 'qiCondensation', 'Early') * 5),
                  },
                  {
                    kind: 'addItem',
                    item: { name: wayfarersRainJar.name },
                    amount: '1',
                    condition: `${itemFlag(wayfarersRainJar.name)} + storage_${itemFlag(wayfarersRainJar.name)} == 0`,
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
