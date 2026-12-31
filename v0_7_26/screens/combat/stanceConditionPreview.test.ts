import { describe, expect, it } from 'vitest';
import type { ConditionalCycle, RuleBlocks, StoredStance } from '../../types/entity';
import { getStanceConditionPreviewText } from './stanceConditionPreview';

const conditionBlocks: RuleBlocks = {
  blocks: [{ conditions: [{ condition: 'Round', check: '>', value: 2 }] }],
  rootOperator: 'AND' as const,
};

describe('stance rule preview', () => {
  it('formats a stance conditional for display in combat', () => {
    const stance: StoredStance = {
      name: 'Later stance',
      techniques: [],
      stanceRule: { kind: 'conditional', ...conditionBlocks, maxCount: 2 },
    };

    expect(getStanceConditionPreviewText(stance, [])).toBe(
      'Conditional: When Round is greater than 2 (Max per combat: 2)',
    );
  });

  it('shows the position, name, condition and limit for the assigned conditional cycle', () => {
    const stance: StoredStance = {
      name: 'Cycle stance',
      techniques: [],
      stanceRule: { kind: 'conditionalRotation', position: 1, cycleId: 'cycle-1' },
    };
    const cycles: ConditionalCycle[] = [
      { id: 'cycle-1', name: 'Low health', position: 0, ...conditionBlocks, maxCount: 3 },
    ];

    expect(getStanceConditionPreviewText(stance, cycles)).toBe(
      'Conditional Cycle: Position 2 (Low health). Conditional: When Round is greater than 2 (Max per combat: 3)',
    );
  });

  it('shows the opener order', () => {
    const stance: StoredStance = {
      name: 'First stance',
      techniques: [],
      stanceRule: { kind: 'opener', position: 0 },
    };

    expect(getStanceConditionPreviewText(stance, [])).toBe('Opener: Do First');
  });

  it('shows the rotation position', () => {
    const stance: StoredStance = {
      name: 'Rotation stance',
      techniques: [],
      stanceRule: { kind: 'rotation', position: 2 },
    };

    expect(getStanceConditionPreviewText(stance, [])).toBe('Cycle: Position 3');
  });

  it('shows the rule position even when its conditional cycle is missing', () => {
    const stance: StoredStance = {
      name: 'Cycle stance',
      techniques: [],
      stanceRule: { kind: 'conditionalRotation', position: 1, cycleId: 'missing' },
    };

    expect(getStanceConditionPreviewText(stance, [])).toBe('Conditional Cycle: Position 2');
  });

  it('hides the preview when a stance has no rule', () => {
    const stance: StoredStance = { name: 'Manual stance', techniques: [] };

    expect(getStanceConditionPreviewText(stance, [])).toBeUndefined();
  });
});
