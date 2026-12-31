import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import type { Item } from '../../types/item';
import { t } from '../../util/translation';
import { GameButton } from '../mui/GameButton';
import { useKeybinding } from '../hooks/keybinding/useKeybinding';
import { usePlaySfx } from '../audio/usePlaySfx';
import { useRewardAnimationSpeed } from '../contexts/gameSettings/useRewardAnimationSpeed';
import { RelicAppraisalCanvas } from './RelicAppraisalCanvas';
import {
  APPRAISAL_CHARGE_MS,
  APPRAISAL_HOLD_MS,
  APPRAISAL_FADE_MS,
  APPRAISAL_VISIBLE_LIMIT,
  appraisalDelay,
  appraisalRevealEnd,
} from './relicAppraisalShader';
import './RelicIdentificationBurst.css';

interface RelicIdentificationBurstProps {
  pairs: { shard: Item; drop: Item }[];
  onRevealStart: () => boolean;
  onCollectStart: () => void;
  onComplete: () => void;
  onCancel: () => void;
}

export const RelicIdentificationBurst = ({
  pairs,
  onRevealStart,
  onCollectStart,
  onComplete,
  onCancel,
}: RelicIdentificationBurstProps) => {
  const [startedAt, setStartedAt] = useState<number>();
  const [phase, setPhase] = useState<'charging' | 'revealing' | 'holding' | 'leaving'>('charging');
  const reducedMotion = useReducedMotion();
  const playSfx = usePlaySfx();
  const animationSpeed = useRewardAnimationSpeed();
  const finished = useRef(false);
  const callbacks = useRef({ onRevealStart, onCollectStart, onComplete, onCancel, playSfx });
  callbacks.current = { onRevealStart, onCollectStart, onComplete, onCancel, playSfx };
  const visibleCount = Math.min(pairs.length, APPRAISAL_VISIBLE_LIMIT);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    if (callbacks.current.onRevealStart()) {
      callbacks.current.onCollectStart();
      callbacks.current.onComplete();
    }
  }, []);
  const cancel = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    callbacks.current.onCancel();
  }, []);
  const ready = useCallback(() => setStartedAt(performance.now()), []);
  useKeybinding(2, { Escape: phase === 'charging' ? cancel : finish, Enter: finish });

  useEffect(() => {
    if (!reducedMotion) return;
    const timer = setTimeout(finish, 0);
    return () => clearTimeout(timer);
  }, [reducedMotion, finish]);

  useEffect(() => {
    if (startedAt === undefined || reducedMotion) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const schedule = (at: number, action: () => void) => {
      timers.push(
        setTimeout(
          () => {
            if (!finished.current) action();
          },
          Math.max(0, startedAt + at - performance.now()),
        ),
      );
    };
    schedule(APPRAISAL_CHARGE_MS * animationSpeed, () => {
      if (!callbacks.current.onRevealStart()) {
        finished.current = true;
        return;
      }
      setPhase('revealing');
      callbacks.current.playSfx('MasteryUnveil');
    });
    // Keep large batches from stacking dozens of simultaneous sound effects.
    for (let index = 1; index < Math.min(visibleCount, 4); index++) {
      schedule(
        (APPRAISAL_CHARGE_MS + appraisalDelay(index, Math.min(visibleCount, 4))) * animationSpeed,
        () => callbacks.current.playSfx('MasteryUnveil'),
      );
    }
    const revealedAt = appraisalRevealEnd(visibleCount);
    schedule(revealedAt * animationSpeed, () => setPhase('holding'));
    schedule((revealedAt + APPRAISAL_HOLD_MS) * animationSpeed, () => setPhase('leaving'));
    schedule((revealedAt + APPRAISAL_HOLD_MS + APPRAISAL_FADE_MS) * animationSpeed, finish);
    return () => timers.forEach(clearTimeout);
  }, [startedAt, reducedMotion, visibleCount, finish, animationSpeed]);

  return (
    <div
      className={`relic-appraisal${phase === 'leaving' ? ' is-leaving' : ''}`}
      style={{ transitionDuration: `${APPRAISAL_FADE_MS * animationSpeed}ms` }}
      role="dialog"
      aria-modal="true"
      aria-label={t('Identifying relics')}
      onClick={finish}
    >
      {!reducedMotion && (
        <RelicAppraisalCanvas
          pairs={pairs}
          startedAt={startedAt}
          onReady={ready}
          onUnavailable={finish}
          animationSpeed={animationSpeed}
        />
      )}
      <div className="relic-appraisal-heading" aria-live="polite">
        <h2>
          {phase === 'holding' || phase === 'leaving'
            ? t('Attunements Revealed')
            : t('Identifying {count} relics', { count: pairs.length })}
        </h2>
        {pairs.length > visibleCount && (
          <p>{t('And {count} more relics', { count: pairs.length - visibleCount })}</p>
        )}
      </div>
      <div className="relic-appraisal-controls">
        <GameButton onClick={finish}>
          {phase === 'holding' ? t('Continue') : t('Skip animation')}
        </GameButton>
        {phase === 'charging' && (
          <GameButton
            onClick={(event) => {
              event.stopPropagation();
              cancel();
            }}
          >
            {t('Cancel')}
          </GameButton>
        )}
      </div>
    </div>
  );
};
