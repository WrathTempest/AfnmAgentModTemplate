import { GameLocation } from '../../../types/location';

import bg from '../../../assets/locations/bg/UpperYanshiYunIsland.png';
import icon from '../../../assets/locations/icon/UpperYanshiYunIsland.png';
import { crownedYumao } from '../../monsters/lifeFlourishing/crownedYumao';
import { vaultbreakerLinghuang } from '../../monsters/lifeFlourishing/vaultbreakerLinghuang';
import { shatterdrift } from './shatterdrift';
import { sunkenHall } from './sunkenHall';
import { sunkenHallFound } from '../../encounters/encounterFlags';
import { alpha } from '../../../util/alphaBuff';
import { upperYanshiYunIslandName } from '../locationNames';

export const upperYanshiYunIsland: GameLocation = {
  name: upperYanshiYunIslandName,
  battleArena: 'floatingRuins',
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  description:
    'The upper island stands clear of the mist that hangs over the lower chain. Ruins of tall open walls cover most of its surface, carved perches climbing their faces at intervals, empty brackets and sockets along the crumbling stonework. On intact sections, engraved scenes run in continuous bands: rows of six-winged figures bent over frames and tools, their postures detailed enough to read. Where the ground has cracked between the structures, a paler stone shows through beneath, smooth, its surface covered in dense geometric lines that run uninterrupted under everything built above.',
  image: bg,
  icon: icon,
  screenEffect: 'mist',
  music: 'YanshiYun',
  ambience: 'Wind',
  position: { x: 3177, y: -3407 },
  size: 'small',
  unlocks: [
    {
      location: shatterdrift,
      exploration: 3,
      distance: 4,
      event: [
        {
          kind: 'text',
          text: 'The far edge of the upper island opens onto empty air, and across the gap another island drifts. The ruins on it are built from a different material, darker, assembled in large blocks, and carved with great flowing designs that capture and shimmer in the sunlight.',
        },
        {
          kind: 'unlockLocation',
          location: shatterdrift.name,
        },
      ],
    },
    {
      location: sunkenHall,
      distance: 1,
      condition: `${sunkenHallFound} == 1`,
    },
  ],
  enemies: [
    {
      enemy: crownedYumao,
      intro: [
        {
          kind: 'text',
          text: 'A figure descends from the higher ridges, six-winged, moving with a heavy deliberate rhythm. It lands thirty paces ahead of you and stops, the presence of its qi beating down onto you with a crushing pressure.',
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
    {
      enemy: vaultbreakerLinghuang,
      intro: [
        {
          kind: 'text',
          text: 'Light catches in the mist ahead of you and you realise it is not mist. Thread hangs in strands between the stone pillars on either side of the path, drawn tight in a regular pattern, each strand vibrating faintly. The creature at the center of the web pulls another length free from its own body and flings it out, cutting off your retreat. It seems the only path is through the beast.',
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
  ],
  events: [
    {
      rarity: 'incandescent',
      condition: `${sunkenHallFound} != 1`,
      event: [
        {
          kind: 'text',
          text: 'Something drops through the mist and lands on a flat slab of pale stone set flush with the path. The slab holds its weight for a moment, then a crack runs from one corner and another from the opposite side. Before you can step back, it throws itself at you with a roar of fury.',
        },
        {
          kind: 'combat',
          enemies: [alpha(crownedYumao)],
          victory: [
            {
              kind: 'text',
              text: 'The creature falls before you, smashing to the ground at your feet. For a moment, all is quiet. Then with a crack that echoes throught the ruins the slab gives out. In an instant you are falling, dropping down into darkness. A blast of qi arrests your momentum, settling you down carefully onto cold stone. A moment later, your eyes adjust to the gloom.',
            },
            {
              kind: 'changeHp',
              amount: '-hp/6',
            },
            {
              kind: 'text',
              text: 'You are in a chamber of pale stone, its walls smooth and inscribed with intricate geometric patterns that seem to pulse in time with your fading qi. The dust on the floor is undisturbed except where you came through, and the air is musky with the scent of old stone and stale air.',
            },
            {
              kind: 'unlockLocation',
              location: sunkenHall.name,
            },
            {
              kind: 'flag',
              flag: sunkenHallFound,
              value: '1',
              global: true,
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: 'The creature overwhelms you, its crushing presence snuffing out your qi. Turning, you flee as fast as you can.',
            },
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
  ],
};
