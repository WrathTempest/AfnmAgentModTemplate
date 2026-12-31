import { useContext, type ReactNode } from 'react';
import { ControllerContext } from './ControllerContext';
import type { ControllerAction, ControllerFamily } from './controllerTypes';
import xboxA from '../../assets/controller/shared_color_outlined_button_a.png';
import xboxB from '../../assets/controller/shared_color_outlined_button_b.png';
import xboxX from '../../assets/controller/shared_color_outlined_button_x.png';
import xboxY from '../../assets/controller/shared_color_outlined_button_y.png';
import xboxLB from '../../assets/controller/xbox_lb.png';
import xboxRB from '../../assets/controller/xbox_rb.png';
import xboxLT from '../../assets/controller/xbox_lt.png';
import xboxRT from '../../assets/controller/xbox_rt.png';
import xboxMenu from '../../assets/controller/xbox_button_start.png';
import xboxView from '../../assets/controller/xbox_button_select.png';
import leftStick from '../../assets/controller/shared_lstick.png';
import rightStick from '../../assets/controller/shared_rstick.png';
import leftStickClick from '../../assets/controller/shared_lstick_click.png';
import psL3 from '../../assets/controller/shared_l3.png';
import psCross from '../../assets/controller/ps_color_outlined_button_x.png';
import psCircle from '../../assets/controller/ps_color_outlined_button_circle.png';
import psSquare from '../../assets/controller/ps_color_outlined_button_square.png';
import psTriangle from '../../assets/controller/ps_color_outlined_button_triangle.png';
import psL1 from '../../assets/controller/ps5_l1.png';
import psR1 from '../../assets/controller/ps5_r1.png';
import psL2 from '../../assets/controller/ps5_l2.png';
import psR2 from '../../assets/controller/ps5_r2.png';
import psOptions from '../../assets/controller/ps5_button_options.png';
import psCreate from '../../assets/controller/ps5_button_create.png';
import switchA from '../../assets/controller/shared_button_a.png';
import switchB from '../../assets/controller/shared_button_b.png';
import switchX from '../../assets/controller/shared_button_x.png';
import switchY from '../../assets/controller/shared_button_y.png';
import switchL from '../../assets/controller/switchpro_l.png';
import switchR from '../../assets/controller/switchpro_r.png';
import switchZL from '../../assets/controller/switchpro_l2.png';
import switchZR from '../../assets/controller/switchpro_r2.png';
import switchPlus from '../../assets/controller/switchpro_button_plus.png';
import switchMinus from '../../assets/controller/switchpro_button_minus.png';
import switchLeftStick from '../../assets/controller/switchpro_lstick.png';
import switchRightStick from '../../assets/controller/switchpro_rstick.png';
import switchLeftStickClick from '../../assets/controller/switchpro_lstick_click.png';

export type ControllerGlyphName = ControllerAction | 'scroll' | 'move';

interface GlyphImage {
  src: string;
  label: string;
}

const glyphs: Record<ControllerFamily, Record<ControllerGlyphName, GlyphImage>> = {
  xbox: {
    submit: { src: rightStick, label: 'RS click' },
    performanceCapture: { src: rightStick, label: 'R3' },
    confirm: { src: xboxA, label: 'A' },
    back: { src: xboxB, label: 'B' },
    alternate: { src: xboxX, label: 'X' },
    inspect: { src: xboxY, label: 'Y' },
    favourite: { src: leftStickClick, label: 'LS click' },
    previous: { src: xboxLB, label: 'LB' },
    next: { src: xboxRB, label: 'RB' },
    leftTrigger: { src: xboxLT, label: 'LT' },
    rightTrigger: { src: xboxRT, label: 'RT' },
    menu: { src: xboxMenu, label: 'Menu' },
    shortcuts: { src: xboxView, label: 'View' },
    move: { src: leftStick, label: 'LS' },
    scroll: { src: rightStick, label: 'RS' },
  },
  playstation: {
    submit: { src: rightStick, label: 'R3' },
    performanceCapture: { src: rightStick, label: 'R3' },
    confirm: { src: psCross, label: 'Cross' },
    back: { src: psCircle, label: 'Circle' },
    alternate: { src: psSquare, label: 'Square' },
    inspect: { src: psTriangle, label: 'Triangle' },
    favourite: { src: psL3, label: 'L3' },
    previous: { src: psL1, label: 'L1' },
    next: { src: psR1, label: 'R1' },
    leftTrigger: { src: psL2, label: 'L2' },
    rightTrigger: { src: psR2, label: 'R2' },
    menu: { src: psOptions, label: 'Options' },
    shortcuts: { src: psCreate, label: 'Create' },
    move: { src: leftStick, label: 'LS' },
    scroll: { src: rightStick, label: 'RS' },
  },
  nintendo: {
    submit: { src: switchRightStick, label: 'RS click' },
    performanceCapture: { src: switchRightStick, label: 'RS click' },
    confirm: { src: switchB, label: 'B' },
    back: { src: switchA, label: 'A' },
    alternate: { src: switchY, label: 'Y' },
    inspect: { src: switchX, label: 'X' },
    favourite: { src: switchLeftStickClick, label: 'LS click' },
    previous: { src: switchL, label: 'L' },
    next: { src: switchR, label: 'R' },
    leftTrigger: { src: switchZL, label: 'ZL' },
    rightTrigger: { src: switchZR, label: 'ZR' },
    menu: { src: switchPlus, label: 'Plus' },
    shortcuts: { src: switchMinus, label: 'Minus' },
    move: { src: switchLeftStick, label: 'LS' },
    scroll: { src: switchRightStick, label: 'RS' },
  },
};

export function ControllerGlyph({ button }: { button: ControllerGlyphName }) {
  const { family } = useContext(ControllerContext);
  const glyph = glyphs[family][button];
  const shoulder = button === 'previous' || button === 'next';
  const coloredFace =
    family !== 'nintendo' &&
    (button === 'confirm' || button === 'back' || button === 'alternate' || button === 'inspect');
  return (
    <span
      className={`controller-glyph${shoulder ? ' controller-glyph-bumper' : ''}`}
      data-controller-glyph-tone={coloredFace ? 'color' : 'muted'}
      role="img"
      aria-label={glyph.label}
    >
      <img src={glyph.src} alt="" draggable={false} />
    </span>
  );
}

export function ControllerHint({
  button,
  children,
}: {
  button: ControllerGlyphName;
  children: ReactNode;
}) {
  return (
    <span className="controller-hint">
      <ControllerGlyph button={button} />
      <span>{children}</span>
    </span>
  );
}
