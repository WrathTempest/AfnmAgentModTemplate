import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { cinderMote } from '../../../../monsters/soulshard/cinderMote';
import { qiBolt } from '../../../../vfx/materials/qi-bolt';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import * as callings from '../shared/callings';
import { arc, ease, envelope, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const ventShotScene: WorldScene = {
  id: 'ember-vent-shot',
  inputs: traveller(
    [callings.warden, callings.sword, callings.outlaw],
    signs.rival,
    clue('ember-vent-shot', signs.rival, (person) => person.item === 'arrow'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Hunting a cinder mote above a vent',
      duration: 6.54,
      reach: 5.23,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.rival(person);
        const draw = peak(0.51, 1.98, 2.42);
        const release = peak(2.05, 2.53, 3.26);
        const fly = smoothStep(2.36, 3.19);
        const evade = (t: number) => arc(ease(t, 3.41, 4.68));
        const cool = smoothStep(4.12, 5.71);
        const scatter = smoothStep(3.14, 4.76);
        return [
          actor({
            pose: (t) => (release(t) > 0.38 ? 'offensive' : supportPose(t, 0.37, 5.96)),
            x: (t) => -0.61 * draw(t) + 0.72 * release(t) - 0.86 * evade(t),
            y: 0,
            lift: (t) => 1.67 * evade(t),
            lean: (t) => 0.26 * release(t) - 0.22 * draw(t),
            crouch: (t) => 0.34 * draw(t),
          }),
          {
            kind: 'sprite',
            image: props.cracks,
            x: 3.77,
            y: -0.71,
            width: 2.34,
            opacity: (t) => 1 - cool(t),
          },
          {
            kind: 'sprite',
            image: props.firePool,
            x: 3.77,
            y: -0.68,
            width: 1.58,
            rotation: (t) => t * 3.29,
            opacity: (t) => 1 - cool(t),
          },
          {
            kind: 'figure',
            image: (t) =>
              t < 2.17
                ? cinderMote.image
                : t < 3.13
                  ? (cinderMote.offensiveImage?.image ?? cinderMote.image)
                  : (cinderMote.hitImage?.image ?? cinderMote.image),
            x: (t) => 3.77 + 1.36 * scatter(t),
            y: 0.05,
            height: 2.07,
            opacity: (t) => ease(t, 0.63, 1.41) - scatter(t),
            facing: 'backward',
            lift: (t) => 0.19 + 0.34 * arc(draw(t)) + 1.48 * arc(scatter(t)),
          },
          ...[0.19, 1.63, 2.69].map((at): WorldSceneTrack => {
            return effect(cinderHitSprite, {
              start: at,
              duration: 1.63,
              x: 3.77,
              y: -1.18,
              width: 2.97,
            });
          }),
          {
            kind: 'sprite',
            image: props.arrow,
            x: (t) => 0.83 - 0.57 * draw(t) + 2.91 * fly(t),
            y: (t) => -1.56 + 0.95 * fly(t),
            width: 2.08,
            rotation: -2.04,
            opacity: envelope(0.38, 1.09, 3.13, 3.38),
            depth: 0.29,
          },
          effect(qiBolt, { start: 2.12, duration: 0.91, x: 1.65, y: -1.4, width: 3.33 }),
          effect(goldburstSprite, { start: 2.92, duration: 1.27, x: 3.72, y: -0.73, width: 4.27 }),
          ...[0, 1, 2].map((i): WorldSceneTrack => {
            const u = smoothStep(3.36 + 0.26 * i, 4.83 + 0.27 * i);
            return {
              kind: 'sprite',
              image: props.amber,
              x: (t) => 3.77 - (3.65 + i * 0.86) * u(t),
              y: (t) => -0.81 - 2.34 * arc(u(t)),
              width: 0.72,
              rotation: (t) => 7.4 * u(t),
              opacity: (t) => arc(u(t)),
            };
          }),
          ...include(
            resonant,
            effect(supportCloudSprite, {
              start: 3.29,
              duration: 1.67,
              x: -0.42,
              y: -2.19,
              width: 4.47,
            }),
          ),
        ];
      },
    },
    complete(outcomes.hunt, 'Drove off a cinder mote with a glass arrow'),
  ],
};
