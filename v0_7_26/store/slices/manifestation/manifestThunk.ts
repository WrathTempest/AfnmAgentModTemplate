import { Action, ThunkAction } from '@reduxjs/toolkit';
import type { RootState } from '../..';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { generateManifestationName } from '../../../util/generateManifestationName';
import { manifestFigment } from '../breakthroughSlice';
import { updatePlayer } from '../playerSlice';
import { triggerManifestationEvent } from './manifestationEvents';
import { MANIFESTATION_EVENT_BIRTH } from './manifestationFlags';

/**
 * Manifest the player's chosen figment.
 *
 * First-time press: validates qi affordability, deducts a full breakthrough's
 * worth of qi, generates a name, and creates the manifestation state with
 * `manifestation_birth` queued and `locationName` set to the player's
 * current location.
 *
 * Subsequent presses with a different figment: only updates `figmentId` and
 * skips the qi cost. Aspects, log, milestones, focus, and location persist.
 */
export const manifestCurrentFigment = (
  figmentId: string,
): ThunkAction<{ success: boolean; reason?: string }, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const state = getState();
    const lf = state.breakthrough.lifeFlourishing;
    if (!lf) return { success: false, reason: 'no-life-flourishing' };

    const figment = lf.storedFigments.find((f) => f.id === figmentId);
    if (!figment?.primarySpecies) {
      return { success: false, reason: 'figment-incomplete' };
    }

    const player = state.player.player;
    const existing = lf.manifestation;
    // If the figment was already given a name by the player, carry it over to
    // the manifestation and lock it down so species swaps don't overwrite it.
    const figmentCustomName = figment.customName?.trim();
    if (!existing) {
      const cost = getBreakthroughQi(player.realm, player.realmProgress);
      if (player.qi < cost) {
        return { success: false, reason: 'insufficient-qi' };
      }
      dispatch(updatePlayer({ ...player, qi: player.qi - cost }));

      const name = figmentCustomName
        ?? generateManifestationName({
            playerName: `${player.forename} ${player.surname}`.trim(),
            primarySpecies: figment.primarySpecies,
            secondarySpecies: figment.secondarySpecies ?? '',
            birthYear: state.calendar.year,
            birthMonth: state.calendar.month,
          });

      dispatch(
        manifestFigment({
          figmentId,
          name,
          nameOverridden: !!figmentCustomName,
          year: state.calendar.year,
          month: state.calendar.month,
          locationName: state.location.current,
        }),
      );
      // Fire the birth event immediately at the player's current location.
      dispatch(triggerManifestationEvent(MANIFESTATION_EVENT_BIRTH));
      return { success: true };
    }

    // Already manifested: free body swap.
    // Order of preference: player-renamed manifestation > pre-named figment >
    // freshly generated name from the new species.
    let swappedName: string;
    let swappedNameOverridden: boolean;
    if (existing.nameOverridden) {
      swappedName = existing.name;
      swappedNameOverridden = true;
    } else if (figmentCustomName) {
      swappedName = figmentCustomName;
      swappedNameOverridden = true;
    } else {
      swappedName = generateManifestationName({
        playerName: `${player.forename} ${player.surname}`.trim(),
        primarySpecies: figment.primarySpecies,
        secondarySpecies: figment.secondarySpecies ?? '',
        birthYear: existing.birthYear,
        birthMonth: existing.birthMonth,
      });
      swappedNameOverridden = false;
    }
    dispatch(
      manifestFigment({
        figmentId,
        name: swappedName,
        nameOverridden: swappedNameOverridden,
        year: existing.birthYear,
        month: existing.birthMonth,
        locationName: existing.locationName,
      }),
    );
    return { success: true };
  };
};
