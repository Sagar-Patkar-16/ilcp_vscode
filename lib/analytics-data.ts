export const DATE_RANGES = ['Last 30 days', 'Last 90 days', 'Quarter to date', 'Year to date', 'Last 12 months'] as const
export const SITES = ['All sites', 'Pune – Plant 1', 'Hyderabad – Plant 2', 'Ahmedabad – R&D'] as const
export const MONTHS = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct']

export type SiteMetric = { site: string; compliance: number; auditReadiness: number; training: number; openCapa: number; openDeviations: number }

export const siteMetrics: SiteMetric[] = [
  { site: 'Pune – Plant 1', compliance: 92, auditReadiness: 88, training: 94, openCapa: 14, openDeviations: 9 },
  { site: 'Hyderabad – Plant 2', compliance: 84, auditReadiness: 79, training: 87, openCapa: 21, openDeviations: 15 },
  { site: 'Ahmedabad – R&D', compliance: 89, auditReadiness: 91, training: 90, openCapa: 7, openDeviations: 4 },
]

export const qaTrends = {
  capaOpen: [38, 41, 44, 40, 43, 42],
  capaClosed: [22, 27, 25, 31, 29, 33],
  deviationsOpen: [31, 29, 33, 30, 27, 28],
  trainingCompliance: [86, 88, 87, 89, 90, 91],
}

export const managementTrends = {
  compliance: [84, 85, 87, 86, 88, 89],
  auditReadiness: [80, 82, 81, 84, 85, 86],
}

export type AuditFindingRow = { id: string; audit: string; site: string; severity: 'Critical' | 'Major' | 'Minor'; area: string; due: string; status: 'Open' | 'In progress' | 'Closed' }
export const auditFindings: AuditFindingRow[] = [
  { id: 'AF-26-031', audit: 'Internal GMP audit Q3', site: 'Hyderabad – Plant 2', severity: 'Major', area: 'QC laboratory', due: '2026-10-20', status: 'In progress' },
  { id: 'AF-26-029', audit: 'Customer audit – Novagen', site: 'Pune – Plant 1', severity: 'Minor', area: 'Warehouse', due: '2026-10-28', status: 'Open' },
  { id: 'AF-26-027', audit: 'Internal GMP audit Q3', site: 'Hyderabad – Plant 2', severity: 'Critical', area: 'Data integrity', due: '2026-10-09', status: 'Open' },
  { id: 'AF-26-024', audit: 'Supplier audit – PharmaPack', site: 'Ahmedabad – R&D', severity: 'Minor', area: 'Packaging', due: '2026-11-05', status: 'In progress' },
  { id: 'AF-26-019', audit: 'Regulatory mock inspection', site: 'Pune – Plant 1', severity: 'Major', area: 'Manufacturing suite 2', due: '2026-09-30', status: 'Closed' },
]

export type SystemRow = { system: string; uptime: number; status: 'Operational' | 'Degraded' | 'Maintenance'; lastBackup: string; backup: 'Success' | 'Warning' | 'Failed'; activeUsers: number }
export const systems: SystemRow[] = [
  { system: 'ILCP application', uptime: 99.96, status: 'Operational', lastBackup: '2026-10-13T02:00:00.000Z', backup: 'Success', activeUsers: 184 },
  { system: 'LIMS interface', uptime: 99.4, status: 'Degraded', lastBackup: '2026-10-13T02:30:00.000Z', backup: 'Warning', activeUsers: 62 },
  { system: 'Document vault', uptime: 99.99, status: 'Operational', lastBackup: '2026-10-13T01:30:00.000Z', backup: 'Success', activeUsers: 141 },
  { system: 'Chromatography data system', uptime: 98.7, status: 'Maintenance', lastBackup: '2026-10-12T02:00:00.000Z', backup: 'Failed', activeUsers: 37 },
  { system: 'Reporting warehouse', uptime: 99.8, status: 'Operational', lastBackup: '2026-10-13T03:00:00.000Z', backup: 'Success', activeUsers: 23 },
]

export const userActivity = {
  logins: [1240, 1312, 1288, 1405, 1376, 1452],
  failedLogins: [31, 28, 40, 26, 35, 22],
}

export type SopPendingRow = { id: string; title: string; stage: 'Review' | 'Approval' | 'QA release'; owner: string; waitingDays: number }
export const pendingSops: SopPendingRow[] = [
  { id: 'SOP-QC-014', title: 'HPLC system suitability', stage: 'Approval', owner: 'D. Okafor', waitingDays: 6 },
  { id: 'SOP-MF-102', title: 'Line clearance – packaging', stage: 'Review', owner: 'R. Chen', waitingDays: 3 },
  { id: 'SOP-QA-007', title: 'Deviation management', stage: 'QA release', owner: 'Sarah Miller', waitingDays: 9 },
  { id: 'SOP-WH-021', title: 'Cold chain receipt', stage: 'Review', owner: 'L. Wilson', waitingDays: 1 },
]

export type OverdueTrainingRow = { user: string; course: string; department: string; overdueDays: number }
export const overdueTraining: OverdueTrainingRow[] = [
  { user: 'K. Iyer', course: 'GDP refresher 2026', department: 'QC', overdueDays: 12 },
  { user: 'M. Shah', course: 'SOP-QC-014 v3 read & understand', department: 'QC', overdueDays: 5 },
  { user: 'T. Rao', course: 'Aseptic gowning', department: 'Manufacturing', overdueDays: 21 },
  { user: 'P. Nair', course: 'Data integrity awareness', department: 'IT', overdueDays: 3 },
]

export const sampleTat = { labels: MONTHS, values: [4.8, 4.6, 5.1, 4.4, 4.2, 3.9], target: 5 }

export type ColumnStatusRow = { status: 'In use' | 'Qualified – idle' | 'Under qualification' | 'Retired'; count: number }
export const columnStatus: ColumnStatusRow[] = [
  { status: 'In use', count: 46 },
  { status: 'Qualified – idle', count: 18 },
  { status: 'Under qualification', count: 7 },
  { status: 'Retired', count: 11 },
]
