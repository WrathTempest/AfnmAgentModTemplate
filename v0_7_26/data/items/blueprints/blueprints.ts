import { BlueprintItem } from '../../../types/item';
import { resonantMeditationRoom } from '../../house/resonantMeditationRoom';
import meditationIcon from '../../../assets/item/blueprint/resonantMeditationBlueprint.png';
import { rooms } from '../../house/rooms';
import { tr } from '../../../util/translation';

import icon from '../../../assets/item/blueprint/blueprint.png';

export const blueprints: BlueprintItem[] = rooms.map((e) => ({
  kind: 'blueprint',
  name: 'Blueprint: ' + e.name,
  displayName: tr('Blueprint: {roomName}', { roomName: e.displayName ?? e.name }),
  description: e.description,
  icon: e.name === resonantMeditationRoom.name ? meditationIcon : icon,
  room: e,
  stacks: 1,
  rarity: e.rarity,
  realm: e.realm,
  valueTier: e.valueTier,
}));

export const blueprintMap: { [key: string]: BlueprintItem } = blueprints.reduce(function (
  map,
  obj,
) {
  map[obj.room.name] = obj;
  return map;
}, {});
