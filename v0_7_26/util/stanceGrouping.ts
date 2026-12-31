import { ConditionalCycle, StoredStance } from '../types/entity';
import { formatRuleBlocksText, getRuleBlocks, getRulePreviewText } from './storedRuleUtils';
import { t } from './translation';

export interface StanceGroup {
  id: string;
  key: string;
  title: string;
  indices: number[];
}

export interface StanceGroupSnapshot {
  id: string;
  title: string;
  members: StoredStance[];
}

interface StanceGroupDefinition {
  key: string;
  title: string;
}

/** Return the automatic group represented by a stance's rule. */
export const getStanceGroupDefinition = (
  stance: StoredStance,
  cycles: ConditionalCycle[],
): StanceGroupDefinition => {
  const rule = stance.stanceRule;
  switch (rule?.kind) {
    case 'opener':
      return { key: 'opener', title: t('Opener') };
    case 'rotation':
      return { key: 'rotation', title: t('Cycle') };
    case 'conditionalRotation': {
      const cycleId = rule.cycleId;
      const cycle = cycles.find((candidate) => candidate.id === cycleId);
      return {
        key: `conditionalRotation:${cycleId}`,
        title: cycle?.name
          ? t('Conditional Cycle: {name}', { name: cycle.name })
          : t('Conditional Cycle'),
      };
    }
    case 'conditional': {
      const condition = formatRuleBlocksText(getRuleBlocks(rule)) || getRulePreviewText(rule);
      return {
        key: `conditional:${condition}`,
        title: condition ? t('Conditional: {condition}', { condition }) : t('Conditionals'),
      };
    }
    default:
      // Imported styles can contain rule kinds outside the StoredRule union.
      return { key: 'unassigned', title: t('Unassigned') };
  }
};

/**
 * Walk a list of per-stance groups and merge every run of consecutive
 * single-member conditional groups into a single generic 'Conditionals' group.
 * Groups with more than one member (already grouped by condition text or any
 * other shared key) pass through unchanged; any non-conditional group in
 * between breaks the run.
 */
const mergeUngroupedConditionals = (
  stances: StoredStance[],
  groups: StanceGroup[],
): StanceGroup[] => {
  const merged: StanceGroup[] = [];
  let pending: StanceGroup | null = null;

  const flushPending = () => {
    if (pending) {
      merged.push(pending);
      pending = null;
    }
  };

  for (const group of groups) {
    const onlyMember = stances[group.indices[0]];
    const isConditional = onlyMember?.stanceRule?.kind === 'conditional';
    const isSingle = group.indices.length === 1;

    if (isConditional && isSingle) {
      if (!pending) {
        pending = {
          id: 'conditional',
          key: 'conditional',
          title: t('Conditionals'),
          indices: [...group.indices],
        };
      } else {
        pending.indices.push(...group.indices);
      }
    } else {
      flushPending();
      merged.push(group);
    }
  }

  flushPending();
  return merged;
};

/**
 * Build visual groups without changing the stance list's order. A group is a
 * contiguous run with the same rule-derived key, so inserting a different
 * stance in the middle splits the group naturally. After the per-stance
 * grouping, consecutive single-member conditional groups that did not collapse
 * on their own are merged into a generic 'Conditionals' catch-all group.
 */
export const computeStanceGroups = (
  stances: StoredStance[],
  cycles: ConditionalCycle[],
): StanceGroup[] => {
  const groups: StanceGroup[] = [];

  stances.forEach((stance, index) => {
    const definition = getStanceGroupDefinition(stance, cycles);
    const previous = groups[groups.length - 1];
    if (previous?.key === definition.key) {
      previous.indices.push(index);
      return;
    }

    groups.push({
      ...definition,
      id: definition.key,
      indices: [index],
    });
  });

  const merged = mergeUngroupedConditionals(stances, groups);

  const signatureOccurrences = new Map<string, number>();
  return merged.map((group) => {
    const signature = `${group.key}:${group.indices
      .map((index) => `${stances[index].name}\u0000${stances[index].techniques.join('\u0000')}`)
      .join('\u0001')}`;
    const occurrence = signatureOccurrences.get(signature) ?? 0;
    signatureOccurrences.set(signature, occurrence + 1);
    return {
      ...group,
      // Deliberately exclude list positions: dragging another stance across a
      // collapsed group must not give the group a new identity and expand it.
      id: `${signature}\u0002${occurrence}`,
    };
  });
};

/** Capture only real, collapsible groups using stance object identity. */
export const snapshotStanceGroups = (
  stances: StoredStance[],
  groups: StanceGroup[],
): StanceGroupSnapshot[] =>
  groups
    .filter((group) => group.indices.length > 1)
    .map((group) => ({
      id: group.id,
      title: group.title,
      members: group.indices.map((index) => stances[index]),
    }));

export const indexStanceGroupSnapshot = (
  snapshot: StanceGroupSnapshot[],
): Map<StoredStance, StanceGroupSnapshot> => {
  const result = new Map<StoredStance, StanceGroupSnapshot>();
  for (const group of snapshot) {
    for (const stance of group.members) result.set(stance, group);
  }
  return result;
};

/** Move a contiguous block and return both the list and its new start index. */
export const moveStanceBlock = <T>(
  list: T[],
  fromIndex: number,
  count: number,
  hoverIndex: number,
): { list: T[]; startIndex: number } => {
  if (
    count <= 0 ||
    fromIndex < 0 ||
    fromIndex + count > list.length ||
    hoverIndex < 0 ||
    hoverIndex >= list.length ||
    (hoverIndex >= fromIndex && hoverIndex < fromIndex + count)
  ) {
    return { list, startIndex: fromIndex };
  }

  const next = [...list];
  const block = next.splice(fromIndex, count);
  const startIndex = hoverIndex > fromIndex ? hoverIndex - count + 1 : hoverIndex;
  next.splice(startIndex, 0, ...block);
  return { list: next, startIndex };
};
