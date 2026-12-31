import { describe, expect, it } from 'vitest';
import { gateOfSlaughter } from './gateOfSlaughter';
import { southernWasteEntrance, wastelandNodes } from './northernWastes';
import { shenTianCourt } from '../pillarCreation/shenTianCourt';
import { lastSparringPartner } from './lastSparringPartner';
import { syntheticZealFound } from '../../flags/eventFlags';
import { allPityEventIds } from '../../../screens/worldMap/LocationEventButton';
import { evalExp } from '../../../util/evalExpNoFloor';
import { flag } from '../../../util/flag';
import { realms } from '../../../types/realm';
import { reputationTierToReputation } from '../../../types/stat';
import type { RumoursBuilding } from '../../../types/location';

/**
 * Issue #8060: "I completed all 21 altars but the Rumours screen still shows 1 as
 * not found."
 *
 * The Compression Altars list (`EventsComponent.tsx`) marks an altar as
 * Conquered by reading `beatenAltars.includes(loc.name)`. The Rumours screen
 * (`RumoursScreen.tsx`) marks a rumour as Found by evaluating each rumour's
 * `foundCondition` against the flag scope.
 *
 * `getFlags.ts:257-259` exposes every beaten altar's location name as
 * `altar_<flag(locName)>` so conditions can react to a beat independently of
 * whatever separate unlock/completion flag the altar's location also uses.
 *
 * The fourthMountain rumour already wires both signals
 * (`foundersMarkBeaten || altar_Fourth_Mountain || ...`), but the other
 * altar-rumours only check their bespoke unlock flag (e.g.
 * `shenHendaAltarUnlocked`, `burningCoreUnlocked`). If a player compresses at
 * one of those altars without the unlock event ever firing, the rumour stays
 * "Known" instead of "Found", which is exactly the mismatch the player
 * reported.
 *
 * This test pairs each rumour on the Gate of Slaughter board with the
 * location-name flag exposed by the altar beat, sets realm to coreFormation
 * (so the `realm > coreFormation` clause is false and we are isolating the
 * altar_ signal), and asserts the rumour evaluates to a truthy value.
 */
describe('Gate of Slaughter rumour foundConditions - issue #8060', () => {
  const rumoursBuilding = gateOfSlaughter.buildings?.find(
    (b): b is RumoursBuilding => b.kind === 'rumours',
  ) as RumoursBuilding | undefined;

  if (!rumoursBuilding) {
    throw new Error('Gate of Slaughter rumours board missing: test cannot run');
  }

  // Rumours whose altar lives in a different location than the world map.
  // The "auction" rumour is about the house-room compression altar (Chenmai
  // blueprint) so it never lines up with a world `altar_<locName>` flag.
  const skip = new Set<string>(['gateOfSlaughter_auction']);

  it('shares one late Wastes pity discovery and marks its rumour found when claimed', () => {
    const trader = shenTianCourt.buildings?.find((building) => building.kind === 'rumours');
    const rumour = trader?.rumours.find(
      (entry) => entry.key === 'gateOfSlaughter_lastSparringPartner',
    );
    expect(rumour?.foundCondition).toBe(syntheticZealFound);
    for (const node of [southernWasteEntrance, ...wastelandNodes]) {
      expect(node.events?.includes(lastSparringPartner)).toBe(node.realmProgress === 'Late');
    }
    expect(allPityEventIds.filter((id) => id === lastSparringPartner.condition)).toHaveLength(1);
    expect(evalExp(lastSparringPartner.condition, { [syntheticZealFound]: 1 })).toBeFalsy();
  });

  // Map each rumour key to the location whose `altar_<flag(name)>` flag should
  // cover it. Mirrors the rumour `foundCondition`s' bespoke unlock flags.
  const rumourToAltarLocations: Record<string, string[]> = {
    gateOfSlaughter_firstMountain: ['First Mountain'],
    gateOfSlaughter_secondMountain: ['Second Mountain'],
    gateOfSlaughter_fourthMountain: ['Fourth Mountain'],
    // Tidao Feng's dialogue unlocks altars in both locations; either beat
    // should mark the rumour as Found.
    gateOfSlaughter_tidaoFeng: ['Nine Mountain Sect', 'Shen Henda Sect Branch'],
    gateOfSlaughter_shenHendaStreet: ['Shen Henda City'],
    gateOfSlaughter_bonePile: ['Bone Pile Altar'],
    gateOfSlaughter_refuseShower: ['Refuse Shower Hidden Base'],
    gateOfSlaughter_fallingStarObservatory: ['Falling Star Observatory'],
    gateOfSlaughter_burningCore: ['Burning Core'],
    gateOfSlaughter_shugouChasm: ['Shugou Chasm'],
    gateOfSlaughter_wastelandWorkshopVault: ['Wasteland Workshop'],
    gateOfSlaughter_buzzingRuin: ['Buzzing Ruins'],
    gateOfSlaughter_collapsedRuin: ['Collapsed Ruin'],
    gateOfSlaughter_beastFilledRuin: ['Beast-Filled Ruin'],
    gateOfSlaughter_mechanizedRuin: ['Mechanized Ruins'],
    gateOfSlaughter_gateRestoration: ['The Gate of Slaughter'],
    gateOfSlaughter_shenTianCourt: ['Shen Tian Court'],
    gateOfSlaughter_sealedSanctuaryAltars: [
      'Cascading Rampart Altar',
      'Confluence Spring Altar',
      'Three-Bell Watch Altar',
    ],
    gateOfSlaughter_rogueTradeHub: ['Rogue Trade Hub'],
    gateOfSlaughter_heavenlySwordSect: ['Heavenly Sword Sect'],
    gateOfSlaughter_jadeSerpentSect: ['Jade Serpent Sect'],
  };

  const baseFlags: Record<string, number> = {
    realm: realms.indexOf('coreFormation'),
    coreFormation: realms.indexOf('coreFormation'),
  };

  it('reports "Found" once the corresponding altar has been beaten', () => {
    // Collect every miss so the failure message lists all rumours whose
    // `foundCondition` does not react to a bare altar beat (i.e. is missing
    // the `altar_<flag(locName)>` fallback).
    const misses: string[] = [];

    for (const rumour of rumoursBuilding.rumours) {
      if (!rumour.foundCondition) continue;
      if (skip.has(rumour.key)) continue;

      const altarLocations = rumourToAltarLocations[rumour.key];
      expect(altarLocations, `no altar mapping for rumour ${rumour.key}`).toBeDefined();

      // Each rumour is checked against each of its candidate altar locations.
      // A single beaten altar should be enough to mark the rumour Found.
      let bestResult = 0;
      let bestLocation = altarLocations![0];
      for (const altarLocation of altarLocations!) {
        const flags: Record<string, number> = {
          ...baseFlags,
          ['altar_' + flag(altarLocation)]: 1,
        };

        const result = evalExp(rumour.foundCondition, flags);
        if (result > bestResult) {
          bestResult = result;
          bestLocation = altarLocation;
        }
      }

      if (!bestResult) {
        misses.push(
          `  - ${rumour.key}: altar beat at "${bestLocation}" did not satisfy ` +
            `"${rumour.foundCondition}" (result=${bestResult})`,
        );
      }
    }

    expect(misses, `rumours not Found after beating their altar:\n${misses.join('\n')}`).toEqual([]);
  });

  it('heavenlySwordSect and jadeSerpentSect rumours become Found with friendly reputation', () => {
    // These two rumours use the sect reputation gate rather than a separate
    // unlock flag. A player who reached their altar must be friendly with the
    // sect, so the rumour should fire.
    const flags: Record<string, number> = {
      ...baseFlags,
      Heavenly_Sword_Sect: reputationTierToReputation.friendly,
      Jade_Serpent_Sect: reputationTierToReputation.friendly,
    };

    for (const key of [
      'gateOfSlaughter_heavenlySwordSect',
      'gateOfSlaughter_jadeSerpentSect',
    ] as const) {
      const rumour = rumoursBuilding.rumours.find((r) => r.key === key)!;
      const result = evalExp(rumour.foundCondition!, flags);
      expect(result, `rumour ${key} should be found with friendly reputation`).toBeTruthy();
    }
  });
});
