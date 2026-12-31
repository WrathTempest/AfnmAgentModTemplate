import { rarities, Rarity } from '../../../types';
import {
  TechniqueMastery,
  TechniqueMasteryBonusPool,
  TechniqueMasteryRarityMap,
} from '../../../types/technique';
import { createRoundBuffMap } from '../mastery/createRoundBuffMap';
import { deadlyFocus } from './deadlyFocus';
import { flow } from './flow';
import { rippleForce } from './rippleForce';
import boostIcon from '../../../assets/blessing/fistAttunement.png';
import { createSingleTierMastery } from '../mastery/createSingleTierMastery';
import { createFullKindMap } from '../mastery/createFullKindMap';

const flowMastery = createRoundBuffMap(flow, 'empowered', 5);
const deadlyFocusMastery = createRoundBuffMap(deadlyFocus, 'resplendent', 4);
const rippleForceMastery = createRoundBuffMap(rippleForce, 'resplendent', 4);

const fistBoost: TechniqueMasteryRarityMap = {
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
              name: `Surge: Fist Boost`,
              icon: boostIcon,
              canStack: false,
              stats: {
                fistBoost: {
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

const fistBoostLf: TechniqueMasteryRarityMap = {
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
              name: `Cross Attune: Fist`,
              icon: boostIcon,
              canStack: true,
              stats: {
                fistBoost: {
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

export const fistMasteryPool: TechniqueMasteryBonusPool = {
  bodyForging: {},
  meridianOpening: {},
  qiCondensation: createFullKindMap({ flowMastery, deadlyFocusMastery, rippleForceMastery }),
  coreFormation: {},
  pillarCreation: createFullKindMap({ fistBoost }),
  lifeFlourishing: {},
  worldShaping: {},
  innerGenesis: {},
  soulAscension: {},
};

export const fistCrossMasteryPool: TechniqueMasteryBonusPool = {
  bodyForging: {},
  meridianOpening: {},
  qiCondensation: {},
  coreFormation: {},
  pillarCreation: {},
  lifeFlourishing: createFullKindMap({
    flow: createSingleTierMastery({
      kind: 'effect',
      effects: [
        {
          kind: 'buffSelf',
          buff: flow,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    }),
    fistBoost: fistBoostLf,
  }),
  worldShaping: {},
  innerGenesis: {},
  soulAscension: {},
};
