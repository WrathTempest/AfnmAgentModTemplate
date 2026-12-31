import { battleDeploymentMotion, BATTLE_ARRIVAL_DURATION } from '../../../battle/deploymentMotion';
import type { ArenaActor, ArenaPose } from './scene';
import type { ArenaEvent, ArenaFrame } from './playback';
import { annihilationArrival } from '../vfx/annihilation';
import { COMBAT_VFX_TEMPO_MS } from '../vfx/techniquePlayback';
import { ARENA_DEATH_SECONDS } from './playback';
import { moveTowards } from './follow';
import { arenaWeight } from './weight';
import {
  combatHordePoint,
  combatWaitingReservePoint,
  type ReserveFootprint,
  type ReserveEdge,
} from './floor';
import { combatActorPortraitSize } from './portraitSize';
import { arenaMovementRate } from './timing';
import { allyFormation, allyHome } from './allyFormation';
import { fighterProfile, isArenaFighter, isFighterRelease } from './fighter';
import { getTechniqueTypes } from '../../../util/techniqueTypes';
import { ArenaSkirmish, skirmishLanding, type SkirmishUnit } from './skirmish';

export interface ArenaPoint {
  x: number;
  y: number;
}
interface Clip {
  kind: 'dash' | 'flight' | 'knockback' | 'dodge' | 'advance';
  from: ArenaPoint;
  to: ArenaPoint;
  duration: number;
  elapsed: number;
  height: number;
  fromLift: number;
  returnTo?: ArenaPoint;
}
export interface ArenaBody {
  actor: ArenaActor;
  position: ArenaPoint;
  lift: number;
  facing: number;
  pose: ArenaPose;
  clip?: Clip;
  arrival?: number;
  death?: {
    elapsed: number;
    from: ArenaPoint;
    direction: ArenaPoint;
    round?: number;
    fade?: number;
  };
  hit: number;
  detonated?: boolean;
  recoil?: { elapsed: number; strength: number; direction: number };
  formation?: number;
}
export interface ArenaAim {
  from: ArenaPoint;
  to: ArenaPoint;
}
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export function arenaReserveHome(formation: number, id: string): ArenaPoint {
  return combatHordePoint(id, formation);
}

/** Logical canvas coordinates. Combat controls occupy the lower fifth of the viewport. */
export function arenaHome(actor: ArenaActor): ArenaPoint {
  const left = actor.side === 'player';
  if (actor.kind === 'root') return { x: left ? 465 : 1050, y: left ? 550 : 490 };
  if (actor.kind === 'reserve') {
    const size = combatActorPortraitSize(actor, 1);
    return actor.waiting
      ? combatWaitingReservePoint(actor.id, { width: size, height: size })
      : arenaReserveHome(actor.slot - 1, actor.id);
  }
  if (actor.kind === 'artefact') return { x: left ? 395 : 1120, y: 475 - (actor.slot % 3) * 23 };
  if (actor.kind === 'party' || actor.kind === 'companion') return allyHome(actor.slot, actor.side);
  const slot = actor.slot - 1;
  const x = actor.kind === 'guardian' ? 620 + (slot % 3) * 80 : 260 + (slot % 3) * 105;
  return {
    x: left ? x : 1600 - x,
    y: 410 + Math.floor(slot / 3) * 80 + (slot % 2) * 150,
  };
}

/** Stateful visual skirmish. Finite movement clips preserve intent, weight and contact reactions. */
export class ArenaMotion {
  readonly bodies = new Map<string, ArenaBody>();
  readonly aims = new Map<number, ArenaAim>();
  clock = 0;
  private readonly orbArrivals = new WeakSet<ArenaEvent>();
  private settle = 0;
  private dead = new Set<string>();
  private entrance = 0;
  private scene?: ArenaFrame['scene'];
  private allyHomes = new Map<string, ArenaPoint>();
  private allyLayout = '';
  private readonly skirmish: ArenaSkirmish;

  constructor(seed?: number) {
    this.skirmish = new ArenaSkirmish(seed);
  }

  private spatialUnits(footprints: ReadonlyMap<string, ReserveFootprint>): SkirmishUnit[] {
    return [...this.bodies.values()]
      .filter((body) => !body.death && body.actor.alive && isArenaFighter(body.actor))
      .map((body) => ({
        actor: body.actor,
        position: body.position,
        destination: body.clip?.returnTo ?? body.clip?.to ?? body.position,
        radius: Math.max(
          24,
          Math.min(
            100,
            (footprints.get(body.actor.id)?.width ??
              combatActorPortraitSize(body.actor, 1) * 0.65) * 0.35,
          ),
        ),
      }));
  }

  private body(actor: ArenaActor, arriving = false): ArenaBody {
    let body = this.bodies.get(actor.id);
    if (!body) {
      body = {
        actor,
        position: { ...(this.allyHomes.get(actor.id) ?? arenaHome(actor)) },
        lift: 0,
        facing: actor.side === 'player' ? 1 : -1,
        pose: 'idle',
        hit: 0,
        formation: actor.kind === 'reserve' && !actor.waiting ? actor.slot - 1 : undefined,
        arrival: arriving && !actor.waiting && !actor.stationary ? 0 : undefined,
      };
      if (actor.kind === 'artefact' && actor.owner) {
        const owner = this.bodies.get(actor.owner);
        const slot = actor.slot - 1;
        if (owner)
          body.position = {
            x: owner.position.x - owner.facing * (55 + Math.floor(slot / 3) * 30),
            y: owner.position.y - 60 - (slot % 3) * 26,
          };
      }
      this.bodies.set(actor.id, body);
    } else
      body.actor =
        actor.id !== 'player' && !actor.alive && body.actor.alive && !body.death
          ? { ...actor, alive: true }
          : actor;
    return body;
  }

  private move(
    body: ArenaBody,
    kind: Clip['kind'],
    to: ArenaPoint,
    duration: number,
    height = 0,
    returnToStart = false,
  ): Clip | undefined {
    if (body.actor.stationary) return;
    if (body.death || (body.clip && (kind !== 'knockback' || body.clip.kind === 'knockback')))
      return;
    const weight = arenaWeight(body.actor);
    const profile = fighterProfile(body.actor);
    const recoil = kind === 'knockback' || kind === 'dodge';
    const destination = recoil
      ? {
          x: body.position.x + (to.x - body.position.x) * weight.displacement,
          y: body.position.y + (to.y - body.position.y) * weight.displacement,
        }
      : to;
    const target = {
      x: clamp(destination.x, 160, 1440),
      y: clamp(destination.y, 350, 690),
    };
    body.clip = {
      kind: weight.heavy && !recoil ? 'advance' : kind,
      from: { ...body.position },
      to: target,
      duration: duration * weight.duration * profile.movementDuration,
      elapsed: 0,
      height: weight.heavy ? 0 : height * weight.lift * profile.lift,
      fromLift: body.lift,
      returnTo: returnToStart ? (body.clip?.returnTo ?? { ...body.position }) : undefined,
    };
    body.arrival = undefined;
    if (!returnToStart) this.skirmish.moved(body.actor, body.position, target, this.clock);
    this.settle = 1.8;
    return body.clip;
  }

  update(
    frame: ArenaFrame,
    delta: number,
    accessible: boolean,
    ready: (actor: ArenaActor) => boolean = () => true,
    reserveLayout?: {
      edge: ReserveEdge;
      footprint: (actor: ArenaActor) => ReserveFootprint;
    },
  ): void {
    const dt = frame.scrubbed ? 0 : clamp(delta, 0, 0.05);
    const shifting = frame.layers.find((layer) => layer.event.phaseShift)?.event.phaseShift?.id;
    const seeking = frame.scrubbed && this.scene !== frame.scene;
    if (this.scene !== frame.scene)
      this.skirmish.updateHealth(frame.scene, seeking ? undefined : this.scene);
    if (seeking) {
      this.dead.clear();
      this.aims.clear();
      this.skirmish.retain(new Set());
      this.settle = 0;
      for (const [id, body] of this.bodies) {
        const actor = frame.scene.actors.find((entry) => entry.id === id);
        if (!actor || actor.waiting !== body.actor.waiting) {
          this.bodies.delete(id);
          continue;
        }
        // Keep the fighter in place. A seek cancels the old lunge or fall.
        body.actor = actor;
        body.arrival = body.clip = body.death = body.recoil = undefined;
        body.lift = body.hit = 0;
        body.detonated = false;
      }
    }
    this.entrance += dt;
    if (
      frame.pending ||
      this.settle > 0 ||
      [...this.bodies.values()].some((body) => body.arrival !== undefined || body.clip)
    )
      this.clock += dt;
    this.settle = Math.max(0, this.settle - dt);
    const footprints = new Map(
      frame.scene.actors.map((actor) => {
        const size = combatActorPortraitSize(actor, 1);
        return [actor.id, reserveLayout?.footprint(actor) ?? { width: size, height: size }];
      }),
    );
    const layoutKey = frame.scene.actors
      .filter((actor) => ['root', 'party', 'companion', 'guardian'].includes(actor.kind))
      .map((actor) => {
        const size = footprints.get(actor.id);
        return `${actor.id}:${actor.kind}:${actor.slot}:${actor.alive}:${size?.width}:${size?.height}`;
      })
      .join('|');
    if (layoutKey !== this.allyLayout) {
      this.allyLayout = layoutKey;
      const previous = new Map(this.allyHomes);
      for (const [id, body] of this.bodies) if (previous.has(id)) previous.set(id, body.position);
      this.allyHomes = allyFormation(
        frame.scene.actors,
        (actor) => footprints.get(actor.id) ?? { width: 155, height: 155 },
        (actor) => this.bodies.get(actor.id)?.position ?? arenaHome(actor),
        previous,
      );
    }
    for (const actor of frame.scene.actors) {
      const prior = this.bodies.get(actor.id);
      if (actor.kind === 'root' && prior?.actor.kind === 'reserve') prior.formation = undefined;
    }
    const occupied = new Set(
      [...this.bodies.values()].flatMap((body) =>
        body.formation === undefined ? [] : [body.formation],
      ),
    );
    for (const actor of frame.scene.actors) {
      const previousActor = this.scene?.actors.find((entry) => entry.id === actor.id);
      if (
        frame.scene !== this.scene &&
        actor.id !== frame.scene.player &&
        this.dead.has(actor.id) &&
        actor.alive &&
        (!previousActor || !previousActor.alive)
      ) {
        this.dead.delete(actor.id);
        this.bodies.delete(actor.id);
      }
      const prior = this.bodies.get(actor.id);
      // Wait for the actual silhouette and terrain before placing a faded reserve.
      if (actor.waiting && !prior && !ready(actor)) continue;
      const activated = prior?.actor.waiting && !actor.waiting;
      const body = this.body(
        actor,
        !frame.scrubbed && !accessible && (this.entrance < 0.1 || !prior),
      );
      if (seeking && !actor.alive) {
        this.dead.add(actor.id);
        body.actor = actor;
        body.pose = 'hit';
        body.death = {
          elapsed: ARENA_DEATH_SECONDS,
          from: { ...body.position },
          direction: { x: 0, y: 0 },
          round: actor.id === frame.scene.enemy ? frame.scene.round : undefined,
        };
      }
      if (actor.waiting && !prior) {
        const footprint = (other: ArenaActor) => {
          const size = combatActorPortraitSize(other, 1);
          return reserveLayout?.footprint(other) ?? { width: size, height: size };
        };
        const occupied = [...this.bodies.values()]
          .filter((other) => other !== body && other.actor.waiting && !other.death)
          .map((other) => ({
            point: other.position,
            ...footprint(other.actor),
          }));
        body.position = combatWaitingReservePoint(
          actor.id,
          footprint(actor),
          occupied,
          reserveLayout?.edge,
        );
      }
      if (activated && !actor.stationary) {
        let formation = 0;
        while (occupied.has(formation)) formation++;
        occupied.add(formation);
        body.formation = formation;
        const units = this.spatialUnits(footprints);
        const landing = skirmishLanding(
          arenaReserveHome(formation, actor.id),
          units.find((unit) => unit.actor.id === actor.id)?.radius ?? 40,
          units.filter((unit) => unit.actor.id !== actor.id),
        );
        body.clip = undefined;
        body.arrival = undefined;
        if (accessible) body.position = landing;
        else this.move(body, 'flight', landing, 0.3, 85);
      }
      // Promotion changes simulation responsibility, not the body's position or current movement.
    }
    for (const body of this.bodies.values()) {
      if (body.actor.id === shifting) continue;
      body.hit = Math.max(0, body.hit - dt);
      if (body.recoil) {
        body.recoil.elapsed += dt;
        if (body.recoil.elapsed >= 0.22) body.recoil = undefined;
      }
      if (body.arrival !== undefined && ready(body.actor)) {
        body.arrival += dt;
        if (body.arrival >= BATTLE_ARRIVAL_DURATION * arenaWeight(body.actor).duration)
          body.arrival = undefined;
      }
      if (body.death) {
        body.death.elapsed += dt;
        if (
          body.death.round !== undefined &&
          (frame.scene.round !== body.death.round || frame.scene.enemy !== body.actor.id)
        )
          body.death.fade = (body.death.fade ?? 0) + dt;
        if (body.death.elapsed >= ARENA_DEATH_SECONDS) body.lift = 0;
        continue;
      }
      if (!body.clip) continue;
      const clip = body.clip;
      const distance = Math.hypot(clip.to.x - clip.from.x, clip.to.y - clip.from.y);
      const derivative = clip.kind === 'knockback' ? 4 : clip.kind === 'advance' ? 1.5 : 3;
      const profile = fighterProfile(body.actor);
      const action = frame.layers.findLast(
        (layer) =>
          layer.event.source === body.actor.id &&
          isFighterRelease(body.actor, layer.event.cue?.emitter),
      );
      const requested = (action?.rate ?? frame.rate) * profile.movementSpeed;
      clip.elapsed +=
        dt *
        arenaMovementRate(
          arenaWeight(body.actor).heavy ? Math.min(1, requested || 1) : requested,
          clip.duration,
          distance,
          derivative,
        );
      const progress = clip.elapsed / clip.duration;
      const returnTo = progress >= 1 ? clip.returnTo : undefined;
      const p = clamp(returnTo ? progress - 1 : progress, 0, 1);
      const flight = clamp(
        (p - (clip.kind === 'knockback' ? 0 : clip.kind === 'advance' ? 0.18 : 0.1)) / 0.7,
        0,
        1,
      );
      const t = returnTo
        ? p * p * (3 - 2 * p)
        : clip.kind === 'knockback'
          ? 1 - (1 - flight) ** 4
          : clip.kind === 'advance'
            ? flight * flight * (3 - 2 * flight)
            : flight < 0.5
              ? 4 * flight ** 3
              : 1 - (-2 * flight + 2) ** 3 / 2;
      const from = returnTo ? clip.to : clip.from;
      const to = returnTo ?? clip.to;
      body.position = {
        x: from.x + (to.x - from.x) * t,
        y: from.y + (to.y - from.y) * t,
      };
      body.lift =
        accessible || returnTo
          ? 0
          : clip.fromLift * (1 - t) + 4 * clip.height * flight * (1 - flight);
      if (p >= 1) {
        body.clip = undefined;
        body.lift = 0;
      }
    }
    // Artefacts trail their owner. Companions, lifeforms and guardians have
    // independent positions and only move for their own actions and reactions.
    for (const body of this.bodies.values()) {
      if (!body.actor.owner || body.actor.kind !== 'artefact' || body.death || body.clip) continue;
      const owner = body.actor.owner ? this.bodies.get(body.actor.owner) : undefined;
      if (!owner) continue;
      const slot = body.actor.slot - 1;
      const target = {
        x: owner.position.x - owner.facing * (55 + Math.floor(slot / 3) * 30),
        y: owner.position.y - 60 - (slot % 3) * 26,
      };
      body.position = moveTowards(body.position, target, 170 + (slot % 4) * 30, dt);
      body.facing = owner.facing;
      body.arrival = undefined;
      body.lift = 0;
    }
    for (const event of frame.started) {
      if (event.phaseShift) continue;
      const actor = event.scene.actors.find((candidate) => candidate.id === event.source);
      if (
        actor &&
        actor.id !== frame.scene.player &&
        actor.alive &&
        this.dead.has(actor.id) &&
        !frame.scene.actors.some((entry) => entry.id === actor.id && entry.alive)
      ) {
        this.dead.delete(actor.id);
        this.bodies.delete(actor.id);
      }
      if (!actor || this.dead.has(actor.id)) continue;
      const source = this.bodies.get(actor.id) ?? this.body(actor, !accessible);
      const recipientActor =
        event.deaths.find((candidate) => candidate.id === event.target) ??
        event.scene.actors.find((candidate) => candidate.id === event.target);
      const recipient =
        this.bodies.get(event.target) ??
        (recipientActor ? this.body(recipientActor, !accessible) : undefined);
      if (event.sacrificedActor && recipient) {
        const puppet =
          this.bodies.get(event.sacrificedActor.id) ?? this.body(event.sacrificedActor);
        puppet.clip = undefined;
        puppet.arrival = undefined;
        this.aims.set(event.id, { from: { ...puppet.position }, to: { ...recipient.position } });
        continue;
      }
      // Independent buff emitters do not lunge, turn or change the owner's pose.
      if (!isFighterRelease(actor, event.cue?.emitter)) {
        if (recipient)
          this.aims.set(event.id, {
            from: { ...source.position },
            to: { ...recipient.position },
          });
        continue;
      }
      const profile = fighterProfile(actor);
      source.pose = event.pose;
      if (!event.attack && event.pose === 'defensive' && !accessible) {
        this.move(
          source,
          'dodge',
          {
            x: source.position.x - source.facing * 45 * profile.stride,
            y: source.position.y + profile.dodgeSide * 45,
          },
          0.18,
          8,
          true,
        );
      }
      if (!event.attack || !recipient || recipient.death) continue;
      const dx = recipient.position.x - source.position.x;
      const dy = recipient.position.y - source.position.y;
      const distance = Math.hypot(dx, dy) || 1;
      const delivery = event.selections[0]?.choreography.delivery;
      const melee = !delivery || ['contact', 'sweep', 'crescent', 'impact'].includes(delivery);
      const schools = event.cue ? getTechniqueTypes(event.cue.technique) : [];
      const flight = schools.includes('cloud') || schools.includes('celestial');
      this.skirmish.engage(actor, recipient.actor.id, !melee, flight);
      this.skirmish.threatened(recipient.actor, actor.id, this.clock);
      if (!accessible && !source.clip) {
        const units = this.spatialUnits(footprints);
        const unit = units.find((entry) => entry.actor.id === actor.id);
        const step = unit ? this.skirmish.plan(unit, units, this.clock, true) : undefined;
        if (step) this.move(source, step.kind, step.to, step.duration, step.height);
      }
      // The cast launches at a fixed point, after the approach, and never homes on a dodging body.
      this.aims.set(event.id, {
        from: { ...(source.clip?.returnTo ?? source.clip?.to ?? source.position) },
        to: { ...recipient.position },
      });
      if (event.dodged && !accessible) {
        this.move(
          recipient,
          'dodge',
          {
            x: recipient.position.x - (dx / distance) * 65,
            y: recipient.position.y + (recipient.position.y < 520 ? 60 : -60),
          },
          0.18,
          8,
          true,
        );
      }
      // Guardians only interpose in response to an incoming real release. They do not drift after it.
      const guards = [...this.bodies.values()].filter(
        (body) =>
          body.actor.kind === 'guardian' && body.actor.owner === recipient.actor.id && !body.death,
      );
      guards.forEach((guard, index) => {
        const distanceFromTarget = 75 + (index % 3) * 30;
        this.move(
          guard,
          'dash',
          {
            x: recipient.position.x - (dx / distance) * distanceFromTarget,
            y:
              recipient.position.y -
              (dy / distance) * distanceFromTarget +
              (Math.floor(index / 3) - 1) * 35,
          },
          0.16,
          accessible ? 0 : 7,
        );
        guard.pose = 'defensive';
      });
    }
    // The projectile hits before the final implosion delivers damage and knockback.
    for (const { event, elapsed, impacted } of frame.layers) {
      if (impacted || event.dodged || event.contactOnly || this.orbArrivals.has(event)) continue;
      const orb = event.selections.find((s) => s.choreography.sequence?.kind === 'annihilation');
      if (!orb || elapsed < annihilationArrival(orb.choreography) * (COMBAT_VFX_TEMPO_MS / 1000))
        continue;
      this.orbArrivals.add(event);
      const target = this.bodies.get(event.target);
      const source = this.bodies.get(event.source);
      if (!target || !source || target.death || target.actor.id === shifting) continue;
      target.hit = 0.13;
      if (!accessible && !target.actor.stationary) {
        target.recoil = {
          elapsed: 0.035,
          strength: 1.25 * arenaWeight(target.actor).displacement,
          direction: Math.sign(target.position.x - source.position.x) || source.facing,
        };
      }
    }
    for (const event of frame.impacts) {
      const target = this.bodies.get(event.target);
      const source = this.bodies.get(event.source);
      const punch =
        event.selections.find((selection) => !selection.support)?.choreography.punch ??
        event.selections[0]?.choreography.punch;
      const selfDamage =
        punch && event.cue?.technique.effects.some((effect) => effect.kind === 'damageSelf');
      if (
        (event.attack || selfDamage) &&
        target &&
        target.actor.id !== shifting &&
        !target.death &&
        !event.dodged
      ) {
        this.skirmish.threatened(target.actor, source?.actor.id, this.clock);
        target.hit = 0.16;
        const dx = target.position.x - (source?.position.x ?? target.position.x - 1);
        const dy = target.position.y - (source?.position.y ?? target.position.y);
        const distance = Math.hypot(dx, dy) || 1;
        const weight = punch?.recoil ?? event.selections[0]?.strength ?? 0.35;
        if (!accessible && !target.actor.stationary)
          target.recoil = {
            elapsed: 0,
            strength: weight * arenaWeight(target.actor).displacement,
            direction: Math.sign(dx) || 1,
          };
        // A heavy blow briefly displaces the target. Footwork decides who keeps the ground.
        if (!accessible && !event.contactOnly && (Boolean(punch) || event.priority < 2))
          this.move(
            target,
            'knockback',
            {
              x: target.position.x + (dx / distance) * (28 + weight * 45),
              y: target.position.y + (dy / distance) * 30,
            },
            0.15,
            weight > 0.7 ? 24 : 0,
            true,
          );
      }
      for (const actor of event.deaths) {
        const body = this.body(actor);
        if (this.dead.has(actor.id)) continue;
        this.dead.add(actor.id);
        const dx = body.position.x - (source?.position.x ?? body.position.x - body.facing);
        const dy = body.position.y - (source?.position.y ?? body.position.y);
        const length = Math.hypot(dx, dy) || 1;
        body.death = {
          elapsed: 0,
          from: { ...body.position },
          direction: { x: dx / length, y: dy / length },
          round:
            actor.id === frame.scene.enemy && actor.side === 'enemy'
              ? frame.scene.round
              : undefined,
        };
        body.clip = undefined;
        body.pose = 'hit';
      }
    }
    const active = new Set(frame.layers.map((layer) => layer.event.id));
    for (const id of this.aims.keys()) if (!active.has(id)) this.aims.delete(id);
    for (const body of this.bodies.values()) {
      if (body.death || body.actor.id === shifting) continue;
      // Between releases, each fighter finds space around its own opponent.
      // No return-to-spawn step, and no movement is generated during a combat pause.
      if (
        frame.pending &&
        !accessible &&
        isArenaFighter(body.actor) &&
        body.actor.kind !== 'guardian' &&
        body.arrival === undefined &&
        !body.clip &&
        !frame.layers.some(
          (layer) =>
            !layer.impacted &&
            layer.event.source === body.actor.id &&
            isFighterRelease(body.actor, layer.event.cue?.emitter),
        )
      ) {
        const units = this.spatialUnits(footprints);
        const unit = units.find((entry) => entry.actor.id === body.actor.id);
        const step = unit ? this.skirmish.plan(unit, units, this.clock) : undefined;
        if (step) this.move(body, step.kind, step.to, step.duration, step.height);
      }
      if (isArenaFighter(body.actor) && !body.actor.stationary) {
        const targetId = this.skirmish.targetOf(body.actor);
        const target = targetId && this.bodies.get(targetId);
        const opposingRoot = body.actor.side === 'player' ? frame.scene.enemy : frame.scene.player;
        const opponent =
          target && !target.death && target.actor.alive && target.actor.side !== body.actor.side
            ? target
            : opposingRoot && this.bodies.get(opposingRoot);
        if (opponent && !opponent.death && opponent.actor.alive)
          body.facing = Math.sign(opponent.position.x - body.position.x) || body.facing;
      }
      const cast = [...frame.layers]
        .reverse()
        .find(
          (layer) =>
            layer.event.source === body.actor.id &&
            layer.event.pose !== 'idle' &&
            (body.actor.kind === 'artefact' ||
              isFighterRelease(body.actor, layer.event.cue?.emitter)),
        );
      body.pose = body.hit > 0 ? 'hit' : (cast?.event.pose ?? 'idle');
    }
    for (const { event, elapsed } of frame.layers) {
      if (!event.sacrificedActor) continue;
      const puppet = this.bodies.get(event.sacrificedActor.id);
      const aim = this.aims.get(event.id);
      if (!puppet || !aim) continue;
      const progress = Math.min(1, Math.max(0, (elapsed / event.contact - 0.25) / 0.75));
      const charge = progress * progress;
      puppet.position = {
        x: aim.from.x + (aim.to.x - aim.from.x) * charge,
        y: aim.from.y + (aim.to.y - aim.from.y) * charge,
      };
      puppet.facing = Math.sign(aim.to.x - aim.from.x) || puppet.facing;
      puppet.pose = 'offensive';
      puppet.lift = Math.sin(progress * Math.PI) * (accessible ? 0 : 12);
      puppet.clip = undefined;
      puppet.detonated = elapsed >= event.contact;
    }
    const present = new Set(frame.scene.actors.map((actor) => actor.id));
    for (const [id, body] of this.bodies) {
      if (
        !present.has(id) &&
        body.death &&
        body.death.elapsed >= ARENA_DEATH_SECONDS &&
        !frame.layers.some(
          (layer) =>
            layer.event.source === id ||
            layer.event.target === id ||
            layer.event.sacrificedActor?.id === id,
        )
      ) {
        this.bodies.delete(id);
        continue;
      }
      if (
        !present.has(id) &&
        !body.death &&
        !frame.layers.some(
          (layer) =>
            layer.event.source === id ||
            layer.event.target === id ||
            layer.event.sacrificedActor?.id === id,
        )
      )
        this.bodies.delete(id);
    }
    this.skirmish.retain(new Set(this.bodies.keys()));
    this.scene = frame.scene;
  }

  point(body: ArenaBody): ArenaPoint {
    if (body.actor.stationary) return { ...body.position };
    if (body.death) {
      const p = clamp(body.death.elapsed / ARENA_DEATH_SECONDS, 0, 1);
      const weight = arenaWeight(body.actor);
      const travel = 75 * weight.displacement * (1 - (1 - p) ** 3);
      return {
        x: body.death.from.x + body.death.direction.x * travel,
        y:
          body.death.from.y +
          body.death.direction.y * travel -
          Math.sin(p * Math.PI) * 30 * weight.lift +
          p * p * 30,
      };
    }
    if (body.arrival !== undefined) {
      const arrival = battleDeploymentMotion(
        'arrive',
        body.arrival / arenaWeight(body.actor).duration,
        body.actor.side === 'player' ? 420 : -420,
      );
      return {
        x: body.position.x + arrival.x,
        y:
          body.position.y -
          (arenaWeight(body.actor).heavy || !body.actor.isCultivator ? 0 : arrival.lift),
      };
    }
    return { x: body.position.x, y: body.position.y - body.lift };
  }

  visible(frame: ArenaFrame): ArenaBody[] {
    const ids = new Set(frame.scene.actors.map((actor) => actor.id));
    for (const layer of frame.layers) {
      ids.add(layer.event.source);
      ids.add(layer.event.target);
      if (layer.event.sacrificedActor) ids.add(layer.event.sacrificedActor.id);
    }
    return [...this.bodies.values()]
      .filter((body) =>
        body.death
          ? body.death.elapsed < ARENA_DEATH_SECONDS ||
            (body.death.round !== undefined && (body.death.fade ?? 0) < 0.18)
          : ids.has(body.actor.id) && body.actor.alive,
      )
      .sort((a, b) => a.position.y - b.position.y);
  }
}
