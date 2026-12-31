import { configureStore } from '@reduxjs/toolkit';
import { isValidElement, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { rootReducer } from '../../../../store';
import { addItem } from '../../../../store/slices/inventorySlice';
import { updatePlayer } from '../../../../store/slices/playerSlice';
import { setFlags } from '../../../../store/slices/gameDataSlice';
import { itemMap } from '../../../../data/items/items';
import {
  fossilMarrowEyesPill,
  fossilMarrowPills,
} from '../../../../data/items/pills/consumablePills/fossilMarrowPill';
import { ironfleshPill } from '../../../../data/items/pills/consumablePills/temperedMarrowPills';
import { pillarTilePill } from '../../../../data/items/pills/consumablePills/pillarTilePill';
import { hollowSpine } from '../../../../data/mine/vaults/hollowSpine';
import { physicalStatistics } from '../../../../types';
import type { ConsumablePillItem } from '../../../../types/item';
import { flag } from '../../../../util/flag';
import { handleConsumablePillActions } from './pillActions';

const getRenderedText = (node: ReactNode): string => {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(getRenderedText).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return getRenderedText(node.props.children);
  return '';
};

const makeHarness = () => {
  let capturedResult: ReactNode = null;
  const store = configureStore({
    reducer: rootReducer,
    middleware: (defaults) => defaults({ serializableCheck: false, immutableCheck: false }),
  });
  store.dispatch(setFlags({}));
  store.dispatch(updatePlayer({ ...store.getState().player.player, realm: 'coreFormation' }));
  for (const pill of [...fossilMarrowPills, ironfleshPill, pillarTilePill]) {
    store.dispatch(addItem({ name: pill.name, stacks: 4 }));
  }
  const actionFor = (item: ConsumablePillItem, key: string) => {
    const state = store.getState();
    const actionsResult = handleConsumablePillActions({
      item,
      player: state.player.player,
      inventory: state.inventory,
      breakthrough: state.breakthrough,
      flags: state.gameData.flags,
      knownManuals: [],
      dispatch: store.dispatch,
      setResult: (nextResult) => {
        capturedResult = nextResult;
      },
      setClicked: () => {},
      playSfx: () => {},
      usageRestricted: false,
    });
    const action = actionsResult.groups
      .flatMap((group) => group.buttons)
      .find((entry) => entry.key === key);
    if (!action) throw new Error(`Missing ${key} action for ${item.name}`);
    return action;
  };
  const button = (item: ConsumablePillItem) => actionFor(item, 'consume');
  const consume = (pill: ConsumablePillItem) => {
    const action = button(pill);
    expect(action.disabled).toBe(false);
    action.onClick();
  };
  return { store, button, actionFor, consume, getResult: () => capturedResult };
};

describe('Fossil Marrow shared lifetime allowance', () => {
  it.each(['consume', 'consume-to-limit'] as const)(
    'labels derived crit multipliers by mode after %s in Inventory',
    (actionKey) => {
      const { actionFor, getResult } = makeHarness();
      const stacks = actionKey === 'consume' ? 4 : 2;
      actionFor({ ...fossilMarrowEyesPill, stacks }, actionKey).onClick();

      const text = getRenderedText(getResult());
      expect(text).toContain(`Eyes: +${actionKey === 'consume' ? 1 : 2}`);
      expect(text).toContain('Crit Chance');
      expect(text).toContain('Crit Multiplier (Combat)');
      expect(text).toContain('Crit Multiplier (Crafting)');
    },
  );

  it('applies four mixed choices through the real handler, then disables every family member', () => {
    const { store, button, consume } = makeHarness();
    const before = store.getState().player.player.physicalStats;
    const choices = fossilMarrowPills.slice(0, 4);
    for (const pill of choices) consume(pill);
    const after = store.getState().player.player.physicalStats;
    for (const stat of physicalStatistics) {
      expect(after[stat] - before[stat]).toBe(
        choices.reduce((sum, pill) => sum + (pill.physicalStats[stat] ?? 0), 0),
      );
    }
    expect(store.getState().gameData.flags[`${flag('Fossil Marrow')}groupConsumed`]).toBe(4);
    for (const pill of fossilMarrowPills) {
      expect(button(pill).disabled).toBe(true);
      expect(store.getState().inventory.items.find((item) => item.name === pill.name)?.stacks).toBe(
        choices.includes(pill) ? 3 : 4,
      );
    }
    expect(button(ironfleshPill).disabled).toBe(false);
  });

  it.each(fossilMarrowPills)('allows all four points in $name', (pill) => {
    const { store, button, consume } = makeHarness();
    const before = store.getState().player.player.physicalStats;
    for (let index = 0; index < 4; index++) consume(pill);
    for (const stat of physicalStatistics) {
      expect(store.getState().player.player.physicalStats[stat] - before[stat]).toBe(
        4 * (pill.physicalStats[stat] ?? 0),
      );
    }
    for (const option of fossilMarrowPills) expect(button(option).disabled).toBe(true);
    expect(store.getState().inventory.items.some((item) => item.name === pill.name)).toBe(false);
  });

  it('consumes every available copy of a stat pill without exceeding its shared allowance', () => {
    const { store } = makeHarness();
    const pill = fossilMarrowPills[0];
    if (!pill) throw new Error('Missing Fossil Marrow pill');

    store.dispatch(setFlags({ [flag('Fossil Marrow') + 'groupConsumed']: 2 }));
    const before = store.getState().player.player.physicalStats;
    const state = store.getState();
    const actions = handleConsumablePillActions({
      item: { ...pill, stacks: 4 },
      player: state.player.player,
      inventory: state.inventory,
      breakthrough: state.breakthrough,
      flags: state.gameData.flags,
      knownManuals: [],
      dispatch: store.dispatch,
      setResult: () => {},
      setClicked: () => {},
      playSfx: () => {},
      usageRestricted: false,
    }).groups[0]?.buttons;
    const consumeToLimit = actions?.find((action) => action.key === 'consume-to-limit');
    expect(consumeToLimit).toBeDefined();
    consumeToLimit?.onClick();

    const after = store.getState();
    for (const stat of physicalStatistics) {
      expect(after.player.player.physicalStats[stat] - before[stat]).toBe(
        2 * (pill.physicalStats[stat] ?? 0),
      );
    }
    expect(after.gameData.flags[`${flag('Fossil Marrow')}groupConsumed`]).toBe(4);
    expect(after.inventory.items.find((item) => item.name === pill.name)?.stacks).toBe(2);
  });

  it('uses a fixed-effect pill only up to its global effect limit', () => {
    const { store, actionFor, getResult } = makeHarness();
    store.dispatch(
      setFlags({
        bonusTiles: 8,
        [`${flag(pillarTilePill.name)}consumed`]: 0,
      }),
    );
    const consumeToLimit = actionFor({ ...pillarTilePill, stacks: 4 }, 'consume-to-limit');

    consumeToLimit.onClick();

    const state = store.getState();
    expect(state.gameData.flags.bonusTiles).toBe(10);
    expect(state.gameData.flags[`${flag(pillarTilePill.name)}consumed`]).toBe(2);
    expect(state.inventory.items.find((item) => item.name === pillarTilePill.name)?.stacks).toBe(2);
    expect(getRenderedText(getResult())).toContain('Consumed 2 pills');
  });

  it('does not spend the Fossil Marrow allowance when another marrow family is consumed', () => {
    const { store, button, consume } = makeHarness();
    consume(ironfleshPill);
    expect(
      store.getState().gameData.flags[`${flag('Fossil Marrow')}groupConsumed`],
    ).toBeUndefined();
    for (const pill of fossilMarrowPills) expect(button(pill).disabled).toBe(false);
    for (const pill of fossilMarrowPills.slice(0, 4)) consume(pill);
  });

  it('awards four registered pills for each of the six physical stats', () => {
    const chamber = hollowSpine.nodes.find((node) => node.id === 'medicine')?.chamber;
    if (!chamber || chamber.kind !== 'event') throw new Error('Missing medicine event');
    const rewards = chamber.event.flatMap((step) => {
      if (step.kind === 'addItem') return [{ item: step.item, amount: step.amount }];
      if (step.kind === 'addMultipleItem') return step.items;
      return [];
    });
    expect(rewards).toHaveLength(6);
    expect(rewards.reduce((sum, step) => sum + Number(step.amount), 0)).toBe(24);
    for (const pill of fossilMarrowPills) {
      expect(itemMap[pill.name]).toBe(pill);
      expect(rewards.filter((step) => step.item.name === pill.name)).toEqual([
        { item: { name: pill.name }, amount: '4' },
      ]);
    }
    for (const stat of physicalStatistics) {
      expect(fossilMarrowPills.filter((pill) => pill.physicalStats[stat] === 1)).toHaveLength(1);
    }
  });
});
