import { genericMan5 } from './generic/genericMan5';
import { Character } from '../../types/character';
import { Sync } from '@mui/icons-material';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, adult man, broad build, thick neck, angular jaw, black hair, high topknot, short sidelocks, symmetrical shoulder armor, sleeveless medium gray knee-length coat, off-white edging, light gray inner robe, bracers, oval belt buckle, divided tabard, tall gray boots, upright stance, one hand resting on belt, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background

import {
  ancientArmourShardII,
  ancientArtefactShardII,
  ancientArmourShardIII,
  ancientArtefactShardIII,
} from '../items/material/ancientShard';
import { kuangMinerName } from './characterNames';
import { itemFlag } from '../../util/flag';
import { spiritOreMineName } from '../locations/locationNames';

export const kuangMinerMet = 'kuangMinerMet';

export const kuangMiner: Character = {
  ...genericMan5,
  gender: 'male',
  name: kuangMinerName,
  displayName: 'Opportunistic Miner',
  allegiance: 'Nine Mountains',
  bio: `One of Forewoman Kuang's children, who has found a comfortable niche scalping desperate delvers outside the Yinying Mine. Despite a mediocre cultivation, sports impressive equipment acquired through years of shrewd trades. Has a talent for being exactly where miners need them most—right when they've dug up everything except what they actually wanted.`,
  condition: kuangMinerMet,
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'meridianOpening',
      realmProgress: 'Late',
      stats: [],
      talkInteraction: [],
      encounters: [],
      customInteractions: [
        {
          name: 'Exchange Shards (II)',
          condition: '1',
          tooltip: 'Exchange Ancient Shards from Meridian Opening delves',
          icon: Sync,
          interaction: {
            condition: '1',
            disableCondition: `${itemFlag(ancientArtefactShardII.name)} < 2 && ${itemFlag(ancientArmourShardII.name)} < 2`,
            disableTooltip:
              'Requires at least 2 Ancient Artefact Shards (II) or 2 Ancient Armour Shards (II)',
            event: [
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: 'realm >= lifeFlourishing',
                    children: [
                      {
                        kind: 'speech',
                        character: kuangMinerName,
                        pose: 'examining',
                        text: `The miner sweeps the grit from his counter and sets out the shard trays. "Senior. Trading old shards? Fine by me. What're you after?"`,
                      },
                    ],
                  },
                  {
                    condition: '1',
                    children: [
                      {
                        kind: 'speech',
                        character: kuangMinerName,
                        pose: 'shrugging',
                        text: `"What're you after?"`,
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: 'Trade 2 Artefact Shards for 1 Armour Shard',
                    condition: {
                      kind: 'item',
                      item: { name: ancientArtefactShardII.name },
                      amount: 2,
                    },
                    children: [
                      {
                        kind: 'removeItem',
                        item: { name: ancientArtefactShardII.name },
                        amount: '2',
                      },
                      {
                        kind: 'addItem',
                        item: { name: ancientArmourShardII.name },
                        amount: '1',
                      },
                      {
                        kind: 'speech',
                        character: kuangMinerName,
                        text: `"Done."`,
                      },
                    ],
                  },
                  {
                    text: 'Trade 2 Armour Shards for 1 Artefact Shard',
                    condition: {
                      kind: 'item',
                      item: { name: ancientArmourShardII.name },
                      amount: 2,
                    },
                    children: [
                      {
                        kind: 'removeItem',
                        item: { name: ancientArmourShardII.name },
                        amount: '2',
                      },
                      {
                        kind: 'addItem',
                        item: { name: ancientArtefactShardII.name },
                        amount: '1',
                      },
                      {
                        kind: 'speech',
                        character: kuangMinerName,
                        text: `"Done."`,
                      },
                    ],
                  },
                  {
                    text: 'Never mind',
                    children: [
                      {
                        kind: 'speech',
                        character: kuangMinerName,
                        text: `"Suit yourself."`,
                      },
                    ],
                  },
                ],
              },
            ],
          },
        },
        {
          name: 'Exchange Shards (III)',
          condition: '1',
          tooltip: 'Exchange Ancient Shards from Qi Condensation delves',
          icon: Sync,
          interaction: {
            condition: '1',
            disableCondition: `${itemFlag(ancientArtefactShardIII.name)} < 2 && ${itemFlag(ancientArmourShardIII.name)} < 2`,
            disableTooltip:
              'Requires at least 2 Ancient Artefact Shards (III) or 2 Ancient Armour Shards (III)',
            event: [
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: 'realm >= lifeFlourishing',
                    children: [
                      {
                        kind: 'speech',
                        character: kuangMinerName,
                        pose: 'examining',
                        text: `The miner lines up the shards instead of tossing them onto the counter. "Senior. Lower-strata stock, same rates as always. What do you need?"`,
                      },
                    ],
                  },
                  {
                    condition: '1',
                    children: [
                      {
                        kind: 'speech',
                        character: kuangMinerName,
                        pose: 'smiling',
                        text: `"Making it to the lower strata now, huh? What do you need?"`,
                      },
                    ],
                  },
                ],
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: 'Trade 2 Artefact Shards for 1 Armour Shard',
                    condition: {
                      kind: 'item',
                      item: { name: ancientArtefactShardIII.name },
                      amount: 2,
                    },
                    children: [
                      {
                        kind: 'removeItem',
                        item: { name: ancientArtefactShardIII.name },
                        amount: '2',
                      },
                      {
                        kind: 'addItem',
                        item: { name: ancientArmourShardIII.name },
                        amount: '1',
                      },
                      {
                        kind: 'speech',
                        character: kuangMinerName,
                        pose: 'smiling',
                        text: `"Done. Try not to die before you use it."`,
                      },
                    ],
                  },
                  {
                    text: 'Trade 2 Armour Shards for 1 Artefact Shard',
                    condition: {
                      kind: 'item',
                      item: { name: ancientArmourShardIII.name },
                      amount: 2,
                    },
                    children: [
                      {
                        kind: 'removeItem',
                        item: { name: ancientArmourShardIII.name },
                        amount: '2',
                      },
                      {
                        kind: 'addItem',
                        item: { name: ancientArtefactShardIII.name },
                        amount: '1',
                      },
                      {
                        kind: 'speech',
                        character: kuangMinerName,
                        pose: 'smiling',
                        text: `"Done. Try not to die before you use it."`,
                      },
                    ],
                  },
                  {
                    text: 'Never mind',
                    children: [
                      {
                        kind: 'speech',
                        character: kuangMinerName,
                        text: `"Suit yourself."`,
                      },
                    ],
                  },
                ],
              },
            ],
          },
        },
      ],
      locations: [
        {
          kind: 'static',
          location: spiritOreMineName,
          condition: '1',
        },
      ],
    },
  ],
};
