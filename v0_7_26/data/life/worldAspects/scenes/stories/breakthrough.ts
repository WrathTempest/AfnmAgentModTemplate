import type { AnimationType } from '../../../../../types/entityImage';
import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { monsoonGeyser } from '../../../../vfx/materials/monsoon-geyser';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { stormburstSprite } from '../../../../vfx/sprites/stormburst';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import { windSprite } from '../../../../vfx/sprites/wind';
import { finishSolo, solo } from '../shared/activities';
import { arc, ease, envelope, peak, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const breakthroughScene: WorldScene = {
  id: 'breakthrough',
  inputs: solo('breakthrough', ['explore', 'patrol', 'transport']),
  steps: [
    {
      kind: 'animation',
      activity: 'Attempting a breakthrough',
      duration: 7.8,
      reach: 2.7,
      tracks() {
        const gather = smoothStep(0.34, 1.72);
        const absorb = smoothStep(1.84, 2.82);
        const focus = envelope(0.64, 1.92, 3.08, 3.68);
        const rise = smoothStep(2.68, 4.07);
        const land = smoothStep(4.99, 6.26);
        const lift = (t: number) => 2.71 * (rise(t) - land(t));
        const impact = peak(6.09, 6.28, 6.93);
        const pose = (t: number): AnimationType =>
          t > 3.33 && t < 4.85 ? 'offensive' : supportPose(t, 0.28, 7.05);
        return [
          actor({
            pose,
            x: 0,
            y: 0,
            lift,
            lean: (t) => 0.16 * focus(t) - 0.15 * arc(rise(t)) + 0.2 * impact(t),
            crouch: (t) => 0.57 * focus(t) + 0.55 * impact(t),
          }),
          {
            kind: 'sprite',
            image: props.pearl,
            x: (t) => 0.83 * (1 - gather(t)),
            y: (t) => -1.43 - 1.82 * gather(t) + 1.99 * absorb(t),
            width: (t) => 1.23 * (1 - absorb(t)),
            rotation: (t) => 3 * gather(t),
          },
          effect(supportQiSprite, {
            start: 0.82,
            duration: 2.38,
            x: 0,
            y: -1.87,
            width: 4.34,
            depth: -0.15,
          }),
          ...[0, 1, 2, 3, 4].flatMap((i): WorldSceneTrack[] => {
            const u = smoothStep(1.46 + i * 0.19, 2.51 + i * 0.15);
            const a = (t: number) => Math.PI * (i * 0.4 + u(t));
            return [
              {
                kind: 'sprite',
                image: props.dew,
                x: (t) => 2.49 * Math.cos(a(t)) * (1 - u(t)),
                y: (t) => -1.34 + 1.31 * Math.sin(a(t)) * (1 - u(t)),
                width: (t) => 0.74 * arc(u(t)),
                rotation: a,
              },
            ];
          }),
          effect(goldburstSprite, {
            start: 2.48,
            duration: 1.24,
            x: 0,
            y: (t) => -1.41 - lift(t),
            width: 4.33,
          }),
          effect(monsoonGeyser, {
            start: 2.91,
            duration: 1.73,
            x: 0,
            y: -2.69,
            width: 4.87,
            depth: -0.13,
          }),
          effect(stormburstSprite, {
            start: 3.58,
            duration: 1.59,
            x: 0,
            y: (t) => -1.56 - lift(t),
            width: 6.33,
          }),
          effect(supportCloudSprite, {
            start: 4.34,
            duration: 1.82,
            x: 0,
            y: (t) => -1.56 - lift(t),
            width: 5.36,
            opacity: 0.89,
            depth: -0.12,
          }),
          ...[-1, 1].flatMap((side): WorldSceneTrack[] => {
            return [
              effect(windSprite, {
                start: 6.02,
                duration: 1.42,
                x: (t) => side * (1.22 + ease(t, 6.16, 7.52)),
                y: -0.38,
                width: 4.25,
                facing: side > 0 ? 'forward' : 'backward',
              }),
            ];
          }),
          effect(goldburstSprite, { start: 6.29, duration: 1.32, x: 0, y: -1.76, width: 4.96 }),
        ];
      },
    },
    finishSolo('breakthrough', 'Broke through in cultivation', (p) => {
      p.tags.add('advanced');
      p.item = undefined;
    }),
  ],
};
