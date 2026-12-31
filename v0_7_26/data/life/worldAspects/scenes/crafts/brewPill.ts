import type { AnimationType } from '../../../../../types/entityImage';
import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { finishSolo, solo } from '../shared/activities';
import { equipment } from '../shared/equipment';
import { arc, ease, mix, peak, pulse, smoothStep } from '../shared/motion';
import { actor, effect, supportPose } from '../shared/segments';

export const brewPillScene: WorldScene = {
  id: 'brew-pill',
  inputs: solo('brew-pill', ['explore'], ['emberdrift', 'heartland']),
  steps: [
    {
      kind: 'animation',
      activity: 'Brewing a cultivation pill',
      duration: 7.2,
      tracks({ participants: { traveller: person } }) {
        const feed = smoothStep(1, 2.05);
        const stoke = peak(1.85, 2.5, 4.1);
        const pop = peak(3.85, 4.16, 4.55);
        const collect = smoothStep(5, 6.25);
        const reach = (t: number) => pulse(t, 0.45, 1.6, 2.35) + arc(collect(t));
        const heat = (t: number) => ease(t, 1.9, 3.7) * (1 - ease(t, 4, 4.45));
        const x = (t: number) => 2 + heat(t) * Math.sin(31 * t) * 0.09;
        const bounce = (t: number) => 0.36 * pop(t);
        const pose = (t: number): AnimationType =>
          stoke(t) > 0.45 ? 'offensive' : supportPose(t, 0.42, 6.74);
        const rise = smoothStep(4.04, 4.77);
        return [
          actor({
            pose,
            x: (t) => 0.25 * reach(t),
            y: 0,
            lean: (t) => 0.19 * reach(t) - 0.18 * pop(t),
            crouch: (t) => stoke(t) * 0.48,
          }),
          { kind: 'shadow', x: 2, y: 0, width: 2.45 },
          {
            kind: 'sprite',
            image: equipment.cauldron(person),
            x,
            y: (t) => -0.93 - bounce(t),
            width: 2.05,
            rotation: (t) => heat(t) * Math.sin(t * 24) * 0.055,
          },
          {
            kind: 'sprite',
            image: equipment.herb(person),
            x: (t) => mix(0.63, 2, feed(t)),
            y: (t) => -1.65 - 1.4 * arc(feed(t)),
            width: 1.03,
            rotation: (t) => 2 * feed(t),
            opacity: (t) => ease(t, 0.44, 0.9) * (1 - ease(t, 1.87, 2.07)),
            depth: -0.04,
          },
          ...[1.86, 2.72, 3.42].flatMap((at): WorldSceneTrack[] => {
            return [
              effect(cinderHitSprite, { start: at, duration: 1.23, x: 2, y: -0.92, width: 3.6 }),
            ];
          }),
          effect(goldburstSprite, { start: 3.92, duration: 1.29, x: 2, y: -2.43, width: 4.65 }),
          {
            kind: 'sprite',
            image: equipment.pill(person),
            x: (t) => mix(2, 0.67, collect(t)),
            y: (t) => -1.55 - 1.39 * rise(t) + 1.53 * collect(t),
            width: 1.05,
            rotation: (t) => 4 * rise(t),
            opacity: (t) => rise(t) * (1 - ease(t, 6.38, 6.77)),
            depth: 0.25,
          },
        ];
      },
    },
    finishSolo('brew-pill', 'Brewed a cultivation pill', (p) => {
      p.item = 'pill';
      p.state.itemSeed = p.seed;
    }),
  ],
};
