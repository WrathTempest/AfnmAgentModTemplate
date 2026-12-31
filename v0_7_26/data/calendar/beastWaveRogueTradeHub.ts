import { battleEnemyAttributes } from '../../battle/enemyBalance';
import { battleInstructionComplete } from '../../battle/progressionFlags';
import { createBattleEnemy } from '../battles/sectBattleMonsters';
import { monsterLoadouts } from '../battleArts/monster/monsterLoadouts';
import { tr } from '../../util/translation';
import { beastWaveDefenders } from '../../battle/beastWaveDefenders';
import { itemFlag } from '../../util/flag';
import { crimsonDividendTally } from '../items/battleTreasures/crimsonDividendTally';
import { CalendarEvent } from '../../types';
import { alpha } from '../../util/alphaBuff';
import { getNumericReward } from '../../util/getNumericReward';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { healingPillPlusMap, healingPillSMap } from '../items/pills/combatPills/healingPill';
import { pulseHealPillPlusMap, pulseHealPillSMap } from '../items/pills/combatPills/pulseHealPill';
import { regenPillPlusMap, regenPillSMap } from '../items/pills/combatPills/regenPill';
import { healingPillRecipeV } from '../items/recipes/pill/healingPillRecipe';
import { pulseHealPillRecipeV } from '../items/recipes/pill/pulseHealPillRecipe';
import { regenPillRecipeV } from '../items/recipes/pill/regenPillRecipe';
import { rogueTradeHubName } from '../locations/locationNames';
import { chenGuo } from '../monsters/pillarCreation/chenGuo';
import { fenglai } from '../monsters/pillarCreation/fenglai';
import { liJiao } from '../monsters/pillarCreation/liJiao';
import { longwen } from '../monsters/pillarCreation/longwen';
import { yuhou } from '../monsters/pillarCreation/yuhou';
import { zhuhuang } from '../monsters/pillarCreation/zhuhuang';
import { beastWavesAssistTrophySteps } from './beastWaveAssistTrophySteps';
import { beastWavesTrophySteps } from './beastWavesTrophySteps';

const craftSuccesses = `craftSuccesses`;

const baseStats = battleEnemyAttributes('pillarCreation', { difficulty: 'easy' });
const waveStats = {
  ...baseStats,
  maxhp: Math.round(baseStats.maxhp * 0.65 * 1.1),
  power: Math.round(baseStats.power * 0.5 * (10 / 12) * 1.1),
  maxbarrier: Math.round(baseStats.maxbarrier * 0.5 * (10 / 12) * 1.1),
};
const waveEnemies = [
  createBattleEnemy(chenGuo, monsterLoadouts.hideGuardian, { difficulty: 'easy' }),
  createBattleEnemy(chenGuo, monsterLoadouts.hideGuardian, { difficulty: 'easy' }),
  createBattleEnemy(fenglai, monsterLoadouts.clawHunter, { difficulty: 'easy' }),
  createBattleEnemy(zhuhuang, monsterLoadouts.barbHunter, { difficulty: 'easy' }),
  createBattleEnemy(yuhou, monsterLoadouts.clawHunter, { difficulty: 'easy' }),
  createBattleEnemy(alpha(yuhou), monsterLoadouts.clawHunter, { difficulty: 'easy' }),
  createBattleEnemy(alpha(liJiao), monsterLoadouts.hideGuardian, { difficulty: 'easy' }),
  createBattleEnemy(alpha(longwen), monsterLoadouts.venomBrood, { difficulty: 'easy' }),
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

export const beastWaveRogueTradeHub: CalendarEvent = {
  name: 'Beast Wave',
  condition: `1`,
  year: 1066,
  month: 11,
  realm: 'pillarCreation',
  event: {
    location: rogueTradeHubName,
    steps: [
      {
        kind: 'text',
        text: 'The walls of the Trade Hub are lined with cultivators, the qi in the area warping from the intense undulations spreading from their bodies. Many of the fighters don the uniform of the gambling den at the center of the town. Protecting the profits of the town are clearly at the forefront of their interests.',
      },
      {
        kind: 'text',
        text: 'As the foreboding aura builds, many of the cultivators bristle and ready themselves as you turn to decide how best to assist in this wave.',
      },
      {
        kind: 'conditional',
        branches: [
          {
            condition: 'realm >= lifeFlourishing',
            children: [
              {
                kind: 'text',
                text: `A gambling-den steward pushes through the fighters with the keys to three medicine carts looped around his wrist. He stops at arm's length from you. Behind him, captains wait for their orders while porters hold the cart handles.`,
              },
              {
                kind: 'speech',
                character: genericMaleCultivator.name,
                pose: 'bowing',
                text: `"Senior, point to the work you want. I will move everyone else."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `End the wave beyond the walls.`,
            condition: {
              kind: 'realm',
              realm: 'worldShaping',
            },
            showCondition: 'realm >= worldShaping',
            children: [
              {
                kind: 'text',
                text: 'You hold one palm over the northern wall and turn it toward the ground. Your qi catches every beast from the ditch to the horizon. The entire horde is driven into the hardpan in one blow, flesh flattening and bones punching cracks through the earth. Canvas awnings snap above you. Betting slips scatter through the street. The beast wave is dead.',
              },
              {
                kind: 'text',
                text: `For several breaths, the Trade Hub makes no sound. Dice sit where they landed. Coins remain pinched between gamblers' fingers. Then someone laughs from the wall, one sharp bark that spreads through the crowd until cultivators are gripping the battlements to stay upright. Below them, betting stalls vanish beneath people demanding their stakes back.`,
              },
              {
                kind: 'text',
                text: 'The northern gates have not finished rising when merchants squeeze wagons beneath them. Painted boundary stakes become auction markers. Buyers claim stretches of the corpse-covered plain with piles of spirit stones, and hired fighters who never drew their weapons begin cutting cores from the bodies. The beast wave becomes a market while its blood is still steaming.',
              },
              {
                kind: 'speech',
                character: genericMaleCultivator.name,
                pose: 'shouting',
                text: `A core buyer climbs onto an empty cage and cups both hands around his mouth. "Northern ditch, first hundred paces! Untouched Grade Five carcasses, buyer removes them!" Six bids answer at once. He looks toward you on the wall and raises the first pouch overhead. "Senior {forename}'s field. Senior takes the opening cut."`,
              },
              {
                kind: 'text',
                text: 'By sunset, the market stretches beyond the walls. Cookfires burn between the boundary stakes, salvage carts queue along both roads, and cultivators from the southern companies are selling the pills they never needed. Your strike has left the Trade Hub with no dead defenders, no damaged caravans, and more beast material than its stores can hold.',
              },
              {
                kind: 'reputation',
                amount: '1',
                name: rogueTradeHubName,
                max: 'exalted',
              },
              {
                kind: 'money',
                amount: '' + getNumericReward(3000, 'pillarCreation', 'Middle'),
              },
              ...beastWavesTrophySteps,
            ],
          },
          {
            text: `Circulate your qi in preparation for battle.`,
            children: [
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: 'realm >= lifeFlourishing',
                    children: [
                      {
                        kind: 'text',
                        text: 'The steward wipes the north-wall roster clean. Its cultivators stream toward the caravan yards and the southern gate, while attendants draw every bolt from the doors behind you and leave the northern approach open.',
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'text',
                text: `Steadying your breathing, you fall into line with the cultivators and get into a battle ready stance as the horde emerges on the horizon.`,
              },
              {
                kind: 'combat',
                enemies: [
                  chenGuo,
                  chenGuo,
                  fenglai,
                  zhuhuang,
                  yuhou,
                  alpha(yuhou),
                  alpha(liJiao),
                  alpha(longwen),
                ],
                victory: [
                  {
                    kind: 'conditional',
                    branches: [
                      {
                        condition: 'realm >= lifeFlourishing',
                        children: [
                          {
                            kind: 'text',
                            text: 'The northern approach is clear when the last beast hits the ground. At the caravan yards, doors stand open and loaded wagons remain in their rows. Fighters sent from your wall return through the southern gate carrying wounded cultivators and cages of live beasts taken from the broken wave.',
                          },
                        ],
                      },
                      {
                        condition: 'realm < lifeFlourishing',
                        children: [
                          {
                            kind: 'text',
                            text: 'When the last of your foes fall, you look around to find little left of the beast wave. The combined might of the defending cultivators makes quick work of the stragglers, then they return to the Trade Hub in victory.',
                          },
                        ],
                      },
                    ],
                  },
                  {
                    kind: 'text',
                    text: `Stories are swapped back and forth, much of which are braggarts claiming their might, or are centered on you, and the strength you unleashed around them. Shortly after, an attendent of the gambling den approaches and hands you a pouch of spirit stones, before moving on to the next person.`,
                  },
                  {
                    kind: 'reputation',
                    amount: '1',
                    name: rogueTradeHubName,
                    max: 'exalted',
                  },
                  {
                    kind: 'money',
                    amount: '' + getNumericReward(3000, 'pillarCreation', 'Middle'),
                  },
                  ...beastWavesTrophySteps,
                  {
                    kind: 'text',
                    text: 'Pocketing the spirit stones, you rise and head towards the exit. You nod your head to your new comrades, the volunteers who fought selflessly, and to the gambling den staff. You promise to return to assist in the following year.',
                  },
                ],
                defeat: [
                  {
                    kind: 'text',
                    text: 'The horde finally overwhelms you and you are only barely saved by another cultivator, the world fading to black as you are pulled away from the fray.',
                  },
                  {
                    kind: 'text',
                    text: 'You wake up a day later in a bed at the Healers, the wave having been beaten back whilst you were unconscious. A small pouch of spirit stones sits beside you, but its size is pitiful in comparison to what you could have earned.',
                  },
                  {
                    kind: 'money',
                    amount: '' + getNumericReward(300, 'pillarCreation', 'Middle'),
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
            text: `Set up a clinic and prep your cauldron.`,
            children: [
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: 'realm >= lifeFlourishing',
                    children: [
                      {
                        kind: 'text',
                        text: `The steward breaks the seals on all three medicine carts. Porters build the clinic around your cauldron, then the den's hired refiners take their furnaces to the caravan yards and both gatehouses.`,
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'text',
                text: `Deciding your alchemy skills would prove helpful, you ready a zone for patients and begin synthesizing pills.`,
              },
              {
                kind: 'crafting',
                recipe: pulseHealPillRecipeV.name,
                basic: [
                  {
                    kind: 'text',
                    text: `Your furnace opens, and a rush of air flows in to cool the results. Well crafted Pulsed Healing pills. Setting them aside on a prepared tray, you begin work on a few more sets, hoping to build enough of a stockpile for the wasteland fighters.`,
                  },
                  {
                    kind: 'flag',
                    flag: craftSuccesses,
                    value: `${craftSuccesses} + 1`,
                    global: false,
                  },
                ],
                perfect: [
                  { kind: 'addRecipe', recipe: pulseHealPillRecipeV.name },
                  {
                    kind: 'text',
                    text: `Your furnace opens and releases a cloud of steam. The still hot to touch pills are perfect in all regards. Beautifully crafted Pulsed Healing pills. Setting them aside on a prepared tray, you begin work on a few more sets, hoping to build enough of a stockpile for the wasteland fighters.`,
                  },
                  {
                    kind: 'flag',
                    flag: craftSuccesses,
                    value: `${craftSuccesses} + 2`,
                    global: false,
                  },
                ],
                sublime: [
                  { kind: 'addRecipe', recipe: pulseHealPillRecipeV.name },
                  {
                    kind: 'text',
                    text: `Removing the lid to your furnace has little fanfare. Despite the lack of happenings, this can only mean one thing. A sublime result. Your craftsmanship and control has locked a peak level of effectiveness, resulting in almost ornate Pulsed Healing pills. Setting them aside on a prepared tray, you begin work on a few more sets. With results like this, creating a stockpile will be no problem.`,
                  },
                  {
                    kind: 'flag',
                    flag: craftSuccesses,
                    value: `${craftSuccesses} + 3`,
                    global: false,
                  },
                ],
                basicCraftSkill: 1,
                perfectCraftSkill: 2,
                sublimeCraftSkill: 4,
                failed: [
                  {
                    kind: 'text',
                    text: `With a sharp crack, and an explosive boom, you open your furnace to find nothing but ash. Try as you might, you cannot seem to finish forming any pills.`,
                  },
                ],
              },
              {
                kind: 'text',
                text: `With the first rounds of pill attempts made, you look around to see the first returners from the battlefield. This motley bunch seemed flippant, but their skills were no joke. Despite being the first to return, they are covered in blood and mostly not their own.`,
              },
              {
                kind: 'text',
                text: `You arrange areas for the injured to begin recuperating and start work on the next set of pills.`,
              },
              {
                kind: 'crafting',
                recipe: healingPillRecipeV.name,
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
                  { kind: 'addRecipe', recipe: healingPillRecipeV.name },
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
                sublime: [
                  { kind: 'addRecipe', recipe: healingPillRecipeV.name },
                  {
                    kind: 'text',
                    text: `In an almost robotic, perfected manner, you pull the furnace lid off to reveal your results, sublime Healing pills. Your mastery has allowed you to evolve the recipe into one beyond perfection, achieving a result that will massively assist the fighter's in their recovery. Placing the pills aside on a prepared tray, you continue work to form a few more sets, as results like this will make this wave much easier.`,
                  },
                  {
                    kind: 'flag',
                    flag: craftSuccesses,
                    value: `${craftSuccesses} + 3`,
                    global: false,
                  },
                ],
                basicCraftSkill: 1,
                perfectCraftSkill: 2,
                sublimeCraftSkill: 4,
                failed: [
                  {
                    kind: 'text',
                    text: `A shaking and powerful explosion echoes within your tent. Opening the furnace in worry, you find nothing but an ash pile. Try as you might, you just can't seem to form the pills.`,
                  },
                ],
              },
              {
                kind: 'text',
                text: `You once again have a lull in your production to investigate your surroundings. The fighting outside seems to have lost some vigor, but the sound of beasts and blade alike still ring out. Those tending to their wounds around you have grown, but life threatening injuries are in the vast minority.`,
              },
              {
                kind: 'text',
                text: `The weight of your work bears on you, as you slowly raise the temperature of your flame once more, beginning work on your final set of pills.`,
              },
              {
                kind: 'crafting',
                recipe: regenPillRecipeV.name,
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
                  { kind: 'addRecipe', recipe: regenPillRecipeV.name },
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
                sublime: [
                  { kind: 'addRecipe', recipe: regenPillRecipeV.name },
                  {
                    kind: 'text',
                    text: `Removing the flame when you did would cause other crafters to baulk in horror, but your mastery and result prove otherwise. Opening the furnace reveals exactly as you'd expected, sublime Regeneration pills. Your novel take on the recipe has resulted in an elevated pill that would leave anyone drooling. Placing the pills aside on a prepared tray, you continue with your work for a few more sets.`,
                  },
                  {
                    kind: 'flag',
                    flag: craftSuccesses,
                    value: `${craftSuccesses} + 3`,
                    global: false,
                  },
                ],
                basicCraftSkill: 1,
                perfectCraftSkill: 2,
                sublimeCraftSkill: 4,
                failed: [
                  {
                    kind: 'text',
                    text: `The commotion outside continues increasing in frequency and volume and you cannot focus as you normally would. Expecting the worst, you open your furnace to nothing but a pile of ash.`,
                  },
                ],
              },
              {
                kind: 'text',
                text: `With your final crafts complete, you look around to find many people too weak to fight helping attend to the injured. The noises coming from outside the Trade Hub have ceased, the beast wave repelled. Standing up yourself, you do a few rounds to assist where you can.`,
              },
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: `${craftSuccesses} >=9`,
                    children: [
                      {
                        kind: 'text',
                        text: `Many of the grizzled cultivators recognize you, your pills stood above the rest and helped them return sooner for higher contribution rewards. Your assistance is evaluated, and a reward is sent to you. A heaping bag of spirit stones, your pills were invaluable throughout the fighting.`,
                      },
                      ...beastWavesAssistTrophySteps,
                      {
                        kind: 'reputation',
                        amount: '2',
                        name: rogueTradeHubName,
                        max: 'exalted',
                      },
                      {
                        kind: 'money',
                        amount: '' + getNumericReward(6000, 'pillarCreation', 'Middle'),
                      },
                      {
                        kind: 'addMultipleItem',
                        items: [
                          {
                            item: pulseHealPillSMap.pillarCreation,
                            amount: `5`,
                          },
                          {
                            item: healingPillSMap.pillarCreation,
                            amount: `9`,
                          },
                          {
                            item: regenPillSMap.pillarCreation,
                            amount: `7`,
                          },
                        ],
                      },
                      {
                        kind: 'text',
                        text: 'Pocketing the rewards and excess pills, and accepting the praise from those you helped, you promise to return for the wave next year.',
                      },
                    ],
                  },
                  {
                    condition: `(${craftSuccesses} >=6) && (${craftSuccesses} < 9)`,
                    children: [
                      {
                        kind: 'text',
                        text: `After word spreads of the pills you distributed during the fighting, many of the fighters have an appreciative look when turning to you. Your assistance is evaluated, and a reward is sent to you. A heaping bag of spirit stones, your pills were invaluable throughout the fighting.`,
                      },
                      ...beastWavesAssistTrophySteps,
                      {
                        kind: 'reputation',
                        amount: '1',
                        name: rogueTradeHubName,
                        max: 'exalted',
                      },
                      {
                        kind: 'money',
                        amount: '' + getNumericReward(4000, 'pillarCreation', 'Middle'),
                      },
                      {
                        kind: 'addMultipleItem',
                        items: [
                          {
                            item: pulseHealPillPlusMap.pillarCreation,
                            amount: `6`,
                          },
                          {
                            item: healingPillPlusMap.pillarCreation,
                            amount: `11`,
                          },
                          {
                            item: regenPillPlusMap.pillarCreation,
                            amount: `10`,
                          },
                        ],
                      },
                      {
                        kind: 'text',
                        text: 'Pocketing the rewards and excess pills, and accepting the praise from those you helped, you promise to return for the wave next year.',
                      },
                    ],
                  },
                  {
                    condition: `(${craftSuccesses} >= 3) && (${craftSuccesses} < 6)`,
                    children: [
                      {
                        kind: 'text',
                        text: `After word spreads of the pills you distributed during the fighting, many nod their head in thanks as you pass. Your assistance is evaluated, and a reward is sent to you. A full bag of spirit stones, hefty and equal to the efforts expended.`,
                      },
                      {
                        kind: 'reputation',
                        amount: '1',
                        name: rogueTradeHubName,
                        max: 'exalted',
                      },
                      {
                        kind: 'money',
                        amount: '' + getNumericReward(2000, 'pillarCreation', 'Middle'),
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
                        text: `After word spreads of your 'assistance', a bare minimum reward is sent to you. A small pouch of spirit stones bearing the insignia of the gambling den. It seems your worth and reward are nothing more than an obligation.`,
                      },
                      {
                        kind: 'money',
                        amount: '' + getNumericReward(400, 'pillarCreation', 'Middle'),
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
                encounter: `beastWave:${rogueTradeHubName}`,
                title: 'Beast Wave Defence',
                realm: 'pillarCreation',
                realmMode: 'fixed',
                setup: {
                  location: rogueTradeHubName,
                  arena: 'cityBrick',
                  capacity: 9,
                  allies: beastWaveDefenders('pillarCreation'),
                  enemyEntry: 'farEdge',
                  enemies: Array.from(
                    { length: 12 },
                    (_, index) => waveEnemies[index % waveEnemies.length],
                  ),
                  waves: [
                    ...Array.from({ length: 6 }, (_, group) => ({
                      delay: (group + 1) * 15,
                      enemiesBelow: 6,
                      units: Array.from(
                        { length: 12 },
                        (_, index) => waveEnemies[((group + 1) * 12 + index) % waveEnemies.length],
                      ),
                    })),
                    { delay: 105, enemiesBelow: 6, units: waveAlphas },
                  ],
                },
                victory: [
                  { kind: 'reputation', amount: '1', name: rogueTradeHubName, max: 'exalted' },
                  {
                    kind: 'money',
                    amount: String(getNumericReward(3000, 'pillarCreation', 'Middle') * 5),
                  },
                  {
                    kind: 'addItem',
                    item: { name: crimsonDividendTally.name },
                    amount: '1',
                    condition: `${itemFlag(crimsonDividendTally.name)} + storage_${itemFlag(crimsonDividendTally.name)} == 0`,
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
