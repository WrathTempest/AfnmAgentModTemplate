import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { consumedMessages } from '../../store/slices/crafting/craftingSlice';
import type { CraftingMessage } from '../../types/entity';
import { cssVariableStyle } from '../../util/inlineStyles';
import { t } from '../../util/translation';
import type { BindPoint } from './bindPoint';
import { FloatingMessage } from './FloatingMessage';

// Match combat's limit on simultaneous floating messages. The crafting log
// retains the individual effects even when another turn replaces a number.
const MAX_VISIBLE_MESSAGES = 20;

interface PositionedMessage extends CraftingMessage {
  position: { x: number; y: number };
  expiresAt: number;
}

export function CraftingMessages({
  getPosition,
}: {
  getPosition: (bindPoint: BindPoint) => DOMRect | undefined;
}) {
  const pending = useSelector((state: RootState) => state.crafting.player?.messages);
  const dispatch = useDispatch();
  const [visible, setVisible] = useState<PositionedMessage[]>([]);

  useEffect(() => {
    if (!pending?.length) return;
    const now = performance.now();
    const positions = new Map<BindPoint, DOMRect | undefined>();
    const additions: PositionedMessage[] = [];
    for (const message of pending) {
      if (!positions.has(message.bindPoint)) {
        positions.set(message.bindPoint, getPosition(message.bindPoint));
      }
      const rect = positions.get(message.bindPoint);
      if (rect) {
        additions.push({
          ...message,
          position: { x: rect.left + rect.width / 2, y: rect.top },
          expiresAt: now + message.lifetime,
        });
      }
    }
    if (additions.length) {
      setVisible((previous) =>
        [...previous.filter((message) => message.expiresAt > now), ...additions].slice(
          -MAX_VISIBLE_MESSAGES,
        ),
      );
    }
    dispatch(consumedMessages());
  }, [dispatch, getPosition, pending]);

  useEffect(() => {
    if (!visible.length) return;
    const expiresAt = Math.min(...visible.map((message) => message.expiresAt));
    const timer = window.setTimeout(
      () => {
        const now = Math.max(expiresAt, performance.now());
        setVisible((messages) => messages.filter((message) => message.expiresAt > now));
      },
      Math.max(0, expiresAt - performance.now()),
    );
    return () => window.clearTimeout(timer);
  }, [visible]);

  const counts = new Map<BindPoint, number>();
  return visible.toReversed().map((message) => {
    const row = counts.get(message.bindPoint) ?? 0;
    counts.set(message.bindPoint, row + 1);
    return (
      <FloatingMessage
        key={message.id}
        style={cssVariableStyle({
          '--anim': message.lifetime + 'ms',
          color: message.color,
          left: message.position.x,
          top: message.position.y - row * 25,
        })}
      >
        {t(message.text)}
      </FloatingMessage>
    );
  });
}
