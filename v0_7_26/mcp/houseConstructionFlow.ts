import { z } from 'zod';
import type { BlueprintItem } from '../types/item';
import type { RoomDef } from '../types/house';
import { roomMap } from '../data/house/rooms';
import { defineGameFlow } from './gameFlows';

export function houseConstructionFlow(config: {
  roomCount: number;
  rooms: (RoomDef | undefined)[];
  blueprints: BlueprintItem[];
  commit: (builds: { slot: number; blueprint: BlueprintItem }[]) => void;
}) {
  return defineGameFlow(
    z
      .object({
        builds: z
          .array(z.object({ slot: z.number().int().nonnegative(), blueprint: z.string() }).strict())
          .min(1)
          .max(50),
      })
      .strict(),
    {
      name: 'construct_house_rooms',
      description:
        'Construct several rooms in empty slots in one operation. Validates all blueprints, quantities, room-type restrictions and slots before consuming anything. Existing rooms are never demolished by this action.',
      priority: 0,
      state: { roomCount: config.roomCount },
      options: [
        ...Array.from({ length: config.roomCount }, (_, slot) => ({
          id: String(slot),
          kind: 'slot',
          room: config.rooms[slot]?.name,
          buildingMonths: config.rooms[slot]?.buildingMonths,
        })),
        ...config.blueprints.map((item) => ({
          id: item.name,
          kind: 'blueprint',
          quantity: item.stacks,
          room: item.room.name,
          roomKind: item.room.kind,
          buildMonths: item.room.buildMonths,
        })),
      ],
      plan: ({ builds }) => {
        const slots = new Set<number>();
        const counts = new Map<string, number>();
        const rooms = config.rooms.flatMap((room) =>
          room && roomMap[room.name] ? [roomMap[room.name]] : [],
        );
        const proposed = builds.map((build) => {
          const blueprint = config.blueprints.find((entry) => entry.name === build.blueprint);
          if (
            !blueprint ||
            build.slot >= config.roomCount ||
            config.rooms[build.slot] ||
            slots.has(build.slot)
          )
            throw new Error('Blueprint unavailable or room slot occupied.');
          const count = (counts.get(blueprint.name) ?? 0) + 1;
          if (count > blueprint.stacks) throw new Error('Insufficient blueprints.');
          if (
            rooms.some(
              (room) =>
                room.name.split('(')[0] === blueprint.room.name.split('(')[0] ||
                (blueprint.room.kind !== 'buff' && room.kind === blueprint.room.kind),
            )
          )
            throw new Error('Room type already exists in the proposed house.');
          slots.add(build.slot);
          counts.set(blueprint.name, count);
          rooms.push(blueprint.room);
          return { slot: build.slot, blueprint };
        });
        return {
          summary: {
            builds: proposed.map(({ slot, blueprint }) => ({
              slot,
              room: blueprint.room.name,
              months: blueprint.room.buildMonths,
            })),
          },
          commit: () => config.commit(proposed),
        };
      },
    },
  );
}
