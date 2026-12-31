import { Modal } from '@mui/material';
import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ControllerContext } from './ControllerContext';
import { ControllerGlyph, ControllerHint } from './ControllerGlyph';
import type { ControllerTooltipSource } from './controllerTypes';
import { t } from '../../util/translation';
import { computeTooltipAvoidPlacement } from '../tooltip/tooltipPlacement';
import { cssVariableStyle } from '../../util/inlineStyles';

interface ControllerInspectionProps {
  source: ControllerTooltipSource;
  compare: boolean;
  nested: boolean;
  canInspect: boolean;
  visible: boolean;
  column: 'primary' | 'related';
  onColumn: (column: 'primary' | 'related') => void;
  onBack: () => void;
}

export function ControllerInspection({
  source,
  compare,
  nested,
  canInspect,
  visible,
  column,
  onColumn,
  onBack,
}: ControllerInspectionProps) {
  const { setInspectionTarget } = useContext(ControllerContext);
  const [main, setMain] = useState<HTMLDivElement | null>(null);
  const [aux, setAux] = useState<HTMLDivElement | null>(null);
  const [related, setRelated] = useState(false);
  const [scrollable, setScrollable] = useState(false);
  const cardsRef = useRef<HTMLDivElement>(null);
  const hintsRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{
    left: number;
    top: number;
    maxHeight: number;
    relatedOffset: number;
    reversed: boolean;
  } | null>(null);
  useLayoutEffect(() => {
    const cards = cardsRef.current;
    const hints = hintsRef.current;
    if (!visible || !main || !cards || !hints) return;
    const update = () => {
      if (!main.childElementCount) return;
      const inset = 20;
      const viewportW = window.innerWidth - inset * 2;
      const maxHeight = Math.max(0, hints.getBoundingClientRect().top - 12 - inset);
      const anchor = source.element.getBoundingClientRect();
      const bounds = cards.getBoundingClientRect();
      const primary = main.parentElement?.getBoundingClientRect();
      const primaryHeight = Math.min(primary?.height ?? bounds.height, maxHeight);
      const placement = computeTooltipAvoidPlacement({
        anchorTop: anchor.top - inset,
        anchorLeft: anchor.left - inset,
        anchorWidth: anchor.width,
        anchorHeight: anchor.height,
        contentW: bounds.width,
        contentH: primaryHeight,
        viewportW,
        viewportH: maxHeight,
        gap: 8,
      });
      const vertical = placement.side === 'above' || placement.side === 'below';
      const reversed =
        placement.side === 'left' ||
        (vertical && anchor.left + anchor.width / 2 > window.innerWidth / 2);
      // Keep the inspected card nearest the target, with related cards on its far side.
      const primaryWidth = primary?.width ?? bounds.width;
      const primaryOffset = reversed ? bounds.width - primaryWidth : 0;
      const left = vertical
        ? Math.max(
            0,
            Math.min(
              anchor.left - inset + anchor.width / 2 - primaryWidth / 2 - primaryOffset,
              viewportW - bounds.width,
            ),
          )
        : placement.left;
      const top = Math.max(0, Math.min(placement.top, maxHeight - primaryHeight));
      const relatedHeight = Math.min(
        aux?.parentElement?.getBoundingClientRect().height ?? 0,
        maxHeight,
      );
      const relatedOffset = Math.max(0, Math.min(top, maxHeight - relatedHeight)) - top;
      const next = { left: left + inset, top: top + inset, maxHeight, relatedOffset, reversed };
      setPosition((previous) =>
        previous?.left === next.left &&
        previous.top === next.top &&
        previous.maxHeight === next.maxHeight &&
        previous.relatedOffset === next.relatedOffset &&
        previous.reversed === next.reversed
          ? previous
          : next,
      );
    };
    const resize = new ResizeObserver(update);
    resize.observe(cards);
    resize.observe(main);
    if (aux) resize.observe(aux);
    resize.observe(hints);
    resize.observe(source.element);
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    update();
    return () => {
      resize.disconnect();
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [main, aux, related, source.element, visible]);
  useEffect(() => {
    if (!main || !aux) return;
    const update = () => {
      setRelated(Boolean(aux.childElementCount));
      const overflowing = [
        ...document.querySelectorAll<HTMLElement>(
          '#controller-inspection .controller-inspection-column',
        ),
      ].filter((element) => element.scrollHeight > element.clientHeight + 1);
      setScrollable(Boolean(overflowing.length));
      if (overflowing.length === 1)
        onColumn(overflowing[0].dataset.controllerColumn === 'related' ? 'related' : 'primary');
    };
    const observer = new MutationObserver(update);
    observer.observe(main, { subtree: true, childList: true });
    observer.observe(aux, { subtree: true, childList: true });
    const resize = new ResizeObserver(update);
    resize.observe(main);
    resize.observe(aux);
    update();
    return () => {
      observer.disconnect();
      resize.disconnect();
    };
  }, [main, aux, onColumn]);
  useEffect(() => {
    setInspectionTarget({
      id: source.id,
      mainContainer: main ?? undefined,
      secondaryContainer: aux ?? undefined,
      auxContainer: aux ?? undefined,
      compare,
    });
  }, [source.id, main, aux, compare, setInspectionTarget]);
  return (
    <Modal
      open={visible}
      keepMounted
      container={document.querySelector<HTMLDialogElement>('dialog[open]') ?? undefined}
      className="controller-inspection-modal"
      onClose={onBack}
      disableAutoFocus
      disableRestoreFocus
      data-controller-modal="inspection"
    >
      <section
        id={visible ? 'controller-inspection' : undefined}
        className="controller-inspection"
        data-controller-inspection-size={source.element.dataset.controllerInspectionSize}
        data-controller-inspection-reversed={position?.reversed}
        style={cssVariableStyle({
          left: position?.left,
          top: position?.top,
          '--controller-inspection-max-height': position ? `${position.maxHeight}px` : undefined,
          '--controller-inspection-related-offset': position
            ? `${position.relatedOffset}px`
            : undefined,
        })}
        role="dialog"
        aria-modal="true"
        aria-label={source.label(true)}
        tabIndex={-1}
      >
        <div
          ref={cardsRef}
          className={`controller-inspection-cards ${related ? 'has-related' : ''}`}
          style={{ opacity: position ? 1 : 0 }}
        >
          <div
            className="controller-inspection-column controller-inspection-primary"
            data-controller-column="primary"
            data-scroll-target={scrollable && column === 'primary'}
            tabIndex={-1}
            aria-label={t('Item details')}
          >
            <div ref={setMain} className="controller-inspection-slot" />
          </div>
          <div
            className="controller-inspection-column controller-inspection-related"
            data-controller-column="related"
            data-scroll-target={scrollable && column === 'related'}
            tabIndex={-1}
            aria-label={t('Related details')}
            hidden={!related}
          >
            <div ref={setAux} className="controller-inspection-slot" />
          </div>
        </div>
        <div className="controller-global-chrome">
          <div
            ref={hintsRef}
            className="controller-hints controller-global-hints controller-inspection-hints"
          >
            {canInspect && <ControllerHint button="inspect">{t('Inspect')}</ControllerHint>}
            {source.comparison(true) && (
              <ControllerHint button="alternate">
                {compare ? t('Hide comparison') : t('Compare equipped')}
              </ControllerHint>
            )}
            {scrollable && related && (
              <span className="controller-hint">
                <ControllerGlyph button="previous" />
                <ControllerGlyph button="next" />
                <span>{t('Details')}</span>
              </span>
            )}
            {scrollable && <ControllerHint button="scroll">{t('Scroll')}</ControllerHint>}
            <ControllerHint button="back">{nested ? t('Back') : t('Return')}</ControllerHint>
          </div>
        </div>
      </section>
    </Modal>
  );
}
