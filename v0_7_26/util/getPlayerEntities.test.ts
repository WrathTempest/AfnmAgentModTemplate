import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest';
import { enhancedReducer, rootReducer } from '../store';
import { modHooksRegistry } from '../mod/modHooks';
import * as combatBuilders from './createPlayerCombatEntity';
import { createPlayerCombatEntityGetters } from './getPlayerCombatEntity';
import * as craftingBuilders from './createPlayerCraftingEntity';
import { createPlayerCraftingEntityGetters } from './getPlayerCraftingEntity';
import { invalidatePlayerEntityCaches } from './playerEntityCacheRevision';
import { setDebugImmortal } from './debugImmortal';
import { setGlobalLanguage, setGlobalTranslations } from './translation';
import { getVariablesFromEntity } from './getVariablesFromEntity';
import { withCombatBuffs } from './withCombatBuffs';
import type { Buff } from '../types/buff';

const makeInputs = () => {
  const state = rootReducer(undefined, { type: '@@INIT' });
  return { player: state.player.player, breakthrough: state.breakthrough };
};
const extraBuff: Buff = {
  name: 'Preview test',
  icon: '',
  stacks: 1,
  canStack: false,
  stats: { power: { value: 10, stat: undefined } },
};

afterEach(() => {
  setDebugImmortal(false);
  setGlobalLanguage('en');
  setGlobalTranslations({});
  vi.restoreAllMocks();
});

describe('provider-owned entity previews', () => {
  it('exposes only zero-argument getters and builds the captured player lazily once', () => {
    const { player, breakthrough } = makeInputs();
    const combat = vi.spyOn(combatBuilders, 'createPlayerCombatTooltipEntity');
    const crafting = vi.spyOn(craftingBuilders, 'createPlayerCraftingEntity');
    const { getPlayerCombatEntity: getCombat } = createPlayerCombatEntityGetters(
      player,
      breakthrough,
    );
    const { getPlayerCraftingEntity: getCraft } = createPlayerCraftingEntityGetters(
      player,
      breakthrough,
    );
    expectTypeOf(getCombat).parameters.toEqualTypeOf<[]>();
    expectTypeOf(getCraft).parameters.toEqualTypeOf<[]>();
    expect(combat).not.toHaveBeenCalled();
    expect(crafting).not.toHaveBeenCalled();
    const entity = getCombat();
    const craft = getCraft();
    expect(getCombat()).toBe(entity);
    expect(getCraft()).toBe(craft);
    expect(combat).toHaveBeenCalledExactlyOnceWith(player, breakthrough);
    expect(crafting).toHaveBeenCalledExactlyOnceWith(player, breakthrough);
    expect(entity.stats).toEqual(
      combatBuilders.createPlayerCombatEntity(player, breakthrough).stats,
    );
    expect(craft).toEqual(craftingBuilders.createPlayerCraftingEntity(player, breakthrough));
  });

  it('keeps different provider snapshots independent without retaining an input-keyed cache', () => {
    const { player, breakthrough } = makeInputs();
    const first = createPlayerCombatEntityGetters(player, breakthrough);
    const second = createPlayerCombatEntityGetters({ ...player, hp: 1 }, breakthrough);
    const entity = first.getPlayerCombatEntity();
    expect(second.getPlayerCombatEntity()).not.toBe(entity);
    expect(second.getPlayerCombatEntity().stats.hp).toBe(1);
    expect(first.getPlayerCombatEntity()).toBe(entity);
  });

  it('invalidates lazily for non-Redux debug, translation and catalog changes', () => {
    const { player, breakthrough } = makeInputs();
    const { getPlayerCombatEntity: get } = createPlayerCombatEntityGetters(player, breakthrough);
    const { getPlayerCraftingEntity: craft } = createPlayerCraftingEntityGetters(
      player,
      breakthrough,
    );
    const original = get();
    const originalCraft = craft();
    setDebugImmortal(true);
    const immortal = get();
    expect(immortal).not.toBe(original);
    expect(immortal.buffs.some((buff) => buff.name === 'Immortal (Debug)')).toBe(true);
    setGlobalLanguage('fr');
    expect(get()).not.toBe(immortal);
    expect(craft()).not.toBe(originalCraft);
    const translated = craft();
    setGlobalTranslations({});
    expect(craft()).not.toBe(translated);
    const before = get();
    invalidatePlayerEntityCaches();
    expect(get()).not.toBe(before);
  });

  it('observes catalog changes even if a mod drops its Redux action', () => {
    const state = enhancedReducer(undefined, { type: '@@INIT' });
    const { getPlayerCombatEntity: get } = createPlayerCombatEntityGetters(
      state.player.player,
      state.breakthrough,
    );
    const before = get();
    const unregister = modHooksRegistry.registerOnReduxActionPayload(() => null);
    try {
      expect(enhancedReducer(state, { type: 'cache/drop' })).toBe(state);
      expect(get()).not.toBe(before);
    } finally {
      unregister();
    }
  });

  it('preserves stateful mod hooks, including mutable default crafting flags', () => {
    const { player, breakthrough } = makeInputs();
    const { getPlayerCombatEntity: get } = createPlayerCombatEntityGetters(player, breakthrough);
    const { getPlayerCraftingEntity: craft } = createPlayerCraftingEntityGetters(
      player,
      breakthrough,
    );
    const original = get();
    let power = 1;
    const unregister = modHooksRegistry.registerOnCreatePlayerCombatEntity((_player, entity) => {
      entity.stats.power = power++;
      return entity;
    });
    try {
      expect(get().stats.power).toBe(1);
      expect(get().stats.power).toBe(2);
    } finally {
      unregister();
    }
    expect(get()).not.toBe(original);
    let intensity = 1;
    const unregisterCraft = modHooksRegistry.registerOnCreatePlayerCraftingEntity(
      (_player, entity, _breakthrough, _characters, flags) => {
        expect(flags.hookMutation).toBeUndefined();
        flags.hookMutation = 1;
        entity.stats.intensity = intensity++;
        return entity;
      },
    );
    try {
      expect(craft().stats.intensity).toBe(1);
      expect(craft().stats.intensity).toBe(2);
    } finally {
      unregisterCraft();
    }
  });

  it('keeps local preview effects and mutable runtime entities out of the shared baseline', () => {
    const { player, breakthrough } = makeInputs();
    const { getPlayerCombatEntity: get } = createPlayerCombatEntityGetters(player, breakthrough);
    const base = get();
    const basePower = getVariablesFromEntity(base).get('power') ?? 0;
    const augmented = withCombatBuffs(base, [extraBuff]);
    expect(withCombatBuffs(base, [])).toBe(base);
    expect(base.buffs).not.toContain(extraBuff);
    expect(getVariablesFromEntity(augmented).get('power')).toBe(basePower + 10);
    expect(getVariablesFromEntity(base).get('power')).toBe(basePower);
    const runtime = combatBuilders.createPlayerCombatEntity(player, breakthrough);
    runtime.buffs.push(extraBuff);
    runtime.stats.hp = -1;
    expect(get()).toBe(base);
    expect(base.stats.hp).not.toBe(-1);
    expect(base.buffs).not.toContain(extraBuff);
  });
});
