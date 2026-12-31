import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import { finishSolo, solo } from '../shared/activities';
import { equipment } from '../shared/equipment';
import { arc, ease, envelope, mix, peak, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const waterBlossomScene: WorldScene = {
  id: 'water-blossom',
  inputs: solo('water-blossom', ['explore'], ['heartland', 'halfmade']),
  steps: [
    {
      kind: 'animation',
      activity: 'Tending a crimson dew flower',
      duration: 7.4,
      tracks({ participants: { traveller: person } }) {
        const plant = peak(0.2, 0.95, 1.95);
        const tip = (t: number) => ease(t, 1.75, 2.44) * (1 - ease(t, 3.32, 4.05));
        const step = envelope(3.8, 4.92, 6.27, 7.21);
        const grow = smoothStep(3.26, 5.32);
        const bow = peak(5.26, 5.94, 6.52);
        const seed = smoothStep(0.54, 1.13);
        return [
          actor({
            pose: (t) => supportPose(t, 0.17, 6.45),
            x: (t) => 0.79 * plant(t) - 0.65 * step(t),
            y: 0,
            lean: (t) => 0.23 * plant(t) + 0.15 * bow(t),
            crouch: (t) => 0.56 * plant(t) + 0.25 * bow(t),
          }),
          {
            kind: 'sprite',
            image: props.amber,
            x: (t) => mix(1, 1.95, seed(t)),
            y: (t) => -1.12 + seed(t),
            width: 0.6,
            rotation: seed,
            opacity: (t) => ease(t, 0.16, 0.4) * (1 - grow(t)),
          },
          {
            kind: 'sprite',
            image: props.jar,
            x: (t) => 0.77 + 0.31 * tip(t),
            y: (t) => -1.38 - tip(t) * 0.67,
            width: 1.13,
            rotation: (t) => 1.83 * tip(t),
            opacity: (t) => ease(t, 1.55, 1.98) * (1 - ease(t, 3.75, 4.13)),
          },
          ...[0, 1, 2, 3].flatMap((i): WorldSceneTrack[] => {
            const u = (t: number) => ease(t - i * 0.27, 2.38, 2.98);
            return [
              {
                kind: 'sprite',
                image: props.dew,
                x: (t) => 1.68 + 0.29 * u(t),
                y: (t) => -1.84 + 1.62 * u(t) * u(t),
                width: 0.42,
                opacity: (t) => arc(u(t)),
              },
            ];
          }),
          { kind: 'shadow', x: 1.95, y: 0, width: 1.67, opacity: (t) => 0.42 * grow(t) },
          {
            kind: 'sprite',
            image: equipment.herb(person),
            x: 1.95,
            y: (t) => -1.23 * grow(t),
            width: (t) => 1.92 * grow(t),
            rotation: (t) => 0.11 * Math.sin(4 * t) * grow(t),
          },
          effect(supportQiSprite, {
            start: 3.17,
            duration: 2.35,
            x: 1.95,
            y: -1.2,
            width: 4.73,
            opacity: 0.8,
            depth: -0.08,
          }),
          effect(petalsSprite, { start: 4.45, duration: 2.37, x: 1.95, y: -2.1, width: 5.35 }),
        ];
      },
    },
    finishSolo('water-blossom', 'Raised a crimson dew flower', (p) => {
      p.item = 'blossom';
      p.state.itemSeed = p.seed;
    }),
  ],
};
