import type { BattleArt, BattleBuff } from '../types/battleArt';
import type { BattleTreasureItem } from '../types/item';
import type { LazyScope } from '../util/variableScope';
import { t, insertNumericPlaceholders } from '../util/translation';
import { extractNumericPlaceholders, finalizeTooltip } from '../components/tooltip/tooltipUtils';
import {
  battleTriggerLabels,
  describeBattleBuff,
  describeBattleArtTargetting,
  describeBattleEffects,
  describeBattleTrigger,
  expandBattleTemplate,
  resolveBattleTooltip,
  battleStatLabels,
  type BattleEffectDetail,
} from './describeArt';
import { describeBattleTreasure } from './describeTreasure';
import { getBattleTargetting, getBattleTargetRange } from './targetting';

interface BattleTooltipOptions {
  rawTemplate?: boolean;
  addDetail?: (detail: BattleEffectDetail) => void;
}

function translateTooltip(english: string, rawTemplate = false): string {
  const { template, values } = extractNumericPlaceholders(english);
  return rawTemplate
    ? template
    : finalizeTooltip(insertNumericPlaceholders(t(template), values), false);
}

function translateDetail(detail: BattleEffectDetail, rawTemplate = false): BattleEffectDetail {
  return {
    ...detail,
    lines: detail.lines.length
      ? translateTooltip(detail.lines.join('<br />'), rawTemplate).split(/<br\s*\/?>/i)
      : [],
  };
}

/** Uses the same complete effects template for extraction and the game tooltip. */
export function getBattleArtTooltipString(
  art: BattleArt,
  scope: LazyScope,
  options: BattleTooltipOptions = {},
): string {
  const details: BattleEffectDetail[] = [];
  const targetting = getBattleTargetting(art);
  const descriptionOptions = {
    art,
    target: targetting.target,
    range: getBattleTargetRange(targetting),
    targetInHeader: true,
    addDetail: (detail: BattleEffectDetail) => details.push(detail),
  };
  const generated = describeBattleEffects(art.effects, scope, descriptionOptions);
  const lines = art.tooltip ? [resolveBattleTooltip(art.tooltip, art.effects, scope)] : generated;
  for (const triggered of art.triggeredEffects ?? []) {
    const effects = describeBattleEffects(triggered.effects, scope, descriptionOptions);
    if (effects.length)
      lines.push(
        describeBattleTrigger(
          expandBattleTemplate(battleTriggerLabels[triggered.trigger] ?? triggered.trigger),
          effects.join(' '),
        ),
      );
  }
  for (const detail of details) options.addDetail?.(translateDetail(detail, options.rawTemplate));
  return translateTooltip(lines.join('<br />'), options.rawTemplate);
}

export function getBattleArtTargettingString(
  art: BattleArt,
  options: Pick<BattleTooltipOptions, 'rawTemplate'> = {},
): string {
  return translateTooltip(describeBattleArtTargetting(art), options.rawTemplate);
}

export function getBattleBuffTooltipDetail(
  buff: BattleBuff,
  scope: LazyScope,
  options: BattleTooltipOptions = {},
): BattleEffectDetail {
  const details: BattleEffectDetail[] = [];
  const description = describeBattleBuff(buff, scope, (detail) => details.push(detail));
  for (const detail of details) options.addDetail?.(translateDetail(detail, options.rawTemplate));
  return translateDetail(description, options.rawTemplate);
}

export function getBattleTreasureTooltipString(
  item: BattleTreasureItem,
  options: Pick<BattleTooltipOptions, 'rawTemplate'> = {},
): string {
  const english = describeBattleTreasure(item)
    .flatMap((section) => [
      ...section.effects,
      ...section.notes,
      ...(section.cooldown ? [section.cooldown] : []),
    ])
    .join('<br />');
  const tooltip = translateTooltip(english, options.rawTemplate);
  if (options.rawTemplate || !item.tooltip) return tooltip;

  const hasDamageReductionBuff = item.triggeredEffects?.some((triggeredEffect) =>
    triggeredEffect.effects.some(
      (effect) => effect.kind === 'createBuff' && effect.buff.stats?.damageReduction !== undefined,
    ),
  );
  if (!hasDamageReductionBuff) return tooltip;

  const damageReductionLabel = t(battleStatLabels.damageReduction);
  return tooltip.replaceAll(damageReductionLabel, `<name>${damageReductionLabel}</name>`);
}
