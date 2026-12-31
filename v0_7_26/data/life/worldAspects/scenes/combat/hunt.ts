import type { WorldScene } from '../../../../../types/worldScene';
import { resident } from '../shared/encounters';
import { duel, strike } from '../shared/skirmish';

export const huntScene: WorldScene = {
  id: 'hunt',
  inputs: { participants: { traveller: resident } },
  steps: [
    {
      kind: 'animation',
      duration: 5.6,
      activity: 'Hunting a spirit beast',
      updates: strike('traveller', 'hunt'),
      tracks: (inputs, updates) =>
        duel(inputs, {
          winner: updates?.some((change) => change.landing === 'traveller')
            ? 'partner'
            : 'traveller',
          beast: true,
          fallen: updates?.find((change) => change.landing)?.landing,
          protectedRole: updates?.length ? 'traveller' : undefined,
        }),
    },
    {
      kind: 'update',
      apply({ participants: { traveller: p, ally } }) {
        if (p.tags.has('dead') || p.tags.has('wounded')) return;
        if (ally) {
          delete p.state.meeting;
          delete ally.state.meeting;
          return;
        }
        if (p.plan?.length && p.plan[0] !== 'hunt') return;
        if (p.plan?.[0] === 'hunt') p.plan.shift();
        p.item = 'pearl';
        p.state.itemSeed = p.seed;
        if (p.tags.has('pet')) {
          p.state.hunts = Number(p.state.hunts ?? 0) + 1;
          if (p.tags.has('grownPet'))
            p.plan =
              p.state.hunts >= 2 && (p.seed ?? 0) % 3 === 0
                ? ['guard-den', 'release-beast', 'meditate', 'breakthrough']
                : ['beast-tracking', 'guard-den'];
        } else
          p.plan =
            (p.seed ?? 0) % 3 !== 0 || p.tags.has('patrol')
              ? [
                  'discover-nest',
                  'warm-egg',
                  'first-feeding',
                  'tame-beast',
                  'teach-flight',
                  'beast-tracking',
                ]
              : p.plan?.length || !p.tags.has('explore')
                ? p.plan
                : ['cleanse-pearl', 'art-pearl-levitation', 'breakthrough'];
      },
    },
  ],
};
