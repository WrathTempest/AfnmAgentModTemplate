const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Convert persisted crafting snapshots once. Current saves contain no legacy keys. */
export const migrateCraftingCostStats = (root: unknown): boolean => {
  let changed = false;
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (!isRecord(value)) return;

    for (const [legacy, prefix] of [
      ['poolCostPercentage', 'qi'],
      ['stabilityCostPercentage', 'stability'],
    ]) {
      const source = value[legacy];
      if (typeof source !== 'number' && !isRecord(source)) continue;
      const amount = typeof source === 'number' ? source : source.value;
      if (typeof amount !== 'number') continue;
      const equation = isRecord(source) && typeof source.eqn === 'string' ? source.eqn : '';
      const penalty = equation.startsWith('100 +') || (!equation && amount > 100);
      const key = `${prefix}Cost${penalty ? 'Penalty' : 'Reduction'}`;
      if (typeof source === 'number') {
        // Old entity fixtures sometimes used zero for the unchanged multiplier.
        value[key] = source === 0 ? 0 : Math.abs(100 - source);
      } else {
        const converted = { ...source };
        if (equation.startsWith('100 +') || equation.startsWith('100 -')) {
          converted.eqn = equation.slice(6).trim();
        } else if (equation.startsWith('85 -')) {
          converted.eqn = `15 + (${equation.slice(4).trim()})`;
        } else {
          converted.value = Math.abs(100 - amount);
          if (typeof converted.baseValue === 'number') {
            converted.baseValue = Math.abs(100 - converted.baseValue);
          }
        }
        if (converted.charismaScalingPivot === 100) delete converted.charismaScalingPivot;
        value[key] = converted;
      }
      delete value[legacy];
      changed = true;
    }
    for (const [key, child] of Object.entries(value)) {
      if (typeof child === 'string' && (key === 'tooltip' || key === 'statsTooltip')) {
        const text = child
          .replaceAll('Qi Pool Cost Multiplier is', 'Qi Cost Reduction is')
          .replaceAll('Qi Pool Cost Multiplier: <num>-5%</num>', 'Qi Cost Reduction: <num>5%</num>')
          .replaceAll(
            'Qi Pool Cost Multiplier: <num>100 + 8%</num> per stack to a maximum of <num>+80%</num>',
            'Qi Cost Penalty: <num>8%</num> per stack to a maximum of <num>80%</num>',
          )
          .replaceAll(
            'Stability Cost Multiplier: <num>100 - 8%</num> per stack to a maximum of <num>-80%</num>',
            'Stability Cost Reduction: <num>8%</num> per stack to a maximum of <num>80%</num>',
          )
          .replaceAll(
            'Qi Pool Cost Multiplier: <num>85 - 3%</num> per stack to a maximum of <num>-15%</num>.',
            'Qi Cost Reduction: <num>15%</num> plus <num>3%</num> per stack of <name>Flame Intensity</name>, up to <num>30%</num>.',
          );
        if (text !== child) {
          value[key] = text;
          changed = true;
        }
      } else if (typeof child === 'string' && (key === 'eqn' || key === 'condition')) {
        const expression = child
          .replace(
            /\bpoolCostPercentage\b/g,
            '((100 - qiCostReduction) * (1 + qiCostPenalty / 100))',
          )
          .replace(
            /\bstabilityCostPercentage\b/g,
            '((100 - stabilityCostReduction) * (1 + stabilityCostPenalty / 100))',
          );
        if (expression !== child) {
          value[key] = expression;
          changed = true;
        }
      }
      visit(child);
    }
  };
  visit(root);
  return changed;
};
