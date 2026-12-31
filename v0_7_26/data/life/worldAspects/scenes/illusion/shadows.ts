import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { mirrorSprite } from '../../../../vfx/sprites/mirror';
import * as callings from '../shared/callings';
import { ease, hold, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, echo, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const shadowsScene: WorldScene = {
  id: 'illusion-shadows',
  inputs: traveller(
    [callings.scribe, callings.courier, callings.outlaw],
    signs.ward,
    clue('illusion-shadows', signs.ward, (person) => person.item === 'lantern'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Herding stray shadows into a lantern',
      duration: 8.4,
      reach: 3.7,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.ward(person);
        const ignite = smoothStep(0.57, 1.65);
        const rise = windowed(1.33, 7.49, 1.27);
        const y = (t: number) => -1.42 - 2.75 * rise(t);
        return [
          actor({
            pose: (t) => (t > 4.2 && t < 5.37 ? 'offensive' : supportPose(t, 0.23, 7.84)),
            x: 0,
            y: 0,
            lift: (t) => 0.72 * rise(t),
            lean: (t) => -0.09 * rise(t),
            crouch: (t) => 0.37 * rise(t),
          }),
          {
            kind: 'sprite',
            image: props.lantern,
            x: (t) => 0.78 - 0.78 * rise(t),
            y,
            width: 1.49,
            rotation: (t) => 0.16 * Math.cos(t * 4),
            opacity: ignite,
          },
          ...[-1, 1].flatMap((side): WorldSceneTrack[] => {
            const u = (t: number) => ease(t - side * 0.37, 3.16, 5.74);
            return [
              echo({
                pose: (t) => (u(t) > 0.39 ? 'hit' : 'offensive'),
                x: (t) => side * 3.14 * (1 - u(t)),
                y: -0.19,
                opacity: (t) => 0.66 * hold(t, 1.19, 5.77 + side * 0.37, 0.76),
                facing: side < 0 ? 'forward' : 'backward',
                lift: (t) => 2.47 * u(t),
              }),
              effect(mirrorSprite, {
                start: 4.01 + side * 0.37,
                duration: 1.63,
                x: side * 1.06,
                y: -3.31,
                width: 3.68,
              }),
            ];
          }),
          {
            kind: 'sprite',
            image: props.seal,
            x: (t) => 0.78 - 0.78 * rise(t),
            y,
            width: 0.89,
            opacity: windowed(5.54, 7.92),
            depth: 0.26,
          },
          ...include(
            resonant,
            effect(formationSupportSprite, {
              start: 5.09,
              duration: 2.24,
              x: 0,
              y: -3.3,
              width: 5.96,
            }),
          ),
        ];
      },
    },
    complete(outcomes.seal, 'Sealed two shadows inside a lantern'),
  ],
};
