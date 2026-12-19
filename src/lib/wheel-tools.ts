/**
 * Wheel tools — pure helpers for the standalone SEO tool pages
 * (/tools/color-wheel-spinner, /tools/country-wheel,
 * /tools/random-name-picker), 2026-12-19.
 *
 * These target the random-wheel search intent teachers use in class:
 * spin a wheel, land on one fair random pick. Nothing is saved on
 * the server — a spin lives only in the browser tab, and names a
 * teacher types into the name picker never leave the device.
 *
 * The pointer sits at the top of the wheel (270 degrees in SVG
 * coordinates: x right, y down, angles clockwise from 3 o'clock),
 * the same convention as the homepage spin wheel (src/lib/spin-wheel.ts).
 */

export interface ToolWheelSegment {
  label: string
  /** Slice fill colour. */
  colour: string
  /** Readable text colour on that fill. */
  textColour: string
}

/** Twelve clear classroom colours, in rainbow order. */
export const COLOR_WHEEL_SEGMENTS: ToolWheelSegment[] = [
  { label: 'Red', colour: '#e53935', textColour: '#ffffff' },
  { label: 'Orange', colour: '#fb8c00', textColour: '#ffffff' },
  { label: 'Yellow', colour: '#fdd835', textColour: '#4e342e' },
  { label: 'Green', colour: '#43a047', textColour: '#ffffff' },
  { label: 'Teal', colour: '#00897b', textColour: '#ffffff' },
  { label: 'Blue', colour: '#1e88e5', textColour: '#ffffff' },
  { label: 'Purple', colour: '#8e24aa', textColour: '#ffffff' },
  { label: 'Pink', colour: '#ec407a', textColour: '#ffffff' },
  { label: 'Brown', colour: '#6d4c41', textColour: '#ffffff' },
  { label: 'Grey', colour: '#757575', textColour: '#ffffff' },
  { label: 'Black', colour: '#212121', textColour: '#ffffff' },
  { label: 'White', colour: '#fafafa', textColour: '#212121' },
]

/**
 * Twenty-four countries spread across every continent, so a spin can
 * start a geography talk wherever it lands. Colours cycle through a
 * fixed palette so neighbouring slices never match.
 */
const COUNTRY_NAMES = [
  'Pakistan', 'India', 'China', 'Japan', 'Australia', 'Egypt',
  'Kenya', 'Nigeria', 'France', 'Germany', 'Spain', 'Italy',
  'United Kingdom', 'Canada', 'United States', 'Mexico', 'Brazil',
  'Argentina', 'Turkey', 'Saudi Arabia', 'Indonesia', 'Thailand',
  'South Korea', 'New Zealand',
]

const COUNTRY_PALETTE = [
  '#1e88e5', '#e53935', '#43a047', '#fb8c00',
  '#8e24aa', '#00897b', '#ec407a', '#5e35b1',
]

export const COUNTRY_WHEEL_SEGMENTS: ToolWheelSegment[] = COUNTRY_NAMES.map(
  (label, i) => ({
    label,
    colour: COUNTRY_PALETTE[i % COUNTRY_PALETTE.length],
    textColour: '#ffffff',
  }),
)

/** Starter names shown on the name picker before a teacher edits them. */
export const NAME_PICKER_STARTER = [
  'Ali', 'Sara', 'Ahmed', 'Fatima', 'Hassan', 'Ayesha',
  'Bilal', 'Maryam', 'Usman', 'Zainab', 'Hamza', 'Noor',
]

/** Turn typed names into wheel segments, cycling the palette. */
export function nameSegments(names: string[]): ToolWheelSegment[] {
  return names.map((label, i) => ({
    label,
    colour: COUNTRY_PALETTE[i % COUNTRY_PALETTE.length],
    textColour: '#ffffff',
  }))
}

/**
 * Parse the name-picker textarea: one name per line (commas also
 * split), blanks dropped, duplicates kept (two students can share a
 * name), capped so slices stay readable.
 */
export const MAX_PICKER_NAMES = 40

export function parseNames(text: string): string[] {
  return text
    .split(/[\n,]+/)
    .map((n) => n.trim())
    .filter((n) => n.length > 0)
    .slice(0, MAX_PICKER_NAMES)
}

/** A uniform random index in [0, count). */
export function randomIndex(count: number): number {
  return Math.floor(Math.random() * count)
}

/**
 * Rotation (degrees, clockwise) that brings segment `index` of
 * `count` under the pointer at the top (270 degrees), starting from
 * rotation `from`. Always spins forward at least five full turns.
 */
export function rotationForIndex(
  index: number,
  count: number,
  from: number,
): number {
  const seg = 360 / count
  const centre = (index + 0.5) * seg
  const want = (((270 - centre) % 360) + 360) % 360
  let r = Math.ceil(from / 360) * 360 + want
  while (r - from < 360 * 5) r += 360
  return r
}

/** Which segment sits under the top pointer at a given rotation. */
export function indexAtPointer(rotation: number, count: number): number {
  const seg = 360 / count
  const angle = (((270 - rotation) % 360) + 360) % 360
  return Math.floor(angle / seg) % count
}
