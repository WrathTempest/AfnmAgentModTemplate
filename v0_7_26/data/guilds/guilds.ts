import { Guild } from '../../types/guild';
import { alchemyGuild } from './alchemyGuild';
import { slayerGuild } from './slayerGuild';
import { starGuild } from './starGuild';

export const guilds: Guild[] = [slayerGuild, alchemyGuild, starGuild];

export const guildMap: Record<string, Guild> = guilds.reduce((acc, guild) => {
  acc[guild.name] = guild;
  return acc;
}, {});
