import { PuzzleTile } from '../../../../types/expedition';
import { alphaPlus } from '../../../../util/alphaBuff';
import { discipline, lull, provoke, stoke, suppress } from '../../../crafting/taiKongActions';
import { flaringConcoction } from '../../../items/concoctions/flaringConcoction';
import { condensedQiElixirMap } from '../../../items/elixir/condensedQiElixir';
import { marbledBone } from '../../../items/material/bone';
import { marbledClaw } from '../../../items/material/claw';
import { aegisDistillation } from '../../../items/material/distillations';
import { divineFuryLotus } from '../../../items/material/divineFuryLotus';
import { marbledFur } from '../../../items/material/fur';
import { marbledHide } from '../../../items/material/hide';
import { orichalcumIngot } from '../../../items/material/orichalcumIngot';
import { marbledScale } from '../../../items/material/scale';
import { stillnessThorn } from '../../../items/material/stillnessThorn';
import { tEnhance } from '../../../items/pillarShards/pc/channelling/event/tEnhance';
import { ancientBarrierPillMap } from '../../../items/pills/combatPills/barrierPill';
import { emberFlamePill } from '../../../items/pills/combatPills/emberflamePill';
import { ancientFlaringPillMap } from '../../../items/pills/combatPills/flaringPill';
import { ancientHealingPillMap } from '../../../items/pills/combatPills/healingPill';
import { pulseHealPillPlusMap } from '../../../items/pills/combatPills/pulseHealPill';
import { artefactPowerPill } from '../../../items/pills/consumablePills/artefactPowerPill';
import { maxHPPill } from '../../../items/pills/consumablePills/maxHPPill';
import { maxQiPoolPill } from '../../../items/pills/consumablePills/maxQiPoolPill';
import { powerPill } from '../../../items/pills/consumablePills/powerPill';
import { explosivePill } from '../../../items/pills/craftingPills/explosivePill';
import { ragingPill } from '../../../items/pills/craftingPills/ragingPill';
import { taiKongReagentMap } from '../../../items/pills/craftingReagents/taiKongReagent';
import { recuperationPillMap } from '../../../items/pills/recuperationPill';
import { ashenBranding } from '../../../manuals/miscManuals/ashenBranding';
import { wanderersPath } from '../../../manuals/miscManuals/wanderersPath';
import { waxWraith } from '../../../monsters/expedition/taiKongMonsters/waxWraith';
import { coalesce } from '../../../techniques/none/ancientTaiKong/coalesce';
import { conflagration } from '../../../techniques/none/ancientTaiKong/conflagration';
import { designateSource } from '../../../techniques/none/ancientTaiKong/designateSource';
import { flameInfusion } from '../../../techniques/none/ancientTaiKong/flameInfusion';
import { fragmentedBurst } from '../../../techniques/none/ancientTaiKong/fragmentedBurst';
import { ignition } from '../../../techniques/none/ancientTaiKong/ignition';
import { induceTheFlame } from '../../../techniques/none/ancientTaiKong/induceTheFlame';
import { settleTheAsh } from '../../../techniques/none/ancientTaiKong/settleTheAsh';
import { pillarTilePill } from '../../../items/pills/consumablePills/pillarTilePill';
import {
  caveMuralName,
  collapsedSectLibraryName,
  craftingInstituteName,
  endlessSinkholeName,
  hiddenWaterfallName,
  inheritanceGroundsName,
  recluseAlchemyHutName,
  sectStorageRubbleName,
  shieldedGardenName,
  tranquilGazeboName,
  wanderersDenName,
} from './taiKongLocations/taiKongLocationNames';
import {
  hiddenWaterfallBaseLocation,
  inheritanceGroundsInteriorLocation,
} from './taiKongLocations/taiKongLocations';

import craftingInsituteIcon from '../../../../assets/expedition/craftingInstituteIcon.png';
import libraryIcon from '../../../../assets/expedition/collapsedSectLibraryIcon.png';
import denIcon from '../../../../assets/expedition/wanderersDenIcon.png';
import muralIcon from '../../../../assets/expedition/caveMuralIcon.png';
import gazeboIcon from '../../../../assets/expedition/gazeboIcon.png';
import waterfallIcon from '../../../../assets/expedition/hiddenWaterfallIcon.png';
import inheritanceIcon from '../../../../assets/expedition/inheritanceGroundsIcon.png';
import recluseIcon from '../../../../assets/expedition/recluseAlchemyIcon.png';
import storageRubbleIcon from '../../../../assets/expedition/storageRubbleIcon.png';
import sinkholeIcon from '../../../../assets/expedition/endlessSinkhole.png';
import shieldedGardenIcon from '../../../../assets/expedition/shieldedGarden.png';

import instituteBG from '../../../../assets/expedition/backgrounds/craftingInstituteBG.png';
import libraryBG from '../../../../assets/expedition/backgrounds/collapsedSectLibraryBG.png';
import denBG from '../../../../assets/expedition/backgrounds/wanderersDenBG.png';
import muralBG from '../../../../assets/expedition/backgrounds/caveMuralBG.png';
import gazeboBG from '../../../../assets/expedition/backgrounds/gazeboBG.png';
import waterfallBG from '../../../../assets/expedition/backgrounds/waterfallBG.png';
import inheritanceBG from '../../../../assets/expedition/backgrounds/inheritanceBG.png';
import recluseBG from '../../../../assets/expedition/backgrounds/recluseAlchemyBG.png';
import storageBG from '../../../../assets/expedition/backgrounds/storageRubbleBG.png';
import sinkholeBG from '../../../../assets/expedition/backgrounds/endlessSinkholeBG.png';
import shieldedGardenExteriorBG from '../../../../assets/expedition/backgrounds/shieldedGardenExterior.png';

import { flag } from '../../../../util/flag';
import {
  ashenSunroot,
  cinderveilMoss,
  ninefoldPhoenixBloom,
} from '../../../items/material/taiKongHerbs';
import { bloomingBrilliance } from '../../../items/material/bloomingBrilliance';
import { yangInfusedSeeds } from '../../../items/misc/yangInfusedSeeds';

export const craftingInsitute: PuzzleTile = {
  kind: 'puzzle',
  name: craftingInstituteName,
  icon: craftingInsituteIcon,
  bg: instituteBG,
  description:
    'A close knit group of courtyards with crumbling walls tagged with flames and cauldrons.',
  rarity: 'transcendent',
  intro: [
    {
      kind: 'text',
      text: `The surrounding buildings have fallen into total disrepair. Centuries of plant growth have invaded and overgrown all the buildings. As you travel looking for anything left, you arrive outside a structure nearly devoid of plantlife.`,
    },
    {
      kind: 'text',
      text: `As you approach, the walls begin glowing and the energy coalesces into a remarkably intact formation glowing over the door.`,
    },
    {
      kind: 'text',
      text: `Studying the formation, you trace all the channels to their source and realize with some time, opening this door could be possible.`,
    },
    {
      kind: 'formationPuzzle',
      flagPrefix: `craftTech`,
      displayName: `Tai Kong Crafter Entrance Formation`,
      layout: `
  o4:< .  .  . . .  .
  #    #  #  . # .  .
  .    .  o3 V # .  .
  #    #  .  . # s3 o9:v
  #    .  .  . # #  #
  #    s3 .  . # .  .
  `,
      pool: {
        nodes: [
          {
            nodeId: 'turnRight',
            count: 2,
          },
          {
            nodeId: 'splitThree',
            count: 1,
          },
          {
            nodeId: 'enhanceLeft',
            count: 2,
          },
          {
            nodeId: 'mergeCornerLeft',
            count: 1,
          },
          {
            nodeId: 'addTwo',
            count: 1,
          },
          {
            nodeId: 'splitTwo',
            count: 1,
          },
          {
            nodeId: 'forkAsymmetricRight',
            count: 1,
          },
          {
            nodeId: 'crossEnhance',
            count: 1,
          },
          {
            nodeId: 'mergeCornerRight',
            count: 1,
          },
        ],
        glyphs: [],
      },
      winCondition: [
        {
          glyph: 'o3',
          minActivated: 1,
        },
        {
          glyph: 'o4',
          minActivated: 1,
        },
        {
          glyph: 'o9',
          minActivated: 1,
        },
      ],
      success: [
        {
          kind: 'text',
          text: `As the final node gets powered the formation shines brighter than ever before and the door slowly begins to open. The stagnant air rushes out and you find yourself standing in a preserved room with records and notes strewn everywhere.`,
        },
        {
          kind: 'text',
          text: `You begin sifting through the various notes and learn this facility was a public institute for raising each generation of the country's crafters. Each note reveals more about how to direct qi to one's flame, and the intricate control matrices utilized by these people.`,
        },
        {
          kind: 'text',
          text: `Although you are left confused, perhaps due to the years long past, but the wordage almost seems to indicate that the flame was them and they were the flame...?`,
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${flag(provoke.name)} != 0 && ${flag(stoke.name)} != 0 && ${flag(lull.name)} != 0 && ${flag(suppress.name)} != 0 && ${flag(discipline.name)} != 0`,
              children: [
                {
                  kind: 'text',
                  text: `The further you read, the more you realize that nothing here presents much value to you. Setting the notes down in disappointment, you turn to leave before noticing a small basket buried under the notes you disturbed.`,
                },
                {
                  kind: 'text',
                  text: `You shift aside the papers and remove the basket lid. Sitting inside is a delicate pill, vibrant and still eminating herbal fragrance.`,
                },
                {
                  kind: 'addToFound',
                  items: [
                    {
                      item: { name: maxHPPill.name },
                      count: 1,
                    },
                  ],
                },
                {
                  kind: 'text',
                  text: `For it to have survived for so long, clearly this pill is extraordinary, so you carefully store it away and turn to leave.`,
                },
              ],
            },
            {
              condition: `1`,
              children: [
                {
                  kind: 'text',
                  text: `Regardless, you pack up the papers, careful study later may allow you to glean some new ideas for crafting.`,
                },
                {
                  kind: 'addToFound',
                  items: [
                    {
                      item: { name: provoke.name },
                      count: 1,
                    },
                    {
                      item: { name: stoke.name },
                      count: 1,
                    },
                    {
                      item: { name: lull.name },
                      count: 1,
                    },
                    {
                      item: { name: suppress.name },
                      count: 1,
                    },
                    {
                      item: { name: discipline.name },
                      count: 1,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          kind: 'flag',
          flag: 'complete',
          value: '1',
          global: false,
        },
      ],
      failure: [
        {
          kind: 'flag',
          flag: 'complete',
          value: '0',
          global: false,
        },
        {
          kind: 'text',
          text: `Even after directing and then redirecting the qi channels you cannot make sense of it.`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `Return to solve later.`,
              children: [
                {
                  kind: 'text',
                  text: `Choosing to return and try again later, you pack your things and leave.`,
                },
              ],
            },
            {
              text: `Give up on this formation. (Skips Node)`,
              children: [
                {
                  kind: 'flag',
                  flag: 'complete',
                  value: '1',
                  global: false,
                },
                {
                  kind: 'text',
                  text: `Be it the channels too corroded, glyphs non functioning, or perhaps the formation too grand, you decide to give up, never to return.`,
                },
              ],
            },
          ],
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
};

export const collapsedSectLibrary: PuzzleTile = {
  kind: 'puzzle',
  name: collapsedSectLibraryName,
  icon: libraryIcon,
  bg: libraryBG,
  description: 'The ruins of a long collapsed sect in the region.',
  rarity: 'transcendent',
  intro: [
    {
      kind: 'text',
      text: `You find yourself strolling through the ruins of what once was a massive sect. You pass by countless cave abodes and courtyards, tread along upturned ornate pavers that have cracked and faded, and see numerous pagodas that have sagged and collapsed in on themselves.`,
    },
    {
      kind: 'text',
      text: `As you arrive at a central clearing the remains of a grand fountain are all that stand between you and the largest building you've seen thus far. Working your way inside the rubble, you find that it too has not survived the passing of eons.`,
    },
    {
      kind: 'text',
      text: `Each shelf has already rotted through, and the piles of wood shards are all that remain of furniture. Just as you are preparing to move on, a tiny glimmer catches your eye.`,
    },
    {
      kind: 'text',
      text: `In the back of the room, under a pile of rubble, lies a cellar door with glowing inscriptions on it. Albeit faded, it is miraculously still functional. With some touch ups, refreshed glyphs and channels, it should be possible to open this up. You unpack your things and get to work.`,
    },
    {
      kind: 'formationPuzzle',
      flagPrefix: `ashManual`,
      displayName: `Collapsed Sect Library`,
      layout: `  
  #    . . .  . . s3:<
  #    . . e3 . . #
  s2:> . . .  # # #
  `,
      pool: {
        nodes: [
          {
            nodeId: 'forkLeft',
            count: 2,
          },
          {
            nodeId: 'flatForward',
            count: 1,
          },
          {
            nodeId: 'turnLeft',
            count: 1,
          },
          {
            nodeId: 'turnRight',
            count: 2,
          },
          {
            nodeId: 'enhanceExcessRight',
            count: 1,
          },
          {
            nodeId: `crossEnhance`,
            count: 1,
          },
          {
            nodeId: 'addTwo',
            count: 1,
          },
          {
            nodeId: 'addOne',
            count: 1,
          },
        ],
        glyphs: [],
      },
      winCondition: [
        {
          glyph: 'e3',
          minActivated: 1,
        },
      ],
      success: [
        {
          kind: 'text',
          text: `As you finish inscribing the final glyph, the formation begins glowing incandescently. The qi flows smoothly and the door's seal begins to open. The entire building is shaking, and more rubble falls, but luckily it slowly subsides.`,
        },
        {
          kind: 'text',
          text: `Clearing the newly fallen stones, you pull open the door and head down into the darkness. You retrieve a torch and light it and you realize you've stepped into some sort of storehouse. There are dusty scrolls and small ornate boxes neatly arranged along the shelves.`,
        },
        {
          kind: 'text',
          text: `Some of the areas have not survived the collapse of the building, with the ceiling having caved in on them, crushing whatever they held underneath. Other items crumble the moment you try to pick them up.`,
        },
        {
          kind: 'text',
          text: `Despite this, you still busy yourself to find whatever may be salvageable.`,
        },
        {
          kind: 'addToFound',
          items: [
            {
              item: { name: condensedQiElixirMap.pillarCreation.name },
              count: 3,
            },
            {
              item: { name: emberFlamePill.name },
              count: 5,
            },
            {
              item: { name: taiKongReagentMap.pillarCreation.name },
              count: 8,
            },
          ],
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${flag(ashenBranding.name)} != 0`,
              children: [
                {
                  kind: 'text',
                  text: `Now that the shelves have been cleared you begin to walk back to the stairway, pausing as you notice a box seated in the crumbled remains of a shelf.`,
                },
                {
                  kind: 'text',
                  text: `You pick it up, and to your surprise it doesn't crumble to pieces. You carefully open it to find a glistening pill, one still eminating vitality.`,
                },
                {
                  kind: 'addToFound',
                  items: [
                    {
                      item: { name: maxQiPoolPill.name },
                      count: 1,
                    },
                  ],
                },
                {
                  kind: 'text',
                  text: `Despite the state of the shelf it was resting on, the pill still looks pristine, pleasantly surprising you. A pill that could survive the brutal march of time can only be extraordinary, so you carefully stow it away.`,
                },
              ],
            },
            {
              condition: `1`,
              children: [
                {
                  kind: 'text',
                  text: `Now that the shelves have been cleared you begin to walk back to the stairway, pausing as you notice a scroll that had fallen from the shelf who knows how long ago.`,
                },
                {
                  kind: 'text',
                  text: `You pick it up, and to your surprise it doesn't crumble to pieces. You carefully open it to find it to be an ancient manual, one depicting a style used by the inhabitants of this sect.`,
                },
                {
                  kind: 'text',
                  text: `With such an astonishingly rare find, you very gingerly store it away, careful to pack it so it can survive until you leave this place.`,
                },
                {
                  kind: 'addToFound',
                  items: [
                    {
                      item: { name: ashenBranding.name },
                      count: 1,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: `Having cleared the place out, you take one final look at the ruined grandeur around you before departing.`,
        },
        {
          kind: 'flag',
          flag: 'complete',
          value: '1',
          global: false,
        },
      ],
      failure: [
        {
          kind: 'flag',
          flag: 'complete',
          value: '0',
          global: false,
        },
        {
          kind: 'text',
          text: `With every new channel carved, and each glyph placed, it feels like the goal only got further and further away. No matter what you tried the central point simply wouldn't open.`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `Return to solve later.`,
              children: [
                {
                  kind: 'text',
                  text: `Choosing to return and try again later, you pack your things and leave.`,
                },
              ],
            },
            {
              text: `Give up on this formation. (Skips Node)`,
              children: [
                {
                  kind: 'flag',
                  flag: 'complete',
                  value: '1',
                  global: false,
                },
                {
                  kind: 'text',
                  text: `Be it the channels too corroded, glyphs non functioning, or perhaps the formation too grand, you decide to give up, never to return.`,
                },
              ],
            },
          ],
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
};

export const wanderersDen: PuzzleTile = {
  kind: 'puzzle',
  name: wanderersDenName,
  icon: denIcon,
  bg: denBG,
  description: 'An abandonded shack that stands alone at the base of a cliff.',
  rarity: 'transcendent',
  intro: [
    {
      kind: 'text',
      text: `You slowly pass through a wooded area to find a shack. Despite the unsuspecting appearance of this shack, the beast presence of the surroundings are drastically lower than many of the areas you've seen so far.`,
    },
    {
      kind: 'text',
      text: `This discrepency is what led you here in the first place. With the cause presumably located, you advance forward to put the suspicions to rest. However, when you get within a few dozen meters a glowing orb encompasses the shack, blocking you from further entrance.`,
    },
    {
      kind: 'text',
      text: `After sensing no threat from the barrier you send a few testing blows out, only to be shocked that they have no effect whatsoever. Even after putting force into your blows, not a single ripple spreads across the surface.`,
    },
    {
      kind: 'text',
      text: `As the oddities build, so does your curiosity. Since a barrier was placed here, something valuable may be stored inside. Doing a trip around you find a stone embedded into the ground perfectly in line with the front door.`,
    },
    {
      kind: 'text',
      text: `You recognize it to be a formation heart and begin to closely study it. After some deductions, you determine it is possible to restore it and create an opening for yourself, so you quickly get to work.`,
    },
    {
      kind: 'formationPuzzle',
      flagPrefix: `wanderManual`,
      displayName: `Wanderer's Den`,
      layout: `
  a4   . #  s2:v .    s2:v .  . a4
  s2:> . #  .    .    .    .  . s2:<
  #    # a4 .    .    .    a4 # #
  .    # .  .    .    .    .  # .
  .    # .  .    .    .    .  # .
  .    . #  #    o7:v #    #  . .
  `,
      pool: {
        nodes: [
          {
            nodeId: 'enhanceLeft',
            count: 2,
          },
          {
            nodeId: `enhanceExcessLeft`,
            count: 1,
          },
          {
            nodeId: 'turnRight',
            count: 3,
          },
          {
            nodeId: 'turnLeft',
            count: 2,
          },
          {
            nodeId: 'mergeThree',
            count: 1,
          },
          {
            nodeId: 'splitThree',
            count: 1,
          },
          {
            nodeId: 'flatForward',
            count: 2,
          },
          {
            nodeId: 'mergeCornerRight',
            count: 2,
          },
          {
            nodeId: 'splitTwoFull',
            count: 1,
          },
          {
            nodeId: 'pivotHalve',
            count: 1,
          },
          {
            nodeId: 'enhanceRight',
            count: 1,
          },
          {
            nodeId: 'splitTwo',
            count: 1,
          },
          {
            nodeId: 'enhanceExcessRight',
            count: 1,
          },
        ],
        glyphs: [],
      },
      winCondition: [
        {
          glyph: 'o7',
          minActivated: 1,
        },
        {
          glyph: 'a4',
          minActivated: 4,
        },
      ],
      success: [
        {
          kind: 'text',
          text: `With the final glyph and channel inscribed, the surrounding barrier condenses and appears even stronger than before. Fearing you may have worsened the situation, suddenly a gap splits open, just large enough for individuals to walk through.`,
        },
        {
          kind: 'text',
          text: `Sighing in relief, you quickly head in, eager to find whatever is hidden within such a powerful barrier.`,
        },
        {
          kind: 'text',
          text: `The interior is just as unassuming as the exterior. Hardly decorated, and each area serves a clear purpose. An alchemy alcove and a storage stand close together, so you take a quick look through the various leftovers, trying to find anything worth taking.`,
        },
        {
          kind: 'addToFound',
          items: [
            {
              item: { name: explosivePill.name },
              count: 6,
            },
            {
              item: { name: ancientFlaringPillMap.pillarCreation.name },
              count: 10,
            },
            {
              item: { name: ancientHealingPillMap.pillarCreation.name },
              count: 7,
            },
            {
              item: { name: marbledClaw.name },
              count: 5,
            },
            {
              item: { name: marbledHide.name },
              count: 4,
            },
            {
              item: { name: marbledBone.name },
              count: 6,
            },
          ],
        },
        {
          kind: 'text',
          text: `Having cleared out whatever you could find here, you turn to the opposite side of the room. Centered against a wall is a cultivation mat. While it currently is dusty, it is clear based on the meticulous placement of the items surrounding it that this was once a very important spot for whoever resided here.`,
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${flag(wanderersPath.name)} != 0`,
              children: [
                {
                  kind: 'text',
                  text: `Laying on top of the mat is a deep green jade case. You gingerly open the hinged cover and you are shocked to find a pristine pill, perfectly preserved within the case!`,
                },
                {
                  kind: 'addToFound',
                  items: [
                    {
                      item: { name: powerPill.name },
                      count: 1,
                    },
                  ],
                },
                {
                  kind: 'text',
                  text: `This pill must've been preserved through the case, for it still contains thriving vital energies. The power felt from this pill can only mean it's value is inestimable. Tempering your shock, you carefully store it before bowing towards the mat.`,
                },
              ],
            },
            {
              condition: `1`,
              children: [
                {
                  kind: 'text',
                  text: `Laying on top of the mat is a strung together book. You begin to slowly peruse the contents and are shocked to find this is a journal detailing their insights into their techniques and cultivation!`,
                },
                {
                  kind: 'text',
                  text: `What is described within is nothing like the primary schools of thought that are prevalent in Linghe, but whoever could place such a powerful barrier must have had insights that could prove useful to you in the future. As such, you delicately store it and bow towards the mat.`,
                },
                {
                  kind: 'addToFound',
                  items: [
                    {
                      item: { name: wanderersPath.name },
                      count: 1,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: `The now empty hut has you fall into a bleak thought, the emptiness a reminder that even a peak expert such as the one who lived here has fallen and disappeared into the annals of time.`,
        },
        {
          kind: 'flag',
          flag: 'complete',
          value: '1',
          global: false,
        },
      ],
      failure: [
        {
          kind: 'flag',
          flag: 'complete',
          value: '0',
          global: false,
        },
        {
          kind: 'text',
          text: `No matter how you manipulate the qi, nothing seems to work. You are rebuffed time and again and ultimate choose to give up.`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `Return to solve later.`,
              children: [
                {
                  kind: 'text',
                  text: `Choosing to return and try again later, you pack your things and leave.`,
                },
              ],
            },
            {
              text: `Give up on this formation. (Skips Node)`,
              children: [
                {
                  kind: 'flag',
                  flag: 'complete',
                  value: '1',
                  global: false,
                },
                {
                  kind: 'text',
                  text: `Be it the channels too corroded, glyphs non functioning, or perhaps the formation too grand, you decide to give up, never to return.`,
                },
              ],
            },
          ],
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
};

export const caveMural: PuzzleTile = {
  kind: 'puzzle',
  name: caveMuralName,
  icon: muralIcon,
  bg: muralBG,
  description: 'A faded and blurred image is visible through a glowing formation at the entrance.',
  rarity: 'resplendent',
  intro: [
    {
      kind: 'text',
      text: `Your investigation of the region reveals a huge cave located at the bottom of a ravine. The opening is large, big enough to fit dozens of people shoulder to shoulder, and the space within in so massive that it's difficult to even make out the far wall.`,
    },
    {
      kind: 'text',
      text: `Additionally, a rippling barrier covers the mouth of the cave, preventing your entrance and further blocking visibility. From what you can see, there appear to be murals etched into the walls, but its far too blurred to glean anything from them.`,
    },
    {
      kind: 'text',
      text: `You slowly inspect along the entrance hoping to find some method to open or remove the barrier. With some careful sensing of the qi's flow, you are lead to a portion of the wall on the opposing ravine wall.`,
    },
    {
      kind: 'text',
      text: `Being exposed to the harsh elements, the wall has eroded somewhat, but with precise inscriptions and newly carved channels, you can tell that with some luck restoring the formation to a usable state is possible.`,
    },
    {
      kind: 'text',
      text: `With hope reignited, you set your hands to work, slowly tracing the existing work and deciphering what you must do.`,
    },
    {
      kind: 'formationPuzzle',
      flagPrefix: `caveMural`,
      displayName: `Cave Entrance`,
      layout: `
  # # # #    s4:v      #    # # #
  # . . .    .         .    . . #
  # . . o4:> .         o4:< . . #
  # . . .    .         .    . . #
  # . . .    eTLR266:v .    . . #
  # . . .    .         .    . . #
  `,
      pool: {
        nodes: [
          { nodeId: 'enhanceLeft', count: 1 },
          { nodeId: 'forkAsymmetricLeft', count: 4 },
          { nodeId: 'splitThree', count: 1 },
          { nodeId: 'forkAsymmetricRight', count: 4 },
          { nodeId: 'enhanceRight', count: 1 },
          { nodeId: 'mergeThree', count: 2 },
          { nodeId: 'splitTwo', count: 1 },
          { nodeId: 'turnLeft', count: 3 },
          { nodeId: 'multiplyForward', count: 2 },
          { nodeId: 'turnRight', count: 3 },
          { nodeId: 'mergeOpposite', count: 3 },
        ],
        glyphs: [],
      },
      winCondition: [
        {
          glyph: 'eTLR266',
          minActivated: 1,
        },
      ],
      success: [
        {
          kind: 'text',
          text: `As you finalize the wall's inscriptions the channels begin to glow, filling with dense qi. As the glow reaches a blinding level, you turn away and witness the once homogenous barrier slowly part.`,
        },
        {
          kind: 'text',
          text: `Stepping forth into the cavernous space you find various racks laden with materials perserved through time. You quickly busy yourself with finding anything worth collecting.`,
        },
        {
          kind: 'addToFound',
          items: [
            {
              item: { name: orichalcumIngot.name },
              count: 4,
            },
            {
              item: { name: marbledHide.name },
              count: 7,
            },
            {
              item: { name: marbledFur.name },
              count: 6,
            },
            {
              item: { name: aegisDistillation.name },
              count: 10,
            },
            {
              item: { name: divineFuryLotus.name },
              count: 5,
            },
          ],
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `caveMural_o4_count == 1`,
              children: [
                {
                  kind: 'text',
                  text: `As you finish collecting the items, a final dazzling flash steals your attention and you realize the formation outside is dissolving and trailing into the cave itself.`,
                },
                {
                  kind: 'conditional',
                  branches: [
                    {
                      condition: `${flag(ignition.name)} != 0`,
                      children: [
                        {
                          kind: 'text',
                          text: `As you watch, it continues and trails down the walls heading for the murals you saw from outside. It slowly passes by the first, tearing through the stone like butter, revealing a hidden room behind the mural!`,
                        },
                        {
                          kind: 'text',
                          text: `As you step into the room you find a pedestal displaying a singlular ornate case, and nothing else. Intrigued by what could be so lauded to warrant this display, you step forward and open the case.`,
                        },
                        {
                          kind: 'text',
                          text: `Lying within is a pill that has a crystalline sheen, perfect like no other pill you've seen before. Even under intense scrutiny you can find no flaw. This impenetrable coating seems to be why the pill could avoid the decay of time, so it must be extraordinary.`,
                        },
                        {
                          kind: 'addToFound',
                          items: [
                            {
                              item: { name: artefactPowerPill.name },
                              count: 1,
                            },
                          ],
                        },
                        {
                          kind: 'text',
                          text: `Exiting the side chamber, you find much of the formation's glow has faded, leaving nothing left in the cave. With a final cursory glance, you collect your findings and leave.`,
                        },
                      ],
                    },
                    {
                      condition: `1`,
                      children: [
                        {
                          kind: 'text',
                          text: `As you watch, it continues and trails down the walls heading for the murals you saw from outside. It slowly passes by the first, revealing what appears to be guiding forms.`,
                        },
                        {
                          kind: 'text',
                          text: `Just as you begin immersing yourself in the work, the formation begins repairing itself, the clashing energies tearing the wall apart. In your haste, your quickly mark down what you can see before it can fully crumble.`,
                        },
                        {
                          kind: 'addToFound',
                          items: [
                            {
                              item: { name: ignition.name },
                              count: 1,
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
              condition: `caveMural_o4_count == 2`,
              children: [
                {
                  kind: 'text',
                  text: `As you finish collecting the items, a final dazzling flash steals your attention and you realize the formation outside is dissolving and trailing into the cave itself.`,
                },
                {
                  kind: 'conditional',
                  branches: [
                    {
                      condition: `${flag(ignition.name)} != 0 && ${flag(designateSource.name)} != 0`,
                      children: [
                        {
                          kind: 'text',
                          text: `As you watch, it continues and trails down the walls heading for the murals you saw from outside. It slowly passes by, tearing through the stone like butter, revealing a hidden room behind the murals!`,
                        },
                        {
                          kind: 'text',
                          text: `As you step into the room you find a pedestal displaying a singlular ornate case and nothing else. Intrigued by what could be so lauded to warrant this display, you step forward and open the case.`,
                        },
                        {
                          kind: 'text',
                          text: `Lying within is a pill that has a crystalline sheen, perfect like no other pill you've seen before. Even under intense scrutiny you can find no flaw. This impenetrable coating seems to be why the pill could avoid the decay of time, so it must be extraordinary.`,
                        },
                        {
                          kind: 'addToFound',
                          items: [
                            {
                              item: { name: artefactPowerPill.name },
                              count: 1,
                            },
                          ],
                        },
                        {
                          kind: 'text',
                          text: `Exiting the side chamber, you find much of the formation's glow has faded, leaving nothing left in the cave. With a final cursory glance, you collect your findings and leave.`,
                        },
                      ],
                    },
                    {
                      condition: `1`,
                      children: [
                        {
                          kind: 'text',
                          text: `You can only watch as the trailing energies rush down the walls and sparkle into nothingness as it passes the murals you saw from outside. As the cave falls back into a dim lighting, the full form of the mural are revealed.`,
                        },
                        {
                          kind: 'text',
                          text: `Martial forms, qi guidance, stances. These are ancient drawings depicting techniques! As you are stuck in shock, the sounds of stone cracking ring out breaking the silence.`,
                        },
                        {
                          kind: 'text',
                          text: `The cave walls and the mural are feeling the effects of time all at once! Shaken out of your shock you quickly mark down what the murals depict before they crumble away.`,
                        },
                        {
                          kind: 'addToFound',
                          items: [
                            {
                              item: { name: ignition.name },
                              count: 1,
                            },
                            {
                              item: { name: designateSource.name },
                              count: 1,
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
                {
                  kind: 'text',
                  text: `With the whole cave shaking and crumbling, you rush out to avoid get buried alive. Your new gains safely stored, you fly out of the ravine pleasantly surprised with your haul.`,
                },
              ],
            },
            {
              condition: `1`,
              children: [
                {
                  kind: 'text',
                  text: `As you finish collecting the items, you turn to the back of the cavern trying to examine the murals you saw from outside.`,
                },
                {
                  kind: 'text',
                  text: `Unfortunately, despite getting right in front of the murals the shimmering light continues to obscure what lies behind them. In your frustration you lash out trying to break through the weakened barrier, but your blows don't even cause it to shake.`,
                },
                {
                  kind: 'text',
                  text: `Dejected, you pack what you've found before leaving with one final glance at the mysterious murals.`,
                },
              ],
            },
          ],
        },
        {
          kind: 'flag',
          flag: 'complete',
          value: '1',
          global: false,
        },
      ],
      failure: [
        {
          kind: 'flag',
          flag: 'complete',
          value: '0',
          global: false,
        },
        {
          kind: 'text',
          text: `The energies of the formation prove to be beyond your control. Regardless of the channels or glyphs you try to utilize nothing seems to fully repair it.`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `Return to solve later.`,
              children: [
                {
                  kind: 'text',
                  text: `Choosing to return and try again later, you pack your things and leave.`,
                },
              ],
            },
            {
              text: `Give up on this formation. (Skips Node)`,
              children: [
                {
                  kind: 'flag',
                  flag: 'complete',
                  value: '1',
                  global: false,
                },
                {
                  kind: 'text',
                  text: `Be it the channels too corroded, glyphs non functioning, or perhaps the formation too grand, you decide to give up, never to return.`,
                },
              ],
            },
          ],
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
};

export const techniqueGazebo: PuzzleTile = {
  kind: 'puzzle',
  name: tranquilGazeboName,
  icon: gazeboIcon,
  bg: gazeboBG,
  description:
    'A serene and tranquil gazebo, seemingly separate from the destruction and loss this world suffered.',
  rarity: 'resplendent',
  intro: [
    {
      kind: 'text',
      text: `You exploration starts to enter a lull... Your nerves loosen, and the constant threat that has suffocated you begins to wane.`,
    },
    {
      kind: 'text',
      text: `Before you know it you've wandered across sand bars, passed clear and rippleless pools, and arrived at beautiful gazebo suspended over a lake. Eight boardwalks stretch out from it to the shore.`,
    },
    {
      kind: 'text',
      text: `You step onto a bridge and proceed to one of the archways of the gazebo. Spanning the gap lies a golden barrier casting glittering rays of light, making the gazebo glow in a heavenly light.`,
    },
    {
      kind: 'text',
      text: `Situated at the center of the arch lies a control node that glows irregularly. It seems time has taken its toll and the qi channels have deteriorated. Analyzing the severity of the damages, you realize that you can take advantage of the leaking qi to hijack control and gain entry.`,
    },
    {
      kind: 'text',
      text: `You neatly pull out some tools and begin work on your changes.`,
    },
    {
      kind: 'formationPuzzle',
      flagPrefix: `gazebo`,
      displayName: `Gazebo Gates`,
      layout: `
  . . . .     #    .     . . .
  . # # eTB44 #    .     . . .
  . # # .     #    #     # # .
  . . . .     o3:< .     . # #
  . . . s2:<  #    s2:>  . . .
  # # . .     o3:> .     . . .
  . # # #     #    .     # # .
  . . . .     #    eTB44 # # .
  . . . .     #    .     . . .
      `,
      pool: {
        nodes: [
          {
            nodeId: `enhanceRight`,
            count: 2,
          },
          {
            nodeId: `flatForward`,
            count: 4,
          },
          {
            nodeId: `turnRight`,
            count: 4,
          },
          {
            nodeId: `turnLeft`,
            count: 4,
          },
          {
            nodeId: `forkAsymmetricRight`,
            count: 4,
          },
          {
            nodeId: `mergeCornerRight`,
            count: 4,
          },
          {
            nodeId: `addOne`,
            count: 2,
          },
          {
            nodeId: `splitThree`,
            count: 2,
          },
        ],
        glyphs: [],
      },
      winCondition: [
        {
          glyph: 'eTB44',
          minActivated: 2,
        },
      ],
      success: [
        {
          kind: 'text',
          text: `Your final glyph is set and the glimmering light slowly flows in reverse, redirecting to the center of the archway. The compressed power pierces the veil and slowly spreads out, creating an opening you can enter through.`,
        },
        {
          kind: 'text',
          text: `The floor space of the gazebo is neat and clear, with a few viewing tables around the periphery of the room. The center of the gazebo holds a pillar with indentations. As you approach, you notice one of them opens and a shelf pushes out.`,
        },
        {
          kind: 'text',
          text: `Looking inside you find bottles of qi elixirs, and quite a few of them. It appears each indentation acts as some sort of storage.`,
        },
        {
          kind: 'addToFound',
          items: [
            {
              item: { name: condensedQiElixirMap.pillarCreation.name },
              count: 6,
            },
          ],
        },
        {
          kind: 'text',
          text: `Having collected the elixirs, your curiosity towards the rest of the pillar's contents has been piqued. You slowly circle it and begin trying various methods to open more shelves.`,
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `gazebo_o3_count == 1`,
              children: [
                {
                  kind: 'text',
                  text: `Just as you are beginning to try more violent methods, you sense the qi intensity sharply increase from the doorway you created. You watch as the qi funnels upwards along the ceiling and flows down the pillar.`,
                },
                {
                  kind: 'text',
                  text: `Another shelf slowly begins opening, but you also are shocked to see the doorway is also closing behind you at the same rate. You rush to the shelf and pull out the first thing you can grab before rushing out of the gazebo.`,
                },
                {
                  kind: 'conditional',
                  branches: [
                    {
                      condition: `${flag(coalesce.name)} != 0`,
                      children: [
                        {
                          kind: 'addToFound',
                          items: [
                            {
                              item: { name: powerPill.name },
                              count: 1,
                            },
                          ],
                        },
                        {
                          kind: 'text',
                          text: `You escape just in time and let out a sigh of relief. Turning over what you found, its a pill case holding a single pill.`,
                        },
                        {
                          kind: 'text',
                          text: `Unsure of it's exact effects you store it away, perhaps later you will understand it after study.`,
                        },
                      ],
                    },
                    {
                      condition: `1`,
                      children: [
                        {
                          kind: 'addToFound',
                          items: [
                            {
                              item: { name: coalesce.name },
                              count: 1,
                            },
                          ],
                        },
                        {
                          kind: 'text',
                          text: `You escape just in time and let out a sigh of relief. Looking at what you found, it appears to be some sort of technique, but its source doesn't appear familiar at all.`,
                        },
                        {
                          kind: 'text',
                          text: `Despite that, you store it away, perhaps later you will understand it after study.`,
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              condition: `gazebo_o3_count == 2`,
              children: [
                {
                  kind: 'text',
                  text: `Just as you are beginning to try more violent methods, you sense the qi intensity sharply increase from the doorway you created. You watch as the qi funnels upwards along the ceiling and flows down the pillar.`,
                },
                {
                  kind: 'conditional',
                  branches: [
                    {
                      condition: `${flag(coalesce.name)} != 0 && ${flag(fragmentedBurst.name)} != 0`,
                      children: [
                        {
                          kind: 'text',
                          text: `It quickly singles out a shelf which rougly flies open, but at the same time you notice the door you made slowly losing shape. You quickly rush forward and look inside the shelf, grabbing an ornate case within.`,
                        },
                        {
                          kind: 'addToFound',
                          items: [
                            {
                              item: { name: powerPill.name },
                              count: 1,
                            },
                          ],
                        },
                        {
                          kind: 'text',
                          text: `You escape just in time and let out a sigh of relief. Turning over what you found, its a pill case holding a single pill.`,
                        },
                        {
                          kind: 'text',
                          text: `Unsure of it's exact effects you store it away, perhaps later you will understand it after study.`,
                        },
                      ],
                    },
                    {
                      condition: `1`,
                      children: [
                        {
                          kind: 'text',
                          text: `It quickly singles out a shelf which rougly flies open, but at the same time you notice the door you made slowly losing shape. You quickly rush forward and look inside the shelf, grabbing the two books within.`,
                        },
                        {
                          kind: 'addToFound',
                          items: [
                            {
                              item: { name: coalesce.name },
                              count: 1,
                            },
                            {
                              item: { name: fragmentedBurst.name },
                              count: 1,
                            },
                          ],
                        },
                        {
                          kind: 'text',
                          text: `Rushing out the door with barely enough time to spare, you collapse on the boardwalk breathing heavily. You take a quick look at the two books, which appear to be techniques of some sort, but the source is completely unfamiliar.`,
                        },
                        {
                          kind: 'text',
                          text: `Despite that, you store them away carefully and look forward to reading through them when you return to Linghe.`,
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              condition: `1`,
              children: [
                {
                  kind: 'text',
                  text: `Just as you are beginning to try more violent methods, you sense the qi intensity sharply drop from the doorway you created. You watch as the qi maintaining the opening starts to quiver more and more fiercely`,
                },
                {
                  kind: 'text',
                  text: `Rushing forward you barely make it out of the gazebo before the qi bursts and the barrier quickly repairs itself. Looking back with a hint of fear, you accept the little rewards you found and hastily leave the area.`,
                },
              ],
            },
          ],
        },
        {
          kind: 'flag',
          flag: 'complete',
          value: '1',
          global: false,
        },
      ],
      failure: [
        {
          kind: 'flag',
          flag: 'complete',
          value: '0',
          global: false,
        },
        {
          kind: 'text',
          text: `Despite it's time worn features, you struggle to latch onto the meager sources to execute your plan for entry.`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `Return to solve later.`,
              children: [
                {
                  kind: 'text',
                  text: `Choosing to return and try again later, you pack your things and leave.`,
                },
              ],
            },
            {
              text: `Give up on this formation. (Skips Node)`,
              children: [
                {
                  kind: 'flag',
                  flag: 'complete',
                  value: '1',
                  global: false,
                },
                {
                  kind: 'text',
                  text: `Be it the channels too corroded, glyphs non functioning, or perhaps the formation too grand, you decide to give up, never to return.`,
                },
              ],
            },
          ],
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
};

export const hiddenWaterfall: PuzzleTile = {
  //techniques + beast parts + one really hard optional node that gives pillar slot
  kind: 'puzzle',
  name: hiddenWaterfallName,
  icon: waterfallIcon,
  bg: waterfallBG,
  description:
    'A waterfall tucked in the mouth of an inactive volcano. The harsh environment around the descent has kept this area tranquil and safe.',
  rarity: 'incandescent',
  intro: [
    {
      kind: 'text',
      text: `You slowly float down to the apex of what you thought was a mountain, only to realize it is actually a volcano that has become overgrown. It seems that it has long since gone inactive, as there is even water flowing out near the mouth into the deep basin.`,
    },
    {
      kind: 'text',
      text: `You slowly descend into the volcano and follow the water until you reach the ground. Shockingly the water hasn't pooled or flowed deeper, instead where it would hit the ground it appears to just continue deeper into the earth.`,
    },
    {
      kind: 'text',
      text: `Intrigued, you enter the waterfall and resist the torrential downforce as you make your way to wherever it is leading you.`,
    },
    {
      kind: 'text',
      text: `As you focus on pushing back against the water pounding down on you, your feet touch solid ground. That is, until you look and realize a barrier is in place, and while the water passes seamlessly, you are barred from entry.`,
    },
    {
      kind: 'text',
      text: `Moving left and right, you find a space carved out that is free from the water, and you located an access inscription carved into the stone. After enduring the experience to get down here you are reluctant to turn back and begin trying to crack the formation open.`,
    },
    {
      kind: 'formationPuzzle',
      flagPrefix: `waterfall`,
      displayName: `Waterfall Divider`,
      layout: `
  # # o4:< .    eLRB448 .    o4:> # #
  . . .    .    .       .    .    . .
  . . .    .    o8:v    .    .    . .
  . . .    s2:< o9      s2:> .    . .
  . . .    .    .       .    .    . .
  . . .    .    .       .    .    . .
  . . .    .    .       .    .    . .
  . . .    .    .       .    .    . .
  . . .    .    .       .    .    . .
      `,
      pool: {
        nodes: [
          { nodeId: 'splitTwo', count: 4 },
          { nodeId: 'crossHalve', count: 1 },
          { nodeId: 'splitThree', count: 2 },
          { nodeId: 'multiplyForward', count: 2 },
          { nodeId: 'mergeCornerRight', count: 4 },
          { nodeId: 'turnLeft', count: 5 },
          { nodeId: 'turnRight', count: 5 },
          { nodeId: 'mergeCornerLeft', count: 4 },
          { nodeId: 'forkAsymmetricRight', count: 2 },
          { nodeId: 'forkAsymmetricLeft', count: 2 },
          { nodeId: 'enhanceLeft', count: 1 },
          { nodeId: 'enhanceRight', count: 1 },
          { nodeId: 'crossEnhance', count: 2 },
          { nodeId: 'splitTwoFull', count: 1 },
          { nodeId: 'addTwo', count: 2 },
          { nodeId: 'enhanceExcessLeft', count: 1 },
          { nodeId: 'enhanceExcessRight', count: 1 },
        ],
        glyphs: [],
      },
      winCondition: [
        {
          glyph: 'o9',
          minActivated: 1,
        },
        {
          glyph: 'o8',
          minActivated: 1,
        },
      ],
      success: [
        {
          kind: 'text',
          text: `After a grueling process you succeed in redirecting the qi and the barrier slowly begins to fade. Satisfied with your success, you continue down the watefall hoping that was the only blocker along the way.`,
        },
        {
          kind: 'location',
          location: hiddenWaterfallBaseLocation.name,
        },
        {
          kind: 'text',
          text: `A sudden blaring light appears below as you land in a spacious room. Gone is the jagged rough walls, replaced by smooth, man made walls and ornate marbled tiles for flooring. Various carved furniture is positioned near storage walls or crafting stations, someone turned this cave into a luxurious abode.`,
        },
        {
          kind: 'text',
          text: `You slowly peruse the area and pickup some materials left around. It seems they were researching beasts down here, as the only usable spoils you find are beast remains.`,
        },
        {
          kind: 'addToFound',
          items: [
            {
              item: { name: marbledFur.name },
              count: 2,
            },
            {
              item: { name: marbledClaw.name },
              count: 8,
            },
            {
              item: { name: marbledScale.name },
              count: 3,
            },
            {
              item: { name: marbledHide.name },
              count: 10,
            },
            {
              item: { name: marbledBone.name },
              count: 5,
            },
          ],
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `waterfall_eLRB448_count == 1 && waterSlotGiven != 1 && bonusTiles < 10 && realm <= pillarCreation`,
              children: [
                {
                  kind: 'text',
                  text: `Just as you begin to inspect the work stations an ethereal voices echoes against the walls.`,
                },
                {
                  kind: 'text',
                  text: `<i>"I had nearly given up hope.... to think somebody could still appear in this world."</i> You hear a breathy sigh before the voice continues. <i>"How ironic, just as I resolved myself to scatter my consciousness, you arrive. I waited so long, hoping to bestow the knowledge I researched onto someone, and now I barely have the energy to bless the only one who came...</i>"`,
                },
                {
                  kind: 'text',
                  text: `<i>"You must be confused about what I'm saying, but I simply do not have the time to explain. This may hurt, but you must endure, I can only do this once and only just barely."</i>`,
                },
                {
                  kind: 'text',
                  text: `Just as you are about to ask what the voice means a rending pain erupts from inside of you.`,
                },
                {
                  kind: 'changeHp',
                  amount: `-((maxhp/3) * 2)`,
                },
                {
                  kind: 'text',
                  text: `The feeling of your soul ripping and your bones twisting continue for hours, the pain so severe you can't even scream out. Each second you beg to lose consciousness, but the pain keeps you awake`,
                },
                {
                  kind: 'text',
                  text: `After what feels like an eternity the pain starts to wash away in waves. Each part of your body at a time slowly begins to stop quivering and you can finally roll over. You empty your stomach and stare with empty eyes before slowly awakening to your surroundings.`,
                },
                {
                  kind: 'text',
                  text: `You try calling out to get an explanation, but regardless of how long you call out no response comes, so you can only sit and assess your status yourself.`,
                },
                {
                  kind: 'text',
                  text: `Parsing through your entire body, no obvious change is found, aside from an improvement to your body's durability it seems the pain was not a means to strengthen your body.`,
                },
                {
                  kind: 'text',
                  text: `Having assessed everything else, you begin to inspect your soul and are shocked to find it has become marginally more condensed. While the change isn't heaven-defying, it's a larger improvement than any of your own efforts produced.`,
                },
                { kind: 'increasePillarSlots', amount: `1` },
                {
                  kind: 'flag',
                  flag: 'waterSlotGiven',
                  value: '1',
                  global: true,
                },
                {
                  kind: 'text',
                  text: `Now that you have affirmed you didn't experience that pain for nothing, you shakely stand and bow. Only now do you remember it seems the mysterious senior was at the end of the line, so you show deep respect for their grace.`,
                },
              ],
            },
          ],
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `waterfall_o4_count == 1`,
              children: [
                {
                  kind: 'text',
                  text: `Just as you prepare to leave and find a more suitable place for recovery, you notice a blinking light from the only raised portion of the room.`,
                },
                {
                  kind: 'conditional',
                  branches: [
                    {
                      condition: `${flag(conflagration.name)} != 0`,
                      children: [
                        {
                          kind: 'text',
                          text: `Sensing the energy you are shocked to realize that this is the energy that was maintaining the barrier blocking the waterfall's route. Unsure of why it is glowing here, you lift a veil to find a pill.`,
                        },
                        {
                          kind: 'addToFound',
                          items: [
                            {
                              item: { name: maxQiPoolPill.name },
                              count: 1,
                            },
                          ],
                        },
                        {
                          kind: 'text',
                          text: `Turning the pill over, you cannot tell it's exact effects immediately, but the glowing condition of the pill has you enamored. Storing away, you make a mental note to investigate it later.`,
                        },
                      ],
                    },
                    {
                      condition: `1`,
                      children: [
                        {
                          kind: 'text',
                          text: `Sensing the energy you are shocked to realize that this is the energy that was maintaining the barrier blocking the waterfall's route. Unsure of why it is glowing here, you lift a veil to find a book.`,
                        },
                        {
                          kind: 'addToFound',
                          items: [
                            {
                              item: { name: conflagration.name },
                              count: 1,
                            },
                          ],
                        },
                        {
                          kind: 'text',
                          text: `You grab the book and skim through it to find that it appears to be the original owner of this cave's unique technique. It's principles are beyond anything you've seen before, so you store it away for now until you can leave and study it in earnest.`,
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              condition: `waterfall_o4_count == 2`,
              children: [
                {
                  kind: 'text',
                  text: `Just as you prepare to leave and find a more suitable place for recovery, you notice a blinking light from the only raised portion of the room.`,
                },
                {
                  kind: 'conditional',
                  branches: [
                    {
                      condition: `${flag(conflagration.name)} != 0 && ${flag(settleTheAsh.name)} != 0`,
                      children: [
                        {
                          kind: 'text',
                          text: `Sensing the energy you are shocked to realize that this is the energy that was maintaining the barrier blocking the waterfall's route. Unsure of why it is glowing here, you lift a veil to find a pill.`,
                        },
                        {
                          kind: 'addToFound',
                          items: [
                            {
                              item: { name: maxQiPoolPill.name },
                              count: 1,
                            },
                          ],
                        },
                        {
                          kind: 'text',
                          text: `Turning the pill over, you cannot tell it's exact effects immediately, but the glowing condition of the pill has you enamored. Storing away, you make a mental note to investigate it later.`,
                        },
                      ],
                    },
                    {
                      condition: `1`,
                      children: [
                        {
                          kind: 'text',
                          text: `Sensing the energy you are shocked to realize that this is the energy that was maintaining the barrier blocking the waterfall's route. Unsure of why it is glowing here, you lift a veil to find a pair of books.`,
                        },
                        {
                          kind: 'addToFound',
                          items: [
                            {
                              item: { name: conflagration.name },
                              count: 1,
                            },
                            {
                              item: { name: settleTheAsh.name },
                              count: 1,
                            },
                          ],
                        },
                        {
                          kind: 'text',
                          text: `You shortly skim through them to find that they appear to be the original owner of this cave's unique techniques. Their principles are beyond anything you've seen before, so you store them away for now until you can leave and study them in earnest.`,
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              condition: `1`,
              children: [
                {
                  kind: 'text',
                  text: `You complete a final pass of the cave and decide there is nothing left for you here so you ascend the waterfall and continue your expedition.`,
                },
              ],
            },
          ],
        },
        {
          kind: 'flag',
          flag: 'complete',
          value: '1',
          global: false,
        },
      ],
      failure: [
        {
          kind: 'flag',
          flag: 'complete',
          value: '0',
          global: false,
        },
        {
          kind: 'text',
          text: `Be it the rushing, uneven water, or maybe you cannot compare to the expert's deep insights into formations, but you cannot manage to unravel the issues with this formation.`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `Return to solve later.`,
              children: [
                {
                  kind: 'text',
                  text: `Choosing to return and try again later, you pack your things and leave.`,
                },
              ],
            },
            {
              text: `Give up on this formation. (Skips Node)`,
              children: [
                {
                  kind: 'flag',
                  flag: 'complete',
                  value: '1',
                  global: false,
                },
                {
                  kind: 'text',
                  text: `Be it the channels too corroded, glyphs non functioning, or perhaps the formation too grand, you decide to give up, never to return.`,
                },
              ],
            },
          ],
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
};

export const inheritanceGrounds: PuzzleTile = {
  kind: 'puzzle',
  name: inheritanceGroundsName,
  icon: inheritanceIcon,
  bg: inheritanceBG,
  description:
    'A strange building hangs in the sky, supported through mysterious tiles you cannot recognize',
  rarity: 'incandescent',
  intro: [
    {
      kind: 'text',
      text: `You stop flying as you spot a peculiarly shaped building floating ahead of you. It stands on massive tiles, made of a material you cannot recognize.`,
    },
    {
      kind: 'text',
      text: `You begin approaching more careful before eventually reaching the grand front door. Even until now, nothing untoward has occurred, so you boldly push open the doors.`,
    },
    {
      kind: 'text',
      text: `As you do the last thing you see is a massive convex dome filling the space before you are swept up in strange energies and lose consciousness.`,
    },
    {
      kind: 'location',
      location: inheritanceGroundsInteriorLocation.name,
    },
    {
      kind: 'text',
      text: `You wake up in a foreign place. The floor is made of one meter concrete slabs that extend outward from you as far as the eye can see. As you stand up a voice rings out with a heavy tone.`,
    },
    {
      kind: 'text',
      text: `<i>"You who has entered the Flaming Wraith grounds, to become an outer disciple you must first pass a test. Before you lies the simplest of our formations we specialize in. Your solution will determine your following tests."</i>`,
    },
    {
      kind: 'text',
      text: `You call out, hoping for a response that would help you understand what is happening, but you are left in total silence. You look around and find an obelisk. Presumably this has the formation you must solve.`,
    },
    {
      kind: 'text',
      text: `You slowly analyze the channels and get to work. Perhaps whatever comes of this could end in unexpected gains.`,
    },
    {
      kind: 'formationPuzzle',
      flagPrefix: `inheritance`,
      displayName: `Inheritance Test`,
      layout: `
  o2   # #    #         #  # o2
  .    . .    .         .  . .
  .    . o3:< .         o3 . .
  .    . .    eLTRB3456 .  . .
  .    . .    .         .  . .
  .    . .    .         .  . .
  o2:v # #    s2        #  # o2:v
  `,
      pool: {
        nodes: [
          { nodeId: 'splitTwoFull', count: 3 },
          { nodeId: 'enhanceExcessRight', count: 2 },
          { nodeId: 'forkAsymmetricRight', count: 6 },
          { nodeId: 'crossEnhance', count: 2 },
          { nodeId: 'addTwo', count: 4 },
          { nodeId: 'forkAsymmetricLeft', count: 5 },
          { nodeId: 'mergeThree', count: 2 },
          { nodeId: 'enhanceLeft', count: 2 },
          { nodeId: 'mergeCornerLeft', count: 1 },
        ],
        glyphs: [],
      },
      winCondition: [
        {
          glyph: `eLTRB3456`,
          minActivated: 1,
        },
      ],
      success: [
        {
          kind: 'text',
          text: `As your final glyph is placed, the obelisk shakes and slowly dips into the ground. After a few seconds the empty space once again looks untouched.`,
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `inheritance_o3_count == 2 && inheritance_o2_count == 4 && inheritancePuzzleSlotGiven != 1 && bonusTiles < 10 && realm <= pillarCreation`,
              children: [
                {
                  kind: 'text',
                  text: `<i>"A stunning result. You automatically recieve a classification as an Inner Disciple. Your talents will be nurtured and become a pillar for the Flaming Wraiths.</i>"`,
                },
                {
                  kind: 'text',
                  text: `<i>"While formations are at the core of what we do, you must also be capable of protecting yourself. One without a formation is a sitting duck, so you must be strong enough to fight for space to set one up. This next test will determine if you receive even higher praise. Prepare yourself for combat."</i>`,
                },
                {
                  kind: 'flag',
                  flag: 'preCombatHealth',
                  value: `hp`,
                  global: false,
                },
                {
                  kind: 'text',
                  text: `The voice fades and you see blurred silhouettes begin to emerge from the ground and coalesce into the familiar Tai Kong beasts.`,
                },
                {
                  kind: 'combat',
                  enemies: [alphaPlus(waxWraith)],
                  numEnemies: 6,
                  victory: [
                    {
                      kind: 'text',
                      text: `As the final enemy fades into a mist, you hear the voice once again resound out.`,
                    },
                    {
                      kind: 'text',
                      text: `<i>"You have once again exceeded expectations. Your tentative classification has risen to Core Disciple. The formation will also handle your injuries momentarily."</i>`,
                    },
                    {
                      kind: 'changeHp',
                      amount: `preCombatHealth - hp`,
                    },
                    {
                      kind: 'text',
                      text: `You feel your injuries vanish into smoke as if they were never there before the voice continues monotonously. <i>"Your reward for completing this test will be bestowed when you step forth into the circular formation behind you."</i>`,
                    },
                    {
                      kind: 'text',
                      text: `You turn around to find that a glowing formation has appeared a few steps behind you. Hesitant at first, you work up your resolve and step into the light.`,
                    },
                    {
                      kind: 'text',
                      text: `The glowing formation bursts into blindingly bright light and you feel an ocean's worth of qi flow through you body all at once. Incapable of resisting you feel the qi flow through channels you never knew existed.`,
                    },
                    {
                      kind: 'text',
                      text: `Each new channel opened results in a long burning pain, but the continuous qi following after immediately soothes the issue, leaving you in a constant state of fluctuating pain and relief.`,
                    },
                    {
                      kind: 'text',
                      text: `As the light recedes the voice rings out once more. <i>"As an additional reward, all Core Disciples are bestowed a singular Hejin shard for use in their cultivation."</i>`,
                    },
                    { kind: 'increasePillarSlots', amount: `1` },
                    {
                      kind: 'flag',
                      flag: 'inheritancePuzzleSlotGiven',
                      value: '1',
                      global: true,
                    },
                    {
                      kind: 'text',
                      text: `You look down in shock as a pitch black stele rises from the ground in front of you. The point splits and sitting on a silk cloth is a pristine green shard.`,
                    },
                    {
                      kind: 'addToFound',
                      items: [
                        {
                          item: { name: tEnhance.name },
                          count: 1,
                        },
                      ],
                    },
                    {
                      kind: 'text',
                      text: `You quickly pocket the shard and wait to see if the voice will continue.`,
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: `The wraiths prove difficult and strike you down. Just as you fear you would be extracted from the expedition the apparitions disappear and you feel your injuries rapidly disappearing.`,
                    },
                    {
                      kind: 'changeHp',
                      amount: 'preCombatHealth - 1',
                    },
                    {
                      kind: 'text',
                      text: `<i>"Your combat assessment has ended. You have much to work on until you can enter our Core Disciple ranks."</i>`,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `inheritance_o2_count == 4`,
              children: [
                {
                  kind: 'text',
                  text: `<i>"Your rewards for passing the hidden 'Infusion' portion of the formation's test will be delivered shortly."</i>`,
                },
                {
                  kind: 'conditional',
                  branches: [
                    {
                      condition: `${flag(flameInfusion.name)} != 0`,
                      children: [
                        {
                          kind: 'text',
                          text: `Just as was described, a stele rises from the tiles seamlessly and the point separates to reveal a pill bottle.`,
                        },
                        {
                          kind: 'addToFound',
                          items: [
                            {
                              item: { name: maxHPPill.name },
                              count: 1,
                            },
                          ],
                        },
                        {
                          kind: 'text',
                          text: `The pill is glowing with radiance like no other, but you cannot quite tell it's effects. You safely store it and await to see if the strange voice continues.`,
                        },
                      ],
                    },
                    {
                      condition: `1`,
                      children: [
                        {
                          kind: 'text',
                          text: `Just as was described, a stele rises from the tiles seamlessly and the point separates to reveal a book.`,
                        },
                        {
                          kind: 'addToFound',
                          items: [
                            {
                              item: { name: flameInfusion.name },
                              count: 1,
                            },
                          ],
                        },
                        {
                          kind: 'text',
                          text: `The book looks to be the introduction to a technique, but the core workings are a mystery at first glance. You safely store it away and await to see if the strange voice continues.`,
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
          kind: 'conditional',
          branches: [
            {
              condition: `inheritance_o3_count == 2`,
              children: [
                {
                  kind: 'text',
                  text: `<i>"Your rewards for passing the hidden 'Induction' portion of the formation's test will be delivered shortly."</i>`,
                },
                {
                  kind: 'conditional',
                  branches: [
                    {
                      condition: `${flag(induceTheFlame.name)} != 0`,
                      children: [
                        {
                          kind: 'text',
                          text: `Just as was described, a stele rises from the tiles seamlessly and the point separates to reveal a pill bottle.`,
                        },
                        {
                          kind: 'addToFound',
                          items: [
                            {
                              item: { name: artefactPowerPill.name },
                              count: 1,
                            },
                          ],
                        },
                        {
                          kind: 'text',
                          text: `The pill is glowing with radiance like no other, but you cannot quite tell it's effects. You safely store it and await to see if the strange voice continues.`,
                        },
                      ],
                    },
                    {
                      condition: `1`,
                      children: [
                        {
                          kind: 'text',
                          text: `Just as was described, a stele rises from the tiles seamlessly and the point separates to reveal a book.`,
                        },
                        {
                          kind: 'addToFound',
                          items: [
                            {
                              item: { name: induceTheFlame.name },
                              count: 1,
                            },
                          ],
                        },
                        {
                          kind: 'text',
                          text: `The book looks to be the introduction to a technique, but the core workings are a mystery at first glance. You safely store it away and await to see if the strange voice continues.`,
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
          kind: 'text',
          text: `<i>"With your passing of the test, here are the rewards given to all disciples who enter our fold. Utilize them well and your cultivation and strength will soar."</i>`,
        },
        {
          kind: 'text',
          text: `As the voice fades a black stele rises from the tile and it's point separates to reveal a number of pills sitting on silk.`,
        },
        {
          kind: 'addToFound',
          items: [
            {
              item: { name: flaringConcoction.name },
              count: 2,
            },
            {
              item: { name: emberFlamePill.name },
              count: 2,
            },
            {
              item: { name: explosivePill.name },
              count: 2,
            },
            {
              item: { name: ragingPill.name },
              count: 2,
            },
            {
              item: { name: pulseHealPillPlusMap.pillarCreation.name },
              count: 6,
            },
            {
              item: { name: recuperationPillMap.pillarCreation.name },
              count: 16,
            },
            {
              item: { name: ancientHealingPillMap.pillarCreation.name },
              count: 8,
            },
          ],
        },
        {
          kind: 'text',
          text: `After collecting the items revealed, you wait to hear if the mysterious voice has any other instructions. However, no matter how long you wait it never speaks out again.`,
        },
        {
          kind: 'text',
          text: `As the silence drags on you conclude that it must have been a function of the formations those so called 'Flaming Wraiths' were so skilled at. Looking around you notice that a glowing doorway has appeared, and you head your way over and through it.`,
        },
        {
          kind: 'text',
          text: `After a somewhat sickening feel of spatial travel, you find yourself back outside of the floating structure. Your turn back to look at it with a thoughtful expression.`,
        },
        {
          kind: 'text',
          text: `Millenia has passed but the designs left behind by this sect are still functioning to this day, their mastery over formations is truly mind boggling.`,
        },
        {
          kind: 'text',
          text: `Turning away, you begin flying away, continuing your expedition. Perhaps leaving as the final disciple of the 'Flaming Wraiths'.`,
        },
        {
          kind: 'flag',
          flag: 'complete',
          value: '1',
          global: false,
        },
      ],
      failure: [
        {
          kind: 'flag',
          flag: 'complete',
          value: '0',
          global: false,
        },
        {
          kind: 'text',
          text: `Despite going in circles you cannot make sense of the formation, in what way is this their simplest?!`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `Return to solve later.`,
              children: [],
            },
            {
              text: `Give up on this formation. (Skips Node)`,
              children: [
                {
                  kind: 'flag',
                  flag: 'complete',
                  value: '1',
                  global: false,
                },
                {
                  kind: 'text',
                  text: `Be it the channels too corroded, glyphs non functioning, or perhaps the formation too grand, you decide to give up, never to return.`,
                },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: `As you are brewing in your frustrations the voice echoes out once more. <i>"You are unfated, you will be transported out.</i>"`,
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
};

export const recluseAlchemyHut: PuzzleTile = {
  kind: 'puzzle',
  name: recluseAlchemyHutName,
  icon: recluseIcon,
  bg: recluseBG,
  description: 'A shabby hut standing alone in a clearing of trees.',
  rarity: 'incandescent',
  intro: [
    {
      kind: 'text',
      text: `You are soaring over a dense forest when you spot a clearing ahead. Slowing down you land while analyzing the lone building centered within the clearing.`,
    },
    {
      kind: 'text',
      text: `As you approach the door it begins to glow and powerful currents of qi dance across the surface slowly revealing a formation diagram.`,
    },
    {
      kind: 'text',
      text: `The diagram isn't very large, and it appears simple at first look. You pull out some tools thinking solving the formation will result in an untouched treasure horde.`,
    },
    {
      kind: 'formationPuzzle',
      flagPrefix: `recluse`,
      displayName: `Hut Formation`,
      layout: `
  o1:< . s5:v . . .           . #
  o1:< . .    . # .           . #
  o1:< . .    . # .           . #
  o1:< . .    . . eLTRB4499:v . #
  o1:< . .    . # .           . #
  #    # #    # # #           # #
  `,
      pool: {
        nodes: [
          { nodeId: 'crossEnhance', count: 1 },
          { nodeId: 'forkAsymmetricRight', count: 3 },
          { nodeId: 'splitThree', count: 1 },
          { nodeId: 'turnLeft', count: 1 },
          { nodeId: 'enhanceExcessRight', count: 2 },
          { nodeId: 'splitTwoFull', count: 1 },
          { nodeId: 'turnRight', count: 4 },
          { nodeId: 'splitTwo', count: 1 },
          { nodeId: 'multiplyForward', count: 2 },
          { nodeId: 'forkLeft', count: 1 },
          { nodeId: 'enhanceLeft', count: 1 },
          { nodeId: 'forkRight', count: 1 },
          { nodeId: 'addOne', count: 1 },
          { nodeId: 'addTwo', count: 1 },
          { nodeId: 'mergeThree', count: 1 },
          { nodeId: 'flatForwardHigh', count: 1 },
        ],
        glyphs: [],
      },
      winCondition: [
        {
          glyph: `eLTRB4499`,
          minActivated: 1,
        },
      ],
      success: [
        {
          kind: 'text',
          text: `As you scribe the final glyph the qi recedes and the door naturally swings open. As it does you are assaulted by extraordinarily dense alchemical smells, countless herbs have left their essence upon these walls.`,
        },
        {
          kind: 'text',
          text: `Stepping into the shack you find blackened and ruined cauldrons lining the wall. Perhaps an unsuccessful alchemist lived here at one point. Continuing further in you find a jade and glass case holding numerous pills, some you recognize, and some you don't.`,
        },
        {
          kind: 'text',
          text: `You delicately open the front panel and collect all that is within.`,
        },
        {
          kind: 'addToFound',
          items: [
            {
              item: { name: ancientFlaringPillMap.pillarCreation.name },
              count: 8,
            },
            {
              item: { name: ancientHealingPillMap.pillarCreation.name },
              count: 6,
            },
            {
              item: { name: recuperationPillMap.pillarCreation.name },
              count: 33,
            },
            {
              item: { name: ancientBarrierPillMap.pillarCreation.name },
              count: 5,
            },
            {
              item: { name: ragingPill.name },
              count: 10,
            },
            {
              item: { name: flaringConcoction.name },
              count: 9,
            },
          ],
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `recluse_o1_count == 5`,
              children: [
                {
                  kind: 'text',
                  text: `Despite upturning the rest of the building, you find nothing else of value. Even the destroyed cauldrons are beyond salvation, and the materials that make them up so contaminated that even melting them down would do no good.`,
                },
                {
                  kind: 'text',
                  text: `Despite the tedious formation, the result was rather disappointing. Turning to leave you open the door and walk out.`,
                },
                {
                  kind: 'text',
                  text: `As you pass through the door you feel a ripple and realize you've stepped into another room, and not outdoors. This room mirrors the room you were just in. You quickly turn around and find the door looks as if it also leads outdoors.`,
                },
                {
                  kind: 'text',
                  text: `You quickly assess the situation and notice none of the signs of your entry are present. Even the display case is closed, and yet... there are only two pills within this one.`,
                },
                {
                  kind: 'text',
                  text: `You walk forward and pull them out. They are completely foreign to you, and are nothing like what you've ever seen. You wrap them in cloth and store them away.`,
                },
                {
                  kind: 'addToFound',
                  items: [
                    {
                      item: { name: artefactPowerPill.name },
                      count: 1,
                    },
                    {
                      item: { name: powerPill.name },
                      count: 1,
                    },
                  ],
                },
                {
                  kind: 'text',
                  text: `The hut has no other doors or windows, so left with no choice you step through the door again. Except, this time nothing happens. You smoothly cross the threshold and are standing outside once more.`,
                },
                {
                  kind: 'text',
                  text: `With no explanation and no understanding gained, you are just happy to have left unharmed. You fly up and leave before anything else can happen.`,
                },
              ],
            },
            {
              condition: `recluse_o1_count >= 2`,
              children: [
                {
                  kind: 'text',
                  text: `Despite upturning the rest of the building, you find nothing else of value. Even the destroyed cauldrons are beyond salvation, and the materials that make them up so contaminated that even melting them down would do no good.`,
                },
                {
                  kind: 'text',
                  text: `Despite the tedious formation, the result was rather disappointing. Turning to leave you open the door and walk out.`,
                },
                {
                  kind: 'text',
                  text: `As you pass through the door you feel a ripple and realize you've stepped into another room, and not outdoors. This room mirrors the room you were just in. You quickly turn around and find the door looks as if it also leads outdoors.`,
                },
                {
                  kind: 'text',
                  text: `You quickly assess the situation and notice none of the signs of your entry are present. Even the display case is closed, and yet... there is only a singular pill within this one.`,
                },
                {
                  kind: 'addToFound',
                  items: [
                    {
                      item: { name: artefactPowerPill.name },
                      count: 1,
                    },
                  ],
                },
                {
                  kind: 'text',
                  text: `The hut has no other doors or windows, so left with no choice you step through the door again. Except, this time nothing happens. You smoothly cross the threshold and are standing outside once more.`,
                },
                {
                  kind: 'text',
                  text: `With no explanation and no understanding gained, you are just happy to have left unharmed. You fly up and leave before anything else can happen.`,
                },
              ],
            },
            {
              condition: `1`,
              children: [
                {
                  kind: 'text',
                  text: `Despite turning the place over, you can find nothing else of value. All thats left are rotted timber walls and ruined cauldrons. Dejected, you turn and walk out the hut.`,
                },
              ],
            },
          ],
        },
        {
          kind: 'flag',
          flag: 'complete',
          value: '1',
          global: false,
        },
      ],
      failure: [
        {
          kind: 'flag',
          flag: 'complete',
          value: '0',
          global: false,
        },
        {
          kind: 'text',
          text: `Despite an unassuming appearance, the formation proves to be quite the challenge for you.`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `Return to solve later.`,
              children: [
                {
                  kind: 'text',
                  text: `Choosing to return and try again later, you pack your things and leave.`,
                },
              ],
            },
            {
              text: `Give up on this formation. (Skips Node)`,
              children: [
                {
                  kind: 'flag',
                  flag: 'complete',
                  value: '1',
                  global: false,
                },
                {
                  kind: 'text',
                  text: `Be it the channels too corroded, glyphs non functioning, or perhaps the formation too grand, you decide to give up, never to return.`,
                },
              ],
            },
          ],
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
};

export const sectStorageRubble: PuzzleTile = {
  //stat pills + various pills + qi elixir + hejin shard
  kind: 'puzzle',
  name: sectStorageRubbleName,
  icon: storageRubbleIcon,
  bg: storageBG,
  description: 'The ruins and rubble of the primary storage location of a lost sect.',
  rarity: 'incandescent',
  intro: [
    {
      kind: 'text',
      text: `As you are flying over the wastes you catch sight of a ruin ahead. You pick up speed and quickly land in the center and begin to look for anything worthwhile.`,
    },
    {
      kind: 'text',
      text: `Eventually, you come across a building with its walls intact. As one of the last buildings in the area to check, all your hopes lie in finding something here.`,
    },
    {
      kind: 'text',
      text: `Unfortunately, you are left disappointed as the room is largely entirely empty, save for piles of rubble that have fallen from the ceiling. As you are casting your gaze around, you notice minute markings on the floor.`,
    },
    {
      kind: 'text',
      text: `You shift aside some rubble and suddenly they begin to glow. A powerful beam of qi rushes through the cracks straight forward, stopping only some distance away. Its only after a moment that you realize the whole floor is a formation array!`,
    },
    {
      kind: 'text',
      text: `You dutifully move about clearing debris and uncover the entire formation. With it fully exposed you slowly begin deducing ways to repair and get it functioning once more.`,
    },
    {
      kind: 'formationPuzzle',
      flagPrefix: `rubble`,
      displayName: `Storage Room`,
      layout: `
  .       eLR34:v . # s9:v
  .       .       . . .
  .       .       . . .
  eTB78:v #       . . .
  .       .       . . .
  o7      .       . . .
  .       .       . . #
  `,
      pool: {
        nodes: [
          { nodeId: 'splitTwo', count: 2 },
          { nodeId: 'turnRight', count: 5 },
          { nodeId: 'multiplyForward', count: 1 },
          { nodeId: 'mergeCornerLeft', count: 2 },
          { nodeId: 'forkAsymmetricRight', count: 1 },
          { nodeId: 'turnLeft', count: 2 },
          { nodeId: 'enhanceExcessRight', count: 1 },
          { nodeId: 'addTwo', count: 1 },
          { nodeId: 'splitThree', count: 1 },
          { nodeId: 'forkAsymmetricLeft', count: 3 },
          { nodeId: 'mergeCornerRight', count: 3 },
          { nodeId: 'addOne', count: 1 },
          { nodeId: 'enhanceRight', count: 3 },
          { nodeId: 'enhanceLeft', count: 1 },
        ],
        glyphs: [],
      },
      winCondition: [
        {
          glyph: 'o7',
          minActivated: 1,
        },
      ],
      success: [
        {
          kind: 'text',
          text: `As you finish inscribing your final glyph the entire room blooms with light, not a single shadow remaining as it continues to build. Sensing something amiss, you try to back out of the room.`,
        },
        {
          kind: 'text',
          text: `Just before you escape you are clutched by an unknown energy and feel yourself transported out of control. When you finally stop moving the light begins to fade and you find yourself in a new area.`,
        },
        {
          kind: 'text',
          text: `Surrounding you are countless storage compartments, cleanly labeled, albeit in a language you don't recognize. You slowly open drawers and find mixed results, some usable ingredients or pills, or heaps of molded waste that make you gag on sight.`,
        },
        {
          kind: 'text',
          text: `You quickly busy yourself with collecting what you can, filling up pouch after pouch of items.`,
        },
        {
          kind: 'addToFound',
          items: [
            {
              item: { name: ancientHealingPillMap.pillarCreation.name },
              count: 4,
            },
            {
              item: { name: ancientFlaringPillMap.pillarCreation.name },
              count: 6,
            },
            {
              item: { name: stillnessThorn.name },
              count: 9,
            },
            {
              item: { name: divineFuryLotus.name },
              count: 13,
            },
            {
              item: { name: recuperationPillMap.pillarCreation.name },
              count: 18,
            },
            {
              item: { name: condensedQiElixirMap.pillarCreation.name },
              count: 3,
            },
            {
              item: { name: ragingPill.name },
              count: 6,
            },
            {
              item: { name: emberFlamePill.name },
              count: 4,
            },
            {
              item: { name: explosivePill.name },
              count: 5,
            },
            {
              item: { name: tEnhance.name },
              count: 1,
            },
          ],
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `rubble_eLR34_count == 1`,
              children: [
                {
                  kind: 'text',
                  text: `As you reach one end of the hallway, you find an ornate door. You open it slowly, wondering what could be stored in such a luxurious room.`,
                },
                {
                  kind: 'text',
                  text: `There are only a handful of shelves in this space, and nearly every shelf opens to a ruined mess. Tempering your hopes, you cleanly check them all before finding one that has survived.`,
                },
                {
                  kind: 'addToFound',
                  items: [
                    {
                      item: { name: maxHPPill.name },
                      count: 1,
                    },
                  ],
                },
                {
                  kind: 'text',
                  text: `Despite not being fully sure of it's effect on sight, you store it away and plan to investigate later.`,
                },
              ],
            },
          ],
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `rubble_eTB78_count == 1`,
              children: [
                {
                  kind: 'text',
                  text: `As you reach one end of the hallway, you find an ornate door. You open it slowly, wondering what could be stored in such a luxurious room.`,
                },
                {
                  kind: 'text',
                  text: `There are only a handful of shelves in this space, and nearly every shelf opens to a ruined mess. Tempering your hopes, you cleanly check them all before finding one that has survived.`,
                },
                {
                  kind: 'addToFound',
                  items: [
                    {
                      item: { name: maxQiPoolPill.name },
                      count: 1,
                    },
                  ],
                },
                {
                  kind: 'text',
                  text: `Despite not being fully sure of it's effect on sight, you store it away and plan to investigate later.`,
                },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: `With the place fully cleaned out, you quickly begin searching for an exit. You notice a small inscribed rune on the floor near where you appeared. You step towards it and it begins to glow.`,
        },
        {
          kind: 'text',
          text: `Such a small rune is a full formation...? As you step on it it flashes and you are blinded before returning to the desolate and empty room you entered from. Taking stock of your earnings, you swagger out the door in a happy mood.`,
        },
        {
          kind: 'flag',
          flag: 'complete',
          value: '1',
          global: false,
        },
      ],
      failure: [
        {
          kind: 'flag',
          flag: 'complete',
          value: '0',
          global: false,
        },
        {
          kind: 'text',
          text: `You are unsure if the formation is more damaged than expected, or if you simply cannot find the trick.`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `Return to solve later.`,
              children: [
                {
                  kind: 'text',
                  text: `Choosing to return and try again later, you pack your things and leave.`,
                },
              ],
            },
            {
              text: `Give up on this formation. (Skips Node)`,
              children: [
                {
                  kind: 'flag',
                  flag: 'complete',
                  value: '1',
                  global: false,
                },
                {
                  kind: 'text',
                  text: `Be it the channels too corroded, glyphs non functioning, or perhaps the formation too grand, you decide to give up, never to return.`,
                },
              ],
            },
          ],
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
};

export const endlessSinkhole: PuzzleTile = {
  kind: 'puzzle',
  name: endlessSinkholeName,
  icon: sinkholeIcon,
  bg: sinkholeBG,
  description:
    'A pit that has no measurable depth. Peering in reveals nothing but darkness, and the current billowing out of it prevent flight over the gap.',
  rarity: 'transcendent',
  intro: [
    {
      kind: 'text',
      text: `You slowly land as the air begins to get rougher and rougher as you approach a daunting hole. You had saw it from afar and traveled closer to satiate your curiosity, but the closer you got the more difficult it was to keep yourself steady while flying.`,
    },
    {
      kind: 'text',
      text: `Now that you've landed you wrap yourself in denser qi and head the remaining distance on foot. Buffeted by the intensifying winds, you take solace in the fact that no beast would willfully enter this domain.`,
    },
    {
      kind: 'text',
      text: `You finally reach the edge of the hole exhausted mentally and physically. Peering over the edge, you find you can't see all the way to the bottom. Even sensing with your qi, it extends down before being scattered by an unknown force.`,
    },
    {
      kind: 'text',
      text: `Left with no other option, you swing your legs over the edge and begin climbing down. The current rises multiple degrees in intensity and the winds occasionally breach your barrier, causing minor wounds.`,
    },
    {
      kind: 'changeHp',
      amount: `-(maxhp/10)`,
    },
    {
      kind: 'text',
      text: `It is only hours later that you finally spot a surface beneath you. Although the hole continues on, a portion of the wall is carved inwards, giving you a place to rest.`,
    },
    {
      kind: 'location',
      location: endlessSinkholeName + ' Cave',
    },
    {
      kind: 'text',
      text: `As you tuck yourself deep into the alcove for protection from the winds, you hand rests on an irregularly smooth stone. As it does, the walls and floor start glowing, qi rippling through portions before sputtering out.`,
    },
    {
      kind: 'text',
      text: `It seems a formation was laid here, with this stone being the activation point. The winds must have kept cutting away at it, as you can spot many gouges in the channels around you.`,
    },
    {
      kind: 'text',
      text: `Whoever created this was clearly using the natural environment to dissuade visitors, so perhaps whatever is left may be of great value. Repeating that hope in your head, you slowly begin work restoring the formation entrance.`,
    },
    {
      kind: 'formationPuzzle',
      flagPrefix: `pit`,
      displayName: `Pit Floor`,
      layout: `
  .         . . # .     .     .
  .         # . # #     #     #
  .         . . # #     .     .
  eTLR266:> . . . .     .     .
  .         . . . #     eTB44 .
  .         # . . eLR34 .     .
  .         . . # .     .     .
  #         # # # .     .     .
  .         . . # #     s4    #
  `,
      pool: {
        nodes: [
          { nodeId: 'pivotHalve', count: 1 },
          { nodeId: 'splitThree', count: 1 },
          { nodeId: 'mergeThree', count: 1 },
          { nodeId: 'turnRight', count: 5 },
          { nodeId: 'turnLeft', count: 7 },
          { nodeId: 'enhanceExcessLeft', count: 2 },
          { nodeId: 'forkAsymmetricLeft', count: 3 },
          { nodeId: 'flatForward', count: 3 },
          { nodeId: 'forkAsymmetricRight', count: 1 },
          { nodeId: 'mergeOpposite', count: 1 },
          { nodeId: 'splitTwo', count: 1 },
          { nodeId: 'multiplyForward', count: 2 },
        ],
        glyphs: [],
      },
      winCondition: [
        {
          glyph: `eTLR266`,
          minActivated: 1,
        },
        {
          glyph: 'eLR34',
          minActivated: 1,
        },
        {
          glyph: 'eTB44',
          minActivated: 1,
        },
      ],
      success: [
        {
          kind: 'text',
          text: `With the final glyph in place, the entire formation begins circling energy smoothly. The qi begins circulating faster and faster, and just when you think a door should be opening, a light flashes out, blinding you.`,
        },
        {
          kind: 'location',
          location: endlessSinkholeName + ' Abode',
        },
        {
          kind: 'text',
          text: `As you regain your sight, you immediately realize you have been transported somewhere else. The sound of wind is now highly muffled, so you can only hope you are still nearby, just within the confines of <i>somebody's</i> abode.`,
        },
        {
          kind: 'text',
          text: `Walls inlaid with glimmerstone and ornate jade tiles showcase the comfort and wealth the owner of this cave pursued. Tapping down on the tiles you recognize the material is more than a palm's width deep! Never before have you seen jade pieces of this scale, and so many!`,
        },
        {
          kind: 'text',
          text: `Your expectations continue to rise. Whoever could furnish a place in a manner such as this clearly had something to rely on to gather such wealth.`,
        },
        {
          kind: 'text',
          text: `You quickly move through the cave, upturning barrels, opening storage cabinets, upending baskets. Not a single object that could feasibly store something has its contents left unchecked.`,
        },
        {
          kind: 'addToFound',
          items: [
            {
              item: { name: ancientBarrierPillMap.pillarCreation.name },
              count: 3,
            },
            {
              item: { name: ragingPill.name },
              count: 6,
            },
            {
              item: { name: flaringConcoction.name },
              count: 5,
            },
            {
              item: { name: taiKongReagentMap.pillarCreation.name },
              count: 9,
            },
            {
              item: { name: explosivePill.name },
              count: 4,
            },
          ],
        },
        {
          kind: 'text',
          text: `Each item discovered fills you both with happiness and disappointment. While the lost pills of this world are treasures, they would not be enough to set this alchemist apart and grant them the wealth you see before you.`,
        },
        {
          kind: 'text',
          text: `You slowly check every crevice, crack, and corner before noticing that a tile in the floor is not like the others. Every other tile is a deep green, and this one is a pale white.`,
        },
        {
          kind: 'text',
          text: `You circle it slowly trying to decipher why this one alone is different before tapping a foot on it. As soon as you do it begins to rise from the floor.`,
        },
        {
          kind: 'text',
          text: `Situated within a hidden compartment is a box carved with the most exquisite glyphs you have ever seen. Even the ones guarding the door cannot compare to what are on this box.`,
        },
        {
          kind: 'text',
          text: `With your breath caught in your throat you carefully open the box to see what was stored so dilligently. Sitting on a silk cushion is a singular pill. It's presence is lackluster, but its sheen is as perfect as it can get.`,
        },
        {
          kind: 'addToFound',
          items: [
            {
              item: { name: pillarTilePill.name },
              count: 1,
            },
          ],
        },
        {
          kind: 'flag',
          flag: 'complete',
          value: '1',
          global: false,
        },
        {
          kind: 'text',
          text: `Although you are unsure of its exact usage, you carefully close and store away the box. With time you will investigate it and unravel its uses. With the place left a complete mess, you return to the place you appeared and find an array that glows once more bring you back out to the windy alcove.`,
        },
        {
          kind: 'text',
          text: `With one final look at the formation laden walls, you reach out and climb out of the hole.`,
        },
      ],
      failure: [
        {
          kind: 'flag',
          flag: 'complete',
          value: '0',
          global: false,
        },
        {
          kind: 'text',
          text: `The energies never seem sufficient and nothing you do causes any change.`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `Return to solve later.`,
              children: [
                {
                  kind: 'text',
                  text: `Dreading the return climb, you can only shudder at your current insights.`,
                },
                {
                  kind: 'text',
                  text: `Choosing to return and try again later, you pack your things and leave.`,
                },
              ],
            },
            {
              text: `Give up on this formation. (Skips Node)`,
              children: [
                {
                  kind: 'flag',
                  flag: 'complete',
                  value: '1',
                  global: false,
                },
                {
                  kind: 'text',
                  text: `Be it the channels too corroded, glyphs non functioning, or perhaps the formation too grand, you decide to give up.`,
                },
                {
                  kind: 'text',
                  text: `With a belly full of resentment, and a dash of sadness, you pack your things to climb and never return.`,
                },
              ],
            },
          ],
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
};

export const shieldedGarden: PuzzleTile = {
  kind: 'puzzle',
  name: shieldedGardenName,
  icon: shieldedGardenIcon,
  bg: shieldedGardenExteriorBG,
  description:
    'A garden with a glimmering defensive array. The destructive power of the shield has been felt from leagues away, like a warning or perhaps a threat. Because of this, whatever is inside surely must have been protected from the happenings of this world.',
  rarity: 'transcendent',
  intro: [
    {
      kind: 'text',
      text: `A dazzling array has caught your eye in your exploration of the region. The energy billowing off of it is a sure sign of the importance of whatever it is protecting.`,
    },
    {
      kind: 'text',
      text: `As you head closer the scale of the array becomes mind boggling. The vast expanse it covers alone already eclipses any array you have seen before, let alone the potential power you can sense flowing up and down the delimiting wall.`,
    },
    {
      kind: 'text',
      text: `You finally land at the base of the wall, with your periphery entirely composed of the energy field before you. You begin stepping around the perimeter, the time consuming trek only more tedious as you painstakingly look for some sort of inscribed access point.`,
    },
    {
      kind: 'passTime',
      days: `5`,
    },
    {
      kind: 'text',
      text: `After nearly a week of searching, ironically you find the entrance merely half a days walk in the opposite direction you had started from.Suppressing the annoyance, you kneel down and carefully analyze the formation, searching for the method to unlock it's secrets.`,
    },
    {
      kind: 'formationPuzzle',
      flagPrefix: `garden`,
      displayName: `Garden Array`,
      layout: `
  #  . .         . #  . .         . #
  .  . .         . a6 . .         . .
  .  . eLRB448:> # #  # eLRB448:< . .
  .  . .         . a9 . .         . .
  s7 . .         . .  . .         . s7
  `,
      pool: {
        nodes: [
          { nodeId: 'forkAsymmetricRight', count: 2 },
          { nodeId: 'turnRight', count: 3 },
          { nodeId: 'crossEnhance', count: 3 },
          { nodeId: 'splitTwoFull', count: 2 },
          { nodeId: 'flatSplit', count: 2 },
          { nodeId: 'enhanceLeft', count: 4 },
          { nodeId: 'forkAsymmetricLeft', count: 2 },
          { nodeId: 'turnLeft', count: 3 },
          { nodeId: 'enhanceRight', count: 4 },
          { nodeId: 'multiplyForward', count: 2 },
          { nodeId: 'addOne', count: 2 },
          { nodeId: 'splitTwo', count: 2 },
        ],
        glyphs: [],
      },
      winCondition: [
        {
          glyph: `eLRB448`,
          minActivated: 2,
        },
        {
          glyph: 'a9',
          minActivated: 1,
        },
        {
          glyph: 'a6',
          minActivated: 1,
        },
      ],
      success: [
        {
          kind: 'text',
          text: `As you inscribe your final glyph, the connecting points pulse with power flowing through your channels smoothly and quickly.`,
        },
        {
          kind: 'text',
          text: `With a bright flash a passageway through the barrier appears and you step forth to the gardens within.`,
        },
        {
          kind: 'location',
          location: shieldedGardenName + ' Interior',
        },
        {
          kind: 'text',
          text: `Despite the protection from the devastation outside it's borders, the plots inside are rampant with decay. Nothing in the end can stop the march of time and you begin to feel a sense of defeat after all your efforts.`,
        },
        {
          kind: 'text',
          text: `Redoubling your search you head further towards the center. Each field you pass has a different name on the posts surrounding them. Liang Zhenyu... Feng Yichen... Wei Qingya... It seems these were tended by members of some group, likely a sect, judging by the range of names.`,
        },
        {
          kind: 'text',
          text: `As the day passes you reach a region of smaller gardens. Each one has arrays, unlike the ones you've seen up to this point. These arrays seem to be pulling energy and stimulating the contents. As such you finally find your first living specimens.`,
        },
        {
          kind: 'text',
          text: `With the gardens open to you, you move quickly from plot to plot and gather an assortment of herbs. You recognize some, but the rest are unfamiliar.`,
        },
        {
          kind: 'addToFound',
          items: [
            {
              item: { name: ashenSunroot.name },
              count: 7,
            },
            {
              item: { name: ninefoldPhoenixBloom.name },
              count: 9,
            },
            {
              item: { name: cinderveilMoss.name },
              count: 1,
            },
            {
              item: { name: divineFuryLotus.name },
              count: 6,
            },
            {
              item: { name: bloomingBrilliance.name },
              count: 11,
            },
          ],
        },
        {
          kind: 'text',
          text: `You delicately turn over the herbs you don't recognize and you are determined to bring them out. Stepping out of the latest field you pause as you spot a somewhat buried storage bin you missed right near the gate.`,
        },
        {
          kind: 'text',
          text: `Lifting the brittle lid you find a tightly bound sack inside. You loosen the drawstring and find seeds, countless seeds! Not only did this area contain extinct herbs, but a bag of seeds that will allow these plants to return to the world!`,
        },
        {
          kind: 'addToFound',
          items: [
            {
              item: yangInfusedSeeds,
              count: 1,
            },
          ],
        },
        {
          kind: 'flag',
          flag: 'complete',
          value: '1',
          global: false,
        },
        {
          kind: 'text',
          text: `Carefully storing them away, treating them almost as dear as your own life, you pack the remainder of your things and resume your exploration of this world.`,
        },
      ],
      failure: [
        {
          kind: 'flag',
          flag: 'complete',
          value: '0',
          global: false,
        },
        {
          kind: 'text',
          text: `The energies never seem sufficient and nothing you do causes any change.`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `Return to solve later.`,
              children: [
                {
                  kind: 'text',
                  text: `The glaring light and pressure has worn at your mind, and you feel your focus is lacking.`,
                },
                {
                  kind: 'text',
                  text: `Choosing to return and try again later, you pack your things and leave.`,
                },
              ],
            },
            {
              text: `Give up on this formation. (Skips Node)`,
              children: [
                {
                  kind: 'flag',
                  flag: 'complete',
                  value: '1',
                  global: false,
                },
                {
                  kind: 'text',
                  text: `The stifling pressure and constant radiance has eaten away at your mentality.`,
                },
                {
                  kind: 'text',
                  text: `With no visible progress, you stand in frustration and pack your things. You move on from this blasted formation, never to return.`,
                },
              ],
            },
          ],
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
};

export const taiKongPuzzleTiles: PuzzleTile[] = [
  craftingInsitute,
  collapsedSectLibrary,
  wanderersDen,
  caveMural,
  techniqueGazebo,
  hiddenWaterfall,
  inheritanceGrounds,
  recluseAlchemyHut,
  sectStorageRubble,
  endlessSinkhole,
  shieldedGarden,
];
