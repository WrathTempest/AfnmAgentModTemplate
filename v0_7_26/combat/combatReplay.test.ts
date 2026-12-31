import { combatLogMessages, visitCombatLogFields } from './replayLog';
import * as combatActions from './combatActions';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { healingPills } from '../data/items/pills/combatPills/healingPill';
import { modHooksRegistry } from '../mod/modHooks';
import {
  getModCombatState,
  registerCombatStateSetter,
  setCombatState,
  updateCurrentCombatState,
} from '../mod/combatStateRegistry';
import playerReducer from '../store/slices/playerSlice';
import type { Buff } from '../types/buff';
import type { CombatLogEntry, CombatStateSnapshot, CurrentCombatState } from '../types/combat';
import type { CombatState } from '../types/reduxState';
import type { EnemyEntity } from '../types/entity';
import type { Technique } from '../types/technique';
import { createEnemyCombatEntity } from '../util/createEnemyCombatEntity';
import { mutateCombatEntity } from '../util/mutateCombatEntity';
import { captureArenaScene, collectArenaReleases } from '../screens/combat/presentation/scene';
import { advanceRoundBurst, beginRound, initCombat } from './combatActions';
import { CombatReplay } from './combatReplay';
import { withCombatSeed } from './combatReplayInputs';
import { getNextMessageId } from './utils';
import { evalExpNoFloor, setExpressionRandomSource } from '../util/evalExpNoFloor';
import { consumeAutoUseItems } from './consumeAutoUseItems';
import { tr, trPlural } from '../util/translation';

const strike: Technique = {
  name: 'Strike',
  icon: '',
  type: 'fist',
  effects: [{ kind: 'damage', damageType: 'true', amount: { value: 1e9, stat: undefined } }],
};

const opponent: EnemyEntity = {
  name: 'Opponent',
  image: 'opponent.png',
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'medium',
  stances: [{ name: 'Attack', techniques: [strike] }],
  stanceRotation: [{ kind: 'single', stance: 'Attack' }],
  rotationOverrides: [],
  drops: [],
};

function combatPayload(enemies = [opponent]) {
  return {
    player: playerReducer(undefined, { type: '@@init' }).player,
    playerState: { ...createEnemyCombatEntity(opponent, {}), entityType: 'Player' },
    enemyState: createEnemyCombatEntity(enemies[0], {}),
    enemies,
    breakthrough: undefined,
    background: '',
    screenEffect: 'dust',
  } satisfies CombatState;
}

function fight(enemies = [opponent]) {
  const initial = initCombat(combatPayload(enemies), {}, []);
  if (!initial.playerState) throw new Error('Missing player');
  initial.playerState.stance = {
    name: 'Gamble',
    techniques: [
      {
        ...strike,
        effects: strike.effects.map((effect) => ({
          ...effect,
          condition: { kind: 'chance', percentage: 50 },
        })),
      },
    ],
  };
  return initial;
}

function visibleState(state: CurrentCombatState, seenMessages = new Set<number>()) {
  // Instant combat can leave messages queued until the whole round is committed.
  // A viewer should emit each floating number at the step that produced it.
  const messages = [state.playerState, state.enemyState].map((actor) =>
    actor?.messages.filter(({ id }) => {
      if (seenMessages.has(id)) return false;
      seenMessages.add(id);
      return true;
    }),
  );
  return structuredClone({
    round: state.roundNum,
    queue: state.roundState?.roundQueue,
    hp: [state.playerState?.stats.hp, state.enemyState?.stats.hp],
    stances: [state.playerState?.stance, state.enemyState?.stance],
    animations: [state.playerState?.animations, state.enemyState?.animations],
    effects: [state.playerState?.vfxCues, state.enemyState?.vfxCues],
    messages,
    outcome: state.combatState,
    defeatReason: state.defeatReason,
    kills: state.kills,
    qi: state.qi,
    loot: state.loot,
  });
}

describe('combat replay', () => {
  it('streams the same actions and outcomes with recording disabled and retains no history', () => {
    const initial = fight();
    function simulate(recording: boolean) {
      const replay = new CombatReplay(undefined, 123, recording);
      const rows: string[] = [];
      replay.liveLog.subscribe((row, index) => {
        expect(index).toBe(rows.length);
        rows.push(row.path);
      });
      const state = structuredClone(initial);
      replay.capture(state);
      const visible: boolean[] = [];
      const end = replay.advanceBurst(replay.begin(state), () => visible.push(replay.lastStepVisible));
      replay.capture(end);
      replay.recordAutoUsePreview([]);
      return { rows, visible, end, replay };
    }
    const recorded = simulate(true);
    const live = simulate(false);
    expect(recorded.rows.length).toBeGreaterThan(0);
    expect(live.rows).toEqual(recorded.rows);
    expect(live.visible).toEqual(recorded.visible);
    expect(live.end.playerState?.stats).toEqual(recorded.end.playerState?.stats);
    expect(live.end.combatState).toBe(recorded.end.combatState);
    expect(live.replay.liveLog.length).toBe(0);
    expect(live.replay.length).toBe(0);
    expect(live.replay.getTimeline()).toEqual({ frames: [], rounds: [] });
    expect(() => live.replay.getFrame(0)).toThrow(RangeError);
  });

  it('reads both old and recent action messages without simulation', () => {
    const state = fight();
    const replay = new CombatReplay(state, 123);
    const round = replay.begin(state);
    const first = replay.liveLog.length;
    const end = replay.advanceBurst(round);
    const beforeEviction = structuredClone(replay.liveLog.slice(first));
    expect(beforeEviction.length).toBeGreaterThan(0);
    end.combatLog = Array.from({ length: 1000 }, (_, i) => ({
      path: 'external',
      entity: 'System',
      message: String(i),
    }));
    replay.capture(end);
    const resolve = vi.spyOn(combatActions, 'resolveRoundStep');
    try {
      expect(replay.liveLog.at(-1000)?.message).toBe('0');
      expect(replay.liveLog.at(-1)?.message).toBe('999');
      expect(resolve).not.toHaveBeenCalled();
      expect(structuredClone(replay.liveLog.slice(first, first + beforeEviction.length))).toEqual(
        beforeEviction,
      );
      expect(resolve).not.toHaveBeenCalled();
      expect(replay.liveLog.at(-1)?.message).toBe('999');
    } finally {
      resolve.mockRestore();
    }
  });

  it('retains the original mod messages without rerunning the hook', () => {
    const round = beginRound(fight());
    const replay = new CombatReplay(round, 123);
    const hook = vi.fn<Parameters<typeof modHooksRegistry.registerOnCombatAfterStep>[0]>(
      (_step, state) => {
        const roll = Math.random();
        for (let i = 0; i <= 1000; i++) {
          state.combatLog.push({ path: 'mod', entity: 'System', message: `${roll}/${i}` });
        }
        return state;
      },
    );
    const remove = modHooksRegistry.registerOnCombatAfterStep(hook);
    let result: CurrentCombatState;
    try {
      result = replay.advance(round);
    } finally {
      remove();
    }
    const first = result.combatLog.find((entry) => entry.path === 'mod');
    expect(first).toBeDefined();
    hook.mockClear();
    expect(replay.liveLog.at(-1000)?.path).toBe('mod');
    expect(hook).not.toHaveBeenCalled();
    expect(replay.liveLog.at(-1001)).toEqual(first);
    expect(hook).not.toHaveBeenCalled();
  });

  it('finishes an instant round when its last queued step is cancelled', () => {
    const initial = fight();
    const replay = new CombatReplay(initial);
    const round = replay.begin(initial);
    if (!round.roundState) throw new Error('Round did not start');
    round.roundState.roundQueue = [{ kind: 'end' }];
    const unregister = modHooksRegistry.registerOnCombatBeforeStep(() => ({
      cancel: true,
      logMessage: 'Step cancelled',
    }));
    onTestFinished(unregister);

    const result = replay.advanceBurst(round);
    expect(result.roundState).toBeUndefined();
    expect(result.roundNum).toBe(round.roundNum + 1);
    expect(replay.begin(result).roundState?.roundQueue.length).toBeGreaterThan(0);
  });

  it('keeps captured log messages, effect counts and health independent of later edits', () => {
    const initial = fight();
    const counts = { hits: 2 };
    const message = tr('{result}', { result: trPlural('hits', 'hit', 'hits', counts) });
    const effects = { source: 'Strike', buffsCreated: { Guard: 1 } };
    const meta = { techniqueName: 'Strike' };
    const state = { player: { hp: 20, maxHp: 30, barrier: 0 } };
    initial.combatLog = [{ entity: 'Player', path: 'strike', message, effects, meta, state }];
    const expected = structuredClone(initial.combatLog);
    const history = new CombatReplay(initial);
    counts.hits = 5;
    effects.buffsCreated.Guard = 0;
    meta.techniqueName = 'Changed';
    state.player.hp = 1;
    expect(history.getLog(0)).toEqual(expected);
  });

  it('exposes plain detached rows when replay messages were packed', () => {
    const initial = fight();
    const variables = { value: 42 };
    const message = tr('Value {value}', variables);
    initial.combatLog = [
      {
        path: 'combat',
        entity: 'Player',
        partyId: undefined,
        message,
        effects: undefined,
        meta: undefined,
        state: undefined,
      },
    ];
    initial.combatLog = Array<CombatLogEntry>(512).fill(initial.combatLog[0]);
    const expected = structuredClone(initial.combatLog);
    const replay = new CombatReplay(initial);
    variables.value++;
    expect(structuredClone(replay.getDisplayLog(0))).toStrictEqual(expected);
    const log = replay.getLog(0);
    expect(log).toStrictEqual(expected);
    expect(replay.getFrame(0).combatLog).toStrictEqual(expected);
    log[0].message = 'modified';
    expect(replay.getLog(0)).toStrictEqual(expected);
  });

  it('preserves nested paths and effect values across round and page boundaries', () => {
    const initial = fight();
    const entries: CombatLogEntry[] = [];
    for (let i = 0; i < 12000; i++) {
      const root = 'combat.round.' + Math.floor(i / 300) + '.technique.' + i;
      for (const path of [root, root + '.buff', root + '.buff.??']) {
        entries.push({
          path, entity: 'Player', partyId: undefined, message: 'Hit',
          effects: { source: 'Strike', buffsCreated: { Guard: i % 2 } },
          meta: undefined, state: undefined,
        });
      }
    }
    initial.combatLog = entries;
    const replay = new CombatReplay(initial);
    for (let i = entries.length - 1; i >= 0; i -= 31) {
      expect(replay.liveLog.at(i)).toStrictEqual(entries[i]);
    }
  });

  it('preserves party snapshots and custom layouts when source objects change between actions', () => {
    const combat = fight();
    const member = { hp: 27, maxHp: 50, barrier: -0, partyId: 'ally' };
    const health: CombatStateSnapshot = { playerParty: [member], enemyParty: [] };
    const entry: CombatLogEntry = {
      path: 'combat.buff', entity: 'PlayerParty', partyId: 'ally', message: 'Tick',
      effects: { source: 'Guard', buffsCreated: { Guard: 2 } },
      meta: { resolvedHit: -0, damageTarget: 'PlayerParty', lethalHit: undefined }, state: health,
    };
    combat.combatLog = Array<CombatLogEntry>(1100).fill(entry);
    const expected = structuredClone(entry);
    const replay = new CombatReplay(combat);
    member.hp = 12;
    const custom = { ...entry, state: { enemy: undefined, playerParty: [{ ...member, stance: 'Guard' }] } };
    const next = { ...entry, effects: { source: 'Guard', damage: 8, healing: 2 } };
    combat.combatLog = [next, custom, { ...next, state: undefined }, next];
    replay.capture(combat);
    const expectedNext = structuredClone(combat.combatLog);
    member.hp = 1;
    next.effects.damage = 0;
    custom.state.playerParty[0].stance = 'Changed';
    for (const i of [0, 1023, 1024, 1099]) expect(replay.liveLog.at(i)).toStrictEqual(expected);
    expect(replay.liveLog.slice(1100)).toStrictEqual(expectedNext);
  });

  it('reads mixed ordinary and packed rows across page boundaries', () => {
    const initial = fight();
    initial.combatLog = [{ path: 'opening', entity: 'System', message: 'Opening' }];
    const replay = new CombatReplay(initial);
    const entries = Array.from({ length: 2600 }, (_, i): CombatLogEntry => ({
      path: i % 17 ? `combat.round.${Math.floor(i / 800)}.trigger.${i % 31}` : `trigger.${i % 31}`,
      entity: i % 3 ? 'PlayerParty' : 'Enemy',
      partyId: i % 3 ? 'party' + i : undefined,
      message:
        i % 13 === 0
          ? trPlural('n', 'hit', 'hits', { n: i })
          : i % 7 === 0
            ? 'Shared'
            : tr('Value {n}', { n: i }),
      effects: i % 11 === 0 ? { source: 'Strike', healing: i } : undefined,
      meta: i % 17 === 0 ? { techniqueName: 'Strike' } : undefined,
      state: i % 2 ? { player: { hp: i, maxHp: 3000, barrier: 0 } } : undefined,
    }));
    initial.combatLog = entries;
    replay.capture(initial);
    const expected: CombatLogEntry[] = [
      { path: 'opening', entity: 'System', message: 'Opening' },
      ...entries,
    ];
    expect(structuredClone(replay.liveLog.slice())).toStrictEqual(expected);
    for (const [start, end] of [
      [0, 1000],
      [1000, 2000],
      [2000, 3000],
    ]) {
      expect(combatLogMessages(replay.liveLog, start, end)).toStrictEqual(
        expected.slice(start, end).map((entry) => entry.message),
      );
    }
    expect(structuredClone(replay.liveLog.slice(-1600, -1200))).toStrictEqual(
      expected.slice(-1600, -1200),
    );
    expect(replay.liveLog.at(-1)?.path).toBe(entries.at(-1)?.path);
    expect(replay.liveLog.at(expected.length)).toBeUndefined();
    const fields: unknown[] = [];
    visitCombatLogFields(replay.liveLog, 0, (entity, effects, meta, state, index, path) => {
      fields.push([index, path, entity, effects, meta, state]);
    });
    expect(fields).toEqual(
      expected.map((e, i) => [i, e.path, e.entity, e.effects, e.meta, e.state]),
    );
  });

  it('shows each opening buff resolving before round one with its original log entries', () => {
    const payload = combatPayload();
    const openingBuff = (name: string, damage: number): Buff => ({
      name,
      canStack: false,
      icon: '',
      stacks: 1,
      stats: undefined,
      onCombatStartEffects: [
        { kind: 'damageSelf', damageType: 'true', amount: { value: damage, stat: undefined } },
      ],
    });
    payload.playerState.buffs.push(openingBuff('Opening cost', 13));
    payload.enemyState.buffs.push(openingBuff('Opening wound', 29));
    const replay = new CombatReplay();
    const final = initCombat(payload, {}, [], replay.capture);
    replay.capture(final);
    expect(replay.length).toBe(3);
    const frames = [0, 1, 2].map((index) => replay.getFrame(index));
    const startingPlayerHp = payload.playerState.stats.hp;
    const startingEnemyHp = payload.enemyState.stats.hp;
    expect(
      frames.map(({ playerState, enemyState }) => [playerState?.stats.hp, enemyState?.stats.hp]),
    ).toEqual([
      [startingPlayerHp, startingEnemyHp],
      [startingPlayerHp - 13, startingEnemyHp],
      [startingPlayerHp - 13, startingEnemyHp - 29],
    ]);
    expect(
      frames.map((frame) => frame.combatLog.some(({ path }) => path.includes('damageSelf'))),
    ).toEqual([false, true, true]);
    expect(frames.flatMap((frame) => frame.combatLog)).toEqual(final.combatLog);
    expect(replay.getLog(2)).toEqual(final.combatLog);
    replay.capture(beginRound(final));
    expect(replay.getTimeline()).toEqual({
      frames: [0, 1, 2, 3],
      rounds: [{ round: 1, position: 3 }],
    });
  });

  it.each([false, true])(
    'marks each ready round and steps to its first action (mods: %s)',
    (hasMods) => {
      const idle = {
        ...opponent,
        stances: [{ name: 'Wait', techniques: [{ ...strike, name: 'Wait', effects: [] }] }],
        stanceRotation: [{ kind: 'single', stance: 'Wait' }],
      } satisfies EnemyEntity;
      let state = fight([idle]);
      if (!state.playerState) throw new Error('Missing fighter');
      state.playerState.stance = idle.stances[0];
      const replay = new CombatReplay(state);
      if (hasMods) onTestFinished(modHooksRegistry.registerOnCombatAfterStep(() => null));
      const starts: number[] = [];
      const actions: number[] = [];
      for (let i = 0; i < 2; i++) {
        starts.push(replay.length);
        state = replay.begin(state);
        while (state.roundState) {
          const next = state.roundState.roundQueue[0].kind;
          const index = replay.length;
          state = replay.advance(state);
          if (next === 'player' || next === 'enemy') actions.push(index);
        }
      }
      const { frames, rounds } = replay.getTimeline();
      expect(rounds.map(({ round }) => round)).toEqual([1, 2]);
      expect(rounds[0].position).toBe(0);
      expect(rounds.map(({ position }) => frames[position])).toEqual(starts);
      expect(rounds.map(({ position }) => frames[position + 1])).toEqual(
        starts.map((start) => actions.find((index) => index > start)),
      );
      expect(frames).toEqual(
        Array.from({ length: replay.length }, (_, i) => i).filter(
          (i) =>
            starts.includes(i) ||
            actions.includes(i) ||
            replay.getFrame(i).combatLog.some((entry) => entry.meta?.roundEnd),
        ),
      );
    },
  );

  it('replays the original callback in a silent slot without duplicating its live API write', () => {
    const round = beginRound(fight());
    const replay = new CombatReplay(round);
    const setter = vi.fn((state: CurrentCombatState) => replay.capture(state));
    const releaseSetter = registerCombatStateSetter(setter);
    const callback = vi.fn<Parameters<typeof modHooksRegistry.registerOnCombatAfterStep>[0]>(
      (_step, state) => {
        state.gameFlags.testPhase = Math.random();
        setCombatState(state);
        return state;
      },
    );
    const unregister = modHooksRegistry.registerOnCombatAfterStep(callback);
    try {
      const next = replay.advance(round);
      unregister();
      expect(replay.getTimeline().frames).toEqual([0, 1]);
      expect(replay.getFrame(1).gameFlags.testPhase).toBe(next.gameFlags.testPhase);
      expect(callback).toHaveBeenCalledTimes(2);
      expect(setter).toHaveBeenCalledOnce();
      expect(replay.length).toBe(2);
    } finally {
      unregister();
      releaseSetter();
    }
  });

  it.each(['buff', 'clamp'])(
    'keeps a round-start slot that changes health through a %s',
    (source) => {
      const round = beginRound(fight());
      if (!round.playerState) throw new Error('Missing fighter');
      mutateCombatEntity(round.playerState, (actor) => {
        if (source === 'clamp') {
          actor.stats.hp = actor.stats.maxhp * 2;
        } else {
          actor.buffs.push({
            name: 'Opening wound',
            icon: '',
            canStack: false,
            stats: undefined,
            stacks: 1,
            onRoundStartEffects: [
              { kind: 'damageSelf', damageType: 'true', amount: { value: 13, stat: undefined } },
            ],
          });
        }
      });
      const replay = new CombatReplay(round);
      const after = replay.advance(round);
      expect(after.playerState?.stats.hp).toBeLessThan(round.playerState.stats.hp);
      expect(replay.getTimeline().frames).toEqual([0, 1]);
    },
  );

  it.each([
    { roll: 0.25, outcome: 'victory' },
    { roll: 0.75, outcome: 'defeat' },
  ])(
    'seeks to each resolved step of an instant $outcome without rolling again',
    ({ roll, outcome }) => {
      const initial = fight();
      const replay = new CombatReplay(initial);
      const seenMessages = new Set<number>();
      const expected = [visibleState(initial, seenMessages)];
      const log = [...initial.combatLog];
      const logEnds = [log.length];
      initial.combatLog = [];
      const round = beginRound(initial);
      let recordedLogs = 0;
      const record = (step: CurrentCombatState) => {
        expected.push(visibleState(step, seenMessages));
        log.push(...step.combatLog.slice(recordedLogs));
        logEnds.push(log.length);
        recordedLogs = step.combatLog.length;
      };
      replay.capture(round);
      record(round);
      const random = vi.spyOn(Math, 'random').mockReturnValue(roll);
      try {
        const result = advanceRoundBurst(
          round,
          (step) => {
            record(step);
            collectArenaReleases(step, captureArenaScene(step, 1));
          },
          undefined,
          replay.advance,
        );
        expect(result.combatState).toBe(outcome);
        expect(log.some((entry) => (entry.effects?.damage ?? 0) > 0)).toBe(true);
        expect(replay.length).toBe(expected.length);
        random.mockClear();
        random.mockImplementation(() => {
          throw new Error('Playback rolled a new outcome');
        });
        for (let i = replay.length - 1; i >= 0; i--) {
          const frame = replay.getFrame(i);
          expect(visibleState(frame)).toEqual(expected[i]);
          expect(frame.combatLog).toEqual(log.slice(logEnds[i - 1] ?? 0, logEnds[i]));
          expect(replay.getLog(i)).toEqual(log.slice(0, logEnds[i]));
          collectArenaReleases(frame, captureArenaScene(frame, 1));
          expect(visibleState(replay.getFrame(i))).toEqual(expected[i]);
        }
        expect(random).not.toHaveBeenCalled();
      } finally {
        random.mockRestore();
      }
    },
  );

  it('replays phase changes and the arrival of the next horde member in a manual fight', () => {
    const idle = {
      ...opponent,
      stances: [{ name: 'Attack', techniques: [{ ...strike, name: 'Wait', effects: [] }] }],
    };
    const secondForm = { ...idle, name: 'Second form', image: 'second-form.png' };
    const reserve = { ...idle, name: 'Reserve', image: 'reserve.png' };
    let state = fight([{ ...idle, phases: [secondForm] }, reserve]);
    const replay = new CombatReplay(state);
    state.combatLog = [];
    const publish = (next: CurrentCombatState) => {
      replay.capture(next);
      next.combatLog = [];
      return next;
    };
    for (let i = 0; i < 3 && !state.combatState; i++) {
      if (!state.playerState) throw new Error('Missing fighter');
      state.playerState.stance = { name: 'Attack', techniques: [strike, strike] };
      state = publish(beginRound(state));
      while (state.roundState) {
        state = replay.advance(state);
        state.combatLog = [];
      }
    }
    expect(state.combatState).toBe('victory');
    const frames = Array.from({ length: replay.length }, (_, i) => replay.getFrame(i));
    const changed = frames.findIndex((frame) => frame.currentPhase === 1);
    const arrived = frames.findIndex((frame) => frame.enemies.length === 1);
    expect(changed).toBeGreaterThan(0);
    expect(arrived).toBeGreaterThan(changed);
    const sceneAt = (index: number) => {
      const scene = captureArenaScene(frames[index], 2);
      return scene.actors.find(({ id }) => id === scene.enemy);
    };
    expect(sceneAt(0)?.portraits.idle.image).toBe(opponent.image);
    expect(sceneAt(changed)?.portraits.idle.image).toBe(secondForm.image);
    expect(sceneAt(changed)?.id).toBe(sceneAt(0)?.id);
    expect(sceneAt(arrived)?.portraits.idle.image).toBe(reserve.image);
    expect(sceneAt(arrived)?.id).not.toBe(sceneAt(0)?.id);
    expect(frames.at(-1)?.kills.map(({ name }) => name)).toEqual([secondForm.name, reserve.name]);
    expect(replay.getLog(arrived).filter(({ path }) => path === 'combat.nextEnemy')).toHaveLength(
      1,
    );
  });

  it.each([false, true])(
    'keeps all recorded rows when draining an instant burst (modded=%s)',
    (modded) => {
      const round = beginRound(fight());
      const prefix: CombatLogEntry = { entity: 'System', path: 'custom', message: 'Opening' };
      round.combatLog = Array.from({ length: 600 }, () => ({ ...prefix }));
      if (modded) onTestFinished(modHooksRegistry.registerOnCombatAfterStep(() => null));
      const replay = new CombatReplay(round, 1337);
      const result = replay.advanceBurst(round);
      expect(replay.liveLog.slice(0, 600)).toEqual(round.combatLog);
      expect(replay.liveLog.length).toBeGreaterThan(600);
      expect(result.combatLog.length >= 600).toBe(modded);
    },
  );

  it('records each attack once in classic Instant when skipped steps leave its animations queued', () => {
    const round = beginRound(fight());
    const record = (consumeLiveAnimations: boolean) => {
      const replay = new CombatReplay(round);
      advanceRoundBurst(
        round,
        (step) => {
          if (consumeLiveAnimations) collectArenaReleases(step, captureArenaScene(step, 1));
        },
        undefined,
        replay.advance,
      );
      return Array.from({ length: replay.length }, (_, index) => {
        const frame = replay.getFrame(index);
        return collectArenaReleases(frame, captureArenaScene(frame, 1))
          .filter(({ attack }) => attack)
          .map(({ source, target, cue }) => [source, target, cue?.technique.name]);
      });
    };
    const roll = vi.spyOn(Math, 'random').mockReturnValue(0.75);
    try {
      const isometric = record(true);
      expect(isometric.flat()).not.toHaveLength(0);
      expect(record(false)).toEqual(isometric);
    } finally {
      roll.mockRestore();
    }
  });

  it('replays expression rolls and IDs without advancing either live source', () => {
    const generator = vi.fn(() => Math.random());
    const restore = setExpressionRandomSource(generator);
    const previousLiveId = getNextMessageId();
    const action = () => [evalExpNoFloor('{rng}', {}), getNextMessageId()];
    try {
      const live = withCombatSeed(42, { next: 0 }, action);
      expect(generator).not.toHaveBeenCalled();
      expect(withCombatSeed(42, { next: 0 }, action)).toEqual(live);
      expect(generator).not.toHaveBeenCalled();
      expect(live[1]).toBe(-1);
      expect(getNextMessageId()).toBe(previousLiveId + 1);
    } finally {
      restore();
    }
  });

  it('seeks across a long round without executing newly registered mod hooks', () => {
    const state = fight();
    if (!state.playerState || !state.enemyState) throw new Error('Missing fighters');
    const jab: Technique = {
      ...strike,
      effects: [{ kind: 'damage', damageType: 'true', amount: { value: 2, stat: undefined } }],
    };
    for (const actor of [state.playerState, state.enemyState])
      actor.stance = { name: 'Repeated strike', techniques: Array(20).fill(jab) };
    const round = beginRound(state);
    const replay = new CombatReplay(round);
    const health = (s: CurrentCombatState) => [s.playerState?.stats.hp, s.enemyState?.stats.hp];
    const expected = [health(round)];
    advanceRoundBurst(round, (s) => expected.push(health(s)), undefined, replay.advance);
    expect(expected.length).toBeGreaterThan(32);
    const handler = vi.fn(() => null);
    const unregister = modHooksRegistry.registerOnCombatAfterStep(handler);
    try {
      for (const i of [1, 15, 17, 32, 3, 31, 2])
        expect(health(replay.getFrame(i))).toEqual(expected[i]);
      expect(handler).not.toHaveBeenCalled();
    } finally {
      unregister();
    }
  });

  it.each([false, true])(
    'reconstructs from five-round checkpoints with combat hooks enabled=%s',
    (modded) => {
      const jab: Technique = {
        ...strike,
        effects: [
          {
            kind: 'damage',
            damageType: 'true',
            amount: { value: 3, stat: undefined },
            condition: { kind: 'chance', percentage: 50 },
          },
        ],
      };
      const enemy = { ...opponent, stances: [{ name: 'Attack', techniques: [jab] }] };
      let state = initCombat(combatPayload([enemy]), {}, []);
      if (!state.playerState) throw new Error('Missing fighter');
      state.playerState.stance = enemy.stances[0];
      const afterStep = vi.fn<Parameters<typeof modHooksRegistry.registerOnCombatAfterStep>[0]>(
        (_step, current) => {
          current.gameFlags.modRoll =
            (current.gameFlags.modRoll ?? 0) + Math.floor(Math.random() * 1000);
          return current;
        },
      );
      const remove = modded ? modHooksRegistry.registerOnCombatAfterStep(afterStep) : undefined;
      if (remove) onTestFinished(remove);
      const replay = new CombatReplay(state, 123);
      const read = (s: CurrentCombatState) =>
        structuredClone({
          round: s.roundNum,
          hp: [s.playerState?.stats.hp, s.enemyState?.stats.hp],
          snapshots: s.roundSnapshots,
          queue: s.roundState?.roundQueue,
          stance: s.playerState?.stance,
          modRoll: s.gameFlags.modRoll,
        });
      const starts: { index: number; state: ReturnType<typeof read> }[] = [];
      for (let round = 0; round < 8; round++) {
        state = replay.begin(state);
        starts.push({ index: replay.length - 1, state: read(state) });
        state = advanceRoundBurst(state, undefined, undefined, replay.advance);
        state.combatLog = [];
      }
      const resolve = vi.spyOn(combatActions, 'resolveRoundStep');
      afterStep.mockClear();
      const liveRandom = vi.spyOn(Math, 'random').mockImplementation(() => {
        throw new Error('Used live RNG during replay');
      });
      try {
        for (const n of [5, 7, 3, 0, 1, 6]) {
          resolve.mockClear();
          expect(read(replay.getFrame(starts[n].index))).toEqual(starts[n].state);
          if (n % 5 === 0) expect(resolve).not.toHaveBeenCalled();
          else expect(resolve).toHaveBeenCalled();
        }
        expect(liveRandom).not.toHaveBeenCalled();
        expect(afterStep.mock.calls.length > 0).toBe(modded);
      } finally {
        liveRandom.mockRestore();
        resolve.mockRestore();
      }
    },
  );

  it('keeps buffs linked to the recorded caster across seeks when the live state is reused', () => {
    const state = fight();
    const enemy = state.enemyState;
    if (!enemy) throw new Error('Missing enemy');
    enemy.buffs = [
      {
        name: 'Ward',
        icon: '',
        canStack: true,
        stats: undefined,
        stacks: 5,
        internalState: { charges: 2 },
        applicationEntity: enemy,
      },
    ];
    const replay = new CombatReplay(state);
    const ward = enemy.buffs[0];
    ward.stacks = 2;
    ward.internalState = { charges: 0 };
    replay.capture(state);
    enemy.buffs.length = 0;
    const first = replay.getFrame(0).enemyState;
    const next = replay.getFrame(1).enemyState;
    expect(first?.buffs[0]?.applicationEntity).toBe(first);
    expect(first?.buffs[0]).toMatchObject({ stacks: 5, internalState: { charges: 2 } });
    expect(next?.buffs[0]?.applicationEntity).toBe(next);
    expect(next?.buffs[0]).toMatchObject({ stacks: 2, internalState: { charges: 0 } });
  });

  it('preserves a mod changing the same stance and flag objects between steps', () => {
    const state = fight();
    const player = state.playerState;
    if (!player) throw new Error('Missing player');
    state.gameFlags.modPhase = 1;
    const replay = new CombatReplay(state);
    state.gameFlags.modPhase = 2;
    player.stance.name = 'Changed stance';
    player.stance.techniques[0].effects.length = 0;
    replay.capture(state);
    const before = replay.getFrame(0);
    const after = replay.getFrame(1);
    expect(before.gameFlags.modPhase).toBe(1);
    expect(before.playerState?.stance.name).toBe('Gamble');
    expect(before.playerState?.stance.techniques[0].effects).toHaveLength(1);
    expect(after.gameFlags.modPhase).toBe(2);
    expect(after.playerState?.stance.name).toBe('Changed stance');
    expect(after.playerState?.stance.techniques[0].effects).toHaveLength(0);
  });

  it('checkpoints explicit mod API writes and resumes command recording after them', () => {
    const setup = vi.fn<Parameters<typeof modHooksRegistry.registerOnBeforeCombat>[0]>(
      (enemies, playerState) => ({ enemies, playerState: { ...playerState, name: 'Modded' } }),
    );
    const removeHook = modHooksRegistry.registerOnBeforeCombat(setup);
    const replay = new CombatReplay();
    const state = initCombat(combatPayload(), {}, [], replay.capture);
    replay.capture(state);
    const unregister = registerCombatStateSetter(replay.capture);
    const resolve = vi.spyOn(combatActions, 'resolveRoundStep');
    try {
      const first = replay.advance(replay.begin(state));
      const index = replay.length - 1;
      resolve.mockClear();
      expect(replay.getFrame(index).playerState?.name).toBe('Modded');
      expect(resolve).toHaveBeenCalledOnce();
      expect(setup).toHaveBeenCalledOnce();

      updateCurrentCombatState(first);
      const live = getModCombatState();
      if (!live?.roundSnapshots?.length) throw new Error('Missing live round snapshot');
      live.gameFlags.modPhase = 2;
      live.roundSnapshots[0].round = 42;
      live.combatLog[0].path = 'modded';
      setCombatState(live);
      replay.advance(live);
      expect(replay.getFrame(index).gameFlags.modPhase).toBeUndefined();
      expect(replay.getFrame(0).roundSnapshots?.[0].round).toBe(0);
      expect(replay.getLog(index)[0].path).not.toBe('modded');
      resolve.mockClear();
      expect(replay.getFrame(index + 1).gameFlags.modPhase).toBe(2);
      expect(resolve).not.toHaveBeenCalled();
      expect(replay.getFrame(index + 2).gameFlags.modPhase).toBe(2);
      expect(resolve).toHaveBeenCalledOnce();
    } finally {
      resolve.mockRestore();
      unregister();
      removeHook();
    }
    expect(getModCombatState()).toBeUndefined();
  });

  it('captures each auto-use item after its heal and before the round clears its messages', () => {
    const initial = fight();
    if (!initial.playerState) throw new Error('Missing player');
    mutateCombatEntity(initial.playerState, (player) => {
      player.stats.hp = 1;
    });
    const replay = new CombatReplay(initial);
    initial.combatLog = [];
    const item = healingPills[0].name;
    replay.recordAutoUsePreview([{ item }]);
    const result = consumeAutoUseItems(
      initial,
      [0, 1, 2].map((rowIndex) => ({ slot: { item }, rowIndex })),
      [{ name: item, stacks: 2 }],
      'mundane',
      1,
      Infinity,
      3,
      undefined,
      replay.capture,
    );
    replay.capture(beginRound(result.state));
    replay.recordAutoUsePreview([]);
    expect(replay.getAutoUsePreview(1)).toEqual([{ item }]);
    expect(replay.getAutoUsePreview(3)).toEqual([]);
    expect(result.consumedSlots).toEqual([0, 1]);
    expect(replay.length).toBe(4);
    const first = replay.getFrame(1);
    const second = replay.getFrame(2);
    expect(first.autoUseRowTracking).toEqual({ 0: 1 });
    expect(second.autoUseRowTracking).toEqual({ 0: 1, 1: 1 });
    expect(first.playerState?.stats.hp).toBeGreaterThan(1);
    expect(second.playerState?.stats.hp).toBeGreaterThan(first.playerState?.stats.hp ?? 0);
    expect(second.playerState?.messages.some(({ bindPoint }) => bindPoint === 'hp')).toBe(true);
    expect(replay.getFrame(3).playerState?.messages).toEqual([]);
    expect(replay.getTimeline()).toEqual({
      frames: [0, 1, 2, 3],
      rounds: [{ round: 1, position: 3 }],
    });
  });
});
