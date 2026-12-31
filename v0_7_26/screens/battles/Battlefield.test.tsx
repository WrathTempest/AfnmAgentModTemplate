// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { BattleArt } from '../../types/battleArt';
import type { BattleUnitDefinition } from '../../types/battle';
import type { BattleSnapshot, BattleStart } from '../../types/battleSimulation';
import { initialBattleCamera } from '../../battle/camera';
import { BattleRenderer } from '../../battle/renderer';
import { CombatBattlefield, PreparationBattlefield } from './Battlefield';
import { SfxManagerContext } from '../../components/audio/AudioManagerContext';
import { nativeVfx } from '../../data/vfx/techniques/native';
import { combatHit } from '../../data/audio/combat/hit';
import { soundEffectMap } from '../../data/audio/soundEffects';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import type { VfxQuality } from '../../components/contexts/vfx/vfxContext';
import type { SfxSequenceEntry } from '../../types/combatAudio';
const { dispatch } = vi.hoisted(() => ({ dispatch: vi.fn() }));
vi.mock('react-redux', () => ({ useDispatch: () => dispatch }));
vi.mock('../../battle/content', () => ({ canPlaceBattleUnit: () => true }));
vi.mock('../../battle/renderer', () => ({
  BattleRenderer: class {
    draw = vi.fn();
    resetScene = vi.fn();
  },
}));
function fixture() {
  const art: BattleArt = {
    name: 'wait',
    icon: '',
    type: 'martial',
    school: 'fist',
    role: 'striker',
    targetting: {
      target: 'enemy',
      range: 'far',
      count: 1,
      selection: 'closest',
    },
    castTime: 1,
    cooldown: 1,
    effects: [],
  };
  const unit: BattleUnitDefinition = {
    name: 'unit',
    image: {},
    realm: 'qiCondensation',
    primarySchool: 'fist',
    stats: { maxhp: 1000, power: 100, maxbarrier: 600, speed: 2 },
    arts: { martial: art },
  };
  const initial: BattleStart = {
    seed: 42,
    encounter: {
      name: 'test',
      description: '',
      background: '',
      width: 20,
      depth: 8,
      capacity: 1,
      deploymentArea: { x: 0, y: 0, width: 9, depth: 8 },
      enemies: [{ unit: 'enemy', position: { x: 12, y: 4 } }],
    },
    roster: [
      {
        id: 'ally',
        sourceId: 'ally',
        source: 'sectMember',
        unit,
        availability: 'available',
        knownArts: ['wait'],
        unlockedSlots: ['martial'],
      },
    ],
    formation: {
      name: '',
      treasures: [],
      units: [{ rosterUnitId: 'ally', position: { x: 4, y: 4 } }],
    },
    enemies: { enemy: unit },
  };
  return {
    id: 'battle',
    renderer: new BattleRenderer(),
    initial,
    catalogue: { arts: { wait: art }, buffs: {}, enemies: initial.enemies },
    cameraState: { current: initialBattleCamera() },
    paused: true,
    speed: 1,
    withdraw: 0,
    onFrame: vi.fn<(snapshot: BattleSnapshot) => void>(),
    onSelect: vi.fn(),
    onError: vi.fn(),
    onPause: vi.fn(),
  };
}
describe('battlefield state ownership', () => {
  let now = 0;
  let sequence = 0;
  const requests = new Map<number, FrameRequestCallback>();
  const frames = (count: number, elapsed = 100) => {
    act(() => {
      for (let frame = 0; frame < count; frame++) {
        now += elapsed;
        for (const [id, callback] of [...requests]) {
          requests.delete(id);
          callback(now);
        }
      }
    });
  };
  beforeEach(() => {
    now = 0;
    sequence = 0;
    requests.clear();
    dispatch.mockClear();
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      requests.set(++sequence, callback);
      return sequence;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => requests.delete(id));
  });
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });
  it('paints both phases before the next animation frame using the same renderer', () => {
    const props = fixture();
    const view = render(
      <PreparationBattlefield
        renderer={props.renderer}
        cameraState={props.cameraState}
        encounter={props.initial.encounter}
        roster={props.initial.roster}
        formation={props.initial.formation}
        catalogue={props.catalogue}
        onSelect={vi.fn()}
        onEnemySelect={vi.fn()}
        onFormation={vi.fn()}
        onError={props.onError}
      />,
    );
    expect(props.renderer.draw).toHaveBeenCalledTimes(1);
    expect(props.renderer.draw).toHaveBeenLastCalledWith(
      view.container.querySelector('canvas'),
      expect.objectContaining({ preparation: true }),
      expect.any(Number),
    );
    view.rerender(<CombatBattlefield {...props} paused={false} />);
    expect(props.renderer.draw).toHaveBeenCalledTimes(2);
    expect(props.renderer.draw).toHaveBeenLastCalledWith(
      view.container.querySelector('canvas'),
      expect.objectContaining({
        preparation: false,
        camera: props.cameraState.current,
      }),
      0,
    );
    expect(props.renderer.resetScene).toHaveBeenCalledTimes(2);
    expect(requests.size).toBe(1);
    frames(3);
    expect(props.onFrame.mock.lastCall?.[0].tick).toBeGreaterThan(0);
  });
  it('does not dispatch or publish snapshots repeatedly while paused or on unmount', () => {
    const props = fixture();
    const view = render(<CombatBattlefield {...props} />);
    expect(props.onFrame).toHaveBeenCalledTimes(1);
    frames(50);
    expect(props.onFrame).toHaveBeenCalledTimes(1);
    expect(dispatch).not.toHaveBeenCalled();
    act(() => document.dispatchEvent(new Event('visibilitychange')));
    expect(dispatch).not.toHaveBeenCalled();
    view.unmount();
    expect(dispatch).not.toHaveBeenCalled();
    expect(requests.size).toBe(0);
  });
  it('updates lighting when VFX quality changes without restarting battle playback', () => {
    const props = fixture();
    const battlefield = (quality: VfxQuality) => (
      <VfxContext.Provider value={{
        quality, setQuality: vi.fn(), accessibilityMode: false, setAccessibilityMode: vi.fn(),
      }}>
        <CombatBattlefield {...props} paused={false} />
      </VfxContext.Provider>
    );
    const view = render(battlefield('high'));
    frames(5);
    const runningTime = vi.mocked(props.renderer.draw).mock.lastCall?.[1].time ?? 0;
    expect(runningTime).toBeGreaterThan(0);
    expect(vi.mocked(props.renderer.draw).mock.lastCall?.[1].lighting).toBe(true);
    for (const quality of ['medium', 'low', 'off', 'high'] satisfies VfxQuality[]) {
      view.rerender(battlefield(quality));
      frames(1);
      const frame = vi.mocked(props.renderer.draw).mock.lastCall?.[1];
      expect(frame?.lighting).toBe(quality === 'high');
      expect(frame?.time).toBeGreaterThanOrEqual(runningTime);
    }
    expect(props.renderer.resetScene).toHaveBeenCalledTimes(1);
  });
  it.each([0.5, 1, 8])('keeps cosmetic time independent of pause at speed %s', (speed) => {
    now = 1000;
    const props = fixture();
    const view = render(<CombatBattlefield {...props} speed={speed} paused={false} />);
    frames(5);
    expect(props.renderer.draw).toHaveBeenLastCalledWith(
      view.container.querySelector('canvas'),
      expect.objectContaining({ time: expect.any(Number) }),
      1.5,
    );
    const runningFrame = vi.mocked(props.renderer.draw).mock.lastCall?.[1];
    expect(runningFrame?.time).toBeGreaterThan(0);
    view.rerender(<CombatBattlefield {...props} speed={speed} />);
    frames(5);
    expect(props.renderer.draw).toHaveBeenLastCalledWith(
      view.container.querySelector('canvas'),
      expect.objectContaining({ time: runningFrame?.time }),
      2,
    );
    view.rerender(<CombatBattlefield {...props} speed={speed * 2} paused={false} />);
    frames(5);
    expect(props.renderer.draw).toHaveBeenLastCalledWith(
      view.container.querySelector('canvas'),
      expect.objectContaining({ time: expect.any(Number) }),
      2.5,
    );
    expect(vi.mocked(props.renderer.draw).mock.lastCall?.[1].time).toBeGreaterThan(
      runningFrame?.time ?? 0,
    );
  });
  it('continues when the first animation timestamp precedes the initial paint', () => {
    now = 1000;
    vi.mocked(performance.now).mockReturnValueOnce(1005);
    const props = fixture();
    render(<CombatBattlefield {...props} paused={false} />);
    frames(1, 1);
    frames(5);
    expect(props.onError).not.toHaveBeenCalled();
    expect(props.onPause).not.toHaveBeenCalled();
    expect(props.onFrame.mock.lastCall?.[0].tick).toBeGreaterThan(0);
  });
  it('keeps running state local through pause and speed changes, then settles withdrawal once', () => {
    const props = fixture();
    const view = render(<CombatBattlefield {...props} paused={false} />);
    frames(30);
    const running = props.onFrame.mock.lastCall?.[0];
    expect(running?.tick).toBeGreaterThan(0);
    expect(dispatch).not.toHaveBeenCalled();
    view.rerender(<CombatBattlefield {...props} speed={8} />);
    const published = props.onFrame.mock.calls.length;
    const paused = props.onFrame.mock.lastCall?.[0];
    frames(30);
    expect(props.onFrame).toHaveBeenCalledTimes(published);
    expect(paused?.tick).toBe(running?.tick);
    expect(dispatch).not.toHaveBeenCalled();
    view.rerender(<CombatBattlefield {...props} withdraw={1} />);
    expect(dispatch).toHaveBeenCalledTimes(1);
    frames(30);
    view.unmount();
    expect(dispatch).toHaveBeenCalledTimes(1);
  });
  it.each([1, 8])('plays battle VFX, impacts and death once at %ix, and stops on exit', (speed) => {
    const props = fixture();
    const art = props.initial.roster[0].unit.arts.martial;
    art.vfx = [
      {
        ...nativeVfx,
        attack: nativeVfx.attack.map((action) => ({
          ...action,
          audio: undefined,
        })),
        audio: {
          name: 'test',
          release: [{ name: 'cast', file: 'cast.ogg', volume: 1 }],
          impact: [
            {
              name: 'impact',
              file: 'impact.ogg',
              volume: 1,
              tail: { file: 'decay.ogg', delay: 0.2 },
            },
          ],
          support: [],
        },
      },
    ];
    art.effects = [
      {
        kind: 'damage',
        damageType: 'normal',
        amount: { value: 10000, stat: undefined },
      },
    ];
    props.initial.encounter.enemies[0].position.x = 8;
    const playSfxSequence = vi.fn<(entries: readonly SfxSequenceEntry[]) => void>();
    const release = vi.fn();
    const audio = {
      playSfx: vi.fn(),
      playSfxSequence,
      preloadSfx: vi.fn(),
      retainSfx: vi.fn(() => release),
      stopCombatSfx: vi.fn(),
    };
    const view = render(
      <SfxManagerContext.Provider value={audio}>
        <CombatBattlefield {...props} paused={false} speed={speed} />
      </SfxManagerContext.Provider>,
    );
    expect(audio.preloadSfx).toHaveBeenCalledWith(
      expect.arrayContaining([
        'cast.ogg',
        'impact.ogg',
        'decay.ogg',
        combatHit.file,
        soundEffectMap.Death.file,
      ]),
    );
    frames(40);
    const entries = playSfxSequence.mock.calls.flatMap(([sequence]) => sequence);
    expect(entries.filter((entry) => entry.file === 'cast.ogg')).toHaveLength(2);
    expect(entries.filter((entry) => entry.file === 'impact.ogg')).toHaveLength(1);
    expect(entries.filter((entry) => entry.file === combatHit.file)).toHaveLength(1);
    expect(entries.filter((entry) => entry.file === soundEffectMap.Death.file)).toHaveLength(1);
    expect(entries.every((entry) => entry.options?.bus === 'combat')).toBe(true);
    expect(
      entries
        .filter((entry) => entry.options?.playbackRate)
        .every((entry) => (entry.options?.playbackRate ?? 0) < 1.2),
    ).toBe(true);
    const calls = playSfxSequence.mock.calls.length;
    view.rerender(
      <SfxManagerContext.Provider value={audio}>
        <CombatBattlefield {...props} speed={speed * 2} />
      </SfxManagerContext.Provider>,
    );
    frames(20);
    expect(playSfxSequence).toHaveBeenCalledTimes(calls);
    const saved = props.onFrame.mock.lastCall?.[0];
    expect(saved?.result).toBeDefined();
    view.unmount();
    expect(audio.stopCombatSfx).toHaveBeenCalledOnce();
    expect(release).toHaveBeenCalledOnce();
    if (!saved?.result) throw new Error('Missing battle result');
    render(
      <SfxManagerContext.Provider value={audio}>
        <CombatBattlefield {...props} result={saved.result} paused={false} />
      </SfxManagerContext.Provider>,
    );
    frames(20);
    expect(playSfxSequence).toHaveBeenCalledTimes(calls);
  });
  it('plays one restoration cue for combined support effects and respects pause and resume', () => {
    const props = fixture();
    const art = props.initial.roster[0].unit.arts.martial;
    art.targetting = { target: 'self' };
    art.castTime = 0.1;
    art.cooldown = 10;
    art.effects = [
      {
        kind: 'damageSelf',
        amount: { value: 50, stat: undefined },
        damageType: 'true',
      },
      { kind: 'heal', amount: { value: 25, stat: undefined } },
      {
        kind: 'createBuff',
        buff: {
          canStack: false,
          name: 'Synthetic Modifier 1',
          icon: '',
          duration: { value: 2, stat: undefined },
          stats: {
            power: { value: 10, stat: undefined },
          },
        },
        amount: { value: 1, stat: undefined },
      },
    ];
    art.vfx = [
      {
        ...nativeVfx,
        support: nativeVfx.support.map((action) => ({
          ...action,
          audio: undefined,
        })),
        audio: {
          name: 'support',
          release: [],
          impact: [],
          support: [{ name: 'buff', file: 'buff.ogg', volume: 1 }],
          restore: [{ name: 'heal', file: 'heal.ogg', volume: 1 }],
        },
      },
    ];
    const playSfx = vi.fn();
    const audio = { playSfx };
    const view = render(
      <SfxManagerContext.Provider value={audio}>
        <CombatBattlefield {...props} paused={false} />
      </SfxManagerContext.Provider>,
    );
    frames(5);
    expect(playSfx).toHaveBeenCalledTimes(2);
    expect(playSfx.mock.calls.every(([file]) => file === 'heal.ogg')).toBe(true);
    view.rerender(
      <SfxManagerContext.Provider value={audio}>
        <CombatBattlefield {...props} speed={8} />
      </SfxManagerContext.Provider>,
    );
    frames(20);
    expect(playSfx).toHaveBeenCalledTimes(2);
    view.rerender(
      <SfxManagerContext.Provider value={audio}>
        <CombatBattlefield {...props} paused={false} speed={8} />
      </SfxManagerContext.Provider>,
    );
    frames(20);
    expect(playSfx).toHaveBeenCalledTimes(4);
  });
});
