import type { WorldScene } from '../../../../../types/worldScene';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import { windSprite } from '../../../../vfx/sprites/wind';
import { finishSolo, solo } from '../shared/activities';
import { equipment } from '../shared/equipment';
import { arc, ease, envelope, peak, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const sendLetterScene: WorldScene = {
  id: 'send-letter',
  inputs: solo('send-letter', ['explore', 'patrol', 'transport']),
  steps: [
    {
      kind: 'animation',
      activity: 'Sending a sword letter',
      duration: 7.25,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const write = envelope(0.69, 1.22, 2.67, 3.24);
        const fold = smoothStep(2.86, 3.73);
        const draw = smoothStep(3.52, 4.56);
        const kneel = envelope(0.32, 1.03, 3.46, 4.52);
        const send = peak(4.94, 5.52, 6.54);
        const stroke = (t: number) => Math.sin(10 * t) * write(t);
        const flight = smoothStep(5.34, 6.97);
        const angle = (t: number) => -0.35 * draw(t) - 0.97 * flight(t);
        const x = (t: number) => 1.46 + 0.32 * draw(t) + 1.95 * flight(t);
        const y = (t: number) => -0.63 - 1.25 * draw(t) - 4.57 * flight(t) * flight(t);
        const visible = (t: number) => 1 - ease(t, 6.41, 6.91);
        return [
          actor({
            pose: (t) => (send(t) > 0.41 ? 'offensive' : supportPose(t, 0.33, 5.97)),
            x: (t) => 0.28 * kneel(t) + 0.62 * send(t),
            y: 0,
            lean: (t) => 0.21 * kneel(t) + 0.07 * stroke(t) + 0.17 * send(t),
            crouch: (t) => 0.52 * kneel(t),
          }),
          { kind: 'shadow', x, y: 0, width: 2.54, opacity: (t) => 0.36 * kneel(t) },
          {
            kind: 'sprite',
            image: props.paper,
            x,
            y,
            width: (t) => 1.96 - 0.79 * fold(t),
            rotation: (t) => 0.18 + 1.39 * fold(t),
            opacity: (t) => 1 - fold(t),
          },
          {
            kind: 'sprite',
            image: props.brush,
            x: (t) => 1.93 + 0.51 * stroke(t),
            y: (t) => -1.23 - 0.15 * Math.cos(10 * t),
            width: 1.42,
            rotation: (t) => -0.18 + 0.22 * stroke(t),
            opacity: write,
            depth: 0.26,
          },
          effect(inscriptionSprite, { start: 2.29, duration: 1.34, x, y, width: 3.24 }),
          {
            kind: 'sprite',
            image: equipment.sword(person),
            x,
            y,
            width: (t) => 2.66 * draw(t),
            rotation: (t) => angle(t) - (3 * Math.PI) / 4,
            opacity: visible,
            depth: 0.04,
          },
          {
            kind: 'sprite',
            image: props.scroll,
            x,
            y,
            width: 1.25,
            rotation: (t) => 1.39 + angle(t),
            opacity: (t) => fold(t) * visible(t),
          },
          {
            kind: 'sprite',
            image: props.fateKnot,
            x,
            y,
            width: 0.69,
            rotation: angle,
            opacity: (t) => draw(t) * visible(t),
            depth: 0.23,
          },
          effect(goldburstSprite, { start: 4.09, duration: 0.98, x, y, width: 3.66 }),
          effect(windSprite, { start: 4.97, duration: 1.53, x: 1.98, y: -1.93, width: 4.27 }),
          {
            kind: 'sprite',
            image: props.swordTrail,
            x: (t) => x(t) - 1.78 * Math.cos(angle(t)),
            y: (t) => y(t) - 1.78 * Math.sin(angle(t)),
            width: 2.83,
            rotation: angle,
            opacity: (t) => arc(flight(t)),
            depth: -0.14,
          },
        ];
      },
    },
    finishSolo('send-letter', 'Sent a letter by sword'),
  ],
};
