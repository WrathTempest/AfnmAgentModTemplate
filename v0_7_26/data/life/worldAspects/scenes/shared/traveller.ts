import type {
  WorldCalling,
  WorldScene,
  WorldSceneParticipant,
  WorldSceneStep,
} from '../../../../../types/worldScene';
import type { Outcome } from './outcomes';
import { available } from './signs';

type Condition = (participant: WorldSceneParticipant) => boolean;

/** Callings and familiar signs increase the odds without excluding other travellers. */
export function traveller(
  callings: readonly WorldCalling[],
  familiar: Condition,
  ...conditions: Condition[]
): WorldScene['inputs'] {
  return {
    participants: {
      traveller: (person) => available(person) && conditions.every((test) => test(person)),
    },
    weight({ participants: { traveller: person } }) {
      const preferred = callings.some((calling) => calling.id === person.calling.id);
      return (preferred ? 3 : 1) * (familiar(person) ? 4 : 1);
    },
  };
}

export function clue(scene: WorldScene['id'], familiar: Condition, carried: Condition): Condition {
  return (person) => person.state.nextScene === scene || familiar(person) || carried(person);
}

export function complete(
  outcome: Outcome,
  deed: string,
  next?: WorldScene['id'],
  windowSeconds = 45,
): WorldSceneStep {
  return {
    kind: 'update',
    aim: outcome.aim,
    apply({ participants: { traveller: resident } }) {
      resident.state.deed = deed;
      resident.state.itemSeed = resident.seed;
      resident.state.nextScene = next;
      resident.state.followUpSeconds = next ? windowSeconds : undefined;
      outcome.apply({
        resident,
        resume(...activities) {
          if (
            !available(resident) ||
            resident.plan?.includes('revenge') ||
            resident.plan?.includes('repay')
          )
            return;
          resident.plan = activities;
        },
      });
    },
  };
}
