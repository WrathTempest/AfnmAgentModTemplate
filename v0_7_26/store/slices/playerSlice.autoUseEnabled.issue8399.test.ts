import { describe, it, expect } from 'vitest';
import reducer, { setAutoUseEnabled, setCraftingAutoUseEnabled } from './playerSlice';
import { PlayerState } from '../../types/reduxState';

const baseState = (): PlayerState => reducer(undefined, { type: '@@INIT' });

describe('playerSlice setAutoUseEnabled', () => {
  it('flips autoUseEnabled from default true to false', () => {
    const initial = baseState();
    expect(initial.player.autoUseEnabled).toBe(true);

    const next = reducer(initial, setAutoUseEnabled(false));
    expect(next.player.autoUseEnabled).toBe(false);
  });

  it('flips autoUseEnabled back from false to true', () => {
    const disabled = reducer(baseState(), setAutoUseEnabled(false));
    expect(disabled.player.autoUseEnabled).toBe(false);

    const reenabled = reducer(disabled, setAutoUseEnabled(true));
    expect(reenabled.player.autoUseEnabled).toBe(true);
  });

  it('leaves other player state untouched', () => {
    const initial = baseState();
    const beforeRealm = initial.player.realm;

    const next = reducer(initial, setAutoUseEnabled(false));

    expect(next.player.realm).toBe(beforeRealm);
    expect(next.player.currentAutoUseLoadout).toEqual(initial.player.currentAutoUseLoadout);
    expect(next.player.knownTechniques).toBe(initial.player.knownTechniques);
  });
});

describe('playerSlice setCraftingAutoUseEnabled', () => {
  it('flips craftingAutoUseEnabled from default true to false and back', () => {
    const initial = baseState();
    expect(initial.player.craftingAutoUseEnabled).toBe(true);

    const disabled = reducer(initial, setCraftingAutoUseEnabled(false));
    expect(disabled.player.craftingAutoUseEnabled).toBe(false);

    const reenabled = reducer(disabled, setCraftingAutoUseEnabled(true));
    expect(reenabled.player.craftingAutoUseEnabled).toBe(true);
  });

  it('is independent of the combat auto-use toggle', () => {
    const craftingOff = reducer(baseState(), setCraftingAutoUseEnabled(false));
    expect(craftingOff.player.autoUseEnabled).toBe(true);

    const combatOff = reducer(craftingOff, setAutoUseEnabled(false));
    expect(combatOff.player.craftingAutoUseEnabled).toBe(false);
    expect(combatOff.player.autoUseEnabled).toBe(false);
  });
});
