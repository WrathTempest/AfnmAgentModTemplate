import type { AnimationType } from '../../../../../types/entityImage';
import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import { windSprite } from '../../../../vfx/sprites/wind';
import { finishSolo, solo } from '../shared/activities';
import { envelope, mix, peak, pulse } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';

export const artBellEchoScene: WorldScene = {
  id: 'art-bell-echo',
  inputs: solo('art-bell-echo', ['explore'], ['spectralAir', 'fate']),
  steps: [
    {
      kind: 'animation',
      activity: 'Listening for a spirit bell',
      duration: 7.1,
      reach: 3.5,
      tracks() {
        const lift = envelope(0.44, 1.79, 5.69, 6.71);
        const strike = peak(1.93, 2.31, 2.96);
        const brace = (t: number) => pulse(t, 3.22, 3.64, 4.39) + 0.55 * pulse(t, 4.8, 5.13, 5.66);
        const pose = (t: number): AnimationType =>
          strike(t) > 0.38 ? 'offensive' : lift(t) > 0.04 ? 'support' : 'idle';
        const age = (t: number) => Math.max(0, t - 2.28);
        const swing = (t: number) => 0.82 * Math.sin(age(t) * 8.4) * Math.exp(-age(t) * 0.91);
        const x = (t: number) => 1.99 + 0.97 * Math.sin(swing(t));
        const y = (t: number) => -0.81 - 1.27 * lift(t) - 0.97 * (1 - Math.cos(swing(t)));
        return [
          actor({
            pose,
            x: (t) => 0.52 * strike(t) - brace(t) * 0.62,
            y: 0,
            lean: (t) => 0.11 * strike(t) - brace(t) * 0.22,
            crouch: (t) => brace(t) * 0.36,
          }),
          { kind: 'shadow', x, y: 0, width: 1.84, opacity: (t) => 0.45 - 0.21 * lift(t) },
          { kind: 'sprite', image: props.bell, x, y, width: 1.57, rotation: (t) => -swing(t) },
          effect(goldburstSprite, { start: 2.18, duration: 1.07, x: 1.86, y: -1.76, width: 3.66 }),
          ...[2.99, 4.48].flatMap((beat): WorldSceneTrack[] => {
            const u = (t: number) => (t - beat) / 0.96;
            return [
              {
                kind: 'effect',
                sheet: windSprite,
                phase: u,
                x: (t) => mix(2, -0.2, u(t)),
                y: -1.31,
                width: 3.95,
                facing: 'backward',
              },
              {
                kind: 'effect',
                sheet: supportCloudSprite,
                phase: (t) => (t - beat - 0.29) / 1.02,
                x: -0.35,
                y: -1.37,
                width: 4.6,
              },
            ];
          }),
        ];
      },
    },
    finishSolo('art-bell-echo', 'Sounded a spirit bell'),
  ],
};
