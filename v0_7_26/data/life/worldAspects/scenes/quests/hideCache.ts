import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import { windSprite } from '../../../../vfx/sprites/wind';
import { cache, cacheX, finishSolo, solo } from '../shared/activities';
import { arc, ease, envelope, mix, peak, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const hideCacheScene: WorldScene = {
  id: 'hide-cache',
  inputs: {
    ...solo('hide-cache', ['explore', 'patrol', 'transport']),
    location: (l) => !l.tags.has('cache'),
  },
  steps: [
    {
      kind: 'animation',
      activity: 'Sealing a cache',
      duration: 7.2,
      reach: 3.5,
      tracks() {
        const lift = envelope(0.68, 2.1, 3.67, 4.43);
        const bury = smoothStep(2.04, 3.34);
        const stamp = peak(4.78, 5.21, 5.92);
        const strain = peak(0.37, 0.89, 1.84);
        const plant = peak(2.01, 3.09, 3.86);
        const x = (t: number) => 0.52 * plant(t) + 0.61 * stamp(t) - 0.34 * strain(t);
        const lock = smoothStep(5.07, 5.78);
        const jewelX = (t: number) => mix(0.72, cacheX, bury(t));
        const jewelY = (t: number) => mix(-1.42, -0.43, bury(t)) - 0.67 * arc(bury(t));
        return [
          actor({
            pose: (t) => (stamp(t) > 0.5 ? 'offensive' : supportPose(t, 0.38, 6.35)),
            x,
            y: 0,
            lean: (t) => 0.21 * (plant(t) + stamp(t)) - 0.14 * strain(t),
            crouch: (t) => 0.53 * plant(t) + 0.4 * strain(t),
          }),
          ...cache(lift, lock, (t) => 0.07 * strain(t) * Math.sin(35 * t)),
          effect(supportQiSprite, {
            start: 0.52,
            duration: 2.25,
            x: cacheX,
            y: -1.88,
            width: 4.62,
            opacity: 0.9,
            depth: -0.2,
          }),
          { kind: 'shadow', x: jewelX, y: 0, width: 1.6, opacity: (t) => bury(t) * lift(t) * 0.5 },
          {
            kind: 'sprite',
            image: props.jade,
            x: jewelX,
            y: jewelY,
            width: 1.16,
            rotation: (t) => 2 * bury(t),
            opacity: (t) => 1 - ease(t, 4.25, 4.43),
          },
          effect(goldburstSprite, {
            start: 3.09,
            duration: 0.84,
            x: cacheX,
            y: -0.51,
            width: 3.42,
          }),
          ...[-1, 1].flatMap((dir): WorldSceneTrack[] => {
            return [
              effect(windSprite, {
                start: 4.24,
                duration: 1.06,
                x: cacheX + dir * 0.75,
                y: -0.39,
                width: 2.96,
                facing: dir > 0 ? 'forward' : 'backward',
              }),
            ];
          }),
          effect(formationSupportSprite, {
            start: 4.89,
            duration: 1.79,
            x: cacheX,
            y: -1.41,
            width: 4.77,
            depth: 0.16,
          }),
        ];
      },
    },
    finishSolo('hide-cache', 'Hid a jade treasure', (p) => {
      p.item = undefined;
    }),
    {
      kind: 'update',
      apply({ location, participants: { traveller } }) {
        location.tags.add('cache');
        location.state.owner = traveller.seed;
      },
    },
  ],
};
