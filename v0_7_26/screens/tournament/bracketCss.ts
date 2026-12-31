// All static CSS for the tournament bracket, injected once via a <style> tag. Kept
// out of the component file so the markup and logic stay readable. Keyframes and
// class rules are static (per-element varying geometry is set via inline style).

import { roundKindCss } from './roundKindTheme';

// ===========================================================================
// Enemy damage-boost node indicator: TUNE THE SIZE HERE (px). Everything else
// (the stack badge and its font) is derived from this one value.
const DMG_SIZE = 40;
// ===========================================================================

export const BRACKET_CSS = `
/* ---- Per-kind panel stone, generated from ROUND_KIND_THEME so a new round kind needs
       no new rule here. Overrides the base fill/spark colours below. ---- */
${roundKindCss()}

/* ---- Per-round golden panels: clear gold bounds, contained atmosphere, edge spill ---- */
.bkt-panel { position: absolute; transition: filter 400ms ease; }
.bkt-panel.completed { filter: brightness(0.5); }
.bkt-panel-fill {
  position: absolute;
  inset: 0;
  border-radius: 30px;
  overflow: hidden;
  background:
    radial-gradient(ellipse 82% 68% at 50% 44%, rgba(178,171,155,.16), transparent 72%),
    #8b8373;
  box-shadow:
    inset 0 0 46px 12px rgba(40,34,23,.5),
    inset 0 0 100px 34px rgba(40,34,23,.2);
}
/* Inner gold line, set in from the outer frame so a stone gap shows between them. */
.bkt-panel-inner {
  position: absolute;
  inset: 8px;
  border-radius: 22px;
  border: 2px solid rgba(198,162,86,.6);
  box-shadow: inset 0 0 0 1px rgba(0,0,0,.28), 0 0 0 1px rgba(0,0,0,.2);
  pointer-events: none;
}
.bkt-panel-frame {
  position: absolute;
  inset: 0;
  border-radius: 30px;
  padding: 5px;
  background: linear-gradient(160deg, #e8ca79 0%, #b28f40 26%, #7b5e27 52%, #dcbb6d 76%, #8a6c30 100%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  box-shadow: 0 5px 14px rgba(0,0,0,.55), 0 0 22px 3px rgba(200,150,70,.24), inset 0 0 14px rgba(255,225,160,.12);
  pointer-events: none;
}
.bkt-spark {
  position: absolute;
  border-radius: 50%;
  background: radial-gradient(circle, #fff, #ffe9a8 45%, transparent 70%);
  box-shadow: 0 0 6px 1px rgba(255,226,150,.7);
  opacity: 0;
  animation: bkt-twinkle 5s ease-in-out infinite;
  pointer-events: none;
}
.bkt-spark.big { box-shadow: 0 0 11px 2px rgba(255,232,160,.85); }
@keyframes bkt-twinkle {
  0%, 100% { opacity: 0; transform: translate(-50%, -50%) scale(.4); }
  50% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
}

/* ---- Base tiles: carved stone hexagons that hold the portraits ---- */
.bkt-hex {
  position: absolute;
  inset: 0;
  clip-path: polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%);
  background: #14100a; /* dark border ring around every tile */
  filter: drop-shadow(0 5px 8px rgba(0,0,0,.55));
}
.bkt-hex.active {
  filter: drop-shadow(0 0 16px rgba(240,214,150,.85)) drop-shadow(0 5px 8px rgba(0,0,0,.55));
}
/* State-coloured frame ring: light while still in play, dark once eliminated or still in the future. */
.bkt-hex-frame {
  position: absolute;
  inset: 4px;
  clip-path: polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%);
  background: #928a79;
}
.bkt-hex-frame.out { background: #2b2820; }
.bkt-hex-frame.empty { background: #4c463a; }
.bkt-hex-face {
  position: absolute;
  inset: 7%;
  clip-path: polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%);
  overflow: hidden;
  background: radial-gradient(circle at 50% 32%, #3c3324, #120d07 78%);
  box-shadow: inset 0 0 14px rgba(0,0,0,.75);
}
/* Empty (future) tiles read as a shallow carved niche, not a black void. */
.bkt-hex-frame.empty .bkt-hex-face {
  background: #3a352a;
  box-shadow: inset 0 0 16px rgba(0,0,0,.4);
}
.bkt-portrait {
  position: absolute;
  width: 250%;
  height: 250%;
  left: -75%;
  top: -15%;
  object-fit: contain;
  object-position: 50% 18%;
}
@keyframes bkt-cross-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
.bkt-cross-l {
  stroke: #d21f22;
  stroke-width: 14;
  stroke-linecap: round;
  stroke-dasharray: 1;
  filter: drop-shadow(0 0 4px rgba(210,20,20,.7));
  animation: bkt-cross-draw 240ms ease-out both;
}
.bkt-cross-l.delay { animation-delay: 130ms; }

/* ---- Black ink connectors ---- */
.bkt-ink {
  fill: none;
  stroke: rgba(26,18,9,.34);
  stroke-width: 7;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.bkt-ink.bright {
  stroke: #130c04;
  stroke-width: 9;
  filter: drop-shadow(0 2px 3px rgba(0,0,0,.45));
}

.bkt-name {
  position: absolute;
  left: 50%;
  top: calc(100% + 4px);
  transform: translateX(-50%);
  white-space: nowrap;
  font-family: fancyFont;
  font-size: 26px;
  color: #f6ecc9;
  text-shadow: -1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000;
  pointer-events: none;
}
/* Drop the name below the HP bar when one is shown. */
.bkt-name.with-hp { top: calc(100% + 24px); }

/* ---- Small per-node HP bar, styled like the in-combat guardian bars ---- */
.bkt-hp {
  position: absolute;
  left: 18%;
  top: calc(100% + 5px);
  width: 64%;
  height: 13px;
  border-radius: 3px;
  overflow: hidden;
  background: #1a1a1a;
  border: 1px solid rgba(0,0,0,.7);
  box-shadow: inset 0 0 5px rgba(0,0,0,.6), 0 1px 2px rgba(0,0,0,.55);
  pointer-events: none;
}
.bkt-hp-trail,
.bkt-hp-fill {
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  background: linear-gradient(90deg, hsl(0,100%,25%) 0%, hsl(0,100%,35%) 30%, hsl(0,100%,50%) 70%, hsl(0,100%,35%) 100%);
}
/* The trail lags behind the fill on a slower ease, leaving a dark-red damage streak. */
.bkt-hp-trail {
  filter: brightness(0.5) saturate(0.35);
  transition: width 1.4s ease-in-out;
}
.bkt-hp-fill {
  box-shadow: inset 0 0 6px hsla(0,100%,55%,.35);
  transition: width 0.35s ease-out;
}
/* Small damage-boost buff indicator, sitting just left of the HP bar (size = DMG_SIZE). */
/* Every pill a competitor is carrying, in a row under their tile. A node used to show the
 * damage pill alone, and only in a fought round, so a bracket where the field had been taking
 * crafting pills all afternoon looked like nobody held anything at all. */
.bkt-pills {
  position: absolute;
  left: 10px;
  top: calc(100% - 20px);
  display: flex;
  gap: ${Math.round(DMG_SIZE * 0.42)}px;
  pointer-events: none;
  z-index: 3;
}
.bkt-dmg {
  position: relative;
  width: ${DMG_SIZE}px;
  height: ${DMG_SIZE}px;
  flex: 0 0 auto;
}
.bkt-dmg img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: drop-shadow(0 1px 2px rgba(0,0,0,.85));
}
.bkt-dmg span {
  position: absolute;
  left: ${-Math.round(DMG_SIZE * 0.35)}px;
  bottom: ${-Math.round(DMG_SIZE * 0.24)}px;
  min-width: ${Math.round(DMG_SIZE * 0.76)}px;
  height: ${Math.round(DMG_SIZE * 0.76)}px;
  padding: 0 2px;
  box-sizing: border-box;
  border-radius: ${Math.round(DMG_SIZE * 0.4)}px;
  background: rgba(10,8,12,.96);
  border: 1px solid rgba(220,180,100,.75);
  color: #f3e3b8;
  font-family: fancyFont;
  font-size: ${Math.round(DMG_SIZE * 0.53)}px;
  line-height: ${Math.round(DMG_SIZE * 0.65)}px;
  text-align: center;
}
/* No separate plate: the character stands on its hexagon tile (the tile is the cell).
 * Just a soft contact shadow at the feet to ground the figure on it. */
.bkt-piece-base {
  position: absolute;
  left: 0;
  top: 0;
  width: 116px;
  height: 30px;
  transform: translate(-50%, -44%);
  z-index: -1;
  border-radius: 50%;
  background: radial-gradient(ellipse, rgba(0,0,0,.55), rgba(0,0,0,.24) 56%, transparent 72%);
}
@keyframes bkt-clash-top {
  0% { transform: translateY(0) rotate(0); }
  45% { transform: translateY(66px) rotate(7deg); }
  70% { transform: translateY(30px) rotate(3deg); }
  100% { transform: translateY(0) rotate(0); }
}
@keyframes bkt-clash-bottom {
  0% { transform: translateY(0) rotate(0); }
  45% { transform: translateY(-66px) rotate(-7deg); }
  70% { transform: translateY(-30px) rotate(-3deg); }
  100% { transform: translateY(0) rotate(0); }
}
.bkt-clash-top { animation: bkt-clash-top 240ms ease-in-out; }
.bkt-clash-bottom { animation: bkt-clash-bottom 240ms ease-in-out; }
@keyframes bkt-flash {
  0% { transform: translate(-50%, -50%) scale(.2); opacity: 0; }
  28% { opacity: 1; }
  100% { transform: translate(-50%, -50%) scale(1.9); opacity: 0; }
}
.bkt-flash {
  width: 240px;
  height: 240px;
  border-radius: 50%;
  background: radial-gradient(circle, #fff, #ffd98a 32%, rgba(255,180,80,.22) 60%, transparent 70%);
  animation: bkt-flash 440ms ease-out forwards;
  pointer-events: none;
  z-index: 4;
}

/* ---- Crafting rounds: the bench that stands between the two competitors ----
 * A cauldron drops in where a bout would have its clash, is worked, and throws up
 * one star per point of quality. When the judges call it the winner's stars burn
 * gold and the loser's go to ash. */
@keyframes bkt-cauldron-in {
  0%   { transform: translate(-50%, -50%) scale(.2); opacity: 0; }
  55%  { transform: translate(-50%, -50%) scale(1.14); opacity: 1; }
  100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
}
/* Carries the pot onto the sand. The vessel itself is CauldronVessel, the same component the
 * crafting screen renders, so this only has to place it. Sized to the vessel so the drop-in
 * transform centres on the match.
 *
 * It drops in and then holds still: the vessel is a stack of blended and blurred layers, and
 * an animation running on top of it forces every one of them to be composited again on every
 * frame, for every match resolving on the board at once. */
.bkt-cauldron {
  position: absolute;
  width: 150px;
  height: 150px;
  animation: bkt-cauldron-in 420ms cubic-bezier(.3,1.5,.5,1) both;
  pointer-events: none;
  z-index: 3;
}
/* The winning working's mark, rising in the pot as the judges call it. */
@keyframes bkt-cauldron-sigil-in {
  0%   { transform: translate(-50%, -50%) scale(.4); opacity: 0; }
  60%  { transform: translate(-50%, -50%) scale(1.12); opacity: 1; }
  100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
}
.bkt-cauldron-sigil {
  position: absolute;
  left: 50%;
  top: 50%;
  font-size: 74px;
  stroke-width: 1px;
  filter: drop-shadow(0 0 10px rgba(0,0,0,.85)) drop-shadow(0 0 18px rgba(255,214,132,.55));
  animation: bkt-cauldron-sigil-in 380ms cubic-bezier(.25,1.4,.5,1) both;
  pointer-events: none;
  z-index: 6;
}

/* The melt inside the pot, standing where the crafting screen puts its condition wash. */
.bkt-cauldron-heat {
  position: absolute;
  width: 100%;
  height: 100%;
  background: radial-gradient(circle at center, rgba(255,214,132,.85) 0%, rgba(255,158,64,.8) 20%, rgba(255,150,60,.53) 40%, transparent 70%);
  pointer-events: none;
}

/* One star of quality, popping out of the pot and settling where the crowd can count it. */
@keyframes bkt-craft-star-pop {
  0%   { transform: translate(-50%, 0) scale(.15); opacity: 0; }
  45%  { transform: translate(-50%, -46px) scale(1.35); opacity: 1; }
  100% { transform: translate(-50%, -28px) scale(1); opacity: 1; }
}
.bkt-craft-star {
  position: absolute;
  left: 0;
  top: 0;
  color: #ffd700;
  stroke: #b8860b;
  stroke-width: 1.5px;
  filter: drop-shadow(0 0 6px rgba(255,215,0,.65));
  animation: bkt-craft-star-pop 460ms cubic-bezier(.25,1.4,.5,1) both;
  pointer-events: none;
}
/* The judges call it: the winning bench burns brighter than anything on the sand.
 *
 * Every frame carries the resting transform the pop ends on. This animation replaces that one
 * rather than layering over it, so a frame without the transform drops the star back to its
 * untranslated corner and the whole row jumps sideways the moment the result lands. */
@keyframes bkt-craft-star-win {
  0%   { transform: translate(-50%, -28px); filter: drop-shadow(0 0 6px rgba(255,215,0,.65)); color: #ffd700; }
  35%  { transform: translate(-50%, -28px); filter: drop-shadow(0 0 22px rgba(255,255,190,1)); color: #fffbd0; }
  100% { transform: translate(-50%, -28px); filter: drop-shadow(0 0 12px rgba(255,225,130,.9)); color: #ffe89a; }
}
.bkt-craft-star.win { animation: bkt-craft-star-win 720ms ease-out forwards; }
/* And the losing bench goes to ash, one star at a time. */
@keyframes bkt-craft-star-crumble {
  0%   { color: #ffd700; opacity: 1; transform: translate(-50%, -28px) scale(1) rotate(0deg); }
  25%  { color: #6b6b6b; opacity: 1; transform: translate(-50%, -30px) scale(1.04) rotate(-6deg); }
  100% { color: #4a4a4a; opacity: 0; transform: translate(-50%, 34px) scale(.55) rotate(38deg); }
}
.bkt-craft-star.lose {
  stroke: #3a3a3a;
  filter: none;
  animation: bkt-craft-star-crumble 900ms ease-in forwards;
}

/* The winner's whole bench flares as the result lands. */
@keyframes bkt-craft-flash {
  0%   { transform: translate(-50%, -50%) scale(.35); opacity: 0; }
  25%  { opacity: 1; }
  100% { transform: translate(-50%, -50%) scale(2.1); opacity: 0; }
}
.bkt-craft-flash {
  position: absolute;
  width: 260px;
  height: 260px;
  border-radius: 50%;
  background: radial-gradient(circle, #fffbe0, #ffd98a 34%, rgba(255,200,90,.24) 62%, transparent 72%);
  animation: bkt-craft-flash 620ms ease-out forwards;
  pointer-events: none;
  z-index: 4;
}

/* Per-node score readout for a crafting round, where a bout would show its HP bar. */
.bkt-score {
  position: absolute;
  left: 50%;
  top: calc(100% + 2px);
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
  font-family: fancyFont;
  font-size: 22px;
  color: #f3e3b8;
  text-shadow: -1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000;
  pointer-events: none;
}
.bkt-score.out { color: #8d8674; }
.bkt-score-star { color: #ffd700; stroke: #b8860b; stroke-width: 1.5px; }
.bkt-score.out .bkt-score-star { color: #6b6b6b; stroke: #3a3a3a; }

/* ---- Top-8 standings shelf ---- */
/* No filter/transform here: the bar must not form a stacking context, so the name
 * plates can layer above the standing pieces. */
.bkt-placebar-fill {
  position: absolute;
  inset: 0;
  border-radius: 26px;
  overflow: hidden;
  background:
    radial-gradient(ellipse 90% 70% at 50% 24%, rgba(180,173,157,.16), transparent 72%),
    #8b8373;
  box-shadow: inset 0 0 46px 12px rgba(40,34,23,.5), inset 0 0 120px 44px rgba(40,34,23,.22);
}
.bkt-placebar-frame {
  position: absolute;
  inset: 0;
  border-radius: 26px;
  padding: 5px;
  background: linear-gradient(160deg, #e8ca79 0%, #b28f40 26%, #7b5e27 52%, #dcbb6d 76%, #8a6c30 100%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  box-shadow: 0 12px 22px rgba(0,0,0,.5), 0 0 22px 3px rgba(200,150,70,.22), inset 0 0 14px rgba(255,225,160,.12);
  pointer-events: none;
}
/* Ranks 4-8 use .bkt-panel, the same framed stone the round columns are drawn on. */
.bkt-place-slot {
  position: absolute;
  width: 0;
  height: 0;
  pointer-events: none;
}

/* ---- Ceremony: the standings are the only place on the board that moves ---- */

/* Motes of qi drifting up out of the champion's ring. */
@keyframes bkt-mote-rise {
  0% { transform: translateY(0) scale(.5); opacity: 0; }
  18% { opacity: 1; }
  100% { transform: translateY(-190px) scale(1); opacity: 0; }
}
.bkt-champ-mote {
  position: absolute;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: radial-gradient(circle, #fff, #ffe0a4 42%, transparent 70%);
  box-shadow: 0 0 8px 2px rgba(255,214,132,.8);
  animation: bkt-mote-rise 5.2s ease-in infinite;
  pointer-events: none;
}

/* The champion's niche breathes, so first place is never a still frame. */
@keyframes bkt-champ-breathe {
  0%, 100% {
    box-shadow:
      0 24px 44px rgba(0,0,0,.66),
      0 0 34px 6px rgba(226,164,60,.30),
      inset 0 4px 0 rgba(255,240,196,.66),
      inset 0 -14px 24px rgba(0,0,0,.5);
  }
  50% {
    box-shadow:
      0 24px 44px rgba(0,0,0,.66),
      0 0 58px 16px rgba(226,170,70,.52),
      inset 0 4px 0 rgba(255,248,220,.9),
      inset 0 -14px 24px rgba(0,0,0,.5);
  }
}
`;
