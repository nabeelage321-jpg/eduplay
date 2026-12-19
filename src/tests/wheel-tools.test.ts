import { describe, expect, it } from 'vitest'
import {
  COLOR_WHEEL_SEGMENTS,
  COUNTRY_WHEEL_SEGMENTS,
  MAX_PICKER_NAMES,
  indexAtPointer,
  nameSegments,
  parseNames,
  randomIndex,
  rotationForIndex,
} from '@/lib/wheel-tools'

describe('wheel tool segments', () => {
  it('colour wheel has twelve unique colours', () => {
    expect(COLOR_WHEEL_SEGMENTS).toHaveLength(12)
    const labels = COLOR_WHEEL_SEGMENTS.map((s) => s.label)
    expect(new Set(labels).size).toBe(12)
  })

  it('country wheel has twenty-four unique countries', () => {
    expect(COUNTRY_WHEEL_SEGMENTS).toHaveLength(24)
    const labels = COUNTRY_WHEEL_SEGMENTS.map((s) => s.label)
    expect(new Set(labels).size).toBe(24)
  })

  it('neighbouring country slices never share a colour', () => {
    for (let i = 0; i < COUNTRY_WHEEL_SEGMENTS.length; i++) {
      const next = COUNTRY_WHEEL_SEGMENTS[(i + 1) % COUNTRY_WHEEL_SEGMENTS.length]
      expect(COUNTRY_WHEEL_SEGMENTS[i].colour).not.toBe(next.colour)
    }
  })
})

describe('parseNames', () => {
  it('splits lines and commas, trims, drops blanks', () => {
    expect(parseNames('Ali\n Sara ,Ahmed\n\n  \nFatima')).toEqual([
      'Ali',
      'Sara',
      'Ahmed',
      'Fatima',
    ])
  })

  it('keeps duplicate names as separate slices', () => {
    expect(parseNames('Ali\nAli')).toEqual(['Ali', 'Ali'])
  })

  it('caps at the maximum so slices stay readable', () => {
    const many = Array.from({ length: 60 }, (_, i) => `Name ${i}`).join('\n')
    expect(parseNames(many)).toHaveLength(MAX_PICKER_NAMES)
  })

  it('empty input gives no names', () => {
    expect(parseNames('  \n , ')).toEqual([])
  })
})

describe('nameSegments', () => {
  it('cycles colours so neighbours differ', () => {
    const segs = nameSegments(['A', 'B', 'C', 'D', 'E'])
    for (let i = 0; i < segs.length - 1; i++) {
      expect(segs[i].colour).not.toBe(segs[i + 1].colour)
    }
  })
})

describe('rotationForIndex', () => {
  it('lands the chosen segment under the top pointer', () => {
    for (const count of [2, 12, 24, 40]) {
      for (let index = 0; index < count; index++) {
        const rotation = rotationForIndex(index, count, 0)
        expect(indexAtPointer(rotation, count)).toBe(index)
      }
    }
  })

  it('always spins forward at least five full turns', () => {
    for (const from of [0, 720, 1234.5, 100000]) {
      const rotation = rotationForIndex(3, 12, from)
      expect(rotation - from).toBeGreaterThanOrEqual(360 * 5)
    }
  })

  it('stays correct across repeated spins', () => {
    let rotation = 0
    for (const index of [0, 11, 5, 5, 23, 1]) {
      rotation = rotationForIndex(index, 24, rotation)
      expect(indexAtPointer(rotation, 24)).toBe(index)
    }
  })
})

describe('randomIndex', () => {
  it('stays in range', () => {
    for (let i = 0; i < 500; i++) {
      const index = randomIndex(12)
      expect(index).toBeGreaterThanOrEqual(0)
      expect(index).toBeLessThan(12)
    }
  })
})
