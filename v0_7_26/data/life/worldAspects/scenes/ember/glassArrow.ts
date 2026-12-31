import type { WorldScene } from '../../../../../types/worldScene';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import * as callings from '../shared/callings';
import { arc, ease, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const glassArrowScene: WorldScene = {
  id: 'ember-glass-arrow',
  inputs: traveller([callings.warden, callings.smith, callings.sword], signs.ore),
  steps: [
    {
      kind: 'animation',
      activity: 'Drawing a glass arrow out of lava',
      duration: 7.54,
      reach: 3.42,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.ore(person);
        const dip = peak(0.28, 1.56, 2.91);
        const heat = smoothStep(1.36, 2.73);
        const spin = smoothStep(2.62, 4.24);
        const fuse = smoothStep(4.27, 5.59);
        const show = smoothStep(5.82, 6.73);
        return [
          actor({
            pose: (t) =>
              spin(t) > 0.92 && fuse(t) < 0.4 ? 'offensive' : supportPose(t, 0.32, 7.09),
            x: (t) => 0.42 * dip(t),
            y: 0,
            lean: (t) => 0.27 * dip(t) - 0.13 * arc(spin(t)),
            crouch: (t) => 0.56 * dip(t),
          }),
          { kind: 'shadow', x: 2.23, y: 0, width: 1.93, opacity: (t) => 0.41 * (1 - fuse(t)) },
          {
            kind: 'sprite',
            image: props.firePool,
            x: 2.23,
            y: -0.72,
            width: 1.69,
            rotation: (t) => t,
            opacity: (t) => 1 - fuse(t),
            depth: -0.19,
          },
          {
            kind: 'sprite',
            image: props.needle,
            x: (t) => 1.05 + 0.63 * dip(t),
            y: (t) => -1.69 + 0.82 * dip(t),
            width: 1.39,
            rotation: (t) => 1.31 + 0.41 * dip(t) + spin(t) * 6.28,
            opacity: (t) => 1 - fuse(t),
          },
          effect(cinderHitSprite, { start: 1.1, duration: 1.51, x: 2.24, y: -0.93, width: 2.52 }),
          {
            kind: 'sprite',
            image: props.amber,
            x: (t) => 2.22 - 0.67 * heat(t) + 0.51 * spin(t),
            y: (t) => -0.43 - 1.61 * heat(t) - 0.83 * arc(spin(t)),
            width: 1.08,
            rotation: (t) => spin(t) * 9.4,
            opacity: (t) => heat(t) - fuse(t),
          },
          {
            kind: 'sprite',
            image: props.arrow,
            x: (t) => 1.57 - 0.63 * show(t),
            y: (t) => -1.81 - 0.18 * arc(show(t)),
            width: 2.51,
            rotation: (t) => -2.75 - 0.77 * show(t),
            opacity: (t) => fuse(t) - ease(t, 7.02, 7.48),
          },
          effect(goldburstSprite, {
            start: 4.13,
            duration: 1.66,
            x: 2.31,
            y: -2.29,
            width: resonant ? 4.41 : 3.54,
          }),
        ];
      },
    },
    complete(outcomes.arrow, 'Spun a molten bead into an arrowhead', 'ember-vent-shot'),
  ],
};
