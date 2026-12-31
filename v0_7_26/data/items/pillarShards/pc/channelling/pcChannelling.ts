import { twinBoughShard } from './jadeMine/twinBoughShard';
import { confluenceShards } from './sectVault/confluenceShards';
import { pcChannellingCraftable } from './craftable/pcChannellingCraftable';
import { pcChannellingEvent } from './event/pcChannellingEvent';
import { pcChannellingFallenStar } from './fallenStar/pcChannellingFallenStar';
import { pcChannellingHeavenlySword } from './heavenlySword/pcChannellingHeavenlySword';
import { pcChannellingJadeMine } from './jadeMine/pcChannellingJadeMine';

export const pcChannelling = [
  twinBoughShard,
  ...confluenceShards,
  ...pcChannellingCraftable,
  ...pcChannellingEvent,
  ...pcChannellingFallenStar,
  ...pcChannellingHeavenlySword,
  ...pcChannellingJadeMine,
];
