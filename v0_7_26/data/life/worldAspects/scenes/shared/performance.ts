import type { WorldSceneAnimation } from '../../../../../types/worldSceneAnimation';
import type {
  WorldBeat,
  WorldFormation,
  WorldMark,
} from '../../../../../types/worldSceneChoreography';
import type {
  WorldScenePlane,
  WorldScenePoint,
  WorldSceneSite,
} from '../../../../../types/worldSceneSite';
import type {
  WorldIllustration,
  WorldPose,
  WorldShot,
  WorldStrike,
} from '../../../../../types/worldSceneIllustration';
import type { WorldSceneInputs } from '../../../../../types/worldScene';
import type { Translatable } from '../../../../../types/translatable';
import { choreograph, sampleAttachment } from '../../../../../util/worldSceneChoreography';
import { interpolate } from '../../../../../util/worldSceneAnimation';
import {
  actorLayers,
  combatPoses,
  combatProps,
  effectProp,
  figureHeight,
  paintedFoot,
  paintedHand,
} from './performers';
import { hexRadius, scenePitch } from '../../../../../util/worldSceneSite';
import { compose } from './composition';
import { bladeStyle } from './equipment';
import { inhabitant } from './inhabitant';
import type { Action } from './actions';

interface Cue<Role extends string> {
  kind: 'burst' | 'slash' | 'trail';
  from: Role;
  to: Role;
}
type Beat<Role extends string> = WorldBeat<Role, Action, Cue<Role>>;
type Formation = WorldFormation<string, Action, Cue<string>>;
interface Cast<Role extends string> {
  roles: readonly Role[];
  /** A second image can take its appearance from another role. */
  echoes?: Partial<Record<Role, Role | ((variant: { alternative: boolean }) => Role)>>;
  summons?: readonly Role[];
  /** Alternate figure or creature for a role. */
  looks?: Partial<Record<Role, string>>;
  equipment: Role;
}

const flat: WorldScenePlane = { x: 0, z: 0, dx: 1, dz: 0, project: (x, z) => [x, z] };
const vertical = Math.sqrt(1 - scenePitch * scenePitch);
interface Injury<Role extends string> {
  role: Role;
  apply(inputs: WorldSceneInputs): void;
}
const impact = 0.53;

function poseCast(
  frame: Formation,
  cast: Cast<string>,
  plane: WorldScenePlane,
  time: number,
  variant: number,
  mount: (id: string) => string,
) {
  const { cue, progress, duration } = frame;
  const attacking = cue && cue.kind !== 'trail' && cue.from !== cue.to;
  const actors = cast.roles.map((id, i): WorldPose => {
    const move = frame.cast.get(id);
    if (!move) throw Error('Missing scene role ' + id);
    const { action, x, z, height: h, speed, swimming, airborne } = move;
    const other =
      cue?.from === id
        ? cue.to
        : cue?.to === id
          ? cue.from
          : cast.roles[(i + 1) % cast.roles.length];
    const partner = frame.cast.get(other);
    let { vx, vz } = move;
    if (speed < 0.003 && partner) {
      vx = partner.x - x;
      vz = partner.z - z;
    }
    const length = Math.hypot(vx, vz);
    vx = length > 0.00001 ? vx / length : plane.dx;
    vz = length > 0.00001 ? vz / length : plane.dz;
    const age = action.pose === 'hit' ? (progress - impact) * duration : move.sinceArrival;
    const effort = action.hold
      ? interpolate(age / 0.27, 'smoothstep')
      : Math.sin(Math.PI * interpolate(age / (action.pose === 'bow' ? 1.35 : 1.05)));
    const combat =
      attacking &&
      ((cue.from === id && ['strike', 'cast'].includes(action.pose)) ||
        (cue.to === id && action.pose === 'hit'));
    const acting = effort > 0.015 && !action.gait && !combat;
    const echo = cast.echoes?.[id];
    return {
      id,
      look: cast.looks?.[id] ?? id,
      participant: typeof echo === 'function' ? echo({ alternative: variant === 1 }) : (echo ?? id),
      echo: !!cast.echoes?.[id],
      x,
      z,
      h,
      vx,
      vz,
      speed,
      poseTime: time,
      phase: 1.9 * i + 0.7 * variant,
      gait:
        action.gait === 'jump'
          ? 'jump'
          : swimming
            ? 'swim'
            : speed > 0.002 && !airborne
              ? action.gait === 'run'
                ? 'run'
                : 'walk'
              : 'idle',
      sword: airborne && !swimming ? mount(id) : undefined,
      action: acting ? action.pose : 'idle',
      combatPose: acting && action.pose === 'strike' ? 'offensive' : undefined,
      combatLean: acting ? (vx < 0 ? -1 : 1) * (action.lean ?? 0) * effort * 0.48 : 0,
      combatDip: acting ? (action.dip ?? 0) * effort * 0.82 : 0,
    };
  });
  const source = actors.find((a) => a.id === cue?.from);
  const target = actors.find((a) => a.id === cue?.to);
  if (!attacking || !source || !target) return { actors, source, target };
  const strike: WorldStrike = {
    from: source.id,
    to: target.id,
    at: frame.start + duration * impact,
    kind:
      cue.kind === 'burst' ? 'bolt' : ['grazer', 'beast'].includes(source.look) ? 'claw' : 'slash',
    result: frame.cast.get(target.id)?.action.block ? 'block' : 'hit',
  };
  return { actors: combatPoses(time, [strike], actors), strike, source, target };
}

function stage(
  frame: Formation,
  cast: Cast<string>,
  plane: WorldScenePlane,
  time: number,
  variant: number,
  mount: (id: string) => string,
  art: WorldIllustration,
) {
  const result = poseCast(frame, cast, plane, time, variant, mount);
  const { actors } = result;
  const lift = plane.surfaceLift;
  const origin = lift?.(plane) ?? 0;
  function attach(actor: WorldPose, point: WorldScenePoint) {
    if (lift) point[1] += origin - lift(actor);
    return point;
  }
  const poses = Object.fromEntries(actors.map((actor) => [actor.id, actor]));
  const shot: WorldShot = {
    cast: poses,
    actors,
    site: plane,
    project: plane.project,
    beat: frame.beat,
    u: frame.progress,
    n: frame.position,
    t: time,
    variant,
    follow(path, point) {
      return sampleAttachment(
        path,
        frame.position,
        (anchor) => {
          if (typeof anchor === 'string') return point(anchor);
          const role =
            'hand' in anchor ? anchor.hand : 'foot' in anchor ? anchor.foot : anchor.chest;
          const actor = poses[role];
          if (!actor) throw Error('Missing anchor ' + role);
          if ('hand' in anchor) return attach(actor, paintedHand(actor, time));
          const feet = attach(actor, paintedFoot(actor));
          if ('chest' in anchor) feet[1] -= figureHeight(actor) * 0.5;
          return feet;
        },
        'smoothstep',
      );
    },
    hand: (actor) => attach(actor, paintedHand(actor, time)),
    foot: (actor) => attach(actor, paintedFoot(actor)),
    bodyHeight: figureHeight,
  };
  art.stageActors?.(actors, shot);
  for (const a of actors)
    if (a.sword !== undefined) a.swordProgress ??= interpolate((a.h - 0.008) / 0.11, 'smoothstep');
  return { ...result, shot, frame };
}

function illustrate(
  inputs: WorldSceneInputs,
  plane: WorldScenePlane,
  cast: Cast<string>,
  art: WorldIllustration,
  at: (time: number) => ReturnType<typeof stage>,
  duration: number,
  time: number,
) {
  const { actors, strike, source, target, shot, frame } = at(time);
  const depths = actors.map((a) => a.z + (a.h * scenePitch) / vertical);
  const lift = interpolate(Math.min(time, duration - time) / 0.86, 'smoothstep');
  for (const a of actors) {
    if (a.sword)
      a.sword = bladeStyle(
        inputs.participants[a.participant] ?? inputs.participants[cast.equipment],
      );
    if (a.echo || !inputs.participants[a.id]) continue;
    a.h *= lift;
    if (a.sword) a.swordProgress = (a.swordProgress ?? 1) * lift;
  }
  const { layer, tracks } = compose(
    inputs.location.site ?? plane,
    actors,
    inputs.participants,
    cast.equipment,
  );

  if (art.terrainIllustration)
    layer(Math.min(...depths) - 0.031, (g) => art.terrainIllustration?.(g, shot));
  if (art.illustrate)
    layer(art.illustrationBehind ? Math.min(...depths) - 0.03 : Math.max(...depths) + 0.031, (g) =>
      art.illustrate?.(g, shot),
    );
  const effects = strike
    ? combatProps(time, [strike], (t) => at(t).actors)
    : frame.cue && source && target
      ? [effectProp(frame.cue.kind === 'trail' ? 'trail' : 'spark', source, target, frame.progress)]
      : [];
  for (const p of [...effects, ...actorLayers(actors, time)])
    layer(p.sortZ ?? p.z, (g) => p.draw(g));
  return tracks;
}

/** Bind a cast once for all branches. Named actions and targets are checked against
 * the declared roles. Variation selects the corresponding prop paths and staging. */
export function performance<const Role extends string>(
  activity: Translatable,
  cast: Cast<Role>,
  art: WorldIllustration,
) {
  const roles = cast.roles;
  const marks = new Map<Role, WorldMark>();
  for (const [i, id] of roles.entries()) {
    const look = cast.looks?.[id] ?? id;
    marks.set(id, {
      forward: (i - (roles.length - 1) / 2) * 0.09,
      lateral: 0.02 * (i % 2),
      altitude: 0,
      swims: look === 'fish' || look === 'river-spirit',
    });
  }
  function take(
    variant: number,
    beats: readonly Beat<Role>[],
    injury?: Injury<Role>,
  ): WorldSceneAnimation {
    const timed = beats.map((beat) => {
      const actions = { ...beat.actions };
      for (const [i, id] of roles.entries()) {
        const action = actions[id];
        if (action.gait === 'fly' || action.gait === 'land')
          actions[id] = { ...action, altitude: action.gait === 'fly' ? 0.31 + i * 0.055 : 0 };
      }
      return { ...beat, actions };
    });
    const timeline = choreograph<Role, Action, Cue<Role>>(marks, timed);
    const duration = Number(timeline.duration.toFixed(10));
    // A losing rider lands before the fall. The wound interrupts the rehearsed exit.
    let fall: number | undefined;
    if (injury) {
      const hit = beats.findLastIndex((b) => b.actions[injury.role].pose === 'hit');
      if (hit < 0) throw Error('A wound needs an impact beat.');
      const landing = beats[hit + 1]?.actions[injury.role].gait === 'land';
      fall = Math.min(duration, timeline.ends[landing ? hit + 1 : hit]);
    }
    function bind(inputs: WorldSceneInputs) {
      const site = inputs.location.site;
      const plane = site ? (art.prepareSite?.(site) ?? site) : flat;
      const mount = (id: string) =>
        bladeStyle(inputs.participants[id] ?? inputs.participants[cast.equipment]);
      const sample = (time: number) =>
        stage(timeline.sample(time, plane), cast, plane, time, variant, mount, art);
      return { sample, plane };
    }
    return {
      kind: 'animation',
      activity,
      duration,
      updates:
        injury && fall !== undefined
          ? [{ at: fall, landing: injury.role, apply: injury.apply }]
          : undefined,
      path(inputs) {
        const { sample, plane } = bind(inputs);
        const origin = inputs.location.site ?? plane;
        return (time) =>
          Object.fromEntries(
            sample(time).actors.map((a) => [
              a.id,
              {
                x: (a.x - origin.x) * hexRadius,
                y: (a.z - origin.z) * hexRadius * scenePitch,
                lift: a.h * hexRadius,
                dir: a.vx < 0 ? -1 : 1,
              },
            ]),
          );
      },
      tracks(inputs) {
        const { sample, plane } = bind(inputs);
        const select = inputs.inhabitant ?? inhabitant;
        // Every independent role occupies a place in the population sequence.
        // An echo borrows its visible appearance after that allocation.
        const summoned = cast.roles
          .filter((role) => !inputs.participants[role])
          .map((role, index) => ({
            role,
            appearance: select(
              (inputs.participants[cast.equipment].seed ?? 0) + index + variant + 1,
            ),
          }));
        const at = (time: number) => {
          const result = sample(time);
          for (const actor of result.actors) {
            if (!actor.echo && cast.summons?.some((role) => role === actor.id))
              actor.appearance = summoned.find((member) => member.role === actor.id)?.appearance;
            if (injury && fall !== undefined && time >= fall && actor.id === injury.role)
              actor.alpha = 0;
          }
          return result;
        };
        return (time) => illustrate(inputs, plane, cast, art, at, duration, time);
      },
    };
  }
  return {
    site: (site: WorldSceneSite, features: WorldSceneInputs['features']) => {
      const landmark = features.landmark;
      if (landmark && (site.feature?.q !== landmark.cell.q || site.feature.r !== landmark.cell.r))
        return false;
      return art.acceptSite?.(site.cell, site.feature, site.survey) ?? true;
    },
    beat: (duration: number, actions: Record<Role, Action>, cue?: Cue<Role>): Beat<Role> => ({
      duration,
      actions,
      cue,
    }),
    /** Several actions can share one continuous prop movement. */
    phrase: (...beats: Beat<Role>[]) => {
      const total = beats.reduce((sum, beat) => sum + beat.duration, 0);
      return beats.map((beat) => ({ ...beat, span: beat.duration / total }));
    },
    opening: (beats: readonly Beat<Role>[], injury?: Injury<Role>) => take(0, beats, injury),
    alternative: (beats: readonly Beat<Role>[], injury?: Injury<Role>) => take(1, beats, injury),
    finale: (beats: readonly Beat<Role>[], injury?: Injury<Role>) => take(2, beats, injury),
  };
}
