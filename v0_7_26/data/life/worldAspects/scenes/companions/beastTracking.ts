import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { rootRampart } from '../../../../vfx/materials/root-rampart';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { companion, finishSolo, solo } from '../shared/activities';
import { equipment } from '../shared/equipment';
import { arc, ease, mix, peak, pulse, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const beastTrackingScene: WorldScene = {
  id: 'beast-tracking',
  inputs: solo('beast-tracking', ['explore', 'patrol', 'transport']),
  steps: [
    {
      kind: 'animation',
      activity: 'Following a spirit beast',
      duration: 7.9,
      reach: 5.1,
      tracks({ participants: { traveller: person } }) {
        const chase = smoothStep(0.2, 2.07);
        const sniff = peak(1.63, 2.08, 2.52);
        const dig = (t: number) => pulse(t, 2.22, 2.55, 3.01) + pulse(t, 3.09, 3.39, 3.85);
        const unearth = smoothStep(3.34, 4.09);
        const back = smoothStep(4.38, 5.63);
        const collect = smoothStep(5.63, 6.61);
        const point = peak(0.26, 0.81, 1.87);
        const crouch = peak(5.15, 5.8, 6.84);
        const x = (t: number) => 3.52 - 1.51 * back(t);
        const bounce = (t: number) => 0.21 * Math.abs(Math.sin(10 * t)) * arc(back(t));
        const bx = (t: number) => mix(4.32, x(t) - 0.71, unearth(t));
        const by = (t: number) => -0.38 - 1.63 * arc(unearth(t)) - bounce(t) - 0.42 * unearth(t);
        const reveal = smoothStep(6.17, 6.51);
        return [
          actor({
            pose: (t) => (point(t) > 0.43 ? 'offensive' : supportPose(t, 2.04, 7.4)),
            x: (t) => 0.45 * (point(t) + crouch(t)),
            y: 0,
            lean: (t) => 0.21 * (point(t) + crouch(t)),
            crouch: (t) => 0.51 * crouch(t),
          }),
          companion(person, {
            arrive: chase,
            leave: smoothStep(6.71, 7.75),
            x: x,
            growth: 2,
            facing: (t) => ((t < 3.91 ? 1 : -1) > 0 ? 'forward' : 'backward'),
            lift: (t) => bounce(t) + 0.26 * dig(t),
            lean: (t) => 0.37 * sniff(t) + 0.24 * dig(t),
            active: (t) => dig(t) > 0.41,
          }),
          { kind: 'shadow', x: 4.32, y: 0, width: 1.51, opacity: (t) => 0.43 * (1 - unearth(t)) },
          {
            kind: 'sprite',
            image: props.stone,
            x: 4.32,
            y: -0.29,
            width: 0.97,
            rotation: (t) => 0.14 * dig(t),
            opacity: (t) => 1 - unearth(t),
            depth: -0.09,
          },
          ...[2.35, 3.17].flatMap((at): WorldSceneTrack[] => {
            return [
              effect(rootRampart, {
                start: at,
                duration: 0.96,
                x: 4.13,
                y: -1.57,
                width: 2.94,
                opacity: 0.91,
                depth: 0.05,
              }),
            ];
          }),
          {
            kind: 'sprite',
            image: equipment.ore(person),
            x: (t) => mix(bx(t), 0.76, collect(t)),
            y: (t) => by(t) - 0.81 * collect(t) - 0.63 * arc(collect(t)),
            width: 1.02,
            rotation: (t) => -0.38 + 3.47 * unearth(t),
            opacity: (t) => ease(t, 3.34, 3.64) - reveal(t),
            depth: 0.31,
          },
          effect(goldburstSprite, { start: 3.41, duration: 1.1, x: bx, y: by, width: 3.16 }),
          {
            kind: 'sprite',
            image: props.ruby,
            x: 0.76,
            y: (t) => -1.61 - 0.51 * arc(reveal(t)),
            width: 1.16,
            opacity: (t) => reveal(t) - ease(t, 7.22, 7.78),
            depth: 0.29,
          },
          effect(goldburstSprite, { start: 6.31, duration: 1.2, x: 0.91, y: -1.62, width: 3.64 }),
        ];
      },
    },
    finishSolo('beast-tracking', 'Tracked down a hidden gem', (p) => {
      if ((p.seed ?? 0) % 5 === 2)
        p.plan = ['guard-den', 'release-beast', 'meditate', 'breakthrough'];
      p.item = 'ruby';
      p.state.itemSeed = p.seed;
    }),
  ],
};
