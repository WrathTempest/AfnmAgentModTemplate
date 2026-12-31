import { aeiMaAidFlag, aeiMaUnlocked } from '../../data/characters/aeiMa/aeiMaFlags';
import { luGianReturnToSectTutorial } from '../../data/characters/luGian';
import { piLip } from '../../data/characters/piLip/piLip';
import { piLipAidFlag, piLipUnlocked } from '../../data/characters/piLip/piLipFlags';
import { shiaoGian } from '../../data/characters/shiaoGian/shiaoGian';
import { shiaoGianUnlocked } from '../../data/characters/shiaoGian/shiaoGianFlags';
import { craftingTechniques } from '../../data/crafting/allActions';
import { heavenTouched } from '../../data/destinies/heavenTouched';
import { liangTiaoVillageReturnTrigger } from '../../data/events/liangTiaoVillageReturn';
import { shiaoGianMeetingTrigger } from '../../data/events/shiaoGianMeeting';
import { tutorialTriggers } from '../../data/events/triggeredEvents';
import {
  bladeOfFirstMountain,
  bladeOfFirstMountainPlus,
} from '../../data/items/artefacts/bladeOfFirstMountain';

import { simplifiedInsertionCauldronMap } from '../../data/items/cauldron/simplifiedInsertionCauldron';
import { jiaPlateI } from '../../data/items/clothing/jiaPlate';
import { outerDiscipleUniformMap } from '../../data/items/clothing/outerDiscipleUniform';
import { fruitIMap } from '../../data/items/fruit/fruits';
import { transportSwordMap } from '../../data/items/mount/transportSword';
import { trueAwakeningPill } from '../../data/items/pills/trueAwakeningPill';
import { healingPillRecipeBodyForging } from '../../data/items/recipes/pill/healingPillRecipe';
import { recipes } from '../../data/items/recipes/recipes';
import { shieldTalismanMap } from '../../data/items/talisman/shieldTalisman';
import { bodyForgingLocations } from '../../data/locations/bodyForging/bodyForgingLocations';
import { moorUnlocked } from '../../data/locations/bodyForging/lingyuMoor';
import { firstMountainUnlocked } from '../../data/locations/sect/firstMountain';
import {
  gatheringLocationsUnlocked,
  nineMountainSect,
} from '../../data/locations/sect/nineMountainSect';
import { monsters } from '../../data/monsters/monsters';
import {
  forgeQuestGiven,
  forgelordsWorkshopQuest2,
  spiritCoreGiven,
} from '../../data/quests/forgelordsWorkshop';
import {
  crystalShoreUnlocked,
  returningHomeComplete,
  tutorialComplete,
  tutorialCompleteMonth,
} from '../../data/quests/questFlags';
import { tieOfFateI } from '../../data/quests/tieOfFate';
import { trialsOfWorthinessQuest, trialsPassed } from '../../data/quests/trialsOfWorthinessQuest';
import { techniques } from '../../data/techniques/techniques';
import { newGameTutorials } from '../../data/tutorial/tutorials';
import { setPreviousBreakthrough, updateBreakthrough } from '../../store/slices/breakthroughSlice';
import { advanceDays } from '../../store/slices/calendarSlice';
import { setEncounterCooldown } from '../../store/slices/charactersSlice';
import { cleanupCombat } from '../../store/slices/combatSlice';
import { endEvent } from '../../store/slices/event/eventSlice';
import { markExploration, setFlag } from '../../store/slices/gameDataSlice';
import {
  addFavour,
  addItem,
  addMoney,
  addRecipe,
  markRecipeBasicCompleted,
  markRecipeMade,
  markRecipePerfectCompleted,
  markRecipePerfectMade,
} from '../../store/slices/inventorySlice';
import { changeCurrentLocation } from '../../store/slices/locationSlice';

import { addCraftingTechnique, addTechnique, updatePlayer } from '../../store/slices/playerSlice';
import { addQuest } from '../../store/slices/questSlice';
import { physicalStatistics, socialStatistics } from '../../types/stat';
import { getExplorationUnlockFlag } from '../../util/locationUtils';
import { resetPlayerHp } from '../../util/resetPlayerHp';
//import { incandescentCoreMeridian } from '../../data/breakthroughs/meridianOpening';
import { vitalPlateII } from '../../data/items/clothing/vitalPlate';
import { meridianOpeningLocations } from '../../data/locations/meridianOpening/meridianOpeningLocations';
import { qiCondensationBreakthroughs } from '../../data/breakthroughs/qiCondensation';
import { cycleOfNineArt } from '../../data/items/condensationArt/cycleOfNineArt';
import { echoingWall } from '../../data/items/clothing/echoingWall';
import { yichanCenser } from '../../data/items/artefacts/yichanCenser';
import { qiCondensationLocations } from '../../data/locations/qiCondensation/qiCondensationLocations';
import { realms } from '../../types/realm';

import { qiVessel } from '../../data/items/breakthrough/qiCondensation';

import { runDebugTransaction } from '../../store/debugTransaction';
import type { AppThunk } from '../../store';
import { Realm } from '../../types/realm';
import { sparklingBody } from '../../data/breakthroughs/bodyForging';

const skipNewGame: AppThunk = (dispatch, getState) => {
  for (const tutorial of newGameTutorials) {
    dispatch(setFlag({ flag: tutorial.name, value: 1 }));
    dispatch(setFlag({ flag: tutorial.name + 'Started', value: 1 }));
    dispatch(setFlag({ flag: tutorial.name + 'Completed', value: 1 }));
  }

  for (const tutorial of tutorialTriggers) {
    dispatch(setFlag({ flag: tutorial.name, value: 1 }));
    dispatch(setFlag({ flag: tutorial.name + 'Started', value: 1 }));
  }

  dispatch(setFlag({ flag: piLipUnlocked, value: 1 }));
  dispatch(setFlag({ flag: aeiMaUnlocked, value: 1 }));
  dispatch(setFlag({ flag: tutorialCompleteMonth, value: 1 }));
  dispatch(setFlag({ flag: tutorialComplete, value: 1 }));

  dispatch(setFlag({ flag: firstMountainUnlocked, value: 1 }));
  dispatch(setFlag({ flag: gatheringLocationsUnlocked, value: 1 }));
  dispatch(setFlag({ flag: luGianReturnToSectTutorial, value: 1 }));

  dispatch(addItem(trueAwakeningPill));
  dispatch(addItem(outerDiscipleUniformMap.bodyForging));
  dispatch(addItem(fruitIMap.fist));
  dispatch(addRecipe(healingPillRecipeBodyForging.name));
  for (const item of healingPillRecipeBodyForging.ingredients) {
    dispatch(addItem({ ...item.item, stacks: item.quantity * 3 }));
  }
  dispatch(endEvent());
  dispatch(cleanupCombat());
  dispatch(changeCurrentLocation(nineMountainSect.name));
  dispatch(addQuest(tieOfFateI.name));
  dispatch(addQuest(trialsOfWorthinessQuest.name));

  const newPlayer = { ...getState().player.player };
  newPlayer.realm = 'bodyForging';
  newPlayer.realmProgress = 'Early';
  newPlayer.destiny = [heavenTouched.name];
  dispatch(updatePlayer(newPlayer));
};

const skipBodyForging: AppThunk = (dispatch, getState) => {
  dispatch(setFlag({ flag: piLipAidFlag, value: 5 }));
  dispatch(setFlag({ flag: aeiMaAidFlag, value: 5 }));
  dispatch(setFlag({ flag: shiaoGianUnlocked, value: 1 }));

  dispatch(setFlag({ flag: liangTiaoVillageReturnTrigger.name, value: 1 }));
  dispatch(setFlag({ flag: shiaoGianMeetingTrigger.name, value: 1 }));
  dispatch(setFlag({ flag: liangTiaoVillageReturnTrigger.name + 'Started', value: 1 }));
  dispatch(setFlag({ flag: shiaoGianMeetingTrigger.name + 'Started', value: 1 }));
  dispatch(setFlag({ flag: moorUnlocked, value: 1 }));
  dispatch(setFlag({ flag: returningHomeComplete, value: 1 }));
  dispatch(setFlag({ flag: crystalShoreUnlocked, value: 1 }));

  dispatch(addQuest(forgelordsWorkshopQuest2.name));

  dispatch(setFlag({ flag: forgeQuestGiven, value: 1 }));
  dispatch(setFlag({ flag: spiritCoreGiven, value: 1 }));

  for (let i = 0; i < 12 * 3; i++) {
    dispatch(advanceDays(30));
  }

  const newPlayer = { ...getState().player.player };

  newPlayer.physicalStats = { ...newPlayer.physicalStats };

  newPlayer.physicalStats['dantian'] += 2;
  newPlayer.physicalStats['flesh'] += 2;
  newPlayer.physicalStats['muscles'] += 2;

  newPlayer.socialStats = { ...newPlayer.socialStats };
  for (const stat of socialStatistics) {
    newPlayer.socialStats[stat] += sparklingBody.socialStats[stat] ?? 0;
  }

  newPlayer.socialStats.battlesense += 10;
  newPlayer.socialStats.craftskill += 20;
  newPlayer.clothing = { name: jiaPlateI.name };
  newPlayer.artefacts = [{ name: bladeOfFirstMountain.name }];
  newPlayer.talismans = [{ name: shieldTalismanMap.bodyForging.name }];
  newPlayer.mount = { name: transportSwordMap.bodyForging.name };
  newPlayer.cauldron = { name: simplifiedInsertionCauldronMap.bodyForging.name };
  newPlayer.affinities = {
    fist: 10,
    blossom: 10,
    weapon: 10,
    cloud: 10,
    blood: 10,
    celestial: 10,
    none: 10,
  };
  newPlayer.realm = 'meridianOpening';
  newPlayer.realmProgress = 'Early';

  resetPlayerHp(newPlayer, getState().characters, getState().breakthrough);

  dispatch(addFavour(5000));
  dispatch(addMoney(2000));

  dispatch(setFlag({ flag: trialsPassed, value: 1 }));

  dispatch(updatePlayer(newPlayer));

  for (const recipe of recipes.filter((e) => e.realm === 'bodyForging')) {
    dispatch(addRecipe(recipe.name));
    dispatch(markRecipeBasicCompleted(recipe.name));
    dispatch(markRecipePerfectCompleted(recipe.name));
    dispatch(markRecipeMade(recipe.name));
    dispatch(markRecipePerfectMade(recipe.name));
  }

  for (const technique of techniques) {
    if (technique.realm === 'bodyForging') {
      dispatch(addTechnique({ name: technique.name }));
    }
  }

  for (const monster of monsters.filter((e) => e.realm === 'bodyForging')) {
    dispatch(setFlag({ flag: 'kill' + monster.name, value: 1 }));
  }

  dispatch(
    setPreviousBreakthrough({
      realm: 'bodyForging',
      breakthrough: {
        name: sparklingBody.name,
        description: sparklingBody.description,
        physicalStats: {
          eyes: 0,
          meridians: 0,
          dantian: 2,
          muscles: 2,
          digestion: 0,
          flesh: 2,
        },
        socialStats: sparklingBody.socialStats,
      },
    }),
  );

  for (const location of bodyForgingLocations) {
    dispatch(markExploration({ location: location.name, amount: 100 }));

    for (const link of location.unlocks) {
      if (link.exploration) {
        dispatch(setFlag({ flag: getExplorationUnlockFlag(location, link), value: 1 }));
      }
    }
  }

  for (let i = 0; i < 3; i++) {
    dispatch(advanceDays(30));
  }

  dispatch(setEncounterCooldown({ character: piLip.name, id: '', cooldown: 1 }));
  dispatch(setEncounterCooldown({ character: shiaoGian.name, id: '', cooldown: 2 }));

  for (const technique of craftingTechniques.filter((e) => e.realm === 'bodyForging')) {
    dispatch(addCraftingTechnique(technique.name));
  }
};

const skipMeridianOpening: AppThunk = (dispatch, getState) => {
  dispatch(setFlag({ flag: piLipAidFlag, value: 15 }));
  dispatch(setFlag({ flag: aeiMaAidFlag, value: 15 }));

  for (let i = 0; i < 12 * 10; i++) {
    dispatch(advanceDays(30));
  }

  const newPlayer = { ...getState().player.player };
  newPlayer.socialStats = { ...newPlayer.socialStats };

  /*newPlayer.physicalStats = { ...newPlayer.physicalStats };
  for (const stat of physicalStatistics) {
    newPlayer.physicalStats[stat] += incandescentCoreMeridian.physicalStats[stat] ?? 0;
  }

  newPlayer.socialStats = { ...newPlayer.socialStats };
  for (const stat of socialStatistics) {
    newPlayer.socialStats[stat] += incandescentCoreMeridian.socialStats[stat] ?? 0;
  }*/

  newPlayer.socialStats.battlesense += 20;
  newPlayer.socialStats.craftskill += 40;
  newPlayer.clothing = { name: vitalPlateII.name };
  newPlayer.artefacts = [{ name: bladeOfFirstMountainPlus.name }];
  newPlayer.talismans = [{ name: shieldTalismanMap.meridianOpening.name }];
  newPlayer.mount = { name: transportSwordMap.meridianOpening.name };
  newPlayer.cauldron = { name: simplifiedInsertionCauldronMap.meridianOpening.name };
  newPlayer.affinities = {
    fist: 40,
    blossom: 40,
    weapon: 40,
    cloud: 40,
    blood: 40,
    celestial: 40,
    none: 40,
  };
  newPlayer.realm = 'qiCondensation';
  newPlayer.realmProgress = 'Early';

  resetPlayerHp(newPlayer, getState().characters, getState().breakthrough);

  dispatch(addFavour(15000));
  dispatch(addMoney(12000));

  dispatch(updatePlayer(newPlayer));

  for (const recipe of recipes.filter((e) => e.realm === 'meridianOpening')) {
    dispatch(addRecipe(recipe.name));
    dispatch(markRecipeBasicCompleted(recipe.name));
    dispatch(markRecipePerfectCompleted(recipe.name));
    dispatch(markRecipeMade(recipe.name));
    dispatch(markRecipePerfectMade(recipe.name));
  }

  for (const technique of techniques) {
    if (technique.realm === 'meridianOpening') {
      dispatch(addTechnique({ name: technique.name }));
    }
  }

  for (const monster of monsters.filter((e) => e.realm === 'meridianOpening')) {
    dispatch(setFlag({ flag: 'kill' + monster.name, value: 1 }));
  }

  /*dispatch(
    setPreviousBreakthrough({
      realm: 'meridianOpening',
      breakthrough: {
        name: incandescentCoreMeridian.name,
        description: incandescentCoreMeridian.description,
        physicalStats: incandescentCoreMeridian.physicalStats,
        socialStats: incandescentCoreMeridian.socialStats,
      },
    }),
  );*/

  for (const location of meridianOpeningLocations) {
    dispatch(markExploration({ location: location.name, amount: 100 }));

    for (const link of location.unlocks) {
      if (link.exploration) {
        dispatch(setFlag({ flag: getExplorationUnlockFlag(location, link), value: 1 }));
      }
    }
  }

  for (let i = 0; i < 3; i++) {
    dispatch(advanceDays(30));
  }

  for (const technique of craftingTechniques.filter((e) => e.realm === 'meridianOpening')) {
    dispatch(addCraftingTechnique(technique.name));
  }
};

const skipQiCondensation: AppThunk = (dispatch, getState) => {
  dispatch(setFlag({ flag: piLipAidFlag, value: 30 }));
  dispatch(setFlag({ flag: aeiMaAidFlag, value: 30 }));

  for (let i = 0; i < 12 * 20; i++) {
    dispatch(advanceDays(30));
  }

  const newPlayer = { ...getState().player.player };

  newPlayer.physicalStats = { ...newPlayer.physicalStats };
  for (const stat of physicalStatistics) {
    newPlayer.physicalStats[stat] += qiCondensationBreakthroughs[1].physicalStats[stat] ?? 0;
  }

  newPlayer.socialStats = { ...newPlayer.socialStats };
  for (const stat of socialStatistics) {
    newPlayer.socialStats[stat] += qiCondensationBreakthroughs[1].socialStats[stat] ?? 0;
  }

  newPlayer.socialStats.battlesense += 20;
  newPlayer.socialStats.craftskill += 40;
  newPlayer.clothing = { name: echoingWall.name };
  newPlayer.artefacts = [{ name: yichanCenser.name }];
  newPlayer.talismans = [{ name: shieldTalismanMap.coreFormation.name }];
  newPlayer.mount = { name: transportSwordMap.coreFormation.name };
  newPlayer.cauldron = { name: simplifiedInsertionCauldronMap.coreFormation.name };
  newPlayer.affinities = {
    fist: 250,
    blossom: 250,
    weapon: 250,
    cloud: 250,
    blood: 250,
    celestial: 250,
    none: 250,
  };
  newPlayer.realm = 'coreFormation';
  newPlayer.realmProgress = 'Early';

  resetPlayerHp(newPlayer, getState().characters, getState().breakthrough);

  dispatch(addFavour(25000));
  dispatch(addMoney(50000));

  dispatch(updatePlayer(newPlayer));

  for (const recipe of recipes.filter((e) => e.realm === 'qiCondensation')) {
    dispatch(addRecipe(recipe.name));
    dispatch(markRecipeBasicCompleted(recipe.name));
    dispatch(markRecipePerfectCompleted(recipe.name));
    dispatch(markRecipeMade(recipe.name));
    dispatch(markRecipePerfectMade(recipe.name));
  }

  for (const technique of techniques) {
    if (technique.realm === 'qiCondensation') {
      dispatch(addTechnique({ name: technique.name }));
    }
  }

  for (const monster of monsters.filter((e) => e.realm === 'qiCondensation')) {
    dispatch(setFlag({ flag: 'kill' + monster.name, value: 1 }));
  }

  dispatch(
    updateBreakthrough({
      ...getState().breakthrough,
      qiCondensation: { art: { name: cycleOfNineArt.name }, vessel: qiVessel.name },
    }),
  );

  dispatch(
    setPreviousBreakthrough({
      realm: 'qiCondensation',
      breakthrough: {
        name: qiCondensationBreakthroughs[1].name,
        description: qiCondensationBreakthroughs[1].description,
        physicalStats: qiCondensationBreakthroughs[1].physicalStats,
        socialStats: qiCondensationBreakthroughs[1].socialStats,
      },
    }),
  );

  for (const location of qiCondensationLocations) {
    dispatch(markExploration({ location: location.name, amount: 100 }));

    for (const link of location.unlocks) {
      if (link.exploration) {
        dispatch(setFlag({ flag: getExplorationUnlockFlag(location, link), value: 1 }));
      }
    }
  }

  for (let i = 0; i < 3; i++) {
    dispatch(advanceDays(30));
  }

  for (const technique of craftingTechniques.filter((e) => e.realm === 'qiCondensation')) {
    dispatch(addCraftingTechnique(technique.name));
  }
};

export const debugSkipRealms: Realm[] = [
  'bodyForging',
  'meridianOpening',
  'qiCondensation',
  'coreFormation',
];

export const skipToRealm =
  (target: Realm): AppThunk =>
  (dispatch, getState) => {
    const targetIndex = realms.indexOf(target);
    if (
      !debugSkipRealms.includes(target) ||
      targetIndex <= realms.indexOf(getState().player.player.realm)
    )
      return;
    dispatch(
      runDebugTransaction((localDispatch, localGetState) => {
        const steps = [skipNewGame, skipBodyForging, skipMeridianOpening, skipQiCondensation];
        for (
          let index = realms.indexOf(localGetState().player.player.realm);
          index < targetIndex;
          index++
        ) {
          localDispatch(steps[index]);
        }
      }),
    );
  };
