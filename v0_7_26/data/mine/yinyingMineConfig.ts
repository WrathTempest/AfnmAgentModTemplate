import { MineConfig } from '../../types/mineConfig';
import { Realm, RealmProgress, realmProgress, realms } from '../../types/realm';
import { flare } from '../items/flares/flares';
import { yinyingMine } from '../locations/sect/yinyingMine';
import { minePathingMonsters } from '../monsters/mine/mineMonsters';
import { mineChambers } from './mine';
import { injectVeins } from './oreVeins';
import { shadowSickness } from './shadowSickness';
import { goldwalkerStronghold } from './vaults/goldwalkerStronghold';
import { hollowSpine } from './vaults/hollowSpine';
import { brokenDescent } from './vaults/brokenDescent';
import { blackDen } from './vaults/blackDen';
import { pulsingTower } from './vaults/pulsingTower';
import { woundVault } from './vaults/wound';

export const yinyingMineId = 'yinying';

const depthStrata = realms
  .filter((_, i) => i > 1)
  .flatMap((realm) => realmProgress.map((progress) => ({ realm, progress })));

export const yinyingMineConfig: MineConfig = {
  id: yinyingMineId,
  chartTitle: 'Yinying Mine Chart',
  locationName: yinyingMine.name,
  chambers: injectVeins(mineChambers),
  vaults: [woundVault, pulsingTower, goldwalkerStronghold, hollowSpine, brokenDescent, blackDen],
  pathingMonsters: minePathingMonsters,
  depthStrata,
  sicknessBuff: shadowSickness,
  sicknessFlag: 'shadowSickness',
  sicknessStacks: (realm: Realm, progress: RealmProgress) => {
    let stacks = realms.indexOf(realm) - 2;
    if (progress === 'Early') stacks -= 1;
    return Math.max(0, stacks);
  },
  depthFlag: 'mineDepth',
  combatIntroText:
    "As you explore the winding passageways of the Yinying Mine, the darkness presses in around you, pulsing with an insatiable greed, trying to snuff out the meagre light of your flares. It doesn't take long for the manifestations of that hunger to swarm in around you.",
  combatVictoryText:
    'The last of the shadow-creatures dissipates before you, leaving you free to complete your exploration.',
  combatDefeatText:
    'The shadow-creatures prove to much for you, and you are forced to flee back the way you came.',
  music: 'Mine',
  ambience: 'MineShaft',
  flareItem: flare,
};
