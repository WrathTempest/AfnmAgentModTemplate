import { z } from 'zod';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../mcp/gameFlows';
import { mechanics } from '../../mcp/gameMechanics';
import { hasSectRaidRank } from '../../battle/playerProgression';
import { battleInstructionStarted } from '../../battle/progressionFlags';
import type { Translatable } from '../../types/translatable';
import { useState } from 'react';
import { Box, Divider, Typography } from '@mui/material';
import { AddOutlined, CheckRounded, LockOutlined } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { techniqueElements } from '../../types/element';
import type { BattleArtType, BattleSchool } from '../../types/battleArt';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { questHighlightSx } from '../../components/game/questHighlightSx';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { battleTutorialTargets } from '../../data/tutorial/sectBattleTutorial';
import { battleArtMap } from '../../data/battleArts/battleArts';
import {
  compatiblePlayerArt,
  getPlayerBattleUnit,
  playerKnownBattleArts,
} from '../../battle/playerProgression';
import { equipPlayerBattleArt } from '../../battle/progressionCommands';
import { previewBattleUnit } from '../../battle/preview';
import { BattleArtTooltip } from './BattleArtTooltip';
import { BattleArtIcon } from './BattleArtIcon';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { t, tr } from '../../util/translation';

const schoolOrder: (BattleSchool | 'none')[] = [
  ...techniqueElements.filter((school) => school !== 'none'),
  'enlightenment',
  'illusion',
  'fate',
  'none',
];

const slots: { slot: BattleArtType; label: Translatable; target: string }[] = [
  { slot: 'martial', label: 'Martial', target: battleTutorialTargets.martial },
  {
    slot: 'special',
    label: tr('Special', undefined, 'battleArtType'),
    target: battleTutorialTargets.special,
  },
  {
    slot: 'utility',
    label: tr('Utility', undefined, 'battleArtType'),
    target: battleTutorialTargets.utility,
  },
  { slot: 'lifesaving', label: 'Lifesaving', target: 'battle-art-lifesaving' },
  { slot: 'finisher', label: 'Finisher', target: 'battle-art-finisher' },
];

export function PlayerBattleArts({
  highlightPreparation = false,
}: {
  highlightPreparation?: boolean;
}) {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);
  const battles = useSelector((state: RootState) => state.battles);
  const flags = useSelector((state: RootState) => state.gameData.flags ?? {});
  const entry = getPlayerBattleUnit(player, battles, flags);
  const unit = previewBattleUnit(0, entry.unit, 'ally', { x: 0, y: 0 }, entry.id);
  const rank = useSelector((state: RootState) => state.sect.rank);
  const busy = !!battles.active;
  const martialSelected =
    entry.knownArts.includes(entry.unit.arts.martial.name) &&
    battles.playerArts?.martial === entry.unit.arts.martial.name;
  const [activeSlot, setActiveSlot] = useState<BattleArtType>(
    martialSelected && !entry.unit.arts.special ? 'special' : 'martial',
  );
  const selectedLabel = slots.find(({ slot }) => slot === activeSlot)?.label ?? '';
  const equipped =
    activeSlot === 'martial' && !martialSelected ? undefined : entry.unit.arts[activeSlot];
  const requiresMartial = activeSlot === 'special' || activeSlot === 'finisher';
  const choices = playerKnownBattleArts(battles, flags)
    .map((name) => battleArtMap[name])
    .filter((art) => art?.type === activeSlot)
    .sort((a, b) => schoolOrder.indexOf(a.school) - schoolOrder.indexOf(b.school));

  return (
    <Box sx={{ p: 2, minHeight: 0, display: 'flex', flexDirection: 'column', flex: 1 }}>
      <GameFlowBinding flow={() => defineGameFlow(
        z.object({ arts: z.array(z.object({ slot: z.enum(['martial', 'special', 'utility', 'lifesaving', 'finisher']), name: z.string() }).strict()).min(1).max(5) }).strict(),
        {
          name: 'configure_battle_arts',
          description: 'Equip several learned battle arts in one validated action. Unspecified slots retain their arts. School compatibility is advice, as in normal play.',
          priority: 0,
          state: { busy, current: battles.playerArts, unlockedSlots: entry.unlockedSlots },
          options: playerKnownBattleArts(battles, flags).map(name => ({ id: name, slot: battleArtMap[name].type, school: battleArtMap[name].school })),
          optionDetails: option => typeof option.id === 'string' ? mechanics(battleArtMap[option.id]) : {},
          plan(input) {
            if (busy || !hasSectRaidRank(rank) || !flags[battleInstructionStarted]) throw new Error('Battle art editing unavailable.');
            const seen = new Set<string>();
            const known = playerKnownBattleArts(battles, flags);
            for (const art of input.arts) {
              if (seen.has(art.slot) || !entry.unlockedSlots.includes(art.slot) || !known.includes(art.name) || battleArtMap[art.name]?.type !== art.slot) throw new Error('Repeated slot, locked slot or unknown art.');
              seen.add(art.slot);
            }
            return { summary: input, commit: () => {
              for (const art of input.arts) dispatch(equipPlayerBattleArt(art.slot, art.name));
              playSfx('Select');
            } };
          },
        },
      )} />
      <Box
        component="section"
        aria-label={t('Your battle loadout')}
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 2,
          flexShrink: 0,
        }}
      >
        {slots.map(({ slot, label, target }) => {
          const unlocked = entry.unlockedSlots.includes(slot);
          const art = slot === 'martial' && !martialSelected ? undefined : entry.unit.arts[slot];
          const highlighted =
            highlightPreparation &&
            ((slot === 'martial' && !martialSelected) ||
              (slot === 'special' && martialSelected && !art));
          const button = (
            <Box
              component="button"
              type="button"
              aria-label={t(label)}
              aria-pressed={activeSlot === slot}
              disabled={!unlocked}
              onClick={() => {
                setActiveSlot(slot);
                playSfx('ChangeTab');
              }}
              onMouseEnter={() => playSfx('Hover')}
              sx={[
                {
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 0.75,
                  width: 104,
                  p: 0.75,
                  border: 0,
                  borderRadius: 1,
                  background: 'none',
                  color: 'text.primary',
                  font: 'inherit',
                  cursor: 'pointer',
                  '&:hover [data-art-type]': { filter: 'brightness(1.15)' },
                  '&:disabled': { cursor: 'default', opacity: 0.5 },
                },
                highlighted && questHighlightSx,
              ]}
            >
              <Typography component="span" sx={{ fontSize: '95%' }}>
                {t(label)}
              </Typography>
              <Box
                component="span"
                sx={{
                  position: 'relative',
                  display: 'inline-flex',
                  outline: unlocked && activeSlot === slot ? '2px solid #d4af37' : undefined,
                  outlineOffset: 3,
                }}
              >
                <BattleArtIcon
                  type={slot}
                  icon={art?.icon}
                  school={art?.school}
                  size={75}
                  unavailable={!art || !unlocked}
                />
                {unlocked && !art && (
                  <AddOutlined
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      m: 'auto',
                      color: '#b6a078',
                      fontSize: 32,
                      pointerEvents: 'none',
                    }}
                  />
                )}
                {!unlocked && (
                  <LockOutlined
                    sx={{ position: 'absolute', inset: 0, m: 'auto', color: '#b6a078' }}
                  />
                )}
              </Box>
            </Box>
          );
          return (
            <TutorialWrapper key={slot} elementId={target}>
              {art ? (
                <GameTooltip provider={() => <BattleArtTooltip art={art} unit={unit} />}>
                  <span style={{ display: 'block' }}>{button}</span>
                </GameTooltip>
              ) : !unlocked ? (
                <GameTooltip
                  provider={() => (
                    <GameTooltipBox>
                      <TooltipLine>
                        {t('Complete {quest} to unlock this slot.', {
                          quest: t(
                            slot === 'lifesaving' ? 'Bring Them Home' : 'The Decisive Moment',
                            undefined,
                            'quest',
                          ),
                        })}
                      </TooltipLine>
                    </GameTooltipBox>
                  )}
                >
                  <span style={{ display: 'block' }}>{button}</span>
                </GameTooltip>
              ) : (
                button
              )}
            </TutorialWrapper>
          );
        })}
      </Box>
      <Box sx={{ pt: 2, pb: 1, flexShrink: 0 }}>
        <Divider />
      </Box>
      <Box
        component="section"
        aria-label={t('Available battle arts')}
        sx={{ overflowY: 'auto', minHeight: 0, flex: 1 }}
      >
        {choices.length > 0 ? (
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignContent: 'flex-start',
              gap: 2,
              p: 2,
            }}
          >
            {choices.map((art) => {
              const selected = equipped?.name === art.name;
              const compatible =
                activeSlot === 'martial'
                  ? !!entry.unit.arts.special && compatiblePlayerArt(entry.unit.arts.special, art)
                  : requiresMartial &&
                    martialSelected &&
                    compatiblePlayerArt(art, entry.unit.arts.martial);
              return (
                <GameTooltip
                  key={art.name}
                  provider={() => <BattleArtTooltip art={art} unit={unit} />}
                >
                  <span style={{ display: 'inline-flex' }}>
                    <Box
                      component="button"
                      type="button"
                      aria-pressed={selected}
                      aria-label={t('Equip {art}', { art: t(art.displayName ?? art.name) })}
                      aria-description={
                        requiresMartial
                          ? t(
                              compatible
                                ? 'Compatible with your Martial.'
                                : 'Not compatible with your Martial.',
                            )
                          : undefined
                      }
                      disabled={busy}
                      onMouseEnter={() => playSfx('Hover')}
                      onClick={() => {
                        if (!dispatch(equipPlayerBattleArt(activeSlot, art.name))) return;
                        playSfx('SelectStance');
                        if (
                          activeSlot === 'martial' &&
                          (!entry.unit.arts.special ||
                            !compatiblePlayerArt(entry.unit.arts.special, art))
                        )
                          setActiveSlot('special');
                      }}
                      sx={{
                        display: 'inline-flex',
                        position: 'relative',
                        p: 0,
                        border: 0,
                        background: 'none',
                        cursor: 'pointer',
                        lineHeight: 0,
                        outline: selected
                          ? '3px solid #ffd45c'
                          : compatible
                            ? '3px solid #9cff63'
                            : undefined,
                        boxShadow: selected
                          ? '0 0 4px 1px #ffd45c, 0 0 12px 2px #d4af3799'
                          : compatible
                            ? '0 0 4px 2px #9cff63, 0 0 14px 3px #71e83cbb'
                            : undefined,
                        outlineOffset: 2,
                        '&:hover': { filter: 'brightness(1.15)' },
                        '&:disabled': { cursor: 'default', opacity: 0.5 },
                      }}
                    >
                      <BattleArtIcon
                        type={activeSlot}
                        icon={art.icon}
                        school={art.school}
                        size={75}
                      />
                      {selected && (
                        <CheckRounded
                          sx={{
                            position: 'absolute',
                            right: -3,
                            bottom: -3,
                            fontSize: 20,
                            p: '1px',
                            color: '#ffd45c',
                            backgroundColor: '#17130c',
                            border: '1px solid #ffd45c',
                            borderRadius: '50%',
                            pointerEvents: 'none',
                          }}
                        />
                      )}
                    </Box>
                  </span>
                </GameTooltip>
              );
            })}
          </Box>
        ) : (
          <Box sx={{ p: 2 }}>
            <Typography sx={{ mb: 1 }}>
              {t('No {slot} arts learned.', { slot: t(selectedLabel) })}
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}
