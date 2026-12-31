/**
 * Reproduces the bug from issue #7263:
 *   "Curse of Detonation (IV) hitting for too little"
 *
 * The Corrupt Gangtie Key (IV) tooltip shows the curse's power-scaled damage
 * (e.g. `dealing 16,782 damage`). That number must reflect the elite enemy's
 * power, not the player's, because the curse is applied to the enemy and its
 * effect text reads `dealing {damage.amount} damage to your enemy` (it is
 * the enemy doing the exploding).
 *
 * Before the fix, MysticalKeyTooltip forwards the player entity straight into
 * the curse's BuffTooltip, so getBuffTooltipString scales the damage off the
 * player's power (much smaller) instead of the elite enemy's.
 *
 * Lyeeedar's note in the issue: "For the curses, use the first elite enemy in
 * the key definition to initialise the tooltip, not the player."
 */

import { describe, it, expect, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MysticalKeyTooltip } from './MysticalKeyTooltip';
import { gangtieKeyIVCorrupt } from '../../data/mysticalRegion/keys/corruptKey';
import { regionMonsterMap } from '../../data/mysticalRegion/monsters';
import { createEnemyCombatEntity } from '../../util/createEnemyCombatEntity';
import { CombatEntity } from '../../types/entity';
import { GameFlagsContext } from '../contexts/gameFlags/createGameFlagsContext';

// Mock `useGameFlags` so the tooltip can resolve the elite entity via the
// GameFlagsContext.Provider below. The hook reads context.get().flags; we
// return an empty flags object, which is sufficient for createEnemyCombatEntity
// in this test (it only inspects flags for mod hooks).
vi.mock('../hooks/useGameFlags', () => ({
  useGameFlags: () => ({ flags: {}, flagsJSON: '' }),
  useGameFlagsGetter: () => () => ({ flags: {}, flagsJSON: '' }),
}));

// Mock BuffTooltip so we can observe which entity is forwarded to it. The real
// BuffTooltip depends on MUI rendering and the full getBuffTooltipString
// pipeline; for this bug we only need to confirm that the entity forwarded to
// the curse's BuffTooltip is the elite enemy, not the player.
vi.mock('./BuffTooltip', () => ({
  BuffTooltip: ({ buff, entity }: { buff: { name: string }; entity: CombatEntity }) =>
    createElement(
      'span',
      { 'data-buff': buff.name, 'data-entity-name': entity.name ?? entity.entityType },
      entity.name ?? entity.entityType,
    ),
}));

const buildPlayerEntity = (): CombatEntity => {
  // Player with deliberately low power (100) so that any tooltip computed
  // against `entity.power` produces a small, distinctive damage number.
  return {
    entityType: 'Player',
    name: 'Test Player',
    image: '',
    realm: 'coreFormation',
    realmProgress: 'Late',
    stats: {
      power: 100,
      maxhp: 1000,
      hp: 1000,
      barrier: 0,
      maxtoxicity: 100,
      toxicity: 0,
      defense: 0,

      protection: 0,
      dr: 0,
      lifesteal: 0,
      critchance: 0,
      critmultiplier: 150,
      artefactpower: 0,
      fistAffinity: 0,
      blossomAffinity: 0,
      weaponAffinity: 0,
      cloudAffinity: 0,
      bloodAffinity: 0,
      celestialAffinity: 0,
      barrierMitigation: 0,
      qiDroplets: 0,
      fistBoost: 0,
      blossomBoost: 0,
      weaponBoost: 0,
      cloudBoost: 0,
      bloodBoost: 0,
      celestialBoost: 0,
      noneBoost: 0,
      noneAffinity: 0,
      maxbarrier: 0,
      fistDisabled: 0,
      bloodDisabled: 0,
      blossomDisabled: 0,
      cloudDisabled: 0,
      celestialDisabled: 0,
      weaponDisabled: 0,
      noneDisabled: 0,
      pillsPerRound: 1,
      resistance: 0,
      itemEffectiveness: 0,
      fistResistance: 0,
      blossomResistance: 0,
      weaponResistance: 0,
      bloodResistance: 0,
      celestialResistance: 0,
      vulnerability: 0,
      weakness: 0,
      damageBoost: 0,
      healingBoost: 0,
      barrierBoost: 0,
      overheal: 0,
      vitalOverheal: 0,
      barrierBleed: 0,
      formationPartRecovery: 0,
      pillReplication: 0,
      overcrit: 0,
      overcritCapBonus: 0,
      pillsDisabled: 0,
      dropletsDisabled: 0,
      temphp: 0,
      temphpBoost: 0,
      excessDropletsCost: 0,
      excessDropletsBarrierCost: 0,
      dropletBoost: 0,
      openerBoost: 0,
      finisherBoost: 0,
    },
    stance: { name: 's', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs: [],
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
  } as unknown as CombatEntity;
};

const renderTooltipForKey = (entity: CombatEntity): string => {
  const flagsValue = {
    get: () => ({ flags: {}, flagsJSON: '' }),
  };
  return renderToStaticMarkup(
    createElement(
      GameFlagsContext.Provider,
      { value: flagsValue },
      createElement(MysticalKeyTooltip, {
        item: gangtieKeyIVCorrupt,
        entity,
      }),
    ),
  );
};

describe('MysticalKeyTooltip curse rendering (issue #7263)', () => {
  it('forwards the first elite enemy entity to the curse BuffTooltip, not the player', () => {
    const player = buildPlayerEntity();

    // Sanity check: the first elite of the coreFormation realm must have a
    // higher power than the player's 100, so the bug has a meaningful effect
    // to assert.
    const elite = createEnemyCombatEntity(regionMonsterMap.coreFormation.elite[0], {});
    expect(elite.name).toBeTruthy();
    expect(elite.stats.power).toBeGreaterThan(player.stats.power);

    const markup = renderTooltipForKey(player);

    // The mocked BuffTooltip embeds the entity name in `data-entity-name`. The
    // curse in gangtieKeyIVCorrupt is the gangtie curse. The rendered markup
    // must carry the elite enemy's name for that curse, NOT the player's name.
    // Before the fix: data-entity-name="Test Player" (the player).
    // After the fix:  data-entity-name=<elite.name> (the elite).
    const curseSegments = markup.match(/data-buff="Gangtie"[^>]*>/g) ?? [];
    expect(curseSegments.length).toBeGreaterThan(0);
    for (const segment of curseSegments) {
      expect(segment).not.toContain('Test Player');
      expect(segment).toContain(elite.name);
    }
  });
});
