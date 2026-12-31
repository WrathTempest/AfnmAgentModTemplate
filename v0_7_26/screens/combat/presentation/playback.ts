import { twinFragmentCannon } from './fragmentCannon';
import { celestialBodyTargets, type CelestialBodyTarget } from './celestialBody';
import { fragmentCannonVfx } from '../../../data/vfx/signatures/fragmentCannon';
import { sacrificedPuppet } from './puppetSacrifice';
import type { CurrentCombatState } from '../../../types/combat';
import type { Buff } from '../../../types/buff';
import { getTechniqueTypes } from '../../../util/techniqueTypes';
import {
  captureArenaScene,
  collectArenaReleases,
  type ArenaActor,
  type ArenaRelease,
  type ArenaScene,
} from './scene';
import { selectTechniqueVfx, type TechniqueVfxSelection } from '../vfx/techniqueVfx';
import { battlefieldChoreography } from '../vfx/choreographyMotion';
import { choreographyDuration } from '../vfx/projectileMotion';
import { COMBAT_VFX_TEMPO_MS } from '../vfx/techniquePlayback';
import { SCATTER_RELEASE_SPREAD } from './scatter';
import { ARENA_MAX_RATE, ARENA_MIN_RELEASE_GAP, arenaActionRate } from './timing';
import { presentationPriority, type PresentationPriority } from '../vfx/presentationPriority';
import { fighterProfile, isFighterRelease, type FighterProfile } from './fighter';
import { PHASE_SHIFT_SECONDS } from '../phaseShift';
export const ARENA_MAX_BACKLOG = 7;
// A missing portrait or stalled texture upload must not hold the deciding hit.
const MAX_ART_WAIT_SECONDS = 3;
const MAX_LIVE_COSMETIC_RELEASES = 64;
export const ARENA_DEATH_SECONDS = 0.36;
const TEMPO = COMBAT_VFX_TEMPO_MS / 1000;
const releaseChannel = (event: ArenaEvent) =>
  event.cue?.emitter && !event.cue.emitter.avatar
    ? `${event.source}:${event.cue.emitter.kind}:${event.cue.emitter.name}:${event.cue.emitter.instance ?? ''}`
    : event.source;
// Movement is exclusive to a body, but its schools and hostile/beneficial
// releases are distinct visuals. A later heal must not replace its only attack.
const visualChannels = new WeakMap<ArenaEvent, string>();
const visualChannel = (event: ArenaEvent) => {
  const cached = visualChannels.get(event);
  if (cached !== undefined) return cached;
  const attacks = event.selections.filter((selection) => !selection.support);
  const families = [
    ...new Set(
      (attacks.length ? attacks : event.selections).map((selection) => selection.definition.name),
    ),
  ].sort();
  // Seeing an avatar attack the previous opponent does not represent its
  // attacks against the next horde member. Keep one release per opponent
  // before compressing repeats, even when a buff supplies the killing blow.
  const opponent =
    attacks.length && (!event.cue?.emitter || event.cue.emitter.avatar) ? event.target : '';
  const channel = `${releaseChannel(event)}:${opponent}:${families.join(',')}:${attacks.length ? 'attack' : 'support'}:${event.priority < 2 ? event.cue?.technique.name : ''}`;
  visualChannels.set(event, channel);
  return channel;
};

function usesNextOpponent(event: ArenaEvent, dying: ArenaActor): boolean {
  const opponent = event.scene.enemy;
  if (dying.kind !== 'root' || dying.side !== 'enemy' || !opponent || opponent === dying.id)
    return false;
  return [event.source, event.target].some(
    (id) => id === opponent || id.startsWith(`${opponent}:`),
  );
}

export interface ArenaEvent extends ArenaRelease {
  id: number;
  revision: number;
  scene: ArenaScene;
  selections: readonly TechniqueVfxSelection[];
  duration: number;
  contact: number;
  deaths: readonly ArenaActor[];
  important: boolean;
  priority: PresentationPriority;
  maxRate?: number;
  cadence?: FighterProfile;
  notBefore?: number;
  commit: boolean;
  emitterBuff?: Buff;
  twinCannon?: boolean;
  sacrificedActor?: ArenaActor;
  originBuffs?: readonly Buff[];
  /** A repeated contact flashes the recipient without replaying displacement or death. */
  contactOnly?: boolean;
  defeatedEnemy?: string;
  brokenDefenses?: readonly ArenaDefenseBreak[];
  phaseShift?: ArenaActor;
}
export interface ArenaDefenseBreak {
  actor: ArenaActor;
  kind: 'barrier' | 'temphp';
}
export interface ArenaLayer {
  event: ArenaEvent;
  elapsed: number;
  impacted: boolean;
  rate: number;
}
export interface ArenaFrame {
  scene: ArenaScene;
  /** A stationary preview of a recorded action at contact. */
  scrubbed?: boolean;
  /** Current sky state must not wait for queued damage/death scene commits. */
  celestialBodies?: ReadonlyMap<string, CelestialBodyTarget | undefined>;
  layers: readonly ArenaLayer[];
  started: readonly ArenaEvent[];
  impacts: readonly ArenaEvent[];
  completed: readonly ArenaEvent[];
  clock: number;
  rate: number;
  pending: number;
  compressed: number;
  revision?: number;
}

/** The arena's clock is independent of combat. Only cosmetic releases can be compressed. */
export class CombatPresentation {
  readonly horde: boolean;
  readonly hasWaitingReserves: boolean;
  private initialEnemies: number;
  private replaying = false;
  private latest: ArenaScene;
  private shown: ArenaScene;
  private queue: ArenaEvent[] = [];
  private readonly artWaitStarted = new WeakMap<ArenaEvent, number>();
  private playing: ArenaLayer[] = [];
  private listeners = new Set<() => void>();
  private counter = 0;
  private revision = 0;
  private shownRevision = 0;
  private commits = new Map<number, ArenaScene>();
  private clock = 0;
  private rate = 0;
  private wallClock = 0;
  private nextReleases = new Map<string, number>();
  private releasedChannels = new Map<string, number>();
  private compressed = 0;
  private busy = false;
  private idleFrame?: ArenaFrame;
  private scrubbedFrame?: ArenaFrame;
  private resultActor?: string;
  private outcomeSet = false;
  private resultReady = false;
  private shownDeaths = new Map<string, number>();
  private deathRevisions = new Map<string, number>();
  private wallSource?: { now: () => number; origin: number; base: number };

  /** The mounted view can sleep between events without freezing fighter cooldowns. */
  setWallClockSource(now?: () => number): void {
    this.syncWallClock(0);
    this.wallSource = now ? { now, origin: now(), base: this.wallClock } : undefined;
  }
  private syncWallClock(delta: number): void {
    const clock = this.wallSource;
    this.wallClock = clock
      ? clock.base + Math.max(0, clock.now() - clock.origin)
      : this.wallClock + delta;
  }

  constructor(state: CurrentCombatState) {
    this.initialEnemies = Math.max(1, state.enemies.length);
    this.horde = this.initialEnemies > 1;
    this.latest = this.shown = captureArenaScene(state, this.initialEnemies);
    this.hasWaitingReserves = this.shown.actors.some((actor) => actor.waiting);
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  getSnapshot = (): boolean => this.busy;
  getResultSnapshot = (): boolean => this.resultReady;
  /** Results wait for their deciding impact, independently of cosmetic playback. */
  setOutcome(outcome: NonNullable<CurrentCombatState['combatState']>): void {
    this.outcomeSet = true;
    this.resultActor = outcome === 'victory' ? this.latest.enemy : this.latest.player;
    this.publish();
  }
  private publish(): void {
    const busy = this.queue.length + this.playing.length > 0;
    const resultReady = Boolean(
      this.outcomeSet &&
      (!this.resultActor ||
        (this.shownDeaths.get(this.resultActor) ?? -1) >=
          (this.deathRevisions.get(this.resultActor) ?? Infinity) ||
        (!this.deathRevisions.has(this.resultActor) && !busy)),
    );
    if (busy === this.busy && resultReady === this.resultReady) return;
    this.busy = busy;
    this.resultReady = resultReady;
    for (const listener of this.listeners) listener();
  }

  /** Discard the abandoned action and show the selected recorded step immediately. */
  seek(state: CurrentCombatState, previous?: CurrentCombatState): void {
    this.replaying = true;
    this.queue = [];
    this.playing = [];
    this.commits.clear();
    this.nextReleases.clear();
    this.releasedChannels.clear();
    this.shownDeaths.clear();
    this.deathRevisions.clear();
    this.outcomeSet = false;
    this.resultActor = undefined;
    const scene = captureArenaScene(state, this.initialEnemies);
    this.latest = this.shown = previous ? captureArenaScene(previous, this.initialEnemies) : scene;
    this.capture(state, scene);
    const layers = this.queue
      .filter((event) => !event.phaseShift && (event.selections.length || event.pose !== 'idle'))
      .map((event) => ({ event, elapsed: event.contact, impacted: true, rate: 0 }));
    this.queue = [];
    this.commits.clear();
    this.rate = 0;
    this.latest = this.shown = scene;
    this.shownRevision = this.revision;
    this.shownDeaths = new Map(this.deathRevisions);
    this.idleFrame = undefined;
    this.scrubbedFrame = {
      ...this.tick(0),
      layers,
      scrubbed: true,
    };
    if (state.combatState) this.setOutcome(state.combatState);
  }

  capture(state: CurrentCombatState, scene = captureArenaScene(state, this.initialEnemies)): void {
    this.scrubbedFrame = undefined;
    this.syncWallClock(0);
    const releases = collectArenaReleases(state, scene);
    const phaseShift =
      scene.enemy === this.latest.enemy && scene.enemyPhase !== this.latest.enemyPhase
        ? scene.actors.find((actor) => actor.id === scene.enemy)
        : undefined;
    const deaths = this.latest.actors.filter((actor) => {
      if (!actor.alive || actor.waiting) return false;
      const next = scene.actors.find((candidate) => candidate.id === actor.id);
      return next ? !next.alive : actor.id !== this.latest.player && actor.kind !== 'reserve';
    });
    const brokenDefenses: ArenaDefenseBreak[] = [];
    for (const actor of this.latest.actors) {
      if (!actor.alive || actor.waiting) continue;
      const next = scene.actors.find((candidate) => candidate.id === actor.id);
      for (const kind of ['barrier', 'temphp'] satisfies ('barrier' | 'temphp')[])
        if ((actor[kind] ?? 0) > 0 && (!next || !next.alive || (next[kind] ?? 0) <= 0))
          brokenDefenses.push({ actor, kind });
    }
    const changed =
      scene.actors.length !== this.latest.actors.length ||
      scene.actors.some((actor, i) => {
        const prev = this.latest.actors[i];
        return (
          !prev ||
          prev.id !== actor.id ||
          prev.hp !== actor.hp ||
          prev.alive !== actor.alive ||
          prev.droplets !== actor.droplets ||
          prev.barrier !== actor.barrier ||
          prev.maxBarrier !== actor.maxBarrier ||
          prev.temphp !== actor.temphp ||
          prev.maxHp !== actor.maxHp ||
          prev.scale !== actor.scale ||
          prev.kind !== actor.kind ||
          prev.portraits.idle.image !== actor.portraits.idle.image ||
          prev.techniques.map((technique) => technique.name).join('|') !==
            actor.techniques.map((technique) => technique.name).join('|') ||
          prev.buffs.length !== actor.buffs.length ||
          prev.buffs.some(
            (buff, index) =>
              buff.stacks !== actor.buffs[index]?.stacks ||
              buff.name !== actor.buffs[index]?.name ||
              Object.keys(buff.internalState ?? {}).length !==
                Object.keys(actor.buffs[index]?.internalState ?? {}).length ||
              Object.entries(buff.internalState ?? {}).some(
                ([key, value]) => value !== actor.buffs[index]?.internalState?.[key],
              ),
          )
        );
      });
    if (!releases.length && !deaths.length && !brokenDefenses.length && !changed && !phaseShift)
      return;
    const important =
      Boolean(phaseShift) ||
      deaths.length > 0 ||
      scene.enemy !== this.latest.enemy ||
      scene.actors.some(
        (actor) =>
          !this.latest.actors.some((prev) => prev.id === actor.id) ||
          (actor.alive && this.latest.actors.find((prev) => prev.id === actor.id)?.alive === false),
      );
    const damaged = scene.actors.filter((actor) => {
      const previous = this.latest.actors.find((prev) => prev.id === actor.id);
      return (
        previous &&
        (actor.hp < previous.hp ||
          (actor.barrier ?? 0) < (previous.barrier ?? 0) ||
          (actor.temphp ?? 0) < (previous.temphp ?? 0))
      );
    });
    if (!releases.length && (!phaseShift || deaths.length || brokenDefenses.length))
      releases.push({
        source: scene.player ?? '',
        target: scene.enemy ?? '',
        pose: 'idle',
        attack: false,
        dodged: false,
      });
    const revision = ++this.revision;
    for (const actor of deaths) this.deathRevisions.set(actor.id, revision);
    // Attach each death to the release from the opposing side, including self damage and buff ticks.
    const deathRelease = new Map<string, number>();
    for (const dead of deaths) {
      let index = releases.findLastIndex(
        (release) =>
          release.attack &&
          scene.actors.find((actor) => actor.id === release.source)?.side !== dead.side,
      );
      if (index < 0) index = releases.length - 1;
      deathRelease.set(dead.id, index);
    }
    const sacrifices = releases.map((release) => sacrificedPuppet(release, this.latest, deaths));
    sacrifices.forEach((actor, index) => {
      if (actor) deathRelease.set(actor.id, index);
    });
    const defenseRelease = new Map<ArenaDefenseBreak, number>();
    for (const broken of brokenDefenses) {
      let index = releases.findLastIndex(
        (release) => release.attack && release.target === broken.actor.id,
      );
      if (index < 0)
        index = releases.findLastIndex(
          (release) =>
            release.attack &&
            scene.actors.find((actor) => actor.id === release.source)?.side !== broken.actor.side,
        );
      defenseRelease.set(broken, index < 0 ? releases.length - 1 : index);
    }
    releases.forEach((release, index) => {
      const sourceActor =
        scene.actors.find((actor) => actor.id === release.source) ??
        this.latest.actors.find((actor) => actor.id === release.source);
      const sourceSide = sourceActor?.side;
      const cadence =
        sourceActor &&
        release.pose !== 'idle' &&
        isFighterRelease(sourceActor, release.cue?.emitter)
          ? fighterProfile(sourceActor)
          : undefined;
      let emitterBuff =
        release.cue?.emitter?.kind === 'buff'
          ? (this.latest.actors
              .find((actor) => actor.id === release.source)
              ?.buffs.find(
                (buff) =>
                  buff.name === release.cue?.emitter?.name &&
                  (!release.cue?.emitter?.instance ||
                    buff.uniqueId === release.cue.emitter.instance),
              ) ??
            scene.actors
              .find((actor) => actor.id === release.source)
              ?.buffs.find(
                (buff) =>
                  buff.name === release.cue?.emitter?.name &&
                  (!release.cue?.emitter?.instance ||
                    buff.uniqueId === release.cue.emitter.instance),
              ))
          : undefined;
      const combinedCannon = twinFragmentCannon(
        this.latest.actors.find((actor) => actor.id === release.source)?.buffs ??
          sourceActor?.buffs ??
          [],
      );
      const twinCannon = Boolean(
        combinedCannon &&
        (emitterBuff?.name === 'Splinter Bore' || emitterBuff?.name === 'Fragment Cannon'),
      );
      if (twinCannon) emitterBuff = combinedCannon;
      const visualCue =
        twinCannon && release.cue && release.attack
          ? { ...release.cue, technique: { ...release.cue.technique, vfx: [fragmentCannonVfx] } }
          : release.cue;
      const spread = emitterBuff?.combatImage?.position === 'scatter' ? SCATTER_RELEASE_SPREAD : 0;
      const uniqueSelections = release.cue
        ? selectTechniqueVfx(visualCue ?? release.cue).filter(
            (selection, index, all) =>
              !selection.support ||
              all.findIndex((other) => other.support && other.action === selection.action) ===
                index,
          )
        : [];
      const supportCount = uniqueSelections.filter((selection) => selection.support).length;
      const selections = uniqueSelections.map((selection) => {
        const choreography = battlefieldChoreography(
          selection.choreography,
          selection.strength,
          release.cue
            ? getTechniqueTypes(release.cue.technique).includes('celestial')
            : false,
        );
        // Routine gains and restoration are brief torso-sized accents. Attack
        // artwork keeps its full size, including attacks released by buffs.
        const maxSize =
          selection.support && !choreography.punch && !release.cue?.outcome
            ? 20 / Math.max(1, selection.action.impact.visualScale ?? 1)
            : sourceSide === 'enemy' && selection.definition.name === 'native'
              ? 48
              : undefined;
        if (maxSize !== undefined) {
          const fit = Math.min(
            1,
            maxSize / Math.max(choreography.size, choreography.impactSize ?? 0),
          );
          choreography.size *= fit;
          choreography.width *= fit;
          if (choreography.impactSize !== undefined) choreography.impactSize *= fit;
        }
        if (selection.support && !choreography.punch && !release.cue?.outcome)
          choreography.duration = Math.max(
            choreography.charge + choreography.travel,
            Math.min(0.3, choreography.duration),
          );
        return {
          ...selection,
          share: selection.support ? 1 / supportCount : selection.share,
          choreography,
        };
      });
      const primary = selections.find(
        (selection) =>
          !selection.support ||
          (selection.choreography.punch &&
            release.cue?.technique.effects.some((effect) => effect.kind === 'damageSelf')),
      );
      const lethal = deaths.filter((actor) => deathRelease.get(actor.id) === index);
      const broken = brokenDefenses.filter((entry) => defenseRelease.get(entry) === index);
      // Preserve the first depletion of each defense. Repeated break/refill cycles
      // can still be compressed at instant speed, rather than extending the backlog forever.
      const firstBreak = broken.some(
        (entry) =>
          ![...this.queue, ...this.playing.map((layer) => layer.event)].some((event) =>
            event.brokenDefenses?.some(
              (previous) => previous.kind === entry.kind && previous.actor.id === entry.actor.id,
            ),
          ),
      );
      const contact = primary
        ? (lethal.length && primary.choreography.lethalContact !== undefined
            ? primary.choreography.lethalContact
            : primary.choreography.charge + primary.choreography.travel) * TEMPO
        : release.pose === 'idle'
          ? 0
          : 0.2;
      const recipient = damaged.find(
        (actor) => actor.side !== sourceSide && actor.kind !== 'reserve',
      );
      this.queue.push({
        ...release,
        target: release.attack
          ? (lethal.find((actor) => actor.id !== sacrifices[index]?.id)?.id ??
            recipient?.id ??
            release.target)
          : release.source,
        id: ++this.counter,
        revision,
        scene,
        selections,
        priority: presentationPriority(release.cue?.technique, selections),
        cadence,
        notBefore: this.wallClock + (cadence?.releaseOffset ?? 0),
        maxRate: selections.some((selection) => (selection.choreography.contacts?.length ?? 0) > 1)
          ? (0.2 * TEMPO) / 0.075
          : undefined,
        contact: contact + spread,
        duration: Math.max(
          contact + spread + (lethal.length ? ARENA_DEATH_SECONDS : 0.18),
          ...selections.map(
            (selection) => choreographyDuration(selection.choreography, TEMPO) + spread,
          ),
          0.26,
        ),
        deaths: lethal,
        brokenDefenses: broken,
        defeatedEnemy: lethal.find((actor) => actor.kind === 'root' && actor.side === 'enemy')
          ?.id,
        important:
          (important && (index === releases.length - 1 || lethal.length > 0)) || firstBreak,
        commit: !phaseShift && index === releases.length - 1,
        emitterBuff,
        twinCannon,
        sacrificedActor: sacrifices[index],
        originBuffs: this.latest.actors.find((actor) => actor.id === release.source)?.buffs,
      });
    });
    if (phaseShift) {
      this.queue.push({
        id: ++this.counter,
        revision,
        scene,
        source: phaseShift.id,
        target: phaseShift.id,
        pose: 'idle',
        attack: false,
        dodged: false,
        selections: [],
        deaths: [],
        priority: 0,
        important: true,
        commit: true,
        contact: 0,
        duration: PHASE_SHIFT_SECONDS,
        phaseShift,
      });
    }
    this.latest = scene;
    if (this.replaying) {
      this.publish();
      return;
    }
    // Removing a release only changes its channel count and remaining duration.
    // Preserve the same selection rules without rebuilding the entire backlog
    // after every removal in a crowded instant-animation capture.
    let backlog = this.seconds();
    const counts = new Map<string, number>();
    if (backlog > ARENA_MAX_BACKLOG)
      for (const event of this.queue) {
        const channel = visualChannel(event);
        counts.set(channel, (counts.get(channel) ?? 0) + 1);
      }
    while (backlog > ARENA_MAX_BACKLOG) {
      // Keep a representative attack from each emitter before retaining repeats.
      // FIFO dropping could erase a buff on every round, while later avatar actions survived.
      // Keep the earliest representative in place. Replacing it with every new
      // arrival pushes an unseen emitter to the back forever under continuous load.
      let index = this.queue.findLastIndex(
        (event) =>
          !event.important && event.priority >= 2 && (counts.get(visualChannel(event)) ?? 0) > 1,
      );
      if (index < 0) {
        let latest = -Infinity;
        let priority = -1;
        for (const [i, event] of this.queue.entries()) {
          if (event.important || event.priority === 0) continue;
          // Keep one unseen featured choice even if protected work exceeds the soft budget.
          if (event.priority === 1 && (counts.get(visualChannel(event)) ?? 0) <= 1) continue;
          // A new attacker must be seen once. Otherwise repeated overload always
          // removes the last horde member or buff before its first release.
          if (
            event.priority === 2 &&
            (counts.get(visualChannel(event)) ?? 0) <= 1 &&
            !this.releasedChannels.has(visualChannel(event))
          )
            continue;
          const released = this.releasedChannels.get(visualChannel(event)) ?? -Infinity;
          const passive = event.priority;
          // If distinct emitters alone exceed the budget, trim routine status pulses
          // before hostile releases, then favour emitters least recently seen.
          // On a tie retain the earlier release, rather than starving it behind newer arrivals.
          if (index < 0 || passive > priority || (passive === priority && released >= latest)) {
            index = i;
            latest = released;
            priority = passive;
          }
        }
      }
      if (index < 0) {
        // Signature attacks and first-time emitters can all outrank the time
        // budget. Each queued release retains its entire arena scene.
        if (this.queue.length > MAX_LIVE_COSMETIC_RELEASES) {
          let cosmetics = 0;
          const previousLength = this.queue.length;
          this.queue = this.queue.filter(
            (event) => event.important || ++cosmetics <= MAX_LIVE_COSMETIC_RELEASES,
          );
          this.compressed += previousLength - this.queue.length;
        }
        break;
      }
      const [removed] = this.queue.splice(index, 1);
      const channel = visualChannel(removed);
      counts.set(channel, (counts.get(channel) ?? 0) - 1);
      backlog -= removed.duration;
      this.compressed++;
    }
    this.publish();
  }

  private seconds(): number {
    return (
      this.queue.reduce((total, event) => total + event.duration, 0) +
      this.playing.reduce(
        (total, layer) => total + Math.max(0, layer.event.duration - layer.elapsed),
        0,
      )
    );
  }

  tick(delta: number, tempo = 1, ready: (event: ArenaEvent) => boolean = () => true): ArenaFrame {
    if (this.scrubbedFrame) return this.scrubbedFrame;
    const dt = Math.max(0, Math.min(0.1, delta));
    this.syncWallClock(dt);
    if (!this.queue.length && !this.playing.length && this.idleFrame?.scene === this.latest)
      return this.idleFrame;
    const started: ArenaEvent[] = [];
    const impacts: ArenaEvent[] = [];
    const completed: ArenaEvent[] = [];
    // Warm queued releases while other actions play, not when their first frame is due.
    for (const event of this.queue) {
      if (ready(event)) this.artWaitStarted.delete(event);
      else if (!this.artWaitStarted.has(event))
        this.artWaitStarted.set(event, this.wallClock);
    }
    const startedChannels = new Set<string>();
    const start = () => {
      // A busy or cold emitter only delays its own next action. Other actors
      // may release while it charges, loads, takes a hit or dies.
      const earlierChannels = new Set<string>();
      const earlierDeaths: ArenaActor[] = [];
      // A recorded step must reach impact before a later step can overtake it.
      const replayRevision = this.replaying ? this.queue[0]?.revision : undefined;
      if (
        replayRevision !== undefined &&
        this.playing.some((layer) => !layer.impacted && layer.event.revision < replayRevision)
      )
        return false;
      // Finish the old form's impacts before shifting, and hold the new form's
      // releases until its portrait has been revealed.
      const phaseIndex = this.queue.findIndex((event) => event.phaseShift);
      const shifting = this.playing.some((layer) => layer.event.phaseShift);
      const index = this.queue.findIndex((next, index) => {
        if (replayRevision !== undefined && next.revision !== replayRevision) return false;
        if (shifting || (phaseIndex >= 0 && index > phaseIndex)) return false;
        if (
          next.phaseShift &&
          (index > 0 || this.playing.some((layer) => !layer.impacted))
        )
          return false;
        const channel = releaseChannel(next);
        const blockedChannel = earlierChannels.has(channel);
        const blockedOpponent = earlierDeaths.some((actor) => usesNextOpponent(next, actor));
        if (next.pose !== 'idle') earlierChannels.add(channel);
        earlierDeaths.push(
          ...next.deaths.filter((actor) => actor.kind === 'root' && actor.side === 'enemy'),
        );
        if (blockedChannel || blockedOpponent) return false;
        if (startedChannels.has(channel)) return false;
        const waitingSince = this.artWaitStarted.get(next);
        if (waitingSince !== undefined && this.wallClock - waitingSince < MAX_ART_WAIT_SECONDS)
          return false;
        if (
          this.wallClock < (next.notBefore ?? 0) ||
          (next.pose !== 'idle' && this.wallClock < (this.nextReleases.get(channel) ?? 0))
        )
          return false;
        return !this.playing.some(
          (layer) =>
            !layer.impacted &&
            ((next.pose !== 'idle' && releaseChannel(layer.event) === channel) ||
              layer.event.deaths.some((actor) => usesNextOpponent(next, actor))),
        );
      });
      if (index < 0) return false;
      const [next] = this.queue.splice(index, 1);
      this.playing.push({ event: next, elapsed: 0, impacted: false, rate: 0 });
      const channel = releaseChannel(next);
      startedChannels.add(channel);
      if (next.selections.length) this.releasedChannels.set(visualChannel(next), this.wallClock);
      if (next.cadence)
        this.nextReleases.set(
          channel,
          this.wallClock +
            Math.max(
              ARENA_MIN_RELEASE_GAP,
              next.cadence.releaseGap / Math.max(0.75, this.rate || 0.85),
            ),
        );
      started.push(next);
      if (!this.rate) this.rate = 0.85;
      return true;
    };
    while (start()) {
      /* Each independent fighter may release on the same frame. */
    }
    if (this.playing.length || this.queue.length) {
      const desired = Math.min(
        ARENA_MAX_RATE,
        Math.max(0.75, 0.4 + this.seconds() * 0.48) * Math.min(1, Math.max(0.05, tempo)),
      );
      this.rate = Math.min(
        ARENA_MAX_RATE,
        this.rate + (desired - this.rate) * (1 - Math.exp(-dt * 7)),
      );
      this.clock += dt * this.rate;
    }
    if (this.playing.length) {
      for (const layer of this.playing) {
        if (layer.event.phaseShift) {
          layer.elapsed += dt;
          continue;
        }
        const previousElapsed = layer.elapsed;
        const rate = Math.min(
          layer.event.maxRate ?? ARENA_MAX_RATE,
          arenaActionRate(
            this.rate * (layer.event.cadence?.attackSpeed ?? 1),
            layer.event.contact,
            layer.event.duration,
          ),
        );
        layer.rate = layer.event.deaths.length && layer.impacted ? 1 : rate;
        const untilContact = Math.max(0, layer.event.contact - layer.elapsed) / rate;
        layer.elapsed += layer.event.deaths.length
          ? Math.min(dt, untilContact) * rate + Math.max(0, dt - untilContact)
          : dt * rate;
        const contacts =
          layer.event.selections.find((selection) => !selection.support)?.choreography.contacts ??
          [];
        for (const contact of contacts) {
          const time = contact * TEMPO;
          if (
            time > previousElapsed &&
            time <= layer.elapsed &&
            Math.abs(time - layer.event.contact) > 0.0001
          )
            impacts.push({
              ...layer.event,
              deaths: [],
              defeatedEnemy: undefined,
              commit: false,
              contactOnly: true,
              brokenDefenses: [],
            });
        }
        if (!layer.impacted && layer.elapsed >= layer.event.contact) {
          layer.impacted = true;
          impacts.push(layer.event);
          if (layer.event.commit) this.commits.set(layer.event.revision, layer.event.scene);
        }
      }
      const deadSources = new Map(
        impacts.flatMap((event) => event.deaths.map((actor) => [actor.id, event.revision])),
      );
      if (!this.replaying && deadSources.size)
        this.queue = this.queue.filter((event) => {
          const deathRevision = deadSources.get(event.source);
          const revived =
            deathRevision !== undefined &&
            event.source !== event.scene.player &&
            event.revision > deathRevision &&
            event.scene.actors.some((actor) => actor.id === event.source && actor.alive);
          if (deathRevision === undefined || revived || event.deaths.length || event.phaseShift)
            return true;
          // Released spells continue independently. A cold, unreleased action
          // cannot emerge from a corpse once its assets finish loading.
          this.compressed++;
          return false;
        });
      this.playing = this.playing.filter((layer) => {
        if (layer.elapsed < layer.event.duration) return true;
        if (layer.event.phaseShift) this.commits.set(layer.event.revision, layer.event.scene);
        completed.push(layer.event);
        return false;
      });
      while (start()) {
        /* Newly freed fighters do not wait for another unit. */
      }
    }
    for (const [revision, scene] of this.commits) {
      if (revision < this.shownRevision) {
        this.commits.delete(revision);
        continue;
      }
      if (
        this.queue.some((event) => event.revision === revision) ||
        this.playing.some((layer) => layer.event.revision === revision && !layer.impacted) ||
        this.queue.some((event) => event.revision < revision && event.deaths.length > 0) ||
        this.playing.some(
          (layer) =>
            layer.event.revision < revision && layer.event.deaths.length > 0 && !layer.impacted,
        )
      )
        continue;
      this.shown = scene;
      this.shownRevision = revision;
      this.commits.delete(revision);
    }
    if (!this.playing.length && !this.queue.length) {
      this.rate = 0;
      this.shown = this.latest;
    }
    for (const event of impacts)
      for (const actor of event.deaths) this.shownDeaths.set(actor.id, event.revision);
    this.publish();
    const frame: ArenaFrame = {
      scene: this.shown,
      celestialBodies: celestialBodyTargets(this.latest),
      layers: this.playing.map((layer) => ({ ...layer })),
      started,
      impacts,
      completed,
      clock: this.clock,
      rate: this.rate,
      pending: this.queue.length + this.playing.length,
      compressed: this.compressed,
      revision: this.shownRevision,
    };
    this.idleFrame =
      frame.pending || started.length || impacts.length || completed.length ? undefined : frame;
    return frame;
  }
}
