import type { WorldScene } from '../../../../../types/worldScene';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import { windSprite } from '../../../../vfx/sprites/wind';
import * as callings from '../shared/callings';
import { arc, fadeOut, mix, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const nestScene: WorldScene = {
  id: 'sky-nest',
  inputs: traveller(
    [callings.warden, callings.seeker, callings.scribe],
    signs.pearl,
    signs.noPet,
    clue('sky-nest', signs.pearl, (person) => person.item === 'pearl'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Anchoring a floating nest with a pearl',
      duration: 8.7,
      reach: 4.6,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.pearl(person);
        const blow = smoothStep(0.53, 2.67);
        const cast = smoothStep(2.21, 3.94);
        const land = smoothStep(3.99, 6.66);
        const keep = smoothStep(6.81, 8.06);
        const x = (t: number) => 1.43 + 2.11 * blow(t) - 1.32 * land(t);
        const y = (t: number) => -0.63 - 3.25 * (blow(t) - land(t));
        return [
          actor({
            pose: (t) => (arc(cast(t)) > 0.46 ? 'offensive' : supportPose(t, 0.41, 8.28)),
            x: (t) => 0.67 * arc(cast(t)) + 0.91 * arc(keep(t)),
            y: 0,
            lift: (t) => 0.88 * arc(cast(t)),
            lean: (t) => 0.19 * blow(t) * (1 - land(t)),
            crouch: (t) => 0.39 * arc(keep(t)),
          }),
          {
            kind: 'shadow',
            x,
            y: 0,
            width: 2.17,
            opacity: (t) => 0.41 - 0.28 * (blow(t) - land(t)),
          },
          {
            kind: 'sprite',
            image: props.basket,
            x,
            y,
            width: 2.13,
            rotation: (t) => 0.22 * arc(blow(t)),
            opacity: (t) => 1 - keep(t),
          },
          {
            kind: 'sprite',
            image: props.egg,
            x: (t) => mix(x(t), 0.71, keep(t)),
            y: (t) => y(t) - 0.48 - 0.52 * arc(blow(t)) - 0.81 * arc(keep(t)) - 0.27 * keep(t),
            width: 1.17,
            rotation: (t) => 0.26 * Math.sin(6 * t),
            opacity: fadeOut(7.83, 8.48),
            depth: 0.23,
          },
          {
            kind: 'sprite',
            image: props.pearl,
            x: (t) => mix(0.71, x(t) - 0.53, cast(t)),
            y: (t) => mix(-1.38, y(t) + 0.61, cast(t)) - 1.21 * arc(cast(t)),
            width: 0.93,
            opacity: windowed(1.66, 6.64),
          },
          effect(windSprite, { start: 0.37, duration: 2.18, x: 2.53, y: -2.04, width: 5.26 }),
          effect(formationSupportSprite, {
            start: 3.57,
            duration: 1.88,
            x,
            y: (t) => y(t) + 0.38,
            width: 4.67,
            opacity: 0.89,
            depth: -0.18,
          }),
          ...include(
            resonant,
            effect(supportCloudSprite, {
              start: 5.06,
              duration: 2.08,
              x,
              y: (t) => y(t) - 0.49,
              width: 4.87,
            }),
          ),
        ];
      },
    },
    complete(outcomes.egg, 'Saved a drifting egg from the gale'),
  ],
};
