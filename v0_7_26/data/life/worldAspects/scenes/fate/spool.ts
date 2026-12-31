import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import { silkKnotSprite } from '../../../../vfx/sprites/silk-knot';
import * as callings from '../shared/callings';
import { arc, ease, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const spoolScene: WorldScene = {
  id: 'fate-spool',
  inputs: traveller([callings.scribe, callings.healer, callings.seeker], signs.beloved),
  steps: [
    {
      kind: 'animation',
      activity: 'Winding two life threads together',
      duration: 7.7,
      reach: 3.7,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.beloved(person);
        const wind = smoothStep(1.34, 5.1);
        const tie = smoothStep(4.52, 5.69);
        const keep = smoothStep(5.8, 6.93);
        return [
          actor({
            pose: (t) => supportPose(t, 0.29, 7.23),
            x: (t) => 0.33 * arc(wind(t)) * Math.sin(10 * wind(t)),
            y: 0,
            lean: (t) => 0.17 * arc(wind(t)),
            crouch: (t) => 0.43 * arc(tie(t)),
          }),
          { kind: 'shadow', x: 1.68, y: 0, width: 2.26, opacity: (t) => 0.37 * (1 - tie(t)) },
          {
            kind: 'sprite',
            image: props.spool,
            x: 1.68,
            y: -0.9,
            width: 1.78,
            rotation: (t) => wind(t) * 15.7,
            opacity: (t) => 1 - tie(t),
          },
          ...[-1, 1].flatMap((side): WorldSceneTrack[] => {
            const a = (t: number) => wind(t) * 13.4;
            const r = (t: number) => 1.38 * (1 - tie(t));
            const x = (t: number) => 1.68 + side * r(t) * Math.cos(a(t));
            const y = (t: number) => -2.19 + side * r(t) * Math.sin(a(t));
            return [
              {
                kind: 'sprite',
                image: props.fateCord,
                x: (t) => (x(t) + 1.68) / 2,
                y: (t) => (y(t) - 2.19) / 2,
                width: r,
                rotation: a,
                opacity: windowed(0.7, 5.7),
                depth: 0.05,
              },
              {
                kind: 'sprite',
                image: side === 1 ? props.ruby : props.jade,
                x,
                y,
                width: 0.88,
                rotation: (t) => side * a(t),
                opacity: windowed(0.51, 5.45),
                depth: 0.18,
              },
            ];
          }),
          effect(silkKnotSprite, { start: 4.09, duration: 1.67, x: 1.68, y: -2.11, width: 4.8 }),
          {
            kind: 'sprite',
            image: props.fateKnot,
            x: (t) => 1.68 - keep(t),
            y: (t) => -2.11 + keep(t) * 0.6,
            width: 1.49,
            rotation: (t) => 0.31 * Math.sin(4 * t),
            opacity: (t) => tie(t) - ease(t, 6.83, 7.41),
          },
          ...include(
            resonant,
            effect(petalsSprite, {
              start: 5.16,
              duration: 2.29,
              x: 1.21,
              y: -1.96,
              width: 5.13,
              opacity: 0.9,
              depth: -0.1,
            }),
          ),
        ];
      },
    },
    complete(outcomes.knot, 'Tied two life threads into a knot', 'fate-canopy'),
  ],
};
