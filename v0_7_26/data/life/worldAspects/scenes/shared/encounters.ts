import type {
  WorldSceneInputs,
  WorldSceneParticipant,
  WorldSceneStep,
  WorldScene,
} from '../../../../../types/worldScene';
import type { WorldCalling } from '../../../../../types/worldScene';
import { available } from './signs';

/** Choose once on entering a sequence. Each alternative can itself branch or change state. */
export function oneOf(...choices: [WorldSceneStep[], ...WorldSceneStep[][]]): WorldSceneStep[] {
  return [{ kind: 'choice', options: choices }];
}

export const resident = (p: WorldSceneParticipant) =>
  available(p) && !p.tags.has('dead') && !p.tags.has('wounded');
export const courier = (p: WorldSceneParticipant) => resident(p) && p.tags.has('courier');

export function encounterWeight(
  themes: WorldCalling[],
  rarity: number,
): NonNullable<WorldScene['inputs']['weight']> {
  return ({ participants, initiator }) => {
    const cast = Object.values(participants);
    if (new Set(cast).size !== cast.length) return 0;
    const matches = (p: WorldSceneParticipant) => themes.some((t) => t.id === p.calling.id);
    if (!initiator) return (cast.some(matches) ? 2 : 1) / rarity;
    if (matches(initiator)) return 1 / rarity;
    const trained = cast.some(
      (p) =>
        matches(p) ||
        themes.some(
          (t) =>
            (t.id === 'sword' && p.tags.has('blade')) ||
            (t.id === 'warden' && p.tags.has('pet')) ||
            (t.id === 'scribe' && p.tags.has('ward')) ||
            (t.id === 'seeker' && p.tags.has('advanced')) ||
            (t.id === 'healer' && (p.tags.has('medicine') || p.item === 'remedy')),
        ),
    );
    return trained ? { weight: 1 / rarity, penalty: 0.45 } : 0;
  };
}

export function rememberEncounter(title: string): WorldSceneStep {
  return {
    kind: 'update',
    apply({ participants }) {
      const cast = Object.values(participants);
      if (cast.some((p) => p.tags.has('wounded') || p.tags.has('dead'))) return;
      for (const person of cast) person.state.deed = title;
    },
  };
}

export function wound<const Role extends string>(role: Role, attacker: string) {
  return {
    role,
    apply({ participants }: WorldSceneInputs) {
      const victim = participants[role],
        opponent = participants[attacker];
      victim.tags.add('wounded');
      victim.tags.add('foe');
      victim.state.opponent = opponent.seed;
      victim.plan = ['take-remedy', 'revenge'];
      opponent.tags.add('foe');
      opponent.state.opponent = victim.seed;
    },
  };
}
