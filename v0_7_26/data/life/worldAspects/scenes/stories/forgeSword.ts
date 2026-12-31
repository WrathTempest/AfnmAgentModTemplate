import type { AnimationType } from '../../../../../types/entityImage';
import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { frostSprite } from '../../../../vfx/sprites/frost';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { steelSprite } from '../../../../vfx/sprites/steel';
import { finishSolo, solo } from '../shared/activities';
import { equipment, forgedSeed } from '../shared/equipment';
import { arc, ease, mix, peak, pulse, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const forgeSwordScene: WorldScene = {
  id: 'forge-sword',
  inputs: solo('forge-sword', ['explore', 'patrol', 'transport']),
  steps: [
    {
      kind: 'animation',
      activity: 'Forging a ruby blade',
      duration: 7.9,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const set = smoothStep(0.32, 1.16);
        const beat = (t: number) => pulse(t, 1.41, 1.75, 2.34) + pulse(t, 2.62, 2.97, 3.63);
        const wind = (t: number) => pulse(t, 0.67, 1.4, 1.75) + pulse(t, 2.02, 2.6, 2.97);
        const weld = smoothStep(2.94, 3.62);
        const cool = smoothStep(3.65, 4.58);
        const take = smoothStep(4.66, 5.64);
        const cut = peak(5.94, 6.34, 7.35);
        const lean = (t: number) => 0.22 * (beat(t) + cut(t)) - 0.15 * wind(t);
        const x = (t: number) => 0.29 * beat(t) + 0.51 * arc(take(t)) + 0.69 * cut(t);
        const pose = (t: number): AnimationType =>
          beat(t) + cut(t) > 0.4 ? 'offensive' : supportPose(t, 0.25, 7.45);
        const angle = (t: number) => 1.26 - wind(t) * 1.26 + beat(t) * 1.13;
        const grip = (t: number) => angle(t) + Math.PI / 4;
        const tilt = (t: number) => -2.35 - 1.2 * take(t) + cut(t) * 1.37;
        return [
          actor({ pose, x, y: 0, lean, crouch: (t) => 0.38 * beat(t) }),
          { kind: 'shadow', x: 2, y: 0, width: 2.55, opacity: (t) => 0.53 * (1 - take(t)) },
          {
            kind: 'sprite',
            image: props.ledge,
            x: 2,
            y: -0.71,
            width: 1.97,
            opacity: (t) => 1 - take(t),
            depth: -0.15,
          },
          {
            kind: 'sprite',
            image: equipment.ingot(person),
            x: 2,
            y: -1.59,
            width: 1.45,
            rotation: -0.57,
            opacity: (t) => 1 - weld(t),
          },
          {
            kind: 'sprite',
            image: props.ruby,
            x: (t) => mix(0.78, 2, set(t)),
            y: (t) => -1.53 - 0.56 * set(t) - 1.03 * arc(set(t)),
            width: 1.08,
            rotation: set,
            opacity: (t) => 1 - ease(t, 1.7, 1.98),
          },
          {
            kind: 'sprite',
            image: equipment.hammer(person),
            x: (t) => x(t) + 0.58 - 0.57 * Math.cos(grip(t)),
            y: (t) => -1.64 - 0.57 * Math.sin(grip(t)),
            width: 1.68,
            rotation: angle,
            opacity: (t) => ease(t, 1.09, 1.47) - ease(t, 3.16, 3.72),
            depth: 0.22,
          },
          ...[1.65, 2.88].flatMap((at): WorldSceneTrack[] => {
            return [
              effect(goldburstSprite, { start: at, duration: 0.98, x: 2, y: -1.74, width: 4.13 }),
              effect(cinderHitSprite, {
                start: at,
                duration: 1.3,
                x: 2,
                y: -1.99,
                width: 3.28,
                opacity: 0.92,
                depth: 0.02,
              }),
            ];
          }),
          effect(frostSprite, { start: 3.51, duration: 1.44, x: 2, y: -2.25, width: 4.52 }),
          {
            kind: 'sprite',
            image: props.smoke,
            x: 2,
            y: (t) => -2.12 - 1.84 * cool(t),
            width: 3.32,
            rotation: -0.48,
            opacity: (t) => arc(cool(t)) * 0.85,
          },
          {
            kind: 'sprite',
            image: equipment.forgedSword(person),
            x: (t) => mix(2, 1.04, take(t)) + x(t) + 0.56 * cut(t),
            y: (t) => -1.73 - 0.61 * take(t) - 0.56 * arc(take(t)) + 0.9 * cut(t),
            width: (t) => 2.42 * weld(t),
            rotation: tilt,
            opacity: (t) => 1 - ease(t, 7.13, 7.71),
          },
          effect(steelSprite, { start: 6.06, duration: 1.04, x: 2.57, y: -1.8, width: 5.68 }),
        ];
      },
    },
    finishSolo('forge-sword', 'Forged a ruby blade', (p) => {
      p.tags.add('blade');
      p.tags.delete('broken');
      p.state.bladeSeed = forgedSeed(p);
      p.item = 'sword';
      p.state.itemSeed = p.seed;
    }),
  ],
};
