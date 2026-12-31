import type { AnimationType } from '../../../../../types/entityImage';
import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { clawRakeSprite } from '../../../../vfx/sprites/claw-rake';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import { finishSolo, solo } from '../shared/activities';
import { ease, envelope, peak, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const raiseWardScene: WorldScene = {
  id: 'raise-ward',
  inputs: solo('raise-ward', ['explore', 'patrol', 'transport']),
  steps: [
    {
      kind: 'animation',
      activity: 'Raising a protective ward',
      duration: 7.55,
      reach: 4.4,
      tracks() {
        const set = smoothStep(0.55, 1.6);
        const kneel = peak(0.37, 1.57, 2.49);
        const channel = smoothStep(2.1, 3.8);
        const brace = peak(4.12, 4.92, 5.61);
        const step = envelope(2.73, 3.56, 5.72, 7.06);
        const pose = (t: number): AnimationType =>
          brace(t) > 0.26 ? 'offensive' : supportPose(t, 0.38, 6.46);
        const sx = (t: number) => 0.75 + 1.18 * set(t);
        const fade = (t: number) => 1 - ease(t, 6.22, 7.1);
        return [
          actor({
            pose,
            x: (t) => 0.52 * kneel(t) - 0.57 * step(t),
            y: 0,
            lean: (t) => 0.29 * kneel(t) + 0.17 * brace(t),
            crouch: (t) => 0.56 * kneel(t),
          }),
          { kind: 'shadow', x: sx, y: 0, width: 2.43, opacity: (t) => 0.53 * set(t) * fade(t) },
          {
            kind: 'sprite',
            image: props.seal,
            x: sx,
            y: (t) => -1.35 + 0.79 * set(t),
            width: 1.59,
            rotation: (t) => 1.77 * set(t),
            opacity: fade,
          },
          effect(inscriptionSprite, { start: 1.29, duration: 2.03, x: sx, y: -1.18, width: 3.67 }),
          ...[-1, 1].flatMap((side): WorldSceneTrack[] => {
            const rise = smoothStep(1.76 + side * 0.35, 2.99 + side * 0.35);
            return [
              {
                kind: 'sprite',
                image: props.jadeScript,
                x: (t) => sx(t) + side * rise(t),
                y: (t) => -0.72 - 1.45 * rise(t),
                width: 0.83,
                rotation: 0.11 * side,
                opacity: (t) => rise(t) * fade(t),
              },
            ];
          }),
          {
            kind: 'sprite',
            image: props.sealGate,
            x: sx,
            y: -2.05,
            width: (t) => channel(t) * (3.88 - 0.41 * brace(t)),
            rotation: (t) => -channel(t) * 2.7,
            opacity: (t) => 0.77 * fade(t),
            depth: -0.12,
          },
          effect(formationSupportSprite, {
            start: 2.89,
            duration: 1.57,
            x: sx,
            y: -1.9,
            width: 5.11,
          }),
          effect(clawRakeSprite, {
            start: 4.14,
            duration: 0.96,
            x: 3.46,
            y: -2.45,
            width: 3.81,
            facing: 'backward',
          }),
          effect(goldburstSprite, { start: 4.57, duration: 1.05, x: 2.96, y: -2.21, width: 4.28 }),
          effect(supportCloudSprite, { start: 4.79, duration: 2.23, x: sx, y: -2.21, width: 5.33 }),
        ];
      },
    },
    finishSolo('raise-ward', 'Raised a protective ward', (p) => {
      p.tags.add('ward');
      p.item = undefined;
    }),
  ],
};
