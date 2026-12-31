import { rarities, Rarity } from '../../../types';
import {
  TechniqueMastery,
  TechniqueMasteryBonusPool,
  TechniqueMasteryRarityMap,
} from '../../../types/technique';
import { createRoundBuffMap } from '../mastery/createRoundBuffMap';
import {
  fragrantBlossom,
  ironBlossom,
  radiantBlossom,
  razorBlossom,
  sovereignBlossom,
  toxicBlossom,
  witheringBlossom,
} from './blossom';
import boostIcon from '../../../assets/blessing/blossomAttunement.png';
import { createFullKindMap } from '../mastery/createFullKindMap';
import { createSingleTierMastery } from '../mastery/createSingleTierMastery';

const razor = createRoundBuffMap(razorBlossom, 'qitouched', 6);
const iron = createRoundBuffMap(ironBlossom, 'qitouched', 6);
const radiant = createRoundBuffMap(radiantBlossom, 'qitouched', 6);
const toxic = createRoundBuffMap(toxicBlossom, 'qitouched', 6);
const fragrant = createRoundBuffMap(fragrantBlossom, 'qitouched', 20);
const withering: TechniqueMasteryRarityMap = {
  ...createRoundBuffMap(witheringBlossom, 'qitouched', 6),
  condition: `realm >= pillarCreation`,
};
const sovereign: TechniqueMasteryRarityMap = {
  ...createRoundBuffMap(sovereignBlossom, 'qitouched', 6),
  condition: `realm >= lifeFlourishing`,
};

const blossomBoost: TechniqueMasteryRarityMap = {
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
              name: `Surge: Blossom Boost`,
              icon: boostIcon,
              canStack: false,
              deweight: true,
              stats: {
                blossomBoost: {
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

const blossomBoostLf: TechniqueMasteryRarityMap = {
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
              name: `Cross Attune: Blossom`,
              icon: boostIcon,
              canStack: true,
              deweight: true,
              stats: {
                blossomBoost: {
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

export const blossomMasteryPool: TechniqueMasteryBonusPool = {
  bodyForging: {},
  meridianOpening: {},
  qiCondensation: createFullKindMap({
    razor,
    iron,
    radiant,
    toxic,
    fragrant,
    withering,
    sovereign,
  }),
  coreFormation: {},
  pillarCreation: createFullKindMap({ blossomBoost }),
  lifeFlourishing: {},
  worldShaping: {},
  innerGenesis: {},
  soulAscension: {},
};

export const blossomCrossMasteryPool: TechniqueMasteryBonusPool = {
  bodyForging: {},
  meridianOpening: {},
  qiCondensation: {},
  coreFormation: {},
  pillarCreation: {},
  lifeFlourishing: createFullKindMap({
    fragrantBlossom: createSingleTierMastery({
      kind: 'effect',
      effects: [
        {
          kind: 'buffSelf',
          buff: fragrantBlossom,
          amount: {
            value: 2,
            stat: undefined,
          },
        },
      ],
    }),
    blossomBoost: blossomBoostLf,
  }),
  worldShaping: {},
  innerGenesis: {},
  soulAscension: {},
};
