/** The skin vocabulary shared by the head script, the layouts and analytics. */
export const SKINS = ['emerald', 'bordeaux', 'graphite'] as const;
export const TYPES = ['soft', 'engraved'] as const;
export const HEROES = ['split', 'foil'] as const;

export type Skin = (typeof SKINS)[number];
export type TypePair = (typeof TYPES)[number];
export type Hero = (typeof HEROES)[number];

/** What a visitor sees with no JavaScript, and in link previews. */
export const DEFAULT_SKIN: Skin = 'emerald';
export const DEFAULT_TYPE: TypePair = 'soft';
/** The type pairing each skin ships with unless ?type= says otherwise. */
export const SKIN_TYPE: Record<Skin, TypePair> = { emerald: 'soft', bordeaux: 'engraved', graphite: 'engraved' };
/** How long a random pick is remembered in the browser. */
export const PICK_TTL_MS = 24 * 60 * 60 * 1000;
export const PICK_KEY = 'aw-skin';

/** Browser-chrome colour per skin (each skin's --bg). Kept here because the head script runs before the CSS. */
export const SKIN_BG: Record<Skin, string> = { emerald: '#04120E', bordeaux: '#13070C', graphite: '#08090D' };
