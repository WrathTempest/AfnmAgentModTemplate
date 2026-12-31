import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import * as callings from '../shared/callings';
import { arc, beats, fadeOut, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, gust, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const shelteredLightScene: WorldScene = {
  id: 'spectralAir-sheltered-light',
  inputs: traveller(
    [callings.courier, callings.scribe, callings.healer],
    signs.beloved,
    clue('spectralAir-sheltered-light', signs.beloved, (person) => person.item === 'lantern'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Shielding a lamp from the gale',
      duration: 7.23,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.beloved(person);
        const blast = beats([0.72, 1.45, 2.21], [2.27, 2.94, 3.74]);
        const brace = smoothStep(3.05, 4.39);
        const letGo = smoothStep(4.36, 6.53);
        const x = (t: number) => 0.82 - 0.34 * blast(t) + 1.31 * letGo(t);
        const y = (t: number) => -1.42 + 0.4 * blast(t) - 2.4 * letGo(t);
        return [
          actor({
            pose: (t) => (blast(t) > 0.73 ? 'hit' : supportPose(t, 0.26, 5.58)),
            x: (t) => -0.47 * blast(t),
            y: 0,
            lean: (t) => -0.36 * blast(t) + 0.22 * arc(brace(t)),
            crouch: (t) => 0.37 * blast(t),
          }),
          ...[0.61, 2.09, 3.49, 4.99].map((at): WorldSceneTrack => {
            return gust({
              phase: (t) => (t - at) / 1.51,
              x: 2.37,
              y: -1.81,
              facing: 'backward',
              width: 5.17,
            });
          }),
          { kind: 'shadow', x: 3.26, y: 0, width: 1.53, opacity: (t) => 0.43 * brace(t) },
          {
            kind: 'sprite',
            image: props.facet,
            x: 3.26,
            y: (t) => -0.73 - 1.34 * brace(t),
            width: (t) => 1.95 * brace(t),
            rotation: -0.26,
            depth: -0.06,
          },
          {
            kind: 'sprite',
            image: props.lantern,
            x,
            y,
            width: (t) => 1.37 - 0.34 * letGo(t),
            rotation: (t) => 0.81 * blast(t),
            opacity: fadeOut(5.79, 6.74),
          },
          effect(supportCloudSprite, {
            start: 3.34,
            duration: 2.33,
            x: 1.86,
            y: -1.82,
            width: 4.84,
          }),
          ...include(
            resonant,
            effect(petalsSprite, { start: 5.11, duration: 1.87, x, y, width: 3.82 }),
          ),
        ];
      },
    },
    complete(outcomes.ward, 'Found still air on the lee side of the fin'),
  ],
};
