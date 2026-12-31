import { describe, expect, it } from 'vitest';
import { ConditionalCycle, StoredStance } from '../types/entity';
import {
  computeStanceGroups,
  indexStanceGroupSnapshot,
  moveStanceBlock,
  snapshotStanceGroups,
} from './stanceGrouping';

const opener = (name: string): StoredStance => ({
  name,
  techniques: [],
  stanceRule: { kind: 'opener', position: 0 },
});

const rotation = (name: string): StoredStance => ({
  name,
  techniques: [],
  stanceRule: { kind: 'rotation', position: 0 },
});

const conditional = (name: string, condition: string): StoredStance => ({
  name,
  techniques: [],
  stanceRule: {
    kind: 'conditional',
    blocks: [{ conditions: [{ condition, check: '<', value: 45 }] }],
    rootOperator: 'AND',
  },
});

describe('computeStanceGroups', () => {
  it('groups an unknown saved rule as unassigned and preserves the following cycle', () => {
    const saved = opener('Fist Flow Opener');
    Object.assign(saved, { stanceRule: { kind: 'first' } });

    const groups = computeStanceGroups([saved, rotation('Build'), rotation('Strike')], []);

    expect(groups).toMatchObject([
      { key: 'unassigned', indices: [0] },
      { key: 'rotation', indices: [1, 2] },
    ]);
  });

  it('preserves the user order instead of collecting rule kinds globally', () => {
    const groups = computeStanceGroups(
      [opener('First'), rotation('Second'), opener('Third'), rotation('Fourth')],
      [],
    );

    expect(groups.map((group) => group.indices)).toEqual([[0], [1], [2], [3]]);
    expect(groups.map((group) => group.key)).toEqual(['opener', 'rotation', 'opener', 'rotation']);
  });

  it('groups only adjacent stances with the same automatic rule group', () => {
    // The first two stances share a condition text and form a per-condition
    // group. The remaining two have distinct conditions, each becomes a
    // single-member per-condition group, and the two adjacent single-member
    // groups merge into the generic 'Conditionals' catch-all.
    const groups = computeStanceGroups(
      [
        conditional('Cloud', 'Gale'),
        conditional('Recast', 'Gale'),
        conditional('Barrier', 'Cloud'),
        conditional('Damage', 'Gale'),
      ],
      [],
    );

    expect(groups.map((group) => group.indices)).toEqual([[0, 1], [2, 3]]);
    expect(groups[0].title.startsWith('Conditional: ')).toBe(true);
    expect(groups[1].title).toBe('Conditionals');
    expect(groups[1].key).toBe('conditional');
  });

  it('only merges single-member conditional groups into the catch-all', () => {
    // Two adjacent stances share a condition and stay as a per-condition
    // group. Two more adjacent conditionals with unique conditions each
    // become single-member groups; because nothing groups them on their
    // own, the catch-all absorbs them.
    const groups = computeStanceGroups(
      [
        conditional('Gale A', 'Gale'),
        conditional('Gale B', 'Gale'),
        conditional('Cloud A', 'Cloud'),
        conditional('Barrier A', 'Barrier'),
      ],
      [],
    );

    expect(groups.map((group) => group.indices)).toEqual([[0, 1], [2, 3]]);
    expect(groups[0].title.startsWith('Conditional: ')).toBe(true);
    expect(groups[1].title).toBe('Conditionals');
  });

  it('splits the generic conditional catch-all when a non-conditional stance interrupts the run', () => {
    const groups = computeStanceGroups(
      [
        conditional('A', 'X'),
        conditional('B', 'Y'),
        rotation('Rotator'),
        conditional('C', 'Z'),
      ],
      [],
    );

    // [0,1] are adjacent single-member conditionals -> one catch-all.
    // [2] breaks the run. [3] is alone on its side -> its own catch-all.
    expect(groups.map((group) => group.indices)).toEqual([[0, 1], [2], [3]]);
    expect(groups[0].key).toBe('conditional');
    expect(groups[2].key).toBe('conditional');
    expect(groups[0].title).toBe('Conditionals');
    expect(groups[2].title).toBe('Conditionals');
    expect(groups[0].id).not.toBe(groups[2].id);
  });

  it('keeps a multi-member per-condition group separate from the catch-all', () => {
    // The two adjacent 'Gale' stances stay grouped by their condition text;
    // a non-conditional breaks the run; the two trailing single-member
    // conditionals become their own catch-all, distinct from the per-condition
    // group on the left.
    const groups = computeStanceGroups(
      [
        conditional('Gale A', 'Gale'),
        conditional('Gale B', 'Gale'),
        rotation('Rotator'),
        conditional('Cloud A', 'Cloud'),
        conditional('Barrier A', 'Barrier'),
      ],
      [],
    );

    expect(groups.map((group) => group.indices)).toEqual([[0, 1], [2], [3, 4]]);
    expect(groups[0].title.startsWith('Conditional: ')).toBe(true);
    expect(groups[1].title).toBe('Cycle');
    expect(groups[2].title).toBe('Conditionals');
  });

  it('exposes a generic Conditional title for the catch-all', () => {
    const groups = computeStanceGroups(
      [conditional('A', 'X'), conditional('B', 'Y')],
      [],
    );

    expect(groups).toHaveLength(1);
    expect(groups[0].key).toBe('conditional');
    expect(groups[0].title).toBe('Conditionals');
  });

  it('uses the declared conditional cycle as the automatic group', () => {
    const cycles: ConditionalCycle[] = [
      { id: 'gale', name: 'Low Gale', position: 0, blocks: [], rootOperator: 'AND' },
    ];
    const stances: StoredStance[] = [
      {
        name: 'Cloud',
        techniques: [],
        stanceRule: { kind: 'conditionalRotation', position: 0, cycleId: 'gale' },
      },
      {
        name: 'Recast',
        techniques: [],
        stanceRule: { kind: 'conditionalRotation', position: 1, cycleId: 'gale' },
      },
    ];

    const groups = computeStanceGroups(stances, cycles);
    expect(groups).toHaveLength(1);
    expect(groups[0].indices).toEqual([0, 1]);
    expect(groups[0].title).toContain('Low Gale');
  });

  it('keeps a group identity when another stance moves across it', () => {
    const before = computeStanceGroups(
      [rotation('Outside'), opener('First'), opener('Second')],
      [],
    );
    const after = computeStanceGroups([opener('First'), opener('Second'), rotation('Outside')], []);

    expect(before.find((group) => group.indices.length === 2)?.id).toBe(
      after.find((group) => group.indices.length === 2)?.id,
    );
  });

  it('freezes membership while the displayed order is previewed', () => {
    const first = opener('First');
    const second = opener('Second');
    const outsider = rotation('Outside');
    const stances = [first, second, outsider];
    const snapshot = snapshotStanceGroups(stances, computeStanceGroups(stances, []));
    const byStance = indexStanceGroupSnapshot(snapshot);

    expect(snapshot).toHaveLength(1);
    expect(byStance.get(first)).toBe(byStance.get(second));
    expect(byStance.get(outsider)).toBeUndefined();

    const preview = [first, outsider, second];
    expect(preview.map((stance) => byStance.get(stance)?.id)).toEqual([
      snapshot[0].id,
      undefined,
      snapshot[0].id,
    ]);
  });
});

describe('moveStanceBlock', () => {
  it('moves a group down as one contiguous chunk', () => {
    const moved = moveStanceBlock(['A', 'B', 'C', 'D', 'E'], 0, 2, 3);
    expect(moved.list).toEqual(['C', 'D', 'A', 'B', 'E']);
    expect(moved.startIndex).toBe(2);
  });

  it('moves a group up as one contiguous chunk', () => {
    const moved = moveStanceBlock(['A', 'B', 'C', 'D', 'E'], 3, 2, 1);
    expect(moved.list).toEqual(['A', 'D', 'E', 'B', 'C']);
    expect(moved.startIndex).toBe(1);
  });

  it('does nothing when hovering within the dragged group', () => {
    const original = ['A', 'B', 'C', 'D'];
    const moved = moveStanceBlock(original, 1, 2, 2);
    expect(moved.list).toBe(original);
    expect(moved.startIndex).toBe(1);
  });
});
