import { ItemHarmonyUpgrade } from '../types/item';
import { Translatable } from '../types/translatable';
import { getGlobalLanguage, t, tr } from './translation';

interface HarmonyUpgradeBase {
  /** Overrides the auto-generated tooltip. Reserve this for phrasing the helper
   *  genuinely can't build: a scaling clause ("per Metal Shard"), a reduction, a
   *  school-coloured term, or a bespoke sentence. Placeholders `{change}`,
   *  `{threshold}`, `{step}`, and `{stat}`/`{buff}` are substituted, so numbers
   *  never need hardcoding. The mechanical fields are still generated. */
  tooltip?: Translatable;
}

/** Placeholder values shared by generated and override tooltips.
 *  `change` is the amount shown to the player (the percent increase for a multiplier,
 *  the raw step for an additive), so `<num>{change}%</num>` reads correctly. */
type TooltipVars = Record<string, Translatable | number>;

/** Substitute `{change}`/`{threshold}`/… into the override or generated template.
 *  A non-string override is already a built Translatable and is used verbatim. */
const buildTooltip = (
  override: Translatable | undefined,
  generatedKey: string,
  vars: TooltipVars,
): Translatable => {
  const template = override ?? generatedKey;
  return typeof template === 'string' ? tr(template, vars) : template;
};

/**
 * Multiply a tagged field by `+percent%` (default +20%) for every `threshold`
 * quality tiers reached (default 4). Tooltip: "Increase <name>{stat}</name> by
 * <num>20%</num>" (override via `tooltip`, with `{change}` = the percent and
 * `{threshold}` = the threshold). The stored `change` is `1 + percent / 100`.
 */
export const harmonyStatUpgrade = (
  upgradeKey: string,
  stat: Translatable,
  options: HarmonyUpgradeBase & { threshold?: number; percent?: number } = {},
): ItemHarmonyUpgrade => {
  const threshold = options.threshold ?? 4;
  const percent = options.percent ?? 20;
  return {
    threshold,
    upgradeKey,
    change: 1 + percent / 100,
    shouldMultiply: true,
    tooltip: buildTooltip(options.tooltip, 'Increase <name>{stat}</name> by <num>{change}%</num>', {
      stat,
      change: percent,
      threshold,
    }),
  };
};

/**
 * Add a fixed `step` (default 1) to a tagged field for every `threshold` quality
 * tiers reached. Tooltip: "Increase <name>{stat}</name> by
 * <num>{step}</num>" (with an optional percent suffix; override via `tooltip`,
 * with `{change}`/`{step}` = the step and `{threshold}` = the threshold). The
 * dialog displays the threshold separately in its "Per X★" header.
 */
export const harmonyStatStep = (
  upgradeKey: string,
  stat: Translatable,
  threshold: number,
  options: HarmonyUpgradeBase & { step?: number; percent?: boolean } = {},
): ItemHarmonyUpgrade => {
  const step = options.step ?? 1;
  const baseTemplate = 'Increase <name>{stat}</name> by <num>{change}{percent}</num>';
  const template = baseTemplate;
  return {
    threshold,
    upgradeKey,
    change: step,
    tooltip: buildTooltip(options.tooltip, template, {
      stat,
      change: step,
      step,
      threshold,
      percent: options.percent ? '%' : '',
    }),
  };
};

/**
 * Add a fixed `step` (default 1) to a buff's stacks for every `threshold` quality
 * tiers reached. Tooltip: "Increase <name>{buff}</name> stacks by <num>{step}</num>"
 * (override via `tooltip`, with `{change}`/`{step}` = the step and `{threshold}`
 * = the threshold).
 */
export const harmonyStacksStep = (
  upgradeKey: string,
  buffName: Translatable | [Translatable, Translatable],
  threshold: number,
  options: HarmonyUpgradeBase & { step?: number } = {},
): ItemHarmonyUpgrade => {
  const step = options.step ?? 1;
  const paired = Array.isArray(buffName);
  return {
    ...(paired && { buffNames: buffName }),
    threshold,
    upgradeKey,
    change: step,
    tooltip: buildTooltip(
      options.tooltip,
      'Increase <name>{buff}</name> stacks by <num>{change}</num>',
      { ...(paired ? {} : { buff: buffName }), change: step, step, threshold },
    ),
  };
};

export const translateHarmonyUpgrade = ({ tooltip, buffNames }: ItemHarmonyUpgrade): string => {
  if (!buffNames) return t(tooltip);
  const buff = new Intl.ListFormat(getGlobalLanguage()).format(buffNames.map((name) => t(name)));
  return t(tooltip, { buff });
};

/**
 * Fully custom harmony upgrade: the dev supplies every field, including the
 * tooltip. Provided for symmetry with the generated helpers so a mapping can mix
 * generated and hand-written entries through one import.
 */
export const harmonyCustom = (upgrade: ItemHarmonyUpgrade): ItemHarmonyUpgrade => upgrade;
