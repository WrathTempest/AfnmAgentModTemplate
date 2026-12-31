import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { pair, bond, finishBond, partners, tie } from '../shared/activities';
import { arc, ease, hold, mix, pulse, smoothStep, windowed } from '../shared/motion';
import { props } from '../shared/props';

export const shareTeaScene: WorldScene = {
  id: 'share-tea',
  inputs: bond('share-tea', (a, b) => !a.tags.has('bond') && !b.tags.has('bond')),
  steps: [
    {
      kind: 'animation',
      activity: 'Sharing tea',
      duration: 8.4,
      tracks() {
        const rest = windowed(0.28, 8.05, 0.95);
        const pour = windowed(1.55, 3.75, 0.58);
        const pot = windowed(0.86, 4.27);
        const serve = smoothStep(2.18, 2.95);
        const px = (t: number) => mix(-1.01, 0.11, serve(t));
        return [
          {
            kind: 'sprite',
            image: props.jar,
            x: px,
            y: (t) => -1.37 - 0.45 * pour(t),
            width: 1.11,
            rotation: (t) => 1.8 * pour(t),
            opacity: pot,
          },
          ...pair.flatMap((role): WorldSceneTrack[] => {
            const delay = role === 'partner' ? 1 : 0;
            const d = role === 'partner' ? -1 : 1;
            const sip = (t: number) => hold(t - delay * 0.41, 4.05, 6.42, 0.73);
            const bow = (t: number) => pulse(t - delay * 0.22, 6.38, 6.88, 7.42);
            const lean = (t: number) =>
              0.29 * bow(t) - 0.19 * sip(t) + (role === 'partner' ? 0 : 0.2 * pour(t));
            const cup = windowed(0.5 + delay * 0.24, 7.56 - delay * 0.28);
            const x = (t: number) => -d * (0.56 + 0.56 * sip(t));
            const steam = (t: number) => ease(t - 0.72 * delay, 2.22, 4.68);
            return [
              partners({
                role,
                pose: (t) => (rest(t) ? 'support' : 'idle'),
                x: (t) => d * 0.72 * rest(t),
                y: 0,
                lean: (t) => d * lean(t),
                facing: d > 0 ? 'forward' : 'backward',
                crouch: (t) => 0.59 * rest(t),
              }),
              {
                kind: 'shadow',
                x,
                y: 0,
                width: 1.18,
                opacity: (t) => 0.46 * cup(t) * (1 - sip(t)),
              },
              {
                kind: 'sprite',
                image: props.cup,
                x,
                y: (t) => -0.45 - sip(t) * 1.39,
                width: 0.87,
                rotation: (t) => -d * sip(t) * 0.89,
                opacity: cup,
                depth: 0.18,
              },
              ...[0, 1, 2].flatMap((i): WorldSceneTrack[] => {
                const u = (t: number) => ease(t - 0.94 * delay - i * 0.11, 1.99, 2.39);
                return [
                  {
                    kind: 'sprite',
                    image: props.dew,
                    x: -0.56 * d,
                    y: (t) => -1.69 + u(t) * u(t),
                    width: 0.31,
                    opacity: (t) => arc(u(t)),
                  },
                ];
              }),
              {
                kind: 'sprite',
                image: props.smoke,
                x,
                y: (t) => -0.84 - 1.59 * steam(t),
                width: 1.84,
                rotation: -1.22,
                opacity: (t) => 0.8 * arc(steam(t)),
              },
            ];
          }),
        ];
      },
    },
    finishBond(['Shared tea with'], (a, b) => {
      const common = ((a.seed ?? 0) * 13 + (b.seed ?? 0) * 23) % 10;
      const next =
        common < 4
          ? 'exchange-knots'
          : common < 7
            ? 'swear-brotherhood'
            : common === 7
              ? 'pass-torch'
              : common === 8 ||
                  !(a.tags.has('blade') || ['sword', 'warden', 'smith'].includes(a.calling.id))
                ? 'share-map'
                : 'accept-pupil';
      tie(a, b, 'tea', 'tea', next);
      a.plan = [
        next === 'exchange-knots'
          ? 'wind-formation-knot'
          : next === 'accept-pupil'
            ? 'restore-manual'
            : 'survey-lens',
        'meet',
      ];
      b.plan = [next === 'exchange-knots' ? 'water-blossom' : 'route-compass', 'meet'];
    }),
  ],
};
