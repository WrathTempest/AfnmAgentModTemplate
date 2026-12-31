import { rarities, Rarity } from '../../../types';
import {
  TechniqueMastery,
  TechniqueMasteryBonusPool,
  TechniqueMasteryRarityMap,
} from '../../../types/technique';
import { createRoundBuffMap } from '../mastery/createRoundBuffMap';
import { metalFragment, metalShard, puppetFlag } from './weapon';
import boostIcon from '../../../assets/blessing/weaponAttunement.png';
import { createFullKindMap } from '../mastery/createFullKindMap';
import { createSingleTierMastery } from '../mastery/createSingleTierMastery';

const shard = createRoundBuffMap(metalShard, 'qitouched', 5);
const fragment = createRoundBuffMap(metalFragment, 'qitouched', 20);

const bfRepair: TechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i) => [
      e,
      {
        kind: 'effect',
        effects: [
          {
            kind: 'repair',
            group: puppetFlag,
            rule: 'all',
            amount: {
              value: 0.045 * (i + 1),
              stat: 'power',
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, TechniqueMastery>),
};

const weaponBoost: TechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, TechniqueMastery] => [
      e,
      {
        kind: 'effect',
        effects: [
          {
            kind: 'buffSelf',
            buff: {
              name: `Surge: Weapon Boost`,
              icon: boostIcon,
              canStack: false,
              deweight: true,
              stats: {
                weaponBoost: {
                  value: (i + 1) * 3,
                  stat: undefined,
                },
              },
              onRoundEffects: [
                {
                  kind: 'negate',
                },
              ],
              stacks: 1,
            },
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, TechniqueMastery>),
};

const weaponBoostLf: TechniqueMasteryRarityMap = {
  rarity: 'qitouched',
  ...(Object.fromEntries(
    rarities.map((e, i): [Rarity, TechniqueMastery] => [
      e,
      {
        kind: 'effect',
        effects: [
          {
            kind: 'buffSelf',
            buff: {
              name: `Cross Attune: Weapon`,
              icon: boostIcon,
              canStack: true,
              deweight: true,
              stats: {
                weaponBoost: {
                  value: 1,
                  stat: undefined,
                  scaling: 'stacks',
                },
              },
              onRoundEffects: [
                {
                  kind: 'multiply',
                  amount: {
                    value: -0.5,
                    stat: undefined,
                  },
                },
              ],
              stacks: 1,
            },
            amount: {
              value: i + 1,
              stat: undefined,
            },
          },
        ],
      },
    ]),
  ) as Record<Rarity, TechniqueMastery>),
};

export const weaponMasteryPool: TechniqueMasteryBonusPool = {
  bodyForging: createFullKindMap({ bfRepair }),
  meridianOpening: {},
  qiCondensation: createFullKindMap({ shard, fragment }),
  coreFormation: {},
  pillarCreation: createFullKindMap({ weaponBoost }),
  lifeFlourishing: {},
  worldShaping: {},
  innerGenesis: {},
  soulAscension: {},
};

export const weaponCrossMasteryPool: TechniqueMasteryBonusPool = {
  bodyForging: {},
  meridianOpening: {},
  qiCondensation: {},
  coreFormation: {},
  pillarCreation: {},
  lifeFlourishing: createFullKindMap({
    metalShard: createSingleTierMastery({
      kind: 'effect',
      effects: [
        {
          kind: 'buffSelf',
          buff: metalShard,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    }),
    weaponBoost: weaponBoostLf,
  }),
  worldShaping: {},
  innerGenesis: {},
  soulAscension: {},
};
