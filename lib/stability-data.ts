import type { HistoryEntry } from '@/components/ilcp/ops/ops-shared'
import { daysUntil } from '@/lib/format'

export const STUDY_TYPES = ['Long-term', 'Intermediate', 'Accelerated', 'Photostability', 'In-use'] as const
export type StudyType = (typeof STUDY_TYPES)[number]

export const STUDY_STATUSES = ['Draft', 'Approved', 'Ongoing', 'On hold', 'Completed'] as const
export type StudyStatus = (typeof STUDY_STATUSES)[number]

export const PULL_STATUSES = ['Scheduled', 'Due', 'Overdue', 'In testing', 'Tested', 'Flagged'] as const
export type PullStatus = (typeof PULL_STATUSES)[number]

export const SAMPLE_STATUSES = ['In chamber', 'Pulled', 'In testing', 'Tested', 'Retained'] as const
export type SampleStatus = (typeof SAMPLE_STATUSES)[number]

export type TimePointDef = { label: string; months: number; pulled?: string; tested?: boolean; flagged?: boolean }
export type StabilityTest = { name: string; spec: string; unit: string; lower?: number; upper?: number; values: (number | null)[] }

export type StabilityStudy = {
  id: string
  title: string
  product: string
  batch: string
  condition: string
  chamber: string
  studyType: StudyType
  status: StudyStatus
  owner: string
  startDate: string
  approvedBy?: string
  approvedOn?: string
  packaging: string
  unitsPerPull: number
  timePoints: TimePointDef[]
  tests: StabilityTest[]
  linkedInvestigation?: string
  summary?: string
  history: HistoryEntry[]
}

export type TimePoint = TimePointDef & { studyId: string; scheduled: string; status: PullStatus }
export type StabilitySample = { id: string; studyId: string; timePoint: string; condition: string; location: string; quantity: number; status: SampleStatus; pulledOn?: string }

export function addMonths(iso: string, months: number) {
  const d = new Date(iso)
  d.setUTCMonth(d.getUTCMonth() + months)
  return d.toISOString().slice(0, 10)
}

export function pullStatus(tp: TimePointDef, scheduled: string): PullStatus {
  if (tp.flagged) return 'Flagged'
  if (tp.tested) return 'Tested'
  if (tp.pulled) return 'In testing'
  const days = daysUntil(scheduled)
  if (days < 0) return 'Overdue'
  if (days <= 14) return 'Due'
  return 'Scheduled'
}

export function timePointsFor(study: StabilityStudy): TimePoint[] {
  return study.timePoints.map((tp) => {
    const scheduled = addMonths(study.startDate, tp.months)
    return { ...tp, studyId: study.id, scheduled, status: study.status === 'Draft' || study.status === 'Approved' ? 'Scheduled' : pullStatus(tp, scheduled) }
  })
}

export function samplesFor(study: StabilityStudy): StabilitySample[] {
  return timePointsFor(study).map((tp) => ({
    id: `${study.id}-${tp.label}`,
    studyId: study.id,
    timePoint: tp.label,
    condition: study.condition,
    location: tp.pulled ? 'QC stability lab' : `${study.chamber} · Shelf ${Math.min(tp.months, 9) + 1}`,
    quantity: study.unitsPerPull,
    pulledOn: tp.pulled,
    status: tp.tested || tp.flagged ? (tp.months === 0 ? 'Tested' : 'Retained') : tp.pulled ? 'In testing' : 'In chamber',
  }))
}

const tp = (label: string, months: number, pulled?: string, extra: Partial<TimePointDef> = {}): TimePointDef => ({ label, months, pulled, tested: Boolean(pulled), ...extra })

export const studies: StabilityStudy[] = [
  {
    id: 'STB-26-0233',
    title: 'Amlodipine 5 mg · long-term ICH',
    product: 'Amlodipine 5 mg tablets',
    batch: 'A0611',
    condition: '25 °C / 60 %RH',
    chamber: 'SC-03',
    studyType: 'Long-term',
    status: 'Ongoing',
    owner: 'A. Menon',
    startDate: '2025-10-06',
    approvedBy: 'M. Das',
    approvedOn: '2025-09-30',
    packaging: 'Alu-PVC blister, 10 × 10',
    unitsPerPull: 60,
    timePoints: [tp('0M', 0, '2025-10-06'), tp('3M', 3, '2026-01-05'), tp('6M', 6, '2026-04-06'), tp('9M', 9, '2026-07-06'), tp('12M', 12, '2026-10-02', { tested: false, flagged: true }), tp('18M', 18), tp('24M', 24), tp('36M', 36)],
    tests: [
      { name: 'Assay', spec: '95.0 – 105.0 %', unit: '%', lower: 95, upper: 105, values: [100.4, 100.1, 99.8, 99.6, 99.1, null, null, null] },
      { name: 'Impurity B', spec: '≤ 0.50 %', unit: '%', upper: 0.5, values: [0.08, 0.12, 0.15, 0.19, 0.38, null, null, null] },
      { name: 'Dissolution (30 min)', spec: 'Q = 80 %', unit: '%', lower: 80, values: [96, 95, 95, 94, 93, null, null, null] },
    ],
    linkedInvestigation: 'LIR-26-040',
    history: [
      { at: '2026-10-03T09:00:00Z', actor: 'A. Menon', action: '12M result flagged', detail: 'Impurity B above trend limit. OOT LIR-26-040 raised.' },
      { at: '2026-10-02T08:30:00Z', actor: 'A. Menon', action: '12M samples pulled' },
      { at: '2025-09-30T12:00:00Z', actor: 'M. Das', action: 'Protocol approved' },
    ],
  },
  {
    id: 'STB-26-0234',
    title: 'Amlodipine 5 mg · accelerated',
    product: 'Amlodipine 5 mg tablets',
    batch: 'A0611',
    condition: '40 °C / 75 %RH',
    chamber: 'SC-05',
    studyType: 'Accelerated',
    status: 'Completed',
    owner: 'A. Menon',
    startDate: '2025-10-06',
    approvedBy: 'M. Das',
    approvedOn: '2025-09-30',
    packaging: 'Alu-PVC blister, 10 × 10',
    unitsPerPull: 60,
    timePoints: [tp('0M', 0, '2025-10-06'), tp('1M', 1, '2025-11-06'), tp('2M', 2, '2025-12-05'), tp('3M', 3, '2026-01-06'), tp('6M', 6, '2026-04-06')],
    tests: [
      { name: 'Assay', spec: '95.0 – 105.0 %', unit: '%', lower: 95, upper: 105, values: [100.4, 99.9, 99.5, 99.0, 98.2] },
      { name: 'Impurity B', spec: '≤ 0.50 %', unit: '%', upper: 0.5, values: [0.08, 0.14, 0.2, 0.26, 0.41] },
    ],
    summary: 'All results within specification through 6 months accelerated. Supports a 24-month shelf life subject to long-term data.',
    history: [
      { at: '2026-05-04T10:00:00Z', actor: 'M. Das', action: 'Study summary approved' },
      { at: '2026-04-06T08:00:00Z', actor: 'A. Menon', action: '6M samples pulled' },
    ],
  },
  {
    id: 'STB-26-0198',
    title: 'Cetirizine 10 mg · accelerated',
    product: 'Cetirizine 10 mg tablets',
    batch: 'C0418',
    condition: '40 °C / 75 %RH',
    chamber: 'SC-05',
    studyType: 'Accelerated',
    status: 'On hold',
    owner: 'P. Shah',
    startDate: '2026-03-16',
    approvedBy: 'M. Das',
    approvedOn: '2026-03-10',
    packaging: 'PVC/PVdC blister, 10 × 3',
    unitsPerPull: 40,
    timePoints: [tp('0M', 0, '2026-03-16'), tp('1M', 1, '2026-04-16'), tp('2M', 2, '2026-05-15'), tp('3M', 3, '2026-06-16'), tp('6M', 6, '2026-09-16', { tested: false, flagged: true })],
    tests: [
      { name: 'Water content', spec: '≤ 5.0 %', unit: '%', upper: 5, values: [2.1, 2.3, 2.4, 2.6, 4.1] },
      { name: 'Assay', spec: '95.0 – 105.0 %', unit: '%', lower: 95, upper: 105, values: [99.7, 99.5, 99.4, 99.1, 97.8] },
    ],
    linkedInvestigation: 'LIR-26-036',
    history: [
      { at: '2026-09-18T09:00:00Z', actor: 'P. Shah', action: 'Study placed on hold', detail: 'Pending OOT investigation LIR-26-036.' },
      { at: '2026-09-16T08:00:00Z', actor: 'P. Shah', action: '6M samples pulled' },
    ],
  },
  {
    id: 'STB-26-0251',
    title: 'Paracetamol 500 mg · long-term zone IVb',
    product: 'Paracetamol 500 mg tablets',
    batch: 'B2411',
    condition: '30 °C / 75 %RH',
    chamber: 'SC-04',
    studyType: 'Long-term',
    status: 'Ongoing',
    owner: 'R. Iyer',
    startDate: '2026-04-08',
    approvedBy: 'N. Kapoor',
    approvedOn: '2026-04-02',
    packaging: 'HDPE bottle, 100 count',
    unitsPerPull: 50,
    timePoints: [tp('0M', 0, '2026-04-08'), tp('3M', 3, '2026-07-08'), tp('6M', 6), tp('9M', 9), tp('12M', 12), tp('24M', 24)],
    tests: [
      { name: 'Assay', spec: '95.0 – 105.0 %', unit: '%', lower: 95, upper: 105, values: [100.2, 99.9, null, null, null, null] },
      { name: 'Dissolution (30 min)', spec: 'Q = 80 %', unit: '%', lower: 80, values: [97, 96, null, null, null, null] },
    ],
    history: [
      { at: '2026-10-09T09:00:00Z', actor: 'System', action: 'Pull-time alert', detail: '6M pull window opened. Samples not yet pulled.' },
      { at: '2026-07-08T08:00:00Z', actor: 'R. Iyer', action: '3M samples pulled' },
      { at: '2026-04-02T12:00:00Z', actor: 'N. Kapoor', action: 'Protocol approved' },
    ],
  },
  {
    id: 'STB-26-0260',
    title: 'Metformin 850 mg · intermediate',
    product: 'Metformin 850 mg tablets',
    batch: 'M0912',
    condition: '30 °C / 65 %RH',
    chamber: 'SC-02',
    studyType: 'Intermediate',
    status: 'Ongoing',
    owner: 'S. Kulkarni',
    startDate: '2026-07-20',
    approvedBy: 'M. Das',
    approvedOn: '2026-07-14',
    packaging: 'Alu-Alu blister, 10 × 6',
    unitsPerPull: 40,
    timePoints: [tp('0M', 0, '2026-07-20'), tp('3M', 3), tp('6M', 6), tp('12M', 12)],
    tests: [{ name: 'Assay', spec: '95.0 – 105.0 %', unit: '%', lower: 95, upper: 105, values: [100.6, null, null, null] }],
    history: [
      { at: '2026-07-20T08:00:00Z', actor: 'S. Kulkarni', action: 'Initial samples placed' },
      { at: '2026-07-14T12:00:00Z', actor: 'M. Das', action: 'Protocol approved' },
    ],
  },
  {
    id: 'STB-26-0270',
    title: 'Ibuprofen 400 mg · photostability',
    product: 'Ibuprofen 400 mg tablets',
    batch: 'I0730',
    condition: 'ICH Q1B Option 2',
    chamber: 'PC-01',
    studyType: 'Photostability',
    status: 'Draft',
    owner: 'K. Nair',
    startDate: '2026-11-02',
    packaging: 'Exposed and foil-wrapped control',
    unitsPerPull: 20,
    timePoints: [tp('Initial', 0), tp('Exposed', 0.5)],
    tests: [{ name: 'Assay', spec: '95.0 – 105.0 %', unit: '%', lower: 95, upper: 105, values: [null, null] }],
    history: [{ at: '2026-10-08T15:00:00Z', actor: 'K. Nair', action: 'Protocol drafted' }],
  },
]

export const getStudy = (id: string) => studies.find((s) => s.id === id)
export const allTimePoints = () => studies.flatMap(timePointsFor)
export const allSamples = () => studies.flatMap(samplesFor)
