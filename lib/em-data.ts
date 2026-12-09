import type { HistoryEntry } from '@/components/ilcp/ops/ops-shared'

export const GRADES = ['A', 'B', 'C', 'D'] as const
export type Grade = (typeof GRADES)[number]

export const SAMPLE_TYPES = ['Viable air (active)', 'Settle plate', 'Contact plate', 'Glove print', 'Non-viable ≥0.5 µm'] as const
export type EmSampleType = (typeof SAMPLE_TYPES)[number]

export const LEVELS = ['Pending', 'Within limits', 'Alert', 'Action'] as const
export type Level = (typeof LEVELS)[number]

export const RECORD_STATUSES = ['Sampled', 'Incubating', 'Result entered', 'Under review', 'Closed'] as const
export type RecordStatus = (typeof RECORD_STATUSES)[number]

export const REVIEW_STATUSES = ['Not required', 'Pending', 'In review', 'Completed'] as const
export type ReviewStatus = (typeof REVIEW_STATUSES)[number]

export type MonitoringPoint = {
  id: string
  location: string
  room: string
  grade: Grade
  sampleType: EmSampleType
  unit: string
  alertLevel: number
  actionLevel: number
  frequency: string
  trend: number[]
}

export type LevelReview = {
  status: ReviewStatus
  reviewer: string
  date?: string
  assessment: string
  impact?: string
  actions?: string[]
}

export type EmRecord = {
  id: string
  pointId: string
  sampleRef: string
  date: string
  sampledBy: string
  shift: string
  result: number | null
  status: RecordStatus
  incubation: string
  organism?: string
  relatedAction?: string
  alertReview?: LevelReview
  actionReview?: LevelReview
  closure?: string
  history: HistoryEntry[]
}

export const TREND_WEEKS = ['W32', 'W33', 'W34', 'W35', 'W36', 'W37', 'W38', 'W39', 'W40', 'W41']

export const points: MonitoringPoint[] = [
  { id: 'EMP-A-01', location: 'Filling line 1 · needle zone', room: 'FL-101', grade: 'A', sampleType: 'Viable air (active)', unit: 'CFU/m³', alertLevel: 1, actionLevel: 2, frequency: 'Every batch', trend: [0, 0, 0, 0, 0, 1, 0, 0, 0, 0] },
  { id: 'EMP-A-02', location: 'Filling line 1 · stopper bowl', room: 'FL-101', grade: 'A', sampleType: 'Settle plate', unit: 'CFU/4 h', alertLevel: 1, actionLevel: 2, frequency: 'Every batch', trend: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1] },
  { id: 'EMP-A-03', location: 'Operator gloves · RABS ports', room: 'FL-101', grade: 'A', sampleType: 'Glove print', unit: 'CFU/glove', alertLevel: 1, actionLevel: 2, frequency: 'Every session', trend: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { id: 'EMP-B-01', location: 'Aseptic corridor · centre', room: 'CR-102', grade: 'B', sampleType: 'Viable air (active)', unit: 'CFU/m³', alertLevel: 5, actionLevel: 10, frequency: 'Daily', trend: [1, 2, 0, 1, 3, 2, 1, 2, 1, 2] },
  { id: 'EMP-B-02', location: 'Gowning room · bench', room: 'GR-103', grade: 'B', sampleType: 'Contact plate', unit: 'CFU/plate', alertLevel: 3, actionLevel: 5, frequency: 'Daily', trend: [1, 0, 2, 1, 1, 2, 3, 1, 2, 6] },
  { id: 'EMP-B-03', location: 'Aseptic corridor · return grille', room: 'CR-102', grade: 'B', sampleType: 'Non-viable ≥0.5 µm', unit: 'particles/m³', alertLevel: 2800, actionLevel: 3520, frequency: 'Continuous', trend: [1650, 1720, 1810, 1590, 1900, 2050, 1870, 2110, 1980, 1940] },
  { id: 'EMP-C-01', location: 'Compounding room · vessel 2', room: 'CP-104', grade: 'C', sampleType: 'Settle plate', unit: 'CFU/4 h', alertLevel: 25, actionLevel: 50, frequency: 'Weekly', trend: [8, 11, 9, 14, 12, 16, 18, 21, 31, 17] },
  { id: 'EMP-C-02', location: 'Compounding room · floor drain', room: 'CP-104', grade: 'C', sampleType: 'Contact plate', unit: 'CFU/plate', alertLevel: 15, actionLevel: 25, frequency: 'Weekly', trend: [6, 9, 7, 10, 12, 9, 14, 11, 27, 13] },
  { id: 'EMP-D-01', location: 'Component washing area', room: 'WA-105', grade: 'D', sampleType: 'Viable air (active)', unit: 'CFU/m³', alertLevel: 100, actionLevel: 200, frequency: 'Weekly', trend: [42, 55, 61, 48, 70, 58, 66, 52, 64, 59] },
]

export const records: EmRecord[] = [
  {
    id: 'EMR-26-1041',
    pointId: 'EMP-A-01',
    sampleRef: 'VA-FL1-261012-01',
    date: '2026-10-12',
    sampledBy: 'J. Pereira',
    shift: 'Shift A',
    result: null,
    status: 'Incubating',
    incubation: 'TSA · 30–35 °C · 3 d, then 20–25 °C · 2 d',
    history: [{ at: '2026-10-12T07:40:00Z', actor: 'J. Pereira', action: 'Sample taken', detail: 'Batch F26-1188 filling start.' }],
  },
  {
    id: 'EMR-26-1040',
    pointId: 'EMP-A-03',
    sampleRef: 'GP-FL1-261012-04',
    date: '2026-10-12',
    sampledBy: 'J. Pereira',
    shift: 'Shift A',
    result: null,
    status: 'Incubating',
    incubation: 'TSA · 30–35 °C · 3 d, then 20–25 °C · 2 d',
    history: [{ at: '2026-10-12T11:15:00Z', actor: 'J. Pereira', action: 'Sample taken' }],
  },
  {
    id: 'EMR-26-1038',
    pointId: 'EMP-B-02',
    sampleRef: 'CP-GR3-261009-02',
    date: '2026-10-09',
    sampledBy: 'L. Fernandes',
    shift: 'Shift B',
    result: 6,
    status: 'Under review',
    incubation: 'TSA with neutraliser · 30–35 °C · 5 d',
    organism: 'Micrococcus luteus (presumptive)',
    relatedAction: 'DEV-26-0412',
    alertReview: { status: 'Completed', reviewer: 'S. Rao', date: '2026-10-12', assessment: 'Result exceeds alert and action level. Escalated to action-level review.' },
    actionReview: {
      status: 'In review',
      reviewer: 'M. Das',
      assessment: 'Gowning bench contact plate at 6 CFU against an action level of 5. Organism consistent with skin flora.',
      impact: 'No direct product contact. Batches filled 9–12 Oct under assessment.',
      actions: ['Deviation DEV-26-0412 raised', 'Re-sanitise gowning bench and resample for 3 consecutive days', 'Retrain gowning staff on bench wipe-down'],
    },
    history: [
      { at: '2026-10-12T10:00:00Z', actor: 'S. Rao', action: 'Escalated to action-level review' },
      { at: '2026-10-12T09:30:00Z', actor: 'L. Fernandes', action: 'Result entered', detail: '6 CFU/plate.' },
      { at: '2026-10-09T14:20:00Z', actor: 'L. Fernandes', action: 'Sample taken' },
    ],
  },
  {
    id: 'EMR-26-1036',
    pointId: 'EMP-A-02',
    sampleRef: 'SP-FL1-261008-03',
    date: '2026-10-08',
    sampledBy: 'J. Pereira',
    shift: 'Shift A',
    result: 1,
    status: 'Under review',
    incubation: 'TSA · 30–35 °C · 3 d, then 20–25 °C · 2 d',
    organism: 'Staphylococcus epidermidis (presumptive)',
    alertReview: {
      status: 'In review',
      reviewer: 'S. Rao',
      assessment: 'Single colony on Grade A settle plate. Alert level reached.',
      impact: 'Batch F26-1182 sterility results pending. No adjacent excursions.',
      actions: ['Review operator interventions during exposure', 'Confirm organism identification'],
    },
    actionReview: { status: 'Not required', reviewer: '—', assessment: 'Action level not reached.' },
    history: [
      { at: '2026-10-13T08:10:00Z', actor: 'S. Rao', action: 'Alert-level review started' },
      { at: '2026-10-13T07:45:00Z', actor: 'J. Pereira', action: 'Result entered', detail: '1 CFU/4 h.' },
    ],
  },
  {
    id: 'EMR-26-1035',
    pointId: 'EMP-B-01',
    sampleRef: 'VA-CR2-261008-01',
    date: '2026-10-08',
    sampledBy: 'L. Fernandes',
    shift: 'Shift B',
    result: 2,
    status: 'Result entered',
    incubation: 'TSA · 30–35 °C · 5 d',
    history: [{ at: '2026-10-13T07:30:00Z', actor: 'L. Fernandes', action: 'Result entered' }],
  },
  {
    id: 'EMR-26-1033',
    pointId: 'EMP-C-01',
    sampleRef: 'SP-CP4-261001-02',
    date: '2026-10-01',
    sampledBy: 'R. Pillai',
    shift: 'Shift A',
    result: 31,
    status: 'Closed',
    incubation: 'TSA · 30–35 °C · 5 d',
    organism: 'Bacillus spp.',
    alertReview: {
      status: 'Completed',
      reviewer: 'S. Rao',
      date: '2026-10-07',
      assessment: 'Alert-level excursion. Coincided with vessel 2 maintenance on 1 Oct.',
      impact: 'No product exposed. Grade C compounding area.',
      actions: ['Post-maintenance clean verified', 'Follow-up sample W41 within limits (17 CFU)'],
    },
    actionReview: { status: 'Not required', reviewer: '—', assessment: 'Action level not reached.' },
    closure: 'Attributed to maintenance activity. Follow-up result within limits. No trend identified. Closed without further action.',
    history: [
      { at: '2026-10-09T16:00:00Z', actor: 'M. Das', action: 'Record closed' },
      { at: '2026-10-07T11:00:00Z', actor: 'S. Rao', action: 'Alert-level review completed' },
    ],
  },
  {
    id: 'EMR-26-1028',
    pointId: 'EMP-C-02',
    sampleRef: 'CP-CP4-260930-05',
    date: '2026-09-30',
    sampledBy: 'R. Pillai',
    shift: 'Shift A',
    result: 27,
    status: 'Closed',
    incubation: 'TSA with neutraliser · 30–35 °C · 5 d',
    organism: 'Pseudomonas spp.',
    relatedAction: 'CAPA-26-077',
    alertReview: { status: 'Completed', reviewer: 'S. Rao', date: '2026-10-05', assessment: 'Exceeds action level. Escalated.' },
    actionReview: {
      status: 'Completed',
      reviewer: 'M. Das',
      date: '2026-10-08',
      assessment: 'Gram-negative organism at floor drain. Drain sanitisation frequency found insufficient.',
      impact: 'No product impact. Drain not in product pathway.',
      actions: ['CAPA-26-077: increase drain sanitisation to twice weekly', 'Add sporicidal agent to rotation'],
    },
    closure: 'Root cause linked to drain sanitisation frequency. CAPA-26-077 implemented. Subsequent result 13 CFU, within limits.',
    history: [
      { at: '2026-10-10T15:00:00Z', actor: 'M. Das', action: 'Record closed' },
      { at: '2026-10-08T12:00:00Z', actor: 'M. Das', action: 'Action-level review completed' },
    ],
  },
  {
    id: 'EMR-26-1030',
    pointId: 'EMP-B-03',
    sampleRef: 'NV-CR2-261006',
    date: '2026-10-06',
    sampledBy: 'System',
    shift: 'Continuous',
    result: 1980,
    status: 'Closed',
    incubation: 'Not applicable',
    history: [{ at: '2026-10-07T08:00:00Z', actor: 'S. Rao', action: 'Daily summary reviewed and closed' }],
  },
  {
    id: 'EMR-26-1026',
    pointId: 'EMP-D-01',
    sampleRef: 'VA-WA5-261005-01',
    date: '2026-10-05',
    sampledBy: 'R. Pillai',
    shift: 'Shift B',
    result: 64,
    status: 'Closed',
    incubation: 'TSA · 30–35 °C · 5 d',
    history: [{ at: '2026-10-10T09:00:00Z', actor: 'S. Rao', action: 'Reviewed and closed' }],
  },
  {
    id: 'EMR-26-1024',
    pointId: 'EMP-A-01',
    sampleRef: 'VA-FL1-261005-01',
    date: '2026-10-05',
    sampledBy: 'J. Pereira',
    shift: 'Shift A',
    result: 0,
    status: 'Closed',
    incubation: 'TSA · 30–35 °C · 3 d, then 20–25 °C · 2 d',
    history: [{ at: '2026-10-10T09:00:00Z', actor: 'S. Rao', action: 'Reviewed and closed' }],
  },
]

export const getPoint = (id: string) => points.find((p) => p.id === id)
export const getRecord = (id: string) => records.find((r) => r.id === id)

export function levelFor(result: number | null, point?: MonitoringPoint): Level {
  if (result === null || !point) return 'Pending'
  if (result >= point.actionLevel) return 'Action'
  if (result >= point.alertLevel) return 'Alert'
  return 'Within limits'
}

export const recordLevel = (r: EmRecord) => levelFor(r.result, getPoint(r.pointId))
