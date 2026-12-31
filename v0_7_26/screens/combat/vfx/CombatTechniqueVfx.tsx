import { useContext, useEffect, useRef } from 'react';
import { CombatContext } from '../../../components/contexts/combat/combatContext';
import { VfxContext } from '../../../components/contexts/vfx/vfxContext';
import { SfxManagerContext } from '../../../components/audio/AudioManagerContext';
import {
  playTechniqueSound,
  playTechniqueVisual,
  type CombatTechniqueVfxProps,
} from './useQueuedTechniqueVfx';

export function CombatTechniqueVfx(props: CombatTechniqueVfxProps) {
  const { quality, accessibilityMode } = useContext(VfxContext);
  const { speedMult } = useContext(CombatContext);
  const { playSfx, playSfxSequence } = useContext(SfxManagerContext);
  const snapshot = useRef({
    ...props,
    speedMult,
    quality,
    accessibilityMode,
    started: performance.now(),
  });
  useEffect(
    () =>
      playTechniqueSound(snapshot.current, { playSfx, playSfxSequence }, snapshot.current.started),
    [props.seed, playSfx, playSfxSequence],
  );
  useEffect(
    () =>
      playTechniqueVisual(
        { ...snapshot.current, quality, accessibilityMode },
        snapshot.current.started,
      ),
    [props.seed, quality, accessibilityMode],
  );
  return null;
}
