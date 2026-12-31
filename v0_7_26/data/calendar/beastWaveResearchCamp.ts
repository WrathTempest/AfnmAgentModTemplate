import { battleEnemyAttributes } from '../../battle/enemyBalance';
import { battleInstructionComplete } from '../../battle/progressionFlags';
import { createBattleEnemy } from '../battles/sectBattleMonsters';
import { sectMonsterLoadouts } from '../battleArts/monster/sectMonsterLoadouts';
import { monsterLoadouts } from '../battleArts/monster/monsterLoadouts';
import { tr } from '../../util/translation';
import { beastWaveDefenders } from '../../battle/beastWaveDefenders';
import { itemFlag } from '../../util/flag';
import { surveyorsCleansingCenser } from '../items/battleTreasures/surveyorsCleansingCenser';
import { CalendarEvent } from '../../types/calendar';
import { alpha } from '../../util/alphaBuff';
import { getNumericReward } from '../../util/getNumericReward';
import { diaoShuName } from '../characters/characterNames';
import { healingPillPlusMap, healingPillSMap } from '../items/pills/combatPills/healingPill';
import { pulseHealPillPlusMap, pulseHealPillSMap } from '../items/pills/combatPills/pulseHealPill';
import { regenPillPlusMap, regenPillSMap } from '../items/pills/combatPills/regenPill';
import { healingPillRecipeIV } from '../items/recipes/pill/healingPillRecipe';
import { pulseHealPillRecipeIV } from '../items/recipes/pill/pulseHealPillRecipe';
import { regenPillRecipeIV } from '../items/recipes/pill/regenPillRecipe';
import { researchCampName } from '../locations/locationNames';
import { dunlong } from '../monsters/coreFormation/dunLong';
import { lingfeng } from '../monsters/coreFormation/lingfeng';
import { shashe } from '../monsters/coreFormation/shashe';
import { zhiyan } from '../monsters/coreFormation/zhiyan';
import { beastWavesAssistTrophySteps } from './beastWaveAssistTrophySteps';
import { beastWavesTrophySteps } from './beastWavesTrophySteps';
import { researchCampExaltedFlag } from '../events/exaltedTrigger/exaltedflags';

const craftSuccesses = `craftSuccesses`;

const baseStats = battleEnemyAttributes('coreFormation', { difficulty: 'easy' });
const waveStats = {
  ...baseStats,
  maxhp: Math.round(baseStats.maxhp * 0.65 * 1.1),
  power: Math.round(baseStats.power * 0.5 * 1.1),
  maxbarrier: Math.round(baseStats.maxbarrier * 0.5 * 1.1),
};
const waveEnemies = [
  createBattleEnemy(dunlong, monsterLoadouts.hideGuardian, { difficulty: 'easy' }),
  createBattleEnemy(dunlong, monsterLoadouts.hideGuardian, { difficulty: 'easy' }),
  createBattleEnemy(shashe, sectMonsterLoadouts.shashe, { difficulty: 'easy' }),
  createBattleEnemy(alpha(shashe), sectMonsterLoadouts.shashe, { difficulty: 'easy' }),
  createBattleEnemy(lingfeng, sectMonsterLoadouts.lingfeng, { difficulty: 'easy' }),
  createBattleEnemy(alpha(zhiyan), sectMonsterLoadouts.zhiyan, { difficulty: 'easy' }),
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

export const beastWaveResearchCamp: CalendarEvent = {
  name: 'Beast Wave',
  condition: '1',
  year: 1066,
  month: 11,
  realm: 'coreFormation',
  event: {
    location: researchCampName,
    steps: [
      {
        kind: 'speech',
        character: diaoShuName,
        pose: 'smiling',
        text: `"Great timing!" Diao Shu says as you approach, cracking her knuckles whilst looking out at the approach to the camp. In the distance, you can see the first of the beasts beginning to appear over the horizon. "We could use your help."`,
      },
      {
        kind: 'conditional',
        branches: [
          {
            condition: `${researchCampExaltedFlag} == 1`,
            children: [
              {
                kind: 'speech',
                character: diaoShuName,
                text: `She catches your eye for a moment, then turns back to the horizon. "You've kept this camp alive for years. Those techniques I handed you, the ones we translated. I meant every word." She shifts her weight forward. "Good you came."`,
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
        kind: 'speech',
        character: diaoShuName,
        pose: 'pointing',
        text: `"Think you can handle them?" She gestures at the beasts, close enough now that the sun glints off their scales and fangs.`,
      },
      {
        kind: 'conditional',
        branches: [
          {
            condition: 'realm < qiCondensation',
            children: [
              { kind: 'pose', character: diaoShuName, pose: 'smiling' },
              {
                kind: 'text',
                text: "Diao Shu's grin doesn't drop, but she turns toward you and drops her voice.",
              },
              {
                kind: 'speech',
                character: diaoShuName,
                pose: 'thoughtful',
                text: `"I need to tell you something before you go out there. Those are Core Formation beasts. That's not just a title, we've had people far above your realm go down out there before. I'm not going to stop you, but I need you to know the risks. If you think you can handle it however..." She trails off. "Well, I'd be lying if I said I wasn't a little interested."`,
              },
            ],
          },
          {
            condition: 'realm == qiCondensation',
            children: [
              { kind: 'pose', character: diaoShuName, pose: 'smiling' },
              {
                kind: 'text',
                text: 'Diao Shu tilts her head a fraction, grin holding.',
              },
              {
                kind: 'speech',
                character: diaoShuName,
                pose: 'thoughtful',
                text: `"Core Formation, those ones." She gestures at the wave without looking away from you. "Just want to make sure you're aware what you're facing. Ready?"`,
              },
            ],
          },
          {
            condition: 'realm == pillarCreation',
            children: [
              {
                kind: 'text',
                text: 'Diao Shu goes still for a beat, then cracks her knuckles.',
              },
              {
                kind: 'speech',
                character: diaoShuName,
                pose: 'smiling',
                text: `"Okay. I feel meaningfully better about today's numbers." She glances toward the field. "Leave me at least a few minutes of fighting before you end it, if you're heading out. I have instruments running."`,
              },
            ],
          },
          {
            condition: 'realm >= lifeFlourishing',
            children: [
              {
                kind: 'text',
                text: 'Diao Shu stops talking mid-sentence, her eyes going to the wave and then back to you, staying there.',
              },
              {
                kind: 'speech',
                character: diaoShuName,
                pose: 'examining',
                text: `"Right." She takes a breath and looks at her notes. "I'm going to need you to try very hard not to end this in thirty seconds, because I have instruments calibrated for a forty-minute window." A pause. "Also avoid the orange survey stakes. All of them."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `Collapse the wave around the survey field.`,
            condition: {
              kind: 'realm',
              realm: 'lifeFlourishing',
            },
            showCondition: 'realm >= lifeFlourishing',
            children: [
              {
                kind: 'text',
                text: 'You spread your fingers over the survey field and close them around the horde. Your qi contracts. Scales split, wings tear, and every beast on the plain is crushed where it stands. The orange stakes do not move. One rolling impact passes beneath the camp, and the whole wave is dead.',
              },
              {
                kind: 'speech',
                character: diaoShuName,
                pose: 'startled',
                text: `Diao Shu catches a strip of paper as it spills past her knees. Every needle has struck the end of its gauge. "The whole wave?" She looks across the plain, checks the farthest stake through a brass lens, and snaps it shut. "The whole wave. Nobody touch a dial! Get fresh paper under every pen!"`,
              },
              { kind: 'pose', character: diaoShuName, pose: 'examining' },
              {
                kind: 'text',
                text: 'Researchers pin streaming records across the camp walls. Field teams walk among the dead beasts without guards, measuring the depth of each impact and cutting undamaged cores from the outer ranks. The camp healers turn their empty cots into tables for labelled specimens.',
              },
              { kind: 'pose', character: diaoShuName, pose: 'smiling' },
              {
                kind: 'text',
                text: 'You cross the survey field with Diao Shu. Each orange stake remains upright among circles of crushed stone. At the far boundary, the last recording drum continues scratching a dense black line around its cylinder. Diao Shu removes it with both hands and seals it inside her own case.',
              },
              {
                kind: 'speech',
                character: diaoShuName,
                pose: 'examining',
                text: `She sets an empty notebook against your chest. "One strike, full field coverage, no displacement at the stakes." Her words come faster as she turns the first page. "I have enough clean data here for years. Start talking. What did you do between opening your hand and closing it?"`,
              },
              {
                kind: 'reputation',
                amount: '1',
                name: researchCampName,
                max: 'exalted',
              },
              {
                kind: 'money',
                amount: '' + getNumericReward(3000, 'coreFormation', 'Late'),
              },
              ...beastWavesTrophySteps,
            ],
          },
          {
            text: `"No problem."`,
            children: [
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: 'realm < qiCondensation',
                    children: [
                      {
                        kind: 'speech',
                        character: diaoShuName,
                        text: `"Alright." She holds your gaze for a moment. "Stay sharp out there."`,
                      },
                    ],
                  },
                  {
                    condition: 'realm >= pillarCreation',
                    children: [
                      {
                        kind: 'speech',
                        character: diaoShuName,
                        pose: 'examining',
                        text: `"Good." She turns to her instruments. "Mind the stakes."`,
                      },
                    ],
                  },
                  {
                    condition: 'realm >= qiCondensation',
                    children: [
                      {
                        kind: 'speech',
                        character: diaoShuName,
                        pose: 'smiling',
                        text: `"Nice confidence!" Diao Shu says, a grin on her face. "Let's see if you can back it up."`,
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'combat',
                enemies: [dunlong, dunlong, shashe, alpha(shashe), lingfeng, alpha(zhiyan)],
                victory: [
                  {
                    kind: 'conditional',
                    branches: [
                      {
                        condition: 'realm >= lifeFlourishing',
                        children: [
                          {
                            kind: 'text',
                            text: `You leave the orange stakes standing among heaps of dead beasts. Their copper vanes continue turning, and lines of ink crawl across every instrument at Diao Shu's station. Researchers run fresh paper into the housings while the camp fighters drive the broken edges of the wave away from the survey ground.`,
                          },
                        ],
                      },
                      {
                        condition: 'realm < coreFormation',
                        children: [
                          {
                            kind: 'text',
                            text: 'When the last of your foes fall, you look about to find the wave already breaking. The combined cultivators finish off the stragglers and return to the camp. Back at her station, Diao Shu glances up at you, then at the wave remnants, and writes something down without comment.',
                          },
                        ],
                      },
                      {
                        condition: 'realm == coreFormation',
                        children: [
                          {
                            kind: 'text',
                            text: 'When the last of your foes fall, you look about to find nothing left of the beast wave but stragglers. It takes little longer for the combined cultivators to wipe out the remainder, then return to the camp in victory. Stories are swapped back and forth, many of them revolving around your own exploits. A few hours in, one of the researchers comes around, handing out pouches of spirit stones to each of those who fought in the battle.',
                          },
                        ],
                      },
                      {
                        condition: 'realm >= pillarCreation',
                        children: [
                          {
                            kind: 'text',
                            text: 'When the last of your foes fall, the fighting at your position has been over long enough that Diao Shu has completed two full instrument readings. She is still scribbling when you return to camp. The other researchers are watching you.',
                          },
                        ],
                      },
                    ],
                  },
                  {
                    kind: 'reputation',
                    amount: '1',
                    name: researchCampName,
                    max: 'exalted',
                  },
                  {
                    kind: 'money',
                    amount: '' + getNumericReward(3000, 'coreFormation', 'Late'),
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
                        condition: 'realm < coreFormation',
                        children: [
                          {
                            kind: 'text',
                            text: 'The horde presses you past what you can hold, and someone drags you clear before the worst of it lands. The world drops out before you hear what Diao Shu says.',
                          },
                        ],
                      },
                      {
                        condition: 'realm == coreFormation',
                        children: [
                          {
                            kind: 'text',
                            text: 'The horde finally overwhelms you and you are only barely saved by another cultivator, the world fading to black as you are pulled away from the fray.',
                          },
                        ],
                      },
                      {
                        condition: 'realm >= pillarCreation',
                        children: [
                          {
                            kind: 'text',
                            text: "Core Formation beasts should not have put you down. Someone has you moving before you register what happened, and the last thing you hear is Diao Shu's voice calling for someone to clear the way.",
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
                    amount: '' + getNumericReward(300, 'coreFormation', 'Late'),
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
            text: `"I'm more suited for support."`,
            children: [
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: 'realm >= lifeFlourishing',
                    children: [
                      {
                        kind: 'text',
                        text: `Diao Shu pulls the seals from the camp's reserve cabinets and drops them beside your furnace. Researchers carry the field kits past you toward the survey stakes, leaving every prepared ingredient and empty pill case at your station.`,
                      },
                      {
                        kind: 'speech',
                        character: diaoShuName,
                        text: `"I can measure a beast wave next year." She taps the topmost pill case. "I cannot often measure what comes out of your furnace. Fill these."`,
                      },
                    ],
                  },
                  {
                    condition: 'realm >= pillarCreation',
                    children: [
                      {
                        kind: 'speech',
                        character: diaoShuName,
                        pose: 'startled',
                        text: `"Oh." A beat. She looks at the field, then back at you. "Alright. The pill stores will benefit from it."`,
                      },
                    ],
                  },
                  {
                    condition: 'realm < pillarCreation',
                    children: [
                      {
                        kind: 'speech',
                        character: diaoShuName,
                        pose: 'smiling',
                        text: `"Good thinking." Diao Shu says, nodding. "We can't afford to lose anyone today."`,
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'text',
                text: `Quickly preparing an impromput crafting station, you get right to work.`,
              },
              {
                kind: 'crafting',
                recipe: pulseHealPillRecipeIV.name,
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
                  { kind: 'addRecipe', recipe: pulseHealPillRecipeIV.name },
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
                  { kind: 'addRecipe', recipe: pulseHealPillRecipeIV.name },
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
                perfectCraftSkill: 3,
                sublimeCraftSkill: 7,
                failed: [
                  {
                    kind: 'text',
                    text: `With a sharp crack, and an explosive boom, you open your furnace to find nothing but ash. Try as you might, you cannot seem to finish forming any pills.`,
                  },
                ],
              },
              {
                kind: 'text',
                text: `With your first crafting attempts completed, you see the first wave of returners from the battlefield. Some are injured and some unconscious. An even smaller portion you can tell were lucky to have even made it back to the camp at all.`,
              },
              { kind: 'pose', character: diaoShuName, pose: 'startled' },
              {
                kind: 'text',
                text: `With another shout bringing back your attention, you refocus your flame and continue crafting.`,
              },
              {
                kind: 'crafting',
                recipe: healingPillRecipeIV.name,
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
                  { kind: 'addRecipe', recipe: healingPillRecipeIV.name },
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
                  { kind: 'addRecipe', recipe: healingPillRecipeIV.name },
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
                perfectCraftSkill: 3,
                sublimeCraftSkill: 7,
                failed: [
                  {
                    kind: 'text',
                    text: `A shaking and powerful explosion echoes outside the camp, breaking your focus and resulting in a wild increase in your flame's temperature. Opening the furnace in worry, you find nothing but an ash pile. Try as you might, you just can't seem to form the pills.`,
                  },
                ],
              },
              {
                kind: 'text',
                text: `As your second round of crafting ends, your attention once again wanders. You notice the noise outside the camp has decreased by more than half, but the area around your group has become an impromptu healing center. The array of injured take up much of the possible walking space.`,
              },
              {
                kind: 'text',
                text: `With one recipe left, you begin the draining task of crafting one final set of pills for those who will make it back to use them.`,
              },
              {
                kind: 'crafting',
                recipe: regenPillRecipeIV.name,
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
                  { kind: 'addRecipe', recipe: regenPillRecipeIV.name },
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
                  { kind: 'addRecipe', recipe: regenPillRecipeIV.name },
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
                perfectCraftSkill: 3,
                sublimeCraftSkill: 7,
                failed: [
                  {
                    kind: 'text',
                    text: `With the groans and screams surrounding you ever increasing in frequency and volume, you cannot focus as you normally would. Expecting the worst, you open your furnace to nothing but a pile of ash.`,
                  },
                ],
              },
              {
                kind: 'text',
                text: `With your final crafts complete, you look around to find many people bustling around attending to all the injured. The noises surrounding the camp have ceased, the beast wave repelled. Standing up yourself, you move to start attending to those near you.`,
              },
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: `${craftSuccesses} >=9`,
                    children: [
                      {
                        kind: 'conditional',
                        branches: [
                          {
                            condition: 'realm < coreFormation',
                            children: [
                              { kind: 'pose', character: diaoShuName, pose: 'smiling' },
                              {
                                kind: 'text',
                                text: `After word spreads of the pills you distributed and their quality, more than a few fighters draw the connection between the cultivation they sensed from the furnace and what they consumed. Your assistance is evaluated, and a heaping bag of spirit stones is sent to you.`,
                              },
                            ],
                          },
                          {
                            condition: 'realm == coreFormation',
                            children: [
                              { kind: 'pose', character: diaoShuName, pose: 'smiling' },
                              {
                                kind: 'text',
                                text: `After word spreads of the pills you distributed during the fighting and their effects, countless fighters have an appreciative look when turning to you. Your assistance is evaluated, and a heaping bag of spirit stones is sent to you.`,
                              },
                            ],
                          },
                          {
                            condition: 'realm >= pillarCreation',
                            children: [
                              { kind: 'pose', character: diaoShuName, pose: 'smiling' },
                              {
                                kind: 'text',
                                text: `When the accounting is done, Diao Shu comes to find you. She looks at the furnace, then at the trays, then at you. Whatever she writes in her notes, your assistance is evaluated, and a heaping bag of spirit stones is delivered.`,
                              },
                            ],
                          },
                        ],
                      },
                      ...beastWavesAssistTrophySteps,
                      {
                        kind: 'reputation',
                        amount: '2',
                        name: researchCampName,
                        max: 'exalted',
                      },
                      {
                        kind: 'money',
                        amount: '' + getNumericReward(6000, 'coreFormation', 'Late'),
                      },
                      {
                        kind: 'addMultipleItem',
                        items: [
                          {
                            item: pulseHealPillSMap.coreFormation,
                            amount: `7`,
                          },
                          {
                            item: healingPillSMap.coreFormation,
                            amount: `6`,
                          },
                          {
                            item: regenPillSMap.coreFormation,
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
                    condition: `(${craftSuccesses} >=6) && (${craftSuccesses} < 9)`,
                    children: [
                      { kind: 'pose', character: diaoShuName, pose: 'smiling' },
                      {
                        kind: 'text',
                        text: `After word spreads of the pills you distributed during the fighting, and their wonderous effects, countless fighters have an appreciative look when turning to you. Your assistance is evaluated, and a reward is sent to you. A heaping bag of spirit stones, your assistance was invaluable throughout the fighting.`,
                      },
                      ...beastWavesAssistTrophySteps,
                      {
                        kind: 'reputation',
                        amount: '1',
                        name: researchCampName,
                        max: 'exalted',
                      },
                      {
                        kind: 'money',
                        amount: '' + getNumericReward(4000, 'coreFormation', 'Late'),
                      },
                      {
                        kind: 'addMultipleItem',
                        items: [
                          {
                            item: pulseHealPillPlusMap.coreFormation,
                            amount: `8`,
                          },
                          {
                            item: healingPillPlusMap.coreFormation,
                            amount: `6`,
                          },
                          {
                            item: regenPillPlusMap.coreFormation,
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
                    condition: `(${craftSuccesses} >= 3) && (${craftSuccesses} < 6)`,
                    children: [
                      { kind: 'pose', character: diaoShuName, pose: 'smiling' },
                      {
                        kind: 'text',
                        text: `After word spreads of the pills you distributed during the fighting, many fighters have an appreciative look when turning to you. Your assistance is evaluated, and a reward is sent to you. A full bag of spirit stones, hefty and equal to the efforts expended.`,
                      },
                      {
                        kind: 'reputation',
                        amount: '1',
                        name: researchCampName,
                        max: 'exalted',
                      },
                      {
                        kind: 'money',
                        amount: '' + getNumericReward(2000, 'coreFormation', 'Late'),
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
                      { kind: 'pose', character: diaoShuName, pose: 'thoughtful' },
                      {
                        kind: 'text',
                        text: `After word spreads of your 'assistance', your evaluated reward is sent to you. A small pouch of spirit stones arrives, but its size is pitiful in comparison to what you could have earned.`,
                      },
                      {
                        kind: 'money',
                        amount: '' + getNumericReward(400, 'coreFormation', 'Late'),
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
                encounter: `beastWave:${researchCampName}`,
                title: 'Beast Wave Defence',
                realm: 'coreFormation',
                realmMode: 'fixed',
                setup: {
                  location: researchCampName,
                  arena: 'excavationCamp',
                  capacity: 9,
                  allies: beastWaveDefenders('coreFormation'),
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
                  { kind: 'reputation', amount: '1', name: researchCampName, max: 'exalted' },
                  {
                    kind: 'money',
                    amount: String(getNumericReward(3000, 'coreFormation', 'Late') * 5),
                  },
                  {
                    kind: 'addItem',
                    item: { name: surveyorsCleansingCenser.name },
                    amount: '1',
                    condition: `${itemFlag(surveyorsCleansingCenser.name)} + storage_${itemFlag(surveyorsCleansingCenser.name)} == 0`,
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
