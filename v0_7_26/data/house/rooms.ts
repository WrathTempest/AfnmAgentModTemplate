import { resonantMeditationRoom } from './resonantMeditationRoom';
import { Room } from '../../types/house';
import { ancientFormationRoom } from './ancientFormationRoom';
import { barrierRooms } from './barrierRoom';
import { charismaRooms, grandCaifengDressingChambers } from './charismaRoom';
import { compendiumRoom } from './compendiumRoom';
import { compressionAltarRoom } from './compressionAltarRoom';
import { craftControlRooms } from './craftControlRoom';
import { craftCritRooms } from './craftCritRoom';
import { craftIntensityRooms } from './craftIntensityRoom';
import { craftPerfectionRooms } from './craftPerfectionRoom';
import { craftPoolRooms } from './craftPoolRoom';
import { critChanceRooms } from './critChanceRoom';
import { defenseRooms } from './defenseRoom';
import { elementBoostRooms } from './elementBoostRoom';
import { healerRoom } from './healerRoom';
import { healthIncreasePlusRooms, healthIncreaseRooms } from './healthIncreaseRoom';
import { healthReduceRooms } from './healthReduceRoom';
import { powerRooms } from './powerRoom';
import { qiVialRooms } from './qiVialRoom';
import { speedRooms } from './speedRoom';
import { teleportationRoom } from './teleportationRoom';
import { toxicityRooms } from './toxicityRoom';

export const rooms: Room[] = [
  resonantMeditationRoom,
  healerRoom,
  compendiumRoom,
  teleportationRoom,
  ...elementBoostRooms,
  ...speedRooms,
  ...defenseRooms,
  ...critChanceRooms,
  ...barrierRooms,
  ...powerRooms,
  ...toxicityRooms,
  ...healthReduceRooms,
  ...charismaRooms,
  ...craftControlRooms,
  ...craftIntensityRooms,
  ...craftPerfectionRooms,
  ...craftPoolRooms,
  ...healthIncreaseRooms,
  ...healthIncreasePlusRooms,
  ...craftCritRooms,
  ...qiVialRooms,
  ...grandCaifengDressingChambers,
  ancientFormationRoom,
  compressionAltarRoom,
];

export const roomMap: { [key: string]: Room } = rooms.reduce(function (map, obj) {
  map[obj.name] = obj;
  return map;
}, {});

export const registerRoom = (room: Room): void => {
  rooms.push(room);
  roomMap[room.name] = room;
};
