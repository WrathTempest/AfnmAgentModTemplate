import { GameLocation } from '../../../types';

import bg from '../../../assets/locations/bg/lowerYanshiYunIsland.png';
import icon from '../../../assets/locations/icon/lowerYanshiYunIsland.png';
import worldMapArt from '../../../assets/worldMap/appearances/shen-tian-court/lower-yanshi-yun-island/variant.png';
import {
  linghuangWeaver,
  linghuangWeaverEmperor,
} from '../../monsters/pillarCreation/linghuangWeaver';
import {
  shujingOscillator,
  shujingOscillatorEmperor,
} from '../../monsters/pillarCreation/shujingOscillator';
import {
  tianshanJunwang,
  tianshanJunwangEmperor,
} from '../../monsters/pillarCreation/tianshanJunwang';
import { yumao, yumaoEmperor } from '../../monsters/pillarCreation/yumao';
import { zengxieShardFound } from '../../encounters/encounterFlags';
import { alpha } from '../../../util/alphaBuff';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { tEnhanceExcess } from '../../items/pillarShards/pc/channelling/event/tEnhanceExcess';
import { upperYanshiYunIsland } from '../../locations/lifeFlourishing/upperYanshiYunIsland';
import { lowerYanshiYunIslandName, shenTianCourtName } from '../locationNames';

export const upperYanshiYunIslandUnlocked = `${lowerYanshiYunIslandName.replaceAll(' ', '')}exploration1`;

export const lowerYanshiYunIsland: GameLocation = {
  name: lowerYanshiYunIslandName,
  battleArena: 'floatingRuins',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  description:
    'The outer island of the Yanshi Yun floating island chain. Qi pulses over this place like a heartbeat, a constant stream of power that nourishes and emboldens some of the most savage beasts ever encountered. A constant effort is required to cull the spirit beasts that emerge here, for if they are not kept in check they will overrun the entire region.',
  image: bg,
  icon: icon,
  screenEffect: 'mist',
  music: 'YanshiYun',
  ambience: 'Wind',
  position: { x: 3038, y: -2923 },
  size: 'normal',
  unlocks: [
    {
      location: upperYanshiYunIsland,
      exploration: 1,
      distance: 6,
      event: [
        {
          kind: 'text',
          text: 'The far edge of the lower island opens onto a gap of open air, and beyond it, close enough that the mist between you thins at intervals, another island drifts in a slow arc. The ruins on it are visible from here, pale stone catching the light differently from the Paiofu around it.',
        },
        {
          kind: 'unlockLocation',
          location: upperYanshiYunIsland.name,
        },
      ],
    },
  ],
  events: [
    {
      rarity: 'incandescent',
      condition: '1',
      cooldown: {
        min: 3,
        max: 6,
        key: 'lowerYanshiYunIslandStabilizerEncounter',
      },
      event: [
        {
          kind: 'text',
          text: "You climb a rise on the island and find a qi-stabilizer formation cut into a slab of Paiofu at the rim, the kind the early expeditions placed to bleed the island's worst pulses out into the open air below. The carving has cracked under the steady hammer of the qi, and a hot wash of unspent power pulses out of the slab in time with the island's beat. The Paiofu around it sits raw and overheated.",
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Move on past the slab.',
              children: [
                {
                  kind: 'text',
                  text: 'You skirt the overheated stone and continue across the island.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Hold the next pulse.',
              children: [
                {
                  kind: 'text',
                  text: 'You brace against the slab and clear stone-dust out of the channels with your forearm.',
                },
                // Vague concept: a high-threshold containment / vent
                // formation. Two corner sources feed into a pre-placed
                // mergeOpposite, output channels to a single rim absorber
                // that bleeds the pulse off the island. Multiply-only pool.
                // Numbers below are placeholders for the user to tune for
                // pillar-creation difficulty.
                {
                  kind: 'formationPuzzle',
                  flagPrefix: 'yanshiStabilizer',
                  displayName: 'Island Stabilizer',
                  layout: `
  .    . o5 . .
  .    . .  . .
  o2:< . .  . o2:>
  .    . .  . .
  .    . .  . .
  .    . s1 . .
                  `,
                  pool: {
                    nodes: [
                      { nodeId: 'splitTwo', count: 3 },
                      { nodeId: 'mergeTo5', count: 3 },
                      { nodeId: 'turnRight', count: 3 },
                      { nodeId: 'turnLeft', count: 3 },
                      { nodeId: 'forkLeft', count: 3 },
                      { nodeId: 'forkRight', count: 3 },
                      { nodeId: 'addTwo', count: 1 },
                      { nodeId: 'flatForward', count: 1 },
                    ],
                    glyphs: [],
                  },
                  winCondition: [
                    { glyph: 'o5', minActivated: 1 },
                    { glyph: 'o2', minActivated: 2 },
                  ],
                  success: [
                    {
                      kind: 'text',
                      text: "You feel the slab settle as the next pulse runs the carving's full track and exits clean off the rim of the island. The pulse after that comes through your palms, and the one after that, each one running the same route. You hold the carving until you can trace the geometry of the stabilizer with your eyes shut, the qi pouring through you into the slab as it goes.",
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('pillarCreation', 'Late') * 0.4),
                    },
                    {
                      kind: 'craftSkill',
                      amount: '18',
                      realm: 'pillarCreation',
                      realmProgress: 'Late',
                    },
                    {
                      kind: 'reputation',
                      amount: '1',
                      name: shenTianCourtName,
                      max: 'revered',
                    },
                  ],
                  failure: [
                    {
                      kind: 'text',
                      text: 'You feel the carving flicker out under your hand and the next pulse cracks sideways up through the slab into your wrists. You pull back and find better footing.',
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
      rarity: 'incandescent',
      condition: '1',
      cooldown: {
        min: 2,
        max: 4,
        key: 'lowerYanshiYunIslandEmperorEncounter',
      },
      event: [
        {
          kind: 'text',
          text: "You feel the qi change before you reach the ridge. Not the island's usual saturation but something compressed, forced. Two vast presences pushing against each other from opposite ends. You crest the rise and see them. A Linghuang Weaver Emperor and a Tianshan Junwang Emperor, each holding ground. The space between them is empty. Nothing with any sense remains in it.",
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Retreat to safety',
              children: [
                {
                  kind: 'text',
                  text: 'You back off the ridge and take a long route around. The pressure fades as the distance grows.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'End the conflict',
              children: [
                {
                  kind: 'combat',
                  enemies: [alpha(linghuangWeaverEmperor), alpha(tianshanJunwangEmperor)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'Both emperors fall. The compressed qi between them releases all at once, flooding the ridge. Your reward claimed.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('pillarCreation', 'Late') * 0.7),
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'You are caught between two sovereign-level presences and the gap closes fast. You retreat before the pressure becomes lethal.',
                    },
                    {
                      kind: 'exit',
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
      event: [
        //rare encounter with all the bosses here, conjunction of the beasts but for PC bosses, they're absorbing qither released from something that created a massive crater, itll end up being the zengxie shard
        {
          kind: 'text',
          text: `As you arrive to another of the floating Yanshi Yun islands, you are hit with a wave of pure primordial qither, stunning you temporarily. And its good you paused when you did, as you recover, you see four massive, qi-bloated beasts surrounding a crater that sources the qither.`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Leave before getting noticed.',
              children: [
                {
                  kind: 'text',
                  text: `Stealthily withdrawing, making sure to not attract the attention of the beasts in front of you, you manage to escape without a sound.`,
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Approach the crater and beasts.',
              children: [],
            },
          ],
        },
        {
          kind: 'text',
          text: `As you step forward all four beasts arouse from their stupor and roar in rage at your interruption of their heaven granted opportunity.`,
        },
        {
          kind: 'combat',
          enemies: [
            alpha(linghuangWeaverEmperor),
            alpha(shujingOscillatorEmperor),
            alpha(tianshanJunwangEmperor),
            alpha(yumaoEmperor),
          ],
          victory: [
            {
              kind: 'text',
              text: `As these four of the emperors of the islands crumble and still, the qither previously absorbed floods out over you.`,
            },
            {
              kind: 'qi',
              amount: '' + getBreakthroughQi('pillarCreation', 'Late'),
            },
            {
              kind: 'text',
              text: `With the qi flood absorbed, you step to the lip of the crater to examine what these paragons were so enamored by.`,
            },
            {
              kind: 'text',
              text: `Within the boundlessly deep crater, you see a glimmering shard of luminescence. Waves and waves of primordial qi assault you as you step ever closer to the source.`,
            },
            {
              kind: 'changeHp',
              amount: '-hp/5',
            },
            {
              kind: 'text',
              condition: `hp == 1`,
              text: `The powerful waves of qither force you back, leaving you unable to claim your prize.`,
            },
            {
              kind: `exit`,
              condition: `hp == 1`,
            },
            {
              kind: 'text',
              text: `Despite the onslaught of chaotic energies damaging you on your approach, you make it to the depths, and grab ahold of the mysterious item.`,
            },
            {
              kind: 'addItem',
              item: {
                name: tEnhanceExcess.name,
              },
              amount: '1',
            },
            {
              kind: 'flag',
              flag: zengxieShardFound,
              value: '1',
              global: true,
            },
            {
              kind: 'text',
              text: `As you store the mysterious shard within your soul pillar for use later, the energies disperse, allowing you to leave freely.`,
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: `The triumphant emperors of the land roar as you flee for your life, before returning to absorb the qither being emitted from the crater.`,
            },
          ],
        },
      ],
      rarity: 'transcendent',
      triggerChance: 0.01,
      pity: true,
      condition: `${zengxieShardFound} != 1`,
    },
  ],
  enemies: [
    {
      enemy: linghuangWeaver,
      intro: [
        {
          kind: 'text',
          text: "The world twists around you as something... strange descends from the mists shrouding the island. It has a vague humanoid shape, a body of twisting threads and sparking power. It's arms flicker as the jerk to and fro, plucking at unseen threads that spiral out to settle on the ground. It turns to you, it's gaze hostile and predatory.",
        },
      ],
      rarity: 'mundane',
      condition: `1`,
    },
    {
      enemy: shujingOscillator,
      intro: [
        {
          kind: 'text',
          text: "A colossus of crystal and qi-infused rock strides out on the slopes before you. It is a massive creature, the gems of it's form glinting in the light. After each step it freezes, a flash of energy pulsing over it and repelling the mists that swirl through the air. A barrier you know will deflect any attack you can throw at it. Damaging such a beast will be a test of timing and precision, for it will not be easy to break through such defences.",
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
    {
      enemy: tianshanJunwang,
      intro: [
        {
          kind: 'text',
          text: 'The strange floating rock of the Yanshi Yun island chain floats lazily through the air. Then, suddenly, it begins to coalesce, a huge golem of rock forming before your very eyes. Qi sparks between the stones, the distinct forms of a arms, legs, and a semblance of a head forming from nothing. Then it drops, a massive fist crashing down to the ground. More rocks swirl up and around it as the beast turns towards you, hate palpable in the air.',
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
    {
      enemy: yumao,
      intro: [
        {
          kind: 'text',
          text: 'A storm of feathers heralds the arrival of a terrifying beast. Six wings, each flapping furiously to keep a humanoid figure aloft. The face of the figure is empty, staring off into an unknown distance. An expression that feels so wrong it sends shivers down your spine. Slowly, it twists towards you, eyes unfocused but aware. You can feel its attention. It is watching you. And it hates.',
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
  ],
  mapEvents: [
    {
      name: linghuangWeaverEmperor.name,
      realm: 'pillarCreation',
      condition: 'yearMonth == 1 || yearMonth == 2 || yearMonth == 3',
      image: linghuangWeaverEmperor.image,
      persist: 0,
      cooldown: { min: 0, max: 0 },
      event: [
        {
          kind: 'text',
          text: "The world twists around you as something... strange descends from the mists shrouding the island. I has a vague humanoid shape, a body of twisting threads and sparking power. It's arms flicker as the jerk to and fro, plucking at unseen threads that reach out spiral out to settle on the ground. It turns to you, it's gaze hostile and predatory.",
        },
        {
          kind: 'combat',
          enemies: [linghuangWeaverEmperor],
          victory: [
            {
              kind: 'text',
              text: `The ${linghuangWeaverEmperor.name} falls before you.`,
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: `The ${linghuangWeaverEmperor.name} proves too much for you, and you are forced to flee.`,
            },
          ],
        },
      ],
    },
    {
      name: shujingOscillatorEmperor.name,
      realm: 'pillarCreation',
      condition: 'yearMonth == 4 || yearMonth == 5 || yearMonth == 6',
      image: shujingOscillatorEmperor.image,
      persist: 0,
      cooldown: { min: 0, max: 0 },
      event: [
        {
          kind: 'text',
          text: 'A colossus of crystal and qi-infused rock strides out on the slopes before you. It is a massive creature, the gems of its form glinting in the light. After each step it freezes, a flash of energy pulsing over it and repelling the mists that swirl through the air. A barrier you know will deflect any attack you can throw at it. Damaging such a beast will be a test of timing and precision, for it will not be easy to break through such defences.',
        },
        {
          kind: 'combat',
          enemies: [shujingOscillatorEmperor],
          victory: [
            {
              kind: 'text',
              text: `The ${shujingOscillatorEmperor.name} falls before you.`,
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: `The ${shujingOscillatorEmperor.name} proves too much for you, and you are forced to flee.`,
            },
          ],
        },
      ],
    },
    {
      name: tianshanJunwangEmperor.name,
      realm: 'pillarCreation',
      condition: 'yearMonth == 7 || yearMonth == 8 || yearMonth == 9',
      image: tianshanJunwangEmperor.image,
      persist: 0,
      cooldown: { min: 0, max: 0 },
      event: [
        {
          kind: 'text',
          text: 'The strange floating rock of the Yanshi Yun island chain floats lazily through the air. Then, suddenly, it begins to coalesce, a huge golem of rock forming before your very eyes. Qi sparks between the stones, the distinct forms of a arms, legs, and a semblance of a head forming from nothing. Then it drops, a massive fist crashing down to the ground. More rocks swirl up and around it as the beast turns towards you, hate palpable in the air.',
        },
        {
          kind: 'combat',
          enemies: [tianshanJunwangEmperor],
          victory: [
            {
              kind: 'text',
              text: `The ${tianshanJunwangEmperor.name} falls before you.`,
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: `The ${tianshanJunwangEmperor.name} proves too much for you, and you are forced to flee.`,
            },
          ],
        },
      ],
    },
    {
      name: yumaoEmperor.name,
      realm: 'pillarCreation',
      condition: 'yearMonth == 10 || yearMonth == 11 || yearMonth == 12',
      image: yumaoEmperor.image,
      persist: 0,
      cooldown: { min: 0, max: 0 },
      event: [
        {
          kind: 'text',
          text: 'A storm of feathers heralds the arrival of a terrifying beast. Six wings, each flapping furiously to keep a humanoid figure aloft. The face of the figure is empty, staring off into an unknown distance. An expression that feels so wrong it sends shivers down your spine. Slowly, it twists towards you, eyes unfocused but aware. You can feel its attention. It is watching you. And it hates.',
        },
        {
          kind: 'combat',
          enemies: [yumaoEmperor],
          victory: [
            {
              kind: 'text',
              text: `The ${yumaoEmperor.name} falls before you.`,
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: `The ${yumaoEmperor.name} proves too much for you, and you are forced to flee.`,
            },
          ],
        },
      ],
    },
  ],

  worldMap: {
    generation: 'variant',
    bounds: {
      commands: [
        { mode: 'paint', width: 180, points: [{ x: 2822.1732818889086, y: -3022.6894866296584 }, { x: 2828.500745049421, y: -3020.580332242821 }, { x: 2836.937362596771, y: -3016.362023469146 }, { x: 2853.8105976914712, y: -3012.1437146954713 }, { x: 2879.120450333521, y: -3007.925405921796 }, { x: 2908.648611749246, y: -3005.8162515349586 }, { x: 2948.7225450991587, y: -3005.8162515349586 }, { x: 2986.6873240622335, y: -3005.8162515349586 }, { x: 3024.652103025309, y: -3003.707097148121 }, { x: 3064.726036375221, y: -3001.597942761284 }, { x: 3104.799969725134, y: -2997.3796339876085 }, { x: 3151.201366235559, y: -2993.1613252139337 }, { x: 3199.7119171328213, y: -2988.9430164402584 }, { x: 3239.7858504827336, y: -2986.833862053421 }, { x: 3275.6414750589715, y: -2982.615553279746 }, { x: 3305.1696364746963, y: -2980.5063988929087 }, { x: 3330.479489116746, y: -2980.5063988929087 }, { x: 3357.898496145634, y: -2976.2880901192334 }, { x: 3383.208348787684, y: -2976.2880901192334 }, { x: 3408.518201429734, y: -2974.178935732396 }, { x: 3429.609745298109, y: -2972.0697813455586 }, { x: 3446.482980392809, y: -2967.8514725718837 }, { x: 3459.137906713834, y: -2963.6331637982084 }, { x: 3469.6836786480217, y: -2957.305700637696 }, { x: 3480.229450582209, y: -2948.869083090346 }, { x: 3486.5569137427215, y: -2938.3233111561585 }, { x: 3490.7752225163968, y: -2925.6683848351336 }, { x: 3492.884376903234, y: -2910.904304127271 }, { x: 3492.884376903234, y: -2898.249377806246 }, { x: 3490.7752225163968, y: -2887.7036058720587 }, { x: 3486.5569137427215, y: -2881.376142711546 }, { x: 3478.1202961953713, y: -2877.157833937871 }, { x: 3471.792833034859, y: -2868.721216390521 }, { x: 3463.356215487509, y: -2860.284598843171 }, { x: 3454.919597940159, y: -2851.847981295821 }, { x: 3446.482980392809, y: -2841.3022093616332 }, { x: 3438.046362845459, y: -2828.6472830406083 }, { x: 3423.2822821375967, y: -2820.2106654932586 }, { x: 3400.081583882384, y: -2809.664893559071 }, { x: 3372.6625768534964, y: -2790.6825040775334 }, { x: 3351.5710329851213, y: -2767.481805822321 }, { x: 3330.479489116746, y: -2737.9536444065957 }, { x: 3307.2787908615337, y: -2708.425482990871 }, { x: 3279.8597838326464, y: -2683.115630348821 }, { x: 3250.331622416921, y: -2657.8057777067706 }, { x: 3229.2400785485465, y: -2636.7142338383956 }, { x: 3212.3668434538463, y: -2617.7318443568583 }, { x: 3197.602762745984, y: -2600.858609262158 }, { x: 3182.838682038121, y: -2588.203682941133 }, { x: 3172.292910103934, y: -2579.767065393783 }, { x: 3159.6379837829086, y: -2573.4396022332708 }, { x: 3146.9830574618836, y: -2569.221293459596 }, { x: 3134.3281311408587, y: -2567.112139072758 }, { x: 3121.6732048198337, y: -2565.0029846859206 }, { x: 3111.127432885646, y: -2565.0029846859206 }, { x: 3100.5816609514586, y: -2562.893830299083 }, { x: 3092.1450434041085, y: -2562.893830299083 }, { x: 3083.708425856759, y: -2562.893830299083 }, { x: 3075.2718083094087, y: -2562.893830299083 }, { x: 3066.8351907620586, y: -2562.893830299083 }, { x: 3058.398573214709, y: -2571.3304478464333 }, { x: 3049.961955667359, y: -2583.9853741674583 }, { x: 3035.197874959496, y: -2598.7494548753207 }, { x: 3020.4337942516336, y: -2617.7318443568583 }, { x: 3001.4514047700964, y: -2632.4959250647207 }, { x: 2986.6873240622335, y: -2645.1508513857457 }, { x: 2971.923243354371, y: -2655.696623319933 }, { x: 2959.268317033346, y: -2666.2423952541208 }, { x: 2948.7225450991587, y: -2674.679012801471 }, { x: 2936.0676187781337, y: -2685.2247847356584 }, { x: 2921.303538070271, y: -2699.988865443521 }, { x: 2906.5394573624085, y: -2714.752946151383 }, { x: 2895.993685428221, y: -2725.2987180855707 }, { x: 2887.557067880871, y: -2735.8444900197583 }, { x: 2881.2296047203586, y: -2744.2811075671084 }, { x: 2874.902141559846, y: -2754.826879501296 }, { x: 2868.5746783993336, y: -2767.481805822321 }, { x: 2858.028906465146, y: -2780.136732143346 }, { x: 2847.4831345309585, y: -2794.9008128512082 }, { x: 2841.155671370446, y: -2809.664893559071 }, { x: 2836.937362596771, y: -2820.2106654932586 }, { x: 2834.8282082099336, y: -2828.6472830406083 }, { x: 2830.6098994362583, y: -2839.193054974796 }, { x: 2828.500745049421, y: -2849.7388269089834 }, { x: 2826.3915906625834, y: -2862.3937532300083 }, { x: 2824.282436275746, y: -2879.2669883247086 }, { x: 2822.1732818889086, y: -2891.9219146457335 }, { x: 2822.1732818889086, y: -2904.5768409667585 }, { x: 2822.1732818889086, y: -2915.122612900946 }, { x: 2824.282436275746, y: -2927.777539221971 }, { x: 2826.3915906625834, y: -2940.432465542996 }, { x: 2828.500745049421, y: -2950.9782374771835 }, { x: 2834.8282082099336, y: -2963.6331637982084 }, { x: 2841.155671370446, y: -2978.3972445060713 }, { x: 2851.7014433046334, y: -2988.9430164402584 }, { x: 2870.683832786171, y: -3003.707097148121 }, { x: 2893.8845310413835, y: -3012.1437146954713 }, { x: 2921.303538070271, y: -3020.580332242821 }, { x: 2948.7225450991587, y: -3024.7986410164963 }, { x: 2980.3598609017213, y: -3024.7986410164963 }, { x: 3011.9971767042834, y: -3020.580332242821 }, { x: 3039.4161837331712, y: -3005.8162515349586 }, { x: 3064.726036375221, y: -2993.1613252139337 }, { x: 3092.1450434041085, y: -2974.178935732396 }, { x: 3115.3457416593214, y: -2963.6331637982084 }, { x: 3130.109822367184, y: -2957.305700637696 }, { x: 3119.5640504329963, y: -2944.6507743166712 }, { x: 3087.9267346304337, y: -2931.995847995646 }, { x: 3041.5253381200087, y: -2917.2317672877834 }, { x: 3001.4514047700964, y: -2900.3585321930836 }, { x: 2971.923243354371, y: -2875.0486795510333 }, { x: 2957.159162646509, y: -2858.1754444563335 }, { x: 2952.9408538728335, y: -2849.7388269089834 }, { x: 2961.3774714201836, y: -2841.3022093616332 }, { x: 2986.6873240622335, y: -2832.8655918142836 }, { x: 3035.197874959496, y: -2822.319819880096 }, { x: 3102.690815338296, y: -2813.883202332746 }, { x: 3168.0746013302587, y: -2807.5557391722336 }, { x: 3203.930225906496, y: -2803.3374303985584 }, { x: 3212.3668434538463, y: -2801.228276011721 }, { x: 3206.039380293334, y: -2799.1191216248835 }, { x: 3184.947836424959, y: -2797.009967238046 }, { x: 3153.3105206223963, y: -2794.9008128512082 }, { x: 3125.8915135935085, y: -2788.573349690696 }, { x: 3102.690815338296, y: -2780.136732143346 }, { x: 3094.2541977909464, y: -2769.5909602091583 }, { x: 3092.1450434041085, y: -2763.263497048646 }, { x: 3102.690815338296, y: -2754.826879501296 }, { x: 3125.8915135935085, y: -2752.7177251144585 }, { x: 3163.856292556584, y: -2752.7177251144585 }, { x: 3216.585152227521, y: -2765.3726514354835 }, { x: 3267.2048575116214, y: -2786.4641953038586 }, { x: 3307.2787908615337, y: -2809.664893559071 }, { x: 3336.806952277259, y: -2834.974746201121 }, { x: 3362.116804919309, y: -2860.284598843171 }, { x: 3372.6625768534964, y: -2879.2669883247086 }, { x: 3372.6625768534964, y: -2896.1402234194084 }, { x: 3366.335113692984, y: -2908.7951497404333 }, { x: 3360.0076505324714, y: -2917.2317672877834 }, { x: 3351.5710329851213, y: -2919.340921674621 }, { x: 3343.1344154377716, y: -2917.2317672877834 }, { x: 3326.2611803430714, y: -2910.904304127271 }, { x: 3300.9513277010215, y: -2902.467686579921 }, { x: 3256.659085577434, y: -2891.9219146457335 }, { x: 3214.4759978406837, y: -2879.2669883247086 }, { x: 3187.0569908117964, y: -2870.8303707773584 }, { x: 3176.511218877609, y: -2866.6120620036836 }, { x: 3187.0569908117964, y: -2872.939525164196 }, { x: 3197.602762745984, y: -2881.376142711546 }, { x: 3203.930225906496, y: -2891.9219146457335 }, { x: 3208.1485346801715, y: -2902.467686579921 }, { x: 3210.257689067009, y: -2908.7951497404333 }, { x: 3210.257689067009, y: -2915.122612900946 }, { x: 3210.257689067009, y: -2923.559230448296 }, { x: 3208.1485346801715, y: -2931.995847995646 }, { x: 3199.7119171328213, y: -2940.432465542996 }, { x: 3172.292910103934, y: -2957.305700637696 }, { x: 3121.6732048198337, y: -2976.2880901192334 }, { x: 3062.6168819883837, y: -2993.1613252139337 }, { x: 3024.652103025309, y: -3003.707097148121 }, { x: 3007.7788679306086, y: -3010.0345603086334 }, { x: 3005.669713543771, y: -3022.6894866296584 }, { x: 3014.1063310911213, y: -3035.344412950684 }, { x: 3026.7612574121463, y: -3056.4359568190584 }, { x: 3041.5253381200087, y: -3079.636655074271 }, { x: 3056.289418827871, y: -3102.8373533294834 }, { x: 3071.053499535734, y: -3123.9288971978585 }, { x: 3081.5992714699214, y: -3140.802132292559 }, { x: 3092.1450434041085, y: -3151.3479042267463 }, { x: 3104.799969725134, y: -3157.6753673872586 }, { x: 3117.454896046159, y: -3164.0028305477713 }, { x: 3134.3281311408587, y: -3172.4394480951214 }, { x: 3157.528829396071, y: -3185.0943744161464 }, { x: 3189.166145198634, y: -3195.640146350334 }, { x: 3225.0217697748712, y: -3206.1859182845214 }, { x: 3256.659085577434, y: -3212.5133814450337 }, { x: 3290.405555766834, y: -3216.731690218709 }, { x: 3315.715408408884, y: -3220.949998992384 }, { x: 3343.1344154377716, y: -3227.277462152896 }, { x: 3374.771731240334, y: -3235.714079700246 }, { x: 3408.518201429734, y: -3235.714079700246 }, { x: 3440.1555172322965, y: -3233.604925313409 }, { x: 3471.792833034859, y: -3229.386616539734 }, { x: 3501.320994450584, y: -3225.1683077660587 }, { x: 3526.630847092634, y: -3220.949998992384 }, { x: 3549.8315453478467, y: -3216.731690218709 }, { x: 3566.7047804425465, y: -3212.5133814450337 }, { x: 3575.1413979898966, y: -3208.295072671359 }, { x: 3585.687169924084, y: -3204.0767638976836 }, { x: 3596.2329418582717, y: -3197.7493007371713 }, { x: 3610.997022566134, y: -3193.530991963496 }, { x: 3619.433640113484, y: -3189.312683189821 }, { x: 3629.9794120476718, y: -3180.876065642471 }, { x: 3646.8526471423716, y: -3174.548602481959 }, { x: 3667.9441910107466, y: -3161.893676160934 }, { x: 3686.9265804922843, y: -3153.4570586135837 }, { x: 3703.799815586984, y: -3145.0204410662336 }, { x: 3710.127278747497, y: -3140.802132292559 }, { x: 3708.0181243606594, y: -3130.2563603583712 }, { x: 3695.3631980396344, y: -3117.6014340373463 }, { x: 3678.489962944934, y: -3094.400735782134 }, { x: 3659.5075734633965, y: -3069.090883140084 }, { x: 3642.6343383686967, y: -3043.7810304980335 }, { x: 3621.5427945003216, y: -3022.6894866296584 }, { x: 3602.560405018784, y: -3007.925405921796 }, { x: 3581.4688611504093, y: -2997.3796339876085 }, { x: 3564.595626055709, y: -2986.833862053421 }, { x: 3551.940699734684, y: -2978.3972445060713 }, { x: 3541.3949278004966, y: -2972.0697813455586 }, { x: 3524.521692705797, y: -2972.0697813455586 }, { x: 3507.6484576110965, y: -2974.178935732396 }, { x: 3473.9019874216965, y: -2988.9430164402584 }, { x: 3429.609745298109, y: -3016.362023469146 }, { x: 3393.7541207218715, y: -3043.7810304980335 }, { x: 3368.4442680798215, y: -3069.090883140084 }, { x: 3362.116804919309, y: -3085.9641182347837 }, { x: 3366.335113692984, y: -3100.728198942646 }, { x: 3393.7541207218715, y: -3113.383125263671 }, { x: 3438.046362845459, y: -3123.9288971978585 }, { x: 3473.9019874216965, y: -3130.2563603583712 }, { x: 3484.447759355884, y: -3132.3655147452087 }, { x: 3473.9019874216965, y: -3132.3655147452087 }, { x: 3435.9372084586216, y: -3132.3655147452087 }, { x: 3370.553422466659, y: -3132.3655147452087 }, { x: 3290.405555766834, y: -3132.3655147452087 }, { x: 3214.4759978406837, y: -3128.147205971534 }, { x: 3151.201366235559, y: -3123.9288971978585 }, { x: 3111.127432885646, y: -3123.9288971978585 }, { x: 3081.5992714699214, y: -3123.9288971978585 }, { x: 3054.1802644410336, y: -3128.147205971534 }, { x: 3022.542948638471, y: -3136.5838235188835 }, { x: 2999.3422503832585, y: -3147.129595453071 }, { x: 2980.3598609017213, y: -3157.6753673872586 }, { x: 2971.923243354371, y: -3166.1119849346087 }, { x: 2963.486625807021, y: -3159.784521774096 }, { x: 2957.159162646509, y: -3147.129595453071 }, { x: 2955.050008259671, y: -3132.3655147452087 }, { x: 2952.9408538728335, y: -3121.819742811021 }, { x: 2948.7225450991587, y: -3111.2739708768336 }, { x: 2946.6133907123212, y: -3102.8373533294834 }, { x: 2952.9408538728335, y: -3096.509890168971 }, { x: 2967.7049345806963, y: -3096.509890168971 }, { x: 2984.578169675396, y: -3102.8373533294834 }, { x: 3011.9971767042834, y: -3109.164816489996 }, { x: 3052.071110054196, y: -3117.6014340373463 }, { x: 3106.9091241119713, y: -3128.147205971534 }, { x: 3168.0746013302587, y: -3138.6929779057214 }, { x: 3237.676696095896, y: -3145.0204410662336 }, { x: 3300.9513277010215, y: -3151.3479042267463 }, { x: 3357.898496145634, y: -3155.566213000421 }, { x: 3414.8456645902465, y: -3157.6753673872586 }, { x: 3461.2470611006715, y: -3159.784521774096 }, { x: 3503.4301488374217, y: -3164.0028305477713 }, { x: 3547.7223909610093, y: -3166.1119849346087 }, { x: 3589.905478697759, y: -3166.1119849346087 }, { x: 3623.651948887159, y: -3161.893676160934 }, { x: 3646.8526471423716, y: -3155.566213000421 }, { x: 3661.6167278502344, y: -3149.238749839909 }, { x: 3672.162499784422, y: -3140.802132292559 }, { x: 3682.708271718609, y: -3132.3655147452087 }, { x: 3693.2540436527966, y: -3126.0380515846964 }, { x: 3705.908969973822, y: -3119.7105884241837 }, { x: 3710.127278747497, y: -3113.383125263671 }, { x: 3710.127278747497, y: -3102.8373533294834 }, { x: 3710.127278747497, y: -3085.9641182347837 }, { x: 3708.0181243606594, y: -3062.763419979571 }, { x: 3703.799815586984, y: -3033.235258563846 }, { x: 3699.5815068133093, y: -3007.925405921796 }, { x: 3689.0357348791217, y: -2982.615553279746 }, { x: 3676.3808085580968, y: -2955.1965462508583 }, { x: 3665.835036623909, y: -2931.995847995646 }, { x: 3661.6167278502344, y: -2906.685995353596 }, { x: 3657.398419076559, y: -2883.4852970983834 }, { x: 3655.2892646897217, y: -2868.721216390521 }, { x: 3646.8526471423716, y: -2853.9571356826586 }, { x: 3634.1977208213466, y: -2837.0839005879584 }, { x: 3621.5427945003216, y: -2826.538128653771 }, { x: 3606.7787137924593, y: -2818.1015111064207 }, { x: 3592.0146330845964, y: -2811.7740479459085 }, { x: 3577.250552376734, y: -2809.664893559071 }, { x: 3560.3773172820343, y: -2803.3374303985584 }, { x: 3547.7223909610093, y: -2794.9008128512082 }, { x: 3537.1766190268218, y: -2786.4641953038586 }, { x: 3530.849155866309, y: -2780.136732143346 }, { x: 3522.412538318959, y: -2780.136732143346 }, { x: 3507.6484576110965, y: -2780.136732143346 }, { x: 3482.3386049690466, y: -2782.2458865301833 }, { x: 3452.8104435533214, y: -2782.2458865301833 }, { x: 3425.391436524434, y: -2775.918423369671 }, { x: 3402.1907382692216, y: -2763.263497048646 }, { x: 3387.4266575613588, y: -2750.6085707276206 }, { x: 3376.8808856271717, y: -2740.0627987934336 }, { x: 3370.553422466659, y: -2737.9536444065957 }, { x: 3364.2259593061463, y: -2737.9536444065957 }, { x: 3353.680187371959, y: -2737.9536444065957 }, { x: 3343.1344154377716, y: -2737.9536444065957 }, { x: 3332.588643503584, y: -2735.8444900197583 }, { x: 3324.152025956234, y: -2731.6261812460834 }, { x: 3317.8245627957212, y: -2727.407872472408 }, { x: 3315.715408408884, y: -2733.735335632921 }] },
        { mode: 'paint', width: 180, points: [{ x: 3389.5358119481966, y: -3520.449921923309 }, { x: 3381.0991944008465, y: -3520.449921923309 }, { x: 3364.2259593061463, y: -3520.449921923309 }, { x: 3347.3527242114465, y: -3520.449921923309 }, { x: 3326.2611803430714, y: -3520.449921923309 }, { x: 3307.2787908615337, y: -3516.231613149634 }, { x: 3292.5147101536713, y: -3509.9041499891214 }, { x: 3279.8597838326464, y: -3503.576686828609 }, { x: 3267.2048575116214, y: -3493.0309148944216 }, { x: 3250.331622416921, y: -3486.703451733909 }, { x: 3237.676696095896, y: -3478.266834186559 }, { x: 3225.0217697748712, y: -3471.9393710260465 }, { x: 3216.585152227521, y: -3469.830216639209 }, { x: 3235.567541709059, y: -3471.9393710260465 }, { x: 3254.5499311905965, y: -3480.3759885733966 }, { x: 3277.750629445809, y: -3493.0309148944216 }, { x: 3305.1696364746963, y: -3505.6858412154465 }, { x: 3332.588643503584, y: -3516.231613149634 }, { x: 3364.2259593061463, y: -3526.7773850838216 }, { x: 3397.9724294955463, y: -3533.104848244334 }, { x: 3427.5005909112715, y: -3533.104848244334 }, { x: 3454.919597940159, y: -3533.104848244334 }, { x: 3480.229450582209, y: -3528.886539470659 }, { x: 3507.6484576110965, y: -3524.668230696984 }, { x: 3528.7400014794716, y: -3518.3407675364715 }, { x: 3545.6132365741714, y: -3512.013304375959 }, { x: 3562.4864716688717, y: -3503.576686828609 }, { x: 3577.250552376734, y: -3490.921760507584 }, { x: 3587.7963243109216, y: -3474.048525412884 }, { x: 3600.4512506319466, y: -3455.0661359313463 }, { x: 3610.997022566134, y: -3433.9745920629716 }, { x: 3615.2153313398094, y: -3414.992202581434 }, { x: 3617.324485726647, y: -3396.0098130998963 }, { x: 3615.2153313398094, y: -3379.1365780051965 }, { x: 3606.7787137924593, y: -3368.590806071009 }, { x: 3592.0146330845964, y: -3353.8267253631466 }, { x: 3570.923089216222, y: -3343.280953428959 }, { x: 3551.940699734684, y: -3330.626027107934 }, { x: 3526.630847092634, y: -3320.0802551737465 }, { x: 3503.4301488374217, y: -3313.752792013234 }, { x: 3480.229450582209, y: -3301.097865692209 }, { x: 3459.137906713834, y: -3290.5520937580213 }, { x: 3440.1555172322965, y: -3282.115476210671 }, { x: 3425.391436524434, y: -3277.8971674369964 }, { x: 3414.8456645902465, y: -3275.788013050159 }, { x: 3404.299892656059, y: -3275.788013050159 }, { x: 3393.7541207218715, y: -3275.788013050159 }, { x: 3383.208348787684, y: -3275.788013050159 }, { x: 3374.771731240334, y: -3275.788013050159 }, { x: 3362.116804919309, y: -3275.788013050159 }, { x: 3351.5710329851213, y: -3277.8971674369964 }, { x: 3332.588643503584, y: -3280.006321823834 }, { x: 3315.715408408884, y: -3286.3337849843465 }, { x: 3298.842173314184, y: -3292.6612481448587 }, { x: 3290.405555766834, y: -3298.9887113053715 }, { x: 3286.187246993159, y: -3311.6436376263964 }, { x: 3284.078092606321, y: -3330.626027107934 }, { x: 3284.078092606321, y: -3360.154188523659 }, { x: 3284.078092606321, y: -3387.5731955525466 }, { x: 3277.750629445809, y: -3406.555585034084 }, { x: 3275.6414750589715, y: -3417.1013569682714 }, { x: 3269.314011898459, y: -3400.2281218735716 }, { x: 3265.095703124784, y: -3385.4640411657087 }, { x: 3256.659085577434, y: -3366.4816516841715 }, { x: 3252.440776803759, y: -3355.935879749984 }, { x: 3271.4231662852962, y: -3358.0450341368214 }, { x: 3307.2787908615337, y: -3377.027423618359 }, { x: 3355.7893417587966, y: -3398.1189674867337 }, { x: 3408.518201429734, y: -3419.210511355109 }, { x: 3457.0287523269967, y: -3431.8654376761338 }, { x: 3478.1202961953713, y: -3431.8654376761338 }, { x: 3482.3386049690466, y: -3417.1013569682714 }, { x: 3478.1202961953713, y: -3404.4464306472464 }, { x: 3471.792833034859, y: -3387.5731955525466 }, { x: 3469.6836786480217, y: -3381.245732392034 }, { x: 3486.5569137427215, y: -3389.682349939384 }, { x: 3503.4301488374217, y: -3391.7915043262215 }, { x: 3522.412538318959, y: -3391.7915043262215 }, { x: 3543.504082187334, y: -3385.4640411657087 }, { x: 3566.7047804425465, y: -3379.1365780051965 }] },
        { mode: 'paint', width: 180, points: [{ x: 4003.2997385179096, y: -3600.597788623134 }, { x: 3982.2081946495346, y: -3602.7069430099714 }, { x: 3959.007496394322, y: -3604.8160973968093 }, { x: 3925.261026204922, y: -3609.034406170484 }, { x: 3883.077938468172, y: -3609.034406170484 }, { x: 3832.458233184072, y: -3609.034406170484 }, { x: 3775.5110647394595, y: -3604.8160973968093 }, { x: 3722.7822050685218, y: -3596.379479849459 }, { x: 3676.3808085580968, y: -3585.8337079152716 }, { x: 3638.416029595022, y: -3575.287935981084 }, { x: 3613.1061769529715, y: -3564.7421640468965 }, { x: 3600.4512506319466, y: -3549.978083339034 }, { x: 3592.0146330845964, y: -3541.541465791684 }, { x: 3583.5780155372468, y: -3545.759774565359 }, { x: 3573.032243603059, y: -3545.759774565359 }, { x: 3562.4864716688717, y: -3545.759774565359 }, { x: 3554.0498541215215, y: -3537.323157018009 }, { x: 3547.7223909610093, y: -3524.668230696984 }, { x: 3545.6132365741714, y: -3514.1224587627967 }, { x: 3545.6132365741714, y: -3505.6858412154465 }, { x: 3551.940699734684, y: -3495.140069281259 }, { x: 3564.595626055709, y: -3484.5942973470715 }, { x: 3587.7963243109216, y: -3467.7210622523717 }, { x: 3615.2153313398094, y: -3452.956981544509 }, { x: 3646.8526471423716, y: -3440.302055223484 }, { x: 3670.053345397584, y: -3431.8654376761338 }, { x: 3689.0357348791217, y: -3423.428820128784 }, { x: 3703.799815586984, y: -3417.1013569682714 }, { x: 3716.454741908009, y: -3417.1013569682714 }, { x: 3735.4371313895467, y: -3417.1013569682714 }, { x: 3771.292755965784, y: -3423.428820128784 }, { x: 3817.694152476209, y: -3440.302055223484 }, { x: 3872.5321665339843, y: -3469.830216639209 }, { x: 3921.0427174312467, y: -3499.358378054934 }, { x: 3961.1166507811595, y: -3528.886539470659 }, { x: 3990.6448121968847, y: -3549.978083339034 }, { x: 4011.7363560652593, y: -3566.851318433734 }, { x: 4020.1729736126094, y: -3583.724553528434 }, { x: 4022.282127999447, y: -3600.597788623134 }, { x: 4018.063819225772, y: -3613.252714944159 }, { x: 4007.5180472915845, y: -3625.9076412651843 }, { x: 4001.190584131072, y: -3632.2351044256966 }, { x: 3992.753966583722, y: -3615.361869330997 }, { x: 3984.317349036372, y: -3602.7069430099714 }, { x: 3973.7715771021844, y: -3579.506244754759 }, { x: 3954.7891876206468, y: -3554.196392112709 }, { x: 3929.479334978597, y: -3528.886539470659 }, { x: 3902.0603279497095, y: -3505.6858412154465 }, { x: 3872.5321665339843, y: -3484.5942973470715 }, { x: 3851.440622665609, y: -3469.830216639209 }, { x: 3834.5673875709094, y: -3461.393599091859 }, { x: 3828.2399244103967, y: -3461.393599091859 }, { x: 3824.021615636722, y: -3486.703451733909 }, { x: 3819.803306863047, y: -3522.5590763101463 }, { x: 3807.1483805420216, y: -3556.3055464995464 }, { x: 3781.8385278999717, y: -3587.942862302109 }, { x: 3748.0920577105717, y: -3606.9252517836467 }, { x: 3712.236433134334, y: -3611.1435605573215 }, { x: 3672.162499784422, y: -3609.034406170484 }, { x: 3642.6343383686967, y: -3594.2703254626217 }, { x: 3621.5427945003216, y: -3573.1787815942466 }, { x: 3613.1061769529715, y: -3549.978083339034 }, { x: 3608.8878681792967, y: -3533.104848244334 }, { x: 3610.997022566134, y: -3524.668230696984 }] },
        { mode: 'paint', width: 180, points: [{ x: 3944.2434156864592, y: -3687.0731184834717 }, { x: 3959.007496394322, y: -3684.9639640966343 }, { x: 3988.535657810047, y: -3680.745655322959 }, { x: 4024.3912823862847, y: -3674.4181921624468 }, { x: 4068.683524509872, y: -3674.4181921624468 }, { x: 4121.41238418081, y: -3670.1998833887715 }, { x: 4180.46870701226, y: -3665.9815746150966 }, { x: 4254.289110551572, y: -3663.872420228259 }, { x: 4330.2186684777225, y: -3659.654111454584 }, { x: 4401.929917630197, y: -3655.435802680909 }, { x: 4456.767931687973, y: -3651.2174939072343 }, { x: 4492.6235562642105, y: -3642.780876359884 }, { x: 4507.387636972073, y: -3630.125950038859 }, { x: 4513.715100132586, y: -3613.252714944159 }, { x: 4520.042563293098, y: -3581.6153991415968 }, { x: 4526.37002645361, y: -3541.541465791684 }, { x: 4532.697489614123, y: -3488.8126061207463 }, { x: 4532.697489614123, y: -3433.9745920629716 }, { x: 4528.479180840448, y: -3391.7915043262215 }, { x: 4513.715100132586, y: -3355.935879749984 }, { x: 4486.296093103698, y: -3326.407718334259 }, { x: 4454.658777301135, y: -3294.770402531696 }, { x: 4425.13061588541, y: -3256.8056235686213 }, { x: 4401.929917630197, y: -3214.622535831871 }, { x: 4385.056682535498, y: -3178.7669112556337 }, { x: 4366.07429305396, y: -3145.0204410662336 }, { x: 4344.982749185585, y: -3121.819742811021 }, { x: 4321.782050930373, y: -3109.164816489996 }, { x: 4298.58135267516, y: -3102.8373533294834 }, { x: 4277.489808806785, y: -3098.6190445558086 }, { x: 4264.834882485759, y: -3096.509890168971 }, { x: 4250.070801777897, y: -3094.400735782134 }, { x: 4239.5250298437095, y: -3092.2915813952964 }, { x: 4233.197566683197, y: -3088.073272621621 }, { x: 4222.651794749009, y: -3075.418346300596 }, { x: 4216.324331588497, y: -3071.2000375269213 }, { x: 4203.669405267472, y: -3066.981728753246 }, { x: 4188.90532455961, y: -3060.6542655927337 }, { x: 4180.46870701226, y: -3054.326802432221 }, { x: 4172.032089464909, y: -3045.890184884871 }, { x: 4165.704626304397, y: -3041.671876111196 }, { x: 4159.377163143885, y: -3033.235258563846 }, { x: 4153.049699983372, y: -3026.9077954033337 }, { x: 4144.6130824360225, y: -3020.580332242821 }, { x: 4138.28561927551, y: -3016.362023469146 }, { x: 4129.849001728159, y: -3037.4535673375212 }, { x: 4123.521538567647, y: -3088.073272621621 }, { x: 4100.3208403124345, y: -3151.3479042267463 }, { x: 4064.465215736197, y: -3216.731690218709 }, { x: 4024.3912823862847, y: -3288.442939371184 }, { x: 3994.8631209705595, y: -3368.590806071009 }, { x: 3967.444113941672, y: -3442.4112096103213 }, { x: 3944.2434156864592, y: -3507.794995602284 }, { x: 3931.5884893654343, y: -3554.196392112709 }, { x: 3925.261026204922, y: -3577.3970903679215 }, { x: 3931.5884893654343, y: -3571.069627207409 }, { x: 3952.6800332338094, y: -3530.9956938574965 }, { x: 3992.753966583722, y: -3455.0661359313463 }, { x: 4043.373671867822, y: -3364.372497297334 }, { x: 4085.556759604572, y: -3288.442939371184 }, { x: 4106.648303472947, y: -3252.5873147949465 }, { x: 4115.084921020297, y: -3252.5873147949465 }, { x: 4119.303229793972, y: -3288.442939371184 }, { x: 4121.41238418081, y: -3366.4816516841715 }, { x: 4117.194075407135, y: -3459.2844447050215 }, { x: 4117.194075407135, y: -3552.0872377258715 }, { x: 4121.41238418081, y: -3640.6717219730467 }, { x: 4138.28561927551, y: -3689.182272870309 }, { x: 4157.268008757047, y: -3697.6188904176593 }, { x: 4180.46870701226, y: -3684.9639640966343 }, { x: 4205.77855965431, y: -3644.8900307467215 }, { x: 4224.760949135847, y: -3592.1611710757843 }, { x: 4231.08841229636, y: -3524.668230696984 }, { x: 4231.08841229636, y: -3448.738672770834 }, { x: 4222.651794749009, y: -3389.682349939384 }, { x: 4214.21517720166, y: -3347.499262202634 }, { x: 4214.21517720166, y: -3332.7351814947715 }, { x: 4224.760949135847, y: -3330.626027107934 }, { x: 4258.507419325248, y: -3360.154188523659 }, { x: 4307.01797022251, y: -3408.6647394209213 }, { x: 4347.091903572423, y: -3457.175290318184 }, { x: 4380.838373761822, y: -3497.2492236680964 }, { x: 4406.148226403873, y: -3522.5590763101463 }, { x: 4416.693998338061, y: -3526.7773850838216 }, { x: 4418.803152724898, y: -3516.231613149634 }, { x: 4408.25738079071, y: -3484.5942973470715 }, { x: 4382.94752814866, y: -3438.1929008366465 }, { x: 4347.091903572423, y: -3381.245732392034 }, { x: 4311.236278996184, y: -3320.0802551737465 }, { x: 4285.9264263541345, y: -3271.5697042764837 }, { x: 4271.162345646272, y: -3242.041542860759 }, { x: 4260.616573712085, y: -3225.1683077660587 }, { x: 4254.289110551572, y: -3216.731690218709 }, { x: 4254.289110551572, y: -3210.4042270581963 }, { x: 4254.289110551572, y: -3201.967609510846 }, { x: 4247.96164739106, y: -3189.312683189821 }, { x: 4235.306721070035, y: -3176.6577568687962 }, { x: 4220.542640362172, y: -3164.0028305477713 }, { x: 4201.560250880635, y: -3153.4570586135837 }, { x: 4182.577861399097, y: -3149.238749839909 }, { x: 4165.704626304397, y: -3149.238749839909 }, { x: 4150.940545596534, y: -3166.1119849346087 }, { x: 4138.28561927551, y: -3187.203528802984 }, { x: 4131.958156114997, y: -3206.1859182845214 }, { x: 4125.630692954484, y: -3220.949998992384 }, { x: 4121.41238418081, y: -3231.4957709265714 }, { x: 4115.084921020297, y: -3242.041542860759 }, { x: 4100.3208403124345, y: -3254.696469181784 }, { x: 4083.4476052177347, y: -3277.8971674369964 }, { x: 4062.3560613493596, y: -3298.9887113053715 }, { x: 4049.7011350283346, y: -3311.6436376263964 }, { x: 4041.2645174809845, y: -3315.8619464000712 }, { x: 4034.937054320472, y: -3320.0802551737465 }, { x: 4020.1729736126094, y: -3322.189409560584 }, { x: 3996.972275357397, y: -3334.844335881609 }, { x: 3965.3349595548343, y: -3353.8267253631466 }, { x: 3931.5884893654343, y: -3381.245732392034 }, { x: 3908.3877911102218, y: -3402.337276260409 }, { x: 3902.0603279497095, y: -3406.555585034084 }, { x: 3897.8420191760342, y: -3383.3548867788713 }, { x: 3906.2786367233844, y: -3349.6084165894713 }, { x: 3921.0427174312467, y: -3307.425328852721 }, { x: 3935.8067981391096, y: -3284.2246305975086 }, { x: 3942.134261299622, y: -3282.115476210671 }, { x: 3946.352570073297, y: -3288.442939371184 }, { x: 3948.4617244601345, y: -3309.534483239559 }, { x: 3948.4617244601345, y: -3330.626027107934 }, { x: 3948.4617244601345, y: -3343.280953428959 }] },
        { mode: 'paint', width: 180, points: [{ x: 3925.261026204922, y: -3417.1013569682714 }, { x: 3923.1518718180846, y: -3406.555585034084 }, { x: 3921.0427174312467, y: -3387.5731955525466 }, { x: 3921.0427174312467, y: -3358.0450341368214 }, { x: 3921.0427174312467, y: -3324.2985639474214 }, { x: 3910.4969454970596, y: -3284.2246305975086 }, { x: 3887.2962472418467, y: -3244.1506972475963 }, { x: 3855.6589314392845, y: -3208.295072671359 }, { x: 3811.366689315697, y: -3176.6577568687962 }, { x: 3771.292755965784, y: -3153.4570586135837 }, { x: 3745.9829033237343, y: -3142.911286679396 }, { x: 3729.1096682290345, y: -3134.474669132046 }, { x: 3716.454741908009, y: -3130.2563603583712 }, { x: 3710.127278747497, y: -3123.9288971978585 }, { x: 3705.908969973822, y: -3115.492279650509 }, { x: 3705.908969973822, y: -3109.164816489996 }, { x: 3703.799815586984, y: -3102.8373533294834 }, { x: 3693.2540436527966, y: -3102.8373533294834 }, { x: 3691.144889265959, y: -3115.492279650509 }, { x: 3691.144889265959, y: -3151.3479042267463 }, { x: 3691.144889265959, y: -3193.530991963496 }, { x: 3686.9265804922843, y: -3235.714079700246 }, { x: 3678.489962944934, y: -3286.3337849843465 }, { x: 3663.725882237072, y: -3334.844335881609 }, { x: 3653.1801103028843, y: -3362.2633429104962 }, { x: 3646.8526471423716, y: -3372.809114844684 }, { x: 3640.5251839818593, y: -3360.154188523659 }, { x: 3640.5251839818593, y: -3332.7351814947715 }, { x: 3646.8526471423716, y: -3296.879556918534 }, { x: 3653.1801103028843, y: -3267.351395502809 }, { x: 3659.5075734633965, y: -3248.369006021271 }, { x: 3667.9441910107466, y: -3242.041542860759 }, { x: 3674.2716541712593, y: -3246.2598516344337 }, { x: 3693.2540436527966, y: -3269.4605498896462 }, { x: 3710.127278747497, y: -3301.097865692209 }, { x: 3724.891359455359, y: -3330.626027107934 }, { x: 3745.9829033237343, y: -3364.372497297334 }, { x: 3767.0744471921093, y: -3381.245732392034 }, { x: 3783.947682286809, y: -3385.4640411657087 }, { x: 3794.4934542209967, y: -3381.245732392034 }, { x: 3802.930071768347, y: -3364.372497297334 }, { x: 3813.4758437025343, y: -3345.3901078157965 }, { x: 3826.1307700235593, y: -3330.626027107934 }, { x: 3838.7856963445843, y: -3328.516872721096 }, { x: 3847.2223138919344, y: -3328.516872721096 }, { x: 3855.6589314392845, y: -3332.7351814947715 }, { x: 3861.9863945997968, y: -3334.844335881609 }] },
        { mode: 'paint', width: 180, points: [{ x: 3893.6237104023594, y: -3223.0591533792212 }, { x: 3899.951173562872, y: -3216.731690218709 }, { x: 3918.9335630444093, y: -3206.1859182845214 }, { x: 3940.0251069127844, y: -3195.640146350334 }, { x: 3965.3349595548343, y: -3189.312683189821 }, { x: 3984.317349036372, y: -3187.203528802984 }, { x: 3996.972275357397, y: -3182.985220029309 }, { x: 4003.2997385179096, y: -3182.985220029309 }, { x: 4018.063819225772, y: -3176.6577568687962 }, { x: 4030.718745546797, y: -3172.4394480951214 }, { x: 4047.5919806414972, y: -3170.3302937082835 }, { x: 4066.5743701230344, y: -3166.1119849346087 }, { x: 4085.556759604572, y: -3164.0028305477713 }, { x: 4104.539149086109, y: -3161.893676160934 }, { x: 4119.303229793972, y: -3159.784521774096 }, { x: 4125.630692954484, y: -3159.784521774096 }] },
        { mode: 'paint', width: 180, points: [{ x: 3225.0217697748712, y: -3501.4675324417717 }, { x: 3218.694306614359, y: -3512.013304375959 }, { x: 3218.694306614359, y: -3518.3407675364715 }, { x: 3227.1309241617087, y: -3528.886539470659 }, { x: 3239.7858504827336, y: -3539.4323114048466 }, { x: 3265.095703124784, y: -3549.978083339034 }, { x: 3296.733018927346, y: -3560.5238552732217 }, { x: 3328.370334729909, y: -3566.851318433734 }, { x: 3360.0076505324714, y: -3575.287935981084 }, { x: 3383.208348787684, y: -3585.8337079152716 }, { x: 3391.644966335034, y: -3592.1611710757843 }, { x: 3400.081583882384, y: -3594.2703254626217 }, { x: 3410.6273558165717, y: -3592.1611710757843 }, { x: 3423.2822821375967, y: -3583.724553528434 }, { x: 3435.9372084586216, y: -3571.069627207409 }, { x: 3457.0287523269967, y: -3552.0872377258715 }, { x: 3476.011141808534, y: -3535.2140026311718 }, { x: 3494.9935312900716, y: -3526.7773850838216 }, { x: 3509.757611997934, y: -3524.668230696984 }, { x: 3494.9935312900716, y: -3518.3407675364715 }, { x: 3473.9019874216965, y: -3516.231613149634 }, { x: 3431.7188996849463, y: -3514.1224587627967 }, { x: 3374.771731240334, y: -3514.1224587627967 }, { x: 3322.0428715693965, y: -3514.1224587627967 }, { x: 3277.750629445809, y: -3514.1224587627967 }, { x: 3252.440776803759, y: -3518.3407675364715 }, { x: 3241.8950048695715, y: -3526.7773850838216 }, { x: 3235.567541709059, y: -3537.323157018009 }, { x: 3222.912615388034, y: -3556.3055464995464 }, { x: 3201.8210715196587, y: -3577.3970903679215 }, { x: 3174.4020644907714, y: -3598.4886342362965 }, { x: 3155.4196750092337, y: -3609.034406170484 }, { x: 3144.873903075046, y: -3609.034406170484 }, { x: 3138.546439914534, y: -3598.4886342362965 }, { x: 3134.3281311408587, y: -3583.724553528434 }, { x: 3128.0006679803464, y: -3566.851318433734 }, { x: 3115.3457416593214, y: -3547.8689289521967 }, { x: 3104.799969725134, y: -3526.7773850838216 }, { x: 3100.5816609514586, y: -3503.576686828609 }, { x: 3098.472506564621, y: -3482.485142960234 }, { x: 3100.5816609514586, y: -3469.830216639209 }, { x: 3106.9091241119713, y: -3463.5027534786964 }, { x: 3109.0182784988087, y: -3474.048525412884 }, { x: 3102.690815338296, y: -3505.6858412154465 }, { x: 3090.035889017271, y: -3537.323157018009 }, { x: 3066.8351907620586, y: -3571.069627207409 }, { x: 3047.8528012805214, y: -3585.8337079152716 }, { x: 3041.5253381200087, y: -3583.724553528434 }, { x: 3039.4161837331712, y: -3568.960472820572 }, { x: 3041.5253381200087, y: -3539.4323114048466 }, { x: 3047.8528012805214, y: -3499.358378054934 }, { x: 3054.1802644410336, y: -3457.175290318184 }, { x: 3056.289418827871, y: -3421.3196657419467 }, { x: 3058.398573214709, y: -3393.900658713059 }, { x: 3060.5077276015463, y: -3370.6999604578464 }, { x: 3064.726036375221, y: -3351.7175709763087 }, { x: 3068.944345148896, y: -3332.7351814947715 }, { x: 3075.2718083094087, y: -3315.8619464000712 }, { x: 3083.708425856759, y: -3301.097865692209 }, { x: 3094.2541977909464, y: -3284.2246305975086 }, { x: 3102.690815338296, y: -3269.4605498896462 }, { x: 3113.2365872724836, y: -3252.5873147949465 }, { x: 3125.8915135935085, y: -3235.714079700246 }, { x: 3136.437285527696, y: -3220.949998992384 }, { x: 3144.873903075046, y: -3208.295072671359 }, { x: 3155.4196750092337, y: -3199.8584551240087 }, { x: 3165.9654469434213, y: -3189.312683189821 }, { x: 3176.511218877609, y: -3185.0943744161464 }, { x: 3184.947836424959, y: -3185.0943744161464 }, { x: 3193.3844539723086, y: -3185.0943744161464 }, { x: 3193.3844539723086, y: -3201.967609510846 }, { x: 3193.3844539723086, y: -3225.1683077660587 }, { x: 3191.275299585471, y: -3275.788013050159 }, { x: 3172.292910103934, y: -3339.0626446552837 }, { x: 3138.546439914534, y: -3427.647128902459 }, { x: 3104.799969725134, y: -3516.231613149634 }, { x: 3092.1450434041085, y: -3581.6153991415968 }, { x: 3092.1450434041085, y: -3634.344258812534 }, { x: 3113.2365872724836, y: -3672.3090377756093 }, { x: 3144.873903075046, y: -3697.6188904176593 }, { x: 3191.275299585471, y: -3712.3829711255216 }, { x: 3241.8950048695715, y: -3714.492125512359 }, { x: 3288.2964013799965, y: -3714.492125512359 }, { x: 3326.2611803430714, y: -3714.492125512359 }, { x: 3349.461878598284, y: -3712.3829711255216 }, { x: 3362.116804919309, y: -3710.273816738684 }, { x: 3368.4442680798215, y: -3708.164662351847 }, { x: 3378.990040014009, y: -3695.509736030822 }, { x: 3387.4266575613588, y: -3687.0731184834717 }, { x: 3395.863275108709, y: -3684.9639640966343 }, { x: 3406.4090470428964, y: -3691.2914272571466 }, { x: 3429.609745298109, y: -3708.164662351847 }, { x: 3457.0287523269967, y: -3725.0378974465466 }, { x: 3482.3386049690466, y: -3735.583669380734 }, { x: 3503.4301488374217, y: -3737.6928237675716 }, { x: 3507.6484576110965, y: -3729.256206220222 }, { x: 3513.9759207716093, y: -3710.273816738684 }, { x: 3518.194229545284, y: -3680.745655322959 }, { x: 3528.7400014794716, y: -3640.6717219730467 }, { x: 3547.7223909610093, y: -3617.471023717834 }, { x: 3570.923089216222, y: -3611.1435605573215 }, { x: 3596.2329418582717, y: -3606.9252517836467 }, { x: 3623.651948887159, y: -3609.034406170484 }, { x: 3648.961801529209, y: -3615.361869330997 }, { x: 3659.5075734633965, y: -3621.689332491509 }, { x: 3661.6167278502344, y: -3613.252714944159 }, { x: 3661.6167278502344, y: -3604.8160973968093 }, { x: 3670.053345397584, y: -3604.8160973968093 }, { x: 3684.817426105447, y: -3606.9252517836467 }, { x: 3703.799815586984, y: -3609.034406170484 }, { x: 3720.6730506816843, y: -3611.1435605573215 }, { x: 3720.6730506816843, y: -3600.597788623134 }, { x: 3716.454741908009, y: -3587.942862302109 }, { x: 3712.236433134334, y: -3577.3970903679215 }, { x: 3699.5815068133093, y: -3581.6153991415968 }, { x: 3693.2540436527966, y: -3587.942862302109 }, { x: 3686.9265804922843, y: -3592.1611710757843 }, { x: 3684.817426105447, y: -3600.597788623134 }, { x: 3691.144889265959, y: -3609.034406170484 }, { x: 3712.236433134334, y: -3617.471023717834 }, { x: 3737.546285776384, y: -3632.2351044256966 }, { x: 3762.8561384184345, y: -3644.8900307467215 }, { x: 3796.602608607834, y: -3657.5449570677465 }, { x: 3824.021615636722, y: -3661.763265841422 }, { x: 3855.6589314392845, y: -3661.763265841422 }, { x: 3887.2962472418467, y: -3649.108339520397 }, { x: 3918.9335630444093, y: -3630.125950038859 }, { x: 3946.352570073297, y: -3613.252714944159 }, { x: 3971.662422715347, y: -3594.2703254626217 }, { x: 3992.753966583722, y: -3575.287935981084 }, { x: 4001.190584131072, y: -3558.4147008863843 }, { x: 4003.2997385179096, y: -3543.6506201785214 }, { x: 4003.2997385179096, y: -3535.2140026311718 }, { x: 4003.2997385179096, y: -3547.8689289521967 }, { x: 4003.2997385179096, y: -3573.1787815942466 }, { x: 3996.972275357397, y: -3619.5801781046716 }, { x: 3984.317349036372, y: -3659.654111454584 }, { x: 3984.317349036372, y: -3687.0731184834717 }, { x: 4003.2997385179096, y: -3710.273816738684 }, { x: 4030.718745546797, y: -3727.147051833384 }, { x: 4077.120142057222, y: -3748.238595701759 }, { x: 4117.194075407135, y: -3760.893522022784 }, { x: 4159.377163143885, y: -3760.893522022784 }, { x: 4205.77855965431, y: -3752.4569044754344 }, { x: 4264.834882485759, y: -3746.1294413149217 }, { x: 4317.563742156697, y: -3741.911132541247 }, { x: 4368.183447440798, y: -3735.583669380734 }, { x: 4404.039072017035, y: -3729.256206220222 }, { x: 4420.912307111736, y: -3716.6012798991965 }, { x: 4425.13061588541, y: -3703.9463535781715 }, { x: 4427.239770272248, y: -3682.854809709797 }, { x: 4427.239770272248, y: -3653.3266482940717 }, { x: 4427.239770272248, y: -3625.9076412651843 }, { x: 4427.239770272248, y: -3600.597788623134 }, { x: 4431.458079045923, y: -3579.506244754759 }, { x: 4437.785542206435, y: -3562.633009660059 }, { x: 4452.549622914298, y: -3547.8689289521967 }, { x: 4471.532012395835, y: -3535.2140026311718 }, { x: 4479.968629943185, y: -3524.668230696984 }, { x: 4479.968629943185, y: -3512.013304375959 }, { x: 4465.204549235323, y: -3495.140069281259 }, { x: 4442.003850980111, y: -3474.048525412884 }, { x: 4423.0214614985725, y: -3436.083746449809 }, { x: 4406.148226403873, y: -3396.0098130998963 }, { x: 4399.8207632433605, y: -3377.027423618359 }, { x: 4399.8207632433605, y: -3362.2633429104962 }, { x: 4406.148226403873, y: -3345.3901078157965 }, { x: 4410.366535177548, y: -3328.516872721096 }, { x: 4412.475689564385, y: -3311.6436376263964 }, { x: 4399.8207632433605, y: -3296.879556918534 }, { x: 4374.510910601311, y: -3277.8971674369964 }, { x: 4328.109514090886, y: -3254.696469181784 }, { x: 4281.70811758046, y: -3231.4957709265714 }, { x: 4262.725728098922, y: -3206.1859182845214 }, { x: 4260.616573712085, y: -3182.985220029309 }, { x: 4290.144735127809, y: -3161.893676160934 }, { x: 4342.873594798748, y: -3142.911286679396 }, { x: 4391.38414569601, y: -3130.2563603583712 }, { x: 4416.693998338061, y: -3126.0380515846964 }, { x: 4416.693998338061, y: -3119.7105884241837 }, { x: 4404.039072017035, y: -3113.383125263671 }, { x: 4391.38414569601, y: -3107.0556621031587 }, { x: 4374.510910601311, y: -3098.6190445558086 }, { x: 4349.201057959261, y: -3081.745809461109 }, { x: 4319.672896543535, y: -3060.6542655927337 }, { x: 4283.8172719672975, y: -3031.1261041770085 }, { x: 4254.289110551572, y: -3003.707097148121 }, { x: 4233.197566683197, y: -2986.833862053421 }, { x: 4216.324331588497, y: -2978.3972445060713 }, { x: 4203.669405267472, y: -2978.3972445060713 }, { x: 4191.0144789464475, y: -2993.1613252139337 }, { x: 4178.359552625422, y: -3014.2528690823087 }, { x: 4172.032089464909, y: -3035.344412950684 }, { x: 4169.922935078072, y: -3058.5451112058963 }, { x: 4169.922935078072, y: -3090.1824270084585 }, { x: 4180.46870701226, y: -3119.7105884241837 }, { x: 4188.90532455961, y: -3149.238749839909 }, { x: 4188.90532455961, y: -3168.221139321446 }, { x: 4178.359552625422, y: -3182.985220029309 }, { x: 4155.15885437021, y: -3187.203528802984 }, { x: 4127.739847341322, y: -3185.0943744161464 }, { x: 4096.10253153876, y: -3170.3302937082835 }, { x: 4056.028598188847, y: -3153.4570586135837 }, { x: 4009.627201678422, y: -3134.474669132046 }, { x: 3980.099040262697, y: -3121.819742811021 }, { x: 3963.225805167997, y: -3115.492279650509 }, { x: 3956.8983420074846, y: -3121.819742811021 }, { x: 3946.352570073297, y: -3111.2739708768336 }, { x: 3935.8067981391096, y: -3096.509890168971 }, { x: 3918.9335630444093, y: -3088.073272621621 }, { x: 3904.169482336547, y: -3079.636655074271 }, { x: 3887.2962472418467, y: -3075.418346300596 }, { x: 3880.9687840813344, y: -3071.2000375269213 }, { x: 3880.9687840813344, y: -3085.9641182347837 }, { x: 3874.6413209208217, y: -3096.509890168971 }, { x: 3859.8772402129594, y: -3107.0556621031587 }, { x: 3840.8948507314217, y: -3111.2739708768336 }, { x: 3821.9124612498845, y: -3111.2739708768336 }, { x: 3813.4758437025343, y: -3107.0556621031587 }, { x: 3807.1483805420216, y: -3104.9465077163213 }, { x: 3798.711762994672, y: -3104.9465077163213 }, { x: 3792.3842998341593, y: -3104.9465077163213 }, { x: 3781.8385278999717, y: -3111.2739708768336 }] },
        { mode: 'paint', width: 180, points: [{ x: 3697.410862788786, y: -2780.292827521669 }, { x: 3688.4366568903715, y: -2767.728939263889 }, { x: 3677.6676098122743, y: -2755.165051006109 }, { x: 3654.3346744763967, y: -2740.8063215686457 }, { x: 3627.4120567811538, y: -2730.0372744905485 }, { x: 3600.489439085911, y: -2717.4733862327685 }, { x: 3578.9513449297165, y: -2704.9094979749884 }, { x: 3561.002933132888, y: -2692.3456097172084 }, { x: 3548.439044875108, y: -2681.576562639111 }, { x: 3539.4648389766935, y: -2674.3971979203798 }, { x: 3530.490633078279, y: -2669.012674381331 }, { x: 3519.721586000182, y: -2665.4229920219655 }, { x: 3508.952538922085, y: -2661.8333096625997 }, { x: 3498.183491843987, y: -2660.038468482917 }, { x: 3485.619603586207, y: -2654.6539449438683 }, { x: 3476.645397687793, y: -2651.0642625845026 }, { x: 3467.6711917893786, y: -2643.884897865771 }, { x: 3460.491827070647, y: -2636.7055331470397 }, { x: 3455.1073035315985, y: -2631.321009607991 }, { x: 3449.72277999255, y: -2625.9364860689425 }, { x: 3444.3382564535013, y: -2618.757121350211 }, { x: 3438.9537329144528, y: -2615.1674389908453 }, { x: 3429.9795270160384, y: -2609.7829154517967 }, { x: 3419.2104799379413, y: -2602.6035507330653 }, { x: 3406.6465916801612, y: -2597.2190271940167 }, { x: 3397.672385781747, y: -2591.834503654968 }, { x: 3394.082703422381, y: -2586.4499801159195 }, { x: 3390.4930210630155, y: -2581.065456576871 }, { x: 3383.313656344284, y: -2577.475774217505 }, { x: 3374.3394504458697, y: -2572.0912506784566 }, { x: 3365.3652445474554, y: -2566.7067271394076 }, { x: 3351.0065151099925, y: -2563.117044780042 }, { x: 3340.2374680318953, y: -2559.527362420676 }, { x: 3331.263262133481, y: -2557.7325212409933 }, { x: 3324.0838974147496, y: -2555.9376800613104 }, { x: 3316.9045326960177, y: -2552.3479977019447 }, { x: 3307.9303267976034, y: -2550.553156522262 }, { x: 3297.161279719506, y: -2545.1686329832132 }, { x: 3288.187073821092, y: -2543.3737918035304 }, { x: 3281.0077091023604, y: -2541.5789506238475 }, { x: 3272.033503203946, y: -2541.5789506238475 }, { x: 3281.0077091023604, y: -2539.7841094441646 }, { x: 3298.956120899189, y: -2539.7841094441646 }, { x: 3325.8787385944324, y: -2539.7841094441646 }, { x: 3352.8013562896754, y: -2543.3737918035304 }, { x: 3383.313656344284, y: -2550.553156522262 }, { x: 3410.236274039527, y: -2557.7325212409933 }, { x: 3435.364050555087, y: -2566.7067271394076 }, { x: 3465.8763506096957, y: -2581.065456576871 }, { x: 3492.7989683049386, y: -2599.0138683736996 }, { x: 3517.926744820499, y: -2613.3725978111624 }, { x: 3537.6699977970106, y: -2631.321009607991 }, { x: 3552.0287272344735, y: -2647.474580225137 }, { x: 3559.208091953205, y: -2658.243627303234 }, { x: 3552.0287272344735, y: -2661.8333096625997 }, { x: 3535.875156617328, y: -2656.448786123551 }, { x: 3505.362856562719, y: -2636.7055331470397 }, { x: 3458.6969858909642, y: -2607.988074272114 }, { x: 3401.2620681411126, y: -2572.0912506784566 }, { x: 3352.8013562896754, y: -2541.5789506238475 }, { x: 3318.6993738757005, y: -2520.040856467653 }, { x: 3298.956120899189, y: -2505.6821270301903 }, { x: 3281.0077091023604, y: -2494.913079952093 }, { x: 3268.4438208445804, y: -2489.5285564130445 }, { x: 3252.2902502274346, y: -2484.144032873996 }, { x: 3232.546997250923, y: -2480.55435051463 }, { x: 3212.8037442744117, y: -2475.1698269755816 }, { x: 3191.2656501182173, y: -2467.99046225685 }, { x: 3173.3172383213887, y: -2459.016256358436 }, { x: 3158.958508883926, y: -2451.8368916397044 }, { x: 3148.1894618058286, y: -2446.452368100656 }, { x: 3141.0100970870967, y: -2442.86268574129 }, { x: 3132.0358911886824, y: -2442.86268574129 }, { x: 3119.4720029309024, y: -2446.452368100656 }, { x: 3099.728749954391, y: -2453.6317328193873 }, { x: 3074.600973438831, y: -2457.221415178753 }, { x: 3054.8577204623193, y: -2460.8110975381187 }, { x: 3038.7041498451736, y: -2462.6059387178016 }, { x: 3022.550579228028, y: -2467.99046225685 }, { x: 3006.397008610882, y: -2475.1698269755816 }, { x: 2984.8589144546877, y: -2484.144032873996 }, { x: 2965.1156614781758, y: -2496.707921131776 }, { x: 2947.167249681347, y: -2509.271809389556 }, { x: 2934.603361423567, y: -2525.4253800067017 }, { x: 2920.244631986104, y: -2543.3737918035304 }, { x: 2904.0910613689584, y: -2561.322203600359 }, { x: 2887.9374907518127, y: -2581.065456576871 }, { x: 2875.3736024940326, y: -2599.0138683736996 }, { x: 2862.8097142362526, y: -2616.962280170528 }, { x: 2850.2458259784726, y: -2631.321009607991 }, { x: 2837.6819377206925, y: -2645.679739045454 }, { x: 2823.3232082832296, y: -2661.8333096625997 }, { x: 2807.169637666084, y: -2676.1920391000626 }, { x: 2792.810908228621, y: -2688.7559273578427 }, { x: 2780.2470199708405, y: -2699.52497443594 }, { x: 2771.272814072426, y: -2706.7043391546713 }, { x: 2762.298608174012, y: -2717.4733862327685 }, { x: 2753.3244022755975, y: -2728.2424333108656 }, { x: 2742.5553551975004, y: -2740.8063215686457 }, { x: 2733.581149299086, y: -2758.7547333654747 }, { x: 2726.4017845803546, y: -2774.9083039826205 }, { x: 2722.812102220989, y: -2792.856715779449 }, { x: 2721.017261041306, y: -2810.8051275762778 }, { x: 2721.017261041306, y: -2826.9586981934235 }, { x: 2721.017261041306, y: -2846.701951169935 }, { x: 2721.017261041306, y: -2866.4452041464465 }, { x: 2719.222419861623, y: -2880.8039335839094 }, { x: 2717.4275786819403, y: -2896.957504201055 }, { x: 2717.4275786819403, y: -2907.7265512791523 }, { x: 2717.4275786819403, y: -2918.4955983572495 }, { x: 2717.4275786819403, y: -2931.05948661503 }, { x: 2717.4275786819403, y: -2941.828533693127 }, { x: 2713.8378963225746, y: -2929.264645435347 }, { x: 2712.0430551428917, y: -2902.3420277401037 }, { x: 2715.6327375022574, y: -2871.829727685495 }, { x: 2729.9914669397203, y: -2837.7277452715207 }, { x: 2746.145037556866, y: -2800.0360804981806 }, { x: 2760.503766994329, y: -2764.1392569045233 }, { x: 2769.4779728927433, y: -2730.0372744905485 }, { x: 2782.0418611505233, y: -2690.5507685375255 }, { x: 2794.605749408304, y: -2652.8591037641854 }, { x: 2810.7593200254496, y: -2620.551962529894 }, { x: 2839.4767789003754, y: -2590.0396624752852 }, { x: 2882.552967212764, y: -2563.117044780042 }, { x: 2920.244631986104, y: -2543.3737918035304 }, { x: 2947.167249681347, y: -2530.8099035457503 }, { x: 2972.2950261969077, y: -2516.4511741082874 }, { x: 2999.2176438921506, y: -2505.6821270301903 }, { x: 3029.7299439467592, y: -2493.11823877241 }, { x: 3056.652561642002, y: -2484.144032873996 }, { x: 3079.9854969778794, y: -2476.9646681552645 }, { x: 3097.933908774708, y: -2469.785303436533 }, { x: 3115.8823205715366, y: -2462.6059387178016 }, { x: 3132.0358911886824, y: -2457.221415178753 }, { x: 3153.573985344877, y: -2451.8368916397044 }, { x: 3173.3172383213887, y: -2448.2472092803387 }, { x: 3198.4450148369488, y: -2444.657526920973 }, { x: 3223.572791352509, y: -2442.86268574129 }, { x: 3248.700567868069, y: -2442.86268574129 }, { x: 3279.2128679226776, y: -2448.2472092803387 }, { x: 3318.6993738757005, y: -2453.6317328193873 }, { x: 3363.5704033677725, y: -2459.016256358436 }, { x: 3406.6465916801612, y: -2466.1956210771673 }, { x: 3446.133097633184, y: -2478.7595093349473 }, { x: 3478.4402388674757, y: -2491.3233975927274 }, { x: 3501.7731742033534, y: -2507.476968209873 }, { x: 3528.6957918985963, y: -2527.2202211863846 }, { x: 3561.002933132888, y: -2548.758315342579 }, { x: 3586.130709648448, y: -2566.7067271394076 }, { x: 3609.463644984325, y: -2584.6551389362367 }, { x: 3631.0017391405195, y: -2602.6035507330653 }, { x: 3645.3604685779824, y: -2620.551962529894 }, { x: 3657.9243568357624, y: -2643.884897865771 }, { x: 3670.4882450935424, y: -2663.6281508422826 }, { x: 3684.846974531006, y: -2683.371403818794 }, { x: 3697.410862788786, y: -2706.7043391546713 }, { x: 3713.5644334059316, y: -2731.8321156702314 }, { x: 3724.3334804840288, y: -2751.5753686467433 }, { x: 3731.51284520276, y: -2767.728939263889 }, { x: 3736.897368741809, y: -2783.882509881035 }, { x: 3740.4870511011745, y: -2798.2412393184977 }, { x: 3745.871574640223, y: -2814.3948099356435 }, { x: 3753.0509393589546, y: -2826.9586981934235 }, { x: 3760.230304077686, y: -2835.932904091838 }, { x: 3767.4096687964175, y: -2846.701951169935 }, { x: 3774.589033515149, y: -2853.8813158886664 }, { x: 3783.563239413563, y: -2862.8555217870808 }, { x: 3794.3322864916604, y: -2873.624568865178 }, { x: 3801.511651210392, y: -2884.393615943275 }, { x: 3805.1013335697576, y: -2889.7781394823237 }, { x: 3808.6910159291233, y: -2896.957504201055 }, { x: 3810.485857108806, y: -2902.3420277401037 }, { x: 3812.280698288489, y: -2909.521392458835 }, { x: 3815.8703806478547, y: -2914.9059159978838 }, { x: 3814.075539468172, y: -2923.880121896298 }, { x: 3812.280698288489, y: -2929.264645435347 }, { x: 3810.485857108806, y: -2923.880121896298 }, { x: 3810.485857108806, y: -2913.111074818201 }, { x: 3812.280698288489, y: -2900.547186560421 }, { x: 3815.8703806478547, y: -2887.983298302641 }, { x: 3817.6652218275376, y: -2875.419410044861 }, { x: 3817.6652218275376, y: -2862.8555217870808 }, { x: 3817.6652218275376, y: -2850.2916335293007 }, { x: 3817.6652218275376, y: -2837.7277452715207 }, { x: 3812.280698288489, y: -2828.7535393731064 }, { x: 3810.485857108806, y: -2834.138062912155 }, { x: 3817.6652218275376, y: -2850.2916335293007 }, { x: 3823.049745366586, y: -2868.2400453261293 }, { x: 3828.434268905635, y: -2884.393615943275 }, { x: 3832.0239512650005, y: -2898.752345380738 }, { x: 3833.8187924446834, y: -2893.3678218416894 }, { x: 3828.434268905635, y: -2877.2142512245437 }, { x: 3821.2549041869033, y: -2853.8813158886664 }, { x: 3808.6910159291233, y: -2821.574174654375 }, { x: 3796.1271276713433, y: -2796.446398138815 }, { x: 3783.563239413563, y: -2774.9083039826205 }, { x: 3769.2045099761003, y: -2751.5753686467433 }, { x: 3747.666415819906, y: -2726.447592131183 }, { x: 3722.538639304346, y: -2703.1146567953056 }, { x: 3693.82118042942, y: -2681.576562639111 }, { x: 3668.6934039138596, y: -2661.8333096625997 }, { x: 3648.950150937348, y: -2647.474580225137 }, { x: 3641.7707862186166, y: -2638.5003743267225 }, { x: 3650.744992117031, y: -2643.884897865771 }, { x: 3657.9243568357624, y: -2658.243627303234 }, { x: 3665.103721554494, y: -2676.1920391000626 }, { x: 3677.6676098122743, y: -2704.9094979749884 }, { x: 3699.2057039684687, y: -2746.1908451076943 }, { x: 3720.743798124663, y: -2789.2670334200834 }, { x: 3742.2818922808574, y: -2830.5483805527892 }, { x: 3760.230304077686, y: -2859.265839427715 }, { x: 3770.999351155783, y: -2879.0090924042265 }, { x: 3781.7683982338804, y: -2891.5729806620066 }, { x: 3787.152921772929, y: -2898.752345380738 }, { x: 3792.5374453119775, y: -2905.9317100994695 }, { x: 3797.921968851026, y: -2913.111074818201 }, { x: 3826.639427725952, y: -2938.2388513337614 }, { x: 3832.0239512650005, y: -2941.828533693127 }, { x: 3853.562045421195, y: -2954.392421950907 }, { x: 3878.6898219367554, y: -2968.75115138837 }, { x: 3894.843392553901, y: -2981.31503964615 }, { x: 3909.202121991364, y: -2990.2892455445644 }, { x: 3914.5866455304126, y: -2993.87892790393 }, { x: 3919.971169069461, y: -2995.673769083613 }, { x: 3934.329898506924, y: -2995.673769083613 }, { x: 3954.0731514834356, y: -2995.673769083613 }, { x: 3979.2009279989957, y: -2992.0840867242473 }, { x: 4006.1235456942386, y: -2990.2892455445644 }, { x: 4024.071957491067, y: -2984.904722005516 }, { x: 4031.2513222097987, y: -2977.7253572867844 }, { x: 4031.2513222097987, y: -2970.545992568053 }, { x: 4031.2513222097987, y: -2961.5717866696386 }, { x: 4022.2771163113844, y: -2954.392421950907 }, { x: 4013.30291041297, y: -2943.62337487281 }, { x: 4011.508069233287, y: -2936.4440101540786 }, { x: 4020.4822751317015, y: -2925.674963075981 }, { x: 4036.6358457488477, y: -2918.4955983572495 }, { x: 4063.5584634440906, y: -2913.111074818201 }, { x: 4086.891398779968, y: -2907.7265512791523 }, { x: 4113.81401647521, y: -2902.3420277401037 }, { x: 4137.146951811088, y: -2896.957504201055 }, { x: 4162.274728326648, y: -2891.5729806620066 }, { x: 4185.607663662526, y: -2886.188457122958 }, { x: 4212.530281357768, y: -2884.393615943275 }, { x: 4241.247740232694, y: -2884.393615943275 }, { x: 4268.170357927937, y: -2889.7781394823237 }, { x: 4298.6826579825465, y: -2898.752345380738 }, { x: 4327.400116857472, y: -2913.111074818201 }, { x: 4350.733052193349, y: -2931.05948661503 }, { x: 4370.476305169861, y: -2950.8027395915415 }, { x: 4383.040193427641, y: -2972.340833747736 }, { x: 4386.629875787006, y: -2988.4944043648816 }, { x: 4390.219558146372, y: -2999.2634514429787 }, { x: 4397.3989228651035, y: -3019.0067044194902 }, { x: 4404.578287583835, y: -3033.365433856953 }, { x: 4411.757652302566, y: -3044.1344809350503 }, { x: 4417.142175841615, y: -3056.6983691928303 }, { x: 4420.731858200981, y: -3067.4674162709275 }, { x: 4426.116381740029, y: -3078.2364633490247 }, { x: 4440.475111177492, y: -3097.979716325536 }, { x: 4453.038999435273, y: -3115.9281281223653 }, { x: 4463.80804651337, y: -3128.4920163801453 }, { x: 4474.577093591467, y: -3141.0559046379253 }, { x: 4481.7564583101985, y: -3153.6197928957054 }, { x: 4488.93582302893, y: -3164.3888399738025 }, { x: 4496.115187747661, y: -3178.7475694112654 }, { x: 4506.8842348257585, y: -3196.695981208094 }, { x: 4519.448123083539, y: -3214.6443930049227 }, { x: 4530.217170161636, y: -3227.2082812627027 }, { x: 4542.781058419416, y: -3237.9773283408 }, { x: 4557.139787856879, y: -3246.951534239214 }, { x: 4569.703676114659, y: -3255.9257401376285 }, { x: 4584.062405552122, y: -3264.899946036043 }, { x: 4593.036611450536, y: -3273.874151934457 }, { x: 4600.215976169267, y: -3282.848357832872 }, { x: 4607.395340887999, y: -3291.822563731286 }, { x: 4614.57470560673, y: -3299.0019284500177 }, { x: 4623.548911505145, y: -3306.181293168749 }, { x: 4634.317958583242, y: -3313.3606578874806 }, { x: 4641.497323301974, y: -3316.9503402468463 }, { x: 4646.881846841022, y: -3322.334863785895 }, { x: 4650.4715292003875, y: -3327.7193873249435 }, { x: 4641.497323301974, y: -3315.1554990671634 }, { x: 4630.7282762238765, y: -3295.412246090652 }, { x: 4616.369546786414, y: -3270.2844695750914 }, { x: 4598.421134989585, y: -3241.5670107001656 }, { x: 4582.267564372439, y: -3211.054710645557 }, { x: 4569.703676114659, y: -3180.5424105909483 }, { x: 4558.934629036562, y: -3146.440428176974 }, { x: 4549.960423138147, y: -3114.1332869426824 }, { x: 4539.19137606005, y: -3083.6209868880733 }, { x: 4524.832646622587, y: -3049.519004474099 }, { x: 4503.294552466393, y: -3011.827339700759 }, { x: 4479.961617130516, y: -2983.109880825833 }, { x: 4462.0132053336865, y: -2963.3666278493215 }, { x: 4449.449317075907, y: -2949.0078984118586 }, { x: 4436.8854288181265, y: -2936.4440101540786 }, { x: 4418.937017021298, y: -2925.674963075981 }, { x: 4392.014399326055, y: -2920.2904395369324 }, { x: 4361.502099271446, y: -2918.4955983572495 }, { x: 4332.78464039652, y: -2916.7007571775666 }, { x: 4309.451705060644, y: -2914.9059159978838 }, { x: 4284.323928545083, y: -2914.9059159978838 }, { x: 4259.196152029523, y: -2914.9059159978838 }, { x: 4237.658057873328, y: -2909.521392458835 }, { x: 4208.9405989984025, y: -2900.547186560421 }, { x: 4183.812822482842, y: -2889.7781394823237 }, { x: 4162.274728326648, y: -2884.393615943275 }, { x: 4142.531475350137, y: -2884.393615943275 }, { x: 4119.198540014259, y: -2887.983298302641 }, { x: 4092.2759223190164, y: -2900.547186560421 }, { x: 4059.968781084725, y: -2913.111074818201 }, { x: 4040.2255281082134, y: -2923.880121896298 }, { x: 4025.86679867075, y: -2929.264645435347 }, { x: 4011.508069233287, y: -2934.6491689743957 }, { x: 3997.1493397958243, y: -2938.2388513337614 }, { x: 3980.9957691786785, y: -2940.0336925134443 }, { x: 3955.8679926631185, y: -2940.0336925134443 }, { x: 3928.9453749678755, y: -2938.2388513337614 }, { x: 3912.7918043507298, y: -2936.4440101540786 }, { x: 3903.8175984523155, y: -2936.4440101540786 }, { x: 3893.0485513742183, y: -2940.0336925134443 }, { x: 3880.4846631164382, y: -2941.828533693127 }, { x: 3869.715616038341, y: -2941.828533693127 }, { x: 3862.5362513196096, y: -2941.828533693127 }, { x: 3853.562045421195, y: -2941.828533693127 }, { x: 3839.203315983732, y: -2941.828533693127 }, { x: 3826.639427725952, y: -2949.0078984118586 }, { x: 3805.1013335697576, y: -2957.982104310273 }, { x: 3794.3322864916604, y: -2961.5717866696386 }, { x: 3792.5374453119775, y: -2970.545992568053 }, { x: 3794.3322864916604, y: -2975.9305161071015 }, { x: 3799.716810030709, y: -2974.1356749274187 }, { x: 3805.1013335697576, y: -2970.545992568053 }, { x: 3810.485857108806, y: -2966.9563102086872 }, { x: 3815.8703806478547, y: -2959.776945489956 }, { x: 3821.2549041869033, y: -2950.8027395915415 }, { x: 3810.485857108806, y: -2954.392421950907 }, { x: 3799.716810030709, y: -2954.392421950907 }, { x: 3787.152921772929, y: -2954.392421950907 }, { x: 3772.794192335466, y: -2954.392421950907 }, { x: 3756.6406217183203, y: -2950.8027395915415 }, { x: 3735.102527562126, y: -2945.418216052493 }, { x: 3715.3592745856145, y: -2943.62337487281 }, { x: 3693.82118042942, y: -2945.418216052493 }, { x: 3665.103721554494, y: -2950.8027395915415 }, { x: 3631.0017391405195, y: -2961.5717866696386 }, { x: 3582.541027289082, y: -2975.9305161071015 }, { x: 3525.1061095392306, y: -2992.0840867242473 }, { x: 3458.6969858909642, y: -3006.44281616171 }, { x: 3377.9291328052354, y: -3024.391227958539 }, { x: 3291.7767561804576, y: -3038.7499573960017 }, { x: 3214.5985854540945, y: -3045.929322114733 }, { x: 3157.163667704243, y: -3047.724163294416 }, { x: 3121.266844110585, y: -3054.9035280131475 }, { x: 3099.728749954391, y: -3062.082892731879 }, { x: 3081.7803381575623, y: -3067.4674162709275 }, { x: 3072.806132259148, y: -3069.2622574506104 }, { x: 3065.6267675404165, y: -3074.646780989659 }, { x: 3054.8577204623193, y: -3081.8261457083904 }, { x: 3038.7041498451736, y: -3092.5951927864876 }, { x: 3018.960896868662, y: -3101.569398684902 }, { x: 2990.2434379937363, y: -3108.748763403634 }, { x: 2968.705343837542, y: -3110.5436045833167 }, { x: 2954.3466144000786, y: -3110.5436045833167 }, { x: 2941.7827261422985, y: -3110.5436045833167 }, { x: 2931.0136790642014, y: -3110.5436045833167 }, { x: 2914.8601084470556, y: -3110.5436045833167 }, { x: 2893.3220142908613, y: -3110.5436045833167 }, { x: 2868.194237775301, y: -3112.3384457629995 }, { x: 2837.6819377206925, y: -3112.3384457629995 }, { x: 2814.3490023848153, y: -3108.748763403634 }, { x: 2792.810908228621, y: -3105.159081044268 }, { x: 2771.272814072426, y: -3101.569398684902 }, { x: 2753.3244022755975, y: -3099.774557505219 }, { x: 2737.170831658452, y: -3097.979716325536 }, { x: 2721.017261041306, y: -3096.1848751458533 }, { x: 2703.0688492444774, y: -3094.3900339661704 }, { x: 2683.325596267966, y: -3090.8003516068047 }, { x: 2667.17202565082, y: -3089.005510427122 }, { x: 2659.9926609320887, y: -3087.210669247439 }, { x: 2676.1462315492345, y: -3089.005510427122 }, { x: 2699.4791668851117, y: -3094.3900339661704 }, { x: 2735.375990478769, y: -3097.979716325536 }, { x: 2778.4521787911576, y: -3101.569398684902 }, { x: 2825.1180494629125, y: -3110.5436045833167 }, { x: 2859.220031876887, y: -3119.517810481731 }, { x: 2877.1684436737155, y: -3124.9023340207796 }, { x: 2864.6045554159355, y: -3114.1332869426824 }, { x: 2843.066461259741, y: -3103.3642398645848 }, { x: 2805.374796486401, y: -3083.6209868880733 }, { x: 2767.6831317130604, y: -3069.2622574506104 }, { x: 2740.7605140178175, y: -3063.877733911562 }, { x: 2715.6327375022574, y: -3058.493210372513 }, { x: 2697.684325705429, y: -3053.1086868334646 }, { x: 2681.530755088283, y: -3045.929322114733 }, { x: 2668.966866830503, y: -3042.3396397553674 }, { x: 2652.8132962133573, y: -3036.955116216319 }, { x: 2636.6597255962115, y: -3031.5705926772703 }, { x: 2618.711313799383, y: -3024.391227958539 }, { x: 2602.5577431822367, y: -3017.2118632398074 }, { x: 2589.9938549244566, y: -3011.827339700759 }, { x: 2582.814490205725, y: -3008.237657341393 }, { x: 2577.4299666666766, y: -3002.8531338023445 }, { x: 2572.045443127628, y: -2993.87892790393 }, { x: 2572.045443127628, y: -2981.31503964615 }, { x: 2577.4299666666766, y: -2972.340833747736 }, { x: 2588.1990137447738, y: -2965.1614690290044 }, { x: 2604.3525843619195, y: -2957.982104310273 }, { x: 2616.9164726197, y: -2952.5975807712243 }, { x: 2622.3009961587486, y: -2947.2130572321757 }, { x: 2625.8906785181143, y: -2940.0336925134443 }, { x: 2631.275202057163, y: -2927.4698042556643 }, { x: 2638.4545667758944, y: -2913.111074818201 }, { x: 2645.633931494626, y: -2895.1626630213723 }, { x: 2651.0184550336744, y: -2880.8039335839094 }, { x: 2654.60813739304, y: -2870.034886505812 }, { x: 2658.197819752406, y: -2861.060680607398 }, { x: 2659.9926609320887, y: -2850.2916335293007 }, { x: 2667.17202565082, y: -2832.343221732472 }, { x: 2676.1462315492345, y: -2812.5999687559606 }, { x: 2688.7101198070145, y: -2792.856715779449 }, { x: 2703.0688492444774, y: -2776.7031451623034 }, { x: 2715.6327375022574, y: -2764.1392569045233 }, { x: 2729.9914669397203, y: -2749.7805274670604 }, { x: 2751.5295610959147, y: -2730.0372744905485 }, { x: 2773.067655252109, y: -2712.08886269372 }, { x: 2787.426384689572, y: -2694.1404508968913 }, { x: 2789.2212258692552, y: -2676.1920391000626 }, { x: 2789.2212258692552, y: -2656.448786123551 }, { x: 2787.426384689572, y: -2643.884897865771 }, { x: 2787.426384689572, y: -2633.115850787674 }, { x: 2787.426384689572, y: -2620.551962529894 }, { x: 2798.1954317676696, y: -2606.193233092431 }, { x: 2816.143843564498, y: -2590.0396624752852 }, { x: 2834.092255361327, y: -2570.2964094987733 }, { x: 2846.656143619107, y: -2555.9376800613104 }, { x: 2855.630349517521, y: -2543.3737918035304 }, { x: 2861.0148730565697, y: -2536.194427084799 }, { x: 2862.8097142362526, y: -2529.0150623660675 }, { x: 2868.194237775301, y: -2523.630538827019 }, { x: 2875.3736024940326, y: -2514.6563329286046 }, { x: 2882.552967212764, y: -2505.6821270301903 }, { x: 2893.3220142908613, y: -2496.707921131776 }, { x: 2900.5013790095927, y: -2491.3233975927274 }, { x: 2904.0910613689584, y: -2485.938874053679 }, { x: 2909.475584908007, y: -2480.55435051463 }, { x: 2918.4497908064213, y: -2475.1698269755816 }, { x: 2927.4239967048356, y: -2469.785303436533 }, { x: 2932.8085202438842, y: -2466.1956210771673 }, { x: 2936.39820260325, y: -2460.8110975381187 }, { x: 2943.5775673219814, y: -2455.42657399907 }, { x: 2957.9362967594443, y: -2450.0420504600215 }, { x: 2970.500185017225, y: -2442.86268574129 }, { x: 2981.269232095322, y: -2439.2730033819244 }, { x: 2988.4485968140534, y: -2433.8884798428758 }, { x: 2997.4228027124677, y: -2430.29879748351 }, { x: 3006.397008610882, y: -2426.7091151241443 }, { x: 3022.550579228028, y: -2421.3245915850957 }, { x: 3042.2938322045393, y: -2417.73490922573 }, { x: 3060.242244001368, y: -2414.1452268663643 }, { x: 3072.806132259148, y: -2412.3503856866814 }, { x: 3085.370020516928, y: -2408.7607033273157 }, { x: 3101.5235911340737, y: -2408.7607033273157 }, { x: 3117.6771617512195, y: -2408.7607033273157 }, { x: 3135.625573548048, y: -2408.7607033273157 }, { x: 3157.163667704243, y: -2410.5555445069986 }, { x: 3180.49660304012, y: -2417.73490922573 }, { x: 3203.8295383759973, y: -2426.7091151241443 }, { x: 3230.7521560712403, y: -2441.067844561607 }, { x: 3266.6489796648975, y: -2460.8110975381187 }, { x: 3306.1354856179205, y: -2482.349191694313 }, { x: 3349.2116739303096, y: -2514.6563329286046 }, { x: 3392.2878622426983, y: -2554.1428388816275 }, { x: 3421.005321117624, y: -2595.424186014334 }, { x: 3429.9795270160384, y: -2643.884897865771 }, { x: 3413.8259563988927, y: -2695.935292076574 }, { x: 3359.980721008407, y: -2755.165051006109 }, { x: 3288.187073821092, y: -2816.1896511153263 }, { x: 3228.9573148915574, y: -2861.060680607398 }, { x: 3198.4450148369488, y: -2889.7781394823237 }, { x: 3184.086285399486, y: -2925.674963075981 }, { x: 3173.3172383213887, y: -2972.340833747736 }, { x: 3167.93271478234, y: -3011.827339700759 }, { x: 3171.522397141706, y: -3044.1344809350503 }, { x: 3184.086285399486, y: -3074.646780989659 }, { x: 3211.008903094729, y: -3103.3642398645848 }, { x: 3252.2902502274346, y: -3130.286857559828 }, { x: 3298.956120899189, y: -3151.8249517160225 }, { x: 3342.032309211578, y: -3164.3888399738025 }, { x: 3383.313656344284, y: -3169.773363512851 }, { x: 3424.59500347699, y: -3171.568204692534 }, { x: 3464.081509430013, y: -3171.568204692534 }, { x: 3501.7731742033534, y: -3171.568204692534 }, { x: 3535.875156617328, y: -3173.363045872217 }, { x: 3562.7977743125707, y: -3178.7475694112654 }, { x: 3586.130709648448, y: -3187.7217753096797 }, { x: 3604.0791214452765, y: -3198.490822387777 }, { x: 3611.258486164008, y: -3205.6701871065084 }, { x: 3609.463644984325, y: -3214.6443930049227 }, { x: 3589.7203920078136, y: -3227.2082812627027 }, { x: 3553.8235684141564, y: -3243.3618518798485 }, { x: 3491.0041271252558, y: -3263.10510485636 }, { x: 3408.441432859844, y: -3279.2586754735057 }, { x: 3318.6993738757005, y: -3288.2328813719205 }, { x: 3216.3934266337774, y: -3293.617404910969 }, { x: 3124.856526469951, y: -3297.207087270335 }, { x: 3062.0370851810508, y: -3302.5916108093834 }, { x: 3022.550579228028, y: -3309.770975528115 }, { x: 3004.602167431199, y: -3315.1554990671634 }, { x: 3001.0124850718335, y: -3322.334863785895 }, { x: 3001.0124850718335, y: -3329.5142285046263 }, { x: 3001.0124850718335, y: -3338.4884344030406 }, { x: 2995.627961532785, y: -3351.0523226608207 }, { x: 2992.038279173419, y: -3363.6162109186007 }, { x: 2988.4485968140534, y: -3379.7697815357465 }, { x: 2984.8589144546877, y: -3395.923352152892 }, { x: 2981.269232095322, y: -3408.4872404106723 }, { x: 2977.6795497359562, y: -3417.4614463090866 }, { x: 2972.2950261969077, y: -3424.640811027818 }, { x: 2966.910502657859, y: -3431.8201757465495 }, { x: 2961.52597911881, y: -3433.6150169262323 }, { x: 2956.1414555797614, y: -3435.409858105915 }, { x: 2950.756932040713, y: -3444.3840640043295 }, { x: 2947.167249681347, y: -3455.1531110824267 }, { x: 2943.5775673219814, y: -3464.1273169808414 }, { x: 2941.7827261422985, y: -3469.51184051989 }] },
        { mode: 'paint', width: 180, points: [{ x: 2916.6549496267385, y: -3701.0463526989797 }, { x: 2922.039473165787, y: -3704.6360350583454 }, { x: 2934.603361423567, y: -3710.020558597394 }, { x: 2954.3466144000786, y: -3717.1999233161255 }, { x: 2981.269232095322, y: -3726.17412921454 }, { x: 3017.166055688979, y: -3733.3534939332712 }, { x: 3053.0628792826365, y: -3744.1225410113684 }, { x: 3085.370020516928, y: -3749.507064550417 }, { x: 3119.4720029309024, y: -3756.6864292691484 }, { x: 3149.9843029855115, y: -3758.4812704488313 }, { x: 3185.8811265791687, y: -3763.86579398788 }, { x: 3223.572791352509, y: -3769.2503175269285 }, { x: 3264.8541384852147, y: -3776.42968224566 }, { x: 3297.161279719506, y: -3780.0193646050257 }, { x: 3331.263262133481, y: -3780.0193646050257 }, { x: 3361.7755621880897, y: -3783.6090469643914 }, { x: 3388.6981798833326, y: -3788.99357050344 }, { x: 3413.8259563988927, y: -3797.9677764018543 }, { x: 3433.569209375404, y: -3806.9419823002686 }, { x: 3453.3124623519157, y: -3812.326505839317 }, { x: 3469.4660329690614, y: -3815.9161881986834 }, { x: 3487.41444476589, y: -3821.300711737732 }, { x: 3505.362856562719, y: -3830.2749176361463 }, { x: 3519.721586000182, y: -3837.4542823548777 }, { x: 3530.490633078279, y: -3844.633647073609 }, { x: 3537.6699977970106, y: -3855.4026941517063 }, { x: 3546.644203695425, y: -3864.3769000501206 }, { x: 3555.6184095938393, y: -3871.556264768852 }, { x: 3573.566821390668, y: -3878.7356294875835 }, { x: 3595.1049155468622, y: -3884.120153026632 }, { x: 3623.822374421788, y: -3884.120153026632 }, { x: 3656.1295156560795, y: -3884.120153026632 }, { x: 3683.052133351323, y: -3882.3253118469493 }, { x: 3709.974751046566, y: -3880.5304706672664 }, { x: 3727.9231628433945, y: -3880.5304706672664 }, { x: 3745.871574640223, y: -3880.5304706672664 }, { x: 3756.6406217183203, y: -3880.5304706672664 }, { x: 3772.794192335466, y: -3878.7356294875835 }, { x: 3788.947762952612, y: -3878.7356294875835 }, { x: 3797.921968851026, y: -3878.7356294875835 }, { x: 3805.1013335697576, y: -3878.7356294875835 }, { x: 3814.075539468172, y: -3875.145947128218 }, { x: 3821.2549041869033, y: -3866.1717412298035 }, { x: 3830.2291100853176, y: -3857.197535331389 }, { x: 3837.408474804049, y: -3846.428488253292 }, { x: 3839.203315983732, y: -3837.4542823548777 }, { x: 3839.203315983732, y: -3824.8903940970977 }, { x: 3839.203315983732, y: -3810.5316646596343 }, { x: 3839.203315983732, y: -3801.55745876122 }, { x: 3853.562045421195, y: -3806.9419823002686 }, { x: 3871.510457218024, y: -3821.300711737732 }, { x: 3889.4588690148526, y: -3839.2491235345606 }, { x: 3912.7918043507298, y: -3862.582058870438 }, { x: 3943.3041044053384, y: -3889.5046765656807 }, { x: 3977.406086819313, y: -3903.8634060031436 }, { x: 4013.30291041297, y: -3911.042770721875 }, { x: 4047.404892826945, y: -3912.837611901558 }, { x: 4079.7120340612364, y: -3918.2221354406065 }, { x: 4106.634651756479, y: -3920.0169766202894 }, { x: 4126.377904732991, y: -3925.401500159338 }, { x: 4137.146951811088, y: -3927.196341339021 }, { x: 4147.915998889185, y: -3927.196341339021 }, { x: 4158.685045967282, y: -3927.196341339021 }, { x: 4173.043775404745, y: -3925.401500159338 }, { x: 4182.01798130316, y: -3920.0169766202894 }, { x: 4185.607663662526, y: -3911.042770721875 }, { x: 4185.607663662526, y: -3900.273723643778 }, { x: 4174.838616584429, y: -3887.709835385998 }, { x: 4162.274728326648, y: -3875.145947128218 }, { x: 4160.479887146966, y: -3862.582058870438 }, { x: 4182.01798130316, y: -3862.582058870438 }, { x: 4223.299328435865, y: -3876.9407883079007 }, { x: 4277.144563826351, y: -3896.684041284412 }, { x: 4329.194958037155, y: -3916.4272942609236 }, { x: 4368.681463990178, y: -3930.7860236983865 }, { x: 4381.245352247958, y: -3934.3757060577523 }, { x: 4374.065987529227, y: -3911.042770721875 }, { x: 4359.707258091764, y: -3891.2995177453636 }, { x: 4354.322734552715, y: -3876.9407883079007 }, { x: 4352.527893373032, y: -3871.556264768852 }, { x: 4359.707258091764, y: -3871.556264768852 }, { x: 4372.271146349543, y: -3873.351105948535 }, { x: 4395.604081685421, y: -3880.5304706672664 }, { x: 4418.937017021298, y: -3885.914994206315 }, { x: 4433.295746458761, y: -3885.914994206315 }, { x: 4438.68026999781, y: -3878.7356294875835 }, { x: 4438.68026999781, y: -3857.197535331389 }, { x: 4431.500905279078, y: -3830.2749176361463 }, { x: 4420.731858200981, y: -3801.55745876122 }, { x: 4420.731858200981, y: -3790.788411683123 }, { x: 4440.475111177492, y: -3794.3780940424886 }, { x: 4465.602887693052, y: -3810.5316646596343 }, { x: 4499.704870107027, y: -3828.4800764564634 }, { x: 4528.422328981953, y: -3844.633647073609 }, { x: 4542.781058419416, y: -3848.223329432975 }, { x: 4537.396534880368, y: -3826.6852352767805 }, { x: 4523.037805442905, y: -3799.762617581537 }, { x: 4508.679076005442, y: -3774.634841065977 }, { x: 4506.8842348257585, y: -3756.6864292691484 }, { x: 4512.268758364808, y: -3747.712223370734 }, { x: 4526.6274878022705, y: -3747.712223370734 }, { x: 4542.781058419416, y: -3747.712223370734 }, { x: 4562.524311395928, y: -3753.0967469097827 }, { x: 4575.088199653707, y: -3753.0967469097827 }, { x: 4582.267564372439, y: -3744.1225410113684 }, { x: 4585.8572467318045, y: -3718.9947644958083 }, { x: 4587.652087911488, y: -3686.687623261517 }, { x: 4584.062405552122, y: -3656.175323206908 }, { x: 4576.883040833391, y: -3638.2269114100795 }, { x: 4576.883040833391, y: -3631.0475466913476 }, { x: 4584.062405552122, y: -3623.868181972616 }, { x: 4591.2417702708535, y: -3620.2784996132505 }, { x: 4605.600499708316, y: -3616.6888172538847 }, { x: 4627.138593864511, y: -3613.099134894519 }, { x: 4645.087005661339, y: -3607.7146113554704 }, { x: 4654.061211559754, y: -3598.740405457056 }, { x: 4655.856052739437, y: -3584.381676019593 }, { x: 4650.4715292003875, y: -3571.817787761813 }, { x: 4641.497323301974, y: -3561.048740683716 }, { x: 4636.112799762925, y: -3553.8693759649846 }, { x: 4641.497323301974, y: -3541.3054877072045 }, { x: 4654.061211559754, y: -3535.920964168156 }, { x: 4668.419940997217, y: -3528.7415994494245 }, { x: 4679.188988075314, y: -3519.76739355101 }, { x: 4680.983829254997, y: -3510.793187652596 }, { x: 4679.188988075314, y: -3496.434458215133 }, { x: 4670.2147821768995, y: -3480.280887597987 }, { x: 4664.830258637851, y: -3460.5376346214757 }, { x: 4663.035417458168, y: -3449.768587543378 }, { x: 4663.035417458168, y: -3442.5892228246466 }, { x: 4673.804464536265, y: -3435.409858105915 }, { x: 4675.5993057159485, y: -3426.435652207501 }, { x: 4675.5993057159485, y: -3417.4614463090866 }, { x: 4675.5993057159485, y: -3404.8975580513065 }, { x: 4664.830258637851, y: -3401.307875691941 }, { x: 4652.266370380071, y: -3403.1027168716237 }, { x: 4621.754070325462, y: -3430.0253345668666 }, { x: 4578.677882013073, y: -3469.51184051989 }, { x: 4549.960423138147, y: -3512.5880288322787 }, { x: 4530.217170161636, y: -3568.2281054024475 }, { x: 4524.832646622587, y: -3629.2527055116648 }, { x: 4524.832646622587, y: -3692.0721468005654 }, { x: 4526.6274878022705, y: -3738.73801747232 }, { x: 4523.037805442905, y: -3776.42968224566 }, { x: 4496.115187747661, y: -3808.7368234799515 }, { x: 4433.295746458761, y: -3837.4542823548777 }, { x: 4356.117575732398, y: -3848.223329432975 }, { x: 4287.913610904448, y: -3844.633647073609 }, { x: 4246.632263771743, y: -3839.2491235345606 }, { x: 4217.914804896817, y: -3835.659441175195 }, { x: 4189.1973460218915, y: -3835.659441175195 }, { x: 4147.915998889185, y: -3835.659441175195 }, { x: 4099.455287037747, y: -3837.4542823548777 }, { x: 4068.9429869831392, y: -3832.069758815829 }, { x: 4061.763622264408, y: -3828.4800764564634 }, { x: 4070.737828162822, y: -3824.8903940970977 }, { x: 4095.865604678382, y: -3824.8903940970977 }, { x: 4131.76242827204, y: -3824.8903940970977 }, { x: 4147.915998889185, y: -3826.6852352767805 }, { x: 4142.531475350137, y: -3828.4800764564634 }, { x: 4106.634651756479, y: -3830.2749176361463 }, { x: 4034.841004569165, y: -3833.864599995512 }, { x: 3948.688627944387, y: -3835.659441175195 }, { x: 3866.1259336789753, y: -3832.069758815829 }, { x: 3821.2549041869033, y: -3812.326505839317 }, { x: 3808.6910159291233, y: -3801.55745876122 }, { x: 3806.8961747494404, y: -3794.3780940424886 }, { x: 3787.152921772929, y: -3787.198729323757 }, { x: 3747.666415819906, y: -3780.0193646050257 }, { x: 3684.846974531006, y: -3769.2503175269285 }, { x: 3616.6430097030566, y: -3767.4554763472456 }, { x: 3561.002933132888, y: -3769.2503175269285 }, { x: 3539.4648389766935, y: -3769.2503175269285 }, { x: 3564.5926154922536, y: -3771.0451587066113 }, { x: 3604.0791214452765, y: -3778.224523425343 }, { x: 3625.617215601471, y: -3787.198729323757 }, { x: 3623.822374421788, y: -3792.5832528628057 }, { x: 3602.2842802655937, y: -3797.9677764018543 }, { x: 3552.0287272344735, y: -3803.352299940903 }, { x: 3491.0041271252558, y: -3806.9419823002686 }, { x: 3438.9537329144528, y: -3808.7368234799515 }, { x: 3422.800162297307, y: -3808.7368234799515 }, { x: 3449.72277999255, y: -3814.121347019 }, { x: 3498.183491843987, y: -3821.300711737732 }, { x: 3537.6699977970106, y: -3826.6852352767805 }, { x: 3548.439044875108, y: -3832.069758815829 }, { x: 3539.4648389766935, y: -3835.659441175195 }, { x: 3505.362856562719, y: -3839.2491235345606 }, { x: 3440.7485740941356, y: -3841.0439647142434 }, { x: 3376.1342916255526, y: -3841.0439647142434 }, { x: 3336.6477856725296, y: -3841.0439647142434 }, { x: 3325.8787385944324, y: -3839.2491235345606 }, { x: 3315.109691516335, y: -3841.0439647142434 }, { x: 3281.0077091023604, y: -3841.0439647142434 }, { x: 3232.546997250923, y: -3842.8388058939263 }, { x: 3178.7017618604373, y: -3844.633647073609 }, { x: 3123.061685290268, y: -3844.633647073609 }, { x: 3087.164861696611, y: -3844.633647073609 }, { x: 3067.4216087200994, y: -3844.633647073609 }, { x: 3060.242244001368, y: -3841.0439647142434 }, { x: 3051.2680381029536, y: -3832.069758815829 }, { x: 3042.2938322045393, y: -3830.2749176361463 }, { x: 3027.9351027670764, y: -3826.6852352767805 }, { x: 3008.191849790565, y: -3826.6852352767805 }, { x: 2993.833120353102, y: -3826.6852352767805 }, { x: 2988.4485968140534, y: -3824.8903940970977 }, { x: 2975.8847085562734, y: -3824.8903940970977 }, { x: 2965.1156614781758, y: -3823.095552917415 }, { x: 2956.1414555797614, y: -3817.711029378366 }, { x: 2941.7827261422985, y: -3808.7368234799515 }, { x: 2927.4239967048356, y: -3796.1729352221714 }, { x: 2914.8601084470556, y: -3787.198729323757 }, { x: 2905.8859025486413, y: -3778.224523425343 }, { x: 2898.70653782991, y: -3767.4554763472456 }, { x: 2891.5271731111784, y: -3753.0967469097827 }, { x: 2880.758126033081, y: -3738.73801747232 }, { x: 2864.6045554159355, y: -3722.584446855174 }, { x: 2846.656143619107, y: -3708.225717417711 }, { x: 2835.8870965410097, y: -3693.8669879802483 }, { x: 2834.092255361327, y: -3683.097940902151 }, { x: 2835.8870965410097, y: -3672.328893824054 }, { x: 2843.066461259741, y: -3663.3546879256396 }, { x: 2853.8355083378383, y: -3654.3804820272253 }, { x: 2877.1684436737155, y: -3640.0217525897624 }, { x: 2922.039473165787, y: -3623.868181972616 }, { x: 2974.0898673765905, y: -3609.5094525351533 }, { x: 3006.397008610882, y: -3604.1249289961047 }, { x: 3015.3712145092964, y: -3600.535246636739 }, { x: 3008.191849790565, y: -3595.1507230976904 }, { x: 2988.4485968140534, y: -3591.5610407383247 }, { x: 2961.52597911881, y: -3582.5868348399104 }, { x: 2932.8085202438842, y: -3573.612628941496 }, { x: 2902.2962201892756, y: -3561.048740683716 }, { x: 2882.552967212764, y: -3552.0745347853017 }, { x: 2871.783920134667, y: -3546.690011246253 }, { x: 2869.989078954984, y: -3541.3054877072045 }, { x: 2877.1684436737155, y: -3537.715805347839 }, { x: 2887.9374907518127, y: -3532.33128180879 }, { x: 2895.116855470544, y: -3528.7415994494245 }, { x: 2889.7323319314955, y: -3521.562234730693 }, { x: 2877.1684436737155, y: -3514.3828700119616 }, { x: 2866.3993965956183, y: -3507.20350529323 }, { x: 2864.6045554159355, y: -3494.63961703545 }, { x: 2873.57876131435, y: -3482.07572877767 }, { x: 2891.5271731111784, y: -3467.716999340207 }, { x: 2909.475584908007, y: -3455.1531110824267 }, { x: 2916.6549496267385, y: -3442.5892228246466 }, { x: 2920.244631986104, y: -3431.8201757465495 }, { x: 2929.2188378845185, y: -3419.2562874887694 }, { x: 2939.9878849626157, y: -3412.076922770038 }, { x: 2950.756932040713, y: -3410.282081590355 }, { x: 2957.9362967594443, y: -3410.282081590355 }, { x: 2963.320820298493, y: -3406.6923992309894 }] },
      ],
    },
    art: {
      image: worldMapArt,
      region: { x: 2511.5, y: -4287.5, width: 2386, height: 2386 },
    },
  },
};
