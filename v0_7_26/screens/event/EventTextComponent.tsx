import React, { useEffect, useLayoutEffect, useRef, useContext, useState } from 'react';
import { Box, Typography } from '@mui/material';
import parse from 'html-react-parser';
import type { DOMNode } from 'html-dom-parser';
import useEventData from './useEventData';
import useEventContinueAction from './useEventContinueAction';
import { useKeybinding } from '../../components/hooks/keybinding/useKeybinding';
import { ThemeContext } from '../../components/contexts/theme/ThemeContext';
import { useKeybindings } from '../../components/contexts/keybindings/KeybindingsContext';
import EventTooltipWrapper from './EventTooltipWrapper';
import { expandTooltipTags } from '../../components/tooltip/tooltipTagExpander';
import { t } from '../../util/translation';
import { resolveHistoryText } from '../../util/eventHistoryText';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';
import { hashDialogueText } from '../../util/hashUtils';
import { isDialogueSeen, markDialogueSeen } from '../../util/seenDialogueStorage';
import { evalExp } from '../../util/evalExpNoFloor';
import { matchesKeybinding } from '../../types/keybindings';

// Bare modifier bindings (Ctrl, Alt, Shift) target the modifier key itself,
// not a combination. Browsers report the press as both event.key='Control'
// AND event.ctrlKey=true, so check the physical key code first.
const MODIFIER_KEY_NAMES: Record<string, string[]> = {
  Ctrl: ['ControlLeft', 'ControlRight'],
  Alt: ['AltLeft', 'AltRight'],
  Shift: ['ShiftLeft', 'ShiftRight'],
};

const matchesHeldSkipKey = (event: KeyboardEvent, binding: string): boolean => {
  const modifierCodes = MODIFIER_KEY_NAMES[binding];
  if (modifierCodes) {
    return modifierCodes.includes(event.code) || event.key === binding;
  }
  return matchesKeybinding(event, binding);
};

interface VisualNovelTextBoxProps {
  isAnimationComplete: boolean;
  setIsAnimationComplete: (value: boolean) => void;
}

const VisualNovelTextBox: React.FC<VisualNovelTextBoxProps> = ({
  isAnimationComplete,
  setIsAnimationComplete,
}) => {
  const themeContext = useContext(ThemeContext);
  const gameSettings = useContext(GameSettings);
  const { eventData, player, playSfx } = useEventData();
  const continueAction = useEventContinueAction();
  const scrollBoxRef = useRef<HTMLDivElement>(null);
  const eventHash = useSelector((state: RootState) => state.gameEvent.eventHash);
  const statusDisplay = useSelector((state: RootState) => state.gameEvent.statusDisplay);
  const flags = useSelector((state: RootState) => state.gameEvent.flags);

  const animatedCharsCountRef = useRef(0);
  const [isControlPressed, setIsControlPressed] = useState(false);
  const { bindings } = useKeybindings();
  const skipHeldBinding = bindings.dialogSkipHeld ?? '';

  const currentHistory = eventData.textHistory[eventData.textHistory.length - 1];
  const currentLine = currentHistory
    ? (currentHistory.messageGroupId === undefined
        ? [currentHistory]
        : eventData.textHistory.filter(
            (historyItem) => historyItem.messageGroupId === currentHistory.messageGroupId,
          )
      )
        .map((historyItem) => resolveHistoryText(historyItem.text, player))
        .join('<br/>')
    : '';
  const tooltipHistory =
    currentHistory?.messageGroupId === undefined
      ? currentHistory
      : {
          ...currentHistory,
          items: eventData.textHistory
            .filter((entry) => entry.messageGroupId === currentHistory.messageGroupId)
            .flatMap((entry) => entry.items ?? []),
          compareItems: eventData.textHistory
            .filter((entry) => entry.messageGroupId === currentHistory.messageGroupId)
            .flatMap((entry) => entry.compareItems ?? []),
        };
  const currentText = expandTooltipTags(currentLine);
  const lineIdentity = `${eventData.textHistory.length}:${currentText}`;
  const previousLine = useRef<string | undefined>(undefined);
  // Re-fires the skip effect when a silent step advances the index (#9741).
  const currentEventIndex = eventData.indexStack?.[eventData.indexStack.length - 1] ?? 0;

  const handleInteraction = () => {
    if (!isAnimationComplete) {
      setIsAnimationComplete(true);
    } else if (continueAction) {
      continueAction.onContinue();
    }
  };

  // Track the configurable held-to-skip key (default Ctrl, can be cleared or
  // remapped by the user in the Controls panel).
  useEffect(() => {
    // An empty binding means the player has disabled the held-skip shortcut.
    if (!skipHeldBinding) {
      setIsControlPressed(false);
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      // A modal can be layered over the event screen while the event remains
      // mounted underneath it. Do not let the skip binding pressed in a text
      // field (or another dialog, such as the bug reporter) activate dialogue
      // skipping.
      const target = e.target;
      const isInInteractiveOverlay =
        target instanceof Element &&
        target.closest('input, textarea, [contenteditable="true"], .MuiDialog-root') !== null;

      if (!isInInteractiveOverlay && matchesHeldSkipKey(e, skipHeldBinding)) {
        setIsControlPressed(true);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (matchesHeldSkipKey(e, skipHeldBinding)) {
        setIsControlPressed(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [skipHeldBinding]);

  // Reset before paint so a new line cannot flash the previous line's completed state.
  useLayoutEffect(() => {
    animatedCharsCountRef.current = 0;
    setIsAnimationComplete(themeContext.textSpeed === 'instant');
  }, [lineIdentity]);

  useEffect(() => {
    // Skip seen dialogue logic (UI-side only)
    let shouldSkip = false;
    let skipMode: 'flash' | 'silent' = 'flash';

    const isSkipEnabled = gameSettings.skipSeenDialogue || isControlPressed;

    if (isSkipEnabled && eventHash && currentLine) {
      // Hash the translated text to check if we've seen it
      const dialogueHash = hashDialogueText(currentLine, currentHistory.character);

      // Skip-all skips every line regardless of whether it has been read before.
      // It is only settable from the options menu, never from the in-event toggle.
      const skipAll = gameSettings.skipSeenDialogue && gameSettings.skipAllDialogue;

      // Check if this dialogue was seen before
      shouldSkip = skipAll || isDialogueSeen(eventHash, dialogueHash);

      // Mark as seen for future playthroughs
      markDialogueSeen(eventHash, dialogueHash);

      // Use flash mode when Control is held, otherwise use user's preferred mode
      skipMode = isControlPressed ? 'flash' : gameSettings.skipDialogueMode;
    }

    if (shouldSkip) {
      // Handle skip based on mode
      if (skipMode === 'silent') {
        // Silent mode: skip immediately without displaying
        setIsAnimationComplete(true);
        if (continueAction) {
          continueAction.onContinue();
        }
        return;
      } else {
        // Flash mode: show briefly then auto-advance
        setIsAnimationComplete(true);
        // Don't play SFX for skipped dialogue to avoid audio spam
        const timer = setTimeout(() => {
          if (continueAction) {
            continueAction.onContinue();
          }
        }, 100); // 0.1s flash before auto-advance
        return () => clearTimeout(timer);
      }
    }

    // Normal display (not skipping)
    if (previousLine.current !== lineIdentity) {
      previousLine.current = lineIdentity;
      if (currentHistory?.sfx) {
        playSfx(currentHistory.sfx);
      }
    }
  }, [currentText, lineIdentity, isControlPressed, currentEventIndex]);

  const scrollToCharacter = (charElement: HTMLSpanElement) => {
    if (scrollBoxRef.current && charElement) {
      const scrollBox = scrollBoxRef.current;
      const charRect = charElement.getBoundingClientRect();
      const scrollBoxRect = scrollBox.getBoundingClientRect();

      if (charRect.bottom > scrollBoxRect.bottom) {
        // If the character is below the visible area, scroll it into view
        scrollBox.scrollTop += charRect.bottom - scrollBoxRect.bottom + 10;
      } else if (charRect.top < scrollBoxRect.top) {
        // If the character is above the visible area, scroll it into view
        scrollBox.scrollTop -= scrollBoxRect.top - charRect.top;
      }
    }
  };

  const textSpeedToMs = (): number => {
    switch (themeContext.textSpeed) {
      case 'slow':
        return 20;
      case 'normal':
        return 13;
      case 'fast':
        return 5;
      case 'instant':
        return 0;
    }
  };

  const extractNodeText = (node: DOMNode): string => {
    if (node.type === 'text') {
      return node.data;
    }
    if ('children' in node && Array.isArray(node.children)) {
      return (node.children as DOMNode[]).map(extractNodeText).join('');
    }
    return '';
  };

  const renderAnimatedText = (text: string) => {
    let absoluteIndex = 0;
    return parse(expandTooltipTags(text), {
      replace: (domNode: DOMNode) => {
        // The shard word uses background-clip:text + an SVG filter. Splitting it
        // into per-character animation spans nests opacity-animated children
        // inside that clipped/filtered element, which Chromium fails to paint
        // until the typewriter finishes (the "missing for a few seconds" bug).
        // Reveal the whole word as a single fade-in unit so the gradient/filter
        // text paints immediately while keeping its full visual effect.
        if (
          domNode.type === 'tag' &&
          'attribs' in domNode &&
          typeof domNode.attribs?.class === 'string' &&
          domNode.attribs.class.includes('tooltip-shard')
        ) {
          const word = extractNodeText(domNode);
          const startIndex = absoluteIndex;
          absoluteIndex += word.length;

          if (isAnimationComplete) {
            return <span className="tooltip-shard">{word}</span>;
          }

          return (
            <span
              style={{
                display: 'inline-block',
                opacity: 0,
                animationName: 'appearAnimation',
                animationDuration: '0.5s',
                animationTimingFunction: 'ease',
                animationFillMode: 'forwards',
                animationDelay: `${startIndex * textSpeedToMs()}ms`,
              }}
              onAnimationEnd={() => {
                animatedCharsCountRef.current += word.length;
                if (animatedCharsCountRef.current >= text.length) {
                  setIsAnimationComplete(true);
                }
              }}
            >
              <span className="tooltip-shard">{word}</span>
            </span>
          );
        }

        if (domNode.type === 'text') {
          if (isAnimationComplete) {
            return domNode.data;
          }

          return (
            <>
              {domNode.data.split('').map((char: string, index: number) => {
                const trueIndex = absoluteIndex++;
                const delay = `${trueIndex * textSpeedToMs()}ms`;
                const isLastChar =
                  index === domNode.data.length - 1 && absoluteIndex === text.length - 1;
                return (
                  <span
                    key={index}
                    style={{
                      opacity: isAnimationComplete ? 1 : 0,
                      animationName: isAnimationComplete ? 'none' : 'appearAnimation',
                      animationDuration: '0.5s',
                      animationTimingFunction: 'ease',
                      animationFillMode: 'forwards',
                      animationDelay: delay,
                    }}
                    onAnimationStart={(e) => {
                      if (!isAnimationComplete) {
                        scrollToCharacter(e.target as HTMLSpanElement);
                      }
                    }}
                    onAnimationEnd={() => {
                      if (trueIndex >= absoluteIndex - 1) {
                        setIsAnimationComplete(true);
                      }

                      if (!isAnimationComplete) {
                        animatedCharsCountRef.current += 1;
                        if (animatedCharsCountRef.current === text.length || isLastChar) {
                          setIsAnimationComplete(true);
                        }
                      }
                    }}
                  >
                    {char}
                  </span>
                );
              })}
            </>
          );
        }
      },
    });
  };

  const getCurrentText = () => {
    let text = currentText;

    if (statusDisplay?.lines) {
      const activeLines = statusDisplay.lines.filter((line) => evalExp(line.condition, flags));
      if (activeLines.length > 0) {
        text += '<br/>' + activeLines.map((line) => `<i>${t(line.text)}</i>`).join('<br/>');
      }
    }

    if (continueAction) {
      text += `<br/><span style="color: gold; textShadow: -1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000; float: right;">${t(continueAction.continueName)}</span>`;
    }

    return text;
  };

  useKeybinding(0, {
    ['Enter']: () => {
      handleInteraction();
    },
  });

  return (
    <>
      <Box
        key={lineIdentity}
        data-controller-event-advance
        data-controller-default={continueAction || !isAnimationComplete ? 'true' : undefined}
        onClick={handleInteraction}
        role={continueAction || !isAnimationComplete ? 'button' : undefined}
        tabIndex={0}
        sx={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          overflow: 'hidden',
          '&:focus': { outline: 'none' },
          '@keyframes appearAnimation': {
            '0%': {
              opacity: 0,
              color: 'gold',
            },
            '100%': {
              opacity: 1,
              color: 'inherit',
            },
          },
        }}
        style={{
          cursor: continueAction || !isAnimationComplete ? 'pointer' : undefined,
        }}
      >
        <Box
          ref={scrollBoxRef}
          sx={{
            flexGrow: 1,
            overflowY: 'auto',
            '&::-webkit-scrollbar': {
              width: '8px',
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: 'rgba(0,0,0,.3)',
              borderRadius: '4px',
            },
          }}
        >
          <EventTooltipWrapper historyItem={tooltipHistory}>
            <Typography
              data-controller-event-reward-source
              variant="body1"
              component="div"
              sx={{
                fontSize: '130%',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                pr: '5px',
                pl: 5,
              }}
              aria-live="assertive"
            >
              {renderAnimatedText(getCurrentText())}
            </Typography>
          </EventTooltipWrapper>
        </Box>
      </Box>
    </>
  );
};

export default VisualNovelTextBox;
