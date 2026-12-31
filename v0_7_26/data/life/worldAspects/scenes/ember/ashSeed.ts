import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, envelope, fadeOut, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const ashSeedScene: WorldScene = {
  id: 'ember-ash-seed',
  inputs: traveller(
    [callings.healer, callings.warden, callings.seeker],
    signs.friend,
    clue('ember-ash-seed', signs.friend, (person) => person.item === 'dew'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Growing a medicinal root in hot ash',
      duration: 7.26,
      reach: 3.8,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.friend(person);
        const sow = smoothStep(0.25, 1.4);
        const pour = smoothStep(1.63, 2.81);
        const bloom = smoothStep(3.27, 5.07);
        const up = smoothStep(5.39, 6.52);
        return [
          actor({
            pose: (t) => supportPose(t, 0.19, 6.84),
            x: (t) => 0.51 * (arc(sow(t)) + arc(up(t))),
            y: 0,
            lean: (t) => 0.29 * arc(sow(t)) - 0.13 * arc(bloom(t)),
            crouch: (t) => 0.51 * (arc(sow(t)) + arc(up(t))),
          }),
          { kind: 'shadow', x: 2, y: 0, width: 2.46, opacity: (t) => 0.41 * (1 - up(t)) },
          {
            kind: 'sprite',
            image: props.amber,
            x: (t) => 0.71 + sow(t) * 1.28,
            y: (t) => -1.41 + 1.12 * sow(t) - 1.41 * arc(sow(t)),
            width: 0.88,
            rotation: (t) => 3 * sow(t),
            opacity: (t) => 1 - bloom(t),
          },
          {
            kind: 'sprite',
            image: props.dew,
            x: (t) => 0.71 + 1.28 * pour(t),
            y: (t) => -1.53 + 1.13 * pour(t) - 1.78 * arc(pour(t)),
            width: 0.89,
            rotation: (t) => 2 * pour(t),
            opacity: envelope(1.19, 1.79, 2.68, 3.02),
          },
          effect(cinderHitSprite, { start: 2.53, duration: 1.72, x: 2, y: -0.94, width: 3.07 }),
          ...[-1, 0, 1].map((i): WorldSceneTrack => {
            return {
              kind: 'sprite',
              image: props.blossom,
              x: (t) => 2 + i * 1.13 * bloom(t),
              y: (t) => -0.53 - (1 - Math.abs(i) * 0.68) * bloom(t),
              width: (t) => 1.04 * bloom(t),
              rotation: 0.81 * i,
              opacity: (t) => bloom(t) - up(t),
              depth: -0.09,
            };
          }),
          {
            kind: 'sprite',
            image: equipment.herb(person),
            x: (t) => 2 - 1.26 * up(t),
            y: (t) => -0.41 - 0.97 * bloom(t) - 0.86 * arc(up(t)),
            width: (t) => 1.69 * bloom(t),
            rotation: (t) => 0.18 * up(t),
            opacity: fadeOut(6.62, 7.17),
          },
          effect(petalsSprite, {
            start: 4.29,
            duration: 1.97,
            x: 2,
            y: -1.82,
            width: resonant ? 5.71 : 4.45,
          }),
        ];
      },
    },
    complete(outcomes.herb, 'Harvested a lotus that grows after fire', 'ember-distiller'),
  ],
};
