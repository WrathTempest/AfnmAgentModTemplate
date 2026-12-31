import type {
  WorldIllustrationLayer,
  WorldPose,
  WorldStrike,
} from '../../../../../types/worldSceneIllustration';
import type { WorldScenePoint } from '../../../../../types/worldSceneSite';
import { frame, paintSprite, pitch2, propScale, shadow } from './drawing';

interface PaintedStrike extends Pick<WorldStrike, 'from' | 'to' | 'at'> {
  kind: keyof typeof styles;
  result: WorldStrike['result'] | 'miss';
  guard?: string;
}
import { residentHeight } from '../../../../../util/worldSceneSite';
const vertical2 = Math.sqrt(1 - pitch2 * pitch2);
const clamp6 = (n) => Math.max(0, Math.min(1, n));
const mix3 = (a, b, t) => a + (b - a) * t;
const smooth2 = (n) => ((n = clamp6(n)), n * n * (3 - 2 * n));
const styles = {
  slash: { sheet: 'steel', wind: 0.46, flight: 0.14, decay: 0.44, size: 0.122 },
  claw: { sheet: 'rake', wind: 0.37, flight: 0.13, decay: 0.47, size: 0.105 },
  fist: { sheet: 'gold', wind: 0.52, flight: 0.14, decay: 0.46, size: 0.122 },
  bolt: { sheet: 'qi', wind: 0.49, flight: 0.57, decay: 0.47, size: 0.119 },
  ward: { sheet: 'seal', wind: 0.61, flight: 0.38, decay: 0.76, size: 0.145 },
  thunder: { sheet: 'thunder', wind: 0.66, flight: 0.45, decay: 0.64, size: 0.225 },
  root: { sheet: 'thorns', wind: 0.63, flight: 0.54, decay: 0.81, size: 0.167 },
  tide: { sheet: 'geyser', wind: 0.52, flight: 0.54, decay: 0.75, size: 0.176 },
};
function facing(a, b) {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    d = Math.hypot(dx, dz);
  return d > 1e-3 ? { vx: dx / d, vz: dz / d } : { vx: a.vx || 1, vz: a.vz || 0 };
}
function combatPoses(t: number, beats: PaintedStrike[], actors: WorldPose[]): WorldPose[] {
  const byId = new Map(actors.map((a) => [a.id, a]));
  const cues = new Map();
  function cue(a, b, weight, pose, angle, drop) {
    if ((cues.get(a.id)?.weight ?? -1) > weight) return;
    const dir = facing(a, b),
      side = dir.vx < 0 ? -1 : 1;
    cues.set(a.id, {
      weight,
      changes: { ...dir, combatPose: pose, combatLean: side * angle, combatDip: drop },
    });
  }
  for (const beat of beats) {
    const age = t - beat.at,
      style = styles[beat.kind];
    if (!style || age < -style.wind - style.flight || age > style.decay + 0.18) continue;
    const from = byId.get(beat.from),
      to = byId.get(beat.to);
    if (!from || !to) continue;
    if (age < -style.flight) {
      const u = clamp6((age + style.wind + style.flight) / style.wind);
      cue(from, to, 1, 'ready', -0.105 * smooth2(u), 0.045 * smooth2(u));
    } else if (age < 0.25) {
      const u = clamp6((age + style.flight) / (style.flight + 0.25));
      cue(from, to, 3, 'offensive', 0.145 * Math.sin(Math.PI * u), 0.025);
    }
    if (beat.result === 'block' && age > -0.3 && age < 0.55) {
      const u = clamp6((age + 0.3) / 0.85);
      cue(to, from, 4, 'defensive', -0.09 * Math.sin(u * Math.PI), 0.055 * Math.sin(u * Math.PI));
    } else if (beat.result === 'miss' && age > -0.17 && age < 0.32) {
      const u = clamp6((age + 0.17) / 0.49);
      cue(to, from, 2, 'ready', -0.19 * Math.sin(Math.PI * u), 0.07 * Math.sin(Math.PI * u));
    } else if (beat.result !== 'block' && beat.result !== 'miss' && age >= 0 && age < 0.46) {
      const recoil = (1 - Math.exp(-age * 55)) * Math.exp(-age * 7);
      cue(to, from, 5, 'hit', -0.33 * recoil, 0.13 * recoil);
    }
  }
  return actors.map((a) => (cues.has(a.id) ? { ...a, ...cues.get(a.id).changes } : a));
}
function socket(actor, torso) {
  const chest =
    propScale * (actor.gait === 'swim' ? 6e-3 : actor.look === 'grazer' ? 0.039 : 0.032);
  return { x: actor.x, z: actor.z, h: actor.h ?? 0, up: torso ? chest * (actor.size ?? 1) : 0 };
}
const screenY = (p) => p.z * pitch2 - p.h * vertical2 - p.up;
const blendPoint = (a, b, u) => ({
  x: mix3(a.x, b.x, u),
  z: mix3(a.z, b.z, u),
  h: mix3(a.h, b.h, u),
  up: mix3(a.up, b.up, u),
});
function stamp(
  sheet,
  anchor,
  frame2,
  size,
  alpha = 1,
  { angle = 0, flip = false, foot = false } = {},
) {
  return {
    x: anchor.x,
    z: anchor.z,
    width: size + 0.04,
    height: anchor.h * vertical2 + size + 0.09,
    sortZ: anchor.z + (anchor.h * pitch2) / vertical2 + 0.029,
    draw(ctx) {
      if (alpha <= 8e-3) return;
      const [dw, dh] = ctx.effectSize('combat-' + sheet, propScale * size);
      ctx.save();
      ctx.globalAlpha *= clamp6(alpha);
      ctx.translate(anchor.x, screenY(anchor));
      if (angle) ctx.rotate(angle);
      if (flip) ctx.scale(-1, 1);
      ctx.effect('combat-' + sheet, clamp6(frame2), 0, dh * (foot ? -0.43 : -0.01), dw, dh);
      ctx.restore();
    },
  };
}
function combatProps(
  t: number,
  beats: PaintedStrike[],
  sampleActors: (time: number, seed: number) => WorldPose[],
  seed = 0.5,
): WorldIllustrationLayer[] {
  const props: WorldIllustrationLayer[] = [],
    samples = new Map();
  function at3(time, id) {
    if (!samples.has(time))
      samples.set(time, new Map(sampleActors(Math.max(0, time), seed).map((a) => [a.id, a])));
    return samples.get(time).get(id);
  }
  for (const b of beats) {
    const s = styles[b.kind],
      age = t - b.at;
    if (!s || age < -s.wind - s.flight || age >= s.decay) continue;
    const from = at3(age < -s.flight ? t : b.at - s.flight, b.from);
    const target = at3(b.at, b.to);
    if (!from || !target) continue;
    const src2 = socket(from, true),
      dest = socket(target, true),
      feet = socket(target, false);
    const aim = facing(from, target),
      left = aim.vx < 0;
    const angle = Math.atan2(screenY(dest) - screenY(src2), dest.x - src2.x);
    const side = b.result === 'block' ? -0.033 : b.result === 'miss' ? 0.1 : 0;
    dest.x += side * aim.vx;
    dest.z += side * aim.vz;
    feet.x += side * aim.vx;
    feet.z += side * aim.vz;
    src2.x += aim.vx * 0.012;
    src2.z += aim.vz * 0.012;
    const planted = b.kind === 'root' || b.kind === 'tide' || b.kind === 'thunder';
    const melee = ['slash', 'claw', 'fist'].includes(b.kind);
    const physicalParry = b.result === 'block' && (b.kind === 'slash' || b.guard === 'brace');
    if (age < -s.flight) {
      const u = smooth2((age + s.wind + s.flight) / s.wind);
      if (!melee || b.kind === 'fist') {
        const sigil =
          b.kind === 'ward' || b.kind === 'root' ? 'seal' : b.kind === 'fist' ? 'gold' : 'qi';
        props.push(stamp(sigil, src2, 0.1 + u * 0.15, 0.02 + 0.03 * u, u * 0.84));
      } else if (u > 0.55 && b.kind === 'slash') {
        props.push(stamp('steel', src2, 0.02, 0.027 + 0.011 * u, (u - 0.55) * 1.5, { flip: left }));
      }
    } else if (age < 0) {
      const u = clamp6(1 + age / s.flight),
        loc = blendPoint(src2, dest, u * u);
      if (b.kind === 'bolt') {
        props.push(stamp('bolt', loc, u, 0.093, 0.98, { angle }));
      } else if (planted) {
        if (b.kind === 'thunder') {
          props.push(stamp('seal', feet, 0.14 + u * 0.25, 0.043 + 0.035 * u, 0.3 + 0.35 * u));
        } else
          for (let i = 0; i < 3; i++) {
            const v = u * 3.1 - i;
            if (v < 0 || v > 1.6) continue;
            const p = blendPoint({ ...src2, up: 0 }, feet, (i + 1) / 4);
            props.push(
              stamp(
                s.sheet,
                p,
                clamp6(v / 1.6),
                0.055 + i * 0.012,
                Math.min(1, v * 4, 1.6 - v) * 0.92,
                { foot: true },
              ),
            );
          }
      } else if (b.kind === 'ward') {
        props.push(stamp('seal', dest, u * 0.35, 0.035 + 0.094 * u, 0.35 + 0.55 * u));
      } else {
        props.push(stamp(s.sheet, loc, u * 0.35, 0.042 + 0.054 * u, 0.84, { flip: left }));
      }
      if (b.result === 'block' && !physicalParry && age > -0.22) {
        const guard = clamp6((age + 0.22) / 0.22);
        props.push(stamp('seal', dest, 0.2, 0.082 + 0.026 * guard, 0.93 * guard));
      }
    } else {
      const u = clamp6(age / s.decay);
      if (physicalParry) {
        props.push(stamp(s.sheet, dest, u, 0.08, (1 - u) * 0.94, { flip: left }));
        if (u > 0.12 && u < 0.78)
          props.push(stamp('shards', dest, (u - 0.12) / 0.66, 0.061, 1 - u, { flip: !left }));
      } else if (b.result === 'block') {
        props.push(stamp('seal', dest, 0.25 + 0.75 * u, 0.114, 0.86 - u * 0.3));
        if (b.kind !== 'ward' && u < 0.82) {
          const contact = { ...(planted ? feet : dest) };
          contact.x -= aim.vx * 0.018;
          contact.z -= aim.vz * 0.018;
          props.push(
            stamp(s.sheet, contact, u / 0.82, s.size * 0.78, 1 - u * 0.6, {
              flip: left,
              foot: planted,
            }),
          );
        }
        if (u > 0.26 && u < 0.82)
          props.push(
            stamp('shards', dest, (u - 0.26) / 0.56, 0.075, 0.69 * (1 - u), { flip: left }),
          );
      } else if (b.result === 'miss' && b.kind === 'bolt') {
        const flyby = { ...dest, x: dest.x + aim.vx * u * 0.21, z: dest.z + aim.vz * u * 0.21 };
        props.push(stamp('bolt', flyby, u, 0.082, 1 - u, { angle }));
      } else {
        const missed = b.result === 'miss',
          anchor = planted ? feet : dest;
        props.push(
          stamp(s.sheet, anchor, u, s.size * (missed ? 0.85 : 1), missed ? (1 - u) * 0.74 : 1, {
            flip: left,
            foot: planted,
          }),
        );
      }
    }
  }
  return props;
}
const vertical3 = Math.sqrt(1 - pitch2 * pitch2);
const heights = {
  forgemaster: 0.071,
  calligrapher: 0.067,
  sage: 0.071,
  weaver: 0.06,
  mirror: 0.068,
  invoker: 0.057,
  kongyu: 0.039,
  traveller: 0.061,
  porter: 0.057,
  scribe: 0.055,
  hunter: 0.068,
  elder: 0.061,
  scout: 0.063,
  rider: 0.063,
  grazer: 0.082,
  beast: 0.066,
  fish: 0.034,
  'river-spirit': 0.086,
};
const blades = {
  jade: { length: 0.124, glint: '#aecbc6' },
  starflash: { length: 0.15, glint: '#bfb8de' },
  voidflash: { length: 0.14, glint: '#a09bbf' },
  cleaver: { length: 0.158, glint: '#a4c0d5' },
};
Object.assign(blades, {
  ember: { length: 0.15 },
  tide: { length: 0.153 },
  bloom: { length: 0.13 },
  frost: { length: 0.145 },
  sun: { length: 0.133 },
  azure: { length: 0.141 },
});
const cargoHeights = { basket: 0.022, parcel: 0.017, scroll: 0.013 };
for (const k of Object.keys(cargoHeights)) cargoHeights[k] *= propScale;
function oval4(ctx, x, y, rx, ry, _colour) {
  shadow(ctx, [x, y], rx * 2, ry * 2, 0.4);
}
function cargo(ctx, kind, h) {
  paintSprite(ctx, kind, [0, -h * 0.49], kind === 'scroll' ? 1.6 * h : h * 1.08);
}
function actionArt(actor) {
  const pose =
    actor.combatPose ??
    {
      cast: 'offensive',
      guard: 'defensive',
      yield: 'defensive',
      hit: 'hit',
      down: 'hit',
    }[actor.action];
  if (pose && pose !== 'ready') {
    const beast = ['grazer', 'beast', 'fish', 'kongyu'].includes(actor.look);
    if (!(beast && pose === 'defensive')) return actor.look + '-' + pose;
  }
  if (actor.action === 'strike' && (actor.look === 'hunter' || actor.look === 'scout'))
    return actor.look + '-pose';
  if (actor.action === 'gather' && actor.look === 'traveller') return 'traveller-pose';
  if (actor.action === 'bow' && actor.look === 'porter') return 'porter-pose';
  return actor.look;
}
const grips = {
  traveller: [
    [-0.26, -0.608],
    [-5e-3, -0.608],
    [0.025, -0.471],
    [-0.225, -0.5],
    [-0.27, -0.441],
  ],
  porter: [
    [0.279, -0.422],
    [0.147, -0.676],
    [0.034, -0.539],
    [0.108, -0.667],
    [0.191, -0.52],
  ],
  scout: [
    [0.191, -0.745],
    [0.591, -0.72],
    [0.591, -0.72],
    [0.152, -0.824],
    [-0.279, -0.618],
  ],
  rider: [[0.157, -0.618], null, [0.157, -0.569], [0.196, -0.696], [0.078, -0.686]],
  scribe: [[-0.221, -0.353], null, [0.162, -0.578], [0.172, -0.588], [0.108, -0.539]],
  hunter: [
    [-0.191, -0.471],
    [-0.353, -0.588],
    [-0.363, -0.588],
    [-0.181, -0.676],
    [0.196, -0.696],
  ],
  elder: [[0.24, -0.676], null, [0.324, -0.794], [0.201, -0.696], [0.118, -0.755]],
  sage: [[0.137, -0.637], null, [0.398, -0.651], [0.132, -0.676], [0.24, -0.559]],
  forgemaster: [[0.172, -0.569], null, [0.221, -0.52], [0.137, -0.667], [0.201, -0.647]],
  invoker: [[0.221, -0.471], null, [0.162, -0.559], [0.23, -0.627], [0.181, -0.52]],
  mirror: [[-0.064, -0.529], null, [0.25, -0.627], [0.162, -0.569], [0.221, -0.598]],
  calligrapher: [[-0.078, -0.588], null, [0.103, -0.647], [0.118, -0.627], [0.216, -0.52]],
  weaver: [[0.338, -0.5], null, [0.162, -0.588], [0.059, -0.569], [0.216, -0.52]],
  beast: [[0.23, -0.275], null, [0.265, -0.608], null, [0.206, -0.275]],
  grazer: [[0.211, -0.618], null, [0.25, -0.559], null, [0.284, -0.608]],
  fish: [[0.392, -0.461], null, [0.29, -0.47], null, [0.27, -0.608]],
  'river-spirit': [[0.211, -0.539], null, [0.289, -0.52], [0.304, -0.686], [0.299, -0.48]],
  kongyu: [[0.407, -0.206], null, [0.225, -0.245], null, [0.417, -0.745]],
};
const stanceX = {
  traveller: [-0.025, 0.054, -0.064, -0.02, -0.044],
  porter: [0.074, -0.02, -0.025, 0, 0.015],
  scout: [-0.044, -0.118, -0.118, 0.015, -0.142],
  rider: [-0.039, 0, -0.029, 0, -0.029],
  scribe: [-5e-3, 0, -0.093, -0.044, -0.02],
  hunter: [-0.044, -0.147, -0.147, -0.034, 0.147],
  elder: [-5e-3, 0, 0.059, -5e-3, 0.01],
  sage: [-0.029, 0, -0.145, -0.064, 0.132],
  forgemaster: [0.015, 0, 0.113, -0.029, 5e-3],
  invoker: [0.015, 0, -0.025, 0.044, 0.034],
  mirror: [-0.025, 0, 0.103, 0.064, 0.025],
  calligrapher: [0.02, 0, 0.025, 0.088, 0.078],
  weaver: [0.054, 0, 5e-3, 0.049, 0.039],
};
for (const k of Object.keys(heights))
  heights[k] = stanceX[k] ? residentHeight : heights[k] * propScale;
const paintColumns = { '': 0, '-pose': 1, '-offensive': 2, '-defensive': 3, '-hit': 4 };
const paintColumn = (actor) => paintColumns[actionArt(actor).slice(actor.look.length)] ?? 0;
const figureHeight = (a: WorldPose): number =>
  (heights[a.look] ?? cargoHeights[a.look]) * (a.size ?? 1);
const paintedFoot = (a: WorldPose): WorldScenePoint => [
  a.x,
  a.z * pitch2 - Math.max(0, a.h ?? 0) * vertical3,
];
function figurePose(ctx, a, t, bodyH, elev) {
  const phase = a.phase ?? 0,
    dir = a.vx < -1e-3 ? -1 : 1;
  const swimming =
    a.gait === 'swim' || (a.gait !== 'jump' && (a.look === 'fish' || a.look === 'river-spirit'));
  const moving = a.speed > 0 && (a.gait === 'walk' || a.gait === 'run');
  const step3 = Math.sin(t * (a.gait === 'run' ? 8.8 : 5.7) + phase);
  const rocking = moving ? 0.026 * step3 : 0;
  const dip = a.action === 'drink' || a.action === 'gather' || a.action === 'bow';
  if (a.combatLean) ctx.rotate(a.combatLean);
  ctx.scale(dir, 1);
  if (a.combatDip) ctx.scale(1, 1 - a.combatDip);
  if (a.action === 'down') {
    ctx.translate(-bodyH * 0.18, 0);
    ctx.rotate(-1.14);
  } else if (a.action === 'yield') {
    ctx.rotate(0.21);
    ctx.scale(1, 0.71);
  }
  if (swimming) {
    if (ctx.body) ctx.globalAlpha *= a.look === 'river-spirit' ? 0.82 : 0.72;
    ctx.translate(
      0,
      bodyH * ((a.look === 'fish' ? 0.36 : 0.49) + 0.055 * Math.sin(t * 1.5 + phase)),
    );
  } else if (moving) {
    ctx.translate(0, -Math.abs(step3) * bodyH * 0.027);
  } else if (elev > 0.06) {
    ctx.translate(0, -bodyH * 0.012 * Math.sin(t * 2 + phase));
  }
  ctx.rotate(rocking + (dip ? 0.12 : 0));
  if (dip) ctx.scale(1, 0.9);
  if (a.poseTime !== void 0 && stanceX[a.look])
    ctx.translate(-bodyH * stanceX[a.look][paintColumn(a)], 0);
}
function paintedHand(actor: WorldPose, time: number): WorldScenePoint {
  const [x, y] = paintedFoot(actor),
    height = figureHeight(actor),
    poses = grips[actor.look];
  if (!poses) return [x, y - height * 0.45];
  const grip = poses[paintColumn(actor)] ?? poses[0];
  let xx = 1,
    xy = 0,
    yx = 0,
    yy = 1,
    tx = x,
    ty = y;
  const matrix = {
    rotate(theta) {
      const sn = Math.sin(theta),
        cs = Math.cos(theta);
      [xx, xy, yx, yy] = [
        xx * cs + xy * sn,
        xy * cs - xx * sn,
        yx * cs + yy * sn,
        yy * cs - yx * sn,
      ];
    },
    scale(sx, sy) {
      xx *= sx;
      yx *= sx;
      xy *= sy;
      yy *= sy;
    },
    translate(dx, dy) {
      tx += xx * dx + xy * dy;
      ty += yx * dx + yy * dy;
    },
  };
  figurePose(matrix, actor, actor.poseTime ?? time, height, Math.max(0, actor.h ?? 0));
  return [tx + height * (xx * grip[0] + xy * grip[1]), ty + height * (yx * grip[0] + yy * grip[1])];
}
function createActorArt() {
  function sword3(ctx, name, actor, time, progress2) {
    if (progress2 <= 0) return;
    const blade3 = blades[name],
      length2 = 0.76 * propScale * blade3.length * (actor.size ?? 1) * progress2;
    ctx.save();
    ctx.scale(1, pitch2);
    ctx.rotate(Math.atan2(actor.vz || 0, actor.vx || 1e-5));
    ctx.save();
    ctx.globalAlpha *= 0.67;
    paintSprite(ctx, 'swordTrail', [-length2 * 0.61, 0], length2 * 0.65, 0, length2 * 0.092);
    ctx.restore();
    ctx.blade(name, length2, 0.07, 0.02, actor);
    ctx.restore();
  }
  function shadow2(ctx, a, bodyH, elev) {
    if (a.look === 'fish' || a.look === 'river-spirit' || a.gait === 'swim') return;
    const sz = a.size ?? 1;
    const lift = Math.min(2.5, elev);
    ctx.save();
    ctx.globalAlpha *= a.alpha ?? 1;
    ctx.translate(a.x + lift * 0.045, a.z * pitch2 + lift * 0.018);
    ctx.globalAlpha *= 1 / (1 + lift * 1.1);
    if (a.sword != null) {
      ctx.rotate(Math.atan2((a.vz || 0) * pitch2, a.vx || 1e-5));
      oval4(ctx, 0, 0, 0.048 * sz + lift * 8e-3, 8e-3 * sz + lift * 3e-3, 'rgba(62,65,49,.25)');
    } else {
      oval4(ctx, 0, 0, bodyH * 0.27, bodyH * 0.074, 'rgba(59,58,43,.30)');
      oval4(ctx, 0, -bodyH * 0.014, bodyH * 0.15, bodyH * 0.038, 'rgba(48,46,39,.18)');
    }
    ctx.restore();
  }
  function figure(ctx, a, t, bodyH, elev) {
    const groundY = a.z * pitch2 - elev * vertical3;
    const stand = cargoHeights[a.look];
    ctx.save();
    ctx.globalAlpha *= a.alpha ?? 1;
    ctx.translate(a.x, groundY);
    if (stand) {
      cargo(ctx, a.look, bodyH);
      ctx.restore();
      return;
    }
    if (a.sword != null) {
      const name2 = a.sword;
      const deploy = a.swordProgress ?? 1;
      ctx.save();
      if (deploy < 1) {
        const [x, y] = paintedHand(a, t);
        ctx.translate((x - a.x) * (1 - deploy), (y - groundY) * (1 - deploy));
      }
      sword3(ctx, name2, a, t, deploy);
      ctx.restore();
    }
    figurePose(ctx, a, a.poseTime ?? t, bodyH, elev);
    const name = actionArt(a);
    const swimming =
      a.gait === 'swim' || (a.gait !== 'jump' && (a.look === 'fish' || a.look === 'river-spirit'));
    const visible = swimming
      ? (a.look === 'fish' ? 0.64 : 0.51) -
        0.055 * Math.sin((a.poseTime ?? t) * 1.5 + (a.phase ?? 0))
      : 1;
    ctx.body(a, name, bodyH, visible, !!stanceX[a.look]);
    if (cargoHeights[a.prop]) {
      ctx.translate(bodyH * 0.22, -bodyH * 0.31);
      cargo(ctx, a.prop, cargoHeights[a.prop] * (a.size ?? 1));
    }
    ctx.restore();
  }
  function getProps(actors: WorldPose[], time: number): WorldIllustrationLayer[] {
    const props: (WorldIllustrationLayer & { x: number; width: number; height: number })[] = [];
    for (const a of actors) {
      if (a.alpha === 0) continue;
      const size = heights[a.look] ?? cargoHeights[a.look];
      if (!size) continue;
      const bodyH = size * (a.size ?? 1),
        elev = Math.max(0, a.h ?? 0);
      const ground = { x: a.x, z: a.z, width: 0.25, height: 0.12 };

      if (a.gateSort === void 0 && !a.noGroundShadow) {
        props.push({
          ...ground,
          sortZ: a.z - 2e-4,
          draw(ctx) {
            shadow2(ctx, a, bodyH, elev);
          },
        });
      }
      props.push({
        ...ground,
        sortZ: a.gateSort ?? a.z + (elev * pitch2) / vertical3,
        height: bodyH + elev * vertical3 + 0.18,
        draw(ctx) {
          figure(ctx, a, time, bodyH, elev);
        },
      });
    }
    return props;
  }
  return { getProps };
}
const vertical4 = Math.sqrt(1 - pitch2 * pitch2);
const yAt = (a) => a.z * pitch2 - a.h * vertical4;
function effectProp(kind: string, a: WorldPose, b: WorldPose, u: number) {
  const dx = b.x - a.x,
    dy = yAt(b) - yAt(a),
    reach2 = Math.hypot(dx, dy);
  return {
    x: (a.x + b.x) / 2,
    z: (a.z + b.z) / 2,
    width: reach2 + 0.25,
    height: Math.max(a.h, b.h) + reach2 + 0.3,
    sortZ: Math.max(a.z + (a.h * pitch2) / vertical4, b.z + (b.h * pitch2) / vertical4) + 9e-3,
    draw(g) {
      if (u < 0.015 || u > 0.985) return;
      const trail = kind === 'trail';
      frame(
        g,
        trail ? 'prop-stepWind' : 'combat-gold',
        [b.x, yAt(b) - 0.035 * propScale],
        u,
        trail ? 0.22 : 0.15,
        Math.sin(u * Math.PI),
        trail ? Math.atan2(dy, dx) : 0,
      );
    },
  };
}
const actorLayers = createActorArt().getProps;
export {
  actorLayers,
  paintedHand,
  paintedFoot,
  figureHeight,
  combatProps,
  combatPoses,
  effectProp,
};
