import { Quest } from '../../types';
import { alpha } from '../../util/alphaBuff';
import { speedHarvesters } from '../items/device/speedHarvester';
import { condensedQiElixirMap } from '../items/elixir/condensedQiElixir';
import { tinglingPowderJadeElixirMap } from '../items/elixir/tinglingPowderJade';
import { flameOfDiscordanceII } from '../items/flames/flameOfDiscordance';
import { allFruitIII } from '../items/fruit/fruits';
import { fallenStarshard } from '../items/material/fallenStarshard';
import { lesserFlashBloom } from '../items/material/flashBloom';
import { jiankangFlower } from '../items/material/jiankang';
import { soulvine } from '../items/material/soulvine';
import { spiritCoreMap } from '../items/material/spiritCore';
import { lesserSpiritGrass } from '../items/material/spiritGrass';
import { trueflameOrchid } from '../items/material/trueflameOrchid';
import { yuheHerb } from '../items/material/yuheHerb';
import { starDrapedPeakName } from '../locations/locationNames';
import { chillingRage, hanyanGuYuan } from '../monsters/meridianOpening/hanyanGuYuan';
import { starDrapedPeakDiscovered } from './questFlags';

export const flameOfDiscordanceQuestGiven = 'flameOfDiscordanceQuestGiven';
export const discordantFlameAcquired = 'discordantFlameAcquired';

const caveFirstEntered = 'caveFirstEntered';

const firstCheckpointCleared = 'firstCheckpointCleared';
const flameWallUnruliness = 'flameWallUnruliness';
const _secondCheckpointCleared = 'secondCheckpointCleared';

export const flameOfDiscordance: Quest = {
  name: 'Flame of Discordance',
  description:
    'The Forge Spirit has given you a hint as to where to find a peculiar crafting flame.',
  category: 'side',
  steps: [
    {
      kind: 'condition',
      hint: `Explore to the east until you discover the ${starDrapedPeakName}.`,
      completionCondition: `${starDrapedPeakDiscovered} == 1 || TheAscentexploration2 == 1`,
    },
    {
      kind: 'event',
      hint: "Explore the peak's surroundings and find where the forgelord found the flame.",
      completionCondition: discordantFlameAcquired,
      event: {
        location: starDrapedPeakName,
        steps: [
          {
            kind: 'conditional',
            branches: [
              {
                condition: `${caveFirstEntered} != 1`,
                children: [
                  {
                    kind: 'text',
                    text: `Your search begins at the peak and you slowly work your way down. You focus intently on the qi fluctuations, stopping at every imperfection along the way, hoping to find a clue.`,
                  },
                  {
                    kind: 'text',
                    text: `With each shattered tree, narrow crevice, and unnaturally deep pool of water passed, your expectations are tempered lower and lower. Aside from a few oddities you picked up, nothing is bringing you closer to the flame the forge spirit told you about.`,
                  },
                  {
                    kind: 'addMultipleItem',
                    condition: `craftskill >= 35`,
                    items: [
                      {
                        item: { name: lesserSpiritGrass.name },
                        amount: `15`,
                      },
                      {
                        item: { name: yuheHerb.name },
                        amount: `8`,
                      },
                      {
                        item: { name: lesserFlashBloom.name },
                        amount: `13`,
                      },
                    ],
                  },
                  {
                    kind: 'addItem',
                    condition: `battlesense >= 15`,
                    item: {
                      name: spiritCoreMap.meridianOpening.name,
                    },
                    amount: `1`,
                  },
                  {
                    kind: 'addItem',
                    condition: `craftskill >= 50`,
                    item: {
                      name: speedHarvesters.meridianOpening.name,
                    },
                    amount: `1`,
                  },
                  {
                    kind: 'addItem',
                    condition: `battlesense >= 30`,
                    item: {
                      name: condensedQiElixirMap.meridianOpening.name,
                    },
                    amount: `2`,
                  },
                  {
                    kind: 'flag',
                    flag: caveFirstEntered,
                    global: true,
                    value: `1`,
                  },
                  {
                    kind: 'text',
                    text: `With your search coming to a dejected close, you decide to stop and rest on a boulder overlooking the valley. Just as the sun dips beneath the horizon, you feel your seat rumble somewhat, before settling.`,
                  },
                  {
                    kind: 'text',
                    text: `Paying closer attention, you now sense the area has completely changed. What once was rapid, fierce qi fluctuations all around you, has transformed into dull and tepid, frigid oppression.`,
                  },
                  {
                    kind: 'text',
                    text: `Mustering up strength, you begin to shove the boulder to the side, and find a tunnel hidden beneath. At the end of your search a lead arises at last. Stepping into the tunnel you begin to weave your way through the winding underground.`,
                  },
                ],
              },
              {
                condition: `${caveFirstEntered} == 1`,
                children: [
                  {
                    kind: 'text',
                    text: `Returning to the boulder, you push it aside once more and step into the familiar winding underground tunnel.`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: `${firstCheckpointCleared} != 1`,
                children: [
                  {
                    kind: 'text',
                    text: `You trek through the labyrinth like tunnels, each step bringing you further underground. The further you delve the colder it gets. Icicles stretch from the ceiling and slicks of ice threaten to throw you off balance.`,
                  },
                  {
                    kind: 'text',
                    text: `Stepping forward, you reach out to grab the wall and stumble forward, the familiar claustrophobic walls gone. You look around to find you've entered a wide cavern.`,
                  },
                  {
                    kind: 'text',
                    text: `Stalactites and icicles populate the ceiling of this space, stalagmites mirroring their placement. Taking this all in, it looks as if you've stepped into the maw of a beast.`,
                  },
                  {
                    kind: 'text',
                    text: `Ahead of you are a number of passageways, branching further down to who knows where. From each you can feel varying degrees of qi fluctuation and you take a moment to assess where to go next.`,
                  },
                  {
                    kind: 'choice',
                    choices: [
                      {
                        text: `Enter the tunnel that contains the most intense qi.`,
                        children: [
                          {
                            kind: 'text',
                            text: `Following the flow of qi, you head towards the tunnel emitting the most intense fluctuations.`,
                          },
                          {
                            kind: 'text',
                            text: `As you approach the tunnel, the cavern begins to rumble. Rocks and dust fly into the air and you take a step back while swiping your hand out to clear the air, only to find <i>something</i> has exited the tunnel in front of you.`,
                          },
                          {
                            kind: 'text',
                            text: `With a chilling blast of force, it rushes towards you menacingly.`,
                          },
                          {
                            kind: 'combat',
                            enemies: [hanyanGuYuan],
                            victory: [
                              {
                                kind: 'text',
                                text: `With a final strike, the mass of fire disperse, and spread throughout the room. You begin searching around hoping to find where it sprung from when you feel a chill and dive forward, narrowly avoiding a sneak strike.`,
                              },
                              {
                                kind: 'text',
                                text: `Scrambling to your feet, you turn to find the creature has returned, albeit sporting a lacking luster.`,
                              },
                              {
                                kind: 'combat',
                                enemies: [
                                  {
                                    ...hanyanGuYuan,
                                    statMultipliers: { hp: 1, power: 1.2 },
                                    spawnCondition: {
                                      hpMult: 0.7,
                                      buffs: [{ ...chillingRage, stacks: 2 }],
                                    },
                                  },
                                ],
                                victory: [
                                  {
                                    kind: 'text',
                                    text: `Striking the beast down once more, you stand around watching with bated breath. Aware of your surroundings this time, you watch as the flames recollect and condense back into the beast, which quickly rears up and charges at you a third time.`,
                                  },
                                  {
                                    kind: 'combat',
                                    enemies: [
                                      {
                                        ...hanyanGuYuan,
                                        statMultipliers: { hp: 1, power: 1.4 },
                                        spawnCondition: {
                                          hpMult: 0.45,
                                          buffs: [{ ...chillingRage, stacks: 3 }],
                                        },
                                      },
                                    ],
                                    victory: [
                                      {
                                        kind: `text`,
                                        text: `After an exhausting string of battles, the flames subside and you fall over to begin recuperating.`,
                                      },
                                      {
                                        kind: 'flag',
                                        flag: firstCheckpointCleared,
                                        global: true,
                                        value: `1`,
                                      },
                                      {
                                        kind: 'text',
                                        text: `You take the time while resting to look around and find the cave in shambles. The ice is shattered and strewn all around, boulders shattered to pieces, rubble lining the cave floor. Each and every tunnel is now obscured by rocks and gravel, your paths forward or backward uncertain.`,
                                      },
                                      {
                                        kind: 'text',
                                        text: `Recovering enough to stand you begin searching the extremities of the cave, hoping to find a usable tunnel remaining. To your surprise there are only two tunnels remaining. One of which is even the path you used to enter this cavern!`,
                                      },
                                      {
                                        kind: 'text',
                                        text: `Left with no other option, you climb over the rocks and head deeper into the cave system.`,
                                      },
                                    ],
                                    defeat: [
                                      {
                                        kind: 'text',
                                        text: `Overwhelmed by this odd creature's might, you rush out fleeing for your life.`,
                                      },
                                      {
                                        kind: 'exit',
                                        preventQuestStepCompletion: true,
                                      },
                                    ],
                                  },
                                ],
                                defeat: [
                                  {
                                    kind: 'text',
                                    text: `Overwhelmed by this odd creature's might, you rush out fleeing for your life.`,
                                  },
                                  {
                                    kind: 'exit',
                                    preventQuestStepCompletion: true,
                                  },
                                ],
                              },
                            ],
                            defeat: [
                              {
                                kind: 'text',
                                text: `Overwhelmed by this odd creature's might, you rush out fleeing for your life.`,
                              },
                              {
                                kind: 'exit',
                                preventQuestStepCompletion: true,
                              },
                            ],
                          },
                        ],
                      },
                      {
                        text: `Enter the tunnel with the gentlest qi.`,
                        children: [
                          {
                            kind: 'text',
                            text: `Trusting your gut, you head towards the tunnel emitting the most gentle fluctuations.`,
                          },
                          {
                            kind: 'text',
                            text: `As you approach the tunnel, the cavern begins to rumble. Rocks and dust fly into the air, and you take a step back while swiping your hand out to clear the air, only to find <i>something</i> has exited the tunnel in front of you.`,
                          },
                          {
                            kind: 'text',
                            text: `With a chilling blast of force, it rushes towards you menacingly.`,
                          },
                          {
                            kind: 'combat',
                            enemies: [hanyanGuYuan],
                            victory: [
                              {
                                kind: 'text',
                                text: `Striking the beast down, the flames of it's body disperse outwards, filling the room before slowly petering out. Looking around the cavern, you find its devastated. Boulders, stalactites, and ice shattered and strewn everywhere.`,
                              },
                              {
                                kind: 'text',
                                text: `The result of the battle shook the cave so much, that aside from a singular tunnel, the rest collapsed and are now inaccessible.`,
                              },
                              {
                                kind: 'flag',
                                flag: firstCheckpointCleared,
                                global: true,
                                value: `1`,
                              },
                              {
                                kind: 'text',
                                text: `Left with no other option, you climb over the rocks and head deeper into the cave system.`,
                              },
                            ],
                            defeat: [
                              {
                                kind: 'text',
                                text: `Overwhelmed by this odd creature's might, you rush out fleeing for your life.`,
                              },
                              {
                                kind: 'exit',
                                preventQuestStepCompletion: true,
                              },
                            ],
                          },
                        ],
                      },
                      {
                        text: `Enter the tunnel full of medicinal scent.`,
                        condition: {
                          kind: `socialStatistic`,
                          stat: `craftskill`,
                          amount: 75,
                        },
                        children: [
                          {
                            kind: 'text',
                            text: `While deliberating over your path, you pick up on the smell of herbs. Approaching the source tunnel, you discover it is not deep in the slightest, more akin to an alcove.`,
                          },
                          {
                            kind: 'text',
                            text: `Positioned in a profound pattern lies a number of staggeringly rare medicinal herbs, and you busy yourself with collecting them carefully.`,
                          },
                          {
                            kind: 'addMultipleItem',
                            items: [
                              {
                                item: { name: jiankangFlower.name },
                                amount: `3`,
                              },
                              {
                                item: { name: trueflameOrchid.name },
                                amount: `7`,
                              },
                              {
                                item: { name: soulvine.name },
                                amount: `1`,
                              },
                            ],
                          },
                          {
                            kind: 'flag',
                            flag: firstCheckpointCleared,
                            global: true,
                            value: `1`,
                          },
                          {
                            kind: 'text',
                            text: `Right as you finish harvesting the mind-bogglingly rare ${soulvine.name}, an oppressive pressure fills the area and the entire cavern rumbles. Cracking noises ring out as stalactites fall and the ground begins to quake and shift heavily.`,
                          },
                          {
                            kind: 'text',
                            text: `You quickly dash into the main cavern right as the severity increases another degree. The cavern begins shattering, with rocks and boulders strewn everywhere. Rubble piles high, and the countless tunnels lay buried beneath the aftermath.`,
                          },
                          {
                            kind: 'text',
                            text: `As the shaking comes to an end, you stand to dust yourself off and look around. After digging through the piles, you finally locate a tunnel that survived the earthquake and climb down to head deeper into the earth.`,
                          },
                        ],
                      },
                      {
                        text: `Enter the tunnel where thin waves of killing intent drift almost unnoticed.`,
                        condition: {
                          kind: `socialStatistic`,
                          stat: `battlesense`,
                          amount: 35,
                        },
                        children: [
                          {
                            kind: 'text',
                            text: `Stuck pondering the correct path forward, you freeze and turn to look at a tunnel to your side.`,
                          },
                          {
                            kind: 'text',
                            text: `Focusing, you can feel a muted killing intent, one that is almost unconsciously released. You refuse to enter another tunnel without first investigating the potential threat here.`,
                          },
                          {
                            kind: 'text',
                            text: `Creeping to the entrance, you peer around the corner to spot a bundle of... flames? They twist and flicker, but you can vaguely make out the shape of a beast composed of these flames. The killing intent is clearly coming from this thing but its undirected, almost as if its resting.`,
                          },
                          {
                            kind: 'text',
                            text: `With the mysterious threat laid bare and with such a perfect opportunity, you prepare yourself before launching a surprise blow, hoping to end the threat before it can react.`,
                          },
                          {
                            kind: 'combat',
                            enemies: [alpha(hanyanGuYuan)],
                            victory: [
                              {
                                kind: 'text',
                                text: `After finally dispatching the enemy, the flames flood the room, their intensity slowly dropping. Despite your sneak attack failing to dispatch it immediately, you've emerged victorious nonetheless.`,
                              },
                              {
                                kind: 'text',
                                text: `The cavern is left a mess from your combat, despite that you notice some items you move to inspect. During your analysis, you feel a chill in your spine, so you hastily dive to the floor, narrowly avoiding a blast of flames.`,
                              },
                              {
                                kind: 'text',
                                text: `You hurriedly rise and find the beast has returned, clearly angrier than earlier.`,
                              },
                              {
                                kind: 'combat',
                                enemies: [
                                  alpha({
                                    ...hanyanGuYuan,
                                    statMultipliers: { hp: 1, power: 2.1 },
                                    spawnCondition: {
                                      hpMult: 0.85,
                                      buffs: [{ ...chillingRage, stacks: 3 }],
                                    },
                                  }),
                                ],
                                victory: [
                                  {
                                    kind: 'text',
                                    text: `Standing after striking your final blow, you watch the flames intently this time. As the flames disperse, you see them struggle to recollect, and you strike first, dispersing them further.`,
                                  },
                                  {
                                    kind: 'text',
                                    text: `After your interference, the flames truly die out and the cavern settles into silence once more.`,
                                  },
                                  {
                                    kind: 'flag',
                                    flag: firstCheckpointCleared,
                                    global: true,
                                    value: `1`,
                                  },
                                  {
                                    kind: 'text',
                                    text: `Remembering the items you were inspecting earlier, you find to your dismay much of the area has been wrecked by the battle.`,
                                  },
                                  {
                                    kind: 'text',
                                    text: `Despite the vast majority of things ruined by the freezing flame, you collect what remains with jubilance. Much of what the creature hoarded were exceedingly rare items.`,
                                  },
                                  {
                                    kind: 'addMultipleItem',
                                    items: [
                                      {
                                        item: {
                                          name: tinglingPowderJadeElixirMap.qiCondensation.name,
                                        },
                                        amount: `1`,
                                      },
                                      {
                                        item: { name: allFruitIII.name },
                                        amount: `4`,
                                      },
                                      {
                                        item: { name: fallenStarshard.name },
                                        amount: `2`,
                                      },
                                    ],
                                  },
                                  {
                                    kind: 'text',
                                    text: `Steadying yourself after your fresh haul, you return to the previous cavern to continue considering your next path, only to find the cavern in shambles.`,
                                  },
                                  {
                                    kind: 'text',
                                    text: `Boulders shattered, and stalactite and stalagmite alike broken and scattered everywhere. Furthermore, it appears the other tunnels have collapsed, becoming unaccessible.`,
                                  },
                                  {
                                    kind: 'text',
                                    text: `Making a circuit around the cavern you find that miraculously, the tunnel you entered from survived, and only one other tunnel remains accessible.`,
                                  },
                                  {
                                    kind: 'text',
                                    text: `With your choice made for you, you step into the remaining tunnel, heading deeper into the cave system.`,
                                  },
                                ],
                                defeat: [
                                  {
                                    kind: 'text',
                                    text: `The flames prove too much and you are forced to flee for you life, exiting the cave.`,
                                  },
                                  {
                                    kind: 'exit',
                                    preventQuestStepCompletion: true,
                                  },
                                ],
                              },
                            ],
                            defeat: [
                              {
                                kind: 'text',
                                text: `The flames prove too much and you are forced to flee for you life, exiting the cave.`,
                              },
                              {
                                kind: 'exit',
                                preventQuestStepCompletion: true,
                              },
                            ],
                          },
                        ],
                      },
                      {
                        text: `Return later to decide.`,
                        children: [
                          {
                            kind: 'exit',
                            preventQuestStepCompletion: true,
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
              {
                condition: `${firstCheckpointCleared} == 1`,
                children: [
                  {
                    kind: 'text',
                    text: `The familiar route passes you by until you return to the frozen chamber. The icey chill has died down somewhat, and you step over the collapsed rubble to enter the remaining tunnel.`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: `You slowly make your way cautiously down the passage. The further you wind deeper into the earth, the higher you feel the temperature rising.`,
          },
          {
            kind: 'text',
            text: `These temperature changes are instant and unnatural, each step forward burns hotter, and each step back brings respite. The intensity change with each step is jarring but you steel yourself to push forward.`,
          },
          {
            kind: 'text',
            text: `Right as you begin to reach your limit, you stumble into another cavern. As soon as you do the flame energies burn bright white and a wall of flames is erected in front of you.`,
          },
          {
            kind: 'text',
            text: `The heat rises dramatically and you are pushed beyond your limits. With each moment standing in front of the raging flames, you are slowly worn down.`,
          },
          {
            kind: 'changeHp',
            amount: `-(maxhp/2)`,
          },
          {
            kind: 'text',
            text: `With no where to go, you evaluate the wall and your path of retreat. Analyzing your options, you ponder deeply over the wall in front of you.`,
          },
          {
            kind: 'flag',
            flag: flameWallUnruliness,
            global: false,
            value: `9`,
          },
          {
            kind: 'label',
            label: `flameWallRepeat`,
          },
          {
            kind: 'text',
            text: `If you could control and quench the flames, perhaps you would be able to pass this hurdle and continue forward.`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `Attempt to control the flames.`,
                children: [
                  {
                    kind: 'text',
                    text: `Exercising control over your qi, you try to resonate and calm the raging flames in front of you.`,
                  },
                  {
                    kind: 'flag',
                    flag: flameWallUnruliness,
                    value: `${flameWallUnruliness} - 1`,
                    global: false,
                  },
                  {
                    kind: 'text',
                    text: `Taming the flames proves challenging, but you can tell you've somewhat affected the flames and the heat has dropped marginally. Despite that, you have similarly been affected and scorched by the raging energies.`,
                  },
                  {
                    kind: 'changeHp',
                    amount: `-(maxhp/8)`,
                  },
                  {
                    kind: 'conditional',
                    branches: [
                      {
                        condition: `hp < (maxhp*0.05)`,
                        children: [
                          {
                            kind: 'text',
                            text: `The scorching flames prove too much, and you are forced to retreat to preserve your life.`,
                          },
                          {
                            kind: 'exit',
                            preventQuestStepCompletion: true,
                          },
                        ],
                      },
                      {
                        condition: `${flameWallUnruliness} <= 0`,
                        children: [
                          {
                            kind: 'text',
                            text: `With an exhausted final undulation of control, you stifle the flames completely. Despite the challenge you succeeded in removing the threat and can proceed deeper.`,
                          },
                        ],
                      },
                    ],
                  },
                  {
                    kind: 'gotoLabel',
                    condition: `${flameWallUnruliness} > 0`,
                    label: `flameWallRepeat`,
                  },
                ],
              },
              {
                text: `Attempt to control the flames.`,
                condition: {
                  kind: `socialStatistic`,
                  stat: `craftskill`,
                  amount: 50,
                },
                children: [
                  {
                    kind: 'text',
                    text: `Calming your mind, you reach out with qi and begin manipulating the flames. Albeit difficult, you slowly resonate with them and begin your work.`,
                  },
                  {
                    kind: 'flag',
                    flag: flameWallUnruliness,
                    value: `${flameWallUnruliness} - 3`,
                    global: false,
                  },
                  {
                    kind: 'text',
                    text: `After exhausting much of your mental facilities, you can sense you've had a decent effect on the wall. The heat has subsided somewhat, but it is still above what you can handle.`,
                  },
                  {
                    kind: 'changeHp',
                    amount: `-(maxhp/8)`,
                  },
                  {
                    kind: 'conditional',
                    branches: [
                      {
                        condition: `hp < (maxhp*0.05)`,
                        children: [
                          {
                            kind: 'text',
                            text: `Even with your best efforts, the scorching flames prove too much. You are forced to retreat to preserve your life.`,
                          },
                          {
                            kind: 'exit',
                            preventQuestStepCompletion: true,
                          },
                        ],
                      },
                      {
                        condition: `${flameWallUnruliness} <= 0`,
                        children: [
                          {
                            kind: 'text',
                            text: `With practiced control, you twist the flames one final time fully extinguishing the wall. Hardships passed, you now rest a bit before continuing deeper into the caves.`,
                          },
                        ],
                      },
                    ],
                  },
                  {
                    kind: 'gotoLabel',
                    condition: `${flameWallUnruliness} > 0`,
                    label: `flameWallRepeat`,
                  },
                ],
              },
              {
                text: `Attempt to control the flames.`,
                condition: {
                  kind: `socialStatistic`,
                  stat: `craftskill`,
                  amount: 100,
                },
                children: [
                  {
                    kind: 'text',
                    text: `Entering a focused state of mind, you reach out and skillfully manipulate the flames. Each twist and fold of the flames bring the wall heat down further and further.`,
                  },
                  {
                    kind: 'flag',
                    flag: flameWallUnruliness,
                    value: `${flameWallUnruliness} - 5`,
                    global: false,
                  },
                  {
                    kind: 'text',
                    text: `After a final delicate flourish, you back up a bit from the wall, it's heat still radiating hot. Despite that, you can tell you've affected the wall deeply.`,
                  },
                  {
                    kind: 'changeHp',
                    amount: `-(maxhp/8)`,
                  },
                  {
                    kind: 'conditional',
                    branches: [
                      {
                        condition: `hp < (maxhp*0.05)`,
                        children: [
                          {
                            kind: 'text',
                            text: `Even with your profound control, the scorching flames still damage you intensely, and you are forced to retreat to preserve your life.`,
                          },
                          {
                            kind: 'exit',
                            preventQuestStepCompletion: true,
                          },
                        ],
                      },
                      {
                        condition: `${flameWallUnruliness} <= 0`,
                        children: [
                          {
                            kind: 'text',
                            text: `As if the wall was made from your flames to begin with, you sweep it aside and can rest comfortably. After recovering somewhat, you proceed forward, your way no longer barred.`,
                          },
                        ],
                      },
                    ],
                  },
                  {
                    kind: 'gotoLabel',
                    condition: `${flameWallUnruliness} > 0`,
                    label: `flameWallRepeat`,
                  },
                ],
              },
              {
                text: `Attempt to control the flames.`,
                condition: {
                  kind: `socialStatistic`,
                  stat: `craftskill`,
                  amount: 200,
                },
                children: [
                  {
                    kind: 'text',
                    text: `Looking deeply at the flames you realize you had overestimated them entirely. With a few simple injections of qi, the flames become perfectly docile and go out shortly after.`,
                  },
                  {
                    kind: 'text',
                    text: `While somewhat dubious over how they had an effect on you at all, you rest shortly before continuing deeper into the caves.`,
                  },
                ],
              },
              {
                text: `Retreat and try again later.`,
                children: [
                  {
                    kind: 'text',
                    text: `With your confidence waning, you decide to return to this obstacle another day.`,
                  },
                  {
                    kind: 'exit',
                    preventQuestStepCompletion: true,
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: `After countless tunnels, crevices, caverns, twists, and turns you step into a bizarre space. The surroundings are a swirl of twisting energies, ice covering the floor directly beside raging flames. Your eyes trail the twisting swirl to a glowing orb at the center of it all.`,
          },
          {
            kind: 'text',
            text: `Both energies come together in an inconceivable blend of opposing forces. The heat and cold energies counter their opposing apexes with their own ebb and flow, rise and fall. Without the pathways you wandered, you would not believe the peculiarities of this interaction to be real.`,
          },
          {
            kind: 'text',
            text: `You approach the glowing center and can make out that a flame burns within the blinding light. Weak flickering indicates a freshly birthed world flame, and yet the energies released affect such a vast area. You reach forward to grab the flame and pierce the glowing orb as you do.`,
          },
          {
            kind: 'text',
            text: `The intrusion of your hand spins the delicate balance out of skew and a terrifying conflict of energies starts building instantly. Firmly grasping the flame you turn to dash out of the cavern, but just as you do the energies erupt and engulf you.`,
          },
          {
            kind: 'text',
            text: `The explosion rockets you out of each tunnel, and you slam into every winding turn on the way out.`,
          },
          {
            kind: 'changeHp',
            amount: `-maxhp`,
          },
          {
            kind: 'text',
            text: `As you finally gain a semblance of control over yourself, you notice you're near the exit, so you quickly rush your way out. Listening to the caves behind you collapsing, you speed up, not wanting to be buried within the mountain.`,
          },
          {
            kind: 'text',
            text: `Despite your injuries, you've escaped the cave and finally have a chance to examine the flame you pulled from the depths.`,
          },
          {
            kind: 'addItem',
            item: { ...flameOfDiscordanceII },
            amount: `1`,
          },
          {
            kind: 'flag',
            flag: discordantFlameAcquired,
            value: `1`,
            global: true,
          },
          {
            kind: 'analytics',
            type: `progression`,
            eventName: `discordantFlameGained`,
          },
          {
            kind: 'text',
            text: `The flame carries the same energies you felt at every moment in the cave network. However with it now removed, this young flame shows barely a fraction of the energy within those caves. It seems it needs further nurturing to match the environment from which it came.`,
          },
          {
            kind: 'text',
            text: `Shakily standing up, you begin preparations to recover after that near miss experience.`,
          },
        ],
      },
    },
  ],
  failureCondition: discordantFlameAcquired,
  rewards: [],
};
