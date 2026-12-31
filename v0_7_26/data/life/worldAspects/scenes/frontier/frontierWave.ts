import type { WorldScene } from '../../../../../types/worldScene';
import { frontier } from '../shared/defence';
import { sceneRandom } from '../../../../../util/worldSceneAnimation';
import { resident } from '../shared/encounters';

export const frontierWaveScene: WorldScene = {
  id: 'frontier-wave',
  inputs: {
    location: (l) => l.tags.has('frontier'),
    participants: { captain: resident, left: resident, right: resident },
    weight: ({ participants }) => (Object.keys(participants).length <= 5 ? 1 : 0),
  },
  steps: [
    {
      kind: 'update',
      apply({ participants, location, random = Math.random }) {
        const allies = Object.entries(participants)
          .filter(([role]) => role !== 'captain')
          .map(([, p]) => p);
        const seed = location.state.seed;
        const roll = (salt: number) =>
          typeof seed === 'number' ? sceneRandom(seed * salt) : random();
        if (roll(19) < 0.37) allies[Math.floor(roll(29) * allies.length)].tags.add('breached');
      },
    },
    ...frontier(true),
  ],
};
