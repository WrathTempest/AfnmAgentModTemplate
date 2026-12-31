import type { WorldScene } from '../../../../../types/worldScene';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { qiAttackSprite } from '../../../../vfx/sprites/qi-attack';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import { windSprite } from '../../../../vfx/sprites/wind';
import { companion, finishSolo, solo } from '../shared/activities';
import { arc, ease, envelope, peak, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const teachFlightScene: WorldScene = {
  id: 'teach-flight',
  inputs: solo('teach-flight', ['explore', 'patrol', 'transport']),
  steps: [
    {
      kind: 'animation',
      activity: 'Training a spirit beast',
      duration: 7.85,
      reach: 5.4,
      tracks({ participants: { traveller: person } }) {
        const enter = smoothStep(0.09, 1.34);
        const tryOnce = (t: number) => arc(ease(t, 1.39, 2.27));
        const lower = peak(2.29, 2.92, 3.76);
        const direct = peak(2.93, 3.72, 4.97);
        const flight = (t: number) => Math.min(1, Math.max(0, (t - 3.41) / 2.44));
        const grow = smoothStep(4.02, 5.22);
        const leave = smoothStep(6.43, 7.75);
        const land = peak(5.72, 5.96, 6.43);
        const perch = envelope(0.13, 0.72, 6.03, 6.76);
        const x = (t: number) => 1.37 + 0.41 * tryOnce(t) + flight(t) * 3.48;
        const lift = (t: number) => 1.06 * tryOnce(t) + 4.58 * arc(flight(t));
        return [
          actor({
            pose: (t) => (direct(t) > 0.32 ? 'offensive' : supportPose(t, 0.45, 6.34)),
            x: (t) => -0.32 * lower(t) + 0.31 * direct(t),
            y: 0,
            lean: (t) => -0.21 * direct(t) + 0.22 * lower(t),
            crouch: (t) => 0.48 * lower(t),
          }),
          { kind: 'shadow', x: 3.08, y: 0, width: 1.9, opacity: (t) => 0.42 * perch(t) },
          {
            kind: 'sprite',
            image: props.ledge,
            x: 3.08,
            y: -0.71,
            width: 1.78,
            opacity: perch,
            depth: -0.18,
          },
          companion(person, {
            arrive: enter,
            leave: leave,
            x: x,
            growth: (t) => 1 + grow(t),
            facing: (t) => ((t < 6.1 ? 1 : -1) > 0 ? 'forward' : 'backward'),
            lift: lift,
            lean: (t) => 0.26 * land(t) + arc(flight(t)) * (flight(t) - 0.5),
            active: (t) => flight(t) > 0.16 && flight(t) < 0.79,
          }),
          effect(windSprite, { start: 1.23, duration: 1.14, x: 1.63, y: -0.54, width: 2.8 }),
          effect(supportQiSprite, {
            start: 2.41,
            duration: 1.55,
            x: 1.34,
            y: -1.35,
            width: 3.27,
            depth: 0.04,
          }),
          effect(qiAttackSprite, { start: 3.14, duration: 1.34, x: 1.57, y: -1.07, width: 3.56 }),
          effect(windSprite, {
            start: 4.06,
            duration: 1.73,
            x: (t) => x(t) - 0.55,
            y: (t) => -0.17 - lift(t),
            width: 4.14,
            opacity: 0.93,
            depth: 0.03,
          }),
          effect(goldburstSprite, {
            start: 4.26,
            duration: 1.22,
            x,
            y: (t) => -1.1 - lift(t),
            width: 4.06,
            opacity: 0.95,
            depth: 0.04,
          }),
          effect(windSprite, {
            start: 5.61,
            duration: 1.09,
            x,
            y: -0.39,
            width: 3.55,
            facing: 'backward',
          }),
        ];
      },
    },
    finishSolo('teach-flight', 'Taught a beast to leap', (p) => {
      p.state.growth = 2;
      p.tags.add('grownPet');
    }),
  ],
};
