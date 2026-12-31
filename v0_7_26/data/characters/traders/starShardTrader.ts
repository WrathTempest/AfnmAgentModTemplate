import { resonanceChime } from '../../items/battleTreasures/resonanceChime';

import { Character } from '../../../types';
import { attackGem } from '../../items/pillarShards/pc/absorbers/jadeMine/attackGem';
import { combatCapstoneGem } from '../../items/pillarShards/pc/absorbers/fallenStar/combatCapstoneGem';
import { craftingCapstoneGem } from '../../items/pillarShards/pc/absorbers/fallenStar/craftingCapstoneGem';
import { craftingGem } from '../../items/pillarShards/pc/absorbers/jadeMine/craftingGem';
import { defenseGem } from '../../items/pillarShards/pc/absorbers/jadeMine/defenseGem';
import { diandengShard } from '../../items/pillarShards/pc/channelling/fallenStar/diandengShard';
import { dropletRegen } from '../../items/pillarShards/pc/absorbers/fallenStar/dropletRegen';
import { enhancer } from '../../items/pillarShards/pc/channelling/fallenStar/enhancer';
import { grandGemShard } from '../../items/pillarShards/pc/absorbers/fallenStar/grandCoreGem';
import { highEnhancer } from '../../items/pillarShards/pc/channelling/fallenStar/highEnhancer';
import { lowEnhancer } from '../../items/pillarShards/pc/channelling/fallenStar/lowEnhancer';
import { mergeShard } from '../../items/pillarShards/pc/channelling/jadeMine/mergeShard';
import { pillarStabilizer } from '../../items/pillarShards/pc/absorbers/jadeMine/pillarStabilizer';
import { pillGem } from '../../items/pillarShards/pc/absorbers/jadeMine/pillGem';
import { projectionShard } from '../../items/pillarShards/pc/absorbers/trader/projectionShard';
import { redirectLeft } from '../../items/pillarShards/pc/channelling/jadeMine/redirectLeft';
import { redirectRight } from '../../items/pillarShards/pc/channelling/jadeMine/redirectRight';
import { separatorLeft } from '../../items/pillarShards/pc/channelling/jadeMine/separatorLeft';
import { separatorRight } from '../../items/pillarShards/pc/channelling/jadeMine/separatorRight';
import { soulReinforcer } from '../../items/pillarShards/pc/absorbers/jadeMine/soulReinforcer';
import { splitLeft } from '../../items/pillarShards/pc/channelling/jadeMine/splitLeft';
import { splitRight } from '../../items/pillarShards/pc/channelling/jadeMine/splitRight';
import { spreadOut } from '../../items/pillarShards/pc/channelling/jadeMine/spreadOut';
import { stablizerSplitter } from '../../items/pillarShards/pc/channelling/fallenStar/stablizerSplitter';
import { statBoostGem } from '../../items/pillarShards/pc/absorbers/fallenStar/statBoostGem';
import { tSplitter } from '../../items/pillarShards/pc/channelling/jadeMine/tSplitter';
import { upgradeJadeV } from '../../items/upgradeJade';
import { shenTianCourtName } from '../../locations/locationNames';

// Art prompt: 1man, male character, solo, only one person, elderly xianxia relic collector, full body, natural elderly proportions, warm fair lined skin, narrow amused eyes, sly smile, long white hair and moustache beneath an enormous patched tan travelling hat with a broad angular brim and bronze ornaments, standing facing slightly right, grounded idle pose with the left palm held upward near the chest and the right hand lowered, layered moss-green and cream travel robe beneath a heavy patchwork brown shoulder cloak, many carved relics cords scroll tubes and small pouches hanging across the chest and waist, pale split skirt over dark trousers, worn cloth shoes, no aura, no halo, no floating ornaments, no spell effects
import image from '../../../assets/npc/jingYuan.png';
import portrait from '../../../assets/npc/jingYuanPortrait.png';

const characterName = 'shardTrader';

export const starShardTrader: Character = {
  gender: 'male',
  name: characterName,
  displayName: `Jing Yuan`,
  allegiance: undefined,
  condition: 'realm == 5',
  definitions: [
    {
      kind: 'neutral',
      condition: 'yearMonth <= 3',
      realm: 'pillarCreation',
      realmProgress: 'Late',
      stats: [],
      encounters: [],
      shopInteraction: [
        {
          stock: {
            pillarCreation: [
              { ...resonanceChime, stacks: 1 },
              {
                ...pillarStabilizer,
                stacks: 1,
              },
              {
                ...redirectLeft,
                stacks: 2,
              },
              {
                ...redirectRight,
                stacks: 3,
              },
              {
                ...separatorLeft,
                stacks: 2,
              },
              {
                ...separatorRight,
                stacks: 5,
              },
              {
                ...upgradeJadeV,
                stacks: 1,
                valueTier: 2,
              },
            ],
            mundane: [],
            bodyForging: [],
            meridianOpening: [],
            qiCondensation: [],
            coreFormation: [],
            lifeFlourishing: [],
            worldShaping: [],
            innerGenesis: [],
            soulAscension: [],
          },
          costMultiplier: 1.75,
          introSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"Another customer! You should hurry and snatch up what you need, these little things sell quick!"`,
            },
          ],
          exitSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"I hope you return when I get my next shipment!"`,
            },
          ],
          condition: 'realm == 5',
        },
      ],
      tradeInteraction: [
        {
          introSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"A trade? I won't decline, but what I need may be something you can't provide."`,
            },
          ],
          requestItems: [
            {
              item: combatCapstoneGem,
              amount: 1,
            },
            {
              item: craftingCapstoneGem,
              amount: 1,
            },
            {
              item: diandengShard,
              amount: 2,
            },
            {
              item: highEnhancer,
              amount: 1,
            },
            {
              item: lowEnhancer,
              amount: 1,
            },
            {
              item: enhancer,
              amount: 1,
            },
            {
              item: dropletRegen,
              amount: 1,
            },
            {
              item: statBoostGem,
              amount: 2,
            },
            {
              item: stablizerSplitter,
              amount: 2,
            },
            {
              item: grandGemShard,
              amount: 1,
            },
          ],
          availableItems: [
            {
              item: splitLeft,
              amount: 2,
            },
            {
              item: splitRight,
              amount: 2,
            },
            {
              item: tSplitter,
              amount: 2,
            },
            {
              item: spreadOut,
              amount: 1,
            },
            {
              item: soulReinforcer,
              amount: 1,
            },
            {
              item: mergeShard,
              amount: 1,
            },
            {
              item: defenseGem,
              amount: 1,
            },
            {
              item: attackGem,
              amount: 1,
            },
            {
              item: craftingGem,
              amount: 1,
            },
            {
              item: pillGem,
              amount: 1,
            },
            {
              item: projectionShard,
              amount: 1,
            },
          ],
          acceptSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"What a splendid windfall! I'll have a new shipment in around two months, so I hope we can trade then once more!"`,
            },
          ],
          declineSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"Hmm, I figured. These items are truly too difficult to come by."`,
            },
          ],
          cooldown: 2,
          condition: 'realm == 5',
        },
      ],
      locations: [
        {
          kind: 'static',
          location: shenTianCourtName,
          condition: `realm == 5`,
        },
      ],
    },
    {
      kind: 'neutral',
      condition: 'yearMonth > 3 && yearMonth <= 6',
      realm: 'pillarCreation',
      realmProgress: 'Late',
      stats: [],
      encounters: [],
      shopInteraction: [
        {
          stock: {
            pillarCreation: [
              {
                ...pillarStabilizer,
                stacks: 3,
              },
              {
                ...redirectLeft,
                stacks: 3,
              },
              {
                ...redirectRight,
                stacks: 2,
              },
              {
                ...tSplitter,
                stacks: 1,
              },
              {
                ...attackGem,
                stacks: 1,
                valueTier: 2.5,
              },
              {
                ...upgradeJadeV,
                stacks: 1,
                valueTier: 2,
              },
            ],
            mundane: [],
            bodyForging: [],
            meridianOpening: [],
            qiCondensation: [],
            coreFormation: [],
            lifeFlourishing: [],
            worldShaping: [],
            innerGenesis: [],
            soulAscension: [],
          },
          costMultiplier: 1.75,
          introSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"Another customer! You should hurry and snatch up what you need, these little things sell quick!"`,
            },
          ],
          exitSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"I hope you return when I get my next shipment!"`,
            },
          ],
          condition: 'realm == 5',
        },
      ],
      tradeInteraction: [
        {
          introSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"A trade? I won't decline, but what I need may be something you can't provide."`,
            },
          ],
          requestItems: [
            {
              item: combatCapstoneGem,
              amount: 1,
            },
            {
              item: craftingCapstoneGem,
              amount: 1,
            },
            {
              item: diandengShard,
              amount: 2,
            },
            {
              item: highEnhancer,
              amount: 1,
            },
            {
              item: lowEnhancer,
              amount: 1,
            },
            {
              item: enhancer,
              amount: 1,
            },
            {
              item: dropletRegen,
              amount: 1,
            },
            {
              item: statBoostGem,
              amount: 2,
            },
            {
              item: stablizerSplitter,
              amount: 2,
            },
            {
              item: grandGemShard,
              amount: 1,
            },
          ],
          availableItems: [
            {
              item: splitLeft,
              amount: 2,
            },
            {
              item: splitRight,
              amount: 2,
            },
            {
              item: tSplitter,
              amount: 2,
            },
            {
              item: spreadOut,
              amount: 1,
            },
            {
              item: soulReinforcer,
              amount: 1,
            },
            {
              item: mergeShard,
              amount: 1,
            },
            {
              item: defenseGem,
              amount: 1,
            },
            {
              item: attackGem,
              amount: 1,
            },
            {
              item: craftingGem,
              amount: 1,
            },
            {
              item: pillGem,
              amount: 1,
            },
            {
              item: projectionShard,
              amount: 1,
            },
          ],
          acceptSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"What a splendid windfall! I'll have a new shipment in around two months, so I hope we can trade then once more!"`,
            },
          ],
          declineSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"Hmm, I figured. These items are truly too difficult to come by."`,
            },
          ],
          cooldown: 2,
          condition: 'realm == 5',
        },
      ],
      locations: [
        {
          kind: 'static',
          location: shenTianCourtName,
          condition: `realm == 5`,
        },
      ],
    },
    {
      kind: 'neutral',
      condition: 'yearMonth > 6 && yearMonth <= 9',
      realm: 'pillarCreation',
      realmProgress: 'Late',
      stats: [],
      encounters: [],
      shopInteraction: [
        {
          stock: {
            pillarCreation: [
              {
                ...separatorLeft,
                stacks: 1,
              },
              {
                ...separatorRight,
                stacks: 3,
              },
              {
                ...mergeShard,
                stacks: 1,
                valueTier: 1.2,
              },
              {
                ...defenseGem,
                stacks: 1,
                valueTier: 2.5,
              },
              {
                ...soulReinforcer,
                stacks: 1,
                valueTier: 1.3,
              },
            ],
            mundane: [],
            bodyForging: [],
            meridianOpening: [],
            qiCondensation: [],
            coreFormation: [],
            lifeFlourishing: [],
            worldShaping: [],
            innerGenesis: [],
            soulAscension: [],
          },
          costMultiplier: 1.75,
          introSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"Another customer! You should hurry and snatch up what you need, these little things sell quick!"`,
            },
          ],
          exitSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"I hope you return when I get my next shipment!"`,
            },
          ],
          condition: 'realm == 5',
        },
      ],
      tradeInteraction: [
        {
          introSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"A trade? I won't decline, but what I need may be something you can't provide."`,
            },
          ],
          requestItems: [
            {
              item: combatCapstoneGem,
              amount: 1,
            },
            {
              item: craftingCapstoneGem,
              amount: 1,
            },
            {
              item: diandengShard,
              amount: 2,
            },
            {
              item: highEnhancer,
              amount: 1,
            },
            {
              item: lowEnhancer,
              amount: 1,
            },
            {
              item: enhancer,
              amount: 1,
            },
            {
              item: dropletRegen,
              amount: 1,
            },
            {
              item: statBoostGem,
              amount: 2,
            },
            {
              item: stablizerSplitter,
              amount: 2,
            },
            {
              item: grandGemShard,
              amount: 1,
            },
          ],
          availableItems: [
            {
              item: splitLeft,
              amount: 2,
            },
            {
              item: splitRight,
              amount: 2,
            },
            {
              item: tSplitter,
              amount: 2,
            },
            {
              item: spreadOut,
              amount: 1,
            },
            {
              item: soulReinforcer,
              amount: 1,
            },
            {
              item: mergeShard,
              amount: 1,
            },
            {
              item: defenseGem,
              amount: 1,
            },
            {
              item: attackGem,
              amount: 1,
            },
            {
              item: craftingGem,
              amount: 1,
            },
            {
              item: pillGem,
              amount: 1,
            },
            {
              item: projectionShard,
              amount: 1,
            },
          ],
          acceptSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"What a splendid windfall! I'll have a new shipment in around two months, so I hope we can trade then once more!"`,
            },
          ],
          declineSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"Hmm, I figured. These items are truly too difficult to come by."`,
            },
          ],
          cooldown: 2,
          condition: 'realm == 5',
        },
      ],
      locations: [
        {
          kind: 'static',
          location: shenTianCourtName,
          condition: `realm == 5`,
        },
      ],
    },
    {
      kind: 'neutral',
      condition: 'yearMonth > 9',
      realm: 'pillarCreation',
      realmProgress: 'Late',
      stats: [],
      encounters: [],
      shopInteraction: [
        {
          stock: {
            pillarCreation: [
              {
                ...spreadOut,
                stacks: 2,
              },
              {
                ...pillGem,
                stacks: 1,
                valueTier: 2.5,
              },
              {
                ...soulReinforcer,
                stacks: 2,
                valueTier: 1.5,
              },
              {
                ...tSplitter,
                stacks: 2,
              },
              {
                ...projectionShard,
                stacks: 1,
                valueTier: 2.5,
              },
              {
                ...upgradeJadeV,
                stacks: 1,
                valueTier: 2,
              },
            ],
            mundane: [],
            bodyForging: [],
            meridianOpening: [],
            qiCondensation: [],
            coreFormation: [],
            lifeFlourishing: [],
            worldShaping: [],
            innerGenesis: [],
            soulAscension: [],
          },
          costMultiplier: 1.75,
          introSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"Another customer! You should hurry and snatch up what you need, these little things sell quick!"`,
            },
          ],
          exitSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"I hope you return when I get my next shipment!"`,
            },
          ],
          condition: 'realm == 5',
        },
      ],
      tradeInteraction: [
        {
          introSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"A trade? I won't decline, but what I need may be something you can't provide."`,
            },
          ],
          requestItems: [
            {
              item: combatCapstoneGem,
              amount: 1,
            },
            {
              item: craftingCapstoneGem,
              amount: 1,
            },
            {
              item: diandengShard,
              amount: 2,
            },
            {
              item: highEnhancer,
              amount: 1,
            },
            {
              item: lowEnhancer,
              amount: 1,
            },
            {
              item: enhancer,
              amount: 1,
            },
            {
              item: dropletRegen,
              amount: 1,
            },
            {
              item: statBoostGem,
              amount: 2,
            },
            {
              item: stablizerSplitter,
              amount: 2,
            },
            {
              item: grandGemShard,
              amount: 1,
            },
          ],
          availableItems: [
            {
              item: splitLeft,
              amount: 2,
            },
            {
              item: splitRight,
              amount: 2,
            },
            {
              item: tSplitter,
              amount: 2,
            },
            {
              item: spreadOut,
              amount: 1,
            },
            {
              item: soulReinforcer,
              amount: 1,
            },
            {
              item: mergeShard,
              amount: 1,
            },
            {
              item: defenseGem,
              amount: 1,
            },
            {
              item: attackGem,
              amount: 1,
            },
            {
              item: craftingGem,
              amount: 1,
            },
            {
              item: pillGem,
              amount: 1,
            },
            {
              item: projectionShard,
              amount: 1,
            },
          ],
          acceptSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"What a splendid windfall! I'll have a new shipment in around two months, so I hope we can trade then once more!"`,
            },
          ],
          declineSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"Hmm, I figured. These items are truly too difficult to come by."`,
            },
          ],
          cooldown: 2,
          condition: 'realm == 5',
        },
      ],
      locations: [
        {
          kind: 'static',
          location: shenTianCourtName,
          condition: `realm == 5`,
        },
      ],
    },
  ],
  portrait: portrait,
  image: image,
};
