import { Typography, Box, Avatar } from '@mui/material';
import { Check } from '@mui/icons-material';
import React from 'react';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { buildingTypeIcon } from '../../data/locations/buildingTypeIcon';
import { guildMap } from '../../data/guilds/guilds';
import { buildingBorderColors } from '../location/buildingBorderColors';
import { huaTongSpokenTo } from '../../data/quests/questFlags';
import { getHerbFieldPreview } from '../../util/getHerbFieldPreview';
import { isBuildingVisible } from '../../util/isBuildingVisible';
import { getMineConfig } from '../../data/mine/mineConfigs';
import { buildingTypeToName, GameLocation, LocationBuilding } from '../../types';
import { t, tr } from '../../util/translation';
import type { RootState } from '../../store';
import { useSelector } from 'react-redux';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { BuffTooltip } from '../../components/tooltip/BuffTooltip';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { getAltarRewardText } from '../compressionAltar/getAltarRewardText';
import { getResearchPreview } from '../research/researchUtils';
import { researchSpeedMultiplier } from '../../data/research/researchConfig';

interface LocationBuildingsPreviewProps {
  location: GameLocation;
  flags: Record<string, number>;
  herbField: RootState['herbField'];
}

const getBuildingName = (building: LocationBuilding): string => {
  switch (building.kind) {
    case 'custom':
      return t(building.displayName ?? building.name);
    case 'house':
      return t(building.houseDef.name);
    case 'library':
      return t(building.title);
    case 'market':
      return t(building.displayName ?? buildingTypeToName.market);
    case 'guild':
      return t(guildMap[building.guild].displayName ?? guildMap[building.guild].name);
    case 'modBuilding':
      return t(building.displayName ?? building.name);
    case 'mine': {
      const mineName = getMineConfig(building.mineId)?.locationName ?? buildingTypeToName.mine;
      return t(mineName);
    }
    default:
      return t(buildingTypeToName[building.kind]);
  }
};

const getBuildingIcon = (building: LocationBuilding): string => {
  switch (building.kind) {
    case 'custom':
      return building.icon;
    case 'guild':
      return guildMap[building.guild].icon;
    case 'modBuilding':
      return building.icon;
    default:
      return buildingTypeIcon[building.kind];
  }
};

export const LocationBuildingsPreview: React.FC<LocationBuildingsPreviewProps> = ({
  location,
  flags,
  herbField,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const research = useSelector((state: RootState) => state.research);

  // The vault's queue is global rather than per-location, so every location
  // holding a research building reports the same state.
  const researchPreview = getResearchPreview(
    research.queue,
    researchSpeedMultiplier(research.glyphs.length),
  );

  if (!location.buildings) {
    return null;
  }

  const valid = location.buildings
    .filter((e) => isBuildingVisible(e, flags))
    .sort((a, b) => a.kind.localeCompare(b.kind));
  const herbFieldPreview =
    flags[huaTongSpokenTo] && valid.some((building) => building.kind === 'herbField')
      ? getHerbFieldPreview(herbField.locations[location.name])
      : undefined;

  const buildingIcons = (
    <Box
      aria-hidden="true"
      sx={{
        display: 'flex',
        flexWrap: 'wrap-reverse',
        width: '100%',
        justifyContent: 'center',
        gap: '10px',
        px: 10,
        '& .MuiAvatar-root': { width: 48, height: 48 },
      }}
    >
      {valid.map((e) => {
        if (e.kind === 'altar') {
          const altarBuff = e.buff;
          const altarReward = e.breakthroughReward;
          const beatenAltars = breakthrough.coreFormation?.beatenAltars ?? [];
          const isThisAltarBeaten = beatenAltars.includes(location.name);

          const tooltipContent = isThisAltarBeaten ? (
            <GameTooltipBox>
              <TooltipLine>{t('Altar (Complete)')}</TooltipLine>
              <TooltipLine>{t('This altar has been fully completed.')}</TooltipLine>
            </GameTooltipBox>
          ) : (
            <GameTooltipBox>
              <>
                <Typography
                  sx={{
                    fontSize: '200%',
                    fontWeight: 600,
                  }}
                >
                  {t('Compression Altar', {}, 'building')}
                </Typography>
                <TooltipLine>
                  {parseTooltipLine(
                    t('The altar has: <name>{buff}</name>', {
                      buff: altarBuff.displayName ?? altarBuff.name,
                    }),
                  )}
                </TooltipLine>
                {altarReward != undefined && (
                  <TooltipLine>
                    {parseTooltipLine(
                      t('The altar grants: <name>{buff}</name>', {
                        buff: getAltarRewardText(altarReward),
                      }),
                    )}
                  </TooltipLine>
                )}
                <BuffTooltip
                  buff={{
                    ...altarBuff,
                    stacks: (breakthrough.coreFormation?.compressions ?? 0) + 1,
                  }}
                  additionalTooltip={tr(
                    'This is a buff carried by the <name>Unformed Core</name> when you compress your core at this altar',
                  )}
                  entity={getPlayerCombatEntity()}
                />
              </>
            </GameTooltipBox>
          );

          return (
            <Box
              sx={{
                position: 'relative',
              }}
            >
              <GameTooltip provider={() => tooltipContent}>
                <Avatar
                  src={getBuildingIcon(e)}
                  sx={{
                    width: 48,
                    height: 48,
                    background: 'rgb(30,30,30)',
                    border: `2px solid ${buildingBorderColors.altar}`,
                    p: '5px',
                    boxSizing: 'border-box',
                    '& img': { objectFit: 'contain' },
                  }}
                />
              </GameTooltip>
              {isThisAltarBeaten && (
                <Check
                  sx={{
                    pointerEvents: 'none',
                    color: 'lime',
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    stroke: 'black',
                    strokeWidth: 0.5,
                    transform: 'translate(-50%, -50%) scale(2)',
                  }}
                />
              )}
            </Box>
          );
        } else if (e.kind === 'herbField') {
          const harvestableCount = herbFieldPreview?.harvestableCount ?? 0;

          return (
            <Box
              sx={{
                position: 'relative',
              }}
            >
              <GameTooltip
                provider={() => (
                  <GameTooltipBox>
                    <TooltipLine>{getBuildingName(e)}</TooltipLine>
                    {harvestableCount > 0 && (
                      <TooltipLine>
                        {t('{count} ready', {
                          count: Math.floor(harvestableCount),
                        })}
                      </TooltipLine>
                    )}
                  </GameTooltipBox>
                )}
              >
                <Avatar
                  src={getBuildingIcon(e)}
                  sx={{
                    width: 48,
                    height: 48,
                    background: 'rgb(30,30,30)',
                    border: `2px solid ${buildingBorderColors.herbField}`,
                    p: '5px',
                    boxSizing: 'border-box',
                    '& img': { objectFit: 'contain' },
                  }}
                />
              </GameTooltip>
              {harvestableCount > 0 && (
                <Box
                  component="span"
                  aria-hidden="true"
                  sx={{
                    position: 'absolute',
                    top: -8,
                    right: -8,
                    minWidth: 24,
                    height: 24,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxSizing: 'border-box',
                    px: '4px',
                    borderRadius: '999px',
                    border: '2px solid #3b260b',
                    backgroundColor: '#ffd54f',
                    color: '#241608',
                    fontSize: '14px',
                    fontWeight: 700,
                    lineHeight: 1,
                    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.75)',
                  }}
                >
                  {Math.floor(harvestableCount)}
                </Box>
              )}
            </Box>
          );
        } else {
          return (
            <Box
              sx={{
                position: 'relative',
              }}
            >
              <GameTooltip
                provider={() => (
                  <GameTooltipBox>
                    <TooltipLine>{getBuildingName(e)}</TooltipLine>
                  </GameTooltipBox>
                )}
              >
                <Avatar
                  src={getBuildingIcon(e)}
                  sx={{
                    width: 48,
                    height: 48,
                    background: 'rgb(30,30,30)',
                    border: `2px solid ${buildingBorderColors[e.kind === 'custom' ? (e.borderKind ?? e.kind) : e.kind]}`,
                    p: '5px',
                    boxSizing: 'border-box',
                    '& img': { objectFit: 'contain' },
                  }}
                />
              </GameTooltip>
            </Box>
          );
        }
      })}
    </Box>
  );

  // Every building that reports a status writes one line here. They share a
  // single stacked column, so a location with several of them (an altar and a
  // research vault, say) reads as a list instead of printing them all on top of
  // one another at the same offset.
  const statusLines: React.ReactNode[] = [];

  if (herbFieldPreview) {
    const { harvestableCount, daysRemaining, hasActiveCrops } = herbFieldPreview;

    if (daysRemaining > 0) {
      statusLines.push(
        <span key="herbField-days">
          {t('{days} [[{days} | 1 : day | days]]', {
            days: Math.floor(daysRemaining),
          })}
        </span>,
      );
    } else if (harvestableCount === 0 && !hasActiveCrops) {
      statusLines.push(
        <span key="herbField-empty" style={{ color: 'red' }}>
          {t('empty')}
        </span>,
      );
    }
  }

  const hasAltar = location.buildings?.some(
    (b) => b.kind === 'altar' && isBuildingVisible(b, flags),
  );
  if (hasAltar) {
    const beatenAltars = breakthrough.coreFormation?.beatenAltars ?? [];
    const isThisAltarBeaten = beatenAltars.includes(location.name);

    // A beaten altar is spent for good; only unbeaten altars show the marker.
    if (!isThisAltarBeaten) {
      statusLines.push(
        <span key="altar" style={{ color: '#90EE90' }}>
          {t('Altar Ready')}
        </span>,
      );
    }
  }

  const hasResearch = location.buildings?.some(
    (b) => b.kind === 'research' && isBuildingVisible(b, flags),
  );
  if (hasResearch && (researchPreview.readyCount > 0 || researchPreview.hasQueue)) {
    statusLines.push(
      <React.Fragment key="research">
        {researchPreview.readyCount > 0 && (
          <span style={{ color: '#FFD700' }}>
            {t('{count} uncovered', { count: researchPreview.readyCount })}
          </span>
        )}
        {researchPreview.readyCount > 0 && researchPreview.daysRemaining > 0 && <span>, </span>}
        {researchPreview.daysRemaining > 0 && (
          <span>
            {t('{days} [[{days} | 1 : day | days]]', {
              days: researchPreview.daysRemaining,
            })}
          </span>
        )}
      </React.Fragment>,
    );
  }

  // Status lines and the icon row share one bottom-anchored column, so however
  // many buildings report a status they stack above the icons rather than being
  // laid over them by a fixed offset.
  return (
    <Box
      sx={{
        position: 'absolute',
        top: '88%',
        left: '50%',
        width: '500px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        transform: 'translate3d(-50%, -100%, 0)',
        zIndex: 2,
      }}
    >
      {statusLines.map((line, i) => (
        <Typography
          key={i}
          sx={{
            color: 'white',
            textAlign: 'center',
            fontSize: '300%',
            fontWeight: 600,
            fontFamily: 'fancyFont',
            whiteSpace: 'nowrap',
            lineHeight: 1.1,
            pointerEvents: 'none',

            textShadow:
              '2px 2px 0px #000, -2px 2px 0px #000, 2px -2px 0px #000, -2px -2px 0px #000',
          }}
        >
          {line}
        </Typography>
      ))}
      {buildingIcons}
    </Box>
  );
};
