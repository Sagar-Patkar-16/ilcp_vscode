'use client'

import { SCORE_LABELS, SCORE_SCALE } from '@/lib/risk-workflow'
import { SimpleSelect } from '../simple-select'

type Dimension = keyof typeof SCORE_LABELS

const optionsFor = (dimension: Dimension) => SCORE_SCALE.map((n) => `${n} · ${SCORE_LABELS[dimension][n - 1]}`)

export function ScoreSelect({
  id,
  dimension,
  value,
  onChange,
  invalid,
  max,
}: {
  id: string
  dimension: Dimension
  value?: number
  onChange: (value: number | undefined) => void
  invalid?: boolean
  max?: number
}) {
  const options = optionsFor(dimension).slice(0, max ?? SCORE_SCALE.length)
  return (
    <SimpleSelect
      id={id}
      value={value ? optionsFor(dimension)[value - 1] : ''}
      onChange={(v) => onChange(v ? Number.parseInt(v, 10) : undefined)}
      options={options}
      placeholder="Select score"
      invalid={invalid}
    />
  )
}
