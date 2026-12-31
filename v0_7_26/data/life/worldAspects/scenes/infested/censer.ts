import type { WorldScene } from '../../../../../types/worldScene';
import { cinderMote } from '../../../../monsters/soulshard/cinderMote';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import * as callings from '../shared/callings';
import { arc, ease, hold, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const censerScene: WorldScene = {
  id: 'infested-censer',
  inputs: traveller(
    [callings.scribe, callings.healer, callings.seeker],
    signs.curse,
    clue('infested-censer', signs.curse, signs.curse),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Smoking a cinder wraith out of a jar',
      duration: 8.4,
      reach: 3.9,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.curse(person);
        const chant = windowed(0.62, 6.71);
        const ring = (t: number) => chant(t) * Math.cos(6.4 * t);
        const open = smoothStep(2.31, 3.34);
        const rise = smoothStep(3.06, 5.98);
        return [
          actor({
            pose: (t) => (t < 0.35 || t > 7.55 ? 'idle' : 'support'),
            x: (t) => 0.29 * chant(t),
            y: 0,
            lift: (t) => 0.28 * rise(t) * (1 - ease(t, 6.27, 7.48)),
            lean: (t) => 0.09 * ring(t),
            crouch: (t) => 0.44 * chant(t),
          }),
          {
            kind: 'shadow',
            x: 2.46,
            y: 0,
            width: 1.97,
            opacity: (t) => 0.47 * hold(t, 0.24, 7.77),
          },
          {
            kind: 'sprite',
            image: props.jar,
            x: 2.46,
            y: -0.77,
            width: (t) => 1.68 + 0.08 * ring(t),
            opacity: windowed(0.24, 7.83),
            depth: 0.21,
          },
          {
            kind: 'sprite',
            image: props.lid,
            x: (t) => 2.46 + 0.91 * open(t),
            y: (t) => -1.54 - 1.41 * arc(open(t)) + 1.27 * open(t),
            width: 1.28,
            rotation: (t) => open(t) * 4.93,
            opacity: windowed(0.24, 7.61),
          },
          {
            kind: 'sprite',
            image: props.bell,
            x: (t) => 1.17 + 0.28 * ring(t),
            y: -1.49,
            width: 1.23,
            rotation: (t) => 0.64 * ring(t),
            opacity: chant,
            depth: 0.33,
          },
          {
            kind: 'sprite',
            image: props.smoke,
            x: 2.44,
            y: (t) => -1.55 - 1.39 * rise(t),
            width: 2.24,
            rotation: 0.21,
            opacity: (t) => hold(t, 2.48, 6.37) * 0.65,
          },
          {
            kind: 'figure',
            image: cinderMote.hitImage?.image ?? cinderMote.image,
            x: (t) => 2.44 + 0.26 * ring(t),
            y: -0.23,
            height: (t) => 1.86 - 0.94 * rise(t),
            opacity: windowed(3.06, 5.61),
            facing: 'backward',
            lift: (t) => 0.76 + 2.3 * rise(t),
          },
          effect(resonant ? formationSupportSprite : supportCloudSprite, {
            start: 3.73,
            duration: 2.51,
            x: 2.43,
            y: -2.71,
            width: 5.09,
          }),
          effect(goldburstSprite, { start: 5.22, duration: 1.75, x: 2.46, y: -3.82, width: 3.72 }),
        ];
      },
    },
    complete(outcomes.purify, 'Burned away a cinder wraith’s curse'),
  ],
};
