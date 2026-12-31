import { rollingSquallFormationManual } from '../../manuals/worldManuals/rollingSquallFormation';
import { bloodScreenRearguardDrillManual } from '../../manuals/worldManuals/bloodScreenRearguardDrill';
import boilingPoolEmblemIcon from '../../../assets/ui/location/buildings/boiling-pool.png';
import crystalShoreSceneImage from '../../../assets/locations/isometric/crystalShore.jpg';
import { GameLocation } from '../../../types/location';
import { crystalShoreName } from '../locationNames';
import { feitengLake } from './feitengLake';

import icon from '../../../assets/locations/icon/crystalShore.png';
import bg from '../../../assets/locations/bg/crystalShore.png';
import { feitengResistant } from '../../destinies/feitingResistant';

import { feitengLakeResistanceUnlocked } from '../../quests/questFlags';
import { boilingBreathPill } from '../../items/treasure/boilingBreathPill';
import {
  feitengResistanceHp,
  feitengResistanceTargetHp,
} from '../../quests/feitengResistanceQuest';
import { crystalShoreRequests } from '../../quests/meridianOpeningLocations/crystalShoreRequests';
import { Rarity } from '../../../types/rarity';
import { smallScale } from '../../items/material/scale';
import { smallClaw } from '../../items/material/claw';
import { regenPillMap } from '../../items/pills/combatPills/regenPill';
import { innerFuryPillMap } from '../../items/pills/combatPills/innerFuryPill';
import { ironskinPillMap } from '../../items/pills/combatPills/ironskinPill';
import { healingPillMap } from '../../items/pills/combatPills/healingPill';
import { clothingBlankMap } from '../../items/material/clothingBlank';
import { armourBlankMap } from '../../items/material/armourBlank';
import { changingTidesRecipe } from '../../items/recipes/artefact/changingTidesRecipe';
import { runicBurstTalismanRecipe } from '../../items/recipes/talisman/runicBurstTalismanRecipe';
import { inscriptionRobeIIRecipe } from '../../items/recipes/clothing/inscriptionRobeRecipe';
import { inscribedSlipRecipeII } from '../../items/recipes/formationPart/inscribedSlipRecipe';
import { gamblersReagentIIRecipe } from '../../items/recipes/reagents/gamblersReagentRecipe';
import { empoweredCritReagentIIRecipe } from '../../items/recipes/reagents/empoweredCritReagentRecipe';

const feitengResistanceDamage = 'feitengResistanceDamage';

export const crystalShore: GameLocation = {
  locationArt: crystalShoreSceneImage,
  name: crystalShoreName,
  battleArena: 'glassShore',
  description:
    'The sand along the banks of the eternally boiling Feiteng Lake has been fused into shimmering waves of glass, refracting the light from the sun into scintillating rainbows that dance through the perpetual steam that shrouds it.',
  image: bg,
  icon: icon,
  screenEffect: 'sun',
  music: 'Lake',
  ambience: 'GlassShore',
  size: 'small',
  position: { x: 1565, y: 880 },
  unlocks: [
    {
      condition: feitengResistant.name,
      location: feitengLake,
      distance: 1,
    },
  ],
  buildings: [
    {
      kind: 'custom',
      name: 'Boiling Pool',
      icon: boilingPoolEmblemIcon,
      disabled: 'injured || hp <= 1',
      condition: `${feitengLakeResistanceUnlocked} && ${feitengResistant.name.replace(
        ' ',
        '_',
      )} == 0`,
      eventSteps: [
        {
          kind: 'conditional',
          branches: [
            {
              condition: 'injured',
              children: [
                {
                  kind: 'text',
                  text: "With your body as injured as it is, the mere thought of approaching the pool fills you with dread, and your feet lock themselves in place. You'll have to return once you are healed.",
                },
                {
                  kind: 'exit',
                },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: "You approach the boiling pool, the steam wafting off it stinging your eyes and causing prickles of sweat to burst out all over you. To proceed further, you're going to need to consume a Boiling Breath Pill.",
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Consume a pill',
              condition: {
                kind: 'item',
                item: { name: boilingBreathPill.name },
                amount: 1,
              },
              children: [
                {
                  kind: 'removeItem',
                  item: { name: boilingBreathPill.name },
                  amount: '1',
                },
                {
                  kind: 'text',
                  text: 'You consume one of the pills, feeling its energies inside you with a strange burning strength. Before you can lose your nerve, you slip out of your clothing and step into the boiling waters.',
                },
                {
                  kind: 'text',
                  text: 'Agony immediately fills you, burning at your skin, threatening to consume you. You grit your teeth against the torture, fighting against your natural instinct to spring out to cooling safety.',
                },
                {
                  kind: 'flag',
                  flag: feitengResistanceDamage,
                  value: `min(hp - 1, max(0, ${feitengResistanceTargetHp} - ${feitengResistanceHp}))`,
                  global: false,
                },
                {
                  kind: 'changeHp',
                  amount: `-${feitengResistanceDamage}`,
                },
                {
                  kind: 'flag',
                  flag: feitengResistanceHp,
                  value: `${feitengResistanceHp} + ${feitengResistanceDamage}`,
                  global: true,
                },
                {
                  kind: 'conditional',
                  branches: [
                    {
                      condition: `${feitengResistanceHp} >= ${feitengResistanceTargetHp}`,
                      children: [
                        {
                          kind: 'text',
                          text: "Suddenly, between one moment and the next, the agony fades to mere discomfort. Carefully, you dip below the water's surface. Instead of the pressing need to breath that would normally accompany being submersed, the bubbles washing over you directly fill your lungs with air. A smile breaking out over your face, you dive down and touch the pool's bottom, before slowly letting yourself float back up to the top. It seems you are fully resistant to the waters.",
                        },
                        {
                          kind: 'destiny',
                          destiny: feitengResistant.name,
                        },
                        {
                          kind: 'analytics',
                          type: 'progression',
                          eventName: 'feitengResistant',
                        },
                        {
                          kind: 'text',
                          text: 'The only thing left is to dive into the unknown depths of the lake itself.',
                        },
                      ],
                    },
                    {
                      condition: '1',
                      children: [
                        {
                          kind: 'text',
                          text: "The pain finally grows to be too much for you and you pull yourself out of the pool, gasping and with tears running from your eyes. You'll need to heal up before you can try that again.",
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              text: 'Leave',
              children: [
                {
                  kind: 'text',
                  text: 'You decide against the painful ordeal, and leave.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
          ],
        },
      ],
    
      position: { x: 0.32965335180276756, y: 0.7379723502304147 },
},
    {
      kind: 'requestBoard',
      requests: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [
          ...crystalShoreRequests.map((e) => ({
            quest: e.name,
            condition: '1',
            rarity: 'mundane' as Rarity,
          })),
        ],
        qiCondensation: [],
        coreFormation: [],
        pillarCreation: [],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
    
      position: { x: 0.6133036934429068, y: 0.7350230414746544 },
},
    {
      kind: 'market',
      itemPool: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [
          { name: smallScale.name, stacks: 10 },
          { name: smallClaw.name, stacks: 10 },
          { name: regenPillMap.meridianOpening.name, stacks: 5 },
          { name: innerFuryPillMap.meridianOpening.name, stacks: 5 },
          { name: ironskinPillMap.meridianOpening.name, stacks: 5 },
          { name: healingPillMap.meridianOpening.name, stacks: 5 },
          {
            ...gamblersReagentIIRecipe,
            stacks: 1,
          },
          {
            ...empoweredCritReagentIIRecipe,
            stacks: 1,
          },
        ],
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
        bodyForging: [],
        meridianOpening: [
          { name: rollingSquallFormationManual.name, stacks: 1, reputation: 'friendly' },
          { name: bloodScreenRearguardDrillManual.name, stacks: 1, reputation: 'respected' },
          {
            name: clothingBlankMap.meridianOpening.name,
            stacks: 1,
            reputation: 'friendly',
            valueModifier: 3,
          },
          {
            name: armourBlankMap.meridianOpening.name,
            stacks: 1,
            reputation: 'friendly',
            valueModifier: 3,
          },
          {
            name: changingTidesRecipe.name,
            stacks: 1,
            reputation: 'friendly',
            valueModifier: 1,
          },
          {
            name: runicBurstTalismanRecipe.name,
            stacks: 1,
            reputation: 'friendly',
            valueModifier: 1,
          },
          {
            name: inscriptionRobeIIRecipe.name,
            stacks: 1,
            reputation: 'friendly',
            valueModifier: 1,
          },
          {
            name: inscribedSlipRecipeII.name,
            stacks: 1,
            reputation: 'friendly',
            valueModifier: 1,
          },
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
      refreshMonths: 3,
    
      position: { x: 0.7523208886639408, y: 0.40322580645161293 },
},
  ],
  reputationName: crystalShoreName,
};
