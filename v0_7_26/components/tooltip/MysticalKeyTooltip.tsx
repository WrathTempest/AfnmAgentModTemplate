import { Avatar, Badge, Box, Divider, Typography } from '@mui/material';
import React, { ReactNode } from 'react';
import { blessingMap } from '../../data/mysticalRegion/blessings/blessings';
import { Buff } from '../../types/buff';
import { CombatEntity } from '../../types/entity';
import { contentTypeToDescription, contentTypeToProgress } from '../../types/mysticalRegion';
import { rarityToColour, rarityToName, rarityToTier } from '../../types/rarity';
import { realmToName, realmToTier } from '../../types/realm';
import { getEliteEntityForKey } from '../../util/getEliteEntityForKey';
import { t } from '../../util/translation';
import { parseTooltipLine } from './tooltipUtils';
import { BuffTooltip } from './BuffTooltip';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { TooltipLine } from './TooltipLine';
import { useGameFlagsGetter } from '../hooks/useGameFlags';
import type { MysticalKeyTooltipProps } from '../../types/components';
import { getMysticalRegionRewardPools } from '../../util/getMysticalRegionRewardPools';

export const MysticalKeyTooltip: React.FC<MysticalKeyTooltipProps> = ({
  item,
  entity,
  isAux,
  alreadyCreated = new Set(),
}) => {
  // Curse tooltips must reflect the elite enemy's stats, not the player's, so
  // the previewed damage matches what the elite will actually do. Lyeeedar
  // (issue #7263): "For the curses, use the first elite enemy in the key
  // definition to initialise the tooltip, not the player."
  const getGameFlags = useGameFlagsGetter();
  const eliteEntity = getEliteEntityForKey(item, getGameFlags().flags);

  const content: ReactNode[] = [];
  const buffs: ReactNode[] = [];

  content.push(
    <>
      <Typography sx={{
        mt: 2
      }}>{t('Difficulty')}</Typography>
      <TooltipLine sx={{ ml: 2 }}>
        {t(`${realmToName[item.realm]} (${realmToTier[item.realm]}) {difficulty}`, {
          difficulty: item.difficulty,
        })}
      </TooltipLine>
      <TooltipLine sx={{ ml: 2 }}>
        {parseTooltipLine(t(contentTypeToDescription[item.contentType]))}
      </TooltipLine>
      <TooltipLine sx={{ ml: 2 }}>
        {t('Duration: {days} [[{days} | 1 : day | days]]', {
          days: contentTypeToProgress[item.contentType].length,
        })}
      </TooltipLine>
    </>,
  );

  const addBuff = (buff: Buff, buffEntity: CombatEntity = entity) => {
    if (!alreadyCreated.has(buff.name)) {
      alreadyCreated.add(buff.name);
      buffs.push(
        <BuffTooltip
          key={'buff' + buff.name}
          buff={buff}
          entity={buffEntity}
          alreadyCreated={alreadyCreated}
          isAux
        />,
      );
    }
  };

  if (item.factionCurses.length > 0) {
    const curses: ReactNode[] = [];

    // Curses are applied to enemies, so power-scaled effects (e.g. Detonation's
    // `6 * power` explosion, Gangtie Sprout's `0.1 * power` damage) must be
    // previewed against the elite enemy's stats, not the player's. Falls back
    // to the player entity if no elite is defined for the realm.
    const curseEntity = eliteEntity ?? entity;

    for (const curseName of item.factionCurses) {
      const curse = blessingMap[curseName];
      if (curse) {
        addBuff(
          {
            ...curse.buff,
            displayName: t('Curse of {name}', {
              name: t(curse.buff.displayName ?? curse.buff.name),
            }),
            colour: 'darkred',
            stacks: curse.stacks,
          },
          curseEntity,
        );

        curses.push(
          <Badge
            key={curse.buff.name}
            badgeContent={
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  width: '16px',
                  height: '16px',
                  background: 'black',
                  color: 'white',
                  borderRadius: '50%',
                  p: 0.25,
                  marginTop: '-15px',
                  marginRight: '25px'
                }}>
                <Typography
                  sx={{
                    textAlign: "center",
                    fontSize: "90%"
                  }}>
                  {curse.stacks}
                </Typography>
              </Box>
            }
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          >
            <Avatar
              src={curse.buff.icon}
              sx={{ background: 'darkred', border: '2px outset gold' }}
            />
          </Badge>,
        );
      }
    }

    if (curses.length > 0) {
      content.push(
        <>
          <Divider sx={{ my: 1 }} />
          <Typography>{t('Enemies gain')}</Typography>
          <Box
            sx={{
              display: "flex",
              ml: 2,
              gap: "10px"
            }}>
            {curses}
          </Box>
        </>,
      );
    }
  }

  content.push(
    <>
      <Divider sx={{ my: 1 }} />
      <Typography>{t('Possible Rewards')}</Typography>
      {item.hasCorePedestal && (
        <TooltipLine sx={{ ml: 2 }}>{t('The region contains a Core Pedestal')}</TooltipLine>
      )}
      {getMysticalRegionRewardPools(item, getGameFlags().flags).map((pool) => (
        <TooltipLine sx={{ ml: 2 }} key={pool.name}>
          {parseTooltipLine(t(pool.displayName ?? pool.name))}
        </TooltipLine>
      ))}
    </>,
  );

  content.push(
    <>
      <Divider sx={{ my: 1 }} />
      <Typography>{t('Reward Rarities')}</Typography>
      <Box
        sx={{
          display: "flex",
          gap: 2,
          ml: 2
        }}>
        {item.rewardRarities.map((e) => (
          <Typography
            key={e}
            style={{
              color: rarityToColour[e],
            }}
            sx={{
              fontSize: "200%",
              fontWeight: 600,
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000'
            }}>
            {rarityToTier[e]}
          </Typography>
        ))}
      </Box>
    </>,
  );

  return (
    <>
      <GameTooltipBox isAux={isAux}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column"
          }}>
          <Box sx={{
            display: "flex"
          }}>
            <Typography>{t(`${realmToName[item.realm]} (${realmToTier[item.realm]})`)}</Typography>
            <Box sx={{
              flexGrow: 1
            }} />
          </Box>
          <ItemHeaderComponent item={item} />
          {content}
          <Box
            sx={{
              display: "flex",
              mt: 1
            }}>
            <Typography>{t(rarityToName[item.rarity], {}, 'rarity')}</Typography>
            <Box sx={{
              flexGrow: 1
            }} />
            <Typography sx={{
              ml: 1
            }}>{t('Mystical Key', undefined, 'itemKind')}</Typography>
          </Box>
        </Box>
      </GameTooltipBox>
      {!isAux && buffs}
    </>
  );
};
