import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { GuildState } from '../../types/reduxState';

const initialState: GuildState = {};

const guildSlice = createSlice({
  name: 'guild',
  initialState,
  reducers: {
    setSelectedGuild: (state, payload: PayloadAction<string | undefined>) => {
      state.selectedGuild = payload.payload;
    },
    advanceGuildRank: (state, payload: PayloadAction<string>) => {
      if (!state.guildRanks) {
        state.guildRanks = {};
      }

      state.guildRanks[payload.payload] = (state.guildRanks[payload.payload] || 0) + 1;
    },
    increaseGuildApproval: (state, payload: PayloadAction<{ guild: string; amount: number }>) => {
      if (!state.guildApproval) {
        state.guildApproval = {};
      }

      state.guildApproval[payload.payload.guild] =
        (state.guildApproval[payload.payload.guild] || 0) + payload.payload.amount;
    },
    addGuildBoughtItem: (
      state,
      payload: PayloadAction<{ guild: string; item: string; amount: number }>,
    ) => {
      if (!state.guildBoughtItems) {
        state.guildBoughtItems = {};
      }

      if (!state.guildBoughtItems[payload.payload.guild]) {
        state.guildBoughtItems[payload.payload.guild] = {};
      }

      state.guildBoughtItems[payload.payload.guild][payload.payload.item] =
        (state.guildBoughtItems[payload.payload.guild][payload.payload.item] || 0) +
        payload.payload.amount;
    },
    addGuildAcceptedQuest: (state, payload: PayloadAction<{ guild: string; quest: string }>) => {
      if (!state.acceptedQuests) {
        state.acceptedQuests = {};
      }

      if (!state.acceptedQuests[payload.payload.guild]) {
        state.acceptedQuests[payload.payload.guild] = [];
      }

      state.acceptedQuests[payload.payload.guild].push(payload.payload.quest);
    },
    removeGuildAcceptedQuest: (state, payload: PayloadAction<string>) => {
      const acceptedQuests = state.acceptedQuests;
      if (!acceptedQuests) return;
      for (const [guild, quests] of Object.entries(acceptedQuests)) {
        acceptedQuests[guild] = quests.filter((quest) => quest !== payload.payload);
      }
    },
    addGuildAcceptedPromotionQuest: (
      state,
      payload: PayloadAction<{ guild: string; rank: number }>,
    ) => {
      if (!state.acceptedPromotionQuests) {
        state.acceptedPromotionQuests = {};
      }

      if (!state.acceptedPromotionQuests[payload.payload.guild]) {
        state.acceptedPromotionQuests[payload.payload.guild] = {};
      }

      state.acceptedPromotionQuests[payload.payload.guild][payload.payload.rank] = true;
    },
    advanceGuildsMonth: (state) => {
      state.guildBoughtItems = {};
      state.acceptedQuests = {};
    },
    updateGuildState: (state, payload: PayloadAction<GuildState>) => {
      state.selectedGuild = payload.payload.selectedGuild;
      state.guildRanks = payload.payload.guildRanks;
      state.guildApproval = payload.payload.guildApproval;
      state.guildBoughtItems = payload.payload.guildBoughtItems;
      state.acceptedQuests = payload.payload.acceptedQuests;
      state.acceptedPromotionQuests = payload.payload.acceptedPromotionQuests;
    },
  },
});

export const {
  setSelectedGuild,
  advanceGuildRank,
  increaseGuildApproval,
  addGuildBoughtItem,
  advanceGuildsMonth,
  addGuildAcceptedQuest,
  removeGuildAcceptedQuest,
  addGuildAcceptedPromotionQuest,
  updateGuildState,
} = guildSlice.actions;

export default guildSlice.reducer;
