import type { WorldScene } from '../../../../../types/worldScene';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { windSprite } from '../../../../vfx/sprites/wind';
import { bond, finishBond, partners } from '../shared/activities';
import { arc, ease, peak, pulse, smoothStep, windowed } from '../shared/motion';
import { props } from '../shared/props';
import { effect } from '../shared/segments';

export const saveCargoScene: WorldScene = {
  id: 'save-cargo',
  inputs: bond('save-cargo', (a, b) => b.tags.has('lostCargo')),
  steps: [
    {
      kind: 'animation',
      activity: 'Recovering a scattered shipment',
      duration: 8.7,
      tracks() {
        const tip = smoothStep(0.41, 1.28);
        const hoist = smoothStep(6.72, 8.09);
        const down = (t: number) => tip(t) - hoist(t);
        const startle = peak(0.3, 0.81, 1.82);
        const help = windowed(1.05, 7.46, 1.19);
        const catchIt = peak(1.32, 1.92, 2.73);
        const load = (t: number) => pulse(t, 2.66, 3.45, 4.13) + pulse(t, 4.91, 5.63, 6.49);
        const thanks = peak(7.34, 7.87, 8.49);
        const x = (t: number) => 1.76 - 1.18 * down(t);
        const y = (t: number) => -1.3 + 0.84 * down(t);
        const spill = smoothStep(0.73, 1.95);
        const hand = smoothStep(2.42, 3.76);
        const roll = smoothStep(0.96, 2.51);
        const lift = smoothStep(4.08, 5.89);
        return [
          partners({
            role: 'traveller',
            pose: (t) => (catchIt(t) > 0.41 ? 'offensive' : help(t) ? 'support' : 'idle'),
            x: (t) => 0.76 * help(t) + 0.58 * load(t),
            y: 0,
            lift: (t) => 0.53 * catchIt(t),
            lean: (t) => 0.23 * load(t),
            crouch: (t) => 0.39 * load(t),
          }),
          partners({
            role: 'partner',
            pose: (t) => (startle(t) > 0.47 ? 'hit' : down(t) || thanks(t) ? 'support' : 'idle'),
            x: (t) => 0.33 * startle(t) - 0.88 * down(t),
            y: 0,
            lean: (t) => 0.25 * startle(t) - 0.27 * (down(t) + thanks(t)),
            facing: 'backward',
            crouch: (t) => 0.56 * down(t),
          }),
          { kind: 'shadow', x, y: 0, width: 1.47, opacity: (t) => 0.43 * down(t) },
          {
            kind: 'sprite',
            image: props.parcel,
            x,
            y,
            width: (t) => 0.95 + 0.39 * down(t),
            rotation: (t) => 0.13 - 0.64 * arc(tip(t)),
            depth: 0.17,
          },
          effect(windSprite, {
            start: 0.43,
            duration: 1.17,
            x: 0.41,
            y: -1.28,
            width: 3.81,
            facing: 'backward',
          }),
          {
            kind: 'sprite',
            image: props.bottle,
            x: (t) => 1.21 - 2.22 * spill(t) + 1.59 * hand(t),
            y: (t) => -1.02 - 1.14 * spill(t) - 1.89 * arc(spill(t)) + 1.59 * hand(t),
            width: 0.92,
            rotation: (t) => 5.93 * spill(t),
            opacity: (t) => ease(t, 0.7, 1.02) - ease(t, 3.47, 3.81),
            depth: 0.12,
          },
          {
            kind: 'sprite',
            image: props.scroll,
            x: (t) => 1.15 - 2.6 * roll(t) + 2.03 * lift(t),
            y: (t) => -0.9 + 0.53 * roll(t) - arc(roll(t)) - 1.24 * arc(lift(t)),
            width: 1.04,
            rotation: (t) => 5.36 * roll(t) + 0.78 * lift(t),
            opacity: (t) => ease(t, 0.9, 1.22) - ease(t, 5.43, 5.92),
            depth: 0.11,
          },
          {
            kind: 'shadow',
            x: -1.45,
            y: 0,
            width: 1.24,
            opacity: (t) => 0.37 * roll(t) * (1 - lift(t)),
          },
          effect(goldburstSprite, { start: 5.56, duration: 0.93, x: 0.58, y: -0.79, width: 2.56 }),
        ];
      },
    },
    finishBond(['Recovered the cargo of', 'Recovered a lost parcel with'], (a, b) => {
      b.tags.add('friend');
      b.state.friend = a.seed;
      b.tags.delete('lostCargo');
      b.tags.add('debt');
      b.state.debt = a.seed;
      b.item = 'jade';
      b.plan = ['send-letter', 'repay'];
    }),
  ],
};
