import { ReplayLog } from './replayLog';
import { isStandardCombatRow, recordedMessageKey } from './combatMessageArchive';
import { isSharedCombatMessage } from './combatLogMessages';
import { registerCombatLog } from './combatLogIndex';
import { setPlayerStance } from './playerStanceHandling';
import { advanceRoundBurst, beginRound, resolveRoundStep } from './combatActions';
import { withCombatSeed } from './combatReplayInputs';
import { cloneDeep } from 'lodash';
import { modHooksRegistry } from '../mod/modHooks';
import type {
  CombatLogEntry,
  CombatStateSnapshot,
  CurrentCombatState,
} from '../types/combat';
import type { Translatable } from '../types/translatable';
import type { ModHooks } from '../types/mod';
import type { AutoUseItem, CombatEntity } from '../types/entity';

type RoundCommand = 'begin' | 'advance' | 'advanceOwned' | Parameters<typeof setPlayerStance>[1];
type StepVisibility = 'visible' | 'hidden' | 'skipEmpty';

// Most combat log messages contain a few strings and numbers. Copy those
// directly, walking nested translations only when a placeholder contains one.
type LogMessage = Exclude<Translatable, string>;
function copyLogMessage(message: LogMessage, copies: Map<LogMessage, LogMessage>): LogMessage {
  const existing = copies.get(message);
  if (existing) return existing;
  if (!message.variables) return { ...message };
  const variables = { ...message.variables };
  const copy = { ...message, variables };
  copies.set(message, copy);
  for (const key of Object.keys(variables)) {
    const value = variables[key];
    if (typeof value === 'object') variables[key] = copyLogMessage(value, copies);
  }
  return copy;
}

function recordParty(
  party: NonNullable<CombatStateSnapshot['playerParty']>,
  previous?: CombatStateSnapshot['playerParty'],
  recorded?: CombatStateSnapshot['playerParty'],
) {
  if (party === previous && recorded) return recorded;
  return party.map((member, i) =>
    member === previous?.[i] && recorded?.[i] ? recorded[i] : { ...member },
  );
}

function appendCombatLog(
  history: ReplayLog,
  entries: CombatLogEntry[],
  start: number,
  pack: boolean,
) {
  let lastSource: CombatStateSnapshot | undefined;
  let lastCopy: CombatStateSnapshot | undefined;
  const snapshots = new Map<CombatStateSnapshot, CombatStateSnapshot>();
  let messages: Map<LogMessage, LogMessage> | undefined;
  for (let i = start; i < entries.length; i++) {
    const entry = entries[i];
    const message = entry.message;
    const copyMessage = typeof message === 'object' && !isSharedCombatMessage(message);
    if (pack) {
      const code = copyMessage ? history.archive.encode(entry, message) : undefined;
      if (code !== undefined || (!copyMessage && isStandardCombatRow(entry))) {
        history.appendPacked(entry, code);
        continue;
      }
    }
    let state = entry.state;
    if (entry.state) {
      let snapshot = entry.state === lastSource ? lastCopy : snapshots.get(entry.state);
      if (!snapshot) {
        snapshot = { ...entry.state };
        if (snapshot.player)
          snapshot.player =
            snapshot.player === lastSource?.player && lastCopy?.player
              ? lastCopy.player
              : { ...snapshot.player };
        if (snapshot.enemy)
          snapshot.enemy =
            snapshot.enemy === lastSource?.enemy && lastCopy?.enemy
              ? lastCopy.enemy
              : { ...snapshot.enemy };
        if (snapshot.playerParty)
          snapshot.playerParty = recordParty(
            snapshot.playerParty,
            lastSource?.playerParty,
            lastCopy?.playerParty,
          );
        if (snapshot.enemyParty)
          snapshot.enemyParty = recordParty(
            snapshot.enemyParty,
            lastSource?.enemyParty,
            lastCopy?.enemyParty,
          );
        snapshots.set(entry.state, snapshot);
      }
      lastSource = entry.state;
      lastCopy = snapshot;
      state = snapshot;
    }
    const copy = { ...entry };
    if (copyMessage) copy.message = copyLogMessage(message, (messages ??= new Map()));
    if (entry.effects) copy.effects = cloneDeep(entry.effects);
    if (entry.meta) copy.meta = { ...entry.meta };
    if (state) copy.state = state;
    history.appendOrdinary(copy);
  }
  history.finishBatch();
}

/** Preserve shared health snapshots during the deep copy. Expose recorded rows
 * as plain writable objects without holding a second expanded message tree. */
function detachLog(entries: CombatLogEntry[]): CombatLogEntry[] {
  const detached = cloneDeep(entries);
  for (let i = 0; i < entries.length; i++) {
    if (recordedMessageKey(entries[i]) !== undefined) detached[i] = { ...detached[i] };
  }
  return detached;
}

function runCommand(state: CurrentCombatState, command: RoundCommand, onEffect?: () => void) {
  if (command === 'begin') return beginRound(state);
  if (typeof command === 'string')
    return resolveRoundStep(state, command === 'advanceOwned', onEffect);
  return setPlayerStance(state, command);
}

interface RecordedStep {
  command: RoundCommand;
  hooks: ModHooks;
}

interface ReplayTimeline {
  readonly frames: readonly number[];
  readonly rounds: readonly { round: number; position: number }[];
}

// Each logical object keeps a history only for fields that change. Parents refer to
// these nodes, so changing one HP value does not copy the actor or its stat sheet.
const absent = Symbol('absent');
interface Change {
  frame: number;
  value: unknown;
}

// A shared, empty prototype lets equivalent checkpoint objects share a V8 shape
// while keeping all field names (including __proto__) available to game data.
const fieldPrototype: object = Object.freeze(Object.create(null));

class RecordedNode {
  readonly values: Record<string, unknown> = Object.create(fieldPrototype);
  private changes?: Map<string, Change[]>;
  size = 0;
  visited = -1;

  constructor(
    readonly array: boolean,
    private readonly created: number,
  ) {}

  set(key: string, value: unknown, frame: number) {
    const old = this.values[key];
    if (Object.is(old, value) && (old !== undefined || Object.hasOwn(this.values, key))) return;
    const previous = old === undefined && !Object.hasOwn(this.values, key) ? absent : old;
    if (previous === absent) this.size++;
    if (value === absent) this.size--;
    if (frame !== this.created) {
      this.changes ??= new Map();
      const change = { frame, value: previous };
      const history = this.changes.get(key);
      if (history) history.push(change);
      else this.changes.set(key, [change]);
    }
    this.values[key] = value;
  }

  restore(frame: number, target: object, copies: Map<object, object>) {
    copies.set(this, target);
    for (const key of Object.keys(this.values)) {
      let value = this.values[key];
      const history = this.changes?.get(key);
      if (history && history[history.length - 1].frame > frame) {
        let lo = 0;
        let hi = history.length;
        while (lo < hi) {
          const mid = (lo + hi) >>> 1;
          if (history[mid].frame <= frame) lo = mid + 1;
          else hi = mid;
        }
        value = history[lo].value;
      }
      if (value === absent) {
        Reflect.deleteProperty(target, key);
      } else if (value instanceof RecordedNode) {
        let copy = copies.get(value);
        if (!copy) {
          copy = value.array ? [] : {};
          value.restore(frame, copy, copies);
        }
        Reflect.set(target, key, copy);
      } else if (value && typeof value === 'object') {
        const copy = copies.get(value) ?? cloneDeep(value);
        copies.set(value, copy);
        Reflect.set(target, key, copy);
      } else {
        Reflect.set(target, key, value);
      }
    }
  }
}

// An otherwise empty queue slot can only change an actor via the post-step
// stat clamp. Each clamp advances that actor's monotonic mutation counter.
function statStamp(actor?: CombatEntity): number {
  if (!actor) return 0;
  let stamp = actor._statStamp ?? 0;
  if (actor.party) for (const member of actor.party) stamp += statStamp(member);
  return stamp;
}

function clearReplayCues(actor?: CombatEntity) {
  if (!actor) return;
  actor.messages = [];
  actor.animations = [];
  actor.vfxCues = undefined;
  for (const buff of actor.buffs) {
    if (buff.combatImage?.animations) buff.combatImage.animations = [];
  }
  for (const item of actor.artefacts) if (item.animations) item.animations = [];
  actor.party?.forEach(clearReplayCues);
}

/** The resolved actions of one fight, retained for as long as its results are open. */
export class CombatReplay {
  private readonly root = new RecordedNode(false, 0);
  private readonly steps: (RecordedStep | undefined)[] = [];
  private readonly checkpoints: { index: number; nextId: number }[] = [];
  private readonly ids = { next: 0 };
  private resolvingCommand = false;
  private cache?: { index: number; state: CurrentCombatState; ids: { next: number } };
  private initial?: CurrentCombatState;
  private initialHasAction = false;
  private previousStamp = 0;
  private previousRound?: { number: number; queueLength: number; kind?: string };
  private readonly timelineFrames: number[] = [];
  private deathPosition: number | null = null;
  private readonly roundStarts: { round: number; position: number }[] = [];
  private readonly log = new ReplayLog();
  private unrecordedSteps = 0;
  private unrecordedRows = 0;
  lastStepVisible = false;
  private readonly logEnds: number[] = [];
  private readonly autoUsePreviews: AutoUseItem[][] = [];
  private readonly emitted = new WeakSet<object>();
  private readonly emissionOffsets = new WeakMap<object[], number>();
  private readonly animationOffsets = new WeakMap<string[], number>();
  private lastLogEntry?: CombatLogEntry;
  private lastLogLength = 0;

  constructor(
    initial?: CurrentCombatState,
    private seed?: number,
    readonly recordingEnabled = true,
  ) {
    if (recordingEnabled) {
      const rounds = registerCombatLog(this.log);
      this.log.subscribe((entry, index) => rounds.append(entry, index));
    }
    if (initial) this.capture(initial);
  }

  get length(): number {
    return this.logEnds.length;
  }

  advance = (state: CurrentCombatState, owned = false, firstInBurst = false): CurrentCombatState =>
    this.run(state, owned ? 'advanceOwned' : 'advance', firstInBurst);

  begin = (state: CurrentCombatState): CurrentCombatState => this.run(state, 'begin');

  /** Instant playback only needs the raw rows until recording and presentation consume them. */
  advanceBurst(state: CurrentCombatState, present?: (step: CurrentCombatState) => void) {
    // Custom callbacks can inspect the round's accumulated log between steps.
    const keepRawLog =
      !!state.previewCallbacks ||
      Object.values(modHooksRegistry.getHooks()).some((hooks) => hooks.length > 0);
    if (keepRawLog) return advanceRoundBurst(state, present, undefined, this.advance);
    return advanceRoundBurst(
      state,
      (step) => {
        present?.(step);
        if (step.combatLog.length >= 512) step.combatLog = [];
      },
      undefined,
      this.advance,
    );
  }

  stance(
    state: CurrentCombatState,
    selection: Parameters<typeof setPlayerStance>[1],
    repeated: boolean,
  ) {
    // The stored stance and technique loadout are immutable game inputs.
    return this.run(state, selection, false, repeated);
  }

  private actionSeed(index: number) {
    this.seed ??= Math.floor(Math.random() * 4294967296);
    return this.seed + Math.imul(index, 0x9e3779b9);
  }

  private run(
    state: CurrentCombatState,
    command: RoundCommand,
    firstInBurst = false,
    repeated = false,
  ) {
    let visibility: StepVisibility = repeated ? 'hidden' : 'visible';
    const index = this.recordingEnabled ? this.length : this.unrecordedSteps;
    const needsSnapshot = !index || !!state.previewCallbacks;
    const hooks = modHooksRegistry.getHooks();
    const phase = state.currentPhase;
    const enemies = state.enemies.length;
    if (command === 'advance' || command === 'advanceOwned') visibility = 'skipEmpty';
    const resolve = () => {
      this.resolvingCommand = true;
      try {
        return runCommand(state, command, () => {
          visibility = 'visible';
        });
      } finally {
        this.resolvingCommand = false;
      }
    };
    const next = needsSnapshot
      ? resolve()
      : withCombatSeed(this.actionSeed(index), this.ids, resolve);
    if (!this.recordingEnabled) {
      this.save(next, visibility);
      return next;
    }
    const changedEnemy = next.currentPhase !== phase || next.enemies.length !== enemies;
    const checkpoint =
      needsSnapshot ||
      (command === 'begin' && state.roundNum > 0 && state.roundNum % 5 === 0) ||
      changedEnemy ||
      hooks !== modHooksRegistry.getHooks() ||
      !!next.combatState;
    this.save(
      next,
      visibility,
      checkpoint ? undefined : { command: firstInBurst ? 'advance' : command, hooks },
    );
    return next;
  }

  capture = (state: CurrentCombatState): void => {
    // A synchronous edit is already included in its enclosing command.
    if (!this.resolvingCommand) this.save(state, 'visible');
  };

  private save(state: CurrentCombatState, visibility: StepVisibility, step?: RecordedStep): void {
    // Bursts, opening buffs and auto-use items append to the same buffered log.
    // A normal UI commit clears it. Keep just the entries belonging to this step.
    const start =
      this.lastLogLength > 0 && state.combatLog[this.lastLogLength - 1] === this.lastLogEntry
        ? this.lastLogLength
        : 0;
    this.lastLogLength = state.combatLog.length;
    this.lastLogEntry = state.combatLog.at(-1);
    const index = this.length;
    const hasNewLoot = state.lootBurstQueue.some((burst) => !this.emitted.has(burst));
    if (this.recordingEnabled) {
      this.steps.push(step);
      if (!step) this.checkpoints.push({ index, nextId: this.ids.next });
      if (step) {
        this.observeActor(state.playerState);
        this.observeActor(state.enemyState);
        for (const burst of state.lootBurstQueue) this.emitted.add(burst);
      } else {
        this.captureState(state, index);
      }
      if (start < state.combatLog.length) {
        const pack = this.log.length + state.combatLog.length - start >= 512;
        appendCombatLog(this.log, state.combatLog, start, pack);
      }
      this.logEnds.push(this.log.length);
      this.autoUsePreviews.push(this.autoUsePreviews.at(-1) ?? []);
      if (!this.initial) {
        this.initial = { ...state, combatLog: [] };
        this.initialHasAction = state.combatLog.some(
          (entry) => entry.effects || entry.state !== state.combatLog[0].state,
        );
      }
    } else {
      this.unrecordedSteps++;
      for (let i = start; i < state.combatLog.length; i++) {
        this.log.publish(state.combatLog[i], this.unrecordedRows++);
      }
      if (hasNewLoot) for (const burst of state.lootBurstQueue) this.emitted.add(burst);
    }

    const previous = this.previousRound;
    const round = state.roundState;
    this.previousRound = round
      ? {
          number: state.roundNum,
          queueLength: round.roundQueue.length,
          kind: round.roundQueue[0]?.kind,
        }
      : undefined;
    const stamp = statStamp(state.playerState) + statStamp(state.enemyState);
    const statsChanged = this.previousStamp !== stamp;
    this.previousStamp = stamp;
    this.lastStepVisible = !(
      visibility === 'hidden' ||
      (visibility === 'skipEmpty' &&
        round &&
        previous &&
        previous.queueLength === round.roundQueue.length + 1 &&
        (previous.kind === 'buffsStart' ||
          previous.kind === 'buffs' ||
          previous.kind === 'playerParty' ||
          previous.kind === 'enemyParty') &&
        round.delay === 0 &&
        start === state.combatLog.length &&
        !hasNewLoot &&
        !statsChanged)
    );
    if (!this.lastStepVisible || !this.recordingEnabled) return;
    if (round && (!previous || state.roundNum !== previous.number)) {
      if (
        !this.roundStarts.length &&
        this.timelineFrames.length === 1 &&
        !this.initialHasAction
      ) {
        this.timelineFrames.pop();
      }
      this.roundStarts.push({ round: state.roundNum + 1, position: this.timelineFrames.length });
    }
    const position = this.timelineFrames.length;
    const hp = state.playerState?.stats.hp;
    if (!position || (hp !== undefined && hp > 0)) this.deathPosition = null;
    if (hp !== undefined && hp <= 0) this.deathPosition ??= position;
    this.timelineFrames.push(index);
  }

  // Keep only cue cursors between checkpoints. Instant combat can leave
  // earlier actions in these queues until the end of a burst.
  private observeEmissions(queue: object[]) {
    // Combat appends to a cue queue until presentation drains or replaces it.
    const end = this.emissionOffsets.get(queue) ?? 0;
    const start = end && end <= queue.length && this.emitted.has(queue[end - 1]) ? end : 0;
    for (let i = start; i < queue.length; i++) this.emitted.add(queue[i]);
    this.emissionOffsets.set(queue, queue.length);
  }

  private observeActor(actor?: CombatEntity) {
    if (!actor) return;
    this.observeEmissions(actor.messages);
    if (actor.vfxCues) this.observeEmissions(actor.vfxCues);
    this.animationOffsets.set(actor.animations, actor.animations.length);
    for (const buff of actor.buffs) {
      const animations = buff.combatImage?.animations;
      if (animations) this.animationOffsets.set(animations, animations.length);
    }
    for (const item of actor.artefacts) {
      if (item.animations) this.animationOffsets.set(item.animations, item.animations.length);
    }
    if (actor.party) for (const member of actor.party) this.observeActor(member);
  }

  private captureState(state: CurrentCombatState, index: number) {
    const seen = new WeakMap<object, RecordedNode>();
    const queues = new WeakMap<object, object>();
    // Instant combat can leave an earlier step's cues in the live queues.
    // Other display modes drain them. Both must record the same action once.
    const recordEmissions = <T extends object>(queue?: T[]) => {
      if (!queue || queues.has(queue)) return;
      const fresh = queue.filter((item) => !this.emitted.has(item));
      fresh.forEach((item) => this.emitted.add(item));
      queues.set(queue, fresh);
    };
    const recordAnimations = (queue?: string[]) => {
      if (!queue || queues.has(queue)) return;
      const offset = this.animationOffsets.get(queue) ?? 0;
      queues.set(queue, queue.slice(offset));
      this.animationOffsets.set(queue, queue.length);
    };
    const recordActor = (actor?: CombatEntity) => {
      if (!actor) return;
      recordAnimations(actor.animations);
      recordEmissions(actor.vfxCues);
      recordEmissions(actor.messages);
      for (const buff of actor.buffs) {
        recordAnimations(buff.combatImage?.animations);
      }
      for (const artefact of actor.artefacts) recordAnimations(artefact.animations);
      actor.party?.forEach(recordActor);
    };
    recordActor(state.playerState);
    recordActor(state.enemyState);
    recordEmissions(state.lootBurstQueue);
    const record = (source: object, node: RecordedNode) => {
      node.visited = index;
      seen.set(source, node);
      const entity = 'entityType' in source && 'stance' in source;
      const data = queues.get(source) ?? source;
      let count = 0;
      for (const key of Object.keys(data)) {
        if (entity && key.startsWith('_')) continue;
        count++;
        const value: unknown = Reflect.get(data, key);
        if (!value || typeof value !== 'object') {
          node.set(key, value, index);
          continue;
        }
        const shared = seen.get(value);
        if (shared) {
          node.set(key, shared, index);
          continue;
        }
        const array = Array.isArray(value);
        const prototype: unknown = array ? null : Object.getPrototypeOf(value);
        if (prototype !== null && prototype !== Object.prototype) {
          node.set(key, cloneDeep(value), index);
          continue;
        }
        const previous = node.values[key];
        const child =
          previous instanceof RecordedNode && previous.array === array && previous.visited !== index
            ? previous
            : new RecordedNode(array, index);
        record(value, child);
        node.set(key, child, index);
      }
      if (Array.isArray(data)) {
        node.set('length', data.length, index);
        count++;
      }
      if (node.size !== count) {
        for (const key of Object.keys(node.values)) {
          if (!Object.hasOwn(data, key)) node.set(key, absent, index);
        }
      }
    };
    record({ ...state, combatLog: [] }, this.root);
  }

  get playerDeathPosition() {
    return this.deathPosition;
  }

  getTimeline(): ReplayTimeline {
    return { frames: this.timelineFrames, rounds: this.roundStarts };
  }

  /** Find the visible replay frame after a queued round action has executed. */
  getTimelinePositionForQueuedAction(frameIndex: number, queueIndex: number): number | null {
    if (
      !Number.isInteger(frameIndex) ||
      frameIndex < 0 ||
      frameIndex >= this.steps.length ||
      !Number.isInteger(queueIndex) ||
      queueIndex < 0
    ) {
      return null;
    }

    let advancesRemaining = queueIndex + 1;
    for (let index = frameIndex + 1; index < this.steps.length; index++) {
      const command = this.steps[index]?.command;
      if (command !== 'advance' && command !== 'advanceOwned') continue;
      advancesRemaining--;
      if (advancesRemaining > 0) continue;

      const position = this.timelineFrames.findIndex((frame) => frame >= index);
      return position < 0 ? null : position;
    }
    return null;
  }

  private restoreCheckpoint(index: number): CurrentCombatState {
    if (!this.initial) throw new Error('Missing combat replay checkpoint');
    const frame = { ...this.initial };
    this.root.restore(index, frame, new Map());
    return frame;
  }

  /** Presentation drains messages and animation cues. Each read owns its copy. */
  getFrame(index: number): CurrentCombatState {
    if (!this.initial || this.logEnds[index] === undefined)
      throw new RangeError('Combat replay frame is out of range');
    const step = this.steps[index];
    if (step) {
      const checkpoint = this.checkpoints.findLast((entry) => entry.index < index);
      if (!checkpoint) throw new Error('Missing combat replay checkpoint');
      let cache = this.cache;
      if (!cache || cache.index < checkpoint.index || cache.index > index) {
        cache = {
          index: checkpoint.index,
          state: this.restoreCheckpoint(checkpoint.index),
          ids: { next: checkpoint.nextId },
        };
      }
      while (cache.index < index) {
        const recorded = this.steps[cache.index + 1];
        if (!recorded) throw new Error('Missing combat replay step');
        const state = cache.state;
        state.combatLog = [];
        state.lootBurstQueue = [];
        clearReplayCues(state.playerState);
        clearReplayCues(state.enemyState);
        cache.state = withCombatSeed(this.actionSeed(cache.index + 1), cache.ids, () =>
          modHooksRegistry.withReplayHooks(recorded.hooks, state, () =>
            runCommand(state, recorded.command),
          ),
        );
        cache.index++;
      }
      this.cache = cache;
      const frame = cloneDeep(cache.state);
      if (frame.combatLog.length > 1000) cache.state.combatLog = [];
      if (!frame.combatLog.length && this.logEnds[index] > this.logEnds[index - 1])
        frame.combatLog = detachLog(this.log.slice(this.logEnds[index - 1], this.logEnds[index]));
      return frame;
    }
    const frame = this.restoreCheckpoint(index);
    frame.combatLog = detachLog(this.log.slice(this.logEnds[index - 1] ?? 0, this.logEnds[index]));
    return frame;
  }

  /** Append-only history used by live metrics and the mod registry. */
  get liveLog() {
    return this.log;
  }

  getLogLength(index: number): number {
    const end = this.logEnds[index];
    if (end === undefined) throw new RangeError('Combat replay frame is out of range');
    return end;
  }

  /** UI consumers only read these recorded entries. Mod callers receive detached data. */
  getDisplayLog(index = this.length - 1): CombatLogEntry[] {
    return this.log.slice(0, this.getLogLength(index));
  }

  getLog(index: number): CombatLogEntry[] {
    return detachLog(this.log.slice(0, this.getLogLength(index)));
  }

  // A custom auto-use rule can roll RNG. Retain the forecast the HUD actually showed.
  recordAutoUsePreview(preview: AutoUseItem[]): void {
    if (!this.recordingEnabled) return;
    this.autoUsePreviews[this.length - 1] = cloneDeep(preview);
  }

  getAutoUsePreview(index: number): AutoUseItem[] {
    return this.autoUsePreviews[index];
  }
}
