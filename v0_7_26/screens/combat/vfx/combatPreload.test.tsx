// @vitest-environment jsdom
import React, { type PropsWithChildren } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SfxManagerContext } from '../../../components/audio/AudioManagerContext';
import { VfxContext } from '../../../components/contexts/vfx/vfxContext';
import type { Buff } from '../../../types/buff';
import type { Technique } from '../../../types/technique';
import type { TechniqueVfx, VfxSprite } from '../../../types/vfx';
import { fistIdentity } from '../../../data/vfx/identities/fist';
import { huiren } from '../../../data/monsters/lifeFlourishing/huiren';
import { combatPreloadContent, type CombatPreloadState } from './combatPreloadPlan';
import { combatPreloadTasks, runCombatPreload } from './combatPreload';
import { useCombatPreload } from './useCombatPreload';
import { selectTechniqueVfx } from './techniqueVfx';
import playerReducer from '../../../store/slices/playerSlice';
import * as knownTechniques from '../../../util/techniqueFromKnown';
import { waitTechnique } from '../../../data/techniques/none/waitTechnique';
import { qiPunch } from '../../../data/techniques/none/newGame';
import { eternalHeavens } from '../../../data/techniques/celestial/6/eternalHeavens';
import { celestialCombatImages } from '../../../util/celestialCombatImage';

const sprite = (name: string): VfxSprite => ({
  name,
  image: name + '.png',
  kind: 'projectile',
  columns: 1,
  rows: 1,
  frames: 1,
});
function technique(name: string): Technique {
  const definition: TechniqueVfx = {
    name,
    audio: { name, release: [], impact: [{ name, file: name + '.ogg', volume: 1 }], support: [] },
    attack: [0, 1].map((index) => ({
      name: name + index,
      delivery: 'arc-volley',
      material: sprite(name + index),
      impact: { ...sprite('impact'), kind: 'burst' },
      charge: 0.1,
      travel: 0.3,
      hold: 0.2,
      duration: 1,
      width: 10,
      count: 1,
    })),
    support: [],
  };
  return {
    name,
    icon: '',
    type: 'fist',
    effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
    vfx: [definition],
  };
}
const opening = technique('opening');
const later = technique('later');
const state = (): CombatPreloadState => ({
  player: undefined,
  playerState: {
    image: '',
    buffs: [],
    artefacts: [],
    stance: { name: 'Opening', techniques: [opening] },
    stances: [{ name: 'Later', techniques: [later] }],
  },
  enemyState: undefined,
  enemies: [],
  allPhases: [],
});
function deferred() {
  let resolve: () => void = () => {};
  const promise = new Promise<void>((ready) => {
    resolve = ready;
  });
  return { promise, resolve };
}

describe('combat preparation', () => {
  it('leaves unused celestial combinations unloaded when a technique can grant Eternal light', () => {
    const data = state();
    if (!data.playerState) throw new Error('Missing fixture actor');
    data.playerState.stance = { name: 'Celestial', techniques: [eternalHeavens] };
    const content = combatPreloadContent(data, [], true);
    expect(
      Object.values(celestialCombatImages)
        .flat()
        .some((image) => !content.images.includes(image)),
    ).toBe(true);
  });

  it('reuses resolved combat stances instead of rebuilding stored loadouts for preloading', () => {
    const data = state();
    data.player = {
      ...playerReducer(undefined, { type: 'test' }).player,
      stances: [{ name: 'Later', techniques: [qiPunch.name] }],
      knownTechniques: [{ name: qiPunch.name }],
    };
    const resolve = vi.spyOn(knownTechniques, 'techniqueFromKnown');
    try {
      const content = combatPreloadContent(data, [], false);
      expect(content.techniques).toContain(later);
      expect(resolve).not.toHaveBeenCalled();
      if (!data.playerState) throw new Error('Missing fixture actor');
      data.playerState.stance = { name: 'Waiting', techniques: [waitTechnique] };
      expect(combatPreloadContent(data, [], true).techniques).toContain(later);
      expect(resolve).not.toHaveBeenCalled();
      // Legacy/deferred snapshots without resolved stances keep the stored fallback.
      data.playerState.stances = [];
      expect(
        combatPreloadContent(data, [], false).techniques.some((t) => t.name === qiPunch.name),
      ).toBe(true);
      expect(resolve).toHaveBeenCalled();
    } finally {
      resolve.mockRestore();
    }
  });

  it('collects the opening stance and linked cyclic/deferred buffs without loading later stances or phases', () => {
    const parent: Buff = { name: 'parent', icon: '', stacks: 1, canStack: true, stats: undefined };
    const child: Buff = {
      name: 'child',
      icon: '',
      stacks: 1,
      canStack: true,
      stats: undefined,
      onRoundEffects: [
        { kind: 'defer', effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }] },
      ],
    };
    parent.onCombatStartEffects = [
      { kind: 'buffSelf', buff: child, amount: { value: 1, stat: undefined } },
    ];
    child.onStackGainEffects = [
      { kind: 'buffSelf', buff: parent, amount: { value: 1, stat: undefined } },
    ];
    const data = state();
    if (!data.playerState) throw new Error('Missing fixture actor');
    data.playerState.buffs = [parent];
    data.enemies = [
      { ...huiren, stances: [{ name: 'Phase', techniques: [technique('future phase')] }] },
    ];
    const names = combatPreloadContent(data, [], true).techniques.map((entry) => entry.name);
    expect(names).toContain('opening');
    expect(names).toContain('child');
    expect(names).not.toContain('later');
    expect(names).not.toContain('future phase');
    const all = combatPreloadContent(data, [], false).techniques.map((entry) => entry.name);
    expect(all).toContain('later');
    expect(all).toContain('future phase');
  });

  it('decodes selected opening art and leaves future and triggered sheets to their actual releases', async () => {
    const content = { techniques: [opening], images: [], sounds: [] };
    const prepare = vi.fn(async () => {});
    const first = await combatPreloadTasks(content, 'medium', true, prepare);
    const all = await combatPreloadTasks(content, 'medium', false, prepare);
    const chosen = selectTechniqueVfx({ technique: opening, attack: true })[0].action.material;
    expect(first.tasks.some((task) => task.name === chosen?.image)).toBe(true);
    expect(first.tasks.filter((task) => /^opening\d\.png$/.test(task.name))).toHaveLength(1);
    expect(all.tasks.some((task) => task.name.endsWith('.png'))).toBe(false);
    const triggered = await combatPreloadTasks(
      { ...content, dynamicTechniques: [opening] },
      'medium',
      true,
      prepare,
    );
    expect(triggered.tasks.some((task) => task.name.endsWith('.png'))).toBe(false);
    const definition = opening.vfx?.[0];
    if (!definition) throw new Error('Missing VFX fixture');
    const withIdentity = { ...opening, vfx: [{ ...definition, identity: fistIdentity }] };
    const high = await combatPreloadTasks(
      { ...content, techniques: [withIdentity] },
      'high',
      true,
      prepare,
    );
    expect(high.tasks.some((task) => task.name === fistIdentity.layers[0].sprite.image)).toBe(true);
    expect(first.tasks.some((task) => task.name === fistIdentity.layers[0].sprite.image)).toBe(
      false,
    );
  });

  it('loads later dependencies while opening assets stall, without exposing a combat gate', async () => {
    const first = deferred();
    const background = deferred();
    const requests: string[] = [];
    const release = vi.fn();
    const prepareSfx = vi.fn(async (files: readonly string[]) => {
      requests.push(...files);
      if (files.includes('opening.ogg')) await first.promise;
      if (files.includes('later.ogg')) await background.promise;
    });
    function Wrapper({ children }: PropsWithChildren) {
      return (
        <SfxManagerContext.Provider
          value={{ playSfx: () => {}, prepareSfx, retainSfx: () => release }}
        >
          <VfxContext.Provider
            value={{
              quality: 'off',
              setQuality: () => {},
              accessibilityMode: false,
              setAccessibilityMode: () => {},
            }}
          >
            {children}
          </VfxContext.Provider>
        </SfxManagerContext.Provider>
      );
    }
    const data = state();
    const view = renderHook(() => useCombatPreload(data, []), { wrapper: Wrapper });
    await waitFor(() => expect(requests).toContain('opening.ogg'));
    await waitFor(() => expect(requests).toContain('later.ogg'));
    expect(view.result.current).toBeUndefined();
    view.unmount();
    expect(release).toHaveBeenCalledTimes(1);
    await act(async () => {
      first.resolve();
      background.resolve();
    });
  });

  it('bounds background work and keeps other tasks moving past one stalled asset', async () => {
    const stalled = deferred();
    const calls: string[] = [];
    let active = 0;
    let maximum = 0;
    const tasks = ['slow', 'fast1', 'fast2'].map((name) => ({
      name,
      load: async () => {
        calls.push(name);
        maximum = Math.max(maximum, ++active);
        if (name === 'slow') await stalled.promise;
        active--;
      },
    }));
    const controller = new AbortController();
    const done = runCombatPreload(tasks, 2, controller.signal);
    await waitFor(() => expect(calls).toContain('fast2'));
    expect(maximum).toBe(2);
    stalled.resolve();
    expect(await done).toEqual([]);
  });
});
