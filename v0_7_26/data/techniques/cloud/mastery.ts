import { rarities, Rarity } from '../../../types';
import {
  TechniqueMastery,
  TechniqueMasteryBonusPool,
  TechniqueMasteryRarityMap,
} from '../../../types/technique';
import { createRoundBuffMap } from '../mastery/createRoundBuffMap';
import {
  blizzardAspect,
  clouds,
  galeAspect,
  mistAspect,
  monsoonAspect,
  thunderAspect,
} from './cloud';
import boostIcon from '../../../assets/blessing/cloudAttunement.png';
import { createFullKindMap } from '../mastery/createFullKindMap';
import { createSingleTierMastery } from '../mastery/createSingleTierMastery';

const cloudMastery = createRoundBuffMap(clouds, 'qitouched', 10);
const galeMastery = createRoundBuffMap(galeAspect, 'qitouched', 4);
const thunderMastery = createRoundBuffMap(thunderAspect, 'qitouched', 4);
const mistMastery = createRoundBuffMap(mistAspect, 'qitouched', 4);
const monsoonMastery = createRoundBuffMap(monsoonAspect, 'qitouched', 4);
const blizzardMastery: TechniqueMasteryRarityMap = {
  ...createRoundBuffMap(blizzardAspect, 'qitouched', 4),
  condition: `realm >= pillarCreation`,
};

const cloudBoost: TechniqueMasteryRarityMap = {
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
              name: `Surge: Cloud Boost`,
              icon: boostIcon,
              canStack: false,
              deweight: true,
              stats: {
                cloudBoost: {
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

const cloudBoostLf: TechniqueMasteryRarityMap = {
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
              name: `Cross Attune: Cloud`,
              icon: boostIcon,
              canStack: true,
              deweight: true,
              stats: {
                cloudBoost: {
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

export const cloudMasteryPool: TechniqueMasteryBonusPool = {
  bodyForging: {},
  meridianOpening: {},
  qiCondensation: createFullKindMap({
    cloudMastery,
    galeMastery,
    thunderMastery,
    mistMastery,
    monsoonMastery,
    blizzardMastery,
  }),
  coreFormation: {},
  pillarCreation: createFullKindMap({ cloudBoost }),
  lifeFlourishing: {},
  worldShaping: {},
  innerGenesis: {},
  soulAscension: {},
};

export const cloudCrossMasteryPool: TechniqueMasteryBonusPool = {
  bodyForging: {},
  meridianOpening: {},
  qiCondensation: {},
  coreFormation: {},
  pillarCreation: {},
  lifeFlourishing: createFullKindMap({
    clouds: createSingleTierMastery({
      kind: 'effect',
      effects: [
        {
          kind: 'buffSelf',
          buff: clouds,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    }),
    cloudBoost: cloudBoostLf,
  }),
  worldShaping: {},
  innerGenesis: {},
  soulAscension: {},
};
