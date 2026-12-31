import { z } from 'zod';
import type { BattleEncounter, BattleFormation, BattleRosterUnit } from '../types/battle';
import type { BattleTreasureItem } from '../types/item';
import { autoBuildBattleFormation, canPlaceBattleUnit } from '../battle/content';
import { BATTLE_TREASURE_SLOTS } from '../battle/treasures';
import { getItemKey } from '../util/itemMatching';
import { defineGameFlow } from './gameFlows';
import { mechanics } from './gameMechanics';

export function battleFormationFlow(config: {
  encounter: BattleEncounter;
  formation: BattleFormation;
  roster: BattleRosterUnit[];
  treasures: BattleTreasureItem[];
  commit: (formation: BattleFormation) => void;
}) {
  return defineGameFlow(
    z
      .object({
        name: z.string().trim().min(1).max(100),
        autoPlace: z.boolean().default(false),
        units: z
          .array(
            z.object({ id: z.string(), x: z.number().finite(), y: z.number().finite() }).strict(),
          )
          .max(200)
          .default([]),
        treasures: z.array(z.string().nullable()).max(BATTLE_TREASURE_SLOTS),
      })
      .strict(),
    {
      name: 'prepare_battle_formation',
      description:
        'Set the entire deployment and treasure loadout. Supply unit positions or autoPlace=true to use the normal automatic deployment. Validates roster availability, capacity, spacing, boundaries, and treasure families. Starting battle remains a separate action.',
      priority: 0,
      state: {
        capacity: config.encounter.capacity,
        deploymentArea: config.encounter.deploymentArea,
        current: config.formation,
      },
      options: [
        ...config.roster.map((entry) => ({
          id: entry.id,
          kind: 'unit',
          name: entry.unit.displayName ?? entry.unit.name,
          realm: entry.unit.realm,
          availability: entry.availability,
          placement: config.formation.units.find((unit) => unit.rosterUnitId === entry.id)
            ?.position,
          school: entry.unit.primarySchool,
        })),
        ...config.treasures.map((item) => ({
          id: getItemKey(item),
          kind: 'treasure',
          name: item.name,
          family: item.family,
        })),
      ],
      optionDetails: (option) => {
        const unit = config.roster.find((entry) => entry.id === option.id)?.unit;
        const treasure = config.treasures.find((entry) => getItemKey(entry) === option.id);
        return unit
          ? {
              stats: unit.stats,
              arts: Object.fromEntries(
                Object.entries(unit.arts).map(([slot, art]) => [
                  slot,
                  { name: art.name, ...mechanics(art) },
                ]),
              ),
            }
          : treasure
            ? { mechanics: mechanics(treasure) }
            : {};
      },
      plan: (input) => {
        if (input.autoPlace && input.units.length)
          throw new Error('Choose explicit units or autoPlace, not both.');
        const seenTreasures = new Set<string>();
        const formation: BattleFormation = {
          ...config.formation,
          name: input.name,
          units: [],
          treasures: [],
          treasureAugments: {},
        };
        for (const id of input.treasures) {
          if (id === null) {
            formation.treasures.push('');
            continue;
          }
          const item = config.treasures.find((entry) => getItemKey(entry) === id);
          if (!item) throw new Error('Treasure variant unavailable.');
          const family = item.family ?? item.name;
          if (seenTreasures.has(family)) throw new Error('Duplicate treasure family.');
          seenTreasures.add(family);
          formation.treasures.push(item.name);
          if (item.harmonyAugment && formation.treasureAugments)
            formation.treasureAugments[item.name] = item.harmonyAugment;
        }
        if (input.units.length > config.encounter.capacity)
          throw new Error('Deployment exceeds capacity.');
        const seen = new Set<string>();
        for (const unit of input.units) {
          const entry = config.roster.find((candidate) => candidate.id === unit.id);
          if (!entry || entry.availability !== 'available' || seen.has(unit.id))
            throw new Error('Unit unavailable or repeated.');
          const position = { x: unit.x, y: unit.y };
          if (!canPlaceBattleUnit(config.encounter, formation, position, unit.id))
            throw new Error('Deployment overlaps or lies outside the deployment area.');
          seen.add(unit.id);
          formation.units.push({ rosterUnitId: unit.id, position });
        }
        const proposed = input.autoPlace
          ? autoBuildBattleFormation(config.encounter, formation, config.roster)
          : formation;
        return { summary: { formation: proposed }, commit: () => config.commit(proposed) };
      },
    },
  );
}
