import type { AnimationType } from '../../../../../types/entityImage';
import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { qiBolt } from '../../../../vfx/materials/qi-bolt';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { lightningSprite } from '../../../../vfx/sprites/lightning';
import { stormburstSprite } from '../../../../vfx/sprites/stormburst';
import { finishSolo, solo } from '../shared/activities';
import { envelope, peak, pulse } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const artStormVaneScene: WorldScene = {
  id: 'art-storm-vane',
  inputs: solo(
    'art-storm-vane',
    ['explore', 'patrol'],
    ['sunderedSky', 'enlightenment', 'tempering'],
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Drawing lightning into a pearl',
      duration: 7.5,
      reach: 3.2,
      tracks() {
        const plant = envelope(0.53, 1.4, 6.03, 6.99);
        const strike = (t: number) => pulse(t, 2.02, 2.29, 3.05) + pulse(t, 3.28, 3.52, 4.44);
        const pull = peak(4.38, 5.05, 5.93);
        const pose = (t: number): AnimationType =>
          strike(t) > 0.53 ? 'hit' : supportPose(t, 0.37, 7.03);
        const x = (t: number) => 0.82 + 1.38 * plant(t);
        const energy = envelope(2.21, 3.83, 5.14, 5.42);
        return [
          actor({
            pose,
            x: (t) => 0.42 * (1 - plant(t)) * Math.sin(Math.PI * plant(t)) - strike(t) * 0.62,
            y: 0,
            lean: (t) => -0.21 * strike(t),
            crouch: (t) => 0.41 * strike(t),
          }),
          { kind: 'shadow', x, y: 0, width: 1.96, opacity: (t) => 0.5 * plant(t) },
          {
            kind: 'sprite',
            image: props.fork,
            x,
            y: (t) => -1.53 + 0.45 * plant(t),
            width: (t) => 1.03 + 0.88 * plant(t),
            rotation: (t) => 0.39 * (1 - plant(t)),
          },
          ...[1.85, 3.06].flatMap((beat): WorldSceneTrack[] => {
            return [
              {
                kind: 'effect',
                sheet: stormburstSprite,
                phase: (t) => (t - beat + 0.51) / 0.94,
                x,
                y: -4.74,
                width: 3.9,
              },
              effect(lightningSprite, { start: beat, duration: 0.83, x, y: -4.44, width: 5.58 }),
              {
                kind: 'effect',
                sheet: goldburstSprite,
                phase: (t) => (t - beat - 0.17) / 0.95,
                x,
                y: -2.04,
                width: 3.57,
              },
            ];
          }),
          effect(qiBolt, {
            start: 4.41,
            duration: 0.67,
            x: (t) => x(t) - 1.6 * pull(t),
            y: (t) => -2.38 + 0.93 * pull(t),
            width: 2.28,
            facing: 'backward',
            opacity: 0.82,
            depth: 0.04,
          }),
          {
            kind: 'sprite',
            image: props.pearl,
            x: (t) => x(t) - 1.6 * pull(t),
            y: (t) => -2.38 + 0.93 * pull(t),
            width: 1.12,
            opacity: energy,
          },
          effect(stormburstSprite, { start: 4.69, duration: 1.25, x: 0.41, y: -1.54, width: 4.66 }),
        ];
      },
    },
    finishSolo('art-storm-vane', 'Drew lightning into a pearl', (p) => {
      p.item = 'pearl';
      p.state.itemSeed = p.seed;
    }),
  ],
};
