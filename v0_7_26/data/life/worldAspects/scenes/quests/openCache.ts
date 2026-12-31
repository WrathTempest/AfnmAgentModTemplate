import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { jadeStrikeSprite } from '../../../../vfx/sprites/jade-strike';
import { cache, cacheX, finishSolo } from '../shared/activities';
import { equipment } from '../shared/equipment';
import { arc, ease, envelope, mix, peak, pulse, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const openCacheScene: WorldScene = {
  id: 'open-cache',
  inputs: {
    participants: {
      traveller: (p) =>
        ['explore', 'patrol', 'transport'].some((task) => p.tags.has(task)) &&
        !p.tags.has('wounded') &&
        !p.tags.has('dead'),
    },
    location: (l) => l.tags.has('cache'),
  },
  steps: [
    {
      kind: 'animation',
      activity: 'Opening a cache',
      duration: 7.1,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const dig = (t: number) => pulse(t, 1.01, 1.37, 1.96) + pulse(t, 2.11, 2.48, 2.96);
        const wind = (t: number) => pulse(t, 0.36, 1, 1.37) + pulse(t, 1.58, 2.1, 2.48);
        const lift = envelope(2.57, 3.63, 5.28, 6.11);
        const pull = smoothStep(3.97, 5.22);
        const catchGem = peak(4.57, 5.24, 6.25);
        const x = (t: number) => 0.43 * dig(t) - 0.25 * wind(t) - 0.31 * catchGem(t);
        const crack = smoothStep(2.44, 2.75);
        const swing = (t: number) => 1.13 - 1.24 * wind(t) + 1.69 * dig(t);
        const xGem = (t: number) => mix(cacheX, x(t) + 0.72, pull(t));
        const yGem = (t: number) => -0.39 - ease(t, 3.04, 3.93) - 0.62 * arc(pull(t));
        return [
          actor({
            pose: (t) => (dig(t) > 0.45 ? 'offensive' : supportPose(t, 0.34, 6.72)),
            x,
            y: 0,
            lean: (t) => 0.23 * dig(t) - 0.2 * (wind(t) + catchGem(t)),
            crouch: (t) => 0.42 * dig(t),
          }),
          ...cache(
            lift,
            (t) => 1 - crack(t),
            (t) => 0.08 * dig(t) * Math.sin(39 * t),
          ),
          {
            kind: 'sprite',
            image: equipment.hammer(person),
            x: (t) => x(t) + 0.62 - 0.62 * Math.cos(swing(t) + Math.PI / 4),
            y: (t) => -1.49 + 0.43 * dig(t) - 0.62 * Math.sin(swing(t) + Math.PI / 4),
            width: 1.74,
            rotation: swing,
            opacity: (t) => ease(t, 0.33, 0.7) - ease(t, 2.61, 3.12),
            depth: 0.24,
          },
          ...[1.27, 2.36].flatMap((at): WorldSceneTrack[] => {
            return [
              effect(goldburstSprite, {
                start: at,
                duration: 0.86,
                x: cacheX,
                y: -0.94,
                width: 3.72,
                depth: 0.25,
              }),
            ];
          }),
          {
            kind: 'sprite',
            image: props.cracks,
            x: cacheX,
            y: -1.18,
            width: 2.13,
            opacity: (t) => ease(t, 1.28, 1.49) - crack(t),
            depth: 0.2,
          },
          ...[-1.17, 0.35, 1.41].flatMap((dx, i): WorldSceneTrack[] => {
            const u = smoothStep(2.47, 3.47 + 0.18 * i);
            return [
              {
                kind: 'sprite',
                image: props.amber,
                x: (t) => cacheX + dx * u(t),
                y: (t) => -1.1 + 0.9 * u(t) - (0.84 + i * 0.41) * arc(u(t)),
                width: 0.61,
                rotation: (t) => dx * u(t) * 6,
                opacity: (t) => crack(t) * (1 - u(t)),
                depth: 0.21,
              },
            ];
          }),
          {
            kind: 'sprite',
            image: props.jade,
            x: xGem,
            y: yGem,
            width: 1.16,
            rotation: (t) => 2 * (1 - pull(t)),
            opacity: crack,
          },
          effect(jadeStrikeSprite, {
            start: 2.91,
            duration: 1.69,
            x: cacheX,
            y: -1.18,
            width: 4.64,
            opacity: 0.92,
            depth: -0.1,
          }),
          effect(goldburstSprite, { start: 4.96, duration: 0.84, x: 0.68, y: -1.44, width: 2.77 }),
        ];
      },
    },
    finishSolo('open-cache', 'Unearthed a jade treasure', (p) => {
      p.item = 'jade';
      p.state.itemSeed = p.seed;
    }),
    {
      kind: 'update',
      apply({ location }) {
        location.tags.delete('cache');
        delete location.state.owner;
      },
    },
  ],
};
