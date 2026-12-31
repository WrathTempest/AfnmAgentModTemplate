import { createUpgradeMapSimple } from '../../crafting/mastery/createUpgradeMap';

export const createReduceDesireUpgradeMap = () =>
  createUpgradeMapSimple(
    'reduceDesire',
    'empowered',
    'Reduce <name>Desire</name> by an additional <num>{change}</num>.',
    false,
    { mundane: 1, qitouched: 2, empowered: 3, resplendent: 4, incandescent: 5, transcendent: 6 },
  );

export const createIncreaseDesireUpgradeMap = () =>
  createUpgradeMapSimple(
    'increaseDesire',
    'empowered',
    'Increase <name>Desire</name> by an additional <num>{change}</num>.',
    false,
    { mundane: 1, qitouched: 2, empowered: 3, resplendent: 4, incandescent: 5, transcendent: 6 },
  );

export const createCarefulInvestmentUpgradeMap = () =>
  createUpgradeMapSimple(
    'carefulInvestment',
    'empowered',
    '<num>{change}%</num> chance to prevent the price increase on one additional bid.',
    false,
    {
      mundane: 10,
      qitouched: 20,
      empowered: 30,
      resplendent: 40,
      incandescent: 50,
      transcendent: 60,
    },
  );

export const createKnowTheMarketUpgradeMap = () =>
  createUpgradeMapSimple(
    'knowTheMarket',
    'empowered',
    'Halve the price increase for <num>{change}</num> additional bids.',
    false,
    { mundane: 1, qitouched: 2, empowered: 3, resplendent: 4, incandescent: 5, transcendent: 6 },
  );

export const createRiskyGambleUpgradeMap = () =>
  createUpgradeMapSimple(
    'riskyGamble',
    'empowered',
    '<num>{change}%</num> chance to gain an additional <num>4</num> <name>Big Spender</name> if you win this item.',
    false,
    {
      mundane: 5,
      qitouched: 10,
      empowered: 15,
      resplendent: 20,
      incandescent: 25,
      transcendent: 30,
    },
  );
