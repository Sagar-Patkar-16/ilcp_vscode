import { DEMO_TODAY, daysUntil } from '@/lib/format'

export const COURSE_FLOW_STAGES = [
  'Group Plan & Schedule',
  'Invitation Response',
  'Batch Formation',
  'Attendance & Question Paper',
  'Evaluation & Certificate',
] as const
export type CourseFlowStage = (typeof COURSE_FLOW_STAGES)[number]

export const TRAINING_STAGES = COURSE_FLOW_STAGES
export type TrainingStage = CourseFlowStage

export const SESSION_MODES = ['On-Line', 'Off-Line'] as const
export type SessionMode = (typeof SESSION_MODES)[number]

export const TRAINING_TYPES = ['SOP read & understand', 'Classroom', 'On-the-job', 'e-Learning', 'Refresher'] as const
export type TrainingType = (typeof TRAINING_TYPES)[number]

export const DELIVERY_MODES = ['On-Line', 'Off-Line', 'Self-paced read', 'Instructor-led', 'Virtual session', 'Practical demonstration'] as const
export type DeliveryMode = (typeof DELIVERY_MODES)[number]

export const TRAINING_DEPARTMENTS = ['Quality Assurance', 'Quality Control', 'Microbiology', 'Production', 'Engineering'] as const
export const TRAINERS = ['Dr. Meera Iyer', 'Rahul Menon', 'Sarah Chen', 'Kavya Reddy', 'Vikram Shah'] as const
export const APPROVERS = ['Dr. Meera Iyer', 'Sarah Chen'] as const
export const EMPLOYEE_GROUPS = [
  'All QA staff',
  'All QC analysts',
  'QC supervisors',
  'Cleanroom personnel',
  'Packaging line operators',
  'Maintenance engineers',
  'All site staff',
] as const

export interface CourseCategory {
  id: string
  name: string
}

export interface CourseSubject {
  id: string
  categoryId: string
  name: string
}

export interface CourseTopic {
  id: string
  subjectId: string
  name: string
  linkedDocumentId: string
}

export interface CourseMaster {
  id: string
  code: string
  topicId: string
  title: string
  trainer: string
  defaultVenueId: string
}

export interface TrainingVenue {
  id: string
  name: string
  location: string
  mode: SessionMode
}

export interface EvaluationTemplate {
  id: string
  kind: 'Satisfaction' | 'Feedback' | 'Short Term Evaluation' | 'Long Term Evaluation'
  name: string
}

export interface UserSubGroup {
  id: string
  subGroupName: string
  groupName: string
  jobResponsibility: string
  department: (typeof TRAINING_DEPARTMENTS)[number]
  employeeIds: string[]
}

export const COURSE_CATEGORIES: CourseCategory[] = [
  { id: 'CAT-01', name: 'GMP & Quality Systems' },
  { id: 'CAT-02', name: 'Laboratory & Microbiology' },
  { id: 'CAT-03', name: 'Manufacturing & Engineering' },
]

export const COURSE_SUBJECTS: CourseSubject[] = [
  { id: 'SUB-01', categoryId: 'CAT-01', name: 'Deviation & CAPA Governance' },
  { id: 'SUB-02', categoryId: 'CAT-01', name: 'Good Documentation Practices (GDP)' },
  { id: 'SUB-03', categoryId: 'CAT-02', name: 'Aseptic Processing & Environmental Monitoring' },
  { id: 'SUB-04', categoryId: 'CAT-02', name: 'Analytical Glassware & Lab Hygiene' },
  { id: 'SUB-05', categoryId: 'CAT-03', name: 'Packaging Line Clearance & Autoclave PM' },
]

export const COURSE_TOPICS: CourseTopic[] = [
  { id: 'TOP-01', subjectId: 'SUB-01', name: 'Deviation Classification & RCA', linkedDocumentId: 'SOP-QA-042' },
  { id: 'TOP-02', subjectId: 'SUB-02', name: 'Controlled Document Numbering & Issuance', linkedDocumentId: 'SOP-QA-001' },
  { id: 'TOP-03', subjectId: 'SUB-03', name: 'Grade A/B Gowning & Settle Plate Sampling', linkedDocumentId: 'SOP-MB-007' },
  { id: 'TOP-04', subjectId: 'SUB-04', name: 'Detergent Cycles & Visual Glassware Inspection', linkedDocumentId: 'SOP-QC-009' },
  { id: 'TOP-05', subjectId: 'SUB-05', name: 'Packaging Line Clearance Verification', linkedDocumentId: 'SOP-PR-022' },
  { id: 'TOP-06', subjectId: 'SUB-05', name: 'Autoclave Safety Isolation & Bowie-Dick Testing', linkedDocumentId: 'SOP-EN-031' },
]

export const COURSE_MASTERS: CourseMaster[] = [
  { id: 'CRS-101', code: 'CRS-101', topicId: 'TOP-01', title: 'Deviation and incident management — initial training', trainer: 'Sarah Chen', defaultVenueId: 'VEN-01' },
  { id: 'CRS-102', code: 'CRS-102', topicId: 'TOP-03', title: 'Aseptic gowning and EM sampling qualification', trainer: 'Kavya Reddy', defaultVenueId: 'VEN-03' },
  { id: 'CRS-103', code: 'CRS-103', topicId: 'TOP-04', title: 'Glassware cleaning v2.0 — refresher', trainer: 'Rahul Menon', defaultVenueId: 'VEN-01' },
  { id: 'CRS-104', code: 'CRS-104', topicId: 'TOP-05', title: 'Line clearance for packaging operations', trainer: 'Vikram Shah', defaultVenueId: 'VEN-02' },
  { id: 'CRS-105', code: 'CRS-105', topicId: 'TOP-02', title: 'Document control and numbering v4.0', trainer: 'Sarah Chen', defaultVenueId: 'VEN-01' },
  { id: 'CRS-106', code: 'CRS-106', topicId: 'TOP-06', title: 'Autoclave preventive maintenance — practical', trainer: 'Rahul Menon', defaultVenueId: 'VEN-04' },
]

export const TRAINING_VENUES: TrainingVenue[] = [
  { id: 'VEN-01', name: 'Virtual LMS Portal (On-Line)', location: 'On-Line Session Room', mode: 'On-Line' },
  { id: 'VEN-02', name: 'Training Room 2', location: 'Block B · Floor 1', mode: 'Off-Line' },
  { id: 'VEN-03', name: 'Cleanroom Mock-Up Bay', location: 'Microbiology Wing', mode: 'Off-Line' },
  { id: 'VEN-04', name: 'QA Training Hall A', location: 'Admin Block', mode: 'Off-Line' },
]

export const EVALUATION_TEMPLATES: EvaluationTemplate[] = [
  { id: 'TPL-SAT-01', kind: 'Satisfaction', name: 'Standard Trainee Satisfaction Form v1.0' },
  { id: 'TPL-FDB-01', kind: 'Feedback', name: 'Session & Trainer Feedback Template v1.2' },
  { id: 'TPL-STE-01', kind: 'Short Term Evaluation', name: 'Immediate Post-Session Assessment Rubric (30-Day)' },
  { id: 'TPL-LTE-01', kind: 'Long Term Evaluation', name: '90-Day Workplace Effectiveness Evaluation' },
]

export const USER_SUB_GROUPS: UserSubGroup[] = [
  {
    id: 'SG-01',
    subGroupName: 'QA Compliance & Documentation',
    groupName: 'All QA staff',
    jobResponsibility: 'Deviation review, QMS governance & SOP control',
    department: 'Quality Assurance',
    employeeIds: ['EMP-1006', 'EMP-1010'],
  },
  {
    id: 'SG-02',
    subGroupName: 'QC Analytical Bench',
    groupName: 'All QC analysts',
    jobResponsibility: 'Wet chemistry & glassware prep',
    department: 'Quality Control',
    employeeIds: ['EMP-1001', 'EMP-1002', 'EMP-1007'],
  },
  {
    id: 'SG-03',
    subGroupName: 'Grade A/B Cleanroom Team',
    groupName: 'Cleanroom personnel',
    jobResponsibility: 'Aseptic gowning & viable EM sampling',
    department: 'Microbiology',
    employeeIds: ['EMP-1003', 'EMP-1009'],
  },
  {
    id: 'SG-04',
    subGroupName: 'Primary Packaging Line 1-3',
    groupName: 'Packaging line operators',
    jobResponsibility: 'Line clearance & blister packaging',
    department: 'Production',
    employeeIds: ['EMP-1004', 'EMP-1008'],
  },
  {
    id: 'SG-05',
    subGroupName: 'Sterilization & Utilities',
    groupName: 'Maintenance engineers',
    jobResponsibility: 'Autoclave PM & calibration support',
    department: 'Engineering',
    employeeIds: ['EMP-1005'],
  },
]

export interface SopLink {
  id: string
  title: string
  version: string
  docCategory?: string
  registrationStatus?: string
}

export const TRAINING_SOPS: SopLink[] = [
  { id: 'SOP-QA-001', title: 'Document control and numbering', version: '4.0', docCategory: 'Quality Systems SOP', registrationStatus: 'Registered & Effective' },
  { id: 'SOP-QA-042', title: 'Deviation and incident management', version: '1.0', docCategory: 'Quality Systems SOP', registrationStatus: 'Registered & Effective' },
  { id: 'SOP-QC-009', title: 'Cleaning of laboratory glassware', version: '2.0', docCategory: 'QC Laboratory SOP', registrationStatus: 'Registered & Effective' },
  { id: 'SOP-MB-007', title: 'Environmental monitoring of cleanrooms', version: '2.0', docCategory: 'Microbiology SOP', registrationStatus: 'Registered & Effective' },
  { id: 'SOP-PR-022', title: 'Line clearance for packaging operations', version: '1.0', docCategory: 'Production SOP', registrationStatus: 'Registered & Effective' },
  { id: 'SOP-EN-031', title: 'Preventive maintenance of autoclaves', version: '3.0', docCategory: 'Engineering SOP', registrationStatus: 'Registered & Effective' },
]

export type InvitationResponse = 'Pending' | 'Accepted' | 'Rejected'
export type AttendanceStatus = 'Not marked' | 'Present' | 'Absent'
export type PoolBucket = 'Invited' | 'Available for Batch Formation' | 'Batched' | 'Skipped' | 'Disqualified' | 'Certified'

export type AssigneeStatus =
  | 'Invited'
  | 'Skipped'
  | 'Batch Ready'
  | 'In training'
  | 'Acknowledged'
  | 'Failed'
  | 'Disqualified'
  | 'Under review'
  | 'Qualified'

export const ASSIGNEE_STATUSES: AssigneeStatus[] = [
  'Invited',
  'Skipped',
  'Batch Ready',
  'In training',
  'Acknowledged',
  'Failed',
  'Disqualified',
  'Under review',
  'Qualified',
]

export type CompletionStatus =
  | 'Not started'
  | 'In progress'
  | 'Skipped'
  | 'Retake required'
  | 'Disqualified'
  | 'Under review'
  | 'Completed'
  | 'Overdue'

export const COMPLETION_STATUSES: CompletionStatus[] = [
  'Not started',
  'In progress',
  'Skipped',
  'Retake required',
  'Disqualified',
  'Under review',
  'Completed',
  'Overdue',
]

export type CompetencyStatus = 'Qualified' | 'Pending' | 'Expired' | 'Not assigned'

export interface Employee {
  id: string
  name: string
  role: string
  jobResponsibility: string
  subGroup: string
  department: (typeof TRAINING_DEPARTMENTS)[number]
}

export const employees: Employee[] = [
  { id: 'EMP-1001', name: 'Priya Nair', role: 'QC analyst', jobResponsibility: 'Wet chemistry & glassware prep', subGroup: 'QC Analytical Bench', department: 'Quality Control' },
  { id: 'EMP-1002', name: 'Arjun Rao', role: 'Senior QC analyst', jobResponsibility: 'OOS/Deviation triage & analytical review', subGroup: 'QC Supervisory Review', department: 'Quality Control' },
  { id: 'EMP-1007', name: 'Ananya Desai', role: 'QC analyst', jobResponsibility: 'Wet chemistry & glassware prep', subGroup: 'QC Analytical Bench', department: 'Quality Control' },
  { id: 'EMP-1006', name: 'Sarah Chen', role: 'QA specialist', jobResponsibility: 'Deviation review & QMS governance', subGroup: 'QA Compliance & Documentation', department: 'Quality Assurance' },
  { id: 'EMP-1010', name: 'Neha Joshi', role: 'Document controller', jobResponsibility: 'SOP issuance & document control', subGroup: 'QA Compliance & Documentation', department: 'Quality Assurance' },
  { id: 'EMP-1003', name: 'Kavya Reddy', role: 'Microbiologist', jobResponsibility: 'Aseptic gowning & EM trending', subGroup: 'Grade A/B Cleanroom Team', department: 'Microbiology' },
  { id: 'EMP-1009', name: 'Fatima Sheikh', role: 'Microbiology technician', jobResponsibility: 'Viable air & settle plate sampling', subGroup: 'Grade A/B Cleanroom Team', department: 'Microbiology' },
  { id: 'EMP-1004', name: 'Vikram Shah', role: 'Production supervisor', jobResponsibility: 'Line clearance & batch supervision', subGroup: 'Primary Packaging Line 1-3', department: 'Production' },
  { id: 'EMP-1008', name: 'Rohit Kulkarni', role: 'Packaging operator', jobResponsibility: 'Line clearance & blister packaging', subGroup: 'Primary Packaging Line 1-3', department: 'Production' },
  { id: 'EMP-1005', name: 'Daniel Okafor', role: 'Maintenance engineer', jobResponsibility: 'Autoclave PM & calibration support', subGroup: 'Sterilization & Utilities', department: 'Engineering' },
]

export function getEmployee(id: string) {
  return employees.find((e) => e.id === id)
}

export interface Attempt {
  n: number
  at: string
  score: number
  passed: boolean
}

export interface CompletionReview {
  reviewer: string
  decision: 'Pending' | 'Approved' | 'Returned'
  comment?: string
  at?: string
}

export interface Assignee {
  employeeId: string
  status: AssigneeStatus
  invitationResponse: InvitationResponse
  invitationRespondedAt?: string
  rejectReason?: string
  batchCode?: string
  attendance: AttendanceStatus
  attendanceSheetPrinted?: boolean
  questionPaperReady?: boolean
  certificateNo?: string
  progress: number
  startedAt?: string
  acknowledgedAt?: string
  attempts: Attempt[]
  completedAt?: string
  qualifiedUntil?: string
  review?: CompletionReview
}

export interface Question {
  id: string
  prompt: string
  options: string[]
  answer: number
}

export interface Training {
  id: string
  planCode: string
  sessionCode: string
  sessionMode: SessionMode
  courseId: string
  categoryName: string
  subjectName: string
  topicName: string
  venueName: string
  scheduleSlot: string
  title: string
  type: TrainingType
  sop: SopLink
  department: (typeof TRAINING_DEPARTMENTS)[number]
  subGroup: string
  groups: string[]
  trainer: string
  approver: string
  assignedDate: string
  dueDate: string
  deliveryMode: DeliveryMode
  assessmentRequired: boolean
  questionPaperPrepared: boolean
  attendanceSheetGenerated: boolean
  passMark: number
  notes?: string
  material: { fileName: string; pages: number; minutes: number; sections: string[]; instructions: string[] }
  assignees: Assignee[]
}

const sop = (id: string, version?: string): SopLink => {
  const s = TRAINING_SOPS.find((x) => x.id === id)!
  return version ? { ...s, version } : s
}

const qualified = (
  employeeId: string,
  completedAt: string,
  score: number | null,
  reviewer: string,
  qualifiedUntil: string,
  ack: string,
  certNo: string,
  batchCode = 'BATCH-01',
): Assignee => ({
  employeeId,
  status: 'Qualified',
  invitationResponse: 'Accepted',
  invitationRespondedAt: ack,
  batchCode,
  attendance: 'Present',
  attendanceSheetPrinted: true,
  questionPaperReady: true,
  certificateNo: certNo,
  progress: 100,
  startedAt: ack,
  acknowledgedAt: ack,
  attempts: score === null ? [] : [{ n: 1, at: ack, score, passed: true }],
  completedAt,
  qualifiedUntil,
  review: { reviewer, decision: 'Approved', comment: 'Answer paper evaluated (PASS). Certificate issued.', at: completedAt },
})

export const trainings: Training[] = [
  {
    id: 'TRN-26-041',
    planCode: 'GTP-2026-014',
    sessionCode: 'SES-ONL-041',
    sessionMode: 'On-Line',
    courseId: 'CRS-101',
    categoryName: 'GMP & Quality Systems',
    subjectName: 'Deviation & CAPA Governance',
    topicName: 'Deviation Classification & RCA',
    venueName: 'Virtual LMS Portal (On-Line)',
    scheduleSlot: '14 Oct 2026 · 10:00–12:00 IST',
    title: 'Deviation and incident management — initial training',
    type: 'SOP read & understand',
    sop: sop('SOP-QA-042'),
    department: 'Quality Assurance',
    subGroup: 'QA Compliance & Documentation',
    groups: ['All QA staff', 'QC supervisors'],
    trainer: 'Sarah Chen',
    approver: 'Dr. Meera Iyer',
    assignedDate: '2026-09-28T09:00:00.000Z',
    dueDate: '2026-10-20T17:00:00.000Z',
    deliveryMode: 'On-Line',
    assessmentRequired: true,
    questionPaperPrepared: true,
    attendanceSheetGenerated: true,
    passMark: 80,
    notes: 'Group Training Plan GTP-2026-014 scheduled as On-Line Course Session SES-ONL-041.',
    material: {
      fileName: 'SOP-QA-042_v1.0_Deviation-and-incident-management.pdf',
      pages: 14,
      minutes: 35,
      sections: ['1. Purpose and scope', '2. Definitions', '3. Deviation classification', '4. Investigation and root cause', '5. Impact assessment', '6. Closure and trending'],
      instructions: [
        'Respond to Course Session Invitation (Accept to enter Batch Formation; Reject moves to Skipped pool).',
        'Attend On-Line session and verify attendance on the Attendance Sheet.',
        'Complete Question Paper response (pass mark 80%) to earn Certificate.',
      ],
    },
    assignees: [
      qualified('EMP-1010', '2026-10-08T15:20:00.000Z', 90, 'Dr. Meera Iyer', '2028-10-08T00:00:00.000Z', '2026-10-06T11:05:00.000Z', 'CERT-26-041-1010'),
      {
        employeeId: 'EMP-1002',
        status: 'Under review',
        invitationResponse: 'Accepted',
        invitationRespondedAt: '2026-09-29T10:00:00.000Z',
        batchCode: 'BATCH-01',
        attendance: 'Present',
        attendanceSheetPrinted: true,
        questionPaperReady: true,
        progress: 100,
        startedAt: '2026-10-02T10:00:00.000Z',
        acknowledgedAt: '2026-10-09T14:10:00.000Z',
        attempts: [{ n: 1, at: '2026-10-09T14:40:00.000Z', score: 85, passed: true }],
        review: { reviewer: 'Dr. Meera Iyer', decision: 'Pending' },
      },
      {
        employeeId: 'EMP-1001',
        status: 'Acknowledged',
        invitationResponse: 'Accepted',
        invitationRespondedAt: '2026-09-30T09:15:00.000Z',
        batchCode: 'BATCH-01',
        attendance: 'Present',
        attendanceSheetPrinted: true,
        questionPaperReady: true,
        progress: 100,
        startedAt: '2026-10-05T09:30:00.000Z',
        acknowledgedAt: '2026-10-11T16:00:00.000Z',
        attempts: [],
      },
      {
        employeeId: 'EMP-1007',
        status: 'Disqualified',
        invitationResponse: 'Accepted',
        invitationRespondedAt: '2026-09-29T11:00:00.000Z',
        batchCode: 'BATCH-01',
        attendance: 'Present',
        attendanceSheetPrinted: true,
        questionPaperReady: true,
        progress: 100,
        startedAt: '2026-10-01T09:00:00.000Z',
        acknowledgedAt: '2026-10-07T12:00:00.000Z',
        attempts: [{ n: 1, at: '2026-10-07T12:30:00.000Z', score: 60, passed: false }],
      },
      {
        employeeId: 'EMP-1004',
        status: 'Batch Ready',
        invitationResponse: 'Accepted',
        invitationRespondedAt: '2026-10-01T08:45:00.000Z',
        batchCode: 'BATCH-02',
        attendance: 'Not marked',
        attendanceSheetPrinted: true,
        questionPaperReady: true,
        progress: 40,
        startedAt: '2026-10-10T08:45:00.000Z',
        attempts: [],
      },
      {
        employeeId: 'EMP-1003',
        status: 'Skipped',
        invitationResponse: 'Rejected',
        invitationRespondedAt: '2026-09-30T14:20:00.000Z',
        rejectReason: 'Scheduled cleanroom qualification conflict — available for next session registration under Skipped.',
        attendance: 'Not marked',
        progress: 0,
        attempts: [],
      },
      {
        employeeId: 'EMP-1006',
        status: 'Invited',
        invitationResponse: 'Pending',
        attendance: 'Not marked',
        progress: 0,
        attempts: [],
      },
    ],
  },
  {
    id: 'TRN-26-039',
    planCode: 'GTP-2026-011',
    sessionCode: 'SES-OFF-039',
    sessionMode: 'Off-Line',
    courseId: 'CRS-102',
    categoryName: 'Laboratory & Microbiology',
    subjectName: 'Aseptic Processing & Environmental Monitoring',
    topicName: 'Grade A/B Gowning & Settle Plate Sampling',
    venueName: 'Cleanroom Mock-Up Bay',
    scheduleSlot: '05 Oct 2026 · 09:00–13:00 IST',
    title: 'Aseptic gowning and EM sampling qualification',
    type: 'On-the-job',
    sop: sop('SOP-MB-007'),
    department: 'Microbiology',
    subGroup: 'Grade A/B Cleanroom Team',
    groups: ['Cleanroom personnel'],
    trainer: 'Kavya Reddy',
    approver: 'Dr. Meera Iyer',
    assignedDate: '2026-09-15T09:00:00.000Z',
    dueDate: '2026-10-10T17:00:00.000Z',
    deliveryMode: 'Off-Line',
    assessmentRequired: true,
    questionPaperPrepared: true,
    attendanceSheetGenerated: true,
    passMark: 80,
    notes: 'Off-Line practical session (Connector A) with 3 observed gowning runs.',
    material: {
      fileName: 'SOP-MB-007_v2.0_Environmental-monitoring.pdf',
      pages: 22,
      minutes: 50,
      sections: ['1. Scope', '2. Grade A/B gowning sequence', '3. Settle and contact plates', '4. Sampling locations map', '5. Alert and action limits', '6. Excursion reporting'],
      instructions: ['Read the SOP before the Off-Line practical session.', 'Complete 3 observed gowning runs with the trainer.', 'Complete the evaluation paper (pass mark 80%).'],
    },
    assignees: [
      {
        employeeId: 'EMP-1009',
        status: 'Under review',
        invitationResponse: 'Accepted',
        invitationRespondedAt: '2026-09-16T09:00:00.000Z',
        batchCode: 'BATCH-OFF-01',
        attendance: 'Present',
        attendanceSheetPrinted: true,
        questionPaperReady: true,
        progress: 100,
        startedAt: '2026-09-18T08:00:00.000Z',
        acknowledgedAt: '2026-10-03T10:00:00.000Z',
        attempts: [{ n: 1, at: '2026-10-03T11:00:00.000Z', score: 88, passed: true }],
        review: { reviewer: 'Dr. Meera Iyer', decision: 'Pending' },
      },
      {
        employeeId: 'EMP-1004',
        status: 'Acknowledged',
        invitationResponse: 'Accepted',
        invitationRespondedAt: '2026-09-17T10:00:00.000Z',
        batchCode: 'BATCH-OFF-01',
        attendance: 'Present',
        attendanceSheetPrinted: true,
        questionPaperReady: true,
        progress: 100,
        startedAt: '2026-09-22T08:00:00.000Z',
        acknowledgedAt: '2026-10-08T15:00:00.000Z',
        attempts: [],
      },
    ],
  },
  {
    id: 'TRN-26-036',
    planCode: 'GTP-2026-009',
    sessionCode: 'SES-ONL-036',
    sessionMode: 'On-Line',
    courseId: 'CRS-103',
    categoryName: 'Laboratory & Microbiology',
    subjectName: 'Analytical Glassware & Lab Hygiene',
    topicName: 'Detergent Cycles & Visual Glassware Inspection',
    venueName: 'Virtual LMS Portal (On-Line)',
    scheduleSlot: '24 Sep 2026 · 14:00–15:30 IST',
    title: 'Glassware cleaning v2.0 — refresher',
    type: 'Refresher',
    sop: sop('SOP-QC-009'),
    department: 'Quality Control',
    subGroup: 'QC Analytical Bench',
    groups: ['All QC analysts'],
    trainer: 'Rahul Menon',
    approver: 'Sarah Chen',
    assignedDate: '2026-09-01T09:00:00.000Z',
    dueDate: '2026-09-30T17:00:00.000Z',
    deliveryMode: 'On-Line',
    assessmentRequired: true,
    questionPaperPrepared: true,
    attendanceSheetGenerated: true,
    passMark: 80,
    material: {
      fileName: 'SOP-QC-009_v2.0_Cleaning-of-laboratory-glassware.pdf',
      pages: 9,
      minutes: 25,
      sections: ['1. Scope', '2. Detergent preparation', '3. Washer cycles', '4. Visual inspection', '5. Drying and storage'],
      instructions: ['Attend the On-Line session.', 'Read sections 2–4, which changed in v2.0.', 'Complete the Question Paper.'],
    },
    assignees: [
      qualified('EMP-1002', '2026-09-25T13:00:00.000Z', 95, 'Sarah Chen', '2028-09-25T00:00:00.000Z', '2026-09-24T10:00:00.000Z', 'CERT-26-036-1002'),
      {
        employeeId: 'EMP-1007',
        status: 'In training',
        invitationResponse: 'Accepted',
        invitationRespondedAt: '2026-09-05T10:00:00.000Z',
        batchCode: 'BATCH-01',
        attendance: 'Present',
        attendanceSheetPrinted: true,
        questionPaperReady: true,
        progress: 30,
        startedAt: '2026-09-20T09:00:00.000Z',
        attempts: [],
      },
    ],
  },
  {
    id: 'TRN-26-044',
    planCode: 'GTP-2026-018',
    sessionCode: 'SES-OFF-044',
    sessionMode: 'Off-Line',
    courseId: 'CRS-104',
    categoryName: 'Manufacturing & Engineering',
    subjectName: 'Packaging Line Clearance & Autoclave PM',
    topicName: 'Packaging Line Clearance Verification',
    venueName: 'Training Room 2',
    scheduleSlot: '21 Oct 2026 · 11:00–13:00 IST',
    title: 'Line clearance for packaging operations',
    type: 'Classroom',
    sop: sop('SOP-PR-022'),
    department: 'Production',
    subGroup: 'Primary Packaging Line 1-3',
    groups: ['Packaging line operators'],
    trainer: 'Vikram Shah',
    approver: 'Sarah Chen',
    assignedDate: '2026-10-09T09:00:00.000Z',
    dueDate: '2026-11-06T17:00:00.000Z',
    deliveryMode: 'Off-Line',
    assessmentRequired: true,
    questionPaperPrepared: true,
    attendanceSheetGenerated: false,
    passMark: 70,
    notes: 'Off-Line session scheduled for 21 Oct, Training Room 2 (Connector A).',
    material: {
      fileName: 'SOP-PR-022_v1.0_Line-clearance.pdf',
      pages: 11,
      minutes: 30,
      sections: ['1. Scope', '2. Responsibilities', '3. Clearance checklist', '4. Second-person verification', '5. Records'],
      instructions: ['Accept Course Session Invitation.', 'Attend Off-Line classroom session.', 'Complete Question Paper (pass mark 70%).'],
    },
    assignees: [
      { employeeId: 'EMP-1008', status: 'Invited', invitationResponse: 'Pending', attendance: 'Not marked', progress: 0, attempts: [] },
      { employeeId: 'EMP-1006', status: 'Invited', invitationResponse: 'Pending', attendance: 'Not marked', progress: 0, attempts: [] },
    ],
  },
  {
    id: 'TRN-26-030',
    planCode: 'GTP-2026-005',
    sessionCode: 'SES-ONL-030',
    sessionMode: 'On-Line',
    courseId: 'CRS-105',
    categoryName: 'GMP & Quality Systems',
    subjectName: 'Good Documentation Practices (GDP)',
    topicName: 'Controlled Document Numbering & Issuance',
    venueName: 'Virtual LMS Portal (On-Line)',
    scheduleSlot: '20 Aug 2026 · 10:00–11:00 IST',
    title: 'Document control and numbering v4.0',
    type: 'SOP read & understand',
    sop: sop('SOP-QA-001'),
    department: 'Quality Assurance',
    subGroup: 'QA Compliance & Documentation',
    groups: ['All QA staff', 'All QC analysts'],
    trainer: 'Sarah Chen',
    approver: 'Dr. Meera Iyer',
    assignedDate: '2026-08-18T09:00:00.000Z',
    dueDate: '2026-09-15T17:00:00.000Z',
    deliveryMode: 'On-Line',
    assessmentRequired: false,
    questionPaperPrepared: false,
    attendanceSheetGenerated: true,
    passMark: 0,
    notes: 'Read-and-understood only. No assessment required for this revision.',
    material: {
      fileName: 'SOP-QA-001_v4.0_Document-control.pdf',
      pages: 12,
      minutes: 20,
      sections: ['1. Purpose', '2. Document numbering', '3. Version control', '4. Controlled copies', '5. Periodic review'],
      instructions: ['Read the SOP. Changes from v3.0 are highlighted.', 'Sign the read-and-understood acknowledgement.'],
    },
    assignees: [
      qualified('EMP-1010', '2026-08-21T10:00:00.000Z', null, 'Sarah Chen', '2028-08-21T00:00:00.000Z', '2026-08-20T09:00:00.000Z', 'CERT-26-030-1010'),
      qualified('EMP-1001', '2026-08-26T10:00:00.000Z', null, 'Sarah Chen', '2028-08-26T00:00:00.000Z', '2026-08-25T15:00:00.000Z', 'CERT-26-030-1001'),
      qualified('EMP-1002', '2026-08-24T10:00:00.000Z', null, 'Sarah Chen', '2028-08-24T00:00:00.000Z', '2026-08-23T11:00:00.000Z', 'CERT-26-030-1002'),
      qualified('EMP-1007', '2026-09-02T10:00:00.000Z', null, 'Sarah Chen', '2028-09-02T00:00:00.000Z', '2026-09-01T14:00:00.000Z', 'CERT-26-030-1007'),
      qualified('EMP-1003', '2026-09-04T10:00:00.000Z', null, 'Sarah Chen', '2028-09-04T00:00:00.000Z', '2026-09-03T10:00:00.000Z', 'CERT-26-030-1003'),
      qualified('EMP-1009', '2026-09-08T10:00:00.000Z', null, 'Sarah Chen', '2028-09-08T00:00:00.000Z', '2026-09-07T16:00:00.000Z', 'CERT-26-030-1009'),
      qualified('EMP-1004', '2026-09-10T10:00:00.000Z', null, 'Sarah Chen', '2028-09-10T00:00:00.000Z', '2026-09-09T08:30:00.000Z', 'CERT-26-030-1004'),
      {
        employeeId: 'EMP-1005',
        status: 'Under review',
        invitationResponse: 'Accepted',
        invitationRespondedAt: '2026-08-19T12:00:00.000Z',
        batchCode: 'BATCH-02',
        attendance: 'Present',
        attendanceSheetPrinted: true,
        progress: 100,
        startedAt: '2026-10-01T09:00:00.000Z',
        acknowledgedAt: '2026-10-06T09:00:00.000Z',
        attempts: [],
        review: { reviewer: 'Sarah Chen', decision: 'Pending', comment: 'Acknowledged after the due date. Late-completion justification attached.' },
      },
      { employeeId: 'EMP-1008', status: 'Invited', invitationResponse: 'Pending', attendance: 'Not marked', progress: 0, attempts: [] },
    ],
  },
  {
    id: 'TRN-26-022',
    planCode: 'GTP-2026-003',
    sessionCode: 'SES-OFF-022',
    sessionMode: 'Off-Line',
    courseId: 'CRS-106',
    categoryName: 'Manufacturing & Engineering',
    subjectName: 'Packaging Line Clearance & Autoclave PM',
    topicName: 'Autoclave Safety Isolation & Bowie-Dick Testing',
    venueName: 'QA Training Hall A',
    scheduleSlot: '22 Jun 2026 · 10:00–13:00 IST',
    title: 'Autoclave preventive maintenance — practical',
    type: 'On-the-job',
    sop: sop('SOP-EN-031'),
    department: 'Engineering',
    subGroup: 'Sterilization & Utilities',
    groups: ['Maintenance engineers'],
    trainer: 'Rahul Menon',
    approver: 'Dr. Meera Iyer',
    assignedDate: '2026-06-02T09:00:00.000Z',
    dueDate: '2026-06-30T17:00:00.000Z',
    deliveryMode: 'Off-Line',
    assessmentRequired: true,
    questionPaperPrepared: true,
    attendanceSheetGenerated: true,
    passMark: 80,
    material: {
      fileName: 'SOP-EN-031_v3.0_Autoclave-PM.pdf',
      pages: 18,
      minutes: 45,
      sections: ['1. Scope', '2. Safety isolation', '3. Gasket and valve checks', '4. Bowie-Dick test', '5. Records and return to service'],
      instructions: ['Complete the practical PM run with the trainer.', 'Sign the acknowledgement and complete the assessment.'],
    },
    assignees: [
      qualified('EMP-1005', '2026-06-24T14:00:00.000Z', 92, 'Dr. Meera Iyer', '2028-06-24T00:00:00.000Z', '2026-06-22T10:00:00.000Z', 'CERT-26-022-1005'),
      qualified('EMP-1003', '2026-06-27T14:00:00.000Z', 84, 'Dr. Meera Iyer', '2028-06-27T00:00:00.000Z', '2026-06-26T10:00:00.000Z', 'CERT-26-022-1003'),
    ],
  },
  {
    id: 'TRN-24-088',
    planCode: 'GTP-2024-019',
    sessionCode: 'SES-OFF-088',
    sessionMode: 'Off-Line',
    courseId: 'CRS-103',
    categoryName: 'Laboratory & Microbiology',
    subjectName: 'Analytical Glassware & Lab Hygiene',
    topicName: 'Detergent Cycles & Visual Glassware Inspection',
    venueName: 'QA Training Hall A',
    scheduleSlot: '15 Jul 2024 · 10:00–12:00 IST',
    title: 'Glassware cleaning v1.0',
    type: 'Classroom',
    sop: sop('SOP-QC-009', '1.0'),
    department: 'Quality Control',
    subGroup: 'QC Analytical Bench',
    groups: ['All QC analysts'],
    trainer: 'Rahul Menon',
    approver: 'Sarah Chen',
    assignedDate: '2024-07-01T09:00:00.000Z',
    dueDate: '2024-07-31T17:00:00.000Z',
    deliveryMode: 'Off-Line',
    assessmentRequired: true,
    questionPaperPrepared: true,
    attendanceSheetGenerated: true,
    passMark: 80,
    material: {
      fileName: 'SOP-QC-009_v1.0_Cleaning-of-laboratory-glassware.pdf',
      pages: 8,
      minutes: 20,
      sections: ['1. Scope', '2. Washing', '3. Drying', '4. Storage'],
      instructions: ['Attend the session and complete the assessment.'],
    },
    assignees: [
      qualified('EMP-1001', '2024-07-18T12:00:00.000Z', 88, 'Sarah Chen', '2026-07-18T00:00:00.000Z', '2024-07-17T10:00:00.000Z', 'CERT-24-088-1001'),
      qualified('EMP-1002', '2024-07-16T12:00:00.000Z', 92, 'Sarah Chen', '2026-07-16T00:00:00.000Z', '2024-07-15T10:00:00.000Z', 'CERT-24-088-1002'),
      qualified('EMP-1007', '2024-07-22T12:00:00.000Z', 81, 'Sarah Chen', '2026-07-22T00:00:00.000Z', '2024-07-21T10:00:00.000Z', 'CERT-24-088-1007'),
    ],
  },
]

const genericQuestions: Question[] = [
  { id: 'g1', prompt: 'Who is responsible for confirming you have read and understood this SOP?', options: ['Your line manager', 'You, by signing the acknowledgement', 'The document controller', 'QA head only'], answer: 1 },
  { id: 'g2', prompt: 'What must you do if a step in the SOP cannot be followed?', options: ['Skip it and continue', 'Record and raise a deviation', 'Ask a colleague and proceed', 'Repeat the previous step'], answer: 1 },
  { id: 'g3', prompt: 'Which version of the SOP must you work to?', options: ['Any printed copy', 'The current effective version', 'The version you were first trained on', 'The latest draft'], answer: 1 },
]

export const QUESTION_BANK: Record<string, Question[]> = {
  'SOP-QA-042': [
    { id: 'q1', prompt: 'A deviation with potential impact on product quality but no impact on patient safety is classified as:', options: ['Minor', 'Major', 'Critical', 'Observation'], answer: 1 },
    { id: 'q2', prompt: 'Within how many working days must a deviation be reported to QA?', options: ['1 working day', '3 working days', '5 working days', '10 working days'], answer: 0 },
    { id: 'q3', prompt: 'Which tool does the SOP require for root cause analysis of major deviations?', options: ['Pareto chart', '5 Whys or fishbone', 'Control chart', 'Gantt chart'], answer: 1 },
    { id: 'q4', prompt: 'Who approves the closure of a deviation?', options: ['The originator', 'The department head', 'QA', 'The trainer'], answer: 2 },
  ],
  'SOP-MB-007': [
    { id: 'q1', prompt: 'How long must a settle plate be exposed at a Grade A location?', options: ['1 hour', '2 hours', '4 hours', '8 hours'], answer: 2 },
    { id: 'q2', prompt: 'What must happen when an action limit is exceeded?', options: ['Note it in the logbook only', 'Raise an excursion and notify QA', 'Repeat the sample next week', 'Nothing if the alert limit was met'], answer: 1 },
    { id: 'q3', prompt: 'In the Grade B gowning sequence, what comes first?', options: ['Sterile gloves', 'Hood and mask', 'Overshoes', 'Goggles'], answer: 1 },
  ],
  'SOP-QC-009': genericQuestions,
  'SOP-PR-022': genericQuestions,
  'SOP-EN-031': genericQuestions,
}

export function questionsFor(t: Training) {
  return QUESTION_BANK[t.sop.id] ?? genericQuestions
}

export function getTraining(id: string) {
  return trainings.find((t) => t.id === id)
}

export function getAssignee(t: Training, employeeId: string) {
  return t.assignees.find((a) => a.employeeId === employeeId)
}

export function poolBucketOf(a: Assignee): PoolBucket {
  if (a.status === 'Qualified') return 'Certified'
  if (a.status === 'Skipped' || a.invitationResponse === 'Rejected') return 'Skipped'
  if (a.status === 'Disqualified' || a.status === 'Failed') return 'Disqualified'
  if (a.invitationResponse === 'Accepted' && !a.batchCode) return 'Available for Batch Formation'
  if (a.invitationResponse === 'Accepted') return 'Batched'
  return 'Invited'
}

export function isAssigneeOverdue(t: Training, a: Assignee) {
  return a.status !== 'Qualified' && a.status !== 'Under review' && a.status !== 'Skipped' && daysUntil(t.dueDate) < 0
}

export function completionStatus(t: Training, a: Assignee): CompletionStatus {
  if (a.status === 'Qualified') return 'Completed'
  if (a.status === 'Skipped' || a.invitationResponse === 'Rejected') return 'Skipped'
  if (a.status === 'Disqualified') return 'Disqualified'
  if (isAssigneeOverdue(t, a)) return 'Overdue'
  if (a.status === 'Under review') return 'Under review'
  if (a.status === 'Failed') return 'Retake required'
  if (a.status === 'Invited') return 'Not started'
  return 'In progress'
}

export function stageOf(a: Assignee): number {
  switch (a.status) {
    case 'Invited':
      return 0
    case 'Skipped':
    case 'Batch Ready':
      return 1
    case 'In training':
      return 2
    case 'Acknowledged':
    case 'Failed':
    case 'Disqualified':
      return 3
    case 'Under review':
    case 'Qualified':
      return 4
  }
}

export function needsInvitationResponse(a: Assignee) {
  return a.invitationResponse === 'Pending' || a.status === 'Invited'
}

export function needsAcknowledgement(a: Assignee) {
  return a.invitationResponse === 'Accepted' && (a.status === 'Batch Ready' || a.status === 'In training')
}

export function needsAssessment(t: Training, a: Assignee) {
  return t.assessmentRequired && (a.status === 'Acknowledged' || a.status === 'Failed' || a.status === 'Disqualified')
}

export function trainingSummary(t: Training) {
  const total = t.assignees.length
  const completed = t.assignees.filter((a) => a.status === 'Qualified').length
  const overdue = t.assignees.filter((a) => isAssigneeOverdue(t, a)).length
  const acknowledged = t.assignees.filter((a) => a.acknowledgedAt).length
  const accepted = t.assignees.filter((a) => a.invitationResponse === 'Accepted').length
  const skipped = t.assignees.filter((a) => a.status === 'Skipped' || a.invitationResponse === 'Rejected').length
  const disqualified = t.assignees.filter((a) => a.status === 'Disqualified' || a.status === 'Failed').length
  const status: CompletionStatus =
    completed === total
      ? 'Completed'
      : overdue
        ? 'Overdue'
        : t.assignees.every((a) => a.status === 'Invited')
          ? 'Not started'
          : 'In progress'
  return { total, completed, overdue, acknowledged, accepted, skipped, disqualified, status, percent: Math.round((completed / Math.max(1, total)) * 100) }
}

export interface AssignmentRow {
  key: string
  training: Training
  assignee: Assignee
  employee: Employee
}

export function assignmentRows(): AssignmentRow[] {
  return trainings.flatMap((training) =>
    training.assignees.map((assignee) => ({ key: `${training.id}-${assignee.employeeId}`, training, assignee, employee: getEmployee(assignee.employeeId)! })),
  )
}

export function isQualificationExpired(a: Assignee) {
  return a.status === 'Qualified' && !!a.qualifiedUntil && daysUntil(a.qualifiedUntil) < 0
}

export interface CompetencyCell {
  status: CompetencyStatus
  training?: Training
  assignee?: Assignee
}

export function competencyCell(employeeId: string, sopId: string): CompetencyCell {
  const latest = trainings
    .filter((t) => t.sop.id === sopId && t.assignees.some((a) => a.employeeId === employeeId))
    .sort((a, b) => b.assignedDate.localeCompare(a.assignedDate))[0]
  if (!latest) return { status: 'Not assigned' }
  const assignee = getAssignee(latest, employeeId)!
  if (isQualificationExpired(assignee)) return { status: 'Expired', training: latest, assignee }
  return { status: assignee.status === 'Qualified' ? 'Qualified' : 'Pending', training: latest, assignee }
}

export function competencyCoverage() {
  const cells = employees.flatMap((e) => TRAINING_SOPS.map((s) => competencyCell(e.id, s.id))).filter((c) => c.status !== 'Not assigned')
  const qualifiedCount = cells.filter((c) => c.status === 'Qualified').length
  return { percent: Math.round((qualifiedCount / Math.max(1, cells.length)) * 100), qualified: qualifiedCount, required: cells.length }
}

export function trainingMetrics() {
  const rows = assignmentRows()
  const open = rows.filter((r) => r.assignee.status !== 'Qualified' && r.assignee.status !== 'Skipped')
  return {
    assigned: open.length,
    completed: rows.filter((r) => r.assignee.status === 'Qualified').length,
    overdue: rows.filter((r) => isAssigneeOverdue(r.training, r.assignee)).length,
    pendingInvites: rows.filter((r) => needsInvitationResponse(r.assignee)).length,
    pendingAck: rows.filter((r) => needsAcknowledgement(r.assignee)).length,
    assessmentsDue: rows.filter((r) => needsAssessment(r.training, r.assignee)).length,
    underReview: rows.filter((r) => r.assignee.status === 'Under review').length,
    skippedPool: rows.filter((r) => r.assignee.status === 'Skipped' || r.assignee.invitationResponse === 'Rejected').length,
    disqualifiedPool: rows.filter((r) => r.assignee.status === 'Disqualified' || r.assignee.status === 'Failed').length,
    expired: employees.flatMap((e) => TRAINING_SOPS.map((s) => competencyCell(e.id, s.id))).filter((c) => c.status === 'Expired').length,
    coverage: competencyCoverage(),
  }
}

export function historyRows() {
  return assignmentRows()
    .filter((r) => r.assignee.status === 'Qualified')
    .sort((a, b) => (b.assignee.completedAt ?? '').localeCompare(a.assignee.completedAt ?? ''))
}

export const TODAY = DEMO_TODAY


/* ------------------------------------------------------------------ */
/* TMS My Work, SOP Reading Timer & Auto-Evaluation Store (Demo)       */
/* ------------------------------------------------------------------ */

export interface MyWorkTrainingTask {
  id: string
  trainingId: string
  sopNumber: string
  sopTitle: string
  sopVersion: string
  department: string
  assignedTo: string
  assignedBy: string
  dueDate: string
  readingTimerSeconds: number
  questions: Question[]
  status: 'Pending' | 'Completed' | 'Needs Review'
  score?: number
  certificateNo?: string
  completedAt?: string
}

const MY_WORK_KEY = 'ilcp.tms.my-work.v1'

export const DUMMY_MY_WORK_TASKS: MyWorkTrainingTask[] = [
  {
    id: 'MW-TRN-001',
    trainingId: 'TRN-26-041',
    sopNumber: 'SOP-QA-042',
    sopTitle: 'Deviation and incident management — initial training',
    sopVersion: '1.0',
    department: 'Quality Assurance',
    assignedTo: 'QA Team (Sarah Miller)',
    assignedBy: 'Dr. Meera Iyer',
    dueDate: '2026-10-20',
    readingTimerSeconds: 15,
    questions: QUESTION_BANK['SOP-QA-042'],
    status: 'Pending',
  },
  {
    id: 'MW-TRN-002',
    trainingId: 'TRN-26-036',
    sopNumber: 'SOP-QC-009',
    sopTitle: 'Glassware cleaning v2.0 — refresher',
    sopVersion: '2.0',
    department: 'Quality Control',
    assignedTo: 'QC Analysts',
    assignedBy: 'Sarah Chen',
    dueDate: '2026-10-25',
    readingTimerSeconds: 15,
    questions: QUESTION_BANK['SOP-QC-009'],
    status: 'Pending',
  },
]

export function getMyWorkTasks(): MyWorkTrainingTask[] {
  if (typeof window === 'undefined') return DUMMY_MY_WORK_TASKS
  try {
    const raw = window.localStorage.getItem(MY_WORK_KEY)
    if (!raw) return DUMMY_MY_WORK_TASKS
    const parsed = JSON.parse(raw) as MyWorkTrainingTask[]
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DUMMY_MY_WORK_TASKS
  } catch {
    return DUMMY_MY_WORK_TASKS
  }
}

export function addMyWorkTask(task: MyWorkTrainingTask) {
  if (typeof window === 'undefined') return
  const current = getMyWorkTasks()
  const next = [task, ...current.filter((t) => t.id !== task.id)]
  window.localStorage.setItem(MY_WORK_KEY, JSON.stringify(next))
}

export function updateMyWorkTaskResult(
  taskId: string,
  result: { status: MyWorkTrainingTask['status']; score: number; certificateNo?: string; completedAt: string },
) {
  if (typeof window === 'undefined') return
  const next = getMyWorkTasks().map((t) => (t.id === taskId ? { ...t, ...result } : t))
  window.localStorage.setItem(MY_WORK_KEY, JSON.stringify(next))
}