import type { UnknownAction } from '@reduxjs/toolkit';
import type { RootState } from './index';
import type { BreakthroughState, LifeFlourishingState } from '../types/breakthrough';
import type { HouseData } from '../types/house';
import { realmProgress, realms } from '../types/realm';
import { physicalStatistics } from '../types/stat';
import { addMetric, maxMetric, minMetric } from '../util/playerMetrics';
import { getLifeformRealmForFigment } from '../util/lifeformRealm';
import {
  collectAllPendingEssences,
  recordManifestationEvent,
  shatterCore,
  shatterForge,
} from './slices/breakthroughSlice';
import { updateBuildingState } from './slices/locationSlice';
import { recordAddDroplet } from './slices/monthSlice';

function recordRealmProgress(before: RootState, after: RootState) {
  const previous = before.player.player;
  const player = after.player.player;
  const realmChanged = player.realm !== previous.realm;
  const gainedRealm = realmChanged && realms.indexOf(player.realm) > realms.indexOf(previous.realm);
  if (gainedRealm) {
    addMetric('majorBreakthroughs/' + player.realm);
    const breakthrough = before.breakthrough;
    if (previous.realm === 'mundane' && breakthrough.mundane?.pill) {
      addMetric('mortalBreakthroughPills/' + breakthrough.mundane.pill);
    }
    if (previous.realm === 'qiCondensation') {
      if (breakthrough.qiCondensation?.art)
        addMetric('qiCondensationArts/' + breakthrough.qiCondensation.art.name);
      if (breakthrough.qiCondensation?.vessel)
        addMetric('qiCondensationVessels/' + breakthrough.qiCondensation.vessel);
    }
  } else if (
    !realmChanged &&
    previous.realmProgress !== player.realmProgress &&
    realmProgress.indexOf(player.realmProgress) > realmProgress.indexOf(previous.realmProgress)
  ) {
    addMetric('bottlenecksBroken/' + player.realm + '/' + player.realmProgress);
  }
}

function recordLifeProgress(
  previous: LifeFlourishingState | undefined,
  life: LifeFlourishingState,
) {
  if (previous?.unlockedSpecies !== life.unlockedSpecies) {
    for (const species of life.unlockedSpecies ?? []) {
      if (!previous?.unlockedSpecies?.includes(species))
        addMetric('lifeformSpeciesUnlocked/' + species);
    }
  }

  const figments = life.storedFigments;
  const oldFigments = previous?.storedFigments;
  if (figments !== oldFigments && figments?.length) {
    const added = figments.length - (oldFigments?.length ?? 0);
    if (added > 0) addMetric('figmentsAdded', added);
    maxMetric('largestFigmentCollection', figments.length);
    for (const figment of figments) {
      if (figment.primarySpecies || figment.secondarySpecies)
        maxMetric('highestFigmentSpeciesTier', getLifeformRealmForFigment(figment).step + 1);
    }
  }

  const aspect = life.worldAspectId;
  if (aspect && aspect !== previous?.worldAspectId) addMetric('worldAspectsChosen/' + aspect);
  if (life.firmamentProgress !== previous?.firmamentProgress)
    maxMetric('greatestFirmamentExpansionPercent', life.firmamentProgress ?? 0);
  if (life.unlockedMinorAspectIds !== previous?.unlockedMinorAspectIds) {
    for (const minor of life.unlockedMinorAspectIds ?? []) {
      if (!previous?.unlockedMinorAspectIds?.includes(minor))
        addMetric('minorAspectsUnlocked/' + minor);
    }
  }
  if (life.essenceTiersUnlocked !== previous?.essenceTiersUnlocked) {
    for (const [essence, tier] of Object.entries(life.essenceTiersUnlocked ?? {})) {
      addMetric(
        'essenceTiersUnlocked/' + essence,
        tier - (previous?.essenceTiersUnlocked?.[essence] ?? 0),
      );
    }
  }

  if (life.figmentUpgrades && life.figmentUpgrades !== previous?.figmentUpgrades) {
    const upgrades = life.figmentUpgrades;
    const oldUpgrades = previous?.figmentUpgrades;
    const kinds: (keyof typeof upgrades)[] = [
      'hp',
      'power',
      'protection',
      'barrierMit',
      'critMult',
      'enhancement',
    ];
    for (const kind of kinds) {
      const gained = upgrades[kind] - (oldUpgrades?.[kind] ?? 0);
      if (gained > 0) addMetric('figmentUpgradePoints/' + kind, gained);
    }
  }

  const manifestation = life.manifestation;
  const oldManifestation = previous?.manifestation;
  if (manifestation && !oldManifestation) addMetric('lifeformsManifested');
  if (
    manifestation &&
    oldManifestation &&
    manifestation.locationName !== oldManifestation.locationName
  )
    addMetric('manifestationArrivals/' + manifestation.locationName);
}

function recordBreakthroughMechanics(
  before: BreakthroughState,
  after: BreakthroughState,
  action: UnknownAction,
) {
  const forged = after.bodyForging?.forging;
  const oldForge = before.bodyForging?.forging;
  if (forged && forged !== oldForge) {
    for (const stat of physicalStatistics) {
      if (forged.forgedStats?.[stat] && !oldForge?.forgedStats?.[stat])
        addMetric('bodyPartsForged/' + stat);
    }
    if (shatterForge.match(action) && oldForge && oldForge.count > 0)
      addMetric('bodyForgesShattered');
  }

  const meridians = after.greaterMeridianOpening;
  const oldMeridians = before.greaterMeridianOpening;
  if (meridians && meridians !== oldMeridians) {
    if (meridians.open && !oldMeridians?.open) addMetric('meridianNetworksOpened');
    if (meridians.opened !== oldMeridians?.opened) {
      const opened = new Map(Object.entries(oldMeridians?.opened ?? {}));
      for (const [stat, path] of Object.entries(meridians.opened ?? {})) {
        if (path && opened.get(stat) !== path) addMetric('meridianAwakenings/' + stat + '/' + path);
      }
    }
  }

  const core = after.coreFormation;
  const oldCore = before.coreFormation;
  if (core && core !== oldCore) {
    const compressions = (core.compressions ?? 0) - (oldCore?.compressions ?? 0);
    if (compressions > 0) {
      addMetric('successfulCoreCompressions', compressions);
      maxMetric('mostCompressionsOnOneCore', core.compressions ?? 0);
    }
    if (compressions < 0 && shatterCore.match(action)) addMetric('coresShattered');
    if (core.beatenAltars !== oldCore?.beatenAltars) {
      for (const altar of core.beatenAltars ?? []) {
        if (!oldCore?.beatenAltars?.includes(altar))
          addMetric('compressionAltarsConquered/' + altar);
      }
    }
  }

  const pillar = after.pillarCreation;
  const oldPillar = before.pillarCreation;
  if (pillar && pillar !== oldPillar) {
    if (pillar.grid !== oldPillar?.grid) maxMetric('largestPillarGrid', pillar.grid.length);
    if (pillar.activatedShards !== oldPillar?.activatedShards)
      maxMetric('mostSimultaneouslyActivePillarShards', pillar.activatedShards?.length ?? 0);
  }

  if (after.lifeFlourishing && after.lifeFlourishing !== before.lifeFlourishing) {
    recordLifeProgress(before.lifeFlourishing, after.lifeFlourishing);
    if (collectAllPendingEssences.match(action)) {
      for (const essence of before.lifeFlourishing?.pendingEssences ?? []) {
        if (essence.count > 0)
          addMetric('innerWorldEssencesCollected/' + essence.essenceItemName, essence.count);
      }
    }
    if (recordManifestationEvent.match(action)) {
      const kind = action.payload.key.startsWith('quest:') ? 'quest' : 'scene';
      addMetric('manifestationStories/' + kind);
    }
  }
}

function recordHouseChanges(before: HouseData | undefined, house: HouseData) {
  if (
    house.densityFormation?.name &&
    house.densityFormation.name !== before?.densityFormation?.name
  )
    addMetric('houseFormationsInstalled/' + house.densityFormation.name);

  for (const [slot, room] of before?.rooms.entries() ?? []) {
    if (room && !house.rooms[slot]) addMetric('houseRoomsDemolished/' + room.name);
  }
  for (const [slot, room] of house.rooms.entries()) {
    const previous = before?.rooms[slot];
    if (room && room.name !== previous?.name) {
      addMetric('houseRoomProjects/' + room.name);
      if (!room.buildingMonths) addMetric('houseRoomsFinished/' + room.name);
    }
  }
  maxMetric(
    'mostFurnishedHouseRooms',
    house.rooms.filter((room) => room && !room.buildingMonths).length,
  );
}

function recordFinishedRooms(before: RootState['location'], after: RootState['location']) {
  for (const [location, entry] of Object.entries(after.locations)) {
    const house = entry.buildingState?.house;
    const previous = before.locations[location]?.buildingState?.house;
    if (house?.kind !== 'house' || previous?.kind !== 'house' || house === previous) continue;
    if (house.houseData.rooms.length === 0) continue;
    let completed = 0;
    for (const [index, room] of house.houseData.rooms.entries()) {
      if (!room || room.buildingMonths) continue;
      completed++;
      const oldRoom = previous.houseData.rooms[index];
      if (oldRoom?.name === room.name && oldRoom.buildingMonths > 0)
        addMetric('houseRoomsFinished/' + room.name);
    }
    maxMetric('mostFurnishedHouseRooms', completed);
  }
}

export function recordProgressionMetrics(
  before: RootState,
  after: RootState,
  action: UnknownAction,
) {
  if (before.player.player !== after.player.player) recordRealmProgress(before, after);
  if (recordAddDroplet.match(action) && before.month !== after.month) {
    const art = before.breakthrough.qiCondensation?.art?.name;
    if (art) addMetric('qiDropletsCondensed/' + art, action.payload);
  }

  if (before.breakthrough !== after.breakthrough)
    recordBreakthroughMechanics(before.breakthrough, after.breakthrough, action);

  if (updateBuildingState.match(action) && action.payload.state.kind === 'house') {
    const { location, building, state } = action.payload;
    const previous = before.location.locations[location]?.buildingState?.[building];
    recordHouseChanges(
      previous?.kind === 'house' ? previous.houseData : undefined,
      state.houseData,
    );
  }

  if (
    before.location !== after.location &&
    (before.calendar.month !== after.calendar.month || before.calendar.year !== after.calendar.year)
  ) {
    recordFinishedRooms(before.location, after.location);
  }

  const oldSession = before.dualCultivation.progressState;
  const session = after.dualCultivation.progressState;
  if (session?.completionState && !oldSession?.completionState && after.dualCultivation.partner) {
    const partner = after.dualCultivation.partner.character;
    maxMetric('longestDualCultivationTurns', session.turn);
    if (session.completionState === 'success' && session.turn > 0)
      minMetric('fastestDualCultivationTurns/' + partner, session.turn);
  }
}
