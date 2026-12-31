import { Action, createSlice, PayloadAction, ThunkAction } from '@reduxjs/toolkit';
import Prando from 'prando';
import type { RootState } from '..';
import { Realm } from '../../types';
import { fallenStars } from '../../data/fallenStar/fallenStar';
import { blessings } from '../../data/mysticalRegion/blessings/blessings';
import { glitchBlessings } from '../../data/mysticalRegion/blessings/glitch';
import { ancientBlessing } from '../../data/mysticalRegion/blessings/ancient';
import { FallenStarState } from '../../types/reduxState';
import { FallenStarData } from '../../types/fallenStar';

const initialState: FallenStarState = {
  activeSites: {},
  starCooldowns: {},
};

const fallenStarSlice = createSlice({
  name: 'fallenStar',
  initialState,
  reducers: {
    updateFallenStar: (
      state,
      payload: PayloadAction<{ location: string; data: FallenStarData }>,
    ) => {
      const { location, data } = payload.payload;
      if (!state.activeSites[location]) {
        state.activeSites[location] = { ...data };
      } else {
        state.activeSites[location] = {
          ...state.activeSites[location],
          ...data,
        };
      }
    },
    removeFallenStar: (state, payload: PayloadAction<string>) => {
      delete state.activeSites[payload.payload];
    },
    updateStarCooldown: (state, payload: PayloadAction<{ starName: string; cooldown: number }>) => {
      const { starName, cooldown } = payload.payload;
      state.starCooldowns[starName] = cooldown;
    },
    updateStarCooldowns: (state, payload: PayloadAction<Record<string, number>>) => {
      state.starCooldowns = payload.payload;
    },
    completeRaid: (state, payload: PayloadAction<string>) => {
      const location = payload.payload;
      if (state.activeSites[location]) {
        const fallenStar = state.activeSites[location];
        fallenStar.remainingThreatPercentage -= 10;
        if (fallenStar.remainingThreatPercentage <= 0) {
          delete state.activeSites[location];
        }
      }
    },
  },
});

export const {
  updateFallenStar,
  removeFallenStar,
  updateStarCooldown,
  updateStarCooldowns,
  completeRaid,
} = fallenStarSlice.actions;

export const spawnFallenStar = (
  playerRealm: Realm,
  starCooldowns: Record<string, number>,
  activeSites: Record<string, FallenStarData>,
):
  | {
      location: string;
      data: FallenStarData;
      updatedCooldown?: { name: string; cooldown: number };
    }
  | undefined => {
  const allStars = fallenStars;
  const rng = new Prando(Date.now().toString());

  // Filter fallen stars based on cooldowns
  const availableStars = allStars.filter((star) => {
    const cooldown = starCooldowns[star.name] || 0;
    return cooldown <= 0;
  });

  if (availableStars.length === 0) {
    return undefined;
  }

  // Select a random star, prioritize any in the player's realm
  const starsInPlayerRealm = availableStars.filter((star) => star.realm === playerRealm);
  const starPool = starsInPlayerRealm.length > 0 ? starsInPlayerRealm : availableStars;
  const chosenStar = starPool[rng.nextInt(0, starPool.length - 1)];

  // Limit spawn locations to ones without active stars
  const spawnLocations = chosenStar.spawnLocations.filter(
    (location) => !Object.keys(activeSites).includes(location),
  );

  // Select a random location from the star's spawn locations
  if (spawnLocations.length === 0) {
    throw new Error(`Fallen star ${chosenStar.name} has no spawn locations`);
  }
  const location = spawnLocations[rng.nextInt(0, spawnLocations.length - 1)];

  // Setup star raid times, using raid interval +/- 1day (randomly) with between 5-10% of the total threat percentage per raid
  const raids: {
    day: number;
    size: number;
    completed: boolean;
  }[] = [];
  let remainingThreatPercentage = 100;
  let day = 0;

  while (remainingThreatPercentage > 0) {
    // Add raid interval with some randomness (+/- 1 day)
    day += chosenStar.raidIntervalDays + (rng.next() > 0.5 ? 1 : -1);

    // Ensure minimum interval of 1 day
    if (day <= 0) day = 1;

    // Random amount of threat reduction per raid between 5-10%
    const size = rng.nextInt(5, 10);

    // Don't let threat go negative
    const actualSize = Math.min(size, remainingThreatPercentage);

    raids.push({
      day,
      size: actualSize,
      completed: false,
    });

    remainingThreatPercentage -= actualSize;
  }

  const numBuffs = 5;

  // Use Fisher-Yates shuffle with Prando for consistent randomness
  const rawBuffPool = blessings.filter(
    (e) => e.restriction !== 'player' && !glitchBlessings.includes(e) && e !== ancientBlessing,
  );
  const shuffledBuffs = rawBuffPool.map((blessing) => ({ ...blessing.buff }));
  for (let i = shuffledBuffs.length - 1; i > 0; i--) {
    const j = rng.nextInt(0, i);
    [shuffledBuffs[i], shuffledBuffs[j]] = [shuffledBuffs[j], shuffledBuffs[i]];
  }
  const chosenBuffs = shuffledBuffs.slice(0, numBuffs);

  // Calculate the cooldown for the star
  const newCooldown =
    chosenStar.spawnCooldown.min +
    rng.nextInt(0, chosenStar.spawnCooldown.max - chosenStar.spawnCooldown.min);

  return {
    location,
    data: {
      landMonth: new Date().getMonth(),
      activeDays: 0,
      raids,
      remainingThreatPercentage: 100,
      chosenStar: chosenStar.name,
      chosenBuffs,
    },
    updatedCooldown: {
      name: chosenStar.name,
      cooldown: newCooldown,
    },
  };
};

export const advanceFallenStarDays = (
  days: number,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const fullState = getState();
    const fallenStarState = { ...fullState.fallenStar };

    const starCooldowns = { ...fallenStarState.starCooldowns };

    Object.keys(starCooldowns).forEach((key) => {
      starCooldowns[key] = Math.max(0, starCooldowns[key] - days);
    });

    fallenStars.forEach((star) => {
      if (starCooldowns[star.name] === undefined) {
        starCooldowns[star.name] = new Prando().nextInt(
          star.spawnCooldown.min,
          star.spawnCooldown.max,
        );
      }
    });

    // Decrement all star cooldowns
    dispatch(updateStarCooldowns(starCooldowns));

    const updateFallenStarDays = (location: string, fallenStar: FallenStarData, days: number) => {
      const newEntry = { ...fallenStar };
      newEntry.activeDays += days;

      newEntry.raids = fallenStar.raids.map((raid) => {
        const newRaid = { ...raid };
        if (newRaid.day <= newEntry.activeDays && !newRaid.completed) {
          newEntry.remainingThreatPercentage -= newRaid.size;
          newRaid.completed = true;
        }
        return newRaid;
      });

      if (newEntry.remainingThreatPercentage <= 0) {
        dispatch(removeFallenStar(location));
      } else {
        dispatch(updateFallenStar({ location, data: newEntry }));
      }
    };

    Object.entries(fallenStarState.activeSites).forEach(([location, fallenStar]) => {
      updateFallenStarDays(location, fallenStar, days);
    });
  };
};

export const advanceFallenStarMonth = (): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const fullState = getState();
    const fallenStarState = { ...fullState.fallenStar };

    const starCooldowns = { ...fallenStarState.starCooldowns };

    fallenStars.forEach((star) => {
      if (starCooldowns[star.name] === undefined) {
        starCooldowns[star.name] = new Prando().nextInt(
          star.spawnCooldown.min,
          star.spawnCooldown.max,
        );
      }
    });

    try {
      // Pass the current star cooldowns to consider when spawning
      const newStar = spawnFallenStar(
        fullState.player.player.realm,
        starCooldowns,
        fallenStarState.activeSites,
      );

      if (newStar) {
        // Apply the cooldown to the chosen star
        if (newStar.updatedCooldown) {
          dispatch(
            updateStarCooldown({
              starName: newStar.updatedCooldown.name,
              cooldown: newStar.updatedCooldown.cooldown,
            }),
          );
        }

        dispatch(updateFallenStar({ location: newStar.location, data: newStar.data }));
      }
    } catch (error) {
      console.error('Failed to spawn fallen star:', error);
      // Continue the loop even if we can't spawn a star
    }
  };
};

export default fallenStarSlice.reducer;
