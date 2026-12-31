import type { WorldScene } from '../../../../../types/worldScene';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { silkKnotSprite } from '../../../../vfx/sprites/silk-knot';
import { windSprite } from '../../../../vfx/sprites/wind';
import * as callings from '../shared/callings';
import { arc, mix, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const votiveFlameScene: WorldScene = {
  id: 'everblack-votive-flame',
  inputs: traveller(
    [callings.courier, callings.scribe, callings.seeker],
    signs.beloved,
    clue('everblack-votive-flame', signs.beloved, (person) => person.item === 'jade'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Floating a jade lamp on the ruby current',
      duration: 7.22,
      reach: 3.6,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.beloved(person);
        const set = smoothStep(0.54, 1.83);
        const light = smoothStep(2.08, 3.42);
        const drift = smoothStep(3.68, 6.88);
        const lean = peak(0.39, 1.56, 3.17);
        const wave = peak(4.14, 5.12, 6.4);
        const x = (t: number) => 1.46 + 1.97 * drift(t);
        const y = (t: number) => -0.41 - 0.11 * Math.sin(t * 3) - 1.45 * drift(t);
        return [
          actor({
            pose: (t) => supportPose(t, 0.29, 6.56),
            x: (t) => 0.49 * lean(t),
            y: 0,
            lean: (t) => 0.31 * lean(t) - 0.13 * wave(t),
            crouch: (t) => 0.55 * lean(t),
          }),
          { kind: 'shadow', x: 1.46, y: 0, width: 1.87, opacity: (t) => 0.46 * (1 - drift(t)) },
          {
            kind: 'sprite',
            image: props.bowl,
            x,
            y,
            width: (t) => 1.92 - 0.66 * drift(t),
            rotation: (t) => 0.12 * Math.sin(t * 2),
            opacity: (t) => 1 - drift(t),
          },
          {
            kind: 'sprite',
            image: props.jade,
            x: (t) => mix(0.72, x(t), set(t)),
            y: (t) => mix(-1.47, y(t) - 0.42, set(t)) - 0.31 * arc(set(t)),
            width: 0.85,
            rotation: (t) => 2 * set(t),
            opacity: (t) => 1 - light(t),
          },
          {
            kind: 'sprite',
            image: props.lantern,
            x,
            y: (t) => y(t) - 1.19 + 0.51 * drift(t),
            width: (t) => 0.88 * light(t),
            opacity: (t) => 1 - drift(t),
          },
          effect(goldburstSprite, {
            start: 2.49,
            duration: 1.54,
            x,
            y: (t) => y(t) - 1.21,
            width: 2.94,
          }),
          effect(windSprite, {
            start: 3.64,
            duration: 2.15,
            x: (t) => x(t) - 0.54,
            y: (t) => y(t) + 0.14,
            width: 3.16,
            opacity: 0.83,
            depth: -0.11,
          }),
          ...include(
            resonant,
            effect(silkKnotSprite, {
              start: 4.09,
              duration: 1.89,
              x,
              y: (t) => y(t) - 1.11,
              width: 2.91,
            }),
          ),
        ];
      },
    },
    complete(outcomes.insight, 'Sent a lamp downstream in a friend’s name'),
  ],
};
