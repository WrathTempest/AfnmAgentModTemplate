import { GameLocation, buildingTypeToName } from '../../../types/location';
import missionHallBg from '../../../assets/screens/mission/background.png';

export const missionHall: GameLocation = {
  name: buildingTypeToName.mission,
  battleArena: 'timberHall',
  description:
    "The mission hall of the Nine Mountain Sect. Here sect missions can be acquired by disciples, sending them out to perform tasks that benefit the sect's interests or reputation, all for the reward of Sect Favour.",
  image: missionHallBg,
  screenEffect: 'dust',
  ambience: 'SectHall',
  music: 'Sect',
  icon: 'none',
  size: 'normal',
  unlocks: [],
  position: { x: 0, y: 0 },
};
