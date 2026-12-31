import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import { realmCalendarDay, realmCharacterKey } from '../../util/realmMetrics';
import type { Realm } from '../../types/realm';
import { recordPlayerSectRealmAdvancement } from './sectSlice';
import { Background } from '../../types/background';
import { Sex } from '../../types/entity';
import { NewGameState, SubmittedBuild } from '../../types/reduxState';
import { MAX_SUBMITTED_BUILDS } from '../../screens/challengeBoard/constants';
import { jadeAspirant } from '../../data/playerAppearances/paired/refinedAspirant/male';

const initialState: NewGameState = {
  characterCreated: false,
  forename: '',
  surname: '',
  sex: 'male',
  imageId: jadeAspirant.id,
  customImagePath: undefined,
  birthBackground: undefined,
  childBackground: undefined,
  teenBackground: undefined,
  createdAt: Date.now(),
  playtime: 0,
  lastPlayed: 0,
  submittedBuilds: [],
};

const newGameSlice = createSlice({
  name: 'newGame',
  initialState,
  extraReducers: (builder) =>
    builder.addCase(recordPlayerSectRealmAdvancement, (state, { payload }) => {
      if (state.realmJourney && payload.toRealm !== payload.fromRealm) {
        state.realmJourney.realm = payload.toRealm;
        state.realmJourney.enteredOn = realmCalendarDay(payload.at);
      }
    }),
  reducers: {
    setCreatedAt: (state) => {
      state.createdAt = Date.now();
    },
    updateForename: (state, payload: PayloadAction<string>) => {
      state.forename = payload.payload;
    },
    updateSurname: (state, payload: PayloadAction<string>) => {
      state.surname = payload.payload;
    },
    updateSex: (state, payload: PayloadAction<Sex>) => {
      state.sex = payload.payload;
    },
    updateImageId: (state, payload: PayloadAction<string>) => {
      state.imageId = payload.payload;
      state.imageIndex = undefined;
    },
    updateCustomImagePath: (state, payload: PayloadAction<string | undefined>) => {
      state.customImagePath = payload.payload;
      // Also update customImages.idle for consistency
      if (payload.payload) {
        state.customImages = {
          ...state.customImages,
          idle: payload.payload,
        };
      } else {
        // Clear customImages if customImagePath is cleared
        state.customImages = undefined;
      }
    },
    updateCustomImages: (state, payload: PayloadAction<NewGameState['customImages']>) => {
      state.customImages = payload.payload;
      // Update customImagePath for backwards compatibility
      state.customImagePath = payload.payload?.idle;
    },
    updateBirthBackground: (state, payload: PayloadAction<Background>) => {
      state.birthBackground = payload.payload;
    },
    updateChildBackground: (state, payload: PayloadAction<Background>) => {
      state.childBackground = payload.payload;
    },
    updateTeenBackground: (state, payload: PayloadAction<Background>) => {
      state.teenBackground = payload.payload;
    },
    markCharacterCreated: (
      state,
      action: PayloadAction<{ realm: Realm; enteredOn: number; playerName: string } | undefined>,
    ) => {
      state.characterCreated = true;
      if (action.payload) {
        const characterKey = realmCharacterKey(state, action.payload.playerName);
        if (characterKey)
          state.realmJourney = {
            characterKey,
            realm: action.payload.realm,
            enteredOn: action.payload.enteredOn,
          };
      }
    },
    updatePlaytime: (state, payload: PayloadAction<number>) => {
      state.playtime = (state.playtime ?? 0) + payload.payload;
      state.lastPlayed = Date.now();
    },
    /**
     * Records a newly submitted build.  No-op if the player already has
     * MAX_SUBMITTED_BUILDS entries.
     */
    addSubmittedBuild: (state, payload: PayloadAction<SubmittedBuild>) => {
      if (!state.submittedBuilds) {
        state.submittedBuilds = [];
      }
      if (state.submittedBuilds.length < MAX_SUBMITTED_BUILDS) {
        state.submittedBuilds.push(payload.payload);
      }
    },
    /** Removes a submitted build by its server-assigned ID. */
    removeSubmittedBuild: (state, payload: PayloadAction<string>) => {
      if (!state.submittedBuilds) return;
      state.submittedBuilds = state.submittedBuilds.filter((b) => b.id !== payload.payload);
    },
  },
});

export const {
  setCreatedAt,
  updateForename,
  updateSurname,
  updateSex,
  updateImageId,
  updateCustomImagePath,
  updateCustomImages,
  updateBirthBackground,
  updateChildBackground,
  updateTeenBackground,
  markCharacterCreated,
  updatePlaytime,
  addSubmittedBuild,
  removeSubmittedBuild,
} = newGameSlice.actions;

export default newGameSlice.reducer;
