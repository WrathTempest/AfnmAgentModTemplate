import { Box } from '@mui/material';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { characterMap } from '../../data/characters/characters';
import type { BattleUnit, BattleUnitResult } from '../../types/battle';
import { getCharacterVisuals } from '../../util/getCharacterVisuals';
import { resolveImagePack } from '../../util/resolveImagePack';
import { t } from '../../util/translation';
import { getBattlePortraitImage } from './battlePortraitImages';

export function BattleReportUnitIcon({ unit, actor, size = 40, defeated = !unit.survived }: {
  unit: BattleUnitResult;
  actor?: BattleUnit;
  size?: number;
  defeated?: boolean;
}) {
  const { flags } = useGameFlags();
  const character = actor && characterMap[actor.definition.name];
  const portrait = character ? getCharacterVisuals(character, flags).portrait : undefined;
  const fullArt = actor ? resolveImagePack(actor.definition.image, {
    ...actor.variables, hp: actor.hp, maxhp: actor.maxhp, barrier: actor.barrier,
  }).idle : undefined;
  const frameAsCharacter = !portrait && (!!character || unit.rosterUnitId !== undefined ||
    (!!fullArt && getBattlePortraitImage(fullArt) !== fullArt));
  const source = portrait || (fullArt ? getBattlePortraitImage(fullArt) : undefined);
  return (
    <Box component="span" sx={{
      position: 'relative', display: 'inline-block', width: size, height: size, flexShrink: 0,
      border: '2px solid #cead5e', borderRadius: '50%', bgcolor: 'background.paper',
      boxShadow: '0 0 0 1px #251d10, 0 0 0 2px #ac8d46, inset 0 0 8px #000b', overflow: 'hidden',
    }}>
      {source ? <img src={source} alt="" draggable={false} style={{
        display: 'block', position: frameAsCharacter ? 'absolute' : undefined,
        top: frameAsCharacter ? '-2.5%' : undefined, left: frameAsCharacter ? '-50%' : undefined,
        width: frameAsCharacter ? '200%' : '100%', height: frameAsCharacter ? '200%' : '100%',
        objectFit: portrait || frameAsCharacter ? 'cover' : 'contain',
        objectPosition: frameAsCharacter ? 'center' : 'center bottom',
        transform: portrait || frameAsCharacter ? undefined : 'scale(1.15)', transformOrigin: 'center bottom',
        filter: defeated ? 'grayscale(1) brightness(0.55)' : undefined,
      }} /> : <Box component="span" sx={{ display: 'grid', placeItems: 'center', height: '100%' }}>{t(unit.name).slice(0, 1)}</Box>}
      {defeated && <Box component="span" sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', bgcolor: '#0006', pointerEvents: 'none' }}>
        <svg viewBox="0 0 24 24" width="50%" aria-hidden="true" style={{ color: '#eee', opacity: 0.75, filter: 'drop-shadow(0 2px 3px #000)' }}>
          <path fill="currentColor" fillRule="evenodd" d="M12 2a9 9 0 0 0-9 9v3a3 3 0 0 0 3 3h1v4h3v-3h1v3h2v-3h1v3h3v-4h1a3 3 0 0 0 3-3v-3a9 9 0 0 0-9-9ZM6 11a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0Zm7 0a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0Zm-1 2-2 3h4l-2-3Z" />
        </svg>
      </Box>}
    </Box>
  );
}
