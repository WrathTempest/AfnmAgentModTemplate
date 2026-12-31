import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { frostSprite } from '../../../../vfx/sprites/frost';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import { finishSolo, solo } from '../shared/activities';
import { equipment } from '../shared/equipment';
import { arc, ease, envelope, mix, peak, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const refineElixirScene: WorldScene = {
  id: 'refine-elixir',
  inputs: solo('refine-elixir', ['explore', 'patrol', 'transport']),
  steps: [
    {
      kind: 'animation',
      activity: 'Distilling a healing elixir',
      duration: 7.7,
      reach: 3.3,
      tracks({ participants: { traveller: person } }) {
        const add = smoothStep(0.41, 1.48);
        const bloom = smoothStep(1.04, 1.91);
        const dissolve = smoothStep(2.73, 3.69);
        const decant = smoothStep(4.17, 5.73);
        const lift = smoothStep(5.64, 6.72);
        const kneel = envelope(0.34, 1.25, 3.45, 4.36);
        const offer = peak(5.7, 6.57, 7.42);
        const jar = smoothStep(3.85, 4.53);
        return [
          actor({
            pose: (t) => supportPose(t, 0.23, 7.16),
            x: (t) => 0.33 * arc(add(t)) - 0.26 * offer(t),
            y: 0,
            lean: (t) => 0.19 * kneel(t) - 0.12 * offer(t),
            crouch: (t) => 0.44 * kneel(t),
          }),
          { kind: 'shadow', x: 2, y: 0, width: 2.7, opacity: (t) => 0.54 * (1 - lift(t)) },
          {
            kind: 'sprite',
            image: props.bowl,
            x: 2,
            y: -0.62,
            width: 2.42,
            opacity: (t) => 1 - lift(t),
          },
          {
            kind: 'sprite',
            image: props.blossom,
            x: (t) => mix(0.77, 2, add(t)),
            y: (t) => -1.41 + 0.21 * add(t) - 0.98 * arc(add(t)),
            width: (t) => 0.81 + 0.94 * bloom(t),
            rotation: (t) => add(t) * 2,
            opacity: (t) => 1 - dissolve(t),
            depth: 0.18,
          },
          ...[0, 1, 2].flatMap((i): WorldSceneTrack[] => {
            const drop = smoothStep(1.57 + i * 0.48, 2.5 + i * 0.48);
            return [
              {
                kind: 'sprite',
                image: props.dew,
                x: 1.34 + 0.64 * i,
                y: (t) => -3.49 + 2.39 * drop(t) * drop(t),
                width: 0.91,
                rotation: -0.6,
                opacity: (t) => arc(drop(t)),
              },
            ];
          }),
          effect(frostSprite, {
            start: 1.22,
            duration: 1.77,
            x: 2,
            y: -3.2,
            width: 3.44,
            opacity: 0.89,
            depth: -0.14,
          }),
          effect(petalsSprite, { start: 2.79, duration: 1.72, x: 2, y: -1.64, width: 4.38 }),
          effect(supportQiSprite, {
            start: 3.68,
            duration: 2.11,
            x: 2,
            y: -1.69,
            width: 4.53,
            depth: -0.14,
          }),
          {
            kind: 'sprite',
            image: equipment.remedy(person),
            x: 0.75,
            y: (t) => -1.44 - 0.74 * offer(t),
            width: (t) => 1.22 * jar(t),
            rotation: (t) => -0.23 * arc(decant(t)),
            opacity: (t) => 1 - ease(t, 6.95, 7.53),
            depth: 0.24,
          },
          ...[0, 1, 2].flatMap((i): WorldSceneTrack[] => {
            const pour = smoothStep(4.16 + 0.34 * i, 5.07 + 0.34 * i);
            return [
              {
                kind: 'sprite',
                image: props.dew,
                x: (t) => mix(2, 0.7, pour(t)),
                y: (t) => -1.08 - pour(t) - 1.32 * arc(pour(t)),
                width: 0.63,
                rotation: (t) => -2 * pour(t),
                opacity: (t) => arc(pour(t)),
              },
            ];
          }),
          effect(goldburstSprite, {
            start: 5.77,
            duration: 1.56,
            x: 0.75,
            y: -2.23,
            width: 3.67,
            opacity: 0.92,
            depth: -0.13,
          }),
        ];
      },
    },
    finishSolo('refine-elixir', 'Distilled a healing elixir', (p) => {
      p.item = 'remedy';
      p.state.itemSeed = p.seed;
    }),
  ],
};
