import React, { useMemo } from 'react';
import { Box } from '@mui/material';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { BuffIcon } from '../../components/game/BuffIcon';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { TOURNAMENT_PILL_ORDER, TOURNAMENT_PILLS } from '../../data/tournament/tournamentPills';
import { useTournamentConfig } from './useTournament';
import { TournamentPillIcon } from './TournamentPillIcon';
import { Nameplate } from './Nameplate';
import { t } from '../../util/translation';

/**
 * The buffs shown in the fight bar: the tournament's own rule buff (the participant buff
 * from the config, e.g. the school restriction) on the left, then every pill the player has
 * taken so far. Combat pills render through the shared BuffIcon and crafting pills through
 * their crafting-buff counterpart, so each reads like what it will actually do. Nothing
 * renders until there is at least one to show.
 */
export const TournamentBoostRow: React.FC = () => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const pillStacks = useSelector((state: RootState) => state.tournament.tournamentBuffs?.['player']);
  const config = useTournamentConfig();
  const participantBuffs = config?.participantBuffs;

  const takenPills = useMemo(
    () =>
      TOURNAMENT_PILL_ORDER.filter(
        (id) => TOURNAMENT_PILLS[id].effect.kind !== 'recover' && (pillStacks?.[id] ?? 0) > 0,
      ),
    [pillStacks],
  );
  // Ensure a display stack count so the shared BuffIcon badge renders cleanly.
  const tournamentBuffs = useMemo(
    () => (participantBuffs ?? []).map((b) => ({ ...b, stacks: b.stacks || 1 })),
    [participantBuffs],
  );
  const entity = getPlayerCombatEntity();

  if (tournamentBuffs.length === 0 && takenPills.length === 0) return null;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1 }}>
      <Nameplate title={t('Buffs')} width={150} height={32} />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {tournamentBuffs.map((buff, i) => (
          <BuffIcon key={`rule-${buff.name}-${i}`} buff={buff} entity={entity} size={38} />
        ))}
        {tournamentBuffs.length > 0 && takenPills.length > 0 && (
          <Box
            sx={{
              alignSelf: 'stretch',
              width: '2px',
              my: 0.75,
              mx: 0.5,
              background: 'rgba(220,180,100,0.4)',
            }}
          />
        )}
        {takenPills.map((id) => (
          <TournamentPillIcon
            key={id}
            pill={id}
            stacks={pillStacks?.[id] ?? 0}
            size={38}
          />
        ))}
      </Box>
    </Box>
  );
};
