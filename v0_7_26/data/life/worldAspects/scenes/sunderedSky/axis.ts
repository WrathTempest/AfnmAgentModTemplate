import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { gravityPinchSprite } from '../../../../vfx/sprites/gravity-pinch';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { envelope, fadeOut, mix, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const axisScene: WorldScene = {
  id: 'sunderedSky-axis',
  inputs: traveller(
    [callings.seeker, callings.scribe, callings.smith],
    signs.mastery,
    clue('sunderedSky-axis', signs.mastery, (person) => person.item === 'pearl'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Setting a pearl at the centre of a falling peak',
      duration: 7.96,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.mastery(person);
        const set = smoothStep(0.41, 1.67);
        const orbit = smoothStep(1.43, 6.16);
        const lift = envelope(1.62, 3.39, 5.83, 7.33);
        const fly = (t: number) => 0.54 * Math.sin(2 * Math.PI * orbit(t));
        const y = (t: number) => -1.42 - 2.56 * lift(t);
        return [
          actor({
            pose: (t) => (t > 4.41 && t < 5.32 ? 'offensive' : supportPose(t, 0.29, 7.47)),
            x: fly,
            y: 0,
            lift: (t) => 2.56 * lift(t),
            lean: (t) => 0.1 * fly(t),
            crouch: (t) => 0.41 * lift(t),
          }),
          {
            kind: 'sprite',
            image: props.pearl,
            x: (t) => mix(0.72, fly(t), set(t)),
            y,
            width: (t) => 1.13 - 0.32 * lift(t),
            rotation: (t) => t,
            opacity: fadeOut(5.01, 5.65),
          },
          ...[props.stone, props.ledge, equipment.ore(person), props.jade].flatMap(
            (key, i): WorldSceneTrack[] => {
              const angle = (t: number) => 2 * Math.PI * (i / 4 + 2 * orbit(t));
              const x = (t: number) => fly(t) + (2.39 + 0.58 * lift(t)) * Math.cos(angle(t));
              const z = (t: number) => Math.sin(angle(t));
              return [
                { kind: 'shadow', x, y: 0, width: 1.67, opacity: (t) => 0.27 * lift(t) },
                {
                  kind: 'sprite',
                  image: key,
                  x,
                  y: (t) => y(t) + 1.49 * z(t) * lift(t),
                  width: (t) => (1.41 + 0.28 * z(t)) * lift(t),
                  rotation: (t) => angle(t) * 2,
                  depth: (t) => 0.32 * z(t),
                },
              ];
            },
          ),
          effect(gravityPinchSprite, { start: 1.16, duration: 1.91, x: 0, y: -2.02, width: 4.69 }),
          effect(formationSupportSprite, {
            start: 4.15,
            duration: 1.77,
            x: fly,
            y,
            width: resonant ? 6.21 : 4.66,
          }),
          effect(supportQiSprite, { start: 5.81, duration: 1.99, x: 0, y, width: 4.73 }),
        ];
      },
    },
    complete(outcomes.breakthrough, 'Broke through while the peak orbited the pearl'),
  ],
};
