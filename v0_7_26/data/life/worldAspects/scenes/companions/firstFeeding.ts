import type { WorldScene } from '../../../../../types/worldScene';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import { companion, companionSpecies, finishSolo, solo } from '../shared/activities';
import { equipment } from '../shared/equipment';
import { arc, ease, envelope, peak, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const firstFeedingScene: WorldScene = {
  id: 'first-feeding',
  inputs: solo('first-feeding', ['explore', 'patrol', 'transport']),
  steps: [
    {
      kind: 'animation',
      activity: 'Feeding a hatchling',
      duration: 8,
      reach: 3.5,
      tracks({ participants: { traveller: person } }) {
        const shake = peak(0.39, 1.64, 2.11);
        const hatch = smoothStep(1.56, 1.97);
        const jump = (t: number) => arc(ease(t, 1.62, 2.99));
        const feed = smoothStep(3.09, 4.24);
        const nibble = smoothStep(4.33, 5.66);
        const crouch = envelope(2.88, 4.43, 5.49, 6.77);
        const bound = (t: number) => arc(ease(t, 5.59, 6.32));
        const clear = (t: number) => 1 - ease(t, 5.79, 6.88);
        const nib = (t: number) => 0.5 * (1 - Math.cos(14 * t)) * arc(nibble(t));
        return [
          actor({
            pose: (t) => (t > 1.74 && t < 2.5 ? 'hit' : supportPose(t, 0.38, 6.61)),
            x: (t) => 0.43 * crouch(t) - 0.49 * jump(t),
            y: 0,
            lean: (t) => 0.28 * crouch(t) - 0.15 * jump(t),
            crouch: (t) => 0.54 * crouch(t),
          }),
          { kind: 'shadow', x: 2.12, y: 0, width: 2.36, opacity: (t) => 0.47 * clear(t) },
          {
            kind: 'sprite',
            image: props.basket,
            x: 2.12,
            y: -0.51,
            width: 2.22,
            opacity: clear,
            depth: -0.18,
          },
          {
            kind: 'sprite',
            image: props.egg,
            x: 2.12,
            y: -1.09,
            width: 1.43,
            rotation: (t) => 0.22 * Math.sin(t * 23) * shake(t),
            opacity: (t) => 1 - hatch(t),
          },
          {
            kind: 'sprite',
            image: props.cracks,
            x: 2.12,
            y: -1.09,
            width: 1.18,
            rotation: 0.2,
            opacity: (t) => shake(t) * (1 - hatch(t)),
            depth: 0.23,
          },
          effect(goldburstSprite, { start: 1.48, duration: 0.97, x: 2.12, y: -1.13, width: 4.06 }),
          effect(petalsSprite, {
            start: 1.53,
            duration: 1.94,
            x: 2.12,
            y: -1.65,
            width: 4.71,
            opacity: 0.92,
            depth: -0.13,
          }),
          companion(person, {
            arrive: 1,
            leave: smoothStep(6.39, 7.78),
            x: (t) => 2.12 - 0.36 * feed(t),
            growth: 0,
            facing: 'backward',
            lift: (t) => 0.4 * clear(t) + 1.98 * jump(t) + 0.62 * bound(t),
            lean: (t) => 0.27 * nib(t) - 0.19 * jump(t),
            active: (t) => bound(t) > 0.31,
            opacity: hatch,
          }),
          {
            kind: 'sprite',
            image: equipment.herb(person),
            x: (t) => 0.69 + 0.69 * feed(t),
            y: (t) => -1.49 + 0.55 * feed(t),
            width: (t) => 1.05 * (1 - nibble(t)),
            rotation: (t) => 0.49 * feed(t) - nib(t) * 0.28,
            opacity: smoothStep(2.89, 3.61),
            depth: 0.26,
          },
          effect(supportQiSprite, {
            start: 4.76,
            duration: 1.84,
            x: 1.87,
            y: -1.21,
            width: 3.26,
            depth: 0.06,
          }),
        ];
      },
    },
    finishSolo('first-feeding', 'Fed the newborn beast', (p) => {
      p.tags.add('pet');
      p.state.pet = companionSpecies(p).name;
      p.state.growth = 0;
      p.state.hunts = 0;
      p.item = undefined;
    }),
  ],
};
