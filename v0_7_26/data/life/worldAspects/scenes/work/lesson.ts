import { trainingImpact } from '../../../../worldShaping/sectTraining';
import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldFacing, WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { monsoonGeyser } from '../../../../vfx/materials/monsoon-geyser';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import { qiAttackSprite } from '../../../../vfx/sprites/qi-attack';
import { windSprite } from '../../../../vfx/sprites/wind';
import { swordLesson } from './swordTraining';
import { pairedSword } from '../shared/equipment';
import { ease, envelope } from '../shared/motion';
import { flash, include } from '../shared/segments';

export const lessonScene: WorldScene = {
  id: 'lesson',
  inputs: {
    participants: {
      traveller: (p) => p.tags.has('working'),
      partner: (p) => p.tags.has('working'),
    },
    location: (l) => l.tags.has('sect'),
  },
  steps: [
    {
      kind: 'animation',
      activity: 'Practising a technique',
      duration: 7,
      tracks(inputs) {
        const { participants, location } = inputs;
        if (location.tags.has('swordCourt')) return (t: number) => swordLesson(inputs, t);
        const flying = location.tags.has('cloud');
        const burst = flying
          ? windSprite
          : location.tags.has('blossom')
            ? petalsSprite
            : monsoonGeyser;
        const strike = location.martial ? trainingImpact(location.martial) : qiAttackSprite;
        const ready = envelope(0.46, 1.37, 5.46, 6.56);
        const angle = (t: number) => Math.PI * (ease(t, 1.48, 2.88) + ease(t, 3.66, 5.34));
        const cross = (t: number) => Math.sin(angle(t));
        function student(role: string, side: number, attack: number): WorldSceneTrack[] {
          const mark = location.marks?.[role];
          const x = (t: number) =>
            side * Math.cos(angle(t)) * (Math.abs(mark?.x ?? 2.35) + ready(t) * 1.58);
          const y = (t: number) => (mark?.y ?? 0) + side * cross(t) * 1.68;
          const lift = (t: number) =>
            (flying ? ready(t) * (3.48 + cross(t) ** 2 * 2.72) : 0) +
            (flying ? 1.15 : 0.51) * (1 - side * cross(t)) * Math.abs(cross(t));
          const facing = (t: number): WorldFacing =>
            side * Math.cos(angle(t)) > 0 ? 'backward' : 'forward';
          return [
            ...include(flying, {
              kind: 'sprite',
              image: pairedSword(participants.traveller, participants.partner, participants[role])
                .mount,
              x: (t) => x(t) + (facing(t) === 'forward' ? 0.225 : -0.225),
              y: (t) => y(t) - lift(t) + 0.12,
              width: 5.85,
              opacity: ready,
              facing,
              depth: y,
            }),
            {
              kind: 'actor',
              participant: role,
              pose: (t) => (t > attack - 0.45 && t < attack + 0.92 ? 'offensive' : 'support'),
              x,
              y,
              lift,
              facing,
            },
            ...[0.52, 5.02].map((start) =>
              flash(burst, {
                start,
                duration: start < 1 ? 1.18 : 1.21,
                x,
                y: (t) => y(t) - 0.64,
                depth: y,
                width: 5.48,
                facing,
              }),
            ),
          ];
        }
        return [
          ...student('traveller', -1, 1.73),
          ...student('partner', 1, 3.94),
          ...[2.18, 4.5].flatMap((at) => [
            flash(strike, {
              start: at - 0.28,
              duration: 0.87,
              x: 0,
              y: flying ? -8.26 : -1.71,
              width: 7.3,
              depth: 1.8,
              facing: at < 3 ? 'forward' : 'backward',
            }),
            flash(burst, {
              start: at - 0.28 + 0.12 * 0.87,
              end: at - 0.28 + 0.87,
              duration: 0.87,
              x: 0,
              y: -0.73,
              width: 8.9,
              depth: 1.8,
            }),
          ]),
        ];
      },
    },
  ],
};
