import type { WorldScene, WorldSceneParticipant } from '../../../../../types/worldScene';
import { resident } from '../shared/encounters';
import { carried } from '../shared/equipment';
import { mix, smoothStep } from '../shared/motion';
import { props, parcelWidth } from '../shared/props';
import { actor, include } from '../shared/segments';

function gift(person: WorldSceneParticipant) {
  const goal = person.plan?.[0];
  return goal === 'gift'
    ? 'sword'
    : goal === 'patient' || goal === 'repay'
      ? (person.item ?? 'remedy')
      : 'scroll';
}
export const tradeScene: WorldScene = {
  id: 'trade',
  inputs: { participants: { traveller: resident, partner: resident } },
  steps: [
    {
      kind: 'animation',
      activity: 'Passing a gift',
      duration: 4.5,
      tracks({ participants: { traveller: a, partner: b } }) {
        const pass = smoothStep(1, 3.2),
          item = gift(a);
        return [
          actor({ pose: 'support', x: -2.35, y: 0 }),
          {
            kind: 'actor',
            participant: 'partner',
            pose: 'support',
            x: 2.35,
            y: 0,
            facing: 'backward',
          },
          ...include(a.tags.has('courier'), {
            kind: 'sprite',
            image: props.parcel,
            x: -3.05,
            y: -0.55,
            width: parcelWidth,
          }),
          ...include(b.tags.has('courier'), {
            kind: 'sprite',
            image: props.parcel,
            x: 3.05,
            y: -0.55,
            width: parcelWidth,
          }),
          {
            kind: 'sprite',
            image: carried(a, item),
            x: (t) => mix(-1.65, 1.65, pass(t)),
            y: (t) => -1.3 - 0.8 * Math.sin(Math.PI * pass(t)),
            width: item === 'sword' ? 2.35 : item === 'pill' ? 0.89 : 1.42,
            rotation: (t) => pass(t) * 0.5 - 0.25,
          },
        ];
      },
    },
    {
      kind: 'update',
      apply({ participants: { traveller: a, partner: b } }) {
        const item = gift(a);
        const goal = a.plan?.[0];
        // The scroll shown during a casual trade is only a prop.
        if (goal !== 'gift' && goal !== 'patient' && goal !== 'repay') return;
        if (item === 'sword') {
          b.tags.add('blade');
          b.tags.delete('broken');
          b.state.bladeSeed = a.state.bladeSeed ?? a.seed;
          a.tags.delete('blade');
          delete a.state.bladeSeed;
          if (b.tags.has('explore')) b.plan = ['art-returning-sword', 'trial'];
        } else if (goal === 'repay') a.tags.delete('debt');
        if (item === 'remedy' || item === 'pill' || item === 'herb') b.tags.add('medicine');
        a.item = undefined;
        a.tags.add('friend');
        b.tags.add('friend');
        a.plan?.shift();
      },
    },
  ],
};
