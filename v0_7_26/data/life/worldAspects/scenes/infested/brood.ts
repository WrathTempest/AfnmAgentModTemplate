import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { hollowbackBeetle } from '../../../../monsters/lifeFlourishing/hollowbackBeetle';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import { windSprite } from '../../../../vfx/sprites/wind';
import * as callings from '../shared/callings';
import { arc, hold, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const broodScene: WorldScene = {
  id: 'infested-brood',
  inputs: traveller([callings.warden, callings.outlaw], signs.beast),
  steps: [
    {
      kind: 'animation',
      activity: 'Decoying a brood guard with incense',
      duration: 8.3,
      reach: 4.8,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.beast(person);
        const light = windowed(0.35, 2.41);
        const throwStick = smoothStep(1.77, 3.36);
        const run = smoothStep(3.52, 6.48);
        const write = windowed(5.49, 7.76);
        const arcX = (t: number) => 0.91 + 3.47 * throwStick(t);
        return [
          actor({
            pose: (t) =>
              t < 0.28 || t > 7.85 ? 'idle' : arc(throwStick(t)) > 0.53 ? 'offensive' : 'support',
            x: (t) => -0.61 * light(t) + 0.47 * arc(throwStick(t)),
            y: 0,
            lean: (t) => 0.23 * write(t) - 0.26 * light(t),
            crouch: (t) => 0.57 * (light(t) + write(t)),
          }),
          {
            kind: 'sprite',
            image: props.incense,
            x: arcX,
            y: (t) => -1.32 + throwStick(t) * 0.86 - 3.34 * arc(throwStick(t)),
            width: 1.32,
            rotation: (t) => 5.91 * throwStick(t),
            opacity: windowed(0.28, 7.42),
          },
          {
            kind: 'sprite',
            image: props.smoke,
            x: 4.21,
            y: (t) => -1.27 - 0.4 * run(t),
            width: (t) => 2.46 + 0.49 * run(t),
            rotation: 0.13,
            opacity: (t) => hold(t, 3.16, 7.12) * 0.74,
          },
          ...[-1, 1].flatMap((d): WorldSceneTrack[] => {
            return [
              {
                kind: 'sprite',
                image: props.egg,
                x: 1.88 + d * 0.43,
                y: -0.53,
                width: 0.87,
                rotation: d * 0.27,
                opacity: windowed(0.24, 7.44),
                depth: -0.12,
              },
            ];
          }),
          {
            kind: 'shadow',
            x: 1.88,
            y: 0,
            width: 2.34,
            opacity: (t) => 0.54 * hold(t, 0.24, 7.44),
          },
          {
            kind: 'figure',
            image: hollowbackBeetle.image,
            x: (t) => 2.21 + 2.48 * run(t),
            y: 0.18,
            height: 2.31,
            opacity: windowed(0.22, 6.39),
            facing: (t) => ((run(t) < 0.04 ? -1 : 1) > 0 ? 'forward' : 'backward'),
            lift: (t) => 0.15 * Math.abs(Math.sin(t * 9)) * arc(run(t)),
          },
          effect(resonant ? supportCloudSprite : windSprite, {
            start: 3.33,
            duration: 2.32,
            x: 4.09,
            y: -1.17,
            width: 3.67,
          }),
          {
            kind: 'sprite',
            image: props.tally,
            x: 1.1,
            y: -1.03,
            width: 0.96,
            rotation: 0.31,
            opacity: write,
          },
        ];
      },
    },
    complete(outcomes.tally, 'Led a brood guard away from its clutch', 'infested-last-egg'),
  ],
};
