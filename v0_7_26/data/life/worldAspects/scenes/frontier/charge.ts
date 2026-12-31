import type { Position } from '../../../../../types/breakthrough';
import type { WorldSceneLocation } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { sceneRandom } from '../../../../../util/worldSceneAnimation';
import { scenePitch } from '../../../../../util/worldSceneSite';
import { rootRampart } from '../../../../vfx/materials/root-rampart';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { clawRakeSprite } from '../../../../vfx/sprites/claw-rake';
import { silkKnotSprite } from '../../../../vfx/sprites/silk-knot';
import { windSprite } from '../../../../vfx/sprites/wind';
import { arc, ease, mix, pulse } from '../shared/motion';
import { broodScene } from '../infested/brood';
import { clawScene } from '../infested/claw';
import { carapaceScene } from '../infested/carapace';
import { powderScene } from '../infested/powder';
import { stolenVoiceScene } from '../infested/stolenVoice';
import { firmamentConvergence } from '../../../../monsters/firmament/firmamentConvergence';
import { firmamentSentinel } from '../../../../monsters/firmament/firmamentSentinel';
import { hollowbackBeetle } from '../../../../monsters/lifeFlourishing/hollowbackBeetle';
import { latticefangStalker } from '../../../../monsters/lifeFlourishing/latticefangStalker';
import { bloomsporeRoostmoth } from '../../../../monsters/pillarCreation/bloomsporeRoostmoth';
import { jaderendStalker } from '../../../../monsters/pillarCreation/jaderendStalker';
import { cinderMote } from '../../../../monsters/soulshard/cinderMote';
import { cinderWraith } from '../../../../monsters/soulshard/cinderWraith';
import { bloomstoneColossus } from '../../../../monsters/yuMai/bloomstoneColossus';
import { jadewombMatron } from '../../../../monsters/yuMai/jadewombMatron';

function pack(tags: Set<string>) {
  if (tags.has('brood')) return { leader: jadewombMatron, minor: hollowbackBeetle };
  if (tags.has('bulwark')) return { leader: bloomstoneColossus, minor: hollowbackBeetle };
  if (tags.has('flame')) return { leader: cinderWraith, minor: cinderMote };
  if (tags.has('keystone')) return { leader: firmamentSentinel, minor: latticefangStalker };
  if (tags.has('border')) return { leader: firmamentConvergence, minor: cinderMote };
  if (tags.has('swarm') || tags.has('airborne'))
    return { leader: bloomsporeRoostmoth, minor: bloomsporeRoostmoth };
  if (tags.has('ambush')) return { leader: latticefangStalker, minor: latticefangStalker };
  return { leader: jaderendStalker, minor: jaderendStalker };
}

function flank(tags: Set<string>) {
  return tags.has('airborne')
    ? bloomsporeRoostmoth
    : tags.has('stalker')
      ? jaderendStalker
      : latticefangStalker;
}

function attackers(tags: Set<string>, count: number) {
  const { leader, minor } = pack(tags);
  if (count === 1) return [minor];
  return Array.from({ length: count * 2 + 1 }, (_, i) =>
    i === 0 ? leader : i % 3 === 0 ? flank(tags) : minor,
  );
}

/** Request the poses for this raid during the rally, before the first lunge. */
export function frontierArt(tags: Set<string>, count: number) {
  return [...new Set(attackers(tags, count))].flatMap((beast) => [
    beast.image,
    beast.offensiveImage?.image ?? beast.image,
    beast.hitImage?.image ?? beast.image,
  ]);
}

/** The first file determines which tracks each survivor can follow. */
export function frontierClues(tags: Set<string>, count: number) {
  return attackers(tags, count)
    .slice(0, count)
    .map((beast) => {
      if (beast === jadewombMatron) return broodScene;
      if (beast === hollowbackBeetle || beast === bloomstoneColossus) return carapaceScene;
      if (beast === bloomsporeRoostmoth) return powderScene;
      if (beast === cinderWraith || beast === cinderMote) return stolenVoiceScene;
      if (beast === jaderendStalker || beast === latticefangStalker) return clawScene;
    });
}

/** Measure distance normal to the actual border, before map foreshortening.
 * Mirroring the stage reverses the lateral axis of the formation too. */
export function formation(location: WorldSceneLocation) {
  const edge = location.marks?.edge ?? { x: 6.2, y: 0 };
  const approach = location.marks?.approach ?? { x: edge.x + 1, y: edge.y };
  const dx = approach.x - edge.x;
  const dy = (approach.y - edge.y) / scenePitch;
  const distance = Math.hypot(dx, dy) || 1;
  const nx = dx / distance,
    ny = dy / distance;
  const mirror = location.state.mirrored ? -1 : 1;
  const direction = Math.sign(nx) || mirror;
  const step = (base: Position, outward: number, side = 0) => ({
    x: base.x + outward * nx - side * ny,
    y: base.y + (outward * ny + side * nx) * scenePitch,
  });
  const alarm = -Number(location.state.approachSeconds ?? 0);
  const seed = Number(location.state.seed ?? 0);
  return { edge, approach, distance, nx, ny, mirror, direction, step, alarm, seed };
}

/** Bind each lane and strike once. Every frame derives the body, shadow,
 * projectile target and impact point from the same sampled position. */
export function charges(
  location: WorldSceneLocation,
  field: ReturnType<typeof formation>,
  marks: Position[],
  breach: number,
  last: number,
) {
  const { edge, step, distance, nx, ny, alarm, seed, direction, mirror } = field;
  const wave = marks.length > 1;
  const beasts = attackers(location.tags, marks.length);
  return beasts.map((beast, i) => {
    const chief = i === 0;
    const lane = chief ? breach : i % marks.length;
    const mark = marks[lane];
    const heavy = beast === bloomstoneColossus || beast === jadewombMatron;
    const fire = beast === cinderMote || beast === cinderWraith;
    const spider = beast === latticefangStalker;
    const celestial = beast === firmamentSentinel || beast === firmamentConvergence;
    const flight =
      location.tags.has('airborne') || fire || celestial || beast === bloomsporeRoostmoth;
    const impact = fire
      ? cinderHitSprite
      : heavy
        ? rootRampart
        : spider
          ? silkKnotSprite
          : flight
            ? windSprite
            : clawRakeSprite;
    const stagger = sceneRandom(seed ^ (i * 4231));
    const size = chief ? (wave ? 4.98 : 4.06) : (heavy ? 3.47 : 2.54) + 0.53 * stagger;
    const strike = chief ? (wave ? 10 : 5) : 1.24 + (6.55 * (i - 1)) / (beasts.length - 2);
    const fall = chief ? last : strike + 1.16;
    const side = ((mark.y - edge.y) * nx) / scenePitch - (mark.x - edge.x) * ny;
    const depth = (edge.x - mark.x) * nx + ((edge.y - mark.y) * ny) / scenePitch;
    const row = Math.floor((i - 1) / marks.length);
    const initialRank = 4.85 * row + (flight ? 0.18 * Math.abs(side) : stagger);
    const staggerBack = chief && wave;

    function sample(t: number, tracks: WorldSceneTrack[]) {
      const age = t - fall;
      const opacity =
        ease(t - alarm, chief ? 0 : stagger * 0.55, 0.92) * (1 - ease(age, 0.91, 2.07));
      if (opacity <= 0) return;

      // The two files part before their leader charges the selected flank.
      const rank = chief
        ? wave
          ? 8.72 * (1 - ease(t, 4.2, 8.62))
          : 0
        : initialRank * (1 - ease(t, 0, strike - 1.16));
      const advance = alarm < 0 ? 1 - ease(t, alarm, 0) : 0;
      const outward =
        advance * (distance - (wave ? 5.1 : 0)) +
        rank +
        0.54 * Math.sin(2.2 * t + i) +
        (chief ? 0 : 0.63);
      const line = step(
        edge,
        outward,
        (chief ? 0 : side) + mirror * 0.57 * Math.sin(t * 1.61 + i * 3),
      );
      const wind = pulse(t, strike - 1.82, strike - 1.32, strike - 1.08);
      const feint = wave ? 0 : pulse(t, heavy ? 0.4 : 0, 1.58, spider ? 2.36 : 2.95);
      const lunge = ease(t, strike - (chief ? 1.63 : 1.18), strike - 0.04) + feint;
      const push = ease(t, strike + 0.06, strike + (staggerBack ? 0.93 : 0.58));
      const near = step(
        mark,
        mix(chief ? 2.68 : 2.26, staggerBack ? depth - 1.29 : chief ? 4.23 : 3.38, push),
        staggerBack ? -side * 0.32 * push : 0,
      );
      const swerve = flight ? 2 : spider ? (feint ? 2.42 : -2.42) : 0.72;
      const p = step(
        { x: mix(line.x, near.x, lunge), y: mix(line.y, near.y, lunge) },
        wind * 0.77,
        mirror * (i % 2 ? -1 : 1) * arc(lunge) * swerve,
      );
      const down = ease(age, 0.03, 0.57);
      const stride = Math.sin(t * (heavy ? 5 : 9) + stagger * 19);
      const gait = flight
        ? mix(1.9 + 0.56 * stride, 0.46, lunge)
        : Math.abs(stride) * 0.26 * (1 - lunge);
      const leap = arc(lunge) * (flight ? 2.64 : heavy || spider ? 0.63 : 1.42);
      const lift = (gait + leap) * (1 - down);
      const recoil = pulse(age, -0.08, 0.05, 0.34) + (wave ? 0 : pulse(t, 1.75, 2.06, 2.41));
      const lean = (0.27 * arc(lunge) - wind * 0.17 - 0.34 * recoil) * (1 - down);
      const hit = age >= 0 || recoil > 0.3 || (staggerBack && t > 11.67);
      const bite = (t > strike - 0.73 && t < strike + 0.32) || (!wave && t > 1.03 && t < 1.82);
      const facing = Math.abs(mark.x - p.x) < 0.7 ? -direction : Math.sign(mark.x - p.x);
      const pose = hit ? beast.hitImage : bite && !celestial ? beast.offensiveImage : undefined;
      tracks.push(
        {
          kind: 'shadow',
          ...p,
          width: size * 1.04,
          height: size * 0.32,
          opacity: (opacity * 0.56) / (1 + lift * 0.48),
        },
        {
          kind: 'figure',
          ...p,
          image: pose?.image ?? beast.image,
          height: size,
          lift,
          opacity,
          shadow: false,
          facing: facing < 0 ? 'backward' : 'forward',
          center: { height: 0.5 * (1 - down), width: 0.28 * down },
          lean: facing * (lean - down * 1.53),
          widthScale: 1 - 0.42 * down,
        },
      );
      return { ...p, torso: lift + size * 0.51 };
    }
    return { lane, chief, strike, fall, impact, sample };
  });
}
