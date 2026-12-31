import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { silkKnotSprite } from '../../../../vfx/sprites/silk-knot';
import { silkSeverSprite } from '../../../../vfx/sprites/silk-sever';
import * as callings from '../shared/callings';
import { ease, peak, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const writScene: WorldScene = {
  id: 'fate-writ',
  inputs: traveller(
    [callings.scribe, callings.sword, callings.outlaw],
    signs.rival,
    clue('fate-writ', signs.rival, (person) => person.item === 'tally'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Signing a challenge with a fate needle',
      duration: 7.9,

      tracks({ participants: { traveller: person } }) {
        const resonant = signs.rival(person);
        const write = windowed(1.1, 4.36);
        const draw = smoothStep(4.16, 5.36);
        const release = smoothStep(5.54, 7.09);
        const fling = peak(5.04, 5.67, 6.57);
        const x = (t: number) => 1.66 - 0.74 * draw(t) + 1.69 * release(t);
        const y = (t: number) => -0.84 - 0.72 * draw(t) - 4.28 * release(t);
        return [
          actor({
            pose: (t) => (fling(t) > 0.48 ? 'offensive' : supportPose(t, 0.32, 7.26)),
            x: (t) => 0.65 * fling(t),
            y: 0,
            lean: (t) => 0.18 * write(t) - 0.1 * fling(t),
            crouch: (t) => 0.5 * write(t),
          }),
          {
            kind: 'sprite',
            image: props.paper,
            x: 1.66,
            y: -0.79,
            width: 2.47,
            rotation: 0.19,
            opacity: windowed(0.41, 5.1),
          },
          {
            kind: 'sprite',
            image: props.fateNeedle,
            x: (t) => 1.19 + 0.5 * Math.sin(6 * t),
            y: (t) => -1.46 + 0.23 * Math.sin(3 * t),
            width: 1.92,
            rotation: 0.91,
            opacity: write,
            depth: 0.23,
          },
          ...[0, 1, 2].map((i): WorldSceneTrack => {
            return {
              kind: 'sprite',
              image: props.fateCord,
              x: 1.39 + 0.27 * i,
              y: -0.97 + 0.19 * i,
              width: 0.83,
              rotation: 0.19,
              opacity: windowed(1.36 + 0.72 * i, 4.75),
              depth: 0.17,
            };
          }),
          {
            kind: 'sprite',
            image: props.scroll,
            x,
            y,
            width: 1.62,
            rotation: (t) => -draw(t) + 0.63 * release(t),
            opacity: (t) => draw(t) - ease(t, 6.38, 7.08),
          },
          {
            kind: 'sprite',
            image: props.fateKnot,
            x,
            y,
            width: 0.83,
            opacity: windowed(4.68, 6.94),
            depth: 0.25,
          },
          effect(resonant ? silkSeverSprite : silkKnotSprite, {
            start: 4.71,
            duration: 1.44,
            x: 1.36,
            y: -1.64,
            width: 4.38,
          }),
        ];
      },
    },
    complete(outcomes.trial, 'Sealed a challenge in red silk'),
  ],
};
