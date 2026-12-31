import { createUpgradeMapSimple } from '../../crafting/mastery/createUpgradeMap';

export const createSatisfactionUpgradeMap = () =>
  createUpgradeMapSimple(
    'satisfaction',
    'empowered',
    '<num>{change}%</num> chance to gain <num>1</num> additional base <name>Satisfaction</name>.',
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

export const createHarmonyUpgradeMap = () =>
  createUpgradeMapSimple(
    'harmony',
    'empowered',
    '<num>{change}%</num> chance to gain <num>1</num> additional <name>Harmony</name>.',
    false,
    { mundane: 2, qitouched: 4, empowered: 6, resplendent: 8, incandescent: 10, transcendent: 12 },
  );

export const createExcitementUpgradeMap = () =>
  createUpgradeMapSimple(
    'excitement',
    'empowered',
    '<num>{change}%</num> chance to gain <num>1</num> additional <name>Excitement</name>.',
    false,
    { mundane: 3, qitouched: 6, empowered: 9, resplendent: 12, incandescent: 15, transcendent: 18 },
  );

export const createRhythmUpgradeMap = () =>
  createUpgradeMapSimple(
    'rhythm',
    'empowered',
    '<num>{change}%</num> chance to gain <num>1</num> additional <name>Rhythm</name>.',
    false,
    { mundane: 2, qitouched: 4, empowered: 6, resplendent: 8, incandescent: 10, transcendent: 12 },
  );
