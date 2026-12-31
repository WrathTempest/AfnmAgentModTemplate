import type { WorldScene } from '../../../../../types/worldScene';
import { monsoonGeyser } from '../../../../vfx/materials/monsoon-geyser';
import { stormburstSprite } from '../../../../vfx/sprites/stormburst';
import * as callings from '../shared/callings';
import { arc, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const porcelainScene: WorldScene = {
  id: 'halfmade-porcelain',
  inputs: traveller([callings.healer, callings.seeker, callings.smith], signs.pearl),
  steps: [
    {
      kind: 'animation',
      activity: 'Glazing a cup with reflected moonlight',
      duration: 7.39,
      reach: 3.38,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.pearl(person);
        const moon = smoothStep(0.79, 2.59);
        const tip = peak(2.17, 3.32, 4.62);
        const fall = smoothStep(3.29, 4.54);
        const lift = smoothStep(5.09, 6.73);
        const x = (t: number) => 1.86 - 1.14 * lift(t);
        return [
          actor({
            pose: (t) => supportPose(t, 0.33, 6.73),
            x: (t) => 0.39 * arc(lift(t)),
            y: 0,
            lean: (t) => -0.18 * tip(t) + 0.23 * arc(lift(t)),
            crouch: (t) => 0.45 * arc(lift(t)),
          }),
          { kind: 'shadow', x: 1.86, y: 0, width: 1.96, opacity: (t) => 0.44 * (1 - lift(t)) },
          {
            kind: 'sprite',
            image: props.cup,
            x: 1.86,
            y: -0.72,
            width: 1.53,
            opacity: (t) => 1 - lift(t),
            depth: 0.24,
          },
          {
            kind: 'sprite',
            image: props.mirror,
            x: (t) => 0.71 + 1.15 * moon(t),
            y: (t) => -1.46 - 2.86 * moon(t),
            width: 1.94,
            rotation: (t) => -1.55 * tip(t),
            opacity: (t) => 1 - fall(t),
          },
          {
            kind: 'sprite',
            image: props.pearl,
            x,
            y: (t) => -4.33 + 3.38 * fall(t) - 0.45 * lift(t) - 1.26 * arc(lift(t)),
            width: (t) => 1.11 * moon(t),
            depth: (t) => 0.08 + 0.19 * lift(t),
          },
          effect(stormburstSprite, { start: 2.14, duration: 1.56, x: 1.86, y: -4.19, width: 3.77 }),
          effect(monsoonGeyser, {
            start: 4.19,
            duration: 1.41,
            x: 1.86,
            y: -1.36,
            width: resonant ? 3.59 : 2.67,
          }),
        ];
      },
    },
    complete(outcomes.pearl, 'Caught a moon pearl in a painted cup'),
  ],
};
