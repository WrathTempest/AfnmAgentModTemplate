import type { AnimationType } from '../../../../../types/entityImage';
import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { prismHitSprite } from '../../../../vfx/sprites/prism-hit';
import { qiAttackSprite } from '../../../../vfx/sprites/qi-attack';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import { pair, bond, finishBond, partners, tie } from '../shared/activities';
import { equipment } from '../shared/equipment';
import { arc, peak, pulse, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { effect } from '../shared/segments';

export const inheritArtScene: WorldScene = {
  id: 'inherit-art',
  inputs: bond(
    'inherit-art',
    (a, b) => a.state.relationship === 'pupil' && a.state.partner === b.seed,
  ),
  steps: [
    {
      kind: 'animation',
      activity: (role) =>
        role === 'traveller' ? 'Guiding a pupil’s palm strike' : 'Splitting stone with a master',
      duration: 8.7,
      tracks({ participants: { traveller: person } }) {
        const raise = smoothStep(0.47, 1.52);
        const breakAt = smoothStep(6.23, 6.41);
        return [
          {
            kind: 'sprite',
            image: props.ledge,
            x: 0,
            y: (t) => -1.15 - 2.91 * raise(t),
            width: 1.99,
            rotation: (t) => 1.48 * raise(t),
            opacity: (t) => raise(t) - breakAt(t),
          },
          ...pair.flatMap((role): WorldSceneTrack[] => {
            const delay = role === 'partner' ? 1 : 0;
            const d = role === 'partner' ? -1 : 1;
            const first = (t: number) => pulse(t - delay * 1.75, 0.64, 1.42, 2.35);
            const join = peak(4.51, 5.8, 6.94);
            const strike = (t: number) => first(t) + join(t);
            const stumble = (t: number) => delay * pulse(t, 3.41, 3.79, 4.6);
            const pose = (t: number): AnimationType =>
              stumble(t) > 0.5
                ? 'hit'
                : strike(t) > 0.55
                  ? 'offensive'
                  : t > 0.32 && t < 7.83
                    ? 'support'
                    : 'idle';
            const drop = smoothStep(6.36, 7.95);
            return [
              partners({
                role,
                pose,
                x: (t) => d * (0.57 * strike(t) - 0.47 * stumble(t)),
                y: 0,
                lift: (t) => 0.41 * join(t),
                lean: (t) => d * (0.12 * strike(t) - 0.22 * stumble(t)),
                facing: d > 0 ? 'forward' : 'backward',
                crouch: (t) => 0.4 * stumble(t),
              }),
              ...[1.28 + 1.75 * delay, 5.71].flatMap((at): WorldSceneTrack[] => {
                const u = (t: number) => (t - at) / 0.66;
                const reach = role === 'partner' && at < 5 ? 0.39 : 1;
                return [
                  {
                    kind: 'effect',
                    sheet: qiAttackSprite,
                    phase: u,
                    x: (t) => -d * 1.48 * (1 - reach * u(t)),
                    y: (t) => -1.97 - 2.16 * reach * u(t),
                    width: 2.73,
                    facing: d > 0 ? 'forward' : 'backward',
                  },
                ];
              }),
              {
                kind: 'sprite',
                image: equipment.ore(person),
                x: (t) => d * drop(t) * 2.76,
                y: (t) => -4.04 + drop(t) * drop(t) * 3.78 - 1.1 * arc(drop(t)),
                width: 0.84,
                rotation: (t) => d * 8 * drop(t),
                opacity: (t) => breakAt(t) * (1 - drop(t)),
              },
            ];
          }),
          effect(supportCloudSprite, { start: 1.66, duration: 1.42, x: 0, y: -4.08, width: 4.89 }),
          effect(supportQiSprite, {
            start: 4.06,
            duration: 1.62,
            x: 1.73,
            y: -1.48,
            width: 4.38,
            opacity: 0.79,
            depth: -0.12,
          }),
          effect(prismHitSprite, { start: 6.09, duration: 1.61, x: 0, y: -4.1, width: 5.67 }),
        ];
      },
    },
    finishBond(
      ['Taught the stone-splitting palm to', 'Learned the stone-splitting palm from'],
      (a, b) => {
        tie(a, b, 'pupil', 'teacher');
        b.tags.add('advanced');
        b.plan = ['art-stone-splitting-palm', 'trial'];
        a.plan = ['incense-offering', 'meditate', 'breakthrough'];
      },
    ),
  ],
};
