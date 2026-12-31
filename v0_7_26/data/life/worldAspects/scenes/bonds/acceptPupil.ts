import type { WorldScene } from '../../../../../types/worldScene';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import { bond, finishBond, partners, tie } from '../shared/activities';
import { arc, hold, mix, pulse, smoothStep, windowed } from '../shared/motion';
import { props } from '../shared/props';
import { effect } from '../shared/segments';

export const acceptPupilScene: WorldScene = {
  id: 'accept-pupil',
  inputs: bond('accept-pupil', (a, b) => a.tags.has('advanced') && !b.tags.has('advanced')),
  steps: [
    {
      kind: 'animation',
      activity: (role) =>
        role === 'traveller' ? 'Offering a training manual' : 'Accepting a master',
      duration: 8.1,
      tracks() {
        const kneel = windowed(0.34, 7.6, 0.89);
        const bow = (t: number) => pulse(t, 1.16, 1.79, 2.48) + pulse(t, 5.6, 6.19, 6.83);
        const give = windowed(1.85, 6.31, 1.23);
        const pass = smoothStep(3.15, 5.15);
        const x = (t: number) => mix(-1.61 + 0.83 * give(t), 1.68 - 0.66 * kneel(t), pass(t));
        const y = (t: number) => -1.53 - 1.25 * arc(pass(t)) + 0.49 * kneel(t) * pass(t);
        const open = windowed(2.7, 5.29, 0.6);
        return [
          partners({
            role: 'traveller',
            pose: (t) => (give(t) ? 'support' : 'idle'),
            x: (t) => 0.74 * give(t),
            y: 0,
            lean: (t) => 0.17 * give(t),
          }),
          partners({
            role: 'partner',
            pose: (t) => (kneel(t) ? 'support' : 'idle'),
            x: (t) => -0.64 * kneel(t),
            y: 0,
            lean: (t) => -0.46 * bow(t),
            facing: 'backward',
            crouch: (t) => 0.6 * kneel(t),
          }),
          { kind: 'shadow', x, y: 0, width: 1.9, opacity: (t) => 0.33 * arc(pass(t)) },
          {
            kind: 'sprite',
            image: props.manual,
            x,
            y,
            width: 1.36,
            rotation: (t) => 0.13 - pass(t) * 0.31,
            opacity: (t) => hold(t, 1.87, 7.44) * (1 - open(t)),
          },
          { kind: 'sprite', image: props.book, x, y, width: 1.92, opacity: open },
          effect(inscriptionSprite, {
            start: 2.68,
            duration: 2.41,
            x,
            y: (t) => y(t) - 1.35,
            width: 3.49,
          }),
          effect(supportQiSprite, {
            start: 4.61,
            duration: 1.97,
            x: 1.78,
            y: -1.62,
            width: 4.6,
            opacity: 0.89,
            depth: -0.15,
          }),
        ];
      },
    },
    finishBond(['Took a pupil named', 'Began studying under'], (a, b) => {
      tie(a, b, 'pupil', 'teacher', 'inherit-art');
      a.plan = ['art-stone-splitting-palm', 'meet'];
      b.plan = ['windblown-pages', 'restore-manual', 'meet'];
    }),
  ],
};
