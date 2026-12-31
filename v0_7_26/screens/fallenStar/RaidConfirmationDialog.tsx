import { z } from 'zod';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../mcp/gameFlows';
import { mechanics } from '../../mcp/gameMechanics';
import { cssVariableStyle } from '../../util/inlineStyles';
import React, { useEffect, useRef, useState } from 'react';
import { Box, Typography, Avatar } from '@mui/material';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { BuffTooltip } from '../../components/tooltip/BuffTooltip';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { CharacterRoleMenu } from './CharacterRoleMenu';
import { BuffDisplay } from './BuffDisplay';
import { getRaidEligibleCharacters } from './getRaidEligibleCharacters';
import { getPlayerCompanionProgression } from '../../util/companionProgression';
import {
  fallenStarDebuffs,
  fallenStarRaidParty,
  fallenStarRewardSplit,
  fallenStarRewardTier,
} from '../../data/tutorial/tutorialIds';
import { rarityToColour, rarityToTier, Buff } from '../../types';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { Character } from '../../types/character';
import { PlayerEntity } from '../../types';

import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { handleBeginRaid } from './raidHandler';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { useAnalytics } from '../../components/hooks/analytics/AnalyticsContext';
import { fallenStarMap } from '../../data/fallenStar/fallenStar';
import { locationMap } from '../../data/locations/locations';
import { FallenStarData } from '../../types/fallenStar';
import { getCompanionRaidBuff } from './getCompanionRaidBuff';
import { getCharacterVisuals } from '../../util/getCharacterVisuals';
import { t } from '../../util/translation';
import { GameLocation } from '../../types/location';

interface RaidConfirmationDialogProps {
  show: boolean;
  onClose: () => void;
  difficultyTier: string;
  difficultyTierIndex: number;
  slicedBuffs: Buff[];
  player: PlayerEntity;
  getLocationCharacters: (location: GameLocation) => { character: Character }[];
  currentLocation: GameLocation;
  fallenStar: FallenStarData;
}

export const RaidConfirmationDialog: React.FC<RaidConfirmationDialogProps> = ({
  show,
  onClose,
  difficultyTier,
  difficultyTierIndex,
  slicedBuffs,
  player,
  getLocationCharacters,
  currentLocation,
  fallenStar,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const playSfx = usePlaySfx();
  const dispatch = useDispatch<AppDispatch>();
  const { flags } = useGameFlags();
  const analytics = useAnalytics();
  const characters = useSelector((state: RootState) => state.characters);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const calendar = useSelector((state: RootState) => state.calendar);
  const locationData = useSelector((state: RootState) => state.location);
  const [raidParty, setRaidParty] = useState<Character[]>([]);
  const [counteringCharacters, setCounteringCharacters] = useState<Character[]>([]);
  const [characterBuffMap, setCharacterBuffMap] = useState<Record<string, number>>({});
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedCharacterName, setSelectedCharacterName] = useState<string | null>(null);
  const initializedDefaultAid = useRef(false);

  useEffect(() => {
    if (!show || initializedDefaultAid.current) return;

    initializedDefaultAid.current = true;
    const defaultAidCharacters = getRaidEligibleCharacters(
      getLocationCharacters(currentLocation),
      characters,
      getPlayerCompanionProgression(player, breakthrough).capacity,
    )
      .map(({ character }) => character)
      .filter((character) => character.fallenStarRaid?.defaultCombatAid);

    setRaidParty(defaultAidCharacters);
  }, [show, getLocationCharacters, currentLocation, characters, player, breakthrough]);

  const handleAddToRaidParty = (character: Character) => {
    setRaidParty((prev) => prev.filter((c) => c.name !== character.name));
    setCounteringCharacters((prev) => prev.filter((c) => c.name !== character.name));
    setCharacterBuffMap((prev) => {
      const newMap = { ...prev };
      delete newMap[character.name];
      return newMap;
    });
    setRaidParty((prev) => [...prev, character]);
  };

  const handleAddToCountering = (character: Character, buffIndex: number) => {
    if (character.fallenStarRaid?.canCounterBuffs === false) return;

    setRaidParty((prev) => prev.filter((c) => c.name !== character.name));
    setCounteringCharacters((prev) => prev.filter((c) => c.name !== character.name));
    setCharacterBuffMap((prev) => {
      const newMap = { ...prev };
      delete newMap[character.name];
      return newMap;
    });
    setCounteringCharacters((prev) => [...prev, character]);
    setCharacterBuffMap((prev) => ({
      ...prev,
      [character.name]: buffIndex,
    }));
  };

  const handleRemoveFromRaid = (character: Character) => {
    setRaidParty((prev) => prev.filter((c) => c.name !== character.name));
    setCounteringCharacters((prev) => prev.filter((c) => c.name !== character.name));
    setCharacterBuffMap((prev) => {
      const newMap = { ...prev };
      delete newMap[character.name];
      return newMap;
    });
  };

  if (!show) return null;

  return (
    <GameDialog
      id="raid-preparation"
      width="md"
      height="90vh"
      showBackdrop
      onClose={onClose}
      title={t('Prepare Raid')}
    >
      <GameFlowBinding flow={() => {
        const eligible = getRaidEligibleCharacters(getLocationCharacters(currentLocation), characters, getPlayerCompanionProgression(player, breakthrough).capacity).map(entry => entry.character);
        return defineGameFlow(z.object({ assignments: z.array(z.object({ character: z.string(), counterBuff: z.number().int().nonnegative().nullable() }).strict()).max(100) }).strict(), {
          name: 'prepare_fallen_star_raid',
          description: 'Assign the complete raid party in one operation. counterBuff=null provides combat aid. A numeric counterBuff assigns that character to counter one listed buff. Starting the raid remains separate.',
          priority: 0,
          state: { raidParty: raidParty.map(entry => entry.name), characterBuffMap, difficultyTier },
          options: [...eligible.map(character => ({ id: character.name, kind: 'character', canCounter: character.fallenStarRaid?.canCounterBuffs !== false })), ...slicedBuffs.map((buff, id) => ({ id, kind: 'buff', name: buff.name }))],
          optionDetails: option => typeof option.id === 'number' && slicedBuffs[option.id] ? mechanics(slicedBuffs[option.id]) : {},
          plan(input) {
            const seen = new Set<string>();
            const countered = new Set<number>();
            const party: Character[] = [];
            const counters: Character[] = [];
            const mapping: Record<string, number> = {};
            for (const assignment of input.assignments) {
              const character = eligible.find(entry => entry.name === assignment.character);
              if (!character || seen.has(character.name)) throw new Error('Character unavailable or repeated.');
              seen.add(character.name);
              if (assignment.counterBuff === null) party.push(character);
              else {
                if (character.fallenStarRaid?.canCounterBuffs === false || !slicedBuffs[assignment.counterBuff] || countered.has(assignment.counterBuff)) throw new Error('Buff cannot be countered by this assignment.');
                countered.add(assignment.counterBuff);
                counters.push(character);
                mapping[character.name] = assignment.counterBuff;
              }
            }
            return { summary: input, commit: () => {
              setRaidParty(party);
              setCounteringCharacters(counters);
              setCharacterBuffMap(mapping);
              setAnchorEl(null);
              playSfx('Confirm');
            } };
          },
        });
      }} />
      <Box
        sx={{
          p: 3,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          flexGrow: 1,
        }}
      >
        <TutorialWrapper elementId={fallenStarRewardTier}>
          <Typography
            sx={{
              fontSize: '200%',
              fontWeight: 600,
              textAlign: 'center',
              mb: 1,
            }}
          >
            {t('Raid Tier')}{' '}
            <span
              style={{
                color: rarityToColour[difficultyTier],
                textShadow:
                  '1px 1px 0px #000, -1px 1px 0px #000, 1px -1px 0px #000, -1px -1px 0px #000',
              }}
            >
              {rarityToTier[difficultyTier]}
            </span>
          </Typography>
        </TutorialWrapper>
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <TutorialWrapper elementId={fallenStarDebuffs}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              mb: 3,
              width: '100%',
            }}
          >
            <Typography
              sx={{
                fontSize: '150%',
                fontWeight: 600,
              }}
            >
              {t('Enemy Buffs')}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                gap: 2,
                mb: 2,
              }}
            >
              <BuffDisplay
                buffs={slicedBuffs}
                showCountered={true}
                player={player}
                characterBuffMap={characterBuffMap}
                breakthrough={breakthrough}
              />
            </Box>
          </Box>
        </TutorialWrapper>
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Typography
          sx={{
            fontSize: '150%',
            fontWeight: 600,
            mb: 1,
          }}
        >
          {t('Selected raid members')} ({raidParty.length + counteringCharacters.length})
        </Typography>
        <TutorialWrapper elementId={fallenStarRaidParty}>
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 2,
              overflow: 'auto',
              p: 2,
              width: '100%',
              border: '2px solid rgba(100, 100, 100, 0.5)',
              borderRadius: '5px',
            }}
          >
            {getRaidEligibleCharacters(
              getLocationCharacters(currentLocation),
              characters,
              getPlayerCompanionProgression(player, breakthrough).capacity,
            ).map((character) => {
              const isInParty = raidParty.some(
                (member) => member.name === character.character.name,
              );
              const isCountering = counteringCharacters.some(
                (member) => member.name === character.character.name,
              );
              const isSelected = isInParty || isCountering;
              const counteringBuffIndex = characterBuffMap[character.character.name];

              let followBuff = character.character.followInteraction?.buff;
              if (!followBuff) {
                followBuff = getCompanionRaidBuff(character.character, characters, flags);
              }

              if (!followBuff) {
                return null;
              }

              return (
                <GameTooltip
                  key={character.character.name}
                  provider={() => (
                    <GameTooltipBox>
                      <Typography
                        sx={{
                          fontSize: '120%',
                          fontWeight: 600,
                        }}
                      >
                        {t(character.character.displayName || character.character.name)}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: '100%',
                          mb: 1,
                        }}
                      >
                        {t('Click to choose role')}
                      </Typography>
                      {(isInParty || (!isInParty && !isCountering)) && (
                        <BuffTooltip
                          buff={{
                            ...followBuff,
                            name: t("{name}'s Aid", {
                              name: character.character.displayName ?? character.character.name,
                            }),
                            icon: getCharacterVisuals(character.character, flags).portrait,
                          }}
                          entity={getPlayerCombatEntity()}
                        />
                      )}
                      {isCountering && counteringBuffIndex !== undefined && (
                        <Box>
                          <Typography sx={{ color: 'orange', fontSize: '100%', mb: 1 }}>
                            {t('Countering: {buff}', {
                              buff: slicedBuffs[counteringBuffIndex]?.name,
                            })}
                          </Typography>
                          <BuffTooltip
                            buff={slicedBuffs[counteringBuffIndex]}
                            entity={getPlayerCombatEntity()}
                          />
                        </Box>
                      )}
                    </GameTooltipBox>
                  )}
                >
                  <Box
                    role="button"
                    tabIndex={0}
                    aria-label={t(character.character.displayName ?? character.character.name)}
                    onClick={(e) => {
                      setAnchorEl(e.currentTarget);
                      setSelectedCharacterName(character.character.name);
                      playSfx('Confirm');
                    }}
                    sx={{
                      cursor: 'pointer',
                      position: 'relative',
                      overflow: 'hidden',
                      borderRadius: '50%',
                      width: '80px',
                      height: '80px',
                      border: 'var(--afnm-raidconfirmationdialog-23-0)',
                      '&:hover': {
                        border: 'var(--afnm-raidconfirmationdialog-23-1)',
                      },
                    }}
                    style={cssVariableStyle({
                      '--afnm-raidconfirmationdialog-23-0': isInParty
                        ? '4px solid gold'
                        : isCountering
                          ? '4px solid orange'
                          : '4px solid gray',
                      '--afnm-raidconfirmationdialog-23-1': isInParty
                        ? '4px solid #ffd700'
                        : isCountering
                          ? '4px solid #ffaa00'
                          : '4px solid #aaaaaa',
                      outline: isSelected ? '2px solid black' : undefined,
                    })}
                  >
                    <Avatar
                      src={getCharacterVisuals(character.character, flags).portrait}
                      sx={{
                        width: '100%',
                        height: '100%',
                      }}
                      style={{
                        opacity: isSelected ? 1 : 0.7,
                      }}
                    />
                    {isInParty && (
                      <Box
                        sx={{
                          position: 'absolute',
                          bottom: 0,
                          right: 0,
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          backgroundColor: 'gold',
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          border: '1px solid black',
                          outline: '1px solid black',
                        }}
                      >
                        <Typography
                          sx={{
                            fontWeight: 'bold',
                            fontSize: '16px',
                          }}
                        >
                          ✓
                        </Typography>
                      </Box>
                    )}
                    {isCountering && (
                      <Box
                        sx={{
                          position: 'absolute',
                          bottom: 0,
                          right: 0,
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          backgroundColor: 'orange',
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          border: '1px solid black',
                          outline: '1px solid black',
                        }}
                      >
                        <Typography
                          sx={{
                            color: 'white',
                            fontWeight: 'bold',
                            fontSize: '16px',
                          }}
                        >
                          ⚡
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </GameTooltip>
              );
            })}
          </Box>
        </TutorialWrapper>

        <CharacterRoleMenu
          anchorEl={anchorEl}
          selectedCharacterName={selectedCharacterName}
          raidParty={raidParty}
          counteringCharacters={counteringCharacters}
          slicedBuffs={slicedBuffs}
          characterBuffMap={characterBuffMap}
          getLocationCharacters={getLocationCharacters}
          currentLocation={currentLocation}
          onClose={() => setAnchorEl(null)}
          onAddToRaidParty={handleAddToRaidParty}
          onAddToCountering={handleAddToCountering}
          onRemoveFromRaid={handleRemoveFromRaid}
        />

        {(raidParty.length > 0 || counteringCharacters.length > 0) && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              mt: 2,
              p: 2,
              width: '100%',
              border: '2px solid rgba(100, 100, 100, 0.5)',
              borderRadius: '5px',
              backgroundColor: 'rgba(30, 30, 30, 0.3)',
            }}
          >
            {raidParty.length > 0 && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  mb: counteringCharacters.length > 0 ? 1 : 0,
                }}
              >
                <Typography sx={{ color: 'gold', fontSize: '110%', mr: 1 }}>
                  {t('Combat Aid ({count})', { count: raidParty.length })}:
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    gap: 1,
                  }}
                >
                  {raidParty.map((char) => (
                    <Avatar
                      key={char.name}
                      src={getCharacterVisuals(char, flags).portrait}
                      sx={{
                        width: '30px',
                        height: '30px',
                        border: '1px solid gold',
                      }}
                    />
                  ))}
                </Box>
              </Box>
            )}
            {counteringCharacters.length > 0 && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <Typography sx={{ color: 'orange', fontSize: '110%', mr: 1 }}>
                  {t('Countering Buffs ({count})', {
                    count: counteringCharacters.length,
                  })}
                  :
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    gap: 1,
                  }}
                >
                  {counteringCharacters.map((char) => (
                    <Avatar
                      key={char.name}
                      src={getCharacterVisuals(char, flags).portrait}
                      sx={{
                        width: '30px',
                        height: '30px',
                        border: '1px solid orange',
                      }}
                    />
                  ))}
                </Box>
              </Box>
            )}
          </Box>
        )}
        <TutorialWrapper elementId={fallenStarRewardSplit}>
          <Box
            sx={{
              width: '100%',
              mt: 1,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                mb: 3,
                p: 2,
                width: '100%',
                border: '2px solid rgba(100, 100, 100, 0.5)',
                borderRadius: '5px',
                backgroundColor: 'rgba(30, 30, 30, 0.5)',
              }}
            >
              <Typography
                sx={{
                  fontSize: '140%',
                  fontWeight: 500,
                }}
              >
                {t('Your Loot Share: {percent}%', {
                  percent: Math.floor(
                    100 /
                      (raidParty.filter(
                        (character) => character.fallenStarRaid?.takesLootShare !== false,
                      ).length +
                        counteringCharacters.length +
                        1),
                  ),
                })}
              </Typography>
            </Box>
          </Box>
        </TutorialWrapper>
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Box
          sx={{
            display: 'flex',
            gap: 3,
            mt: 2,
          }}
        >
          <GameButton
            keybinding="Enter"
            fancyBorder
            onClick={() => {
              const currentStar = fallenStarMap[fallenStar.chosenStar];
              const currentLocationDef = locationMap[locationData.current];

              handleBeginRaid({
                raidParty,
                counteringCharacters,
                characterBuffMap,
                fallenStar,
                currentStar,
                slicedBuffs,
                difficultyTier,
                difficultyTierIndex,
                player,
                currentLocationDef,
                characters,
                breakthrough,
                flags,
                calendar,
                dispatch,
                analytics,
              });

              onClose();
              playSfx('Confirm');
            }}
            sx={{
              fontSize: '150%',
              px: 4,
            }}
            disabled={player.injured}
          >
            {player.injured ? t('Begin Raid (Injured)') : t('Begin Raid (1 day)')}
          </GameButton>
        </Box>
      </Box>
    </GameDialog>
  );
};
