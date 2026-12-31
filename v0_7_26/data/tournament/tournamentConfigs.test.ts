import { describe, it, expect } from 'vitest';

import {
  debugTournamentConfigs,
  isDebugTournament,
  tournamentConfig,
  tournamentConfigs,
} from './configs';
import { calendar } from '../calendar/calendar';
import { characterMap } from '../characters/characters';
import { triggeredEvents } from '../events/triggeredEvents';
import { forEachEventStep } from '../../util/forEachEventStep';
import type { EventStep } from '../../types/event';

/**
 * Tournaments are declared centrally and referenced from event steps by id, so a
 * step can name a tournament that does not exist and nothing will complain until a
 * player walks into an empty arena. This checks the two halves still line up, and
 * that every tournament can actually field a bracket.
 */

/** Every tournament id the game's event data references. */
function referencedIds(): string[] {
  const roots: EventStep[][] = [];
  for (const calendarEvent of calendar) {
    if (calendarEvent.event) roots.push(calendarEvent.event.steps);
  }
  for (const triggered of triggeredEvents) roots.push(triggered.event.steps);
  for (const character of Object.values(characterMap)) {
    for (const definition of character.definitions) {
      for (const block of definition.customInteractions ?? []) roots.push(block.interaction.event);
    }
  }

  const ids = new Set<string>();
  for (const steps of roots) {
    forEachEventStep(steps, (step) => {
      if (step.kind === 'tournament') ids.add(step.tournamentId);
    });
  }
  return [...ids];
}

describe('tournament configs', () => {
  it('declares every tournament the event data sends a player to', () => {
    for (const id of referencedIds()) {
      expect(tournamentConfig(id), id).toBeDefined();
    }
  });

  it('is reachable: every declared tournament is referenced by an event', () => {
    const referenced = new Set(referencedIds());
    for (const config of tournamentConfigs) {
      expect(referenced.has(config.id), config.id).toBe(true);
    }
  });

  it('gives every tournament a roster of fighters, written at the realm it declares', () => {
    for (const config of tournamentConfigs) {
      const roster = config.roster();
      expect(roster.length, config.id).toBeGreaterThan(0);
      expect([...new Set(roster.map((f) => f.realm))], config.id).toEqual([config.realm]);
    }
  });

  it('answers with the same roster however often it is asked', () => {
    const config = tournamentConfig('diao-gian-liangtiao-1')!;

    expect(config.roster().map((f) => f.name)).toEqual(config.roster().map((f) => f.name));
  });

  it('opens the arena to every school, where a festival fields only its own', () => {
    const festival = tournamentConfig('diao-gian-liangtiao-1')!.roster();
    const open = tournamentConfig('shen-henda-arena-1')!.roster();

    // The open card fields the single-school brackets of its realm and then some.
    expect(open.length).toBeGreaterThan(festival.length);
    for (const fighter of tournamentConfig('ru-gong-liangtiao-1')!.roster()) {
      expect(open, fighter.name).toContain(fighter);
    }
  });

  it('restricts a festival to its own school and leaves the open bracket unrestricted', () => {
    const festival = tournamentConfig('diao-gian-liangtiao-1')!;
    const disabled = Object.keys(festival.participantBuffs[0].stats ?? {}).sort();
    expect(disabled).toEqual([
      'bloodDisabled',
      'blossomDisabled',
      'celestialDisabled',
      'fistDisabled',
      'noneDisabled',
      'weaponDisabled',
    ]);

    expect(tournamentConfig('shen-henda-arena-1')!.participantBuffs).toEqual([]);
  });

  it('charges the arena three times a festival gate at the same realm', () => {
    const festival = tournamentConfig('diao-gian-liangtiao-1')!;
    const arena = tournamentConfig('shen-henda-arena-1')!;
    expect(arena.entryFee).toBe(festival.entryFee! * 3);
  });

  it('has no tournament for an id the game does not declare', () => {
    expect(tournamentConfig('modded-bracket')).toBeUndefined();
  });

  it('keeps the debug brackets out of the declared card but still resolvable', () => {
    for (const config of debugTournamentConfigs) {
      // Not content: it is reachable only from the debug menu, so the reachability and
      // count checks above must never see it.
      expect(tournamentConfigs).not.toContain(config);
      expect(isDebugTournament(config.id)).toBe(true);
      // Still resolvable, because a running bracket looks its config up by id.
      expect(tournamentConfig(config.id)).toBe(config);
    }

    for (const config of tournamentConfigs) {
      expect(isDebugTournament(config.id), config.id).toBe(false);
    }
  });
});
