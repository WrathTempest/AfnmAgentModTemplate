import React, { useState } from 'react';
import { announcer } from '../../data/characters/announcer';
import type { CommentaryLine } from './useCommentaryQueue';

/* The announcer cut-in, modelled on the auction's bidder cut-ins. He is a black
 * silhouette like the crowd (his full-body sprite, brightness(0)), stood at the far
 * right and slightly larger than the front row, breathing. The speech bubble above him
 * carries the commentary and is the readable part; it fades in on each new line. The tail
 * is placed at the sprite's measured centre so it always points at his head. */

const ANNOUNCER_H = 404; // slightly larger than the crowd's front row
const ANNOUNCER_BOTTOM = -150; // legs sink below the screen
const BUBBLE_W = 340;
const BUBBLE_RIGHT = 6; // bubble's right edge, from the figure's right edge
const HEAD_NUDGE = -15; // + moves the tail left, - right, if the sprite's head is off-centre

const CSS = `
@keyframes annBreath { 0%,100%{transform:scale(1)} 50%{transform:scale(1.02)} }
@keyframes annBubbleIn { 0%{opacity:0;transform:translateY(10px) scale(.96)} 100%{opacity:1;transform:translateY(0) scale(1)} }
`;

const TAIL_BORDER = '1px solid rgba(244,220,149,.55)';
const BUBBLE_BG = 'rgba(18,12,6,.97)';

interface TournamentAnnouncerProps {
  line: CommentaryLine | null;
  characterName?: string;
}

export const TournamentAnnouncer: React.FC<TournamentAnnouncerProps> = ({ line }) => {
  // Rendered figure width (height is fixed, so width follows the sprite's aspect). The
  // head sits at its horizontal centre, half a width in from the figure's right edge.
  const [figW, setFigW] = useState(200);
  const tailRight = Math.max(20, Math.min(BUBBLE_W - 24, figW / 2 - BUBBLE_RIGHT + HEAD_NUDGE));

  return (
    <div style={{ position: 'absolute', right: 16, bottom: 0, zIndex: 5, pointerEvents: 'none' }}>
      <style>{CSS}</style>

      {line && (
        <div
          key={line.id}
          style={{
            position: 'absolute',
            bottom: ANNOUNCER_H + ANNOUNCER_BOTTOM + 8, // just above the silhouette's head
            right: BUBBLE_RIGHT,
            width: BUBBLE_W,
            animation: 'annBubbleIn 260ms ease-out both',
          }}
        >
          <div
            style={{
              position: 'relative',
              background: `linear-gradient(180deg, rgba(30,21,11,.97), ${BUBBLE_BG})`,
              border: TAIL_BORDER,
              borderRadius: 12,
              padding: '12px 16px',
              boxShadow: '0 6px 18px rgba(0,0,0,.55)',
            }}
          >
            <span
              style={{
                fontFamily: 'normalFont',
                fontSize: 17,
                lineHeight: 1.32,
                color: '#f4dc95',
                textShadow: '0 1px 2px rgba(0,0,0,.75)',
              }}
            >
              {line.text}
            </span>
            <div
              style={{
                position: 'absolute',
                right: tailRight,
                bottom: -7,
                width: 14,
                height: 14,
                transform: 'rotate(45deg)',
                background: BUBBLE_BG,
                borderRight: TAIL_BORDER,
                borderBottom: TAIL_BORDER,
              }}
            />
          </div>
        </div>
      )}

      {/* warm base glow so the figure is seated, not floating (centred under the sprite) */}
      <div
        style={{
          position: 'absolute',
          right: 0,
          bottom: 0,
          width: figW,
          height: 150,
          background:
            'radial-gradient(60% 60% at 50% 100%, rgba(174,122,56,.4), rgba(0,0,0,0) 70%)',
        }}
      />

      {/* the announcer: a black silhouette on the far right, breathing */}
      <div
        style={{
          position: 'absolute',
          right: 0,
          bottom: ANNOUNCER_BOTTOM,
          height: ANNOUNCER_H,
          transformOrigin: 'bottom center',
          animation: 'annBreath 6.5s ease-in-out infinite',
        }}
      >
        <img
          src={announcer.image}
          alt=""
          onLoad={(e) => {
            const im = e.currentTarget;
            if (im.naturalHeight > 0) setFigW((ANNOUNCER_H * im.naturalWidth) / im.naturalHeight);
          }}
          style={{
            height: '100%',
            width: 'auto',
            display: 'block',
            filter: 'brightness(0) drop-shadow(0 -1px 2px rgba(160,120,60,0.4))',
          }}
        />
      </div>
    </div>
  );
};
