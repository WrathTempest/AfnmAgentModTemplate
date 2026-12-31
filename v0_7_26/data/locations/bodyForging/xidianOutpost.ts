import { ironFilingsGuardManual } from '../../manuals/worldManuals/ironFilingsGuard';
import { dawnNeedlePrimerManual } from '../../manuals/worldManuals/dawnNeedlePrimer';
import { xidianOutpostDestroyedFlag } from '../../quests/fallenStarDevastation/questFlags';
import xiDianOutpostSceneImage from '../../../assets/locations/isometric/xiDianOutpost.jpg';
import { GameLocation } from '../../../types/location';

import bg from '../../../assets/locations/bg/xiDianOutpost.png';
import icon from '../../../assets/locations/icon/xiDianOutpost.png';
import { smallBone } from '../../items/material/bone';
import { smallClaw } from '../../items/material/claw';
import { thinFur } from '../../items/material/fur';
import { thinHide } from '../../items/material/hide';
import { innerFuryPillRecipeBodyForging } from '../../items/recipes/pill/innerFuryPillRecipe';
import { recuperationPillRecipeBodyForging } from '../../items/recipes/pill/recuperationPillRecipe';
import { regenPillRecipeI } from '../../items/recipes/pill/regenPillRecipe';
import {
  healingPillIDelivery,
  healingPillIIDelivery,
  recuperationPillIDelivery,
  recuperationPillIIDelivery,
  talismanBlankIDelivery,
  talismanBlankIIDelivery,
} from '../../quests/bodyForgingLocations/xidianOutpostMissions';
import { xiDianOutpostName } from '../locationNames';
import { xidianOutpostRequests } from '../../quests/bodyForgingLocations/xidianOutpostRequests';
import { Rarity } from '../../../types/rarity';
import { shardsI } from '../../items/technique/shard';
import { fruitsI } from '../../items/fruit/fruits';
import { recuperationPillMap } from '../../items/pills/recuperationPill';
import { healingPillMap } from '../../items/pills/combatPills/healingPill';
import { poolPillMap } from '../../items/pills/craftingPills/poolPill';
import { intensityPillMap } from '../../items/pills/craftingPills/intensityPill';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { shroudedForestWandRecipe } from '../../items/recipes/artefact/shroudedForestWandRecipe';
import { cyclingDensityFormationMap } from '../../items/formation/qiDensity/cyclingDensityFormation';
import { xidianTrainingBossFlag } from '../../events/exaltedTrigger/exaltedflags';
import { kuihou } from '../../monsters/exaltedEnemies/kuihou';
import { poisonedNeedleRecipe } from '../../items/recipes/artefact/poisonedNeedleRecipe';
import { gamblersReagentIRecipe } from '../../items/recipes/reagents/gamblersReagentRecipe';
import { empoweredCritReagentIRecipe } from '../../items/recipes/reagents/empoweredCritReagentRecipe';

export const xiDianOutpost: GameLocation = {
  locationArt: xiDianOutpostSceneImage,
  name: xiDianOutpostName,
  battleArena: 'outpostYard',
  description:
    'A small outpost established on the crossroads to give travellers a place to rest and recuperate. Here traders often sell spirit beasts parts harvested from those that infest the region, though the price tends to be fairly high.',
  image: bg,
  icon: icon,
  screenEffect: 'sun',
  music: 'Xidian',
  ambience: 'Market',
  size: 'small',
  unlocks: [],
  position: { x: 1080, y: -129 },
  buildings: [
    {
      kind: 'healer',

      position: { x: 0.20817396937720367, y: 0.6722633707999344 },
    },
    {
      kind: 'crafting',

      position: { x: 0.32036024767339, y: 0.3999961189975072 },
    },
    {
      kind: 'market',
      refreshOnFlagChange: xidianOutpostDestroyedFlag,
      itemPool: {
        mundane: [],
        bodyForging: [
          { name: smallClaw.name, stacks: 5 },
          { name: thinFur.name, stacks: 5 },
          { name: thinHide.name, stacks: 5 },
          { name: smallBone.name, stacks: 5 },
          { name: recuperationPillMap.bodyForging.name, stacks: 2 },
          { name: healingPillMap.bodyForging.name, stacks: 5 },
          { name: recuperationPillRecipeBodyForging.name, stacks: 1 },
          { name: innerFuryPillRecipeBodyForging.name, stacks: 1 },
          { name: regenPillRecipeI.name, stacks: 1 },
          ...fruitsI.map((e) => ({ name: e.name, stacks: 3 })),
          { name: poolPillMap.bodyForging.name, stacks: 3 },
          { name: intensityPillMap.bodyForging.name, stacks: 2 },
          ...shardsI.map((e) => ({ name: e.name, stacks: 5 })),
          { name: cyclingDensityFormationMap.bodyForging.name, stacks: 1 },
          {
            ...gamblersReagentIRecipe,
            stacks: 1,
          },
          {
            ...empoweredCritReagentIRecipe,
            stacks: 1,
          },
        ],
        meridianOpening: [],
        qiCondensation: [],
        coreFormation: [],
        pillarCreation: [],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      reputationPool: {
        mundane: [],
        bodyForging: [
          {
            name: ironFilingsGuardManual.name,
            stacks: 1,
            reputation: 'friendly',
            condition: `${xidianOutpostDestroyedFlag} != 1`,
          },
          {
            name: dawnNeedlePrimerManual.name,
            stacks: 1,
            reputation: 'respected',
            condition: `${xidianOutpostDestroyedFlag} != 1`,
          },
          {
            name: spiritCoreMap.bodyForging.name,
            stacks: 1,
            reputation: 'respected',
            valueModifier: 15,
          },
          {
            name: shroudedForestWandRecipe.name,
            stacks: 1,
            reputation: 'friendly',
            valueModifier: 1,
          },
        ],
        meridianOpening: [
          { name: poisonedNeedleRecipe.name, stacks: 1, reputation: 'exalted', valueModifier: 9 },
        ],
        qiCondensation: [],
        coreFormation: [],
        pillarCreation: [],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      costMultiplier: 1.5,
      refreshMonths: 1,

      position: { x: 0.6057257403416099, y: 0.5647894556147658 },
    },
    {
      kind: 'requestBoard',
      requests: {
        mundane: [],
        bodyForging: [
          ...xidianOutpostRequests.map((e) => ({
            quest: e.name,
            condition: '1',
            rarity: 'mundane' as Rarity,
          })),
        ],
        meridianOpening: [],
        qiCondensation: [],
        coreFormation: [],
        pillarCreation: [],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },

      position: { x: 0.7689417070527116, y: 0.6779953129431434 },
    },
  ],
  missions: [
    {
      realm: 'bodyForging',
      rarity: 'mundane',
      quest: healingPillIDelivery.name,
      condition: '1',
    },
    {
      realm: 'bodyForging',
      rarity: 'mundane',
      quest: recuperationPillIDelivery.name,
      condition: '1',
    },
    {
      realm: 'bodyForging',
      rarity: 'qitouched',
      quest: talismanBlankIDelivery.name,
      condition: '1',
    },

    {
      realm: 'meridianOpening',
      rarity: 'mundane',
      quest: healingPillIIDelivery.name,
      condition: '1',
    },
    {
      realm: 'meridianOpening',
      rarity: 'mundane',
      quest: recuperationPillIIDelivery.name,
      condition: '1',
    },
    {
      realm: 'meridianOpening',
      rarity: 'qitouched',
      quest: talismanBlankIIDelivery.name,
      condition: '1',
    },
  ],
  mapEvents: [
    {
      name: kuihou.name,
      realm: 'meridianOpening',
      condition: `${xidianTrainingBossFlag} == 1`,
      image: kuihou.image,
      persist: 2,
      cooldown: { min: 5, max: 16 },
      event: [
        {
          kind: 'text',
          text: `You arrive to the event and are introduced to the beast in question. It's called a ${kuihou.name}. This serpent like creature is an aggressive and intelligent creature, which will wait for the perfect opportunity to strike. The thick scales and poisoned breath make felling the beast a challenge, but that's all the more reason its the perfect pick for sharpening the swords of up and coming members.`,
        },
        {
          kind: 'combat',
          enemies: [kuihou],
          victory: [
            {
              kind: 'text',
              text: `The ${kuihou.name} crumbles before you.`,
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: `The ${kuihou.name} proves too much for you, and other participants step in allowing you to retreat to safety.`,
            },
          ],
        },
      ],
    },
  ],
  reputationName: xiDianOutpostName,
};
