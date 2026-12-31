import type { WorldScene } from '../../../../../types/worldScene';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import { windSprite } from '../../../../vfx/sprites/wind';
import { companion, finishSolo, solo } from '../shared/activities';
import { arc, ease, envelope, peak, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const releaseBeastScene: WorldScene = {
  id: 'release-beast',
  inputs: solo('release-beast', ['explore', 'patrol', 'transport']),
  steps: [
    {
      kind: 'animation',
      activity: 'Saying farewell',
      duration: 8,
      reach: 5.8,
      tracks({ participants: { traveller: person } }) {
        const approachKeeper = smoothStep(0.07, 1.62);
        const bow = peak(1.37, 2.13, 2.98);
        const gift = smoothStep(2.16, 3.63);
        const part = smoothStep(3.86, 4.91);
        const leap = smoothStep(5.07, 7.72);
        const watch = envelope(4.28, 5.91, 6.91, 7.91);
        const x = (t: number) => 2.19 + 1.21 * part(t) + 2.26 * leap(t);
        const lift = (t: number) => 0.33 * arc(part(t)) + 4.93 * leap(t) + 0.69 * arc(leap(t));
        return [
          actor({
            pose: (t) => supportPose(t, 1.31, 6.38),
            x: (t) => 0.36 * bow(t) - 0.34 * watch(t),
            y: 0,
            lean: (t) => 0.32 * bow(t) - 0.22 * watch(t),
            crouch: (t) => 0.44 * bow(t),
          }),
          companion(person, {
            arrive: approachKeeper,
            leave: 0,
            x: x,
            growth: 2,
            facing: (t) => ((t < 3.92 ? -1 : 1) > 0 ? 'forward' : 'backward'),
            lift: lift,
            lean: (t) => 0.28 * bow(t) - 0.27 * arc(leap(t)),
            active: (t) => leap(t) > 0.09,
            opacity: (t) => 1 - ease(t, 6.38, 7.63),
          }),
          { kind: 'shadow', x: 1.48, y: 0, width: 1.22, opacity: (t) => 0.39 * bow(t) },
          {
            kind: 'sprite',
            image: props.pearl,
            x: (t) => 1.49 - 0.82 * gift(t),
            y: (t) => -0.61 - 1.01 * gift(t) - 1.46 * arc(gift(t)),
            width: 1.07,
            rotation: gift,
            opacity: (t) => ease(t, 1.86, 2.4) - ease(t, 6.97, 7.77),
            depth: 0.29,
          },
          effect(goldburstSprite, {
            start: 2.14,
            duration: 1.38,
            x: 1.38,
            y: (t) => -1.6 - arc(gift(t)),
            width: 3.77,
          }),
          effect(windSprite, { start: 4.74, duration: 1.61, x: 3.46, y: -0.53, width: 4.73 }),
          effect(supportQiSprite, {
            start: 5.33,
            duration: 2.23,
            x,
            y: (t) => -0.71 - lift(t),
            width: 4.48,
            depth: 0.02,
          }),
          effect(petalsSprite, { start: 6.09, duration: 1.87, x: 4.86, y: -4.14, width: 5.18 }),
        ];
      },
    },
    finishSolo('release-beast', 'Released a grown spirit beast', (p) => {
      p.tags.delete('pet');
      p.tags.delete('grownPet');
      delete p.state.pet;
      delete p.state.growth;
      p.item = 'pearl';
    }),
  ],
};
