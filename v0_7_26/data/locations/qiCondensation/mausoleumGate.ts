import { suturingTheBloodChannelsManual } from '../../manuals/worldManuals/suturingTheBloodChannels';
import mausoleumGateSceneImage from '../../../assets/locations/isometric/mausoleumGate.jpg';
import { GameLocation } from '../../../types/location';
import { mausoleumGateName, shenHendaCityName } from '../locationNames';
import { shenHendaCity } from './shenHendaCity';
import { valleyOfHungrySouls } from './valleyOfHungrySouls';

import icon from '../../../assets/locations/icon/mausoleumGate.png';
import bg from '../../../assets/locations/bg/mausoleumGate.png';
import { hardScale } from '../../items/material/scale';
import { fruitsIII } from '../../items/fruit/fruits';
import { hardBone } from '../../items/material/bone';
import { hardClaw } from '../../items/material/claw';
import { thickFur } from '../../items/material/fur';
import { thickHide } from '../../items/material/hide';
import { healingPillMap } from '../../items/pills/combatPills/healingPill';
import { regenPillMap } from '../../items/pills/combatPills/regenPill';
import { shardsIII } from '../../items/technique/shard';
import { shenHendaArrivalComplete } from '../../quests/questFlags';
import { dragoneyeGold } from '../../items/material/gold';
import { mausoleumGateRequests } from '../../quests/qiCondensationLocations/mausoleumGateRequests';
import { Rarity } from '../../../types/rarity';
import { shimmeringCopperite } from '../../items/material/copper';
import { shenHendaTransportSeal } from '../../items/transportSeals/shenHendaTransportSeal';
import { mausoleumCorruptGuard } from '../../encounters/mausoleumCorruptGuard';
import { mausoleumEntryAssistance } from '../../encounters/mausoleumEntryAssistance';
import {
  bothNoblesExposedRepeatable,
  heXiaboChosenRepeatable,
  mausoleumNobleRivalsEncounter,
  nobleRivalCityFight,
  pengFuChosenRepeatable,
} from '../../encounters/nobleRivals';

export const mausoleumGate: GameLocation = {
  locationArt: mausoleumGateSceneImage,
  name: mausoleumGateName,
  battleArena: 'outpostYard',
  description:
    "A large gate at Shen Henda City's southern extent. In the distant past, the funeral processions of the royal family would pass through here on their way to the tombs in the valley to the west, but that tradition has long since faded. Now it serves as a hub for cultivators to find deadly work hunting spirit beasts, giving a new meaning to its morbid name.",
  image: bg,
  icon: icon,
  screenEffect: 'sparkle',
  music: 'Shenhenda',
  ambience: 'Market',
  size: 'small',
  reputationName: shenHendaCityName,
  position: { x: -194, y: -1899 },
  events: [
    mausoleumCorruptGuard,
    mausoleumEntryAssistance,
    mausoleumNobleRivalsEncounter,
    nobleRivalCityFight,
    heXiaboChosenRepeatable,
    pengFuChosenRepeatable,
    bothNoblesExposedRepeatable,
  ],
  unlocks: [
    {
      location: shenHendaCity,
      condition: shenHendaArrivalComplete,
      distance: 0,
    
      waypoints: [{ x: -95, y: -2080 }, { x: -87, y: -2308 }],
},
    {
      location: valleyOfHungrySouls,
      condition: shenHendaArrivalComplete,
      distance: 5,
    
      waypoints: [{ x: -340, y: -1513 }, { x: -698, y: -1595 }],
},
  ],
  buildings: [
    {
      kind: 'healer',
    
      position: { x: 0.19007367909601708, y: 0.7719621452987625 },
},
    {
      kind: 'market',
      itemPool: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [],
        qiCondensation: [
          { name: hardClaw.name, stacks: 5 },
          { name: thickFur.name, stacks: 5 },
          { name: thickHide.name, stacks: 5 },
          { name: hardBone.name, stacks: 5 },
          { name: hardScale.name, stacks: 5 },
          { name: dragoneyeGold.name, stacks: 1, valueModifier: 4 },
          { name: healingPillMap.qiCondensation.name, stacks: 5 },
          { name: regenPillMap.qiCondensation.name, stacks: 5 },
          ...fruitsIII.map((e) => ({ name: e.name, stacks: 3 })),
          ...shardsIII.map((e) => ({ name: e.name, stacks: 5 })),
          { name: shimmeringCopperite.name, stacks: 1, valueModifier: 4 },
          { name: shenHendaTransportSeal.name, stacks: 5, valueModifier: 2 },
        ],
        coreFormation: [],
        pillarCreation: [],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      reputationPool: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [],
        qiCondensation: [
          { name: suturingTheBloodChannelsManual.name, stacks: 1, reputation: 'friendly' },
        ],
        coreFormation: [],
        pillarCreation: [],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      costMultiplier: 1.25,
      refreshMonths: 1,
    
      position: { x: 0.7372866557863132, y: 0.7074777961876614 },
},
    {
      kind: 'requestBoard',
      requests: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [],
        qiCondensation: [
          ...mausoleumGateRequests.map((e) => ({
            quest: e.name,
            condition: '1',
            rarity: 'mundane' as Rarity,
          })),
        ],
        coreFormation: [],
        pillarCreation: [],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
    
      position: { x: 0.6887308109185593, y: 0.4165817324198049 },
},
    {
      kind: 'crafting',
    
      position: { x: 0.8556131411414405, y: 0.555581329392623 },
},
  ],
};
