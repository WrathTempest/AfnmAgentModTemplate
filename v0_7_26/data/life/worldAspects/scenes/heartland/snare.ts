import type { WorldScene } from '../../../../../types/worldScene';
import { jaderendStalker } from '../../../../monsters/pillarCreation/jaderendStalker';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { jadeStrikeSprite } from '../../../../vfx/sprites/jade-strike';
import * as callings from '../shared/callings';
import { arc, ease, peak, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const snareScene: WorldScene = {
  id: 'heartland-snare',
  inputs: traveller([callings.warden, callings.outlaw, callings.scribe], signs.beast),
  steps: [
    {
      kind: 'animation',
      activity: 'Baiting a spirit beast with a false egg',
      duration: 8.2,
      reach: 5,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.beast(person);
        const set = smoothStep(0.29, 1.51);
        const rush = smoothStep(2.74, 4.17);
        const catchIt = smoothStep(4.09, 5.92);
        const duck = windowed(1.67, 4.09);
        const cast = peak(3.74, 4.49, 5.62);
        const x = (t: number) => 4.43 - 2.24 * rush(t);
        return [
          actor({
            pose: (t) => (cast(t) > 0.55 ? 'offensive' : supportPose(t, 0.23, 7.36)),
            x: (t) => 0.69 * arc(set(t)) - 0.55 * duck(t),
            y: 0,
            lean: (t) => 0.18 * cast(t),
            crouch: (t) => 0.54 * duck(t),
          }),
          {
            kind: 'sprite',
            image: props.egg,
            x: (t) => 0.81 + 1.36 * set(t),
            y: (t) => -1.71 + 0.98 * set(t),
            width: 0.99,
            opacity: windowed(0.18, 4.44),
          },
          {
            kind: 'figure',
            image: jaderendStalker.offensiveImage?.image ?? jaderendStalker.image,
            x,
            y: -0.12,
            height: (t) => 2.93 * (1 - catchIt(t)),
            opacity: windowed(2.16, 5.82),
            facing: 'backward',
            lift: (t) => 1.24 * arc(rush(t)),
          },
          {
            kind: 'sprite',
            image: props.sealGate,
            x: 2.18,
            y: -1.32,
            width: (t) => 3.41 * arc(catchIt(t)),
            rotation: (t) => t * 1.83,
            opacity: 0.86,
            depth: 0.22,
          },
          effect(formationSupportSprite, {
            start: 3.68,
            duration: 2.42,
            x: 2.13,
            y: -1.52,
            width: 5.28,
          }),
          {
            kind: 'sprite',
            image: props.pearl,
            x: (t) => 2.19 - 1.44 * ease(t, 5.91, 7.38),
            y: -1.4,
            width: 1.01,
            opacity: windowed(5.19, 7.85),
          },
          ...include(
            resonant,
            effect(jadeStrikeSprite, {
              start: 4.76,
              duration: 1.34,
              x: 2.13,
              y: -1.79,
              width: 4.21,
            }),
          ),
        ];
      },
    },
    complete(outcomes.hunt, 'Caught a raiding beast in a jade snare'),
  ],
};
