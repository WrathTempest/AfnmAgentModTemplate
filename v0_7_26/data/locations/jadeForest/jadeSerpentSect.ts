import { brokenShaftBloodLanceManual } from '../../manuals/worldManuals/brokenShaftBloodLance';
import { gatekeepersBladeArrayManual } from '../../manuals/worldManuals/gatekeepersBladeArray';
import { burdenBearersIronBodyManual } from '../../manuals/worldManuals/burdenBearersIronBody';
import { myriadEdgeForgingMethodManual } from '../../manuals/worldManuals/myriadEdgeForgingMethod';
import { floodPulseCirculationManual } from '../../manuals/worldManuals/floodPulseCirculation';
import { recastingTheBrokenPuppetManual } from '../../manuals/worldManuals/recastingTheBrokenPuppet';
import { outerWatchBloodGuardManual } from '../../manuals/worldManuals/outerWatchBloodGuard';
import { scatteredIronDartsManual } from '../../manuals/worldManuals/scatteredIronDarts';
import bloomCleansingChamberEmblemIcon from '../../../assets/ui/location/buildings/bloom-cleansing-chamber.png';
import jadeSerpentSectSceneImage from '../../../assets/locations/isometric/jadeSerpentSect.jpg';
import { GameLocation, Rarity } from '../../../types';
import {
  jadeSerpentLifeFlourishingQuests,
  jadeSerpentPillarCreationQuests,
} from '../../quests/pillarCreationLocations/jadeSerpentRequests';
import imageAsset from '../../../assets/locations/bg/JadeSerpentSect.png';
import iconAsset from '../../../assets/locations/icon/JadeSerpentSect.png';
import { bloomSaturation } from '../../mine/yuMai/bloomSaturation';
import { tanBingyuName } from '../../characters/characterNames';
import {
  bingyuChamberArrivalSteps,
  bingyuIntroSpeechSteps,
  bloomCleansingLastMonth,
  tanBingyuMet,
} from '../../characters/jadeSerpent/tanBingyu';
import { serpentToken } from '../../items/tokens/serpentToken';
import { craftingTechniqueItemsMap } from '../../items/technique/craftingTechniques';
import {
  serpentsFoundation,
  coiledStrike,
  volatileFusion,
  volatileRefinement,
} from '../../crafting/jadeSerpentActions';
import { drawnBloom } from '../../items/trophies/drawnBloom';
import { yuMaiMine } from './yuMaiMine';
import { bloomInfestedQuarry } from './pc/bloomInfestedQuarry';
import { jadeSerpentSectName } from '../locationNames';
import { demonicStronghold } from '../pillarCreation/demonicStronghold';
import { strongholdDiscovered } from '../../quests/demonicStrongholdFlags';
import { bloomwardFlare } from '../../items/flares/bloomwardFlare';
import {
  bloomwardFlareRecipeV,
  bloomwardFlareRecipeVI,
} from '../../items/recipes/misc/bloomwardFlareRecipe';
import {
  circulationPillRecipeV,
  circulationPillRecipeVI,
} from '../../items/recipes/pill/circulationPillRecipe';
import {
  jadeBodyPillRecipeV,
  jadeBodyPillRecipeVI,
} from '../../items/recipes/pill/jadeBodyPillRecipe';
import { flag } from '../../../util/flag';
import { jadeSerpentTransportSeal } from '../../items/transportSeals/jadeSerpentSectTransportSeal';
import {
  yuMaiDelverTalismanV,
  yuMaiDelverTalismanVI,
} from '../../items/talisman/yuMaiDelverTalisman';
import { separatorLeft } from '../../items/pillarShards/pc/channelling/jadeMine/separatorLeft';
import { separatorRight } from '../../items/pillarShards/pc/channelling/jadeMine/separatorRight';
import altarIconAsset from '../../../assets/locations/icon/JadeSerpentSect.png';

export const jadeSerpentSect: GameLocation = {
  locationArt: jadeSerpentSectSceneImage,
  name: jadeSerpentSectName,
  battleArena: 'jadeCourtyard',
  reputationName: jadeSerpentSectName,
  description:
    'The home of the Jade Serpent Sect, the proud and ancient caretakers of the Yu Mai mine and by extension, the Jade Forest. Their influence has waned over the millenia since their founding, as the Jade Bloom continues to eat away at their members. Yet, despite such dangers, their ranks are continually refilled by young hopefuls looking to step onto the path of ascension.',
  image: imageAsset,
  icon: iconAsset,
  screenEffect: 'jadeForest',
  music: 'JadeForest',
  ambience: 'Forest',
  position: { x: 6477, y: -3392 },
  size: 'large',
  unlocks: [
    {
      location: demonicStronghold,
      condition: strongholdDiscovered,
      distance: 20,
      waypoints: [
        { x: 6479, y: -2926 },
        { x: 6336, y: -3030 },
        { x: 6260, y: -3083 },
        { x: 6273, y: -3136 },
        { x: 6295, y: -3222 },
        { x: 6250, y: -3332 },
        { x: 6086, y: -3449 },
        { x: 6100, y: -3515 },
        { x: 6157, y: -3539 },
        { x: 6267, y: -3554 },
        { x: 6291, y: -3620 },
        { x: 6254, y: -3713 },
        { x: 6155, y: -3790 },
        { x: 6086, y: -3850 },
        { x: 6030, y: -3886 },
        { x: 6008, y: -3923 },
        { x: 5960, y: -3930 },
        { x: 5957, y: -3964 },
        { x: 6018, y: -4001 },
        { x: 6032, y: -4048 },
        { x: 5969, y: -4096 },
        { x: 5968, y: -4149 },
        { x: 6010, y: -4230 },
        { x: 6023, y: -4271 },
        { x: 6073, y: -4283 },
        { x: 6147, y: -4305 },
        { x: 6204, y: -4331 },
        { x: 6243, y: -4404 },
        { x: 6296, y: -4419 },
        { x: 6322, y: -4477 },
        { x: 6353, y: -4504 },
        { x: 6383, y: -4527 },
        { x: 6427, y: -4546 },
        { x: 6463, y: -4574 },
        { x: 6513, y: -4586 },
      ],
    },
    {
      condition: '1',
      location: yuMaiMine,
      distance: 0,

      waypoints: [
        { x: 6993, y: -3245 },
        { x: 7035, y: -3278 },
        { x: 7093, y: -3290 },
        { x: 6947, y: -3328 },
        { x: 6839, y: -3456 },
        { x: 6860, y: -3532 },
        { x: 6924, y: -3593 },
      ],
    },
    {
      condition: '1',
      location: bloomInfestedQuarry,
      distance: 7,

      waypoints: [
        { x: 6481, y: -2925 },
        { x: 6509, y: -2867 },
        { x: 6730, y: -2792 },
        { x: 6813, y: -2777 },
        { x: 6863, y: -2727 },
        { x: 7147, y: -2591 },
        { x: 7450, y: -2405 },
        { x: 7733, y: -2148 },
        { x: 7940, y: -2110 },
        { x: 8120, y: -2133 },
        { x: 8086, y: -2178 },
        { x: 8038, y: -2277 },
        { x: 8138, y: -2426 },
        { x: 7967, y: -2575 },
      ],
    },
  ],
  buildings: [
    {
      kind: 'healer',

      position: { x: 0.7865649893480509, y: 0.5576245279357546 },
    },
    {
      kind: 'custom',
      name: 'Bloom Cleansing Chamber',
      condition: `${flag(jadeSerpentSectName)} >= friendly || ${tanBingyuMet} == 1`,
      icon: bloomCleansingChamberEmblemIcon,
      eventSteps: [
        ...bingyuChamberArrivalSteps,
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${tanBingyuMet} == 0`,
              children: [
                ...bingyuIntroSpeechSteps,
                {
                  kind: 'speech',
                  character: tanBingyuName,
                  pose: 'examining',
                  text: `She picks the stylus back up. "Now let me see what corruption you have walked in here with."`,
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: 'Pay 3 Serpent Tokens and open your robes to the collarbone.',
                      condition: {
                        kind: 'multiple',
                        conditions: [
                          { kind: 'buff', buff: bloomSaturation, amount: 1 },
                          { kind: 'item', item: { name: serpentToken.name }, amount: 3 },
                        ],
                      },
                      children: [
                        {
                          kind: 'speech',
                          character: tanBingyuName,
                          pose: 'stern',
                          text: `She lays her bare palm flat above your sternum, and her jaw sets when she feels how far the saturation has already spread. "You are greener than I want to see on anyone walking through that door for the first time, so I am not going to waste the afternoon arguing whether you need a draw." She points you to the basalt bench beside the basin. "Sit down. I can only safely pull a portion of it in one session, so do not expect to walk out clean."`,
                        },
                        {
                          kind: 'removeItem',
                          item: { name: serpentToken.name },
                          amount: '3',
                        },
                        {
                          kind: 'text',
                          text: `You sit. She lays the wrapped hand against your sternum and her bare hand against your spine, and the room dims at the edges. Pressure builds behind your breastbone, then climbs, jade-cold and faintly sweet, and a thread of green-grey vapour rises from your open mouth into the basin's channel. The water blackens where it strikes, and the channel carries the residue down through the grate.`,
                        },
                        {
                          kind: 'conditional',
                          branches: [
                            {
                              condition: `buff_${flag(bloomSaturation.name)} >= 100 && ${flag(drawnBloom.name)} == 0 && storage_${flag(drawnBloom.name)} == 0`,
                              children: [
                                {
                                  kind: 'speech',
                                  character: tanBingyuName,
                                  pose: 'offering',
                                  text: `Tan Bingyu stoppers a full jar of the drawn residue and pushes it across the bench to you. "You let it climb far too high. The residue that came out of you in this draw filled the jar in a single sitting. Take it. I have no use for it, and you should see what you were walking around with."`,
                                },
                                {
                                  kind: 'addItem',
                                  item: { name: drawnBloom.name },
                                  amount: '1',
                                },
                              ],
                            },
                          ],
                        },
                        {
                          kind: 'consumeBuff',
                          buff: bloomSaturation,
                          amount: 'realm',
                        },
                        {
                          kind: 'flag',
                          flag: bloomCleansingLastMonth,
                          value: 'month',
                          global: true,
                        },
                        {
                          kind: 'speech',
                          character: tanBingyuName,
                          pose: 'stern',
                          text: `"That is enough for today. Any more out of you and I would be doing you more harm than good." She wipes the rim of the basin with a strip of grey cloth, then drops the cloth into a sealed clay jar at her feet. "Rest through to tomorrow morning, and stay away from wine while the meridians settle. Come back in two seasons. If you walk down the steps any earlier than that, I will turn you around without a word."`,
                        },
                      ],
                    },
                    {
                      text: 'Hold your robes closed and wait.',
                      children: [
                        {
                          kind: 'speech',
                          character: tanBingyuName,
                          text: `She returns the stylus to its place on the whetstone. "Then we are done for today. The chamber is open to any cultivator who walks down those steps with the Bloom in their meridians and three tokens in their purse. Come back when you have both at the same time."`,
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              condition: `${bloomCleansingLastMonth} != 0 && (month - ${bloomCleansingLastMonth}) < 6`,
              children: [
                {
                  kind: 'speech',
                  character: tanBingyuName,
                  pose: 'examining',
                  text: `"Hold your wrist out for me." She turns your forearm in her wrapped hand, presses two fingers to your pulse, and lets go again. "The seams from your last draw have not finished closing, so I will not be touching you today. If I tried to pull anything out of you in that state, your meridians would tear open before the residue ever cleared your throat."`,
                },
                {
                  kind: 'speech',
                  character: tanBingyuName,
                  text: `She tips her chin at the carved columns above the basin. "There are six months between draws. That is the rule, and I am not going to debate it with you. I do not care how much your cultivation has grown since the last visit. I am the one who has to carve another name into that wall every time a cultivator decides they know better."`,
                },
              ],
            },
            {
              condition: `${bloomCleansingLastMonth} == 0`,
              children: [
                {
                  kind: 'speech',
                  character: tanBingyuName,
                  pose: 'bowing',
                  text: `She inclines her head when she sees you and sets the stylus aside on the whetstone. "First time you have come down here for the actual work. Step into the light where I can read you properly. I would rather see what you have brought down with you before either of us has to waste an afternoon on it."`,
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: 'Pay 3 Serpent Tokens and open your robes to the collarbone.',
                      condition: {
                        kind: 'multiple',
                        conditions: [
                          { kind: 'buff', buff: bloomSaturation, amount: 1 },
                          { kind: 'item', item: { name: serpentToken.name }, amount: 3 },
                        ],
                      },
                      children: [
                        {
                          kind: 'speech',
                          character: tanBingyuName,
                          pose: 'stern',
                          text: `She lays her bare palm flat above your sternum, and her jaw sets when she feels how far the saturation has already spread. "You are greener than I want to see on anyone walking through that door for the first time, so I am not going to waste the afternoon arguing whether you need a draw." She points you to the basalt bench beside the basin. "Sit down. I can only safely pull a portion of it in one session, so do not expect to walk out clean."`,
                        },
                        {
                          kind: 'removeItem',
                          item: { name: serpentToken.name },
                          amount: '3',
                        },
                        {
                          kind: 'text',
                          text: `You sit. She lays the wrapped hand against your sternum and her bare hand against your spine, and the room dims at the edges. Pressure builds behind your breastbone, then climbs, jade-cold and faintly sweet, and a thread of green-grey vapour rises from your open mouth into the basin's channel. The water blackens where it strikes, and the channel carries the residue down through the grate.`,
                        },
                        {
                          kind: 'conditional',
                          branches: [
                            {
                              condition: `buff_${flag(bloomSaturation.name)} >= 100 && ${flag(drawnBloom.name)} == 0 && storage_${flag(drawnBloom.name)} == 0`,
                              children: [
                                {
                                  kind: 'speech',
                                  character: tanBingyuName,
                                  pose: 'offering',
                                  text: `Tan Bingyu stoppers a full jar of the drawn residue and pushes it across the bench to you. "You let it climb far too high. The residue that came out of you in this draw filled the jar in a single sitting. Take it. I have no use for it, and you should see what you were walking around with."`,
                                },
                                {
                                  kind: 'addItem',
                                  item: { name: drawnBloom.name },
                                  amount: '1',
                                },
                              ],
                            },
                          ],
                        },
                        {
                          kind: 'consumeBuff',
                          buff: bloomSaturation,
                          amount: 'realm',
                        },
                        {
                          kind: 'flag',
                          flag: bloomCleansingLastMonth,
                          value: 'month',
                          global: true,
                        },
                        {
                          kind: 'speech',
                          character: tanBingyuName,
                          pose: 'stern',
                          text: `"That is enough for today. Any more out of you and I would be doing you more harm than good." She wipes the rim of the basin with a strip of grey cloth, then drops the cloth into a sealed clay jar at her feet. "Rest through to tomorrow morning, and stay away from wine while the meridians settle. Come back in two seasons. If you walk down the steps any earlier than that, I will turn you around without a word."`,
                        },
                      ],
                    },
                    {
                      text: 'Hold your robes closed and wait.',
                      children: [
                        {
                          kind: 'speech',
                          character: tanBingyuName,
                          text: `She returns the stylus to its place on the whetstone. "Then we are done for today. The chamber is open to any cultivator who walks down those steps with the Bloom in their meridians and three tokens in their purse. Come back when you have both at the same time."`,
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'speech',
                  character: tanBingyuName,
                  pose: 'bowing',
                  text: `She inclines her head when she sees you and sets the stylus aside on the whetstone. "Step into the light where I can read you properly. I would rather see what you have brought down with you before either of us has to waste an afternoon on it."`,
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: 'Pay 3 Serpent Tokens and open your robes to the collarbone.',
                      condition: {
                        kind: 'multiple',
                        conditions: [
                          { kind: 'buff', buff: bloomSaturation, amount: 1 },
                          { kind: 'item', item: { name: serpentToken.name }, amount: 3 },
                        ],
                      },
                      children: [
                        {
                          kind: 'speech',
                          character: tanBingyuName,
                          text: `Her bare hand traces just below your collarbone, and her jaw sets at what she finds. "Your saturation has climbed enough that the chamber has work to do on you again." She gestures you towards the basalt bench. "The terms are the same as your first draw. Sit down, and do not swallow what comes back up your throat."`,
                        },
                        {
                          kind: 'removeItem',
                          item: { name: serpentToken.name },
                          amount: '3',
                        },
                        {
                          kind: 'text',
                          text: `You sit. She lays the wrapped hand against your sternum and her bare hand against your spine, and the room dims at the edges. Pressure builds behind your breastbone, then climbs, jade-cold and faintly sweet, and a thread of green-grey vapour rises from your open mouth into the basin's channel. The water blackens where it strikes, and the channel carries the residue down through the grate.`,
                        },
                        {
                          kind: 'conditional',
                          branches: [
                            {
                              condition: `buff_${flag(bloomSaturation.name)} >= 100 && ${flag(drawnBloom.name)} == 0 && storage_${flag(drawnBloom.name)} == 0`,
                              children: [
                                {
                                  kind: 'speech',
                                  character: tanBingyuName,
                                  pose: 'offering',
                                  text: `Tan Bingyu stoppers a full jar of the drawn residue and pushes it across the bench to you. "You let it climb far too high. The residue that came out of you in this draw filled the jar in a single sitting. Take it. I have no use for it, and you should see what you were walking around with."`,
                                },
                                {
                                  kind: 'addItem',
                                  item: { name: drawnBloom.name },
                                  amount: '1',
                                },
                              ],
                            },
                          ],
                        },
                        {
                          kind: 'consumeBuff',
                          buff: bloomSaturation,
                          amount: 'realm',
                        },
                        {
                          kind: 'flag',
                          flag: bloomCleansingLastMonth,
                          value: 'month',
                          global: true,
                        },
                        {
                          kind: 'speech',
                          character: tanBingyuName,
                          pose: 'stern',
                          text: `"That is enough for today. Any more out of you and I would be doing you more harm than good." She wipes the rim of the basin with a strip of grey cloth, then drops the cloth into a sealed clay jar at her feet. "Rest through to tomorrow morning, and stay away from wine while the meridians settle. Come back in two seasons. If you walk down the steps any earlier than that, I will turn you around without a word."`,
                        },
                      ],
                    },
                    {
                      text: 'Hold your robes closed and wait.',
                      children: [
                        {
                          kind: 'speech',
                          character: tanBingyuName,
                          text: `She turns back to her whetstone without comment. "Walk back up the steps, then. Come down again once you have green for me to draw and three tokens to cover the work. I do not have an afternoon free for social calls."`,
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],

      position: { x: 0.7118536384815677, y: 0.36847043720985767 },
    },
    {
      kind: 'jadeCutter',
      condition: `${flag(jadeSerpentSectName)} >= friendly`,
      reputationName: jadeSerpentSectName,

      position: { x: 0.4712958002666102, y: 0.5289648172197096 },
    },
    {
      kind: 'crafting',

      position: { x: 0.3320000000000001, y: 0.4415526995357724 },
    },
    {
      kind: 'requestBoard',
      requests: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [],
        qiCondensation: [],
        coreFormation: [],
        pillarCreation: [
          ...jadeSerpentPillarCreationQuests.map((e) => ({
            quest: e.name,
            condition: '1',
            rarity: 'mundane' as Rarity,
          })),
        ],
        lifeFlourishing: [
          ...jadeSerpentLifeFlourishingQuests.map((e) => ({
            quest: e.name,
            condition: '1',
            rarity: 'mundane' as Rarity,
          })),
        ],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },

      position: { x: 0.49330095805249974, y: 0.7295827922320244 },
    },
    {
      kind: 'market',
      costMultiplier: 1,
      refreshMonths: 3,
      itemPool: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [],
        qiCondensation: [],
        coreFormation: [],
        pillarCreation: [],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      tokenCurrency: {
        currencyItem: serpentToken,
        tokenStock: {
          mundane: [],
          bodyForging: [],
          meridianOpening: [],
          qiCondensation: [],
          coreFormation: [],
          pillarCreation: [
            {
              item: { name: brokenShaftBloodLanceManual.name, stacks: 1, reputation: 'friendly' },
              tokenCost: 8,
            },
            {
              item: { name: gatekeepersBladeArrayManual.name, stacks: 1, reputation: 'friendly' },
              tokenCost: 8,
            },
            {
              item: { name: burdenBearersIronBodyManual.name, stacks: 1, reputation: 'respected' },
              tokenCost: 8,
            },
            {
              item: { name: myriadEdgeForgingMethodManual.name, stacks: 1, reputation: 'respected' },
              tokenCost: 8,
            },
            { item: { ...jadeSerpentTransportSeal, stacks: 9 }, tokenCost: 1 },
            { item: { ...bloomwardFlare, stacks: 300 }, tokenCost: 3, buyAsStack: true },
            { item: { ...bloomwardFlareRecipeV, stacks: 1 }, tokenCost: 4 },
            { item: { ...circulationPillRecipeV, stacks: 1 }, tokenCost: 6 },
            { item: { ...jadeBodyPillRecipeV, stacks: 1 }, tokenCost: 8 },
            { item: { ...yuMaiDelverTalismanV, stacks: 1 }, tokenCost: 9 },
            {
              item: { ...craftingTechniqueItemsMap[serpentsFoundation.name], stacks: 1 },
              tokenCost: 8,
            },
            { item: { ...craftingTechniqueItemsMap[coiledStrike.name], stacks: 1 }, tokenCost: 8 },
            { item: { ...separatorLeft, stacks: 5 }, tokenCost: 1 },
            { item: { ...separatorRight, stacks: 5 }, tokenCost: 1 },
          ],
          lifeFlourishing: [
            {
              item: { name: floodPulseCirculationManual.name, stacks: 1, reputation: 'honoured' },
              tokenCost: 12,
            },
            {
              item: { name: recastingTheBrokenPuppetManual.name, stacks: 1, reputation: 'honoured' },
              tokenCost: 12,
            },
            {
              item: { name: outerWatchBloodGuardManual.name, stacks: 1, reputation: 'revered' },
              tokenCost: 12,
            },
            {
              item: { name: scatteredIronDartsManual.name, stacks: 1, reputation: 'revered' },
              tokenCost: 12,
            },
            { item: { ...bloomwardFlareRecipeVI, stacks: 1 }, tokenCost: 7 },
            { item: { ...circulationPillRecipeVI, stacks: 1 }, tokenCost: 10 },
            { item: { ...jadeBodyPillRecipeVI, stacks: 1 }, tokenCost: 12 },
            { item: { ...yuMaiDelverTalismanVI, stacks: 1 }, tokenCost: 15 },
            {
              item: { ...craftingTechniqueItemsMap[volatileFusion.name], stacks: 1 },
              tokenCost: 12,
            },
            {
              item: { ...craftingTechniqueItemsMap[volatileRefinement.name], stacks: 1 },
              tokenCost: 12,
            },
          ],
          worldShaping: [],
          innerGenesis: [],
          soulAscension: [],
        },
      },

      position: { x: 0.24804091345135593, y: 0.7117767527950681 },
    },
    {
      kind: 'altar',
      condition: `hardmode && ${flag(jadeSerpentSectName)} >= friendly`,
      buff: {
        name: 'Meditative Bloom',
        icon: altarIconAsset,
        canStack: true,
        stats: {},
        onCombatStartEffects: [
          {
            kind: 'buffTarget',
            buff: {
              name: 'Bloom Corruption',
              icon: altarIconAsset,
              canStack: true,
              stats: {
                barrierBleed: {
                  value: 2,
                  stat: undefined,
                  scaling: 'stacks',
                },
                healingBoost: {
                  value: -5,
                  stat: undefined,
                  scaling: 'stacks',
                },
              },
              stacks: 1,
            },
            amount: {
              value: 1,
              stat: undefined,
              scaling: 'stacks',
            },
          },
        ],
        stacks: 1,
      },
      breakthroughReward: {
        combatStats: {
          barrierMitigation: { value: 5, stat: undefined },
          healingBoost: { value: 5, stat: undefined },
        },
      },

      position: { x: 0.6177676504665681, y: 0.8436114220888749 },
    },
  ],
};
