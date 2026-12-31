import { Rarity } from '../../../types/rarity';
import { TechniqueMasteryRarityMap, UpgradeTechniqueMastery } from '../../../types/technique';

export const createUpgradeMap = (
  key: string,
  rarity: Rarity,
  upgrades: Record<
    Rarity,
    { tooltip: string; change: number; shouldMultiply?: boolean } | undefined
  >,
): TechniqueMasteryRarityMap => {
  const createMastery = (rarity: Rarity): UpgradeTechniqueMastery | undefined => {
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

  const output: TechniqueMasteryRarityMap = {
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
): TechniqueMasteryRarityMap => {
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
  shouldMultiply: boolean = false,
  renderTransform: (change: number) => string | number = (value: number) => Math.abs(value),
): TechniqueMasteryRarityMap => {
  let delta: number;
  if (maxChange > -1 && maxChange < 1) {
    delta = maxChange < 0 ? maxChange / 5 : maxChange / 5;
  } else {
    delta = maxChange < 0 ? Math.floor(maxChange / 5) : Math.ceil(maxChange / 5);
  }

  const incandescent = maxChange;
  const resplendent = maxChange - delta * 1;
  const empowered = maxChange - delta * 2;
  const qitouched = maxChange - delta * 3;
  const mundane = maxChange - delta * 4;

  return createUpgradeMapSimple(
    key,
    rarity,
    tooltip,
    shouldMultiply,
    {
      mundane: mundane !== 0 && mundane > 0 === maxChange > 0 ? mundane : undefined,
      qitouched: qitouched !== 0 && qitouched > 0 === maxChange > 0 ? qitouched : undefined,
      empowered: empowered !== 0 && empowered > 0 === maxChange > 0 ? empowered : undefined,
      resplendent: resplendent !== 0 && resplendent > 0 === maxChange > 0 ? resplendent : undefined,
      incandescent,
      transcendent: maxChange + delta * 1,
    },
    renderTransform,
  );
};

export const create30PercentUpgradeMap = (
  key: string,
  rarity: Rarity,
  tooltip: string,
): TechniqueMasteryRarityMap =>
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

export const createPowerUpgradeMap = (key: string, rarity: Rarity): TechniqueMasteryRarityMap =>
  create30PercentUpgradeMap(key, rarity, 'Increase technique base power by <num>{change}%</num>.');
export const createScalingUpgradeMap = (key: string, rarity: Rarity): TechniqueMasteryRarityMap =>
  create30PercentUpgradeMap(key, rarity, 'Increase technique scaling by <num>{change}%</num>.');

export const createDamageUpgradeMap = (key: string, rarity: Rarity): TechniqueMasteryRarityMap =>
  create30PercentUpgradeMap(key, rarity, 'Increase damage by <num>{change}%</num>.');

export const createHealingUpgradeMap = (
  key: string,
  rarity: Rarity,
  buffName?: string,
): TechniqueMasteryRarityMap => {
  const tooltip = buffName
    ? `Increase <name>${buffName}</name> health gained by <num>{change}%</num>.`
    : 'Increase health gained by <num>{change}%</num>.';
  return create30PercentUpgradeMap(key, rarity, tooltip);
};

export const createBarrierUpgradeMap = (key: string, rarity: Rarity): TechniqueMasteryRarityMap =>
  create30PercentUpgradeMap(key, rarity, 'Increase barrier gained by <num>{change}%</num>.');

export const createTemporaryHealthUpgradeMap = (
  key: string,
  rarity: Rarity,
): TechniqueMasteryRarityMap =>
  create30PercentUpgradeMap(
    key,
    rarity,
    'Increase temporary health gained by <num>{change}%</num>.',
  );

export const createStacksUpgradeMap = (
  key: string,
  rarity: Rarity,
  buffName: string,
  maxChange: number,
): TechniqueMasteryRarityMap =>
  createUpgradeMapStepped(
    key,
    rarity,
    `${maxChange > 0 ? 'Increase' : 'Reduce'} the <name>${buffName}</name> stacks gained by <num>{change}</num>.`,
    maxChange,
  );

export const createCleanseUpgradeMap = (
  key: string,
  rarity: Rarity,
  buffName: string,
  maxChange: number,
  verb: string,
): TechniqueMasteryRarityMap =>
  createUpgradeMapStepped(
    key,
    rarity,
    `Increase the <name>${buffName}</name> stacks ${verb} by <num>{change}</num>.`,
    maxChange,
  );

export const createStacksInflictedUpgradeMap = (
  key: string,
  rarity: Rarity,
  buffName: string,
  maxChange: number,
): TechniqueMasteryRarityMap =>
  createUpgradeMapStepped(
    key,
    rarity,
    `Increase the <name>${buffName}</name> stacks inflicted by <num>{change}</num>.`,
    maxChange,
  );

export const createCostUpgradeMap = (
  key: string,
  rarity: Rarity,
  buffName: string,
  maxChange: number,
): TechniqueMasteryRarityMap =>
  createUpgradeMapStepped(
    key,
    rarity,
    `${maxChange > 0 ? 'Increase' : 'Reduce'} the <name>${buffName}</name> cost by <num>{change}</num>.`,
    maxChange,
  );

export const createRequirementUpgradeMap = (
  key: string,
  rarity: Rarity,
  buffName: string,
  maxChange: number,
): TechniqueMasteryRarityMap =>
  createUpgradeMapStepped(
    key,
    rarity,
    `${maxChange > 0 ? 'Increase' : 'Reduce'} the <name>${buffName}</name> requirement by <num>{change}</num>.`,
    maxChange,
  );

export const createMaxIncreaseUpgradeMap = (
  key: string,
  rarity: Rarity,
  buffName: string | string[],
  maxChange: number,
): TechniqueMasteryRarityMap => {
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
