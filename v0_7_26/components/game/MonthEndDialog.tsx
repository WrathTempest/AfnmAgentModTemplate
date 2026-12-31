import { Box, Typography } from '@mui/material';
import React, { useContext, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { characterMap } from '../../data/characters/characters';
import type { RootState } from '../../store';
import { useCalendarEvents } from '../hooks/useCalendarEvents';
import { monthEndClosed } from '../../store/slices/monthSlice';
import { realms, type Realm } from '../../types/realm';
import { evalExp } from '../../util/evalExpNoFloor';
import { getCharacterLocation } from '../../util/getCharacterLocation';
import { getHerbFieldPreview } from '../../util/getHerbFieldPreview';
import { getResearchPreview } from '../../screens/research/researchUtils';
import { researchSpeedMultiplier } from '../../data/research/researchConfig';
import { useUnlockedLocations } from '../hooks/useUnlockedLocations';
import { usePlaySfx } from '../audio/usePlaySfx';
import { ClearSaveContext } from '../contexts/saves/SaveRouterData';
import { useAnalytics } from '../hooks/analytics/AnalyticsContext';
import { useErrorHandlingEffect } from '../hooks/useErrorHandlingEffect';
import { useGameFlags } from '../hooks/useGameFlags';
import { GameButton } from '../mui/GameButton';
import { GameDialog } from './GameDialog';
import { getLifeSpan } from '../../util/getLifespan';
import { locationMap } from '../../data/locations/locations';
import { parseTooltipLine } from '../tooltip/tooltipUtils';
import { fallenStarMap } from '../../data/fallenStar/fallenStar';
import { getActiveMapEvents } from '../../util/mapEventUtils';
import { fallenStarsUnlocked } from '../../data/flags/unlockFlags';
import { t, tr } from '../../util/translation';
import type { TranslatableString } from '../../types/translatable';
import { getAllPartyMembers } from '../../util/isCharacterInParty';
import type { ManifestationAspect } from '../../types/breakthrough';
import { EXTRACTOR_STORAGE_MONTHS } from '../../data/items/oreExtractor/oreExtractors';
import type { MonthEndSummary } from '../../types/reduxState';
import { grantsApproval } from '../../store/slices/charactersSlice';

import { MonthEndSummaryDialog } from './MonthEndSummaryDialog';

const OLD_AGE_TEXT: Record<Realm, TranslatableString> = {
  mundane: tr(
    'Your breath catches as you draw it in. You rest a hand against your ribs and wait for the tightness to ease, feeling each slow beat beneath your palm. Your fingers grow cold. Drawing another breath takes all the strength you have, and the edges of your sight darken as you let it out.<br /><br />Your hand slips from your chest. The air leaves your lungs in a long, quiet sigh, and you fall forward into blackness. Your heart stops. You die where you have fallen.',
  ),
  bodyForging: tr(
    'You draw qi through your flesh, following the familiar rhythm of your cultivation. For a moment, warmth returns to your limbs. Then it drains away, leaving your muscles trembling beneath your skin. The body you spent so long strengthening sags under its own weight, and you lower yourself to the ground.<br /><br />You try to steady your breathing. Each breath comes shallower than the last, until your chest settles and stays still. The last qi seeps out of your flesh as your heart stops, leaving your dead body on the ground.',
  ),
  meridianOpening: tr(
    'The flow through your meridians falters. You guide it through your body, meeting a growing resistance in the channels beneath your skin. Your feet go numb, then your hands. Deep within your reforged flesh, the remaining warmth gathers around your heart.<br /><br />You feel it pulse once more through the nearest channels. It fades before it reaches your fingertips. Your heart stops as the last flow of qi breaks apart. You die as the cold reaches your chest.',
  ),
  qiCondensation: tr(
    'You turn your attention inward and begin the familiar work of gathering qi. It draws together, then thins and spreads through your failing meridians. You repeat the pattern more slowly. The pressure in your dantian ebbs with every attempt, and cold creeps up beneath your ribs.<br /><br />Your concentration slips. The qi you gathered disperses as your last breath passes between your lips. Your heart gives one final beat, and you die as the remaining warmth drains from your dantian.',
  ),
  coreFormation: tr(
    'A tremor runs through your core. You feel it through your teeth and bones as the qi held within begins to escape. Each attempt to contain it sends a fresh surge through your worn meridians, hot enough to make your fingers curl. Beneath that heat, your heartbeat grows faint.<br /><br />Your core fractures. For an instant, its released qi lights the veins beneath your skin. The surge tears through your heart, killing you before you can draw another breath.',
  ),
  pillarCreation: tr(
    'A deep pressure folds your body forward. You turn inward and feel the compressed core at the foundation of your Soul Pillar beginning to split. You force qi into the fracture, but it escapes through fresh cracks, burning through your meridians as you try to contain it.<br /><br />The foundation gives way. You feel the space within your soul collapse, and the ground strikes your knees. The fracture tears through the rest of your soul, killing you as your body crumples to the ground.',
  ),
  lifeFlourishing: tr(
    'Your inner world shudders as your strength ebbs. You reach along its boundary, trying to hold it steady, and feel the Firmament pressing through places you could once protect. Cracks spread through your Soul Pillar. Through each one, the space within you buckles and tears.<br /><br />You draw your remaining strength around the pillar. It breaks beneath your grasp. Your soul shatters with it, and you die as the world you nurtured collapses around its broken pillar.',
  ),
  worldShaping: tr(
    'You turn your fading senses toward the lives within your world. They are still moving, still drawing on the qi that sustains them. Then the ground begins to break beneath them. You watch them scatter as the boundary of your world buckles, and pour your remaining strength into holding it together.<br /><br />Your body trembles with the effort. The Firmament pours through the widening breaks. You feel it tear through your soul as your world comes apart, killing you while your creations are still fleeing the collapse.',
  ),
  innerGenesis: tr(
    'Within you, cultivators are gathering qi, each following a path that began in the world you made. You can still feel their practice through your failing Soul Pillar. You brace it as a fracture spreads from its base, sending a tremor through the reality that has sheltered them. Their qi flares in answer.<br /><br />For a moment, you feel them holding against the collapse. Then the pillar splits. Your soul breaks with it, and you die as the world that sheltered your creations tears apart.',
  ),
  soulAscension: tr(
    'You feel your heartbeat falter while qi still courses through the world you have been preparing to receive you. You turn toward its Soul Pillar, the structure that should become your home, and feel each fracture opening along its length. Your body convulses as the cracks spread through your soul.<br /><br />You reach for the pillar as it breaks. The passage into your own creation tears apart. Your soul shatters between the world of your birth and the one you made, and you die before you can leave your failing body behind.',
  ),
};

export const MonthEndDialog: React.FC = () => {
  const dispatch = useDispatch();
  const playSfx = usePlaySfx();
  const clearSave = useContext(ClearSaveContext);
  const calendar = useSelector((state: RootState) => state.calendar);
  const month = useSelector((state: RootState) => state.month);
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const location = useSelector((state: RootState) => state.location);
  const charactersData = useSelector((state: RootState) => state.characters);
  const herbField = useSelector((state: RootState) => state.herbField);
  const fallenStar = useSelector((state: RootState) => state.fallenStar);
  const mines = useSelector((state: RootState) => state.mine.mines);
  const research = useSelector((state: RootState) => state.research);
  const sectServices = useSelector((state: RootState) => state.sect.services);
  const readySectServices = useMemo(
    () => sectServices?.filter((service) => service.status === 'ready') ?? [],
    [sectServices],
  );
  const analytics = useAnalytics();

  const lifespan = getLifeSpan(player, breakthrough);

  const { flags } = useGameFlags();
  const { getEventsForYear } = useCalendarEvents();
  const { get: getUnlockedLocations } = useUnlockedLocations();

  useEffect(() => {
    playSfx('ChangeTab');
  }, []);

  const lifespanExpired = player.socialStats.age > lifespan;

  useErrorHandlingEffect(() => {
    if (lifespanExpired) {
      analytics.addDeathEvent(player.realm, player.realmProgress, player.socialStats.age);
    }
  }, [lifespanExpired]);

  if (lifespanExpired) {
    return (
      <GameDialog
        id="lifespan-expired"
        showBackdrop
        width="md"
        height="60vh"
        title={t('Lifespan Expired')}
      >
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            mt: 5,
          }}
        >
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          <Typography
            sx={{
              fontSize: '120%',
            }}
          >
            {parseTooltipLine(t(OLD_AGE_TEXT[player.realm]))}
          </Typography>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          <GameButton
            onClick={() => {
              clearSave.clearSave();
              playSfx('Confirm');
            }}
          >
            {t('Back to Main Menu')}
          </GameButton>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
        </Box>
      </GameDialog>
    );
  }

  const endDate = month.endDate ?? { year: calendar.year, month: calendar.month };
  const startDate =
    month.startDate ??
    (endDate.month === 1
      ? { year: endDate.year - 1, month: 12 }
      : { year: endDate.year, month: endDate.month - 1 });
  const events: MonthEndSummary['events'] = getEventsForYear(calendar.year)
    .filter((event) => event.month === calendar.month)
    .map((event) => ({
      key: 'calendar-' + event.name + '_' + (event.event?.location ?? event.location),
      name: event.name,
      location: event.event?.location ?? event.location!,
    }));
  const { locations: unlockedLocations, names: unlockedSet } = getUnlockedLocations();
  for (const unlocked of unlockedLocations) {
    for (const event of getActiveMapEvents(
      unlocked.name,
      location.locations[unlocked.name],
      true,
      flags,
    )) {
      if (event.realm === player.realm) {
        events.push({
          key: 'map-' + unlocked.name + '_' + event.name,
          name: event.name,
          location: unlocked.displayName ?? unlocked.name,
        });
      }
    }
  }
  for (const character of Object.values(characterMap).filter(
    (e) => evalExp(e.condition, flags) && charactersData.characterNotifications.includes(e.name),
  )) {
    const state = charactersData.characterData[character.name];
    if (!state) {
      continue;
    }

    const characterLocation = getCharacterLocation(
      character,
      state,
      flags,
      charactersData.followingCharacter === character.name,
      location.current,
      fallenStar,
    );

    if (!unlockedSet.has(characterLocation)) {
      continue;
    }

    const actualLocation = locationMap[characterLocation];

    events.push({
      key: 'character-' + character.name,
      name: character.name,
      location: actualLocation.displayName ?? actualLocation.name,
    });
  }

  if (
    realms.indexOf(player.realm) >= realms.indexOf('pillarCreation') ||
    flags[fallenStarsUnlocked]
  ) {
    for (const [key, site] of Object.entries(fallenStar.activeSites)) {
      const star = fallenStarMap[site.chosenStar];
      const place = locationMap[key];
      if (unlockedSet.has(key) && star && place) {
        events.push({
          key: 'star-' + key,
          name: star.displayName ?? star.name,
          location: place.displayName ?? place.name,
        });
      }
    }
  }
  const mineTotals: MonthEndSummary['mines'] = [];
  for (const [mineId, mineData] of Object.entries(mines)) {
    if (!mineData) continue;
    const extractors = mineData.extractors;
    if (!extractors) continue;

    // Floor each extractor's stored and capacity before summing. Only
    // whole ores are collectable, so an extractor holding 19.5 stores
    // 19 out of a 19 cap. Flooring one side after summing while the
    // other floors before would leave stored unable to reach capacity
    // (e.g. reading 62/63 and never full, or 1/39 after a collect once
    // each extractor keeps a 0.5 remainder).
    let stored = 0;
    let capacity = 0;
    let hasExtractor = false;
    for (const ext of Object.values(extractors)) {
      hasExtractor = true;
      stored += Math.floor(ext.accumulated);
      capacity += Math.floor(ext.ratePerMonth * EXTRACTOR_STORAGE_MONTHS);
    }
    if (!hasExtractor) continue;

    mineTotals.push({ mineId, stored, capacity });
  }
  const life = breakthrough.lifeFlourishing;
  const manifestation = life?.manifestation;
  const gains: Record<ManifestationAspect, number> = { creativity: 0, empathy: 0, agency: 0 };
  for (const entry of manifestation?.log ?? []) {
    if (
      entry.year === calendar.year &&
      entry.month === calendar.month &&
      entry.aspect &&
      (entry.delta ?? 0) > 0
    ) {
      gains[entry.aspect] += entry.delta ?? 0;
    }
  }
  const summary: MonthEndSummary = {
    startDate,
    endDate,
    yearEnd: month.yearEnd,
    qi: month.qi,
    droplets: month.droplets,
    spiritStones: month.spiritStones,
    sectFavour: month.sectFavour,
    battlesense: month.battlesense,
    craftskill: month.craftskill,
    reputations: month.reputations,
    completedEvents: month.completedEvents,
    remainingLife: lifespan - player.socialStats.age,
    readyServices: readySectServices.length,
    approvals: getAllPartyMembers(charactersData)
      .filter((member) => grantsApproval(charactersData, member.character))
      .map((member) => member.character),
    events,
    mines: mineTotals,
    gardens:
      realms.indexOf(player.realm) > 1
        ? Object.entries(herbField.locations).flatMap(([location, field]) =>
            location && location !== 'undefined' && field
              ? [{ location, ...getHerbFieldPreview(field) }]
              : [],
          )
        : undefined,
    research: getResearchPreview(research.queue, researchSpeedMultiplier(research.glyphs.length)),
    innerWorld: life?.worldAspectId
      ? {
          pendingEssences: life.pendingEssences ?? [],
          incursions: life.activeIncursions?.length ?? 0,
          firmamentReductionMonths: life.firmamentReductionMonths,
          firmamentLullAuto: life.firmamentLullAuto,
          firmamentLullAutoConsumedThisMonth: life.firmamentLullAutoConsumedThisMonth,
        }
      : undefined,
    manifestation: manifestation?.log.length ? { name: manifestation.name, gains } : undefined,
  };
  return (
    <MonthEndSummaryDialog month={summary} onClose={() => dispatch(monthEndClosed(summary))} />
  );
};
