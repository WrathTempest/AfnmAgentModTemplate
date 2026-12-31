import type { BattleTreasureItem } from '../types/item';
import type { BattleArtTargetting } from '../types/battleArt';
import type { LazyScope } from '../util/variableScope';
import {
  describeBattleStats,
  describeBattleEffects,
  describeBattleTrigger,
  battleTriggerLabels,
  resolveBattleTooltip,
  expandBattleTemplate,
} from './describeArt';
import { finalizeTooltipText } from '../components/tooltip/tooltipUtils';

/** Relative scaling stays relative, since each beneficiary has different attributes. */
const scope: LazyScope = { get: () => 1, getObject: () => scope };

const triggerLabels: Record<string, string> = {
  martialReleased: 'After an ally uses a Martial',
  specialsReleased: 'After an ally uses a Special',
  directHitTaken: 'When an ally takes a direct hit',
  damageTaken: 'When an ally takes damage',
  damageDealt: 'When an ally deals damage',
  defeated: 'When an ally is defeated',
  attackDodged: 'When an ally dodges an attack',
};

export interface BattleTreasureDescription {
  effects: string[];
  notes: string[];
  cooldown?: string;
}

export function describeBattleTreasure(item: BattleTreasureItem): BattleTreasureDescription[] {
  if (item.tooltip) {
    const effects = [
      ...(item.triggeredEffects ?? []).flatMap((reaction) => reaction.effects),
      ...(item.intervalEffects ?? []).flatMap((pulse) => pulse.effects),
    ];
    let description = resolveBattleTooltip(item.tooltip, effects, scope, { fragment: true });
    for (const bonus of item.tooltipBonuses ?? []) {
      let field: unknown = item;
      for (const part of bonus.when.split('.'))
        field =
          typeof field === 'object' && field !== null
            ? Object.entries(field).find(([key]) => key === part)?.[1]
            : undefined;
      if (
        typeof field === 'object' &&
        field !== null &&
        'value' in field &&
        typeof field.value === 'number' &&
        field.value > 0
      ) {
        const addition = resolveBattleTooltip(bonus.tooltip, effects, scope, { fragment: true });
        description = description.trimEnd().replace(/[.。！？!?]+$/u, '') + addition;
      }
    }
    return [{ effects: [finalizeTooltipText(description)], notes: [] }];
  }
  const options: { targetting: BattleArtTargetting } = {
    targetting: item.targetting ?? { target: 'self' },
  };
  const sections: BattleTreasureDescription[] = [];
  const stats = describeBattleStats(item.stats, scope, expandBattleTemplate('all allies'));
  if (stats.length) sections.push({ effects: stats, notes: [] });
  for (const reaction of item.triggeredEffects ?? []) {
    const trigger =
      reaction.healthBelow !== undefined
        ? expandBattleTemplate('When an ally falls below <num>{threshold}%</num> Health', {
            threshold: reaction.healthBelow,
          })
        : reaction.every && reaction.trigger === 'martialReleased'
          ? expandBattleTemplate(
              reaction.scope === 'side'
                ? 'After allies use <num>{count}</num> Martials in total'
                : 'After an ally uses <num>{count}</num> Martials',
              { count: reaction.every },
            )
          : expandBattleTemplate(
              triggerLabels[reaction.trigger] ??
                battleTriggerLabels[reaction.trigger] ??
                reaction.trigger,
            );
    const section: BattleTreasureDescription = {
      effects: [
        describeBattleTrigger(
          trigger,
          describeBattleEffects(reaction.effects, scope, options).join(' '),
        ),
      ],
      notes: [],
    };
    if (reaction.every && reaction.trigger !== 'martialReleased')
      section.notes.push(
        expandBattleTemplate(
          reaction.scope === 'side'
            ? 'This effect activates after every <num>{count}</num> matching events across all allies.'
            : 'This effect activates after every <num>{count}</num> matching events for each ally.',
          {
            count: reaction.every,
          },
        ),
      );
    if (reaction.once)
      section.notes.push(
        expandBattleTemplate(
          reaction.scope === 'side'
            ? 'This effect can activate once per battle.'
            : 'Each ally can trigger this effect once per battle.',
        ),
      );
    if (reaction.cooldown)
      section.cooldown = expandBattleTemplate(
        reaction.scope === 'side'
          ? 'All allies share the <num>{seconds}s</num> cooldown for this effect.'
          : 'Each ally has a separate cooldown of <num>{seconds}s</num> for this effect.',
        { seconds: reaction.cooldown },
      );
    sections.push(section);
  }
  for (const pulse of item.intervalEffects ?? [])
    sections.push({
      effects: [
        describeBattleTrigger(
          expandBattleTemplate(
            pulse.perUnit
              ? 'Every <num>{seconds}s</num> for each ally'
              : 'Every <num>{seconds}s</num>',
            { seconds: pulse.interval },
          ),
          describeBattleEffects(pulse.effects, scope, options).join(' '),
        ),
      ],
      notes: [],
    });
  return sections;
}
