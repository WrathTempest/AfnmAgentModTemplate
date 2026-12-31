import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { lightningSprite } from '../../../../vfx/sprites/lightning';
import * as callings from '../shared/callings';
import { mix, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const thunderWritScene: WorldScene = {
  id: 'sunderedSky-thunder-writ',
  inputs: traveller(
    [callings.sword, callings.warden, callings.scribe],
    signs.rival,
    clue('sunderedSky-thunder-writ', signs.rival, (person) => person.item === 'seal'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Calling lightning to sign a challenge',
      duration: 7.26,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.rival(person);
        const wind = peak(0.39, 1.43, 1.88);
        const stamp = peak(1.43, 1.94, 2.65);
        const lightning = peak(3.46, 3.71, 4.35);
        const lift = smoothStep(2.09, 3.42);
        const divide = smoothStep(3.67, 4.62);
        const send = smoothStep(4.97, 6.62);
        const x = (t: number) => 0.61 * stamp(t) - 0.51 * lightning(t);
        return [
          actor({
            pose: (t) =>
              stamp(t) > 0.53
                ? 'offensive'
                : lightning(t) > 0.43
                  ? 'hit'
                  : supportPose(t, 0.36, 6.64),
            x,
            y: 0,
            lift: (t) => 0.39 * lightning(t),
            lean: (t) => 0.22 * (stamp(t) - wind(t) - lightning(t)),
            crouch: (t) => 0.54 * stamp(t),
          }),
          { kind: 'shadow', x: 1.91, y: 0, width: 2.74, opacity: (t) => 0.45 * (1 - lift(t)) },
          {
            kind: 'sprite',
            image: props.paper,
            x: 1.92,
            y: (t) => -0.76 - 2.02 * lift(t),
            width: 2.43,
            rotation: (t) => Math.PI * lift(t),
            opacity: (t) => 1 - divide(t),
          },
          {
            kind: 'sprite',
            image: props.seal,
            x: (t) => mix(0.73 + x(t), 1.91, stamp(t)),
            y: (t) => -1.36 - 1.26 * wind(t) + 0.59 * stamp(t),
            width: 1.31,
            rotation: wind,
            opacity: (t) => 1 - lift(t),
            depth: 0.23,
          },
          effect(formationSupportSprite, {
            start: 1.73,
            duration: 1.34,
            x: 1.91,
            y: -0.88,
            width: 3.48,
          }),
          effect(lightningSprite, { start: 3.16, duration: 1.24, x: 1.92, y: -4.1, width: 4.92 }),
          ...[-1, 1].map((side): WorldSceneTrack => {
            const px = (t: number) => 1.92 + side * 0.56 * divide(t);
            return {
              kind: 'sprite',
              image: props.tally,
              x: (t) => mix(px(t), side === 1 ? 3.66 : 0.68, send(t)),
              y: (t) => -2.78 + (side === 1 ? -3.31 : 1.36) * send(t),
              width: (t) => 0.89 * divide(t),
              rotation: (t) => side * 0.54 * send(t),
              opacity: (t) => (side === 1 ? 1 - send(t) : 1),
            };
          }),
          ...include(
            resonant,
            effect(goldburstSprite, {
              start: 4.21,
              duration: 1.22,
              x: 1.93,
              y: -2.66,
              width: 4.12,
            }),
          ),
        ];
      },
    },
    complete(outcomes.trial, 'Claimed a place in the court trials'),
  ],
};
