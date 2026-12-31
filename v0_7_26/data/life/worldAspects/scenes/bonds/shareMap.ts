import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { pair, bond, finishBond, partners, tie } from '../shared/activities';
import { pulse, smoothStep, windowed } from '../shared/motion';
import { props } from '../shared/props';
import { effect } from '../shared/segments';

export const shareMapScene: WorldScene = {
  id: 'share-map',
  inputs: bond(
    'share-map',
    (a, b) =>
      (a.calling.id === 'seeker' && b.calling.id === 'scribe') ||
      (a.state.relationship === 'sworn' && a.state.partner === b.seed),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Matching two halves of a treasure map',
      duration: 8.3,
      tracks() {
        const read = windowed(0.35, 7.87, 1.24);
        const join = windowed(1.69, 6.68, 0.95);
        const spin = smoothStep(2.73, 4.87);
        const lift = windowed(3.71, 6.6, 0.81);
        return [
          ...pair.flatMap((role): WorldSceneTrack[] => {
            const delay = role === 'partner' ? 1 : 0;
            const d = role === 'partner' ? -1 : 1;
            const tip = (t: number) => pulse(t - delay * 0.31, 1.61, 2.58, 3.57);
            const spot = (t: number) => pulse(t - delay * 0.4, 4.46, 5.05, 5.88);
            const x = (t: number) => -d * (1.52 - 0.69 * join(t));
            const y = (t: number) => -1.43 + 0.85 * read(t);
            return [
              partners({
                role,
                pose: (t) => (spot(t) > 0.54 ? 'offensive' : read(t) ? 'support' : 'idle'),
                x: (t) => d * 0.44 * read(t),
                y: 0,
                lean: (t) => d * (0.28 * tip(t) - 0.18 * spot(t)),
                facing: d > 0 ? 'forward' : 'backward',
                crouch: (t) => 0.58 * read(t) * (1 - lift(t)),
              }),
              { kind: 'shadow', x, y: 0, width: 2.15, opacity: (t) => 0.39 * read(t) },
              {
                kind: 'sprite',
                image: props.paper,
                x,
                y,
                width: 1.74,
                rotation: (t) => 0.26 + d * 0.53 * (1 - join(t)),
                opacity: windowed(0.32, 7.98),
              },
              {
                kind: 'sprite',
                image: props.brush,
                x: (t) => x(t) + d * 0.42,
                y: (t) => y(t) - 0.64,
                width: 1.22,
                rotation: (t) => -0.36 + 0.33 * Math.sin(t * 9),
                opacity: tip,
                depth: 0.28,
              },
            ];
          }),
          {
            kind: 'sprite',
            image: props.disc,
            x: 0,
            y: (t) => -1.11 - 0.26 * lift(t),
            width: 1.52,
            rotation: (t) => spin(t) * 11.38,
            opacity: join,
            depth: 0.19,
          },
          {
            kind: 'sprite',
            image: props.ruby,
            x: (t) => 0.51 * lift(t),
            y: (t) => -1.24 - 2.11 * lift(t),
            width: (t) => 0.92 * lift(t),
            rotation: (t) => 2.5 * lift(t),
            depth: 0.29,
          },
          effect(formationSupportSprite, {
            start: 2.58,
            duration: 2.08,
            x: 0,
            y: -1.79,
            width: 4.37,
            opacity: 0.9,
            depth: -0.2,
          }),
          effect(goldburstSprite, {
            start: 4.3,
            duration: 1.33,
            x: 0.51,
            y: -3.35,
            width: 3.26,
            depth: 0.24,
          }),
        ];
      },
    },
    finishBond(['Reassembled a map with'], (a, b) => {
      if (!a.tags.has('bond')) tie(a, b, 'expedition');
      a.state.meeting = b.state.meeting = 'expedition';
      a.plan = ['read-stars', 'meet'];
      b.plan = ['survey-lens', 'meet'];
    }),
  ],
};
