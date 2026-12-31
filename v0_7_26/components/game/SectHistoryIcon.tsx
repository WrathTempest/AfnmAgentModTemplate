import { SvgIcon, type SvgIconProps } from '@mui/material';
import type { ReactNode } from 'react';
import type { SectHistoryEntryKind } from '../../util/sectHistory';

// Engraved chronicle marks, matching the game's physical-stat and childhood glyphs.
const historyGlyphs: Record<SectHistoryEntryKind, ReactNode> = {
  joined: (
    <>
      <path d="M5 17c7 0 13-4 19-10 6 6 12 10 19 10M9 19h30M11 19v23M37 19v23M7 42h8M33 42h8M15 24h18M19 24v18M29 24v18" />
      <path d="m17 15 7-4 7 4M21 42l3-9 3 9" strokeOpacity=".5" />
      <path d="M5 31 9 26M39 26l4 5" />
    </>
  ),
  inducted: (
    <>
      <path
        d="M24 3v6M20 5q4-4 8 0M16 10h16l4 6v20l-5 5H17l-5-5V16Z"
        fill="currentColor"
        fillOpacity=".13"
      />
      <path d="M17 17h14v17H17ZM19 29l5-9 5 9M21 29h6M21 41l-2 5M24 41v5M27 41l2 5" />
      <circle cx="24" cy="13" r="1" fill="currentColor" />
    </>
  ),
  rankAdvanced: (
    <>
      <path
        d="m9 5 7 4 19 24-4 3L12 12ZM39 5l-7 4-19 24 4 3 19-24Z"
        fill="currentColor"
        fillOpacity=".18"
      />
      <path d="m26 34 10-8M12 26l10 8M32 35l5 6M16 35l-5 6M34 43l5-4M9 39l5 4M9 43l-3 2M39 43l3 2" />
      <path d="M21 6h6M24 3v6" strokeOpacity=".6" />
    </>
  ),
  realmAdvanced: (
    <>
      <path
        d="M24 42C12 42 6 35 5 26c9 0 16 5 19 16ZM24 42c12 0 18-7 19-16-9 0-16 5-19 16Z"
        fill="currentColor"
        fillOpacity=".12"
      />
      <path d="M24 42c-8-7-9-15 0-24 9 9 8 17 0 24ZM12 44h24M24 13V3m-4 5 4-5 4 5M13 22c-4-5 3-7 0-12M35 22c4-5-3-7 0-12" />
    </>
  ),
  altarCompressed: (
    <>
      <path d="M9 32h30v5H9ZM6 42h36M14 37l-3 5M34 37l3 5M13 29h22" />
      <circle cx="24" cy="19" r="6" fill="currentColor" fillOpacity=".25" />
      <path
        d="M24 3v7M6 19h8M34 19h8M10 8l6 6M38 8l-6 6M21 7l3 3 3-3M10 16l4 3-4 3M38 16l-4 3 4 3"
        strokeOpacity=".7"
      />
      <path d="m24 16 2 3-2 3-2-3Z" fill="currentColor" />
    </>
  ),
  breakthroughFailed: (
    <>
      <path d="M21 9C10 9 5 23 12 32l5-2 2 6M28 10c11 2 15 15 8 24l-6-2-3 7" />
      <path d="m25 6-5 13 9 5-7 18M8 15l-4-5M39 15l5-4M7 34l-4 4M39 36l4 4" />
      <path d="M17 15c-5 4-6 9-3 14M31 16c5 5 5 9 2 13" strokeOpacity=".45" />
    </>
  ),
  died: (
    <>
      <path d="M14 32V13q10-13 20 0v19Z" fill="currentColor" fillOpacity=".12" />
      <path d="M11 32h26v5H11ZM7 42h34M17 37l-3 5M31 37l3 5M24 14v12M21 17h6M21 23h6" />
      <path d="M6 31V20M42 31V20M6 15c-4-4 3-6 0-10M42 15c4-4-3-6 0-10" strokeOpacity=".6" />
    </>
  ),
  lost: (
    <>
      <path d="M6 34 18 14l9 15M22 23l7-10 12 21M14 22l4 3 3-2M4 38h22c5 0 5-5 1-5M20 43h19c5 0 6-6 1-6M5 43h8" />
      <path d="M32 5a10 10 0 1 0 10 13A10 10 0 0 1 32 5Z" fill="currentColor" fillOpacity=".15" />
      <path d="m8 9 5 5M13 9l-5 5" strokeOpacity=".7" />
    </>
  ),
  absent: (
    <>
      <path d="M32 5a10 10 0 1 0 10 13A10 10 0 0 1 32 5Z" fill="currentColor" fillOpacity=".15" />
      <path d="m6 34 12-20 9 15M22 23l7-10 12 21M14 22l4 3 3-2M4 38h22c5 0 5-5 1-5M20 43h19c5 0 6-6 1-6M5 43h8" />
    </>
  ),
  departed: (
    <>
      <path
        d="M13 44 21 4M16 28l5 1M18 18l5 1M20 8l4 1M22 15l12 4 5 12-4 6-14-4-2-7Z"
        fill="currentColor"
        fillOpacity=".12"
      />
      <path d="m22 15 6 12 11 4M28 27l-7 6M28 27l7 10M8 43h4M28 43h12" />
      <path d="M31 9c6 0 9 2 11 5M35 5c5 0 8 2 10 5" strokeOpacity=".5" />
    </>
  ),
  returned: (
    <>
      <path d="M7 23c6 0 11-3 17-8 6 5 11 8 17 8M11 26h26M14 26v16M34 26v16M9 42h30M21 42V31h6v11" />
      <path d="M6 13c7-8 19-10 29-3M31 5l4 5-7 1" />
      <path d="M5 34h5M38 34h5M4 38h5M39 38h5" strokeOpacity=".5" />
    </>
  ),
  misc: (
    <>
      <path
        d="M11 8h22v28H13M11 8a4 4 0 1 0-4 4V8M7 12v25a4 4 0 0 0 4 4h23a3 3 0 0 0 0-6H13a3 3 0 0 0 0 6"
        fill="currentColor"
        fillOpacity=".1"
      />
      <path d="M13 15h12M13 21h8M13 27h5M39 6l4 2-11 20-4-2ZM28 26l4 2-8 6Z" />
      <path d="m38 11 4 2M36 15l4 2" strokeOpacity=".5" />
    </>
  ),
};

export const SectHistoryIcon = ({
  kind,
  ...props
}: SvgIconProps & { kind: SectHistoryEntryKind }) => (
  <SvgIcon viewBox="0 0 48 48" {...props}>
    <g
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {historyGlyphs[kind]}
    </g>
  </SvgIcon>
);
