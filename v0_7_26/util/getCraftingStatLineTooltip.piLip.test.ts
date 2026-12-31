// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { buildCraftingStatLine } from './getCraftingStatLineTooltip';

describe('buildCraftingStatLine for Pi Lip companion buff (issue #10605)', () => {
  it('renders self-scaling stats using the charisma-scaled value', () => {
    const line = buildCraftingStatLine(
      'intensity',
      { value: 0.1, scalesWithCharisma: true, stat: 'intensity' },
      { charismaMultiplier: 1.48, intensity: 100, stacks: 1 },
    );

    expect(line).toContain('+14');
    expect(line).not.toMatch(/\+10%/);
  });

  it('renders flat stat values with the charisma multiplier applied', () => {
    const line = buildCraftingStatLine(
      'control',
      { value: 8, stat: undefined, scalesWithCharisma: true },
      { charismaMultiplier: 1.48, stacks: 1 },
    );

    expect(line).toContain('+11');
  });
});
