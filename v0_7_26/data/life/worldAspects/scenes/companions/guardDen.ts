import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { clawRakeSprite } from '../../../../vfx/sprites/claw-rake';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import { companion, finishSolo, solo } from '../shared/activities';
import { equipment } from '../shared/equipment';
import { arc, ease, envelope, peak, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const guardDenScene: WorldScene = {
  id: 'guard-den',
  inputs: solo('guard-den', ['explore', 'patrol', 'transport']),
  steps: [
    {
      kind: 'animation',
      activity: 'Warding the den',
      duration: 7.65,
      reach: 5.6,
      tracks({ participants: { traveller: person } }) {
        const enter = smoothStep(0.16, 1.88);
        const place = smoothStep(1.03, 2.16);
        const patrol = smoothStep(1.32, 2.5);
        const pounce = (t: number) => arc(ease(t, 3.46, 4.64));
        const ward = envelope(2.37, 3.72, 5.76, 6.85);
        const bow = peak(0.55, 1.72, 2.79);
        const brace = peak(3.14, 4.04, 5.01);
        const clear = (t: number) => 1 - ease(t, 5.84, 7.09);
        return [
          actor({
            pose: (t) => (brace(t) > 0.38 ? 'offensive' : supportPose(t, 0.36, 6.26)),
            x: (t) => 0.51 * bow(t) + 0.38 * brace(t),
            y: 0,
            lean: (t) => 0.29 * bow(t) + 0.15 * brace(t),
            crouch: (t) => 0.56 * bow(t),
          }),
          { kind: 'shadow', x: 2.12, y: 0, width: 2.72, opacity: (t) => 0.53 * clear(t) },
          {
            kind: 'sprite',
            image: props.basket,
            x: 2.12,
            y: -0.52,
            width: 2.16,
            opacity: clear,
            depth: -0.17,
          },
          ...[-1, 1].flatMap((side): WorldSceneTrack[] => {
            return [
              {
                kind: 'sprite',
                image: equipment.herb(person),
                x: 2.12 + side * 0.94,
                y: -0.72,
                width: 1.28,
                rotation: side * 0.72,
                opacity: clear,
                depth: -0.03,
              },
            ];
          }),
          {
            kind: 'sprite',
            image: props.seal,
            x: (t) => 0.74 + 1.38 * place(t),
            y: (t) => -1.43 + 0.56 * place(t) - 0.74 * arc(place(t)),
            width: 1.18,
            rotation: (t) => 2.19 * place(t),
            opacity: clear,
          },
          {
            kind: 'sprite',
            image: props.fateWard,
            x: 2.12,
            y: -1.64,
            width: (t) => 3.86 * ward(t),
            opacity: ward,
            depth: -0.22,
          },
          effect(formationSupportSprite, {
            start: 2.18,
            duration: 1.72,
            x: 2.12,
            y: -1.57,
            width: 4.67,
          }),
          companion(person, {
            arrive: enter,
            leave: smoothStep(6.24, 7.61),
            x: (t) => 2.55 + 1.05 * patrol(t) + 1.07 * pounce(t),
            growth: 2,
            facing: (t) => ((t < 5.65 ? 1 : -1) > 0 ? 'forward' : 'backward'),
            lift: (t) => 1.41 * pounce(t),
            lean: (t) => -0.14 * pounce(t),
            active: (t) => pounce(t) > 0.31,
          }),
          effect(clawRakeSprite, {
            start: 3.09,
            duration: 1.17,
            x: 4.97,
            y: -2.13,
            width: 3.94,
            facing: 'backward',
          }),
          effect(goldburstSprite, { start: 3.85, duration: 0.95, x: 5.07, y: -2.38, width: 4.93 }),
          effect(supportCloudSprite, {
            start: 4.11,
            duration: 1.97,
            x: 2.12,
            y: -1.93,
            width: 5.11,
          }),
        ];
      },
    },
    finishSolo('guard-den', 'Guarded the den'),
  ],
};
