import type { ConditionalCycle, StoredStance, RuleCondition, RuleBlocks } from '../types/entity';

export interface ConfigurationIssue {
  path: string;
  message: string;
}
export interface StanceConstraints {
  maxStances: number;
  slots: number;
  techniques: ReadonlyMap<
    string,
    { maxInstances?: number; stanceRestriction?: 'opener' | 'finisher' }
  >;
  conditions: ReadonlySet<string>;
}

export function validateCombatConfiguration(
  stances: StoredStance[],
  cycles: ConditionalCycle[],
  constraints: StanceConstraints,
): ConfigurationIssue[] {
  const errors: ConfigurationIssue[] = [];
  const add = (path: string, message: string) => errors.push({ path, message });
  if (!stances.length || stances.length > constraints.maxStances)
    add('stances', `Use 1 to ${constraints.maxStances} stances.`);
  const positions = new Set<string>();
  const groups = new Map<string, { path: string; position: number }[]>();
  const cycleIds = new Set<string>();
  const validateConditions = (rule: Partial<RuleBlocks>, path: string) => {
    if (!rule.blocks?.length) {
      add(path, 'Provide at least one condition block.');
      return;
    }
    rule.blocks.forEach((block, i) =>
      block.conditions.forEach((condition: RuleCondition, j) => {
        const key = `${path}.blocks.${i}.conditions.${j}`;
        if (!constraints.conditions.has(condition.condition))
          add(`${key}.condition`, 'Unknown condition. Search stanceConditions for valid keys.');
        if (condition.valueBuff && !constraints.conditions.has(condition.valueBuff))
          add(`${key}.valueBuff`, 'Unknown comparison condition.');
        if (!condition.valueBuff && condition.valueMultiplier !== undefined)
          add(key, 'valueMultiplier requires valueBuff.');
        if (
          condition.condition === 'Enemy Realm' &&
          !condition.valueBuff &&
          (!Number.isInteger(condition.value) || condition.value < -1 || condition.value > 9)
        )
          add(`${key}.value`, 'Use a realm index 0 through 9, or -1 for your current realm.');
      }),
    );
  };
  cycles.forEach((cycle, i) => {
    if (cycleIds.has(cycle.id)) add(`cycles.${i}.id`, 'Cycle IDs must be unique.');
    cycleIds.add(cycle.id);
    if (cycle.position >= cycles.length)
      add(
        `cycles.${i}.position`,
        'Cycle position must be less than the number of cycles (zero-based).',
      );
    if (cycles.some((other, j) => j < i && other.position === cycle.position))
      add(`cycles.${i}.position`, 'Cycle positions must be unique.');
    validateConditions(cycle, `cycles.${i}`);
  });
  stances.forEach((stance, index) => {
    const path = `stances.${index}`;
    if (stance.techniques.length > constraints.slots)
      add(`${path}.techniques`, `At most ${constraints.slots} technique slots are available.`);
    const counts = new Map<string, number>();
    const last = stance.techniques.findLastIndex(Boolean);
    stance.techniques.forEach((name, slot) => {
      if (!name) return; // Empty slots resolve to Wait, as in the editor.
      const technique = constraints.techniques.get(name);
      if (!technique) {
        add(`${path}.techniques.${slot}`, `Technique is not learned: ${name}`);
        return;
      }
      const count = (counts.get(name) ?? 0) + 1;
      counts.set(name, count);
      const max = technique.stanceRestriction ? 1 : (technique.maxInstances ?? 3);
      if (count > max)
        add(`${path}.techniques.${slot}`, `At most ${max} copies of ${name} are allowed.`);
      if (technique.stanceRestriction === 'opener' && slot !== 0)
        add(`${path}.techniques.${slot}`, 'An opener must occupy slot 0.');
      if (technique.stanceRestriction === 'finisher' && slot !== last)
        add(`${path}.techniques.${slot}`, 'A finisher must be the last nonempty technique.');
    });
    const rule = stance.stanceRule;
    if (!rule) return;
    if (rule.kind === 'conditional') {
      validateConditions(rule, `${path}.stanceRule`);
      return;
    }
    if (rule.kind === 'conditionalRotation' && !cycleIds.has(rule.cycleId))
      add(
        `${path}.stanceRule.cycleId`,
        'Conditional cycle does not exist. Configure the whole style to add cycles.',
      );
    const group = rule.kind === 'conditionalRotation' ? `${rule.kind}:${rule.cycleId}` : rule.kind;
    const position = `${group}:${rule.position}`;
    const members = groups.get(group) ?? [];
    members.push({ path: `${path}.stanceRule.position`, position: rule.position });
    groups.set(group, members);
    if (positions.has(position))
      add(
        `${path}.stanceRule.position`,
        'Another stance occupies this rule position. Configure the whole style to change both atomically.',
      );
    positions.add(position);
    if (rule.position >= stances.length)
      add(
        `${path}.stanceRule.position`,
        'Rule position must be less than the number of stances (zero-based).',
      );
  });
  for (const members of groups.values()) {
    members
      .sort((a, b) => a.position - b.position)
      .forEach((member, index) => {
        if (member.position !== index)
          add(member.path, 'Positions within each rule group must be contiguous from 0.');
      });
  }
  return errors;
}
