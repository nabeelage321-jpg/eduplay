'use client'

import { useEffect, useRef, useState } from 'react'
import {
  MAX_PICKER_NAMES,
  NAME_PICKER_STARTER,
  nameSegments,
  parseNames,
  randomIndex,
  rotationForIndex,
  type ToolWheelSegment,
} from '@/lib/wheel-tools'
import { playEduSound, readSoundOn, storeSoundOn } from '@/lib/game-sound'

/**
 * WheelTool — the spinning wheel behind the standalone tool pages
 * (/tools/color-wheel-spinner, /tools/country-wheel,
 * /tools/random-name-picker). Original SVG wheel, synthesized sound
 * (default ON, same toggle storage as the homepage wheel), big tap
 * target for classroom screens and phones. A spin is uniform random
 * and lives only in this tab — nothing is saved on the server.
 *
 * With `editableNames`, a teacher types class names (one per line)
 * and the wheel rebuilds from them. Typed names never leave the
 * device.
 */

const SPIN_MS = 4500
const WHEEL_R = 200
const WHEEL_C = 200

function polar(angleDeg: number, radius: number): { x: number; y: number } {
  const a = (angleDeg * Math.PI) / 180
  return { x: WHEEL_C + radius * Math.cos(a), y: WHEEL_C + radius * Math.sin(a) }
}

interface WheelToolProps {
  /** Fixed segments (colour / country wheels). Ignored when editableNames. */
  segments?: ToolWheelSegment[]
  editableNames?: boolean
  /** Button label, e.g. "Spin the colour wheel". */
  spinLabel: string
  /** Result sentence prefix, e.g. "The wheel picked". */
  resultPrefix: string
  /** Accessible name for the wheel graphic. */
  wheelLabel: string
}

export default function WheelTool({
  segments: fixedSegments,
  editableNames = false,
  spinLabel,
  resultPrefix,
  wheelLabel,
}: WheelToolProps) {
  const [namesText, setNamesText] = useState(NAME_PICKER_STARTER.join('\n'))
  const segments = editableNames
    ? nameSegments(parseNames(namesText))
    : (fixedSegments ?? [])
  const [spinning, setSpinning] = useState(false)
  const [rotation, setRotation] = useState(0)
  const [result, setResult] = useState<string | null>(null)
  const [soundOn, setSoundOn] = useState(true)
  const tickTimer = useRef<ReturnType<typeof setInterval> | null>(null)
  const landTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setSoundOn(readSoundOn())
    return () => {
      if (tickTimer.current) clearInterval(tickTimer.current)
      if (landTimer.current) clearTimeout(landTimer.current)
    }
  }, [])

  const canSpin = !spinning && segments.length >= 2

  function spin() {
    if (!canSpin) return
    const index = randomIndex(segments.length)
    const target = rotationForIndex(index, segments.length, rotation)
    setResult(null)
    setSpinning(true)
    setRotation(target)
    playEduSound('click', readSoundOn())
    tickTimer.current = setInterval(() => playEduSound('tick', readSoundOn()), 140)
    landTimer.current = setTimeout(() => {
      if (tickTimer.current) clearInterval(tickTimer.current)
      setSpinning(false)
      setResult(segments[index].label)
      playEduSound('win', readSoundOn())
    }, SPIN_MS)
  }

  function toggleSound() {
    const next = !soundOn
    setSoundOn(next)
    storeSoundOn(next)
    if (next) playEduSound('click', true)
  }

  const seg = segments.length > 0 ? 360 / segments.length : 360
  const labelSize = segments.length > 16 ? 13 : segments.length > 10 ? 15 : 17

  return (
    <div style={{ textAlign: 'center' }}>
      {editableNames && (
        <div style={{ maxWidth: '420px', margin: '0 auto 1.25rem', textAlign: 'left' }}>
          <label
            htmlFor="wheel-names"
            style={{ display: 'block', fontWeight: 600, marginBottom: '0.4rem' }}
          >
            Class names — one per line
          </label>
          <textarea
            id="wheel-names"
            value={namesText}
            onChange={(e) => {
              setNamesText(e.target.value)
              setResult(null)
            }}
            rows={6}
            disabled={spinning}
            style={{
              width: '100%',
              padding: '0.75rem',
              borderRadius: 'var(--radius)',
              border: '2px solid var(--color-border, #ddd)',
              fontSize: '1rem',
              fontFamily: 'inherit',
              boxSizing: 'border-box',
            }}
          />
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', margin: '0.4rem 0 0' }}>
            Up to {MAX_PICKER_NAMES} names. Names stay on this device — nothing
            is saved on our server.
          </p>
          {segments.length < 2 && (
            <p style={{ fontSize: '0.9rem', margin: '0.4rem 0 0' }}>
              Add at least two names to spin the wheel.
            </p>
          )}
        </div>
      )}

      <div style={{ position: 'relative', width: 'min(92vw, 440px)', margin: '0 auto' }}>
        {/* Pointer at the top */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: '-6px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 0,
            height: 0,
            borderLeft: '16px solid transparent',
            borderRight: '16px solid transparent',
            borderTop: '26px solid var(--color-text-primary, #222)',
            zIndex: 2,
          }}
        />
        <svg
          viewBox="0 0 400 400"
          role="img"
          aria-label={wheelLabel}
          style={{ width: '100%', height: 'auto', display: 'block' }}
        >
          <g
            style={{
              transform: `rotate(${rotation}deg)`,
              transformOrigin: '200px 200px',
              transition: spinning
                ? `transform ${SPIN_MS}ms cubic-bezier(0.12, 0.8, 0.08, 1)`
                : 'none',
            }}
          >
            {segments.map((s, i) => {
              const a0 = i * seg
              const a1 = (i + 1) * seg
              const p0 = polar(a0, WHEEL_R)
              const p1 = polar(a1, WHEEL_R)
              const mid = polar((i + 0.5) * seg, WHEEL_R * 0.72)
              const largeArc = seg > 180 ? 1 : 0
              return (
                <g key={`${s.label}-${i}`}>
                  <path
                    d={`M ${WHEEL_C} ${WHEEL_C} L ${p0.x} ${p0.y} A ${WHEEL_R} ${WHEEL_R} 0 ${largeArc} 1 ${p1.x} ${p1.y} Z`}
                    fill={s.colour}
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                  <text
                    x={mid.x}
                    y={mid.y}
                    fill={s.textColour}
                    fontSize={labelSize}
                    fontWeight="700"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${(i + 0.5) * seg + 90} ${mid.x} ${mid.y})`}
                  >
                    {s.label}
                  </text>
                </g>
              )
            })}
          </g>
          <circle cx={WHEEL_C} cy={WHEEL_C} r="34" fill="#ffffff" stroke="#ddd" strokeWidth="2" />
          <text
            x={WHEEL_C}
            y={WHEEL_C}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="22"
            aria-hidden="true"
          >
            🎡
          </text>
        </svg>
      </div>

      <div
        aria-live="polite"
        style={{
          minHeight: '2.2rem',
          fontSize: 'clamp(1.25rem, 4vw, 1.75rem)',
          fontWeight: 700,
          fontFamily: 'var(--font-display)',
          margin: '1rem 0 0.75rem',
        }}
      >
        {spinning
          ? 'Spinning…'
          : result
            ? `${resultPrefix}: ${result}!`
            : 'Tap spin and see where it lands'}
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={spin}
          disabled={!canSpin}
          style={{
            padding: '1rem 2.5rem',
            fontSize: '1.2rem',
            fontWeight: 700,
            border: 'none',
            borderRadius: '999px',
            background: 'var(--gradient-btn)',
            color: '#fff',
            cursor: canSpin ? 'pointer' : 'not-allowed',
            opacity: canSpin ? 1 : 0.6,
            minHeight: '56px',
          }}
        >
          {spinning ? 'Spinning…' : spinLabel}
        </button>
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={soundOn}
          style={{
            padding: '1rem 1.25rem',
            fontSize: '1rem',
            fontWeight: 600,
            borderRadius: '999px',
            border: '2px solid var(--color-border, #ddd)',
            background: 'transparent',
            color: 'var(--color-text-primary)',
            cursor: 'pointer',
            minHeight: '56px',
          }}
        >
          {soundOn ? '🔊 Sound on' : '🔇 Sound off'}
        </button>
      </div>
    </div>
  )
}
