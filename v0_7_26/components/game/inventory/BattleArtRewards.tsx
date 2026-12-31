import { Box, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store';
import type { BattleArt } from '../../../types/battleArt';
import { getPlayerBattleUnit } from '../../../battle/playerProgression';
import { previewBattleUnit } from '../../../battle/preview';
import { BattleArtIcon } from '../../../screens/battles/BattleArtIcon';
import { BattleArtTooltip } from '../../../screens/battles/BattleArtTooltip';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { t } from '../../../util/translation';

export function BattleArtRewards({ arts }: { arts: BattleArt[] }) {
  const player = useSelector((state: RootState) => state.player.player);
  const battles = useSelector((state: RootState) => state.battles);
  const flags = useSelector((state: RootState) => state.gameData.flags);
  const entry = getPlayerBattleUnit(player, battles, flags ?? {});
  const unit = previewBattleUnit(0, entry.unit, 'ally', { x: 0, y: 0 }, entry.id);
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
      <Typography sx={{ fontSize: '150%', textAlign: 'center' }}>
        {t('Unveiled {count} [[{count} | 1 : Battle Art | Battle Arts]]', {
          count: arts.length,
        })}
      </Typography>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '10px',
          maxWidth: '400px',
        }}
      >
        {arts.map((art) => (
          <GameTooltip
            key={art.name}
            provider={() => <BattleArtTooltip art={art} unit={unit} />}
          >
            <Box component="span" tabIndex={0} aria-label={t(art.displayName ?? art.name)}>
              <BattleArtIcon type={art.type} icon={art.icon} school={art.school} size={64} />
            </Box>
          </GameTooltip>
        ))}
      </Box>
    </Box>
  );
}
