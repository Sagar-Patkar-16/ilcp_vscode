import type { HistoryEntry } from '@/components/ilcp/ops/ops-shared'

export const INV_TYPES = ['OOS', 'OOT', 'OOE', 'Lab deviation'] as const
export type InvType = (typeof INV_TYPES)[number]

export const INV_TYPE_INFO: Record<InvType, { slug: string; name: string; description: string }> = {
  OOS: { slug: 'oos', name: 'Out of specification', description: 'Result falls outside the registered specification or acceptance criteria.' },
  OOT: { slug: 'oot', name: 'Out of trend', description: 'Result is within specification but departs from the expected trend for the product.' },
  OOE: { slug: 'ooe', name: 'Out of expectation', description: 'Result is unexpected for a test without a formal specification, such as in-process or development data.' },
  'Lab deviation': { slug: 'deviations', name: 'Laboratory deviation', description: 'Unplanned departure from a method, procedure or equipment condition during testing.' },
}
export const typeFromSlug = (slug: string) => INV_TYPES.find((t) => INV_TYPE_INFO[t].slug === slug)

export const INV_STAGES = ['Initial assessment', 'Investigation', 'Evidence review', 'Root cause', 'QA review', 'Closed'] as const
export type InvStage = (typeof INV_STAGES)[number]

export const REVIEW_STATUSES = ['Not submitted', 'Under QA review', 'Returned', 'Approved'] as const
export type InvReviewStatus = (typeof REVIEW_STATUSES)[number]

export const ROOT_CAUSE_CATEGORIES = ['Analyst error', 'Instrument', 'Method', 'Sample handling', 'Manufacturing', 'Not determined'] as const

export type ChecklistItem = { item: string; answer: 'Yes' | 'No' | 'N/A' | 'Pending'; note?: string }
export type TestRecord = { id: string; test: string; analyst: string; date: string; result: string; outcome: 'Confirms original' | 'Invalidates original' | 'Pending' | 'Supporting' }
export type EvidenceFile = { name: string; kind: string; addedBy: string; addedOn: string }

export type Investigation = {
  id: string
  type: InvType
  title: string
  product: string
  batch: string
  sampleRef: string
  test: string
  method: string
  specification: string
  observedResult: string
  owner: string
  raisedBy: string
  raisedOn: string
  dueOn: string
  stage: InvStage
  reviewStatus: InvReviewStatus
  initialAssessment: string
  checklist: ChecklistItem[]
  tests: TestRecord[]
  evidence: EvidenceFile[]
  rootCauseCategory?: (typeof ROOT_CAUSE_CATEGORIES)[number]
  rootCause?: string
  conclusion?: string
  qaReviewer?: string
  qaComments?: string
  closureSummary?: string
  capaId?: string
  phase?: 'Phase I' | 'Phase II' | 'Phase III'
  trend?: { labels: string[]; values: number[]; lower: number; upper: number; unit: string }
  expectedRange?: string
  deviationCategory?: 'Equipment' | 'Method' | 'Analyst' | 'Material' | 'Environment'
  history: HistoryEntry[]
}

const phaseOneChecklist = (answers: ChecklistItem['answer'][]): ChecklistItem[] =>
  ['Correct test method and version used', 'Instrument calibrated and system suitability passed', 'Standards and reagents within expiry', 'Calculations verified', 'Sample preparation as per method', 'Analyst trained on the method'].map((item, i) => ({ item, answer: answers[i] ?? 'Pending' }))

export const investigations: Investigation[] = [
  {
    id: 'LIR-26-041',
    type: 'OOS',
    title: 'Assay below specification – Paracetamol 500 mg tablets',
    product: 'Paracetamol 500 mg tablets',
    batch: 'B2411',
    sampleRef: 'S-26-04512',
    test: 'Assay (HPLC)',
    method: 'QC-M-012 v6',
    specification: '95.0 – 105.0 %',
    observedResult: '93.4 %',
    owner: 'R. Iyer',
    raisedBy: 'K. Nair',
    raisedOn: '2026-10-06',
    dueOn: '2026-11-05',
    stage: 'Evidence review',
    reviewStatus: 'Not submitted',
    phase: 'Phase II',
    initialAssessment: 'Phase I lab investigation found no assignable laboratory error. System suitability passed and standard preparation verified. Escalated to Phase II with manufacturing review.',
    checklist: phaseOneChecklist(['Yes', 'Yes', 'Yes', 'Yes', 'Yes', 'Yes']),
    tests: [
      { id: 'T1', test: 'Original analysis', analyst: 'K. Nair', date: '2026-10-05', result: '93.4 %', outcome: 'Pending' },
      { id: 'T2', test: 'Re-injection of original solution', analyst: 'K. Nair', date: '2026-10-06', result: '93.6 %', outcome: 'Confirms original' },
      { id: 'T3', test: 'Re-test by second analyst (n=6)', analyst: 'A. Joseph', date: '2026-10-09', result: '93.1 – 93.9 %', outcome: 'Confirms original' },
    ],
    evidence: [
      { name: 'Chromatograms SEQ-2026-0940.pdf', kind: 'Raw data', addedBy: 'K. Nair', addedOn: '2026-10-06' },
      { name: 'Phase I checklist signed.pdf', kind: 'Checklist', addedBy: 'R. Iyer', addedOn: '2026-10-07' },
      { name: 'Batch manufacturing record B2411 extract.pdf', kind: 'Manufacturing record', addedBy: 'Production · S. Menon', addedOn: '2026-10-10' },
    ],
    rootCauseCategory: 'Manufacturing',
    rootCause: 'Blend uniformity sampling indicates under-dosing at the granulation stage; investigation of dispensing weights in progress.',
    capaId: 'CAPA-2026-0144',
    history: [
      { at: '2026-10-10T12:00:00Z', actor: 'S. Menon', action: 'Manufacturing records attached' },
      { at: '2026-10-09T16:30:00Z', actor: 'A. Joseph', action: 'Re-test completed', detail: 'Confirms original result.' },
      { at: '2026-10-07T09:00:00Z', actor: 'R. Iyer', action: 'Escalated to Phase II' },
      { at: '2026-10-06T08:45:00Z', actor: 'K. Nair', action: 'Investigation raised' },
    ],
  },
  {
    id: 'LIR-26-039',
    type: 'OOS',
    title: 'Dissolution failure at S1 – Metformin 850 mg',
    product: 'Metformin 850 mg tablets',
    batch: 'M0912',
    sampleRef: 'S-26-04388',
    test: 'Dissolution (UV)',
    method: 'QC-M-031 v3',
    specification: 'Q = 80 % at 30 min',
    observedResult: '71 % (unit 4)',
    owner: 'S. Kulkarni',
    raisedBy: 'P. Shah',
    raisedOn: '2026-09-24',
    dueOn: '2026-10-24',
    stage: 'QA review',
    reviewStatus: 'Under QA review',
    phase: 'Phase I',
    initialAssessment: 'Vessel 4 found with paddle height outside tolerance. Assignable lab error identified in Phase I.',
    checklist: phaseOneChecklist(['Yes', 'No', 'Yes', 'Yes', 'Yes', 'Yes']).map((c, i) => (i === 1 ? { ...c, note: 'Paddle height 27 mm, limit 25 ± 2 mm' } : c)),
    tests: [
      { id: 'T1', test: 'Original analysis', analyst: 'P. Shah', date: '2026-09-23', result: '71 % (unit 4)', outcome: 'Invalidates original' },
      { id: 'T2', test: 'Re-test after apparatus adjustment', analyst: 'P. Shah', date: '2026-09-26', result: '88 – 94 %', outcome: 'Supporting' },
    ],
    evidence: [
      { name: 'Dissolution apparatus check log.pdf', kind: 'Equipment log', addedBy: 'P. Shah', addedOn: '2026-09-24' },
      { name: 'Re-test report.pdf', kind: 'Test report', addedBy: 'P. Shah', addedOn: '2026-09-26' },
    ],
    rootCauseCategory: 'Instrument',
    rootCause: 'Paddle height on vessel 4 drifted after maintenance; post-maintenance check not performed.',
    conclusion: 'Original result invalidated due to assignable laboratory error. Re-test results within specification.',
    qaReviewer: 'M. Das',
    history: [
      { at: '2026-10-02T10:00:00Z', actor: 'S. Kulkarni', action: 'Submitted for QA review' },
      { at: '2026-09-26T15:00:00Z', actor: 'P. Shah', action: 'Re-test completed' },
      { at: '2026-09-24T09:00:00Z', actor: 'P. Shah', action: 'Investigation raised' },
    ],
  },
  {
    id: 'LIR-26-033',
    type: 'OOS',
    title: 'Microbial count above limit – Purified water POU-07',
    product: 'Purified water',
    batch: 'PW-2026-09-11',
    sampleRef: 'W-26-1180',
    test: 'Total aerobic microbial count',
    method: 'MB-M-004 v5',
    specification: '≤ 100 CFU/mL',
    observedResult: '140 CFU/mL',
    owner: 'V. Rao',
    raisedBy: 'V. Rao',
    raisedOn: '2026-09-12',
    dueOn: '2026-10-12',
    stage: 'Closed',
    reviewStatus: 'Approved',
    phase: 'Phase II',
    initialAssessment: 'No lab error. Point of use sanitisation record reviewed.',
    checklist: phaseOneChecklist(['Yes', 'N/A', 'Yes', 'Yes', 'Yes', 'Yes']),
    tests: [
      { id: 'T1', test: 'Original analysis', analyst: 'V. Rao', date: '2026-09-11', result: '140 CFU/mL', outcome: 'Confirms original' },
      { id: 'T2', test: 'Resample after sanitisation', analyst: 'V. Rao', date: '2026-09-18', result: '12 CFU/mL', outcome: 'Supporting' },
    ],
    evidence: [{ name: 'Sanitisation record POU-07.pdf', kind: 'Maintenance record', addedBy: 'Engineering', addedOn: '2026-09-15' }],
    rootCauseCategory: 'Sample handling',
    rootCause: 'Sampling hose not replaced per SOP; biofilm in hose.',
    conclusion: 'Excursion attributed to sampling hose. Loop quality confirmed by resampling.',
    qaReviewer: 'N. Kapoor',
    qaComments: 'Agree with conclusion. Ensure hose replacement added to sampling checklist.',
    closureSummary: 'Hose replaced and checklist updated (CC-2026-0034). Three consecutive compliant results obtained. No product impact.',
    history: [
      { at: '2026-10-08T11:00:00Z', actor: 'N. Kapoor', action: 'Investigation closed' },
      { at: '2026-10-01T10:00:00Z', actor: 'V. Rao', action: 'Submitted for QA review' },
      { at: '2026-09-12T08:00:00Z', actor: 'V. Rao', action: 'Investigation raised' },
    ],
  },
  {
    id: 'LIR-26-040',
    type: 'OOT',
    title: 'Impurity B trending upward at 12M – Amlodipine 5 mg',
    product: 'Amlodipine 5 mg tablets',
    batch: 'A0611',
    sampleRef: 'STB-26-0233 · 12M 25°C/60%RH',
    test: 'Related substances (HPLC)',
    method: 'QC-M-019 v4',
    specification: 'Impurity B ≤ 0.50 %',
    observedResult: '0.38 %',
    owner: 'A. Menon',
    raisedBy: 'A. Menon',
    raisedOn: '2026-10-03',
    dueOn: '2026-11-02',
    stage: 'Investigation',
    reviewStatus: 'Not submitted',
    trend: { labels: ['0M', '3M', '6M', '9M', '12M'], values: [0.08, 0.12, 0.15, 0.19, 0.38], lower: 0, upper: 0.3, unit: '%' },
    initialAssessment: 'Result within specification but exceeds the historical trend limit (0.30 %). No lab error found in initial review.',
    checklist: phaseOneChecklist(['Yes', 'Yes', 'Yes', 'Yes', 'Pending', 'Yes']),
    tests: [{ id: 'T1', test: 'Original analysis', analyst: 'A. Menon', date: '2026-10-02', result: '0.38 %', outcome: 'Pending' }],
    evidence: [{ name: 'Stability trend 0–12M.xlsx', kind: 'Trend data', addedBy: 'A. Menon', addedOn: '2026-10-03' }],
    history: [{ at: '2026-10-03T09:00:00Z', actor: 'A. Menon', action: 'Investigation raised' }],
  },
  {
    id: 'LIR-26-036',
    type: 'OOT',
    title: 'Water content shift – Cetirizine 10 mg',
    product: 'Cetirizine 10 mg tablets',
    batch: 'C0418',
    sampleRef: 'STB-26-0198 · 6M 40°C/75%RH',
    test: 'Water content (KF)',
    method: 'QC-M-007 v2',
    specification: '≤ 5.0 %',
    observedResult: '4.1 %',
    owner: 'P. Shah',
    raisedBy: 'P. Shah',
    raisedOn: '2026-09-18',
    dueOn: '2026-10-18',
    stage: 'Root cause',
    reviewStatus: 'Returned',
    trend: { labels: ['0M', '1M', '2M', '3M', '6M'], values: [2.1, 2.3, 2.4, 2.6, 4.1], lower: 1.5, upper: 3.2, unit: '%' },
    initialAssessment: 'Within specification. Jump at 6M accelerated exceeds trend limit.',
    checklist: phaseOneChecklist(['Yes', 'Yes', 'Yes', 'Yes', 'Yes', 'Yes']),
    tests: [
      { id: 'T1', test: 'Original analysis', analyst: 'P. Shah', date: '2026-09-17', result: '4.1 %', outcome: 'Confirms original' },
      { id: 'T2', test: 'Pack integrity check', analyst: 'P. Shah', date: '2026-09-22', result: '2 of 10 blisters leak', outcome: 'Supporting' },
    ],
    evidence: [{ name: 'Leak test photographs.zip', kind: 'Photographs', addedBy: 'P. Shah', addedOn: '2026-09-22' }],
    rootCauseCategory: 'Manufacturing',
    rootCause: 'Blister seal defects in stability pack.',
    qaReviewer: 'M. Das',
    qaComments: 'Returned: extend assessment to commercial batches packed on the same line.',
    history: [
      { at: '2026-10-05T14:00:00Z', actor: 'M. Das', action: 'Returned by QA' },
      { at: '2026-09-30T10:00:00Z', actor: 'P. Shah', action: 'Submitted for QA review' },
      { at: '2026-09-18T09:00:00Z', actor: 'P. Shah', action: 'Investigation raised' },
    ],
  },
  {
    id: 'LIR-26-042',
    type: 'OOE',
    title: 'Unexpected peak in development batch – Formulation F-22',
    product: 'Formulation F-22 (development)',
    batch: 'DEV-F22-03',
    sampleRef: 'S-26-04530',
    test: 'Related substances (HPLC)',
    method: 'DEV-M-022 draft',
    specification: 'No formal specification',
    observedResult: 'Unknown peak RRT 1.42 at 0.21 %',
    owner: 'P. Shah',
    raisedBy: 'R&D · T. Iqbal',
    raisedOn: '2026-10-08',
    dueOn: '2026-10-29',
    stage: 'Initial assessment',
    reviewStatus: 'Not submitted',
    expectedRange: 'No unknown peaks above 0.10 %',
    initialAssessment: 'Assessment in progress. Blank and placebo injections requested.',
    checklist: phaseOneChecklist(['Yes', 'Yes', 'Pending', 'Pending', 'Pending', 'Yes']),
    tests: [{ id: 'T1', test: 'Original analysis', analyst: 'T. Iqbal', date: '2026-10-07', result: 'RRT 1.42 · 0.21 %', outcome: 'Pending' }],
    evidence: [],
    history: [{ at: '2026-10-08T13:00:00Z', actor: 'T. Iqbal', action: 'Investigation raised' }],
  },
  {
    id: 'LIR-26-038',
    type: 'Lab deviation',
    title: 'Reference standard used after re-test date',
    product: 'Ibuprofen 400 mg tablets',
    batch: 'I0730',
    sampleRef: 'S-26-04301',
    test: 'Assay (HPLC)',
    method: 'QC-M-015 v5',
    specification: '95.0 – 105.0 %',
    observedResult: '99.8 % (result not affected)',
    owner: 'K. Nair',
    raisedBy: 'N. Kapoor',
    raisedOn: '2026-09-20',
    dueOn: '2026-10-20',
    stage: 'QA review',
    reviewStatus: 'Under QA review',
    deviationCategory: 'Material',
    initialAssessment: 'Working standard WS-IBU-07 used 3 days after its re-test date. Requalification performed to assess impact.',
    checklist: [
      { item: 'Impact on reported results assessed', answer: 'Yes' },
      { item: 'Other tests using the same standard identified', answer: 'Yes', note: '2 further assays' },
      { item: 'Standard requalified', answer: 'Yes' },
    ],
    tests: [{ id: 'T1', test: 'Requalification of WS-IBU-07', analyst: 'K. Nair', date: '2026-09-22', result: 'Potency 99.7 % (was 99.8 %)', outcome: 'Supporting' }],
    evidence: [{ name: 'Standard log WS-IBU-07.pdf', kind: 'Logbook', addedBy: 'K. Nair', addedOn: '2026-09-21' }],
    rootCauseCategory: 'Analyst error',
    rootCause: 'Re-test date not checked; LIMS does not block expired standards.',
    conclusion: 'No impact on results. Standard requalified with equivalent potency.',
    qaReviewer: 'N. Kapoor',
    history: [
      { at: '2026-10-04T10:00:00Z', actor: 'K. Nair', action: 'Submitted for QA review' },
      { at: '2026-09-20T15:00:00Z', actor: 'N. Kapoor', action: 'Deviation raised' },
    ],
  },
  {
    id: 'LIR-26-035',
    type: 'Lab deviation',
    title: 'Stability chamber excursion during pull',
    product: 'Amlodipine 5 mg tablets',
    batch: 'A0611',
    sampleRef: 'Chamber SC-03',
    test: 'Stability storage',
    method: 'QC-SOP-061 v3',
    specification: '25 ± 2 °C / 60 ± 5 %RH',
    observedResult: '28.4 °C for 46 min',
    owner: 'A. Menon',
    raisedBy: 'EMS alarm',
    raisedOn: '2026-09-15',
    dueOn: '2026-10-15',
    stage: 'Closed',
    reviewStatus: 'Approved',
    deviationCategory: 'Environment',
    initialAssessment: 'Door left open during a long pull. Excursion within the 24 h allowance in the stability SOP.',
    checklist: [
      { item: 'Excursion duration within SOP allowance', answer: 'Yes' },
      { item: 'Samples on study affected', answer: 'Yes', note: '4 studies' },
    ],
    tests: [],
    evidence: [{ name: 'Chamber SC-03 temperature log.pdf', kind: 'EMS report', addedBy: 'A. Menon', addedOn: '2026-09-15' }],
    rootCauseCategory: 'Analyst error',
    rootCause: 'Multiple pulls performed in one session with the door open.',
    conclusion: 'No impact on study integrity.',
    qaReviewer: 'M. Das',
    qaComments: 'Approved.',
    closureSummary: 'Pull procedure updated to limit door-open time. No impact on stability data.',
    history: [
      { at: '2026-09-29T10:00:00Z', actor: 'M. Das', action: 'Deviation closed' },
      { at: '2026-09-15T09:00:00Z', actor: 'A. Menon', action: 'Deviation raised' },
    ],
  },
]

export const getInvestigation = (id: string) => investigations.find((i) => i.id === id)
