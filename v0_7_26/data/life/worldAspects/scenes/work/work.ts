import type { WorldScene, WorldSceneParticipant } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { steelSprite } from '../../../../vfx/sprites/steel';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import { drill, study } from './swordTraining';
import { offering } from '../shared/duties';
import { equipment } from '../shared/equipment';
import { ease, envelope } from '../shared/motion';
import { props } from '../shared/props';
import { actor, flash, flashOpacity } from '../shared/segments';

function forging(person: WorldSceneParticipant): WorldSceneTrack[] {
  const swing = (t: number) => (t * 1.16) % 1;
  const strike = (t: number) => ease(swing(t), 0, 0.32) * (1 - ease(swing(t), 0.35, 0.89));
  const angle = (t: number) => 0.26 + 2.83 * strike(t);
  return [
    actor({ pose: (t) => (strike(t) > 0.55 ? 'offensive' : 'support'), x: 0, y: 0 }),
    {
      kind: 'sprite',
      image: equipment.ingot(person),
      x: 1.47,
      y: -0.59,
      width: 1.58,
      rotation: -0.57,
    },
    {
      kind: 'sprite',
      image: equipment.hammer(person),
      width: 1.6,
      rotation: angle,
      x: (t) => 0.65 + 0.1 * strike(t) - 0.54 * Math.cos(angle(t) + Math.PI / 4),
      y: (t) => -1.49 + 0.13 * strike(t) - 0.54 * Math.sin(angle(t) + Math.PI / 4),
    },
    {
      kind: 'effect',
      sheet: cinderHitSprite,
      phase: (t) => (swing(t) - 0.27) / 0.66,
      opacity: (t) => flashOpacity((swing(t) - 0.27) / 0.66),
      x: 1.47,
      y: -1.01,
      width: 3.15,
    },
  ];
}
function practice(study: boolean): WorldSceneTrack[] {
  if (study)
    return [
      actor({ pose: 'support', x: 0, y: 0 }),
      { kind: 'sprite', image: props.manual, x: 0.69, y: -1.28, width: 1.48, rotation: -0.18 },
      flash(supportQiSprite, { start: 1.45, duration: 1.8, x: 0, y: -1.7, width: 4.5 }),
    ];
  return [
    actor({ pose: (t) => (t % 1.9 > 0.87 ? 'offensive' : 'support'), x: 0, y: 0 }),
    {
      kind: 'effect',
      sheet: steelSprite,
      phase: (t) => ((t % 1.9) - 0.82) / 0.92,
      opacity: (t) => flashOpacity(((t % 1.9) - 0.82) / 0.92),
      x: 1.47,
      y: -1.47,
      width: 4.6,
    },
  ];
}
export const workScene: WorldScene = {
  id: 'work',
  inputs: { participants: { traveller: (p) => p.tags.has('working') } },
  steps: [
    {
      kind: 'animation',
      activity: 'Working',
      duration: 5.7,
      tracks({ location, participants: { traveller: p } }) {
        const hand = envelope(0, 0.82, 4.7, 5.56);
        if (location.tags.has('workshop')) return forging(p);
        if (location.tags.has('altar') && location.tags.has('meditation'))
          return [
            actor({
              pose: 'support',
              x: 0,
              y: 0,
              lift: (t) =>
                Number(location.state.altarScale ?? 1) *
                hand(t) *
                (1.13 + 0.31 * Math.sin(t * 2.4)),
            }),
          ];
        if (location.tags.has('shrine')) return offering(5.7, 'shrine');
        if (location.tags.has('altar')) return offering(5.7, 'altar');
        if (location.tags.has('swordCourt')) {
          if (location.tags.has('study')) return (t: number) => study(p, t);
          if (location.tags.has('drill')) return (t: number) => drill(p, t);
          return [actor({ pose: 'idle', x: 0, y: 0 })];
        }
        if (location.tags.has('sect')) return practice(location.tags.has('lesson'));
        return [
          actor({ pose: 'support', x: 0, y: 0 }),
          { kind: 'sprite', image: props.box, x: 1.47, y: -0.59, width: (t) => 2.14 * hand(t) },
          {
            kind: 'sprite',
            image: props.scroll,
            x: 1.47,
            y: (t) => -1.29 - 0.5 * Math.sin(t * 2),
            width: (t) => 1.2 * hand(t),
            rotation: -0.23,
          },
        ];
      },
    },
    {
      kind: 'update',
      apply({ location: { tags }, participants: { traveller } }) {
        if (tags.has('workshop')) traveller.state.deed = 'Forging an ingot';
        else if (tags.has('sect')) traveller.state.deed = 'Studying a technique';
        else if (tags.has('shrine')) traveller.state.deed = 'Lighting a lantern';
        else if (tags.has('altar'))
          traveller.state.deed = tags.has('meditation') ? 'Meditating' : 'Burning incense';
        else traveller.state.deed = 'Sorting goods';
      },
    },
  ],
};
