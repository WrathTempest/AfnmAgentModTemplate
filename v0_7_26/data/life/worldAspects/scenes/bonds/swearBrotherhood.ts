import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { steelSprite } from '../../../../vfx/sprites/steel';
import { pair, bond, finishBond, partners, tie } from '../shared/activities';
import { equipment } from '../shared/equipment';
import { hold, peak, windowed } from '../shared/motion';
import { props } from '../shared/props';
import { effect } from '../shared/segments';

export const swearBrotherhoodScene: WorldScene = {
  id: 'swear-brotherhood',
  inputs: bond('swear-brotherhood', (a, b) => a.tags.has('friend') && b.tags.has('friend')),
  steps: [
    {
      kind: 'animation',
      activity: 'Swearing an oath before the hunt',
      duration: 8.5,
      tracks({ participants: { traveller: person, partner } }) {
        const near = windowed(0.24, 8.22, 1.13);
        const altar = windowed(0.4, 8.11);
        return [
          { kind: 'shadow', x: 0, y: 0, width: 2, opacity: (t) => 0.46 * altar(t) },
          {
            kind: 'sprite',
            image: props.incense,
            x: 0,
            y: -0.73,
            width: 1.56,
            opacity: altar,
            depth: -0.18,
          },
          ...pair.flatMap((role): WorldSceneTrack[] => {
            const delay = role === 'partner' ? 1 : 0;
            const d = role === 'partner' ? -1 : 1;
            const toast = peak(0.9, 1.99, 2.59);
            const drain = (t: number) => hold(t - delay * 0.16, 2.33, 4.23, 0.72);
            const swear = windowed(4.32, 7.61, 1.05);
            const nod = peak(5.5, 6.1, 6.82);
            const angle = role === 'partner' ? Math.PI / 2 - 0.12 : Math.PI + 0.12;
            return [
              partners({
                role,
                pose: (t) => (near(t) ? 'support' : 'idle'),
                x: (t) => d * 0.81 * near(t),
                y: 0,
                lean: (t) => d * (0.16 * toast(t) - 0.28 * drain(t) + 0.3 * nod(t)),
                facing: d > 0 ? 'forward' : 'backward',
                crouch: (t) => 0.47 * nod(t),
              }),
              {
                kind: 'sprite',
                image: props.cup,
                x: (t) => -d * (1.02 - toast(t) * 0.55 + drain(t) * 0.49),
                y: (t) => -1.45 - toast(t) * 0.74 - drain(t) * 0.98,
                width: 0.97,
                rotation: (t) => d * (0.24 * toast(t) - 1.49 * drain(t)),
                opacity: windowed(0.44, 4.52),
              },
              {
                kind: 'sprite',
                image: equipment.sword(role === 'partner' ? partner : person),
                x: (t) => -d * (1.33 - 0.99 * swear(t)),
                y: (t) => -1.62 - 1.17 * swear(t),
                width: 2.72,
                rotation: (t) => angle + d * 1.47 * (1 - swear(t)),
                opacity: windowed(4.19, 7.73),
                depth: 0.11 + delay * 0.06,
              },
            ];
          }),
          effect(goldburstSprite, { start: 1.89, duration: 0.83, x: 0, y: -2.17, width: 2.73 }),
          effect(steelSprite, { start: 5.08, duration: 1.24, x: 0, y: -3.37, width: 5.25 }),
          effect(formationSupportSprite, {
            start: 5.16,
            duration: 2.21,
            x: 0,
            y: -2.11,
            width: 6.2,
            opacity: 0.9,
            depth: -0.22,
          }),
        ];
      },
    },
    finishBond(['Swore an oath with'], (a, b) => {
      tie(a, b, 'sworn', 'sworn', 'expedition');
      a.plan = ['temper-bow', 'meet'];
      b.plan = ['portable-formation', 'meet'];
    }),
  ],
};
