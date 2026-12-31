import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import { prismHitSprite } from '../../../../vfx/sprites/prism-hit';
import * as callings from '../shared/callings';
import { arc, beats, ease, fadeOut, mix, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const drownedScriptScene: WorldScene = {
  id: 'ice-drowned-script',
  inputs: traveller([callings.scribe, callings.courier, callings.outlaw], signs.parcel),
  steps: [
    {
      kind: 'animation',
      activity: 'Hauling a scroll from a crevasse',
      duration: 7.65,
      reach: 4.4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.parcel(person);
        const cast = smoothStep(0.32, 1.67);
        const tug = beats([1.85, 2.64, 3.22], [3.18, 3.96, 4.86]);
        const lift = smoothStep(3.86, 5.19);
        const open = smoothStep(5.33, 6.17);
        const x = (t: number) => 3.23 - 2.34 * lift(t);
        const rope = (t: number) => cast(t) * (1 - open(t));
        return [
          actor({
            pose: (t) => (tug(t) > 0.56 ? 'offensive' : supportPose(t, 0.29, 7.09)),
            x: (t) => 0.36 * arc(cast(t)) - 0.74 * tug(t),
            y: 0,
            lean: (t) => -0.24 * tug(t),
            crouch: (t) => 0.44 * arc(cast(t)),
          }),
          {
            kind: 'sprite',
            image: props.cracks,
            x: 3.06,
            y: -0.74,
            width: 2.35,
            opacity: (t) => 1 - lift(t),
            depth: -0.19,
          },
          ...[1, 2, 3].map((i): WorldSceneTrack => {
            const u = i / 3;
            return {
              kind: 'sprite',
              image: props.chain,
              x: (t) => mix(0.61 - 0.74 * tug(t), x(t), u * cast(t)),
              y: (t) =>
                -1.4 + u * (0.99 - 0.99 * lift(t)) - 0.82 * arc(cast(t)) - 0.87 * arc(lift(t)),
              width: (t) => 1.31 - 0.68 * lift(t),
              rotation: -0.08,
              opacity: rope,
            };
          }),
          {
            kind: 'sprite',
            image: props.scroll,
            x,
            y: (t) => -0.37 - 1.14 * lift(t) - 1.04 * arc(lift(t)),
            width: 1.55,
            rotation: (t) => 0.38 * (1 - lift(t)),
            opacity: (t) => ease(t, 1.57, 3.44) - open(t),
            depth: 0.23,
          },
          {
            kind: 'sprite',
            image: props.iceShard,
            x,
            y: (t) => -0.51 - 1.08 * lift(t) - 1.04 * arc(lift(t)),
            width: 1.73,
            rotation: 0.16,
            opacity: (t) => 0.69 * (1 - lift(t)),
            depth: 0.31,
          },
          effect(prismHitSprite, { start: 3.71, duration: 1.29, x: 2.71, y: -0.96, width: 4.33 }),
          {
            kind: 'sprite',
            image: props.book,
            x: 0.91,
            y: -1.57,
            width: (t) => 1.86 * open(t),
            rotation: -0.14,
            opacity: fadeOut(6.94, 7.62),
          },
          ...include(
            resonant,
            effect(inscriptionSprite, {
              start: 5.44,
              duration: 1.81,
              x: 1.03,
              y: -2.27,
              width: 3.55,
            }),
          ),
        ];
      },
    },
    complete(outcomes.manual, 'Recovered a frozen movement manual', 'ice-crane-steps'),
  ],
};
