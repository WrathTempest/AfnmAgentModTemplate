import type { ReactNode } from 'react';

/**
 * Glyphs used by the childhood background cards. Mods can add entries keyed by
 * their background name through `api.components.childhoodGlyphs`.
 */
export const childhoodGlyphs: Record<string, ReactNode> = {
  Troubadour: (
    <>
      <path
        d="m28 6 6 3-9 18c5 6 3 12-2 15s-12 1-15-4-1-11 7-13Z"
        fill="currentColor"
        fillOpacity=".18"
      />
      <path d="m28 6 2-3 7 3-3 3M29 12l5 2M26 17l5 2M16 27l-5 9M19 28l-5 10M22 29l-5 10M10 33l10 6" />
      <circle cx="20" cy="29" r="2" />
      <path d="M35 29V19l7-2v10M35 22l7-2" />
      <ellipse cx="32.5" cy="30" rx="2.5" ry="2" fill="currentColor" />
      <ellipse cx="39.5" cy="28" rx="2.5" ry="2" fill="currentColor" />
      <path d="M7 12v6M4 15h6" strokeOpacity=".5" />
    </>
  ),
  'Beast Survivor': (
    <>
      <path
        d="M10 6c2 11-6 19-3 31 0-12 10-19 3-31ZM22 4c3 12-8 23-5 37 1-13 12-24 5-37ZM35 6c4 10-5 18-4 28 3-10 12-20 4-28Z"
        fill="currentColor"
        fillOpacity=".35"
      />
      <path d="m28 35 6 8c7-6 10-12 9-20-4 7-8 10-15 12Z" fill="currentColor" fillOpacity=".12" />
      <path d="m31 38 7-6M8 42l3-2" />
    </>
  ),
  'Forge Orphan': (
    <>
      <path d="M5 26h36l-5 7H25l-3 6H12l3-6H9Z" fill="currentColor" fillOpacity=".18" />
      <path d="M10 43h17M13 39l-3 4M23 39l4 4M30 26v-5h13l-2 5" />
      <path d="m13 7 7-4 10 10-6 6Z" fill="currentColor" fillOpacity=".3" />
      <path d="m23 18-7 9-4-3 8-9M16 7l10 10M34 5v5M40 11l-4 3M8 15l4 3" />
    </>
  ),
  "Gambler's Dredge": (
    <>
      <path d="m9 7 20 3-3 23-20-3Z" fill="currentColor" fillOpacity=".13" />
      <path d="m13 5 20 3-2 18M9 11l16 2-2 16-13-2" strokeOpacity=".5" />
      <g fill="currentColor">
        <circle cx="14" cy="15" r="1.5" />
        <circle cx="18" cy="20" r="1.5" />
        <circle cx="22" cy="25" r="1.5" />
      </g>
      <circle cx="33" cy="34" r="10" fill="currentColor" fillOpacity=".12" />
      <circle cx="33" cy="34" r="7" strokeOpacity=".5" />
      <path d="M30 31h6v6h-6ZM6 37c3 4 7 6 13 6M9 35c3 3 5 4 10 4" />
    </>
  ),
  "Alchemist's Apprentice": (
    <>
      <path d="M6 24h35c-1 10-7 15-17 15S8 34 6 24Z" fill="currentColor" fillOpacity=".16" />
      <path d="M4 24h39M13 43h22l-4-5M17 38l-4 5M10 28h27" />
      <path d="m25 24 9-18c2-4 8-1 6 3l-9 15" fill="currentColor" fillOpacity=".3" />
      <path d="m24 29 3 3-3 3-3-3ZM13 19c-6-2-7-6-6-11 7 1 11 5 10 11M11 12l7 9M23 7v4M21 9h4" />
    </>
  ),
  'Herb Tender': (
    <>
      <path
        d="M24 42V15M24 28C10 29 6 22 7 15c10 0 17 5 17 13ZM24 21C24 11 31 7 40 8c0 9-5 14-16 13ZM24 36C26 27 33 24 41 26c-2 8-8 12-17 10Z"
        fill="currentColor"
        fillOpacity=".15"
      />
      <path d="m11 19 13 9 12-15M24 36l12-6M24 16C16 12 16 7 19 3c6 3 8 8 5 13M19 43l5-5 5 5M14 38l-4-2M8 40l5 2" />
    </>
  ),
  'Fallen Noble': (
    <>
      <path
        d="M19 11c-7 1-10 7-10 15v11l7 6h16l7-6V26c0-8-3-14-10-15"
        fill="currentColor"
        fillOpacity=".15"
      />
      <path d="M19 11V6h10v5M16 16l-2 6v13l5 4h10l5-4V22l-3-6M24 5V2" />
      <path d="m26 12-5 10 7 4-7 8 3 9M17 25h4M28 21h3M16 31h5M28 33h3" />
      <path d="M29 8c10-4 15 3 12 8M40 16l-2 5M42 16l2 5" strokeOpacity=".6" />
    </>
  ),
  'Street Urchin': (
    <>
      <path d="M10 5c-2 12 1 19 9 27M15 4c-1 11 1 17 8 25M37 5c3 12-1 20-9 27M32 4c2 11-1 17-8 25" />
      <path d="m17 31 7-5 8 5-3 7H20Z" fill="currentColor" fillOpacity=".25" />
      <path d="m20 32 4-3 5 3M23 38l-4 7M26 38l4 7" />
      <path d="m20 16 5-3 5 4-2 6-7-1Z" fill="currentColor" fillOpacity=".15" />
      <path d="m23 17 3-1M5 28l3 3M39 29l4-3" strokeOpacity=".5" />
    </>
  ),
};
