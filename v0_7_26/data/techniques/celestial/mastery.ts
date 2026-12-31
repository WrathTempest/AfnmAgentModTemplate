import { rarities, Rarity } from '../../../types';
import {
  TechniqueMastery,
  TechniqueMasteryBonusPool,
  TechniqueMasteryRarityMap,
} from '../../../types/technique';
import { createRoundBuffMap } from '../mastery/createRoundBuffMap';
import { lunarAttunement, moonlight, solarAttunement, sunlight } from './celestial';
import boostIcon from '../../../assets/blessing/celestialAttunement.png';
import { createFullKindMap } from '../mastery/createFullKindMap';
import { createSingleTierMastery } from '../mastery/createSingleTierMastery';

const sun = createRoundBuffMap(sunlight, 'qitouched', 4);
const moon = createRoundBuffMap(moonlight, 'qitouched', 4);

const solarAttune = createRoundBuffMap(solarAttunement, 'qitouched', 2);
const lunarAttune = createRoundBuffMap(lunarAttunement, 'qitouched', 2);

const celestialBoost: TechniqueMasteryRarityMap = {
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
              name: `Surge: Celestial Boost`,
              icon: boostIcon,
              canStack: false,
              deweight: true,
              stats: {
                celestialBoost: {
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

const celestialBoostLf: TechniqueMasteryRarityMap = {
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
              name: `Cross Attune: Celestial`,
              icon: boostIcon,
              canStack: true,
              deweight: true,
              stats: {
                celestialBoost: {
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

export const celestialMasteryPool: TechniqueMasteryBonusPool = {
  bodyForging: {},
  meridianOpening: {},
  qiCondensation: createFullKindMap({ sun, moon, solarAttune, lunarAttune }),
  coreFormation: {},
  pillarCreation: createFullKindMap({ celestialBoost }),
  lifeFlourishing: {},
  worldShaping: {},
  innerGenesis: {},
  soulAscension: {},
};

export const celestialCrossMasteryPool: TechniqueMasteryBonusPool = {
  bodyForging: {},
  meridianOpening: {},
  qiCondensation: {},
  coreFormation: {},
  pillarCreation: {},
  lifeFlourishing: createFullKindMap({
    sunMoon: createSingleTierMastery({
      kind: 'effect',
      tooltip:
        'If you have <name>Sunlight</name> gain <num>1</num> <name>Sunlight</name> and if you have <name>Moonlight</name> gain <num>1</num> <name>Moonlight</name>.',
      effects: [
        {
          kind: 'buffSelf',
          buff: sunlight,
          condition: {
            kind: 'buff',
            buff: sunlight,
            mode: 'more',
            count: 1,
          },
          amount: {
            value: 1,
            stat: undefined,
          },
        },
        {
          kind: 'buffSelf',
          buff: moonlight,
          condition: {
            kind: 'buff',
            buff: moonlight,
            mode: 'more',
            count: 1,
          },
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    }),
    celestialBoost: celestialBoostLf,
  }),
  worldShaping: {},
  innerGenesis: {},
  soulAscension: {},
};
