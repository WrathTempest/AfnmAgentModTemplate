import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { defineGameFlow, listGameFlows, registerGameFlow, runGameFlow } from './gameFlows';
import { registerGameAction } from './gameActions';
import { gameFlowQuerySchema } from '../../shared/gameMcp';
import { shopFlow } from './shopFlow';
import { gardenFlow } from './gardenFlow';
import { unknownItem } from '../data/items/unknownItem';
import { formationFlow } from './formationFlow';
import type { FormationNode } from '../types/formation';
import { autoUseFlow } from './autoUseFlow';

const disposers: (() => void)[] = [];
afterEach(() => {
  disposers.splice(0).forEach((dispose) => dispose());
  vi.restoreAllMocks();
});
function inspect() {
  const list = JSON.parse(listGameFlows(gameFlowQuerySchema.parse({})).text);
  const id = z.string().parse(list.data['0'].id);
  return z
    .object({ id: z.string(), revision: z.string() })
    .parse(JSON.parse(listGameFlows(gameFlowQuerySchema.parse({ id, detail: true })).text));
}

describe('screen flow protocol', () => {
  it('validates dry runs, blocks stale reads and duplicate execution, and respects modal priority', () => {
    vi.spyOn(Date, 'now').mockReturnValue(10000);
    const commit = vi.fn();
    let money = 10;
    disposers.push(
      registerGameFlow(() =>
        defineGameFlow(z.object({ count: z.number().int().positive() }).strict(), {
          name: 'test',
          description: 'Test',
          priority: 1,
          state: { money },
          options: [],
          plan: (input) => ({ summary: input, commit }),
        }),
      ),
    );
    let request = { ...inspect(), input: { count: 2 }, dryRun: true };
    expect(runGameFlow(request).isError).not.toBe(true);
    expect(commit).not.toHaveBeenCalled();
    money--;
    expect(runGameFlow(request).isError).toBe(true);
    request = { ...request, ...inspect() };
    expect(runGameFlow({ ...request, input: { count: -1 } }).isError).toBe(true);
    const closeModal = registerGameAction(() => ({ label: 'Modal', priority: 2, run: () => {} }));
    expect(runGameFlow(request).isError).toBe(true);
    closeModal();
    expect(runGameFlow({ ...request, dryRun: false }).isError).not.toBe(true);
    expect(runGameFlow({ ...request, dryRun: false }).isError).toBe(true);
    expect(commit).toHaveBeenCalledTimes(1);
  });

  it('searches options independently and keeps detail pages within the response budget', () => {
    disposers.push(
      registerGameFlow(() =>
        defineGameFlow(z.object({}), {
          name: 'catalogue',
          description: 'A catalogue',
          priority: 1,
          state: Object.fromEntries(Array.from({ length: 25 }, (_, index) => [String(index), 's'.repeat(900)])),
          options: Array.from({ length: 80 }, (_, index) => ({
            id: index,
            name: `herb ${index}`,
            description: 'x'.repeat(1000),
          })),
          plan: () => ({ summary: {}, commit: () => {} }),
        }),
      ),
    );
    const { id } = inspect();
    const page = listGameFlows(gameFlowQuerySchema.parse({ id, detail: true, limit: 25 }));
    expect(page.text.length).toBeLessThanOrEqual(12000);
    const data = JSON.parse(page.text);
    expect(data.stateNextOffset).toBeGreaterThan(0);
    const remaining = listGameFlows(gameFlowQuerySchema.parse({ id, target: 'state', offset: data.stateNextOffset }));
    expect(JSON.parse(remaining.text).page.data[String(data.stateNextOffset)]).toBe('s'.repeat(900));
    expect(data.options.nextOffset).toBeGreaterThan(0);
    expect(data.options.nextOffset).toBeLessThan(25);
    const found = JSON.parse(
      listGameFlows(gameFlowQuerySchema.parse({ id, query: 'herb 79' })).text,
    );
    expect(found.options.total).toBe(1);
    expect(found.options.data['0'].id).toBe(79);
  });
});

describe('domain plans', () => {
  it('validates complete auto-use rules, including item-specific conditions and enum values', () => {
    const commit = vi.fn();
    const item = { ...unknownItem, name: 'Pill', stacks: 2 };
    const flow = autoUseFlow({
      name: 'auto-use',
      current: undefined,
      maxSlots: 2,
      items: [item],
      conditions: ['HP', 'Harmony'],
      itemConditions: () => ['HP', 'Harmony'],
      values: (key) => (key === 'Harmony' ? [{ value: 1, label: 'Forge' }] : undefined),
      commit,
    });
    const slot = {
      item: 'Pill',
      blocks: [{ conditions: [{ condition: 'HP', check: '<', value: 50 }] }],
      maxCount: 2,
    };
    expect(() => flow.plan({ name: 'Plan', slots: [slot, slot, slot] })).toThrow('slots');
    expect(() => flow.plan({ name: 'Plan', slots: [slot, { ...slot, item: 'Missing' }] })).toThrow(
      'unavailable',
    );
    expect(() =>
      flow.plan({
        name: 'Plan',
        slots: [
          { ...slot, blocks: [{ conditions: [{ condition: 'Harmony', check: '==', value: 99 }] }] },
        ],
      }),
    ).toThrow('listed');
    expect(commit).not.toHaveBeenCalled();
    flow.plan({ name: 'Plan', slots: [slot] }).commit();
    expect(commit).toHaveBeenCalledWith('Plan', [{ ...slot, rootOperator: 'AND' }]);
  });
  it('validates formation cell and pool limits and simulates a plan without modifying fixed nodes', () => {
    const commit = vi.fn();
    const source: FormationNode = {
      id: 'source1',
      displayName: 'Source',
      description: '',
      gridSymbol: 's',
      renderer: null,
      complexity: 'basicRouting',
      output: { mode: 'flat', left: 0, right: 1, top: 0, bottom: 0 },
    };
    const target: FormationNode = {
      id: 'absorberAll1',
      displayName: 'Target',
      description: '',
      gridSymbol: 'a1',
      renderer: null,
      complexity: 'basicRouting',
      inputs: { left: 1 },
      anyInputSuffices: true,
    };
    const nodes: Record<string, FormationNode> = { [source.id]: source, [target.id]: target };
    const locked = { nodeId: source.id, x: 0, y: 0, rotation: 0, locked: true };
    const flow = formationFlow({
      puzzle: {
        flagPrefix: 'test',
        displayName: 'Test',
        cells: [
          { id: '0-0', x: 0, y: 0 },
          { id: '1-0', x: 1, y: 0 },
          { id: '2-0', x: 2, y: 0 },
        ],
        pool: { nodes: [], glyphs: [{ nodeId: target.id, count: 1 }] },
        winCondition: [{ glyph: 'a1', minActivated: 1 }],
      },
      placements: [locked],
      getNode: (id) => nodes[id],
      busy: false,
      commit,
    });
    const placement = { nodeId: target.id, x: 1, y: 0, rotation: 0 };
    expect(() => flow.plan({ placements: [{ ...placement, x: 0 }] })).toThrow('locked');
    expect(() => flow.plan({ placements: [placement, { ...placement, x: 2 }] })).toThrow(
      'Insufficient',
    );
    const plan = flow.plan({ placements: [placement] });
    expect(plan.summary).toMatchObject({ solved: true });
    expect(commit).not.toHaveBeenCalled();
    plan.commit();
    expect(commit).toHaveBeenCalledWith([placement]);
    expect(locked).toMatchObject({ locked: true, x: 0, y: 0 });
  });
  it('prices complete baskets, rejects invalid final entries without payment, and handles bundles', () => {
    const purchase = vi.fn();
    const item = { ...unknownItem, name: 'Herb', stacks: 8 };
    const config = {
      mode: 'buy',
      currency: 'stones',
      balance: 20,
      cartOccupied: false,
      options: [
        {
          id: 'herb',
          name: 'Herb',
          kind: 'material',
          realm: 'mundane',
          rarity: 'mundane',
          quantity: 8,
          maxQuantity: 8,
          unitCost: 4,
          bundle: false,
        },
      ],
      item: () => item,
      purchase,
    };
    const flow = shopFlow(config);
    disposers.push(registerGameFlow(() => flow));
    disposers.push(registerGameAction(() => ({ label: 'Market', priority: 0, run: () => {} })));
    expect(inspect().id).toBeTruthy();
    expect(() =>
      flow.plan({
        items: [
          { id: 'herb', quantity: 2 },
          { id: 'missing', quantity: 1 },
        ],
        maxTotalCost: 20,
      }),
    ).toThrow();
    expect(() => flow.plan({ items: [{ id: 'herb', quantity: 6 }], maxTotalCost: 100 })).toThrow(
      'currency',
    );
    expect(() => flow.plan({ items: [{ id: 'herb', quantity: 2 }], maxTotalCost: 7 })).toThrow(
      'maxTotalCost',
    );
    expect(purchase).not.toHaveBeenCalled();
    flow.plan({ items: [{ id: 'herb', quantity: 2 }], maxTotalCost: 8 }).commit();
    expect(purchase).toHaveBeenCalledWith([{ ...item, stacks: 2 }], { Herb: 8 }, 8);
    const bundle = shopFlow({ ...config, options: [{ ...config.options[0], bundle: true }] });
    expect(() => bundle.plan({ items: [{ id: 'herb', quantity: 2 }], maxTotalCost: 20 })).toThrow(
      'bundle',
    );
    bundle.plan({ items: [{ id: 'herb', quantity: 8 }], maxTotalCost: 4 }).commit();
    expect(purchase).toHaveBeenLastCalledWith([item], { Herb: 4 }, 4);
  });

  it('validates entire garden plans before changing cells and protects growing crops', () => {
    const commit = vi.fn();
    const config = {
      location: 'garden',
      busy: false,
      devices: [],
      commit,
      grid: [
        { x: 0, y: 0, crop: undefined },
        { x: 1, y: 0, crop: undefined },
      ],
      crops: [
        {
          id: 'grass',
          reference: { itemName: 'Grass', realm: z.literal('mundane').parse('mundane') },
          growthDays: 3,
          yield: 1,
        },
      ],
    };
    const flow = gardenFlow(config);
    expect(() =>
      flow.plan({
        placements: [
          { x: 0, y: 0, kind: 'crop', id: 'grass' },
          { x: 9, y: 0, kind: 'clear' },
        ],
      }),
    ).toThrow('Locked');
    expect(commit).not.toHaveBeenCalled();
    expect(config.grid[0].crop).toBeUndefined();
    flow.plan({ placements: [{ x: 0, y: 0, kind: 'crop', id: 'grass' }] }).commit();
    expect(commit).toHaveBeenCalledWith(
      [
        {
          x: 0,
          y: 0,
          device: undefined,
          crop: {
            cropRef: config.crops[0].reference,
            growthDays: 0,
            infusionCount: 0,
            isValid: true,
          },
        },
        config.grid[1],
      ],
      [],
      [],
    );
    const occupied = gardenFlow({
      ...config,
      grid: [
        {
          x: 0,
          y: 0,
          crop: {
            cropRef: config.crops[0].reference,
            growthDays: 2,
            infusionCount: 0,
            isValid: true,
          },
        },
      ],
    });
    expect(() => occupied.plan({ placements: [{ x: 0, y: 0, kind: 'clear' }] })).toThrow(
      'occupied',
    );
  });
});

it('retrieves omitted flow state, schema, deep option effects and long strings', () => {
  const description = 'x'.repeat(3500);
  disposers.push(
    registerGameFlow(() =>
      defineGameFlow(z.object({ choice: z.string() }), {
        name: 'large',
        description: 'Large',
        priority: 0,
        state: { rows: Array.from({ length: 80 }, (_, id) => ({ id, description })) },
        options: [{ id: 'a' }],
        optionDetails: () => ({ effects: { nested: { description } } }),
        plan: () => ({ summary: {}, commit: () => {} }),
      }),
    ),
  );
  const { id } = inspect();
  const read = (query: Record<string, unknown>) =>
    JSON.parse(listGameFlows(gameFlowQuerySchema.parse({ id, ...query })).text);
  const page = read({ target: 'state', path: ['rows'], offset: 70, limit: 10 });
  expect(page.page.total).toBe(80);
  expect(page.page.data['70'].id).toBe(70);
  expect(read({ target: 'schema', path: ['properties', 'choice'] }).page.data.type).toBe('string');
  let text = '';
  let offset = 0;
  do {
    const part = read({ optionId: 'a', path: ['effects', 'nested', 'description'], offset }).page;
    text += part.data;
    offset = part.nextOffset;
  } while (offset !== null);
  expect(text).toBe(description);
});
