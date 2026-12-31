import type { WorldScene } from '../../../../../types/worldScene';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { finishSolo, solo } from '../shared/activities';
import { arc, ease, mix, peak, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const windFormationKnotScene: WorldScene = {
  id: 'wind-formation-knot',
  inputs: solo('wind-formation-knot', ['explore', 'transport'], ['fate', 'stitchwork']),
  steps: [
    {
      kind: 'animation',
      activity: 'Winding a formation knot',
      duration: 7.65,
      tracks() {
        const raise = smoothStep(0.45, 1.55);
        const turn = smoothStep(1.36, 4.94);
        const bind = smoothStep(4.42, 5.24);
        const take = smoothStep(5.84, 7);
        const angle = (t: number) => turn(t) * 5 * Math.PI;
        const pull = peak(4.35, 4.99, 5.62);
        const r = (t: number) => 1.29 * (1 - bind(t));
        return [
          actor({
            pose: (t) => (pull(t) > 0.6 ? 'offensive' : supportPose(t, 0.43, 7.13)),
            x: (t) => -0.5 * pull(t),
            y: 0,
            lean: (t) => Math.sin(angle(t)) * 0.11 - 0.14 * pull(t),
          }),
          { kind: 'shadow', x: 2.02, y: 0, width: 2.29, opacity: (t) => 0.4 * (1 - raise(t)) },
          {
            kind: 'sprite',
            image: props.spool,
            x: 0.79,
            y: (t) => -1.26 - 0.53 * raise(t),
            width: 1.24,
            rotation: (t) => -angle(t),
            opacity: (t) => 1 - bind(t),
          },
          {
            kind: 'sprite',
            image: props.coil,
            x: 2.02,
            y: (t) => -0.59 - 1.36 * raise(t),
            width: (t) => 2.08 - 0.77 * turn(t),
            rotation: angle,
            opacity: (t) => 1 - bind(t),
          },
          {
            kind: 'sprite',
            image: props.needle,
            x: (t) => 2 + 0.65 * r(t) * Math.cos(angle(t)),
            y: (t) => -1.97 + r(t) * Math.sin(angle(t)),
            width: 1.16,
            rotation: (t) => angle(t) + 0.58,
            opacity: (t) => raise(t) * (1 - bind(t)),
            depth: (t) => (Math.cos(angle(t)) > 0 ? 0.22 : -0.1),
          },
          effect(formationSupportSprite, {
            start: 4.29,
            duration: 1.88,
            x: 2,
            y: -1.97,
            width: 4.79,
            depth: -0.13,
          }),
          {
            kind: 'sprite',
            image: props.knot,
            x: (t) => mix(2, 0.65, take(t)),
            y: (t) => -1.97 - 0.74 * arc(take(t)) + 0.61 * take(t),
            width: 1.67,
            rotation: (t) => 1.17 * (1 - bind(t)),
            opacity: (t) => bind(t) * (1 - ease(t, 7, 7.41)),
          },
        ];
      },
    },
    finishSolo('wind-formation-knot', 'Wound a formation knot', (p) => {
      p.item = 'knot';
      p.state.itemSeed = p.seed;
    }),
  ],
};
