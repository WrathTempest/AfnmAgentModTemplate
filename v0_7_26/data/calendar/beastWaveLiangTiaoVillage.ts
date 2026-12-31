import type { BattleArtLoadout } from '../../types/battle';
import { battleEnemyAttributes } from '../../battle/enemyBalance';
import { battleInstructionComplete } from '../../battle/progressionFlags';
import { createBattleEnemy } from '../battles/sectBattleMonsters';
import { sectMonsterLoadouts } from '../battleArts/monster/sectMonsterLoadouts';
import { monsterLoadouts } from '../battleArts/monster/monsterLoadouts';
import { tr } from '../../util/translation';
import { beastWaveDefenders } from '../../battle/beastWaveDefenders';
import { itemFlag } from '../../util/flag';
import { beastwardStandard } from '../items/battleTreasures/beastwardStandard';
import { CalendarEvent } from '../../types/calendar';
import { alpha } from '../../util/alphaBuff';
import { getNumericReward } from '../../util/getNumericReward';
import { zuangFu } from '../characters/zuangFu';
import { liangTiaoBeastWaveSuccesses } from '../flags/monthFlags';
import { healingPillPlusMap } from '../items/pills/combatPills/healingPill';
import { recuperationPillMap } from '../items/pills/recuperationPill';
import { regenPillPlusMap } from '../items/pills/combatPills/regenPill';
import { healingPillRecipeBodyForging } from '../items/recipes/pill/healingPillRecipe';
import { recuperationPillRecipeBodyForging } from '../items/recipes/pill/recuperationPillRecipe';
import { regenPillRecipeI } from '../items/recipes/pill/regenPillRecipe';
import { liangTiaoVillageName } from '../locations/locationNames';
import { lingyuLurker } from '../monsters/bodyForging/lingyuLurker';
import { niaoster } from '../monsters/bodyForging/niaoster';
import { poeyu } from '../monsters/bodyForging/poeyu';
import { returningHomeComplete } from '../quests/questFlags';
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
const niaosterLoadout: BattleArtLoadout = {
  martial: {
    ...sectMonsterLoadouts.feathzui.martial,
    name: 'Niaoster Peck',
    displayName: 'Peck',
    role: 'striker',
  },
};
const lurkerLoadout: BattleArtLoadout = {
  martial: {
    ...sectMonsterLoadouts.feathzui.martial,
    name: 'Lingyu Lurker Snap',
    displayName: 'Snap',
    role: 'striker',
  },
};
const waveEnemies = [
  createBattleEnemy(niaoster, niaosterLoadout, { difficulty: 'easy' }),
  createBattleEnemy(niaoster, niaosterLoadout, { difficulty: 'easy' }),
  createBattleEnemy(lingyuLurker, lurkerLoadout, { difficulty: 'easy' }),
  createBattleEnemy(poeyu, monsterLoadouts.clawHunter, { difficulty: 'easy' }),
  createBattleEnemy(alpha(lingyuLurker), lurkerLoadout, { difficulty: 'easy' }),
  createBattleEnemy(alpha(poeyu), monsterLoadouts.clawHunter, { difficulty: 'easy' }),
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

export const beastWaveLiangTiaoVillage: CalendarEvent = {
  name: 'Beast Wave',
  condition: returningHomeComplete,
  year: 1066,
  month: 11,
  realm: 'bodyForging',
  event: {
    location: liangTiaoVillageName,
    steps: [
      {
        kind: 'conditional',
        branches: [
          {
            condition: `${liangTiaoBeastWaveSuccesses} > 0`,
            children: [
              {
                kind: 'text',
                text: 'The village has raised two defence lines before your arrival. Grain carts block the moorward irrigation banks, while runners carry arrows and rented artefacts toward the Shou road. When someone spots you, your name passes from one line to the other faster than you can cross the fields.',
              },
              {
                kind: 'speech',
                character: zuangFu.name,
                pose: 'worried',
                text: `Zuang Fu meets you at the last cart and closes both hands around yours. "I'm glad you came back. We kept a place for you among the fighters and another beside the pill refiners. Choose where you can help us most."`,
              },
            ],
          },
          {
            condition: '1',
            children: [
              {
                kind: 'text',
                text: "The village has raised two defence lines before your arrival. Grain carts block the gaps between irrigation banks on the moorward side, where hired cultivators watch the reeds churn with the beasts' movement. Across the village, a warning bell sounds from the Shou road as a second group reports beasts in the dry grass.",
              },
              {
                kind: 'speech',
                character: zuangFu.name,
                pose: 'worried',
                text: `Zuang Fu catches your sleeve as you join the defenders. "{forename}, I'm glad you're here. We paid for every cultivator who answered, but the scouts on both roads undercounted the beasts."`,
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
                text: 'The hired cultivators watch Zuang Fu for their orders. He looks past the village roofs toward the outlying farms, then down at the rented artefact in his hands.',
              },
              {
                kind: 'speech',
                character: zuangFu.name,
                pose: 'worried',
                text: `He keeps one hand on your arm. "Tell me where you want us."`,
              },
            ],
          },
          {
            condition: 'realm < bodyForging',
            children: [
              {
                kind: 'text',
                text: 'A hired cultivator near the front turns and says something to the man beside him, not quietly. Two of the farmers in the back hold their stares a beat too long before Zuang Fu catches it, and the warmth leaves his expression entirely.',
              },
              {
                kind: 'speech',
                character: zuangFu.name,
                text: `He turns back to face the full line before he speaks. "This person stands with us. If that is a problem for anyone here, you are welcome to leave." He holds it a moment. "No? Good."`,
              },
            ],
          },
          {
            condition: 'realm == meridianOpening',
            children: [
              {
                kind: 'text',
                text: 'The hired cultivators near the front pause and take proper stock of you, then one steps back a pace, making room without being asked.',
              },
              {
                kind: 'speech',
                character: zuangFu.name,
                pose: 'smiling',
                text: `"I knew you'd come." The stiffness across his shoulders lets go all at once. "The village is safe today."`,
              },
            ],
          },
          {
            condition: 'realm >= qiCondensation',
            children: [
              {
                kind: 'text',
                text: 'The hired cultivators pull back in ones and twos, clearing a path to the front, while the farmers who grew up on the same roads as you stand very still. Zuang Fu steps forward and grips your arm, just above the elbow, and holds.',
              },
              {
                kind: 'speech',
                character: zuangFu.name,
                pose: 'bowing',
                text: `"...Thank you." He says it quietly. "From all of us."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'clearCharacter',
      },
      {
        kind: 'text',
        text: 'Any further words are cut short by the crash of the front line hitting the wave.',
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `Stop the wave before it reaches the fields.`,
            condition: {
              kind: 'realm',
              realm: 'lifeFlourishing',
            },
            showCondition: 'realm >= lifeFlourishing',
            children: [
              {
                kind: 'text',
                text: 'You set one foot on the village road and thrust your palm toward the moor. Your qi crosses the fields without breaking a stalk of grain. It catches the first beast at the irrigation ditch, drives through every rank behind it, and crushes the horde into the moorland soil. Mud jumps from the ditch and spatters your boots. The grain rises. Beyond it, every beast in the wave is dead.',
              },
              {
                kind: 'text',
                text: "The rented artefact slips against Zuang Fu's palms and lands in the road. Nobody reaches for it. One of the farmers begins ringing the hand bell meant to call a retreat, but changes to the harvest rhythm halfway through. The answer comes from the nearest cellar door: three hard knocks, then the bar lifts.",
              },
              {
                kind: 'speech',
                character: zuangFu.name,
                pose: 'laughing',
                text: `Zuang Fu takes up the harvest rhythm with his voice. "Come out! Bring the children out!" Doors open from the village to the farthest farms. He turns in the road, laughing too hard to finish the next call, and points across the untouched grain at you. "Look who came home to us."`,
              },
              {
                kind: 'text',
                text: 'Families follow the raised paths between the paddies. They carry blankets, water, and little bundles of funeral clothes that remain folded under their arms. The village square fills with people unrolling those bundles, shaking out the clean cloth, and spreading it over tables brought from the mourning hall.',
              },
              {
                kind: 'speech',
                character: zuangFu.name,
                text: `Zuang Fu finds you beside the irrigation ditch. Mud from the families shoes has turned its banks dark, but the water still runs clear. "They cooked for the wake yesterday." Smoke begins rising from the square as the covered pots are opened. "You should come eat it while it is hot."`,
              },
              {
                kind: 'reputation',
                amount: '1',
                name: liangTiaoVillageName,
                max: 'exalted',
              },
              {
                kind: 'money',
                amount: '' + getNumericReward(3000, 'bodyForging', 'Middle'),
              },
              ...beastWavesTrophySteps,
            ],
          },
          {
            text: `Fly forward, and join the fighting.`,
            children: [
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: 'realm >= lifeFlourishing',
                    children: [
                      {
                        kind: 'text',
                        text: 'At your answer, Zuang Fu points beyond the village roofs. The hired cultivators split into small groups and run for the outlying farms, taking the rented artefacts with them. The villagers lower theirs.',
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'text',
                text: `Turning to the battle, you charge into the fray.`,
              },
              {
                kind: 'combat',
                enemies: [
                  niaoster,
                  niaoster,
                  lingyuLurker,
                  poeyu,
                  alpha(lingyuLurker),
                  alpha(poeyu),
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
                            text: 'You walk back through standing grain. Beyond the irrigation ditch, hired cultivators wave families out from beneath overturned carts and cellar doors. Zuang Fu meets you where the village road begins, surrounded by farmers carrying unused bandages and full water buckets.',
                          },
                        ],
                      },
                      {
                        condition: 'realm < bodyForging',
                        children: [
                          {
                            kind: 'text',
                            text: 'When the last of your foes fall, you look about to find the wave already broken. The combined cultivators finish the stragglers and return to the village. At the gates, Zuang Fu finds you in the crowd and grips your arm without a word. Then he turns to the others and tells them who you are. The mood shifts.',
                          },
                        ],
                      },
                      {
                        condition: 'realm == bodyForging',
                        children: [
                          {
                            kind: 'text',
                            text: 'When the last of your foes fall, you look about to find nothing left of the beast wave but stragglers. It takes little longer for the combined cultivators to push them back, then return to the village in victory. Stories are swapped back and forth, many of them revolving around your own exploits. At the gates, spirit stone rewards are handed out to each of those who fought.',
                          },
                        ],
                      },
                      {
                        condition: 'realm >= meridianOpening',
                        children: [
                          {
                            kind: 'text',
                            text: 'When the last of your foes fall, the fighting at your position has been over long enough that others noticed. By the time the village reassembles at the gates, the stories have already settled around one part of the field.',
                          },
                        ],
                      },
                    ],
                  },
                  {
                    kind: 'reputation',
                    amount: '1',
                    name: liangTiaoVillageName,
                    max: 'exalted',
                  },
                  {
                    kind: 'flag',
                    flag: liangTiaoBeastWaveSuccesses,
                    value: `${liangTiaoBeastWaveSuccesses} + 1`,
                    global: true,
                  },
                  {
                    kind: 'money',
                    amount: '' + getNumericReward(3000, 'bodyForging', 'Middle'),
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
                            text: 'The press of the horde reaches you and someone hauls you back through the line before the worst of it lands. The world goes dark before you reach the healers.',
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
                            text: "Body Forging beasts should not have put you down. Someone has you moving before you register what happened, and the last thing you catch is Zuang Fu's voice calling for someone to clear a path.",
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
                    amount: '' + getNumericReward(300, 'bodyForging', 'Middle'),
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
            text: `Prepare your furnace and flame.`,
            children: [
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: 'realm >= lifeFlourishing',
                    children: [
                      {
                        kind: 'text',
                        text: `Zuang Fu carries your answer down the line. Farmers pile the village's herb stores beside your furnace, and the hired alchemists take their travel kits toward the outlying farms.`,
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'text',
                text: `Quickly setting up a temporary crafting station, you calm down and get ready to make as many pills as you can for the village warriors.`,
              },
              {
                kind: 'crafting',
                recipe: recuperationPillRecipeBodyForging.name,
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
                  { kind: 'addRecipe', recipe: recuperationPillRecipeBodyForging.name },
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
                text: `Your first round of crafting completed, you assess the situation in your old home town. Luckily, being within the range of control of the Nine Mountain sect has placed this village in a position where they receive help every year.`,
              },
              {
                kind: 'text',
                text: `Watching as fellow disciples and old neighbors return to the village injured, or worse, dead, reminds you to refocus and continue your work.`,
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
                    text: `A piercing shriek echoes through the village, breaking your focus and resulting in a wild increase in your flame's temperature. Opening the furnace in worry, you find nothing but an ash pile. Try as you might, you just can't seem to form the pills.`,
                  },
                ],
              },
              {
                kind: 'text',
                text: `With your second round of crafting over, you turn to find a group has assembled around you, meditating and occasionally consuming pills from the village's supplied stores. One member of the group grabs a final pill, consumes it and dashes off to return to the battle.`,
              },
              {
                kind: 'text',
                text: `Watching another dashing back into the fray bolsters your resolve, and you continue with your crafting efforts.`,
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
                            condition: 'realm < bodyForging',
                            children: [
                              {
                                kind: 'text',
                                text: `With a calm returning to the village, the other crafters compare notes and yours draws attention. The quality of those pills from someone of your cultivation was not what anyone expected. When the rewards are divided out, your portion comes with a look that says more than the spirit stones.`,
                              },
                            ],
                          },
                          {
                            condition: 'realm == bodyForging',
                            children: [
                              {
                                kind: 'text',
                                text: `With a calm returning to the village, stories are swapped back and forth, many of them revolving around your own exploits. Your pills are spoken of as if crafted by a grandmaster. Embarrassed but pleased, you notice rewards being divvied out, so you step forward for your portion.`,
                              },
                            ],
                          },
                          {
                            condition: 'realm >= meridianOpening',
                            children: [
                              {
                                kind: 'text',
                                text: `With a calm returning to the village, word has already spread: a cultivator of your rank spent the wave at a furnace rather than in the field. The fighters who took your pills have a clear view on that decision. When the rewards are divided out, yours arrives without ceremony, just a bag noticeably heavier than what was handed to the others.`,
                              },
                            ],
                          },
                        ],
                      },
                      ...beastWavesAssistTrophySteps,
                      {
                        kind: 'reputation',
                        amount: '1',
                        name: liangTiaoVillageName,
                        max: 'exalted',
                      },
                      {
                        kind: 'flag',
                        flag: liangTiaoBeastWaveSuccesses,
                        value: `${liangTiaoBeastWaveSuccesses} + 1`,
                        global: true,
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
                        kind: 'money',
                        amount: '' + getNumericReward(4000, 'bodyForging', 'Middle'),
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
                        text: `With a calm returning to the village, stories are swapped back and forth, many of them revolving around your own exploits. Your contribution to the pill stores were of great help to those waiting for healing. Embarrassed but pleased, you notice rewards being divvied out, so you step forward for your portion.`,
                      },
                      {
                        kind: 'reputation',
                        amount: '1',
                        name: liangTiaoVillageName,
                        max: 'exalted',
                      },
                      {
                        kind: 'flag',
                        flag: liangTiaoBeastWaveSuccesses,
                        value: `${liangTiaoBeastWaveSuccesses} + 1`,
                        global: true,
                      },
                      {
                        kind: 'money',
                        amount: '' + getNumericReward(2000, 'bodyForging', 'Middle'),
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
                        amount: '' + getNumericReward(400, 'bodyForging', 'Middle'),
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
                encounter: `beastWave:${liangTiaoVillageName}`,
                title: 'Beast Wave Defence',
                realm: 'bodyForging',
                realmMode: 'fixed',
                setup: {
                  location: liangTiaoVillageName,
                  arena: 'villageLane',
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
                  { kind: 'reputation', amount: '1', name: liangTiaoVillageName, max: 'exalted' },
                  {
                    kind: 'flag',
                    flag: liangTiaoBeastWaveSuccesses,
                    value: `${liangTiaoBeastWaveSuccesses} + 1`,
                    global: true,
                  },
                  {
                    kind: 'money',
                    amount: String(getNumericReward(3000, 'bodyForging', 'Middle') * 5),
                  },
                  {
                    kind: 'addItem',
                    item: { name: beastwardStandard.name },
                    amount: '1',
                    condition: `${itemFlag(beastwardStandard.name)} + storage_${itemFlag(beastwardStandard.name)} == 0`,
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
