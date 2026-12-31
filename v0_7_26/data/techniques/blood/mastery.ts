import { rarities, Rarity } from '../../../types';
import {
  TechniqueMastery,
  TechniqueMasteryBonusPool,
  TechniqueMasteryRarityMap,
} from '../../../types/technique';
import { createRoundBuffMap } from '../mastery/createRoundBuffMap';
import { bloodCorruption, bloodReinforcement, bloodReservoir } from './blood';
import boostIcon from '../../../assets/blessing/bloodAttunement.png';
import { createFullKindMap } from '../mastery/createFullKindMap';
import { createSingleTierMastery } from '../mastery/createSingleTierMastery';

const reservoir = createRoundBuffMap(bloodReservoir, 'qitouched', 30);
const reinforcement = createRoundBuffMap(bloodReinforcement, 'qitouched', 7.5);

const bloodBoost: TechniqueMasteryRarityMap = {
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
              name: `Surge: Blood Boost`,
              icon: boostIcon,
              canStack: false,
              deweight: true,
              stats: {
                bloodBoost: {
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

const bloodBoostLf: TechniqueMasteryRarityMap = {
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
              name: `Cross Attune: Blood`,
              icon: boostIcon,
              canStack: true,
              deweight: true,
              stats: {
                bloodBoost: {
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

export const bloodMasteryPool: TechniqueMasteryBonusPool = {
  bodyForging: {},
  meridianOpening: {},
  qiCondensation: createFullKindMap({ reservoir, reinforcement }),
  coreFormation: {},
  pillarCreation: createFullKindMap({ bloodBoost }),
  lifeFlourishing: {},
  worldShaping: {},
  innerGenesis: {},
  soulAscension: {},
};

export const bloodCrossMasteryPool: TechniqueMasteryBonusPool = {
  bodyForging: {},
  meridianOpening: {},
  qiCondensation: {},
  coreFormation: {},
  pillarCreation: {},
  lifeFlourishing: createFullKindMap({
    bloodReinforcement: createSingleTierMastery({
      kind: 'effect',
      effects: [
        {
          kind: 'buffSelf',
          buff: bloodReinforcement,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    }),
    bloodReservoir: createSingleTierMastery({
      kind: 'effect',
      effects: [
        {
          kind: 'buffSelf',
          buff: bloodReservoir,
          amount: {
            value: 5,
            stat: undefined,
          },
        },
      ],
    }),
    bloodCorruption: createSingleTierMastery({
      kind: 'effect',
      effects: [
        {
          kind: 'buffSelf',
          buff: bloodCorruption,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    }),
    bloodBoost: bloodBoostLf,
  }),
  worldShaping: {},
  innerGenesis: {},
  soulAscension: {},
};
