import type { WorldSceneStep } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { hexRadius, residentHeight } from '../../../../../util/worldSceneSite';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import { carried } from './equipment';
import { envelope } from './motion';
import { props, parcelWidth } from './props';
import { actor, flash, include } from './segments';

/** Aid and mourning share the same kneeling reach to the fallen resident. */
export function care(aid: boolean): WorldSceneStep {
  return {
    kind: 'animation',
    activity: aid ? 'Treating a wound' : 'Leaving an offering',
    duration: 6,
    tracks({ location, participants: { traveller: p } }) {
      const patient = location.marks?.patient ?? { x: 4.7, y: 0 };
      const reach = envelope(0, 0.9, 4.5, 5.45);
      const x = (t: number) => patient.x * reach(t) * 0.62;
      return [
        actor({
          pose: (t) => (reach(t) > 0.18 ? 'support' : 'idle'),
          x: 0,
          y: 0,
          height: (t) => hexRadius * residentHeight - 0.6 * reach(t),
        }),
        {
          kind: 'actor',
          participant: 'patient',
          pose: 'hit',
          x: patient.x,
          y: patient.y,
          lean: 1.45,
          facing: 'backward',
        },
        ...include(p.tags.has('courier'), {
          kind: 'sprite',
          image: props.parcel,
          x: -0.8,
          y: -0.53,
          width: parcelWidth,
          rotation: -0.13,
        }),
        {
          kind: 'sprite',
          image: aid ? carried(p, 'remedy') : props.incense,
          x,
          y: (t) => -1.2 + reach(t) * 0.72,
          width: (t) => 1.2 * reach(t),
          rotation: aid ? -0.37 : 0,
        },
        ...include(
          aid,
          flash(supportQiSprite, {
            start: 1,
            duration: 2.5,
            x: patient.x,
            y: patient.y - 1,
            width: 5,
          }),
          flash(petalsSprite, {
            start: 2.4,
            duration: 2.8,
            x: patient.x,
            y: patient.y - 1.6,
            width: 6,
          }),
        ),
        ...include(
          !aid,
          flash(goldburstSprite, { start: 1.25, duration: 3.2, x, y: -1.65, width: 3.6 }),
        ),
      ];
    },
  };
}

export function offering(duration: number, site?: 'altar' | 'shrine'): WorldSceneTrack[] {
  const hand = envelope(0, 0.82, duration - 1, duration - 0.14);
  return [
    actor({
      pose: 'support',
      x: 0,
      y: 0,
      height: (t) => hexRadius * residentHeight - hand(t) * 0.45,
    }),
    ...include(!!site, {
      kind: 'sprite',
      image: site === 'altar' ? props.incense : props.lantern,
      x: 1.47,
      y: (t) => -0.59 - (site === 'shrine' ? t * 0.46 : 0),
      width: (t) => 1.44 * hand(t),
    }),
    flash(supportQiSprite, { start: 0, duration, x: 0, y: -1.11, width: 4.73 }),
  ];
}
