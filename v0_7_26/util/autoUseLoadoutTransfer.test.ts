import { describe, expect, it } from 'vitest';
import { AutoUseItem, AutoUseLoadout } from '../types/entity';
import uuid from 'v4-uuid';
import {
  autoUseLoadoutFileForExport,
  autoUseLoadoutForExport,
  autoUseLoadoutFromImport,
  parseAutoUseLoadoutFile,
  parseExportedAutoUseLoadout,
  planAutoUseImport,
  validateAutoUseImport,
} from './autoUseLoadoutTransfer';

const KNOWN = ['Healing Pill', 'Qi Pill', 'Strength Pill'];

const knownItemLookup = (name: string): boolean => KNOWN.includes(name);

const slot = (
  item: string,
  blocks?: AutoUseItem['blocks'],
  rootOperator?: 'AND' | 'OR',
): AutoUseItem => {
  const out: AutoUseItem = { item };
  if (blocks) {
    out.blocks = blocks;
    out.rootOperator = rootOperator;
  }
  return out;
};

describe('autoUseLoadoutForExport', () => {
  it('strips empty slots and the loadout id', () => {
    const loadout: AutoUseLoadout = {
      id: uuid(),
      name: 'Pills',
      autoName: false,
      slots: [slot('Healing Pill'), { item: undefined }, slot('Qi Pill')],
    };

    const out = autoUseLoadoutForExport(loadout);

    expect(out).toEqual({
      name: 'Pills',
      autoName: false,
      slots: [{ item: 'Healing Pill' }, { item: 'Qi Pill' }],
    });
  });

  it('returns undefined when every slot is empty', () => {
    const loadout: AutoUseLoadout = {
      id: uuid(),
      name: 'Empty',
      slots: [{ item: undefined }, {} as AutoUseItem],
    };
    expect(autoUseLoadoutForExport(loadout)).toBeUndefined();
  });

  it('returns undefined when the loadout itself is missing', () => {
    expect(autoUseLoadoutForExport(undefined)).toBeUndefined();
  });
});

describe('standalone auto-use loadout files', () => {
  it('exports a versioned file and reads its slots and conditions', () => {
    const loadout: AutoUseLoadout = {
      id: uuid(),
      name: 'Pills',
      autoName: false,
      slots: [
        {
          ...slot('Healing Pill', [
            { conditions: [{ condition: 'Health', check: '<', value: 50 }] },
          ]),
          rootOperator: 'AND',
        },
      ],
    };

    const file = autoUseLoadoutFileForExport(loadout);

    expect(file).toEqual({
      format: 'afnm-auto-use-loadout',
      version: 1,
      autoUseLoadout: {
        name: 'Pills',
        autoName: false,
        slots: [
          {
            item: 'Healing Pill',
            blocks: [{ conditions: [{ condition: 'Health', check: '<', value: 50 }] }],
            rootOperator: 'AND',
          },
        ],
      },
    });
    expect(parseAutoUseLoadoutFile(file)).toEqual(file?.autoUseLoadout);
  });

  it('rejects unsupported standalone file formats and versions', () => {
    expect(
      parseAutoUseLoadoutFile({
        format: 'afnm-auto-use-loadout',
        version: 2,
        autoUseLoadout: { name: 'Pills', slots: [slot('Healing Pill')] },
      }),
    ).toBeUndefined();
    expect(
      parseAutoUseLoadoutFile({
        format: 'another-format',
        version: 1,
        autoUseLoadout: { name: 'Pills', slots: [slot('Healing Pill')] },
      }),
    ).toBeUndefined();
  });
});

describe('parseExportedAutoUseLoadout', () => {
  it('parses blocks, rootOperator, and maxCount', () => {
    const parsed = parseExportedAutoUseLoadout({
      name: 'Imported',
      autoName: false,
      slots: [
        {
          item: 'Healing Pill',
          blocks: [
            { conditions: [{ condition: 'Health', check: '<', value: 50 }] },
            { conditions: [{ condition: 'Barrier', check: '==', value: 0 }] },
          ],
          rootOperator: 'OR',
          maxCount: 3,
        },
      ],
    });

    expect(parsed?.slots[0].blocks?.length).toBe(2);
    expect(parsed?.slots[0].rootOperator).toBe('OR');
    expect(parsed?.slots[0].maxCount).toBe(3);
  });

  it('falls back to legacy always-AND conditions', () => {
    const parsed = parseExportedAutoUseLoadout({
      name: 'Legacy',
      slots: [
        {
          item: 'Healing Pill',
          conditions: [{ condition: 'Health', check: '<', value: 50 }],
        },
      ],
    });

    expect(parsed?.slots[0].conditions?.length).toBe(1);
    expect(parsed?.slots[0].blocks).toBeUndefined();
  });

  it('drops malformed slots but keeps the valid ones', () => {
    const parsed = parseExportedAutoUseLoadout({
      name: 'Mixed',
      slots: [
        { item: 'Healing Pill' },
        { item: '' },
        { item: 42 } as unknown,
        null,
        { conditions: 'oops' } as unknown,
      ],
    });

    expect(parsed?.slots.length).toBe(1);
    expect(parsed?.slots[0].item).toBe('Healing Pill');
  });

  it('returns undefined when no slots survive', () => {
    expect(parseExportedAutoUseLoadout({ name: 'Nothing', slots: [] })).toBeUndefined();
    expect(parseExportedAutoUseLoadout('not-an-object')).toBeUndefined();
  });
});

describe('planAutoUseImport', () => {
  it('keeps valid items, marks unknown ones as unresolved, and caps at maxSlots', () => {
    const plan = planAutoUseImport(
      {
        name: 'Pills',
        slots: [
          slot('Healing Pill'),
          slot('Unknown Pill'),
          slot('Qi Pill'),
          slot('Strength Pill'),
        ],
      },
      knownItemLookup,
      2,
    );

    expect(plan.kept.map((s) => s.item)).toEqual(['Healing Pill', 'Qi Pill']);
    expect(plan.overflow.map((s) => s.item)).toEqual(['Strength Pill']);
    expect(plan.unresolved.map((s) => s.item)).toEqual(['Unknown Pill']);
  });

  it('treats a maxSlots of 0 as zero capacity', () => {
    const plan = planAutoUseImport(
      { name: 'Pills', slots: [slot('Healing Pill')] },
      knownItemLookup,
      0,
    );

    expect(plan.kept).toEqual([]);
    expect(plan.overflow.map((s) => s.item)).toEqual(['Healing Pill']);
  });
});

describe('validateAutoUseImport', () => {
  it('reports a fully resolvable plan as strict and applicable', () => {
    const plan = planAutoUseImport(
      { name: 'Pills', slots: [slot('Healing Pill'), slot('Qi Pill')] },
      knownItemLookup,
      4,
    );

    expect(validateAutoUseImport(plan)).toEqual({
      strict: true,
      canApply: true,
      dropped: 0,
    });
  });

  it('flags a missing item so Confirm can be disabled until the player opts out', () => {
    const plan = planAutoUseImport(
      { name: 'Pills', slots: [slot('Healing Pill'), slot('Unknown Pill')] },
      knownItemLookup,
      4,
    );

    const validation = validateAutoUseImport(plan);

    expect(validation.strict).toBe(false);
    expect(validation.canApply).toBe(true);
    expect(validation.dropped).toBe(1);
  });

  it('treats an over-capacity loadout as strict (the items resolve) but reports the drops', () => {
    const plan = planAutoUseImport(
      {
        name: 'Pills',
        slots: [slot('Healing Pill'), slot('Qi Pill'), slot('Strength Pill')],
      },
      knownItemLookup,
      2,
    );

    const validation = validateAutoUseImport(plan);

    expect(validation.strict).toBe(true);
    expect(validation.canApply).toBe(true);
    expect(validation.dropped).toBe(1);
  });

  it('reports nothing applicable when every slot is missing', () => {
    const plan = planAutoUseImport(
      { name: 'Pills', slots: [slot('Unknown Pill A'), slot('Unknown Pill B')] },
      knownItemLookup,
      4,
    );

    const validation = validateAutoUseImport(plan);

    expect(validation.strict).toBe(false);
    expect(validation.canApply).toBe(false);
    expect(validation.dropped).toBe(2);
  });

  it('reports nothing applicable for an empty plan', () => {
    expect(validateAutoUseImport({ kept: [], unresolved: [], overflow: [] })).toEqual({
      strict: true,
      canApply: false,
      dropped: 0,
    });
  });
});

describe('autoUseLoadoutFromImport', () => {
  it('returns a new stored loadout with a fresh id and the import name', () => {
    const out = autoUseLoadoutFromImport(
      { name: 'Imported', autoName: false, slots: [slot('Healing Pill')] },
      [slot('Healing Pill')],
    );

    expect(out.name).toBe('Imported');
    expect(out.autoName).toBe(false);
    expect(out.slots[0].item).toBe('Healing Pill');
    expect(out.id).not.toEqual('');
  });

  it('marks a blank import name as auto', () => {
    const out = autoUseLoadoutFromImport(
      { name: '', slots: [slot('Healing Pill')] },
      [slot('Healing Pill')],
    );

    expect(out.autoName).toBe(true);
  });

  it('clones slots so external mutations do not leak into the loadout', () => {
    const slots = [slot('Healing Pill')];
    const out = autoUseLoadoutFromImport({ name: 'Pills', slots }, slots);

    expect(out.slots[0]).not.toBe(slots[0]);
  });
});
