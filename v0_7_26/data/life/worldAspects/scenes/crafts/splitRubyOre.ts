import type { AnimationType } from '../../../../../types/entityImage';
import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { finishSolo, solo } from '../shared/activities';
import { equipment } from '../shared/equipment';
import { arc, ease, mix, peak, pulse, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const splitRubyOreScene: WorldScene = {
  id: 'split-ruby-ore',
  inputs: solo('split-ruby-ore', ['explore'], ['tempering', 'emberdrift']),
  steps: [
    {
      kind: 'animation',
      activity: 'Cracking ruby ore',
      duration: 6.6,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const swing = (t: number) => pulse(t, 1.08, 1.46, 2.24) + pulse(t, 2.65, 3.03, 3.76);
        const wind = (t: number) => pulse(t, 0.37, 1.02, 1.46) + pulse(t, 1.79, 2.59, 3.03);
        const crack = smoothStep(3.01, 3.45);
        const catchStone = smoothStep(4.4, 5.55);
        const lean = peak(4.29, 4.97, 5.88);
        const pose = (t: number): AnimationType =>
          swing(t) > 0.45 ? 'offensive' : supportPose(t, 0.38, 6.1);
        const angle = (t: number) => 1.15 - 1.12 * wind(t) + 1.52 * swing(t);
        const lift = smoothStep(3.03, 4.28);
        return [
          actor({
            pose,
            x: (t) => 0.77 * lean(t),
            y: 0,
            lean: (t) => 0.18 * (swing(t) + lean(t)) - 0.2 * wind(t),
            crouch: (t) => 0.42 * swing(t),
          }),
          { kind: 'shadow', x: 2.1, y: 0, width: 2.1, opacity: (t) => 0.46 - 0.25 * crack(t) },
          {
            kind: 'sprite',
            image: equipment.ore(person),
            x: 2.1,
            y: -0.83,
            width: 1.9,
            rotation: (t) => 0.1 * swing(t),
            opacity: (t) => 1 - crack(t),
          },
          {
            kind: 'sprite',
            image: equipment.hammer(person),
            x: (t) => 0.65 - 0.65 * Math.cos(angle(t) + Math.PI / 4),
            y: (t) => -1.45 + 0.38 * swing(t) - 0.65 * Math.sin(angle(t) + Math.PI / 4),
            width: 1.67,
            rotation: angle,
            opacity: (t) => ease(t, 0.34, 0.71) * (1 - ease(t, 3.09, 3.6)),
            depth: 0.27,
          },
          ...[1.37, 2.94].flatMap((at): WorldSceneTrack[] => {
            return [
              effect(goldburstSprite, { start: at, duration: 0.88, x: 2.1, y: -0.94, width: 3.53 }),
            ];
          }),
          ...[-1, 1].flatMap((side): WorldSceneTrack[] => {
            const u = smoothStep(3.03, side === 1 ? 4.06 : 3.75);
            return [
              {
                kind: 'sprite',
                image: equipment.ore(person),
                x: (t) => 2.1 + side * 1.38 * u(t),
                y: (t) => -0.75 - 1.16 * arc(u(t)) + u(t) * 0.41,
                width: 0.78,
                rotation: (t) => side * 4 * u(t),
                opacity: (t) => crack(t) * (1 - ease(t, 4.19, 5.18)),
              },
            ];
          }),
          {
            kind: 'sprite',
            image: props.ruby,
            x: (t) => mix(2.1, 0.6, catchStone(t)),
            y: (t) => -0.86 - 1.26 * lift(t) - 1.33 * arc(lift(t)) + 0.64 * catchStone(t),
            width: 1.32,
            rotation: (t) => 0.58 * (1 - lift(t)),
            opacity: (t) => crack(t) * (1 - ease(t, 5.62, 6.14)),
            depth: 0.3,
          },
        ];
      },
    },
    finishSolo('split-ruby-ore', 'Extracted a ruby', (p) => {
      p.item = 'ruby';
      p.state.itemSeed = p.seed;
    }),
  ],
};
