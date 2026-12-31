import {
  CraftingTechniqueMasteryRarityMap,
  UpgradeCraftingTechniqueMastery,
} from '../../../types/craftingTechnique';
import { Rarity } from '../../../types/rarity';

type UpgradeMasteryRarityMap = Record<Rarity, UpgradeCraftingTechniqueMastery | undefined> & {
  rarity: Rarity;
};

export const createUpgradeMap = (
  key: string,
  rarity: Rarity,
  upgrades: Record<
    Rarity,
    { tooltip: string; change: number; shouldMultiply?: boolean } | undefined
  >,
): UpgradeMasteryRarityMap => {
  const createMastery = (rarity: Rarity): UpgradeCraftingTechniqueMastery | undefined => {
    const upgrade = upgrades[rarity];
    if (upgrade === undefined) {
      return undefined;
    }

    return {
      kind: 'upgrade',
      upgradeKey: key,
      change: upgrade.change,
      tooltip: upgrade.tooltip,
      shouldMultiply: upgrade.shouldMultiply,
    };
  };

  const output: UpgradeMasteryRarityMap = {
    rarity: rarity,
    mundane: createMastery('mundane'),
    qitouched: createMastery('qitouched'),
    empowered: createMastery('empowered'),
    resplendent: createMastery('resplendent'),
    incandescent: createMastery('incandescent'),
    transcendent: createMastery('transcendent'),
  };

  return output;
};

export const createUpgradeMapSimple = (
  key: string,
  rarity: Rarity,
  tooltip: string,
  shouldMultiply: boolean,
  changes: Record<Rarity, number | undefined>,
  renderTransform?: (change: number) => string | number,
): UpgradeMasteryRarityMap => {
  return createUpgradeMap(key, rarity, {
    mundane: changes.mundane
      ? {
          tooltip: tooltip.replace(
            '{change}',
            '' + (renderTransform?.(changes.mundane) ?? changes.mundane),
          ),
          change: changes.mundane,
          shouldMultiply,
        }
      : undefined,
    qitouched: changes.qitouched
      ? {
          tooltip: tooltip.replace(
            '{change}',
            '' + (renderTransform?.(changes.qitouched) ?? changes.qitouched),
          ),
          change: changes.qitouched,
          shouldMultiply,
        }
      : undefined,
    empowered: changes.empowered
      ? {
          tooltip: tooltip.replace(
            '{change}',
            '' + (renderTransform?.(changes.empowered) ?? changes.empowered),
          ),
          change: changes.empowered,
          shouldMultiply,
        }
      : undefined,
    resplendent: changes.resplendent
      ? {
          tooltip: tooltip.replace(
            '{change}',
            '' + (renderTransform?.(changes.resplendent) ?? changes.resplendent),
          ),
          change: changes.resplendent,
          shouldMultiply,
        }
      : undefined,
    incandescent: changes.incandescent
      ? {
          tooltip: tooltip.replace(
            '{change}',
            '' + (renderTransform?.(changes.incandescent) ?? changes.incandescent),
          ),
          change: changes.incandescent,
          shouldMultiply,
        }
      : undefined,
    transcendent: changes.transcendent
      ? {
          tooltip: tooltip.replace(
            '{change}',
            '' + (renderTransform?.(changes.transcendent) ?? changes.transcendent),
          ),
          change: changes.transcendent,
          shouldMultiply,
        }
      : undefined,
  });
};

export const createUpgradeMapStepped = (
  key: string,
  rarity: Rarity,
  tooltip: string,
  maxChange: number,
): CraftingTechniqueMasteryRarityMap => {
  const delta = maxChange < 0 ? Math.floor(maxChange / 5) : Math.ceil(maxChange / 5);
  const incandescent = maxChange;
  const resplendent = maxChange - delta * 1;
  const empowered = maxChange - delta * 2;
  const qitouched = maxChange - delta * 3;
  const mundane = maxChange - delta * 4;

  return createUpgradeMapSimple(
    key,
    rarity,
    tooltip,
    false,
    {
      mundane: mundane !== 0 && mundane > 0 === maxChange > 0 ? mundane : undefined,
      qitouched: qitouched !== 0 && qitouched > 0 === maxChange > 0 ? qitouched : undefined,
      empowered: empowered !== 0 && empowered > 0 === maxChange > 0 ? empowered : undefined,
      resplendent: resplendent !== 0 && resplendent > 0 === maxChange > 0 ? resplendent : undefined,
      incandescent,
      transcendent: maxChange + delta * 1,
    },
    (value: number) => Math.abs(value),
  );
};

const createEffectUpgradeMapInternal = (
  key: string,
  rarity: Rarity,
  tooltip: string,
): CraftingTechniqueMasteryRarityMap =>
  createUpgradeMapSimple(
    key,
    rarity,
    tooltip,
    true,
    {
      mundane: 0.05,
      qitouched: 0.1,
      empowered: 0.15,
      resplendent: 0.2,
      incandescent: 0.25,
      transcendent: 0.3,
    },
    (change) => Math.floor(change * 100),
  );

export const createPowerUpgradeMap = (
  key: string,
  rarity: Rarity,
  tooltip: string,
): CraftingTechniqueMasteryRarityMap => createEffectUpgradeMapInternal(key, rarity, tooltip);

export const createPerfectionUpgradeMap = (
  key: string,
  rarity: Rarity,
): CraftingTechniqueMasteryRarityMap =>
  createEffectUpgradeMapInternal(
    key,
    rarity,
    'Increase perfection gained by <num>{change}%</num>.',
  );

export const createCompletionUpgradeMap = (
  key: string,
  rarity: Rarity,
): CraftingTechniqueMasteryRarityMap =>
  createEffectUpgradeMapInternal(
    key,
    rarity,
    'Increase completion gained by <num>{change}%</num>.',
  );

export const createPoolUpgradeMap = (
  key: string,
  rarity: Rarity,
): CraftingTechniqueMasteryRarityMap =>
  createEffectUpgradeMapInternal(
    key,
    rarity,
    'Increase qi pool restoration by <num>{change}%</num> multiplicatively.',
  );

export const createStabilityUpgradeMap = (
  key: string,
  rarity: Rarity,
): CraftingTechniqueMasteryRarityMap =>
  createEffectUpgradeMapInternal(key, rarity, 'Increase stability gained by <num>{change}%</num>.');

export const createStacksUpgradeMap = (
  key: string,
  rarity: Rarity,
  buffName: string,
  maxChange: number,
): CraftingTechniqueMasteryRarityMap =>
  createUpgradeMapStepped(
    key,
    rarity,
    `${maxChange > 0 ? 'Increase' : 'Reduce'} the <name>${buffName}</name> stacks gained by <num>{change}</num>.`,
    maxChange,
  );

export const createCostUpgradeMap = (
  key: string,
  rarity: Rarity,
  buffName: string,
  maxChange: number,
): CraftingTechniqueMasteryRarityMap =>
  createUpgradeMapStepped(
    key,
    rarity,
    `${maxChange > 0 ? 'Increase' : 'Reduce'} the <name>${buffName}</name> cost by <num>{change}</num>.`,
    maxChange,
  );

export const createMaxIncreaseUpgradeMap = (
  key: string,
  rarity: Rarity,
  buffName: string | string[],
  maxChange: number,
): CraftingTechniqueMasteryRarityMap => {
  const formattedName = Array.isArray(buffName)
    ? buffName.map((name, idx) =>
        idx === buffName.length - 1 && buffName.length > 1
          ? `and <name>${name}</name>`
          : `<name>${name}</name>`,
      ).join(' ')
    : `<name>${buffName}</name>`;

  return createUpgradeMapStepped(
    key,
    rarity,
    `Increase the maximum ${formattedName} gain by <num>{change}</num>.`,
    maxChange,
  );
};
