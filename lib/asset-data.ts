import { daysUntil } from '@/lib/format'
import type { HistoryEntry } from '@/components/ilcp/ops/ops-shared'

export const ASSET_CATEGORIES = ['Chromatography', 'Spectroscopy', 'Balances & weighing', 'Dissolution', 'Stability & environmental', 'General lab equipment'] as const
export const LIFECYCLE_STATUSES = ['Procured', 'Installed', 'In qualification', 'In service', 'Under maintenance', 'Breakdown', 'Retired'] as const
export const ASSET_QUAL_STATUSES = ['Qualified', 'IQ/OQ in progress', 'PQ pending', 'Requalification due', 'Not qualified'] as const
export const BREAKDOWN_STATUSES = ['None', 'Open', 'Under repair', 'Resolved'] as const
export const ASSET_STAGES = ['Procurement', 'Installation', 'Qualification', 'In service · calibration & maintenance', 'Retirement'] as const
export const CAL_FREQUENCIES = ['Daily check + 3-monthly', 'Monthly', 'Quarterly', 'Half-yearly', 'Yearly'] as const
export const PM_FREQUENCIES = ['Monthly', 'Quarterly', 'Half-yearly', 'Yearly'] as const

export type AssetCategory = (typeof ASSET_CATEGORIES)[number]
export type LifecycleStatus = (typeof LIFECYCLE_STATUSES)[number]
export type AssetQualStatus = (typeof ASSET_QUAL_STATUSES)[number]
export type BreakdownStatus = (typeof BREAKDOWN_STATUSES)[number]

export type QualPhase = { phase: 'DQ' | 'IQ' | 'OQ' | 'PQ'; protocol: string; result: 'Pass' | 'Fail' | 'Pending' | 'Not required'; by?: string; date?: string }
export type CalibrationRecord = { id: string; date: string; type: 'Internal' | 'External'; agency: string; result: 'Pass' | 'Adjusted & passed' | 'Fail'; certificate: string; nextDue: string }
export type MaintenanceRecord = { id: string; date: string; type: 'Preventive' | 'Corrective'; by: string; activities: string; status: 'Completed' | 'Scheduled' | 'Overdue' }
export type BreakdownRecord = {
  id: string
  reportedOn: string
  reportedBy: string
  description: string
  impact: string
  status: 'Open' | 'Under repair' | 'Resolved'
  resolvedOn?: string
  rootCause?: string
  downtimeHours?: number
  eventRef?: string
}
export type AmcContract = { vendorId?: string; provider: string; contractNo: string; type: 'Comprehensive' | 'Non-comprehensive'; start: string; end: string; visitsPerYear: number; visitsDone: number; value: string; contact: string }
export type AssetDocument = { name: string; type: 'Manual' | 'Qualification' | 'Calibration certificate' | 'Purchase' | 'SOP' | 'Service report'; ref: string; date: string }

export type Asset = {
  id: string
  name: string
  category: AssetCategory
  manufacturer: string
  model: string
  serialNumber: string
  location: string
  owner: string
  lifecycleStatus: LifecycleStatus
  qualificationStatus: AssetQualStatus
  breakdownStatus: BreakdownStatus
  stage: number
  procurement: { poNumber: string; vendorId?: string; supplier: string; date: string; cost: string; warrantyUntil?: string }
  installation?: { date: string; by: string; remarks: string }
  qualification: QualPhase[]
  requalificationDue?: string
  calibrationFrequency?: (typeof CAL_FREQUENCIES)[number]
  calibrationDue?: string
  calibrations: CalibrationRecord[]
  maintenanceFrequency?: (typeof PM_FREQUENCIES)[number]
  maintenanceDue?: string
  maintenance: MaintenanceRecord[]
  breakdowns: BreakdownRecord[]
  amc?: AmcContract
  documents: AssetDocument[]
  retirement?: { date: string; reason: string; approvedBy: string; method: string; replacedBy?: string }
  columnIds?: string[]
  history: HistoryEntry[]
}

const fullQual = (iq: string, oq: string, pq: string, by: string, prefix: string): QualPhase[] => [
  { phase: 'DQ', protocol: `${prefix}-DQ`, result: 'Not required', by: undefined, date: undefined },
  { phase: 'IQ', protocol: `${prefix}-IQ-01`, result: 'Pass', by, date: iq },
  { phase: 'OQ', protocol: `${prefix}-OQ-01`, result: 'Pass', by, date: oq },
  { phase: 'PQ', protocol: `${prefix}-PQ-01`, result: 'Pass', by, date: pq },
]

export const assets: Asset[] = [
  {
    id: 'EQ-HPLC-007',
    name: 'HPLC system with DAD',
    category: 'Chromatography',
    manufacturer: 'Agilent Technologies',
    model: '1260 Infinity II',
    serialNumber: 'DEAEX04217',
    location: 'QC Lab 1 · Bench 3',
    owner: 'Rahul Verma',
    lifecycleStatus: 'In service',
    qualificationStatus: 'Qualified',
    breakdownStatus: 'None',
    stage: 3,
    procurement: { poNumber: 'PO-2023-0418', vendorId: 'VEN-0045', supplier: 'Agilent Technologies (via authorised distributor)', date: '2023-03-14', cost: 'USD 52,400', warrantyUntil: '2025-05-31' },
    installation: { date: '2023-05-02', by: 'Agilent field engineer · R. Verma', remarks: 'Installed per site readiness checklist; utilities verified.' },
    qualification: fullQual('2023-05-03', '2023-05-05', '2023-05-12', 'Rahul Verma', 'QP-HPLC-007'),
    requalificationDue: '2027-05-12',
    calibrationFrequency: 'Half-yearly',
    calibrationDue: '2026-11-02',
    calibrations: [
      { id: 'CAL-26-0412', date: '2026-05-04', type: 'External', agency: 'MetroCal Services', result: 'Pass', certificate: 'MC/26/HPLC/0412', nextDue: '2026-11-02' },
      { id: 'CAL-25-1108', date: '2025-11-06', type: 'External', agency: 'MetroCal Services', result: 'Adjusted & passed', certificate: 'MC/25/HPLC/1108', nextDue: '2026-05-05' },
    ],
    maintenanceFrequency: 'Quarterly',
    maintenanceDue: '2026-12-10',
    maintenance: [
      { id: 'PM-26-0911', date: '2026-09-10', type: 'Preventive', by: 'Agilent service', activities: 'Pump seals, check valves and lamp hours checked; purge valve frit replaced.', status: 'Completed' },
      { id: 'PM-26-0612', date: '2026-06-12', type: 'Preventive', by: 'Agilent service', activities: 'Quarterly PM; autosampler needle seat replaced.', status: 'Completed' },
      { id: 'PM-26-1210', date: '2026-12-10', type: 'Preventive', by: 'Agilent service', activities: 'Quarterly PM visit (AMC visit 4 of 4).', status: 'Scheduled' },
    ],
    breakdowns: [
      { id: 'BD-26-003', reportedOn: '2026-02-18', reportedBy: 'Priya Nair', description: 'Pressure ripple above 2% during assay run.', impact: 'Two sequences re-run; no reported results affected.', status: 'Resolved', resolvedOn: '2026-02-20', rootCause: 'Worn active inlet valve', downtimeHours: 31 },
    ],
    amc: { vendorId: 'VEN-0045', provider: 'Agilent service partner', contractNo: 'AMC-AG-2026-117', type: 'Comprehensive', start: '2026-04-01', end: '2027-03-31', visitsPerYear: 4, visitsDone: 2, value: 'USD 6,800 / year', contact: 'service.desk@lab-amc.example' },
    documents: [
      { name: 'User manual 1260 Infinity II', type: 'Manual', ref: 'G7111-90000', date: '2023-05-02' },
      { name: 'IQ/OQ/PQ report', type: 'Qualification', ref: 'QP-HPLC-007-RPT', date: '2023-05-15' },
      { name: 'Calibration certificate', type: 'Calibration certificate', ref: 'MC/26/HPLC/0412', date: '2026-05-04' },
      { name: 'Operation & calibration of HPLC', type: 'SOP', ref: 'SOP-QC-014', date: '2025-08-01' },
    ],
    history: [
      { at: '2026-09-10T15:20:00.000Z', actor: 'Rahul Verma', action: 'Preventive maintenance recorded', detail: 'PM-26-0911 completed by Agilent service' },
      { at: '2026-05-04T11:00:00.000Z', actor: 'Rahul Verma', action: 'Calibration recorded', detail: 'CAL-26-0412 · Pass · next due 02 Nov 2026' },
      { at: '2026-04-01T09:00:00.000Z', actor: 'Marcus Lee', action: 'AMC renewed', detail: 'AMC-AG-2026-117 until 31 Mar 2027' },
      { at: '2026-02-20T17:00:00.000Z', actor: 'Rahul Verma', action: 'Breakdown resolved', detail: 'BD-26-003 · active inlet valve replaced' },
      { at: '2023-05-15T10:00:00.000Z', actor: 'Priya Raman', action: 'Released for use', detail: 'IQ/OQ/PQ approved by QA' },
    ],
  },
  {
    id: 'EQ-HPLC-011',
    name: 'HPLC system with UV detector',
    category: 'Chromatography',
    manufacturer: 'Waters Corporation',
    model: 'Alliance e2695',
    serialNumber: 'K21SMB405N',
    location: 'QC Lab 2 · Bench 1',
    owner: 'Priya Nair',
    lifecycleStatus: 'Breakdown',
    qualificationStatus: 'Qualified',
    breakdownStatus: 'Under repair',
    stage: 3,
    procurement: { poNumber: 'PO-2024-0213', vendorId: 'VEN-0045', supplier: 'Waters India Pvt Ltd', date: '2024-02-09', cost: 'USD 46,900', warrantyUntil: '2026-04-30' },
    installation: { date: '2024-04-18', by: 'Waters field engineer · P. Nair', remarks: 'Installed with 2489 UV detector.' },
    qualification: fullQual('2024-04-19', '2024-04-22', '2024-04-30', 'Priya Nair', 'QP-HPLC-011'),
    requalificationDue: '2028-04-30',
    calibrationFrequency: 'Half-yearly',
    calibrationDue: '2026-12-15',
    calibrations: [{ id: 'CAL-26-0618', date: '2026-06-16', type: 'External', agency: 'MetroCal Services', result: 'Pass', certificate: 'MC/26/HPLC/0618', nextDue: '2026-12-15' }],
    maintenanceFrequency: 'Quarterly',
    maintenanceDue: '2026-11-18',
    maintenance: [
      { id: 'CM-26-1009', date: '2026-10-09', type: 'Corrective', by: 'Waters service', activities: 'Pump head disassembled; plunger seal kit ordered.', status: 'Completed' },
      { id: 'PM-26-0818', date: '2026-08-18', type: 'Preventive', by: 'Waters service', activities: 'Quarterly PM; seal wash and lamp check.', status: 'Completed' },
    ],
    breakdowns: [
      { id: 'BD-26-014', reportedOn: '2026-10-08', reportedBy: 'Priya Nair', description: 'Solvent leak at pump head B; pressure unstable and dropping during gradient.', impact: 'Instrument tagged "Out of use". Dissolution HPLC testing moved to EQ-HPLC-007.', status: 'Under repair', eventRef: 'DEV-2026-041', downtimeHours: 120 },
    ],
    amc: { vendorId: 'VEN-0045', provider: 'Waters service partner', contractNo: 'AMC-WT-2026-052', type: 'Non-comprehensive', start: '2026-05-01', end: '2027-04-30', visitsPerYear: 4, visitsDone: 2, value: 'USD 4,200 / year', contact: 'support@lab-amc.example' },
    documents: [
      { name: 'Alliance e2695 operator guide', type: 'Manual', ref: '715003927', date: '2024-04-18' },
      { name: 'IQ/OQ/PQ report', type: 'Qualification', ref: 'QP-HPLC-011-RPT', date: '2024-05-02' },
      { name: 'Service report – pump leak', type: 'Service report', ref: 'WSR-26-8841', date: '2026-10-09' },
    ],
    history: [
      { at: '2026-10-09T13:30:00.000Z', actor: 'Priya Nair', action: 'Corrective maintenance logged', detail: 'CM-26-1009 · seal kit on order' },
      { at: '2026-10-08T10:12:00.000Z', actor: 'Priya Nair', action: 'Breakdown reported', detail: 'BD-26-014 · instrument tagged out of use' },
      { at: '2026-06-16T12:00:00.000Z', actor: 'Priya Nair', action: 'Calibration recorded', detail: 'CAL-26-0618 · Pass' },
    ],
  },
  {
    id: 'EQ-UPLC-002',
    name: 'UPLC system with PDA',
    category: 'Chromatography',
    manufacturer: 'Waters Corporation',
    model: 'ACQUITY UPLC H-Class',
    serialNumber: 'F19QSM112G',
    location: 'R&D Analytical Lab',
    owner: 'Marcus Lee',
    lifecycleStatus: 'In service',
    qualificationStatus: 'Requalification due',
    breakdownStatus: 'None',
    stage: 3,
    procurement: { poNumber: 'PO-2021-0907', supplier: 'Waters India Pvt Ltd', date: '2021-09-03', cost: 'USD 71,000', warrantyUntil: '2023-11-30' },
    installation: { date: '2021-11-10', by: 'Waters field engineer · M. Lee', remarks: 'Replaced retired EQ-HPLC-002.' },
    qualification: fullQual('2021-11-11', '2021-11-15', '2021-11-24', 'Marcus Lee', 'QP-UPLC-002'),
    requalificationDue: '2026-10-30',
    calibrationFrequency: 'Half-yearly',
    calibrationDue: '2026-10-08',
    calibrations: [{ id: 'CAL-26-0409', date: '2026-04-09', type: 'External', agency: 'MetroCal Services', result: 'Pass', certificate: 'MC/26/UPLC/0409', nextDue: '2026-10-08' }],
    maintenanceFrequency: 'Half-yearly',
    maintenanceDue: '2027-01-20',
    maintenance: [{ id: 'PM-26-0720', date: '2026-07-20', type: 'Preventive', by: 'Waters service', activities: 'Half-yearly PM; sample manager needle replaced.', status: 'Completed' }],
    breakdowns: [],
    amc: { vendorId: 'VEN-0045', provider: 'Waters service partner', contractNo: 'AMC-WT-2025-031', type: 'Comprehensive', start: '2025-12-01', end: '2026-11-30', visitsPerYear: 2, visitsDone: 1, value: 'USD 7,900 / year', contact: 'support@lab-amc.example' },
    documents: [
      { name: 'ACQUITY H-Class system guide', type: 'Manual', ref: '715002909', date: '2021-11-10' },
      { name: 'Periodic requalification protocol', type: 'Qualification', ref: 'QP-UPLC-002-RQ', date: '2026-10-02' },
    ],
    history: [
      { at: '2026-10-08T09:00:00.000Z', actor: 'System', action: 'Calibration overdue', detail: 'Instrument flagged; use restricted until calibrated' },
      { at: '2026-10-02T14:00:00.000Z', actor: 'Marcus Lee', action: 'Requalification protocol drafted', detail: 'QP-UPLC-002-RQ' },
    ],
  },
  {
    id: 'EQ-GC-004',
    name: 'Gas chromatograph with headspace',
    category: 'Chromatography',
    manufacturer: 'Shimadzu',
    model: 'GC-2030 Nexis + HS-20',
    serialNumber: 'C11785420133',
    location: 'QC Lab 1 · GC room',
    owner: 'Anita Desai',
    lifecycleStatus: 'In service',
    qualificationStatus: 'Qualified',
    breakdownStatus: 'None',
    stage: 3,
    procurement: { poNumber: 'PO-2022-0612', supplier: 'Shimadzu Analytical', date: '2022-06-10', cost: 'USD 58,300', warrantyUntil: '2024-08-31' },
    installation: { date: '2022-08-04', by: 'Shimadzu engineer · A. Desai', remarks: 'Gas lines leak-tested; generator installed.' },
    qualification: fullQual('2022-08-05', '2022-08-09', '2022-08-19', 'Anita Desai', 'QP-GC-004'),
    requalificationDue: '2027-08-19',
    calibrationFrequency: 'Half-yearly',
    calibrationDue: '2027-01-22',
    calibrations: [{ id: 'CAL-26-0722', date: '2026-07-22', type: 'External', agency: 'MetroCal Services', result: 'Pass', certificate: 'MC/26/GC/0722', nextDue: '2027-01-22' }],
    maintenanceFrequency: 'Quarterly',
    maintenanceDue: '2026-10-28',
    maintenance: [
      { id: 'PM-26-0728', date: '2026-07-28', type: 'Preventive', by: 'Shimadzu service', activities: 'Inlet liner, septum and FID jet cleaned.', status: 'Completed' },
      { id: 'PM-26-1028', date: '2026-10-28', type: 'Preventive', by: 'Shimadzu service', activities: 'Quarterly PM visit.', status: 'Scheduled' },
    ],
    breakdowns: [],
    amc: { vendorId: 'VEN-0045', provider: 'Shimadzu service partner', contractNo: 'AMC-SH-2025-088', type: 'Comprehensive', start: '2025-11-21', end: '2026-11-20', visitsPerYear: 4, visitsDone: 3, value: 'USD 5,600 / year', contact: 'care@lab-amc.example' },
    documents: [
      { name: 'GC-2030 instruction manual', type: 'Manual', ref: '223-70300', date: '2022-08-04' },
      { name: 'IQ/OQ/PQ report', type: 'Qualification', ref: 'QP-GC-004-RPT', date: '2022-08-22' },
    ],
    history: [{ at: '2026-07-28T16:00:00.000Z', actor: 'Anita Desai', action: 'Preventive maintenance recorded', detail: 'PM-26-0728' }],
  },
  {
    id: 'EQ-BAL-015',
    name: 'Analytical balance (0.01 mg)',
    category: 'Balances & weighing',
    manufacturer: 'Mettler Toledo',
    model: 'XPR205DR',
    serialNumber: 'C342519877',
    location: 'Weighing room 1',
    owner: 'Anita Desai',
    lifecycleStatus: 'In service',
    qualificationStatus: 'Qualified',
    breakdownStatus: 'None',
    stage: 3,
    procurement: { poNumber: 'PO-2024-0730', vendorId: 'VEN-0041', supplier: 'Mettler Toledo India', date: '2024-07-26', cost: 'USD 14,200', warrantyUntil: '2026-09-30' },
    installation: { date: '2024-09-03', by: 'Mettler engineer · A. Desai', remarks: 'Placed on anti-vibration table; levelled.' },
    qualification: [
      { phase: 'DQ', protocol: 'QP-BAL-015-DQ', result: 'Not required' },
      { phase: 'IQ', protocol: 'QP-BAL-015-IQ-01', result: 'Pass', by: 'Anita Desai', date: '2024-09-03' },
      { phase: 'OQ', protocol: 'QP-BAL-015-OQ-01', result: 'Pass', by: 'Anita Desai', date: '2024-09-04' },
      { phase: 'PQ', protocol: 'QP-BAL-015-PQ-01', result: 'Pass', by: 'Anita Desai', date: '2024-09-06' },
    ],
    requalificationDue: '2027-09-06',
    calibrationFrequency: 'Daily check + 3-monthly',
    calibrationDue: '2026-10-20',
    calibrations: [
      { id: 'CAL-26-0720', date: '2026-07-20', type: 'External', agency: 'Mettler Toledo service (VEN-0041)', result: 'Pass', certificate: 'MT/26/BAL/3381', nextDue: '2026-10-20' },
      { id: 'CAL-26-0420', date: '2026-04-20', type: 'External', agency: 'Mettler Toledo service (VEN-0041)', result: 'Pass', certificate: 'MT/26/BAL/2210', nextDue: '2026-07-20' },
    ],
    maintenanceFrequency: 'Yearly',
    maintenanceDue: '2027-03-15',
    maintenance: [{ id: 'PM-26-0315', date: '2026-03-15', type: 'Preventive', by: 'Mettler Toledo service', activities: 'Annual service; draft shield cleaned; internal weights checked.', status: 'Completed' }],
    breakdowns: [],
    documents: [
      { name: 'XPR operating instructions', type: 'Manual', ref: '30470681', date: '2024-09-03' },
      { name: 'Calibration certificate', type: 'Calibration certificate', ref: 'MT/26/BAL/3381', date: '2026-07-20' },
      { name: 'Balance daily verification', type: 'SOP', ref: 'SOP-QC-003', date: '2025-01-10' },
    ],
    history: [{ at: '2026-07-20T10:30:00.000Z', actor: 'Anita Desai', action: 'Calibration recorded', detail: 'CAL-26-0720 · Pass' }],
  },
  {
    id: 'EQ-UV-003',
    name: 'UV-Vis spectrophotometer',
    category: 'Spectroscopy',
    manufacturer: 'Shimadzu',
    model: 'UV-1900i',
    serialNumber: 'A12456200981',
    location: 'QC Lab 2 · Instrument room',
    owner: 'Priya Nair',
    lifecycleStatus: 'In qualification',
    qualificationStatus: 'IQ/OQ in progress',
    breakdownStatus: 'None',
    stage: 2,
    procurement: { poNumber: 'PO-2026-0711', supplier: 'Shimadzu Analytical', date: '2026-07-08', cost: 'USD 11,600', warrantyUntil: '2028-09-30' },
    installation: { date: '2026-09-22', by: 'Shimadzu engineer · P. Nair', remarks: 'Installed; awaiting OQ wavelength accuracy check.' },
    qualification: [
      { phase: 'DQ', protocol: 'QP-UV-003-DQ', result: 'Pass', by: 'Priya Raman', date: '2026-06-20' },
      { phase: 'IQ', protocol: 'QP-UV-003-IQ-01', result: 'Pass', by: 'Priya Nair', date: '2026-09-23' },
      { phase: 'OQ', protocol: 'QP-UV-003-OQ-01', result: 'Pending' },
      { phase: 'PQ', protocol: 'QP-UV-003-PQ-01', result: 'Pending' },
    ],
    calibrationFrequency: 'Quarterly',
    calibrations: [],
    maintenanceFrequency: 'Yearly',
    maintenance: [],
    breakdowns: [],
    documents: [
      { name: 'Purchase order', type: 'Purchase', ref: 'PO-2026-0711', date: '2026-07-08' },
      { name: 'Design qualification', type: 'Qualification', ref: 'QP-UV-003-DQ', date: '2026-06-20' },
    ],
    history: [
      { at: '2026-09-23T15:00:00.000Z', actor: 'Priya Nair', action: 'IQ executed', detail: 'QP-UV-003-IQ-01 · Pass' },
      { at: '2026-09-22T11:00:00.000Z', actor: 'Priya Nair', action: 'Installation recorded' },
    ],
  },
  {
    id: 'EQ-DIS-006',
    name: 'Dissolution tester (8 + 1 vessel)',
    category: 'Dissolution',
    manufacturer: 'Distek',
    model: 'Model 2500 Select',
    serialNumber: '2500S-1188',
    location: 'Receiving bay (awaiting installation)',
    owner: 'Rahul Verma',
    lifecycleStatus: 'Procured',
    qualificationStatus: 'Not qualified',
    breakdownStatus: 'None',
    stage: 0,
    procurement: { poNumber: 'PO-2026-0904', supplier: 'Distek Inc. (local distributor)', date: '2026-10-01', cost: 'USD 38,750', warrantyUntil: '2028-10-31' },
    qualification: [
      { phase: 'DQ', protocol: 'QP-DIS-006-DQ', result: 'Pass', by: 'Priya Raman', date: '2026-08-14' },
      { phase: 'IQ', protocol: 'QP-DIS-006-IQ-01', result: 'Pending' },
      { phase: 'OQ', protocol: 'QP-DIS-006-OQ-01', result: 'Pending' },
      { phase: 'PQ', protocol: 'QP-DIS-006-PQ-01', result: 'Pending' },
    ],
    calibrationFrequency: 'Half-yearly',
    calibrations: [],
    maintenanceFrequency: 'Half-yearly',
    maintenance: [],
    breakdowns: [],
    documents: [{ name: 'Purchase order', type: 'Purchase', ref: 'PO-2026-0904', date: '2026-10-01' }],
    history: [{ at: '2026-10-06T09:30:00.000Z', actor: 'Rahul Verma', action: 'Equipment received', detail: 'Goods receipt GRN-26-1452; installation booked 21 Oct 2026' }],
  },
  {
    id: 'EQ-STB-002',
    name: 'Stability chamber 40 °C / 75% RH',
    category: 'Stability & environmental',
    manufacturer: 'Thermolab Scientific',
    model: 'TH 400 G',
    serialNumber: 'TL-18-2264',
    location: 'Stability room',
    owner: 'Marcus Lee',
    lifecycleStatus: 'Under maintenance',
    qualificationStatus: 'Qualified',
    breakdownStatus: 'None',
    stage: 3,
    procurement: { poNumber: 'PO-2018-1103', supplier: 'Thermolab Scientific', date: '2018-11-02', cost: 'USD 21,300' },
    installation: { date: '2019-01-08', by: 'Thermolab engineer · M. Lee', remarks: 'Connected to central monitoring system.' },
    qualification: fullQual('2019-01-09', '2019-01-14', '2019-02-20', 'Marcus Lee', 'QP-STB-002'),
    requalificationDue: '2027-02-20',
    calibrationFrequency: 'Yearly',
    calibrationDue: '2027-02-10',
    calibrations: [{ id: 'CAL-26-0210', date: '2026-02-10', type: 'External', agency: 'MetroCal Services', result: 'Pass', certificate: 'MC/26/STB/0210', nextDue: '2027-02-10' }],
    maintenanceFrequency: 'Half-yearly',
    maintenanceDue: '2026-10-01',
    maintenance: [
      { id: 'PM-26-1001', date: '2026-10-01', type: 'Preventive', by: 'Thermolab service', activities: 'Humidifier descaling and door gasket replacement.', status: 'Overdue' },
      { id: 'PM-26-0402', date: '2026-04-02', type: 'Preventive', by: 'Thermolab service', activities: 'Half-yearly PM; refrigeration check.', status: 'Completed' },
    ],
    breakdowns: [
      { id: 'BD-25-021', reportedOn: '2025-12-14', reportedBy: 'Marcus Lee', description: 'RH excursion to 81% for 3 hours overnight.', impact: 'Impact assessment for 6 stability studies; no OOS.', status: 'Resolved', resolvedOn: '2025-12-16', rootCause: 'Humidifier solenoid stuck open', downtimeHours: 44, eventRef: 'DEV-2025-118' },
    ],
    amc: { provider: 'Thermolab Scientific', contractNo: 'AMC-TL-2026-009', type: 'Non-comprehensive', start: '2026-01-01', end: '2026-12-31', visitsPerYear: 2, visitsDone: 1, value: 'USD 2,400 / year', contact: 'service@thermolab.example' },
    documents: [
      { name: 'Temperature mapping report', type: 'Qualification', ref: 'QP-STB-002-MAP-26', date: '2026-02-12' },
      { name: 'Operation of stability chambers', type: 'SOP', ref: 'SOP-QC-021', date: '2025-06-01' },
    ],
    history: [
      { at: '2026-10-02T09:00:00.000Z', actor: 'System', action: 'Preventive maintenance overdue', detail: 'PM-26-1001 not completed by due date' },
      { at: '2026-02-12T12:00:00.000Z', actor: 'Marcus Lee', action: 'Annual mapping completed' },
    ],
  },
  {
    id: 'EQ-HPLC-002',
    name: 'HPLC system with UV detector',
    category: 'Chromatography',
    manufacturer: 'Shimadzu',
    model: 'LC-2010CHT',
    serialNumber: 'L20144800512',
    location: 'Scrap store',
    owner: 'Marcus Lee',
    lifecycleStatus: 'Retired',
    qualificationStatus: 'Not qualified',
    breakdownStatus: 'Resolved',
    stage: 4,
    procurement: { poNumber: 'PO-2012-0322', supplier: 'Shimadzu Analytical', date: '2012-03-20', cost: 'USD 33,000' },
    installation: { date: '2012-05-07', by: 'Shimadzu engineer', remarks: 'Legacy installation record migrated.' },
    qualification: fullQual('2012-05-08', '2012-05-10', '2012-05-18', 'Marcus Lee', 'QP-HPLC-002'),
    calibrationFrequency: 'Half-yearly',
    calibrations: [{ id: 'CAL-21-0302', date: '2021-03-02', type: 'External', agency: 'MetroCal Services', result: 'Fail', certificate: 'MC/21/HPLC/0302', nextDue: '2021-09-01' }],
    maintenance: [],
    breakdowns: [
      { id: 'BD-21-004', reportedOn: '2021-02-26', reportedBy: 'Marcus Lee', description: 'Repeated detector lamp energy failures; spare parts discontinued.', impact: 'Instrument withdrawn from GMP use.', status: 'Resolved', resolvedOn: '2021-06-30', rootCause: 'End of service life', downtimeHours: 0 },
    ],
    documents: [{ name: 'Retirement & decommissioning record', type: 'Qualification', ref: 'DECOM-21-002', date: '2021-06-30' }],
    retirement: { date: '2021-06-30', reason: 'End of service life; vendor support and spares discontinued.', approvedBy: 'Priya Raman (QA)', method: 'Data archived, asset tag removed, scrapped via approved e-waste vendor.', replacedBy: 'EQ-UPLC-002' },
    history: [{ at: '2021-06-30T10:00:00.000Z', actor: 'Priya Raman', action: 'Asset retired', detail: 'DECOM-21-002 approved; replaced by EQ-UPLC-002' }],
  },
]

export function getAsset(id: string) {
  return assets.find((a) => a.id === id)
}

export const isActive = (a: Asset) => a.lifecycleStatus !== 'Retired'
export const calibrationDueSoon = (a: Asset, within = 30) => isActive(a) && !!a.calibrationDue && daysUntil(a.calibrationDue) <= within
export const maintenanceDueSoon = (a: Asset, within = 30) => isActive(a) && !!a.maintenanceDue && daysUntil(a.maintenanceDue) <= within
export const amcExpiring = (a: Asset, within = 60) => isActive(a) && !!a.amc && daysUntil(a.amc.end) <= within
export const openBreakdown = (a: Asset) => a.breakdownStatus === 'Open' || a.breakdownStatus === 'Under repair'

export type AssetAlert = { asset: Asset; kind: 'Calibration overdue' | 'Calibration due' | 'Maintenance overdue' | 'Maintenance due' | 'Breakdown' | 'AMC expiring' | 'Requalification due'; detail: string; tone: 'danger' | 'warning'; tab: string }

export function assetAlerts(): AssetAlert[] {
  const out: AssetAlert[] = []
  for (const a of assets.filter(isActive)) {
    if (openBreakdown(a)) {
      const b = a.breakdowns.find((x) => x.status !== 'Resolved')
      out.push({ asset: a, kind: 'Breakdown', detail: b ? `${b.id} · ${b.status.toLowerCase()}` : 'Open breakdown', tone: 'danger', tab: 'breakdowns' })
    }
    if (a.calibrationDue) {
      const d = daysUntil(a.calibrationDue)
      if (d < 0) out.push({ asset: a, kind: 'Calibration overdue', detail: `Overdue by ${-d} days`, tone: 'danger', tab: 'calibration' })
      else if (d <= 30) out.push({ asset: a, kind: 'Calibration due', detail: `Due in ${d} days`, tone: 'warning', tab: 'calibration' })
    }
    if (a.maintenanceDue) {
      const d = daysUntil(a.maintenanceDue)
      if (d < 0) out.push({ asset: a, kind: 'Maintenance overdue', detail: `PM overdue by ${-d} days`, tone: 'danger', tab: 'maintenance' })
      else if (d <= 30) out.push({ asset: a, kind: 'Maintenance due', detail: `PM due in ${d} days`, tone: 'warning', tab: 'maintenance' })
    }
    if (a.amc && daysUntil(a.amc.end) <= 60) out.push({ asset: a, kind: 'AMC expiring', detail: `${a.amc.contractNo} ends in ${daysUntil(a.amc.end)} days`, tone: 'warning', tab: 'amc' })
    if (a.requalificationDue && daysUntil(a.requalificationDue) <= 30) out.push({ asset: a, kind: 'Requalification due', detail: `Periodic requalification due in ${daysUntil(a.requalificationDue)} days`, tone: 'warning', tab: 'overview' })
  }
  return out.sort((x, y) => (x.tone === y.tone ? 0 : x.tone === 'danger' ? -1 : 1))
}

export const allCalibrations = () => assets.flatMap((a) => a.calibrations.map((c) => ({ ...c, asset: a }))).sort((x, y) => y.date.localeCompare(x.date))
export const allMaintenance = () => assets.flatMap((a) => a.maintenance.map((m) => ({ ...m, asset: a }))).sort((x, y) => y.date.localeCompare(x.date))
export const allBreakdowns = () => assets.flatMap((a) => a.breakdowns.map((b) => ({ ...b, asset: a }))).sort((x, y) => y.reportedOn.localeCompare(x.reportedOn))
