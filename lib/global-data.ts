export type NotificationCategory = 'Approval' | 'Overdue' | 'Due date' | 'Finding' | 'Training' | 'System'
export type CenterNotification = {
  id: string
  category: NotificationCategory
  priority: 'High' | 'Medium' | 'Low'
  title: string
  body: string
  recordId: string
  href: string
  at: string
  read: boolean
}

export const centerNotifications: CenterNotification[] = [
  { id: 'N-1', category: 'Approval', priority: 'High', title: 'SOP pending your review', body: 'SOP-QC-014 v3.0 "HPLC system suitability" is waiting for your QA approval signature.', recordId: 'SOP-QC-014', href: '/e-signatures/ESR-26-0142', at: '2026-10-13T07:30:00.000Z', read: false },
  { id: 'N-2', category: 'Overdue', priority: 'High', title: 'CAPA overdue', body: 'CAPA-26-028 "Line 3 filler calibration" passed its target date by 4 days.', recordId: 'CAPA-26-028', href: '/quality/capa', at: '2026-10-13T06:00:00.000Z', read: false },
  { id: 'N-3', category: 'Due date', priority: 'Medium', title: 'Sample testing due tomorrow', body: 'SMP-26-0412 (Metformin 500 mg, assay) is due for result entry by 14 Oct 2026.', recordId: 'SMP-26-0412', href: '/samples', at: '2026-10-12T17:15:00.000Z', read: false },
  { id: 'N-4', category: 'Finding', priority: 'High', title: 'New major audit finding', body: 'AUD-26-011 raised a major finding on audit trail review frequency for LIMS.', recordId: 'AUD-26-011', href: '/audits', at: '2026-10-12T11:40:00.000Z', read: false },
  { id: 'N-5', category: 'Training', priority: 'Medium', title: 'Training reminder', body: 'Complete "Deviation management v4.0" read-and-understand training before 17 Oct 2026.', recordId: 'TRN-26-207', href: '/training', at: '2026-10-12T08:00:00.000Z', read: true },
  { id: 'N-6', category: 'Overdue', priority: 'Medium', title: 'Stability pull overdue', body: 'STB-26-003 6-month pull at 40 °C / 75% RH is 2 days overdue.', recordId: 'STB-26-003', href: '/stability', at: '2026-10-11T09:20:00.000Z', read: true },
  { id: 'N-7', category: 'Approval', priority: 'Medium', title: 'Change control awaiting site head', body: 'CC-26-044 has your review signature and is waiting on D. Okafor.', recordId: 'CC-26-044', href: '/e-signatures/ESR-26-0136', at: '2026-10-10T15:00:00.000Z', read: true },
  { id: 'N-8', category: 'System', priority: 'Low', title: 'Scheduled maintenance', body: 'ILCP will be read-only on 18 Oct 2026, 22:00–23:30 UTC for a database upgrade.', recordId: 'SYS-MNT-26-10', href: '/settings', at: '2026-10-09T12:00:00.000Z', read: true },
  { id: 'N-9', category: 'Finding', priority: 'Medium', title: 'Data integrity finding assigned', body: 'DIF-26-009 "Shared login on balance BAL-04" assigned to you for remediation.', recordId: 'DIF-26-009', href: '/data-integrity', at: '2026-10-08T10:10:00.000Z', read: true },
]

export type Site = { code: string; name: string; type: string; country: string; timezone: string; users: number; openEvents: number; compliance: number; status: 'Active' | 'Onboarding' }
export const sites: Site[] = [
  { code: 'PUN1', name: 'Pune – Plant 1', type: 'Oral solid dosage manufacturing', country: 'India', timezone: 'Asia/Kolkata (UTC+5:30)', users: 214, openEvents: 38, compliance: 94, status: 'Active' },
  { code: 'HYD2', name: 'Hyderabad – Plant 2', type: 'Sterile injectables manufacturing', country: 'India', timezone: 'Asia/Kolkata (UTC+5:30)', users: 176, openEvents: 52, compliance: 89, status: 'Active' },
  { code: 'AMD-RD', name: 'Ahmedabad – R&D', type: 'Formulation research and analytical development', country: 'India', timezone: 'Asia/Kolkata (UTC+5:30)', users: 63, openEvents: 11, compliance: 97, status: 'Active' },
  { code: 'NJ-QC', name: 'New Jersey – QC lab', type: 'Contract testing laboratory', country: 'United States', timezone: 'America/New_York (UTC−4)', users: 0, openEvents: 0, compliance: 0, status: 'Onboarding' },
]

export const departmentsConfig = [
  { code: 'QA', name: 'Quality assurance', head: 'Daniel Okafor', users: 42 },
  { code: 'QC', name: 'Quality control', head: 'Sarah Miller', users: 88 },
  { code: 'MFG', name: 'Manufacturing', head: 'Vikram Desai', users: 196 },
  { code: 'IT', name: 'IT', head: 'Priya Nair', users: 14 },
  { code: 'RA', name: 'Regulatory affairs', head: 'Nina Fernandes', users: 9 },
  { code: 'WH', name: 'Warehouse', head: 'Laura Wilson', users: 31 },
  { code: 'RD', name: 'R&D', head: 'Anil Kapoor', users: 57 },
]

export const categoriesConfig = [
  { group: 'Document types', values: ['SOP', 'Policy', 'Test method', 'Specification', 'Work instruction', 'Form'] },
  { group: 'Deviation categories', values: ['Equipment', 'Process', 'Documentation', 'Environment', 'Material', 'Personnel'] },
  { group: 'CAPA sources', values: ['Deviation', 'Audit finding', 'Complaint', 'OOS', 'Management review'] },
  { group: 'Risk classifications', values: ['Critical', 'Major', 'Minor'] },
  { group: 'Sample types', values: ['Raw material', 'In-process', 'Finished product', 'Stability', 'Water', 'Environmental'] },
]

export const statusLabelsConfig = [
  { label: 'Draft', tone: 'neutral', usedIn: 'All records' },
  { label: 'In review', tone: 'info', usedIn: 'Documents, CAPA, change control' },
  { label: 'Pending approval', tone: 'warning', usedIn: 'Documents, investigations, e-signatures' },
  { label: 'Approved', tone: 'success', usedIn: 'Documents, change control' },
  { label: 'Effective', tone: 'success', usedIn: 'Documents, SOPs' },
  { label: 'Overdue', tone: 'danger', usedIn: 'CAPA, training, stability pulls' },
  { label: 'Closed', tone: 'neutral', usedIn: 'Events, audits, investigations' },
  { label: 'Cancelled', tone: 'neutral', usedIn: 'All records' },
] as const
