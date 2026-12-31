import type { WorldSceneParticipant, WorldSceneInputs } from '../../../../../types/worldScene';
import type { WorldSceneTrack, WorldEffectTrack } from '../../../../../types/worldSceneAnimation';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import { qiAttackSprite } from '../../../../vfx/sprites/qi-attack';
import { steelSprite } from '../../../../vfx/sprites/steel';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import { windSprite } from '../../../../vfx/sprites/wind';
import { equipment } from '../shared/equipment';
import { ease, mix, pulse } from '../shared/motion';
import { props } from '../shared/props';
import { actor } from '../shared/segments';

const pitch = 0.52;
const radius = 5.6 * Math.SQRT2;
const pi = Math.PI;

function flash(
  sheet: WorldEffectTrack['sheet'],
  phase: number,
  x: number,
  y: number,
  width: number,
  opacity = 1,
  projection = 1,
): WorldEffectTrack {
  return {
    kind: 'effect',
    sheet,
    x,
    y,
    width,
    phase,
    opacity: opacity * Math.max(0, Math.min(1, 8 * phase, 6 * (1 - phase))),
    height: projection === 1 ? undefined : width * projection,
    depth: 0.78,
  };
}

/** A slip of jade projects the disciple's own sword above the writing. */
export function study(person: WorldSceneParticipant, t: number): WorldSceneTrack[] {
  const still = ease(t, 0, 1) - ease(t, 4.55, 5.7);
  const lift = still * (0.27 + 0.09 * Math.sin(3.5 * t));
  const clarity = ease(t, 1.83, 2.82) - ease(t, 4.12, 4.84);
  const read = ease(t, 0, 0.42) - ease(t, 1.32, 2.12);
  const write = ease(t, 0.63, 2.21);
  return [
    { ...flash(supportCloudSprite, (t - 1.28) / 3.68, 0, -1.36, 4.1, 0.64), depth: -0.1 },
    actor({ pose: 'support', x: 0, y: 0, lift, lean: -0.08 * still }),
    {
      kind: 'sprite',
      image: props.jadeScript,
      x: 0.87,
      y: -1.27 - lift,
      width: 0.56,
      rotation: -0.18,
      opacity: read,
      depth: 0.1,
    },
    flash(
      inscriptionSprite,
      (t - 0.63) / 2.14,
      0.87 + 0.88 * write,
      -1.46 - lift - 0.74 * write,
      2.23,
      0.96,
    ),
    {
      kind: 'sprite',
      image: equipment.mount(person),
      x: 1.88,
      y: -1.63 - clarity * 0.92,
      width: 2.42,
      rotation: -pi / 2 + 0.28,
      opacity: clarity,
      depth: 0.78,
    },
    flash(goldburstSprite, (t - 2.58) / 0.99, 2.17, -3.32, 1.81, 0.77),
  ];
}

export function drill(person: WorldSceneParticipant, t: number): WorldSceneTrack[] {
  const active = ease(t, 0, 0.48) - ease(t, 5.2, 5.7);
  // The first attempt slips. On the second, the wobble dies away before landing.
  const first = ease(t, 0.49, 1.55) - ease(t, 1.55, 1.93);
  const second = ease(t, 2.53, 3.79) - ease(t, 4.52, 5.32);
  const stumble = ease(t, 1.83, 2.06) - ease(t, 2.06, 2.58);
  const tilt = Math.sin(15 * t) * (first * 0.38 + second * 0.21 * (1 - ease(t, 3.3, 4.1)));
  const rise = 1.11 * first + 2.44 * second + 0.23 * stumble;
  const x = 1.16 + 0.25 * tilt;
  const y = -0.25;
  return [
    actor({
      pose: stumble > 0.4 ? 'hit' : 'support',
      x: -0.64 * active,
      y: 0,
      lean: 0.19 * first - 0.18 * stumble + 0.08 * second,
    }),
    { kind: 'shadow', x, y: 0, width: 2.44, height: 0.49, opacity: (active * 0.58) / (1 + rise) },
    {
      kind: 'sprite',
      image: equipment.mount(person),
      x,
      y: y - rise,
      width: 2.72,
      rotation: tilt,
      opacity: active,
      depth: 0,
    },
    flash(qiAttackSprite, (t - 1.81) / 0.75, x, y, 2.4, 0.84, pitch),
    flash(windSprite, (t - 2.84) / 1.65, x, y, 2.96, 0.86, pitch),
    flash(goldburstSprite, (t - 3.74) / 0.96, x + 1.18, y - rise, 1.88, 0.85),
  ];
}

/** The instructor directs the same class even between independent work shifts. */
export function instructor(t: number) {
  const command = pulse(t, 4, 4.84, 5.44);
  const guide = ease(t, 0.15, 1.13) - ease(t, 5.57, 6.68);
  return actor({
    pose: command > 0.3 ? 'offensive' : t >= 0 ? 'support' : 'idle',
    x: -2.86 * guide,
    y: 0.41 * guide,
    lean: command * 0.16,
  });
}

/** Three orbiting swords fold into one and strike the seal in the court. */
export function swordLesson(
  { location, participants }: WorldSceneInputs,
  t: number,
): WorldSceneTrack[] {
  const person = participants.traveller;
  const tracks: WorldSceneTrack[] = [];
  const spread = ease(t, 0, 1.16) - ease(t, 5.87, 7);
  const recoil = pulse(t, 4.83, 5.02, 5.79);
  for (const role of ['traveller', 'partner']) {
    const mark = location.marks?.[role] ?? { x: role === 'traveller' ? -2.95 : 2.95, y: 1.25 };
    const side = mark.x < 0 ? -1 : 1;
    const x = mark.x + side * spread * 1.13,
      y = mark.y + 0.24 * spread;
    tracks.push(
      {
        kind: 'actor',
        participant: role,
        x,
        y,
        pose: t > 2.88 && t < 3.77 ? 'offensive' : 'support',
        facing: side < 0 ? 'forward' : 'backward',
        lean: -side * (0.15 * spread - 0.36 * recoil),
      },
      { ...flash(windSprite, (t - 4.94) / 0.91, x, y, 3.12, 0.8, pitch), depth: y },
    );
  }
  const turn = ease(t, 0.62, 3.35);
  const together = ease(t, 3.05, 3.88);
  tracks.push(flash(formationSupportSprite, (t - 0.3) / 2.74, 0, 0.17, radius * 0.71, 0.68, pitch));
  if (t < 3.88) {
    for (let i = 0; i < 3; i++) {
      const open = ease(t, 0.2 + i * 0.21, 0.9 + i * 0.21);
      const a = (turn * 1.25 + i / 3) * 2 * pi;
      const x = mix(Math.cos(a) * radius * 0.34, (i - 1) * 1.53, turn) * (1 - together);
      const y =
        0.09 -
        open * (1.37 + turn * (0.46 + 0.72 * (i % 2))) +
        Math.sin(a) * 1.86 * pitch * (1 - turn);
      const angle =
        -pi * 0.5 + Math.sin(a) * (1 - turn) * 1.25 + (i - 1) * turn * (1 - together) * 0.48;

      tracks.push(
        {
          kind: 'sprite',
          image: props.swordTrail,
          x: x - 1.29 * Math.cos(angle),
          y: y - 1.29 * Math.sin(angle),
          width: 1.78,
          rotation: angle + pi,
          opacity: open * 0.75 * (1 - turn),
          depth: 0.78,
        },
        {
          kind: 'sprite',
          image: equipment.mount(person, i),
          x,
          y,
          width: 2.39,
          rotation: angle,
          opacity: open * (1 - together),
          depth: 0.78,
        },
      );
    }
  }
  const formed = ease(t, 3.43, 3.91) - ease(t, 5.62, 6.42);
  const fall = ease(t, 4.41, 4.94);
  // Swing down from the right. The tip settles on the near side of the
  // seal while the hilt stays below the main stair throughout the swing.
  const top = radius * 0.6;
  const tip = mix(-0.48, 0.73, fall);
  const tilt = mix(0.94, 0.52, fall);
  const x = (Math.sin(tilt) * top) / 2;
  const y = tip - (Math.cos(tilt) * top) / 2;
  tracks.push(
    flash(qiAttackSprite, (t - 3.46) / 0.96, 0, -1.85, 4.26, 0.85),
    {
      kind: 'sprite',
      image: props.swordTrail,
      x,
      y,
      width: top,
      rotation: pi / 2 + tilt,
      opacity: 0.78 * formed,
      depth: 0.78,
    },
    {
      kind: 'sprite',
      image: equipment.mount(person, 3),
      x,
      y,
      width: top,
      rotation: pi / 2 + tilt,
      opacity: formed,
      depth: 0.78,
    },
    flash(goldburstSprite, (t - 3.86) / 0.84, x, y, 3.48, 0.96),
    flash(steelSprite, (t - 4.7) / 0.87, 0, tip - 0.27, 4.95, 1, 0.82),
    flash(qiAttackSprite, (t - 4.85) / 0.92, 0, tip - 0.1, 4.68, 0.86, pitch),
  );
  return tracks;
}
