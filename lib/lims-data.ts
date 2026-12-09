import { DEMO_TODAY, addDays } from '@/lib/format'
import { ANALYSTS, SAMPLE_DEPARTMENTS, SAMPLE_TYPES, type SamplePriority } from '@/lib/sample-data'

export type MasterStatus = 'Active' | 'Inactive'
export const MASTER_STATUSES: readonly MasterStatus[] = ['Active', 'Inactive']

const d = (days: number, hour = 10) => addDays(DEMO_TODAY, days).replace(/T\d\d:/, `T${String(hour).padStart(2, '0')}:`)

export interface Attachment {
  name: string
  type: string
  sizeKb: number
  uploadedBy: string
  uploadedAt: string
}

/* ---------- Product material and sample type ---------- */

export interface ProductMaterial {
  code: string
  name: string
  category: 'API' | 'Excipient' | 'Finished product' | 'Packaging' | 'Utility' | 'Environment'
  defaultSampleType: (typeof SAMPLE_TYPES)[number]
  specificationId: string
  groupId: string
  status: MasterStatus
}

export const productMaterials: ProductMaterial[] = [
  { code: 'RM-0041', name: 'Paracetamol API', category: 'API', defaultSampleType: 'Raw material', specificationId: 'SPEC/RM/API-PCM v3', groupId: 'GRP-01', status: 'Active' },
  { code: 'RM-0112', name: 'Microcrystalline cellulose PH-102', category: 'Excipient', defaultSampleType: 'Raw material', specificationId: 'SPEC/RM/MCC-102 v2', groupId: 'GRP-02', status: 'Active' },
  { code: 'FG-1022', name: 'Paracetamol Tablets 500 mg', category: 'Finished product', defaultSampleType: 'Finished product', specificationId: 'SPEC/FP/PCM-500 v5', groupId: 'GRP-03', status: 'Active' },
  { code: 'FG-0870', name: 'Amoxicillin Capsules 250 mg', category: 'Finished product', defaultSampleType: 'Stability', specificationId: 'SPEC/FP/AMX-250 v4', groupId: 'GRP-03', status: 'Active' },
  { code: 'FG-0455', name: 'Metformin Tablets 500 mg', category: 'Finished product', defaultSampleType: 'In-process', specificationId: 'SPEC/IP/MET-500 v2', groupId: 'GRP-03', status: 'Active' },
  { code: 'FG-0610', name: 'Ibuprofen Tablets 400 mg', category: 'Finished product', defaultSampleType: 'Finished product', specificationId: 'SPEC/FP/IBU-400 v3', groupId: 'GRP-03', status: 'Active' },
  { code: 'PM-2210', name: 'Alu foil printed PCM-500', category: 'Packaging', defaultSampleType: 'Packaging material', specificationId: 'SPEC/PM/ALU-PCM v1', groupId: 'GRP-04', status: 'Active' },
  { code: 'UT-PW', name: 'Purified water', category: 'Utility', defaultSampleType: 'Water', specificationId: 'SPEC/WTR/PW v4', groupId: 'GRP-05', status: 'Active' },
  { code: 'EM-GRB', name: 'Grade B aseptic area', category: 'Environment', defaultSampleType: 'Environmental monitoring', specificationId: 'SPEC/MB/GEN v2', groupId: 'GRP-06', status: 'Active' },
  { code: 'RM-0098', name: 'Magnesium stearate', category: 'Excipient', defaultSampleType: 'Raw material', specificationId: 'SPEC/RM/MGS v2', groupId: 'GRP-02', status: 'Inactive' },
]

export interface SampleTypeMaster {
  name: (typeof SAMPLE_TYPES)[number]
  code: string
  description: string
  retentionMonths: number
  defaultCategory: string
  status: MasterStatus
}

export const sampleTypeMasters: SampleTypeMaster[] = [
  { name: 'Raw material', code: 'ST-RM', description: 'Incoming API and excipient lots sampled at goods receipt.', retentionMonths: 12, defaultCategory: 'Chemical', status: 'Active' },
  { name: 'In-process', code: 'ST-IP', description: 'Blend, granule and core samples drawn during manufacture.', retentionMonths: 6, defaultCategory: 'Chemical', status: 'Active' },
  { name: 'Finished product', code: 'ST-FP', description: 'Release samples of packed finished goods.', retentionMonths: 36, defaultCategory: 'Chemical', status: 'Active' },
  { name: 'Stability', code: 'ST-STB', description: 'Pull-point samples from ICH stability chambers.', retentionMonths: 24, defaultCategory: 'Stability', status: 'Active' },
  { name: 'Packaging material', code: 'ST-PM', description: 'Primary and secondary packaging components.', retentionMonths: 12, defaultCategory: 'Physical', status: 'Active' },
  { name: 'Water', code: 'ST-WTR', description: 'Purified water and WFI loop samples.', retentionMonths: 1, defaultCategory: 'Chemical', status: 'Active' },
  { name: 'Environmental monitoring', code: 'ST-EM', description: 'Settle plates, contact plates and active air samples.', retentionMonths: 1, defaultCategory: 'Microbiological', status: 'Active' },
]

export const SPECIFICATION_IDS = Array.from(new Set(productMaterials.map((p) => p.specificationId)))

/* ---------- Group master ---------- */

export interface GroupMaster {
  id: string
  name: string
  description: string
  materials: string[]
  sampleTypes: string[]
  status: MasterStatus
}

export const groups: GroupMaster[] = [
  { id: 'GRP-01', name: 'Active pharmaceutical ingredients', description: 'Drug substances received from approved API vendors.', materials: ['RM-0041'], sampleTypes: ['Raw material'], status: 'Active' },
  { id: 'GRP-02', name: 'Excipients', description: 'Fillers, binders, lubricants and disintegrants.', materials: ['RM-0112', 'RM-0098'], sampleTypes: ['Raw material'], status: 'Active' },
  { id: 'GRP-03', name: 'Oral solid dosage', description: 'Tablets and capsules across release, in-process and stability.', materials: ['FG-1022', 'FG-0870', 'FG-0455', 'FG-0610'], sampleTypes: ['Finished product', 'In-process', 'Stability'], status: 'Active' },
  { id: 'GRP-04', name: 'Primary packaging', description: 'Foils, blisters and bottles in direct product contact.', materials: ['PM-2210'], sampleTypes: ['Packaging material'], status: 'Active' },
  { id: 'GRP-05', name: 'Utilities', description: 'Water systems and compressed gases.', materials: ['UT-PW'], sampleTypes: ['Water'], status: 'Active' },
  { id: 'GRP-06', name: 'Environmental monitoring', description: 'Classified area viable and non-viable monitoring.', materials: ['EM-GRB'], sampleTypes: ['Environmental monitoring'], status: 'Active' },
  { id: 'GRP-07', name: 'Contract testing', description: 'Samples tested externally by service providers.', materials: [], sampleTypes: ['Finished product', 'Raw material'], status: 'Inactive' },
]

export const groupName = (id: string) => groups.find((g) => g.id === id)?.name ?? id

/* ---------- Currency and tax ---------- */

export interface Currency {
  code: string
  name: string
  symbol: string
  exchangeRate?: number
  status: MasterStatus
}

export const currencies: Currency[] = [
  { code: 'INR', name: 'Indian rupee', symbol: '₹', exchangeRate: 1, status: 'Active' },
  { code: 'USD', name: 'US dollar', symbol: '$', exchangeRate: 83.2, status: 'Active' },
  { code: 'EUR', name: 'Euro', symbol: '€', exchangeRate: 90.4, status: 'Active' },
  { code: 'GBP', name: 'Pound sterling', symbol: '£', exchangeRate: 105.6, status: 'Inactive' },
]

export const TAX_TYPES = ['GST', 'CGST', 'SGST', 'IGST', 'VAT', 'Exempt'] as const

export interface TaxMaster {
  name: string
  type: (typeof TAX_TYPES)[number]
  registrationNumber: string
  rate: number
  region: string
  status: MasterStatus
}

export const taxes: TaxMaster[] = [
  { name: 'GST 18% (intra-state)', type: 'GST', registrationNumber: '27AABCI4521K1Z5', rate: 18, region: 'Maharashtra', status: 'Active' },
  { name: 'CGST 9%', type: 'CGST', registrationNumber: '27AABCI4521K1Z5', rate: 9, region: 'Maharashtra', status: 'Active' },
  { name: 'SGST 9%', type: 'SGST', registrationNumber: '27AABCI4521K1Z5', rate: 9, region: 'Maharashtra', status: 'Active' },
  { name: 'IGST 18% (inter-state)', type: 'IGST', registrationNumber: '36AABCI4521K1ZQ', rate: 18, region: 'Telangana', status: 'Active' },
  { name: 'Export (zero-rated)', type: 'Exempt', registrationNumber: 'LUT/2026-27/0412', rate: 0, region: 'Export', status: 'Active' },
  { name: 'EU VAT 19%', type: 'VAT', registrationNumber: 'DE318204551', rate: 19, region: 'Germany', status: 'Inactive' },
]

/* ---------- Business associates, service providers, contacts ---------- */

export interface BusinessAssociate {
  id: string
  name: string
  organization: string
  address: string
  contactPerson: string
  email: string
  phone: string
  taxNumber: string
  currency: string
  status: MasterStatus
}

export const businessAssociates: BusinessAssociate[] = [
  { id: 'BA-0012', name: 'Aurex Chemicals', organization: 'Aurex Chemicals Pvt. Ltd.', address: 'Plot 41, MIDC Tarapur, Maharashtra 401506', contactPerson: 'Kiran Joshi', email: 'kiran.joshi@aurexchem.in', phone: '+91 22 6750 4410', taxNumber: '27AACCA9921B1ZT', currency: 'INR', status: 'Active' },
  { id: 'BA-0018', name: 'Nordic Pharma Partners', organization: 'Nordic Pharma Partners AB', address: 'Kungsgatan 12, 111 43 Stockholm, Sweden', contactPerson: 'Elin Lindqvist', email: 'elin.lindqvist@nordicpp.se', phone: '+46 8 5520 1180', taxNumber: 'SE556712334901', currency: 'EUR', status: 'Active' },
  { id: 'BA-0021', name: 'Sunrise Healthcare', organization: 'Sunrise Healthcare Ltd.', address: '7th Floor, Cyber Towers, Hyderabad 500081', contactPerson: 'Ravi Teja', email: 'ravi.teja@sunrisehc.in', phone: '+91 40 4455 2091', taxNumber: '36AAFCS7712L1Z2', currency: 'INR', status: 'Active' },
  { id: 'BA-0027', name: 'Meditrade Inc.', organization: 'Meditrade Incorporated', address: '220 Route 22, Bridgewater, NJ 08807, USA', contactPerson: 'Laura Chen', email: 'lchen@meditrade.com', phone: '+1 908 555 0142', taxNumber: 'EIN 22-4581190', currency: 'USD', status: 'Active' },
  { id: 'BA-0030', name: 'Internal · Pune Plant 1', organization: 'ILCP Pharma Ltd.', address: 'Hinjewadi Phase 2, Pune 411057', contactPerson: 'Sanjay Patil', email: 'sanjay.patil@ilcp.example', phone: '+91 20 6610 2200', taxNumber: '27AABCI4521K1Z5', currency: 'INR', status: 'Active' },
  { id: 'BA-0009', name: 'Coastal Excipients', organization: 'Coastal Excipients LLP', address: 'GIDC Ankleshwar, Gujarat 393002', contactPerson: 'Mehul Shah', email: 'mehul@coastalexc.in', phone: '+91 2646 221 908', taxNumber: '24AAHFC4410P1ZK', currency: 'INR', status: 'Inactive' },
]

export interface ServiceProvider {
  id: string
  name: string
  category: 'Contract laboratory' | 'Calibration' | 'Courier' | 'Microbiology' | 'Waste disposal'
  contactPerson: string
  email: string
  phone: string
  address: string
  services: string[]
  status: MasterStatus
}

export const serviceProviders: ServiceProvider[] = [
  { id: 'SP-0004', name: 'Analytica Labs', category: 'Contract laboratory', contactPerson: 'Dr. Suresh Nair', email: 'suresh.nair@analyticalabs.in', phone: '+91 20 2712 4400', address: 'Bhosari MIDC, Pune 411026', services: ['Bacterial endotoxins', 'Related substances', 'Elemental impurities (ICP-MS)'], status: 'Active' },
  { id: 'SP-0007', name: 'BioSure Microbiology', category: 'Microbiology', contactPerson: 'Pooja Gokhale', email: 'pooja@biosure.in', phone: '+91 20 2565 0081', address: 'Baner Road, Pune 411045', services: ['Microbial limits', 'Sterility test', 'Microbial identification'], status: 'Active' },
  { id: 'SP-0011', name: 'Precision Calibrations', category: 'Calibration', contactPerson: 'Amit Kale', email: 'amit.kale@precal.co.in', phone: '+91 20 2747 9930', address: 'Chakan Industrial Area, Pune 410501', services: ['HPLC calibration', 'Balance calibration', 'KF titrator qualification'], status: 'Active' },
  { id: 'SP-0015', name: 'ColdChain Express', category: 'Courier', contactPerson: 'Nikhil Bhosale', email: 'ops@coldchainx.in', phone: '+91 98220 41177', address: 'Wakad, Pune 411057', services: ['Temperature-controlled sample transport'], status: 'Active' },
  { id: 'SP-0019', name: 'GreenCycle Waste Management', category: 'Waste disposal', contactPerson: 'Leena Pawar', email: 'leena@greencycle.in', phone: '+91 20 6644 1290', address: 'Ranjangaon MIDC, Pune 412220', services: ['Laboratory waste incineration', 'Sample destruction certificates'], status: 'Inactive' },
]

export const COMM_PREFERENCES = ['Email', 'Phone', 'Email and phone'] as const

export interface ContactPerson {
  name: string
  associate: string
  designation: string
  email: string
  phone: string
  department: string
  preference: (typeof COMM_PREFERENCES)[number]
  emailStatus: 'Verified' | 'Pending verification' | 'Bounced' | 'Opted out'
}

export const contacts: ContactPerson[] = [
  { name: 'Kiran Joshi', associate: 'Aurex Chemicals', designation: 'Quality Assurance Manager', email: 'kiran.joshi@aurexchem.in', phone: '+91 22 6750 4410', department: 'Quality Assurance', preference: 'Email', emailStatus: 'Verified' },
  { name: 'Elin Lindqvist', associate: 'Nordic Pharma Partners', designation: 'Procurement Lead', email: 'elin.lindqvist@nordicpp.se', phone: '+46 8 5520 1180', department: 'Procurement', preference: 'Email', emailStatus: 'Verified' },
  { name: 'Ravi Teja', associate: 'Sunrise Healthcare', designation: 'Head, Quality Control', email: 'ravi.teja@sunrisehc.in', phone: '+91 40 4455 2091', department: 'Quality Control', preference: 'Email and phone', emailStatus: 'Verified' },
  { name: 'Laura Chen', associate: 'Meditrade Inc.', designation: 'Regulatory Affairs Director', email: 'lchen@meditrade.com', phone: '+1 908 555 0142', department: 'Regulatory Affairs', preference: 'Email', emailStatus: 'Pending verification' },
  { name: 'Sanjay Patil', associate: 'Internal · Pune Plant 1', designation: 'Warehouse Supervisor', email: 'sanjay.patil@ilcp.example', phone: '+91 20 6610 2200', department: 'Warehouse', preference: 'Phone', emailStatus: 'Verified' },
  { name: 'Mehul Shah', associate: 'Coastal Excipients', designation: 'Sales Manager', email: 'mehul@coastalexc.in', phone: '+91 2646 221 908', department: 'Sales', preference: 'Email', emailStatus: 'Bounced' },
]

export interface EmailLog {
  at: string
  recipient: string
  subject: string
  related: string
  status: 'Sent' | 'Delivered' | 'Opened' | 'Failed' | 'Queued'
  remarks: string
}

export const emailLog: EmailLog[] = [
  { at: d(0, 9), recipient: 'ravi.teja@sunrisehc.in', subject: 'Quotation QTN-26-0044 for contract release testing', related: 'QTN-26-0044', status: 'Opened', remarks: 'Customer requested revised validity date.' },
  { at: d(-1, 15), recipient: 'lchen@meditrade.com', subject: 'Purchase order PO-26-0318 acknowledged', related: 'PO-26-0318', status: 'Delivered', remarks: '' },
  { at: d(-2, 11), recipient: 'kiran.joshi@aurexchem.in', subject: 'Sample SMP-26-0148 received — CoA query', related: 'SMP-26-0148', status: 'Opened', remarks: 'Vendor confirmed CoA revision 2 is current.' },
  { at: d(-3, 17), recipient: 'mehul@coastalexc.in', subject: 'Quotation QTN-26-0039 follow-up', related: 'QTN-26-0039', status: 'Failed', remarks: 'Mailbox not found. Contact flagged for update.' },
  { at: d(-4, 10), recipient: 'elin.lindqvist@nordicpp.se', subject: 'Costing sheet CST-26-0071 for stability programme', related: 'CST-26-0071', status: 'Delivered', remarks: '' },
  { at: d(0, 11), recipient: 'lchen@meditrade.com', subject: 'Test plan TP-26-0052 summary', related: 'TP-26-0052', status: 'Queued', remarks: 'Scheduled for end-of-day batch.' },
]

/* ---------- Test master ---------- */

export const TEST_CATEGORIES = ['Chemical', 'Physical', 'Microbiological', 'Instrumental', 'Stability'] as const
export type TestCategory = (typeof TEST_CATEGORIES)[number]

export interface TestMaster {
  code: string
  name: string
  category: TestCategory
  specificationId: string
  sampleTypes: string[]
  wosTest: string
  method: string
  unitCost: number
  status: MasterStatus
}

export const testMasters: TestMaster[] = [
  { code: 'TST-001', name: 'Assay (HPLC)', category: 'Instrumental', specificationId: 'SPEC/FP/PCM-500 v5', sampleTypes: ['Finished product', 'Raw material', 'Stability', 'In-process'], wosTest: 'WOS-HPLC-01', method: 'STP/QC/HPLC/112 v3', unitCost: 4500, status: 'Active' },
  { code: 'TST-002', name: 'Related substances', category: 'Instrumental', specificationId: 'SPEC/FP/PCM-500 v5', sampleTypes: ['Finished product', 'Stability'], wosTest: 'WOS-HPLC-02', method: 'STP/QC/HPLC/113 v2', unitCost: 5200, status: 'Active' },
  { code: 'TST-003', name: 'Dissolution', category: 'Physical', specificationId: 'SPEC/FP/PCM-500 v5', sampleTypes: ['Finished product', 'Stability'], wosTest: 'WOS-DIS-01', method: 'STP/QC/DIS/021 v4', unitCost: 3800, status: 'Active' },
  { code: 'TST-004', name: 'Water content (KF)', category: 'Chemical', specificationId: 'SPEC/RM/API-PCM v3', sampleTypes: ['Raw material', 'In-process', 'Stability'], wosTest: 'WOS-KF-01', method: 'STP/QC/KF/004 v2', unitCost: 1200, status: 'Active' },
  { code: 'TST-005', name: 'Identification (IR)', category: 'Instrumental', specificationId: 'SPEC/RM/API-PCM v3', sampleTypes: ['Raw material', 'Packaging material'], wosTest: 'WOS-IR-01', method: 'STP/QC/IR/002 v1', unitCost: 1500, status: 'Active' },
  { code: 'TST-006', name: 'Microbial limits', category: 'Microbiological', specificationId: 'SPEC/MB/GEN v2', sampleTypes: ['Raw material', 'Finished product', 'Water', 'Environmental monitoring'], wosTest: 'WOS-MB-01', method: 'STP/MB/TAMC/010 v3', unitCost: 3200, status: 'Active' },
  { code: 'TST-007', name: 'Bacterial endotoxins', category: 'Microbiological', specificationId: 'SPEC/WTR/PW v4', sampleTypes: ['Water'], wosTest: 'WOS-MB-02', method: 'STP/MB/BET/004 v2', unitCost: 2800, status: 'Active' },
  { code: 'TST-008', name: 'pH', category: 'Chemical', specificationId: 'SPEC/WTR/PW v4', sampleTypes: ['Water', 'In-process'], wosTest: 'WOS-PH-01', method: 'STP/QC/PH/001 v3', unitCost: 400, status: 'Active' },
  { code: 'TST-009', name: 'Conductivity', category: 'Chemical', specificationId: 'SPEC/WTR/PW v4', sampleTypes: ['Water'], wosTest: 'WOS-CON-01', method: 'STP/QC/CON/003 v2', unitCost: 500, status: 'Active' },
  { code: 'TST-010', name: 'Total organic carbon', category: 'Instrumental', specificationId: 'SPEC/WTR/PW v4', sampleTypes: ['Water'], wosTest: 'WOS-TOC-01', method: 'STP/QC/TOC/006 v2', unitCost: 1800, status: 'Active' },
  { code: 'TST-011', name: 'Appearance', category: 'Physical', specificationId: 'SPEC/PM/ALU-PCM v1', sampleTypes: ['Packaging material', 'Finished product', 'Raw material'], wosTest: 'WOS-VIS-01', method: 'STP/QC/VIS/001 v1', unitCost: 300, status: 'Active' },
  { code: 'TST-012', name: 'Friability', category: 'Physical', specificationId: 'SPEC/FP/IBU-400 v3', sampleTypes: ['Finished product', 'In-process'], wosTest: 'WOS-PHY-03', method: 'STP/QC/FRI/002 v1', unitCost: 600, status: 'Inactive' },
]

export const WOS_TESTS = Array.from(new Set(testMasters.map((t) => t.wosTest)))
export const testCost = (name: string) => testMasters.find((t) => t.name === name)?.unitCost ?? 0

/* ---------- Test plans and assignments ---------- */

export const TEST_PLAN_STATUSES = ['Draft', 'Approved', 'In execution', 'Completed'] as const
export type TestPlanStatus = (typeof TEST_PLAN_STATUSES)[number]

export interface TestPlan {
  id: string
  name: string
  sampleId: string
  productMaterial: string
  sampleType: string
  specificationId: string
  category: TestCategory
  tests: string[]
  wosTest: string
  comments: string
  createdBy: string
  createdAt: string
  status: TestPlanStatus
}

export const testPlans: TestPlan[] = [
  { id: 'TP-26-0058', name: 'API incoming release — Paracetamol', sampleId: 'SMP-26-0148', productMaterial: 'RM-0041', sampleType: 'Raw material', specificationId: 'SPEC/RM/API-PCM v3', category: 'Chemical', tests: ['Identification (IR)', 'Water content (KF)', 'Assay (HPLC)'], wosTest: 'WOS-IR-01', comments: 'Reduced testing allowed after 3 consecutive compliant lots from Aurex.', createdBy: 'Meera Iyer', createdAt: d(0, 9), status: 'Draft' },
  { id: 'TP-26-0057', name: 'PW loop 2 weekly monitoring', sampleId: 'SMP-26-0147', productMaterial: 'UT-PW', sampleType: 'Water', specificationId: 'SPEC/WTR/PW v4', category: 'Chemical', tests: ['Total organic carbon', 'Conductivity', 'Microbial limits'], wosTest: 'WOS-TOC-01', comments: 'Microbial limits plated within 2 h of sampling.', createdBy: 'Meera Iyer', createdAt: d(-1, 11), status: 'Approved' },
  { id: 'TP-26-0054', name: 'PCM-500 batch release', sampleId: 'SMP-26-0142', productMaterial: 'FG-1022', sampleType: 'Finished product', specificationId: 'SPEC/FP/PCM-500 v5', category: 'Instrumental', tests: ['Assay (HPLC)', 'Related substances', 'Dissolution', 'Microbial limits'], wosTest: 'WOS-HPLC-01', comments: 'Microbial limits outsourced to BioSure Microbiology.', createdBy: 'Meera Iyer', createdAt: d(-3, 10), status: 'In execution' },
  { id: 'TP-26-0052', name: 'AMX-250 stability 6M pull', sampleId: 'SMP-26-0139', productMaterial: 'FG-0870', sampleType: 'Stability', specificationId: 'SPEC/FP/AMX-250 v4', category: 'Stability', tests: ['Assay (HPLC)', 'Dissolution', 'Water content (KF)'], wosTest: 'WOS-HPLC-01', comments: 'Customer-funded study for Meditrade Inc.', createdBy: 'Dr. Arjun Menon', createdAt: d(-5, 14), status: 'In execution' },
  { id: 'TP-26-0049', name: 'MET-500 final blend uniformity', sampleId: 'SMP-26-0135', productMaterial: 'FG-0455', sampleType: 'In-process', specificationId: 'SPEC/IP/MET-500 v2', category: 'Chemical', tests: ['Assay (HPLC)', 'Water content (KF)'], wosTest: 'WOS-KF-01', comments: '', createdBy: 'Meera Iyer', createdAt: d(-7, 10), status: 'In execution' },
  { id: 'TP-26-0046', name: 'Alu foil incoming inspection', sampleId: 'SMP-26-0131', productMaterial: 'PM-2210', sampleType: 'Packaging material', specificationId: 'SPEC/PM/ALU-PCM v1', category: 'Physical', tests: ['Appearance', 'Identification (IR)'], wosTest: 'WOS-VIS-01', comments: 'Artwork version AW-PCM-07 to be verified.', createdBy: 'Meera Iyer', createdAt: d(-9, 12), status: 'In execution' },
  { id: 'TP-26-0041', name: 'PCM-500 batch release', sampleId: 'SMP-26-0124', productMaterial: 'FG-1022', sampleType: 'Finished product', specificationId: 'SPEC/FP/PCM-500 v5', category: 'Instrumental', tests: ['Assay (HPLC)', 'Related substances', 'Dissolution'], wosTest: 'WOS-HPLC-02', comments: '', createdBy: 'Meera Iyer', createdAt: d(-14, 10), status: 'Completed' },
]

export const ASSIGNMENT_STATUSES = ['Assigned', 'In Progress', 'Pending Review', 'Completed'] as const
export type AssignmentStatus = (typeof ASSIGNMENT_STATUSES)[number]

export interface Assignment {
  id: string
  planId: string
  sampleId: string
  test: string
  analyst: (typeof ANALYSTS)[number]
  department: (typeof SAMPLE_DEPARTMENTS)[number]
  assignedAt: string
  dueDate: string
  priority: SamplePriority
  status: AssignmentStatus
  progress: number
  comments: string
}

export const assignments: Assignment[] = [
  { id: 'ASG-26-0311', planId: 'TP-26-0057', sampleId: 'SMP-26-0147', test: 'Total organic carbon', analyst: 'Rohan Mehta', department: 'Quality Control', assignedAt: d(-1, 12), dueDate: d(1), priority: 'Urgent', status: 'Assigned', progress: 0, comments: '' },
  { id: 'ASG-26-0312', planId: 'TP-26-0057', sampleId: 'SMP-26-0147', test: 'Microbial limits', analyst: 'Farah Siddiqui', department: 'Microbiology', assignedAt: d(-1, 12), dueDate: d(4), priority: 'Urgent', status: 'In Progress', progress: 30, comments: 'Plates incubating, read on day 5.' },
  { id: 'ASG-26-0304', planId: 'TP-26-0054', sampleId: 'SMP-26-0142', test: 'Assay (HPLC)', analyst: 'Anika Rao', department: 'Quality Control', assignedAt: d(-3, 12), dueDate: d(1), priority: 'Routine', status: 'Pending Review', progress: 100, comments: 'System suitability passed.' },
  { id: 'ASG-26-0305', planId: 'TP-26-0054', sampleId: 'SMP-26-0142', test: 'Related substances', analyst: 'Anika Rao', department: 'Quality Control', assignedAt: d(-3, 12), dueDate: d(2), priority: 'Routine', status: 'In Progress', progress: 60, comments: '' },
  { id: 'ASG-26-0306', planId: 'TP-26-0054', sampleId: 'SMP-26-0142', test: 'Dissolution', analyst: 'Vikram Shah', department: 'Quality Control', assignedAt: d(-3, 12), dueDate: d(2), priority: 'Routine', status: 'Assigned', progress: 0, comments: 'DISSO-02 booked for tomorrow.' },
  { id: 'ASG-26-0298', planId: 'TP-26-0052', sampleId: 'SMP-26-0139', test: 'Assay (HPLC)', analyst: 'Vikram Shah', department: 'Stability', assignedAt: d(-5, 15), dueDate: d(-1), priority: 'Urgent', status: 'In Progress', progress: 75, comments: 'Overdue — column replaced, rerun in progress.' },
  { id: 'ASG-26-0299', planId: 'TP-26-0052', sampleId: 'SMP-26-0139', test: 'Water content (KF)', analyst: 'Neha Kulkarni', department: 'Stability', assignedAt: d(-5, 15), dueDate: d(0), priority: 'Urgent', status: 'Completed', progress: 100, comments: '' },
  { id: 'ASG-26-0290', planId: 'TP-26-0049', sampleId: 'SMP-26-0135', test: 'Assay (HPLC)', analyst: 'Neha Kulkarni', department: 'Quality Control', assignedAt: d(-7, 11), dueDate: d(-2), priority: 'Routine', status: 'Pending Review', progress: 100, comments: '' },
  { id: 'ASG-26-0286', planId: 'TP-26-0046', sampleId: 'SMP-26-0131', test: 'Appearance', analyst: 'Rohan Mehta', department: 'Quality Control', assignedAt: d(-9, 13), dueDate: d(-4), priority: 'Routine', status: 'Completed', progress: 100, comments: '' },
]

/* ---------- Worksheets, headers, COA templates ---------- */

export interface WorksheetHeader {
  id: string
  name: string
  description: string
  layout: string[]
  worksheetId: string
}

export const worksheetHeaders: WorksheetHeader[] = [
  { id: 'WH-01', name: 'Chromatography standard header', description: 'Instrument, column and system suitability block for HPLC worksheets.', layout: ['Company logo · Document no. · Version', 'Product · Batch · Sample ID', 'Instrument ID · Column ID · Mobile phase lot', 'System suitability: RSD, tailing, theoretical plates'], worksheetId: 'WS-HPLC-ASSAY' },
  { id: 'WH-02', name: 'Dissolution header', description: 'Apparatus, medium and sampling time block.', layout: ['Company logo · Document no. · Version', 'Product · Batch · Sample ID', 'Apparatus · RPM · Medium · Volume', 'Sampling time points'], worksheetId: 'WS-DISSO' },
  { id: 'WH-03', name: 'Microbiology header', description: 'Media, incubation and growth promotion block.', layout: ['Company logo · Document no. · Version', 'Sample ID · Sampling point', 'Media lot · Incubator ID · Incubation window', 'Growth promotion reference'], worksheetId: 'WS-MICRO' },
  { id: 'WH-04', name: 'Wet chemistry header', description: 'Reagent and titrant standardisation block.', layout: ['Company logo · Document no. · Version', 'Product · Batch · Sample ID', 'Titrant lot · Factor · Standardisation date'], worksheetId: 'WS-KF' },
]

export const WORKSHEET_STATUSES = ['Draft', 'Under review', 'Effective', 'Superseded'] as const

export interface Worksheet {
  id: string
  name: string
  headerId: string
  test: string
  category: TestCategory
  specificationId: string
  status: (typeof WORKSHEET_STATUSES)[number]
  version: string
  rows: { parameter: string; entry: string }[]
}

export const worksheets: Worksheet[] = [
  { id: 'WS-HPLC-ASSAY', name: 'Assay by HPLC — tablets', headerId: 'WH-01', test: 'Assay (HPLC)', category: 'Instrumental', specificationId: 'SPEC/FP/PCM-500 v5', status: 'Effective', version: 'v4', rows: [{ parameter: 'Standard weight (mg)', entry: '50.12' }, { parameter: 'Sample weight (mg)', entry: '1012.4' }, { parameter: 'Std area (mean)', entry: '1 482 331' }, { parameter: 'Sample area (mean)', entry: '1 476 902' }, { parameter: 'Result (% LC)', entry: '99.6' }] },
  { id: 'WS-DISSO', name: 'Dissolution — USP apparatus II', headerId: 'WH-02', test: 'Dissolution', category: 'Physical', specificationId: 'SPEC/FP/PCM-500 v5', status: 'Effective', version: 'v3', rows: [{ parameter: 'Vessel 1–6 (% at 30 min)', entry: '92 · 94 · 91 · 95 · 93 · 92' }, { parameter: 'Mean', entry: '92.8' }, { parameter: 'Min', entry: '91' }, { parameter: 'Stage', entry: 'S1' }] },
  { id: 'WS-MICRO', name: 'Microbial enumeration — TAMC/TYMC', headerId: 'WH-03', test: 'Microbial limits', category: 'Microbiological', specificationId: 'SPEC/MB/GEN v2', status: 'Under review', version: 'v2', rows: [{ parameter: 'TAMC plate 1 / 2 (CFU)', entry: '12 / 9' }, { parameter: 'TYMC plate 1 / 2 (CFU)', entry: '<1 / <1' }, { parameter: 'Dilution factor', entry: '10' }, { parameter: 'Result (CFU/g)', entry: '105' }] },
  { id: 'WS-KF', name: 'Water content by Karl Fischer', headerId: 'WH-04', test: 'Water content (KF)', category: 'Chemical', specificationId: 'SPEC/RM/API-PCM v3', status: 'Effective', version: 'v2', rows: [{ parameter: 'KF factor (mg/mL)', entry: '5.012' }, { parameter: 'Sample weight (g)', entry: '0.5021' }, { parameter: 'Titre (mL)', entry: '0.42' }, { parameter: 'Result (% w/w)', entry: '0.42' }] },
  { id: 'WS-RS', name: 'Related substances by HPLC', headerId: 'WH-01', test: 'Related substances', category: 'Instrumental', specificationId: 'SPEC/FP/PCM-500 v5', status: 'Draft', version: 'v1', rows: [{ parameter: 'Impurity A (%)', entry: '0.04' }, { parameter: 'Any unknown (%)', entry: '0.06' }, { parameter: 'Total (%)', entry: '0.18' }] },
]

export interface CoaTemplate {
  id: string
  name: string
  header: string
  category: TestCategory
  tests: string[]
  status: MasterStatus
  footer: string
}

export const coaTemplates: CoaTemplate[] = [
  { id: 'COA-T-01', name: 'Finished product release COA', header: 'ILCP Pharma Ltd. · Quality Control · Certificate of Analysis', category: 'Instrumental', tests: ['Appearance', 'Assay (HPLC)', 'Related substances', 'Dissolution', 'Microbial limits'], status: 'Active', footer: 'Released by QA Head under electronic signature.' },
  { id: 'COA-T-02', name: 'Raw material acceptance COA', header: 'ILCP Pharma Ltd. · Incoming QC · Certificate of Analysis', category: 'Chemical', tests: ['Appearance', 'Identification (IR)', 'Water content (KF)', 'Assay (HPLC)'], status: 'Active', footer: 'Approved for use in manufacturing.' },
  { id: 'COA-T-03', name: 'Purified water COA', header: 'ILCP Pharma Ltd. · Utilities QC · Water Analysis Report', category: 'Chemical', tests: ['Conductivity', 'Total organic carbon', 'pH', 'Microbial limits', 'Bacterial endotoxins'], status: 'Active', footer: 'Results relate only to the sample point tested.' },
  { id: 'COA-T-04', name: 'Contract testing COA (customer)', header: 'ILCP Contract Laboratory Services · Certificate of Analysis', category: 'Stability', tests: ['Assay (HPLC)', 'Dissolution', 'Water content (KF)'], status: 'Inactive', footer: 'Issued to business associate on PO receipt.' },
]

/* ---------- Commercial: costing, quotation, purchase order ---------- */

export interface Costing {
  id: string
  planId: string
  sampleId: string
  category: TestCategory
  lines: { test: string; cost: number }[]
  currency: string
  taxName: string
  taxRate: number
  date: string
  attachments: Attachment[]
}

export const costings: Costing[] = [
  { id: 'CST-26-0074', planId: 'TP-26-0054', sampleId: 'SMP-26-0142', category: 'Instrumental', lines: ['Assay (HPLC)', 'Related substances', 'Dissolution', 'Microbial limits'].map((t) => ({ test: t, cost: testCost(t) })), currency: 'INR', taxName: 'GST 18% (intra-state)', taxRate: 18, date: d(-3, 15), attachments: [{ name: 'Costing-CST-26-0074.xlsx', type: 'Spreadsheet', sizeKb: 48, uploadedBy: 'Meera Iyer', uploadedAt: d(-3, 15) }] },
  { id: 'CST-26-0071', planId: 'TP-26-0052', sampleId: 'SMP-26-0139', category: 'Stability', lines: ['Assay (HPLC)', 'Dissolution', 'Water content (KF)'].map((t) => ({ test: t, cost: Math.round(testCost(t) / 83.2) })), currency: 'USD', taxName: 'Export (zero-rated)', taxRate: 0, date: d(-5, 16), attachments: [{ name: 'Costing-AMX-stability-6M.pdf', type: 'PDF', sizeKb: 214, uploadedBy: 'Dr. Arjun Menon', uploadedAt: d(-5, 16) }, { name: 'Rate-card-2026.pdf', type: 'PDF', sizeKb: 132, uploadedBy: 'Dr. Arjun Menon', uploadedAt: d(-5, 16) }] },
  { id: 'CST-26-0066', planId: 'TP-26-0057', sampleId: 'SMP-26-0147', category: 'Chemical', lines: ['Total organic carbon', 'Conductivity', 'Microbial limits'].map((t) => ({ test: t, cost: testCost(t) })), currency: 'INR', taxName: 'GST 18% (intra-state)', taxRate: 18, date: d(-1, 13), attachments: [] },
]

export const costingTotals = (c: { lines: { cost: number }[]; taxRate: number }) => {
  const subtotal = c.lines.reduce((s, l) => s + l.cost, 0)
  const tax = Math.round(subtotal * c.taxRate) / 100
  return { subtotal, tax, total: subtotal + tax }
}

export interface Quotation {
  number: string
  date: string
  associate: string
  contact: string
  reference: string
  tests: string[]
  currency: string
  amount: number
  taxRate: number
  validUntil: string
  status: 'Draft' | 'Sent' | 'Accepted' | 'Expired' | 'Rejected'
  attachments: Attachment[]
}

export const quotations: Quotation[] = [
  { number: 'QTN-26-0044', date: d(-1, 10), associate: 'Sunrise Healthcare', contact: 'Ravi Teja', reference: 'TP-26-0054', tests: ['Assay (HPLC)', 'Related substances', 'Dissolution', 'Microbial limits'], currency: 'INR', amount: 16700, taxRate: 18, validUntil: d(29), status: 'Sent', attachments: [{ name: 'QTN-26-0044-signed.pdf', type: 'PDF', sizeKb: 188, uploadedBy: 'Meera Iyer', uploadedAt: d(-1, 10) }] },
  { number: 'QTN-26-0042', date: d(-6, 11), associate: 'Meditrade Inc.', contact: 'Laura Chen', reference: 'TP-26-0052', tests: ['Assay (HPLC)', 'Dissolution', 'Water content (KF)'], currency: 'USD', amount: 115, taxRate: 0, validUntil: d(24), status: 'Accepted', attachments: [{ name: 'QTN-26-0042.pdf', type: 'PDF', sizeKb: 176, uploadedBy: 'Dr. Arjun Menon', uploadedAt: d(-6, 11) }] },
  { number: 'QTN-26-0040', date: d(-12, 9), associate: 'Nordic Pharma Partners', contact: 'Elin Lindqvist', reference: 'SMP-26-0124', tests: ['Related substances', 'Bacterial endotoxins'], currency: 'EUR', amount: 92, taxRate: 0, validUntil: d(18), status: 'Draft', attachments: [] },
  { number: 'QTN-26-0039', date: d(-40, 9), associate: 'Coastal Excipients', contact: 'Mehul Shah', reference: 'SMP-26-0098', tests: ['Identification (IR)', 'Microbial limits'], currency: 'INR', amount: 4700, taxRate: 18, validUntil: d(-10), status: 'Expired', attachments: [{ name: 'QTN-26-0039.pdf', type: 'PDF', sizeKb: 150, uploadedBy: 'Meera Iyer', uploadedAt: d(-40, 9) }] },
]

export interface PurchaseOrder {
  number: string
  date: string
  associate: string
  contact: string
  quotation: string
  reference: string
  currency: string
  amount: number
  taxRate: number
  status: 'Received' | 'Acknowledged' | 'Invoiced' | 'Closed'
  attachments: Attachment[]
}

export const purchaseOrders: PurchaseOrder[] = [
  { number: 'PO-26-0318', date: d(-2, 14), associate: 'Meditrade Inc.', contact: 'Laura Chen', quotation: 'QTN-26-0042', reference: 'TP-26-0052', currency: 'USD', amount: 115, taxRate: 0, status: 'Acknowledged', attachments: [{ name: 'Meditrade-PO-26-0318.pdf', type: 'PDF', sizeKb: 242, uploadedBy: 'Dr. Arjun Menon', uploadedAt: d(-2, 14) }] },
  { number: 'PO-26-0301', date: d(-20, 11), associate: 'Sunrise Healthcare', contact: 'Ravi Teja', quotation: 'QTN-26-0031', reference: 'TP-26-0041', currency: 'INR', amount: 13500, taxRate: 18, status: 'Invoiced', attachments: [{ name: 'SHC-PO-0301.pdf', type: 'PDF', sizeKb: 198, uploadedBy: 'Meera Iyer', uploadedAt: d(-20, 11) }, { name: 'Invoice-INV-26-0877.pdf', type: 'PDF', sizeKb: 120, uploadedBy: 'Finance', uploadedAt: d(-8, 11) }] },
  { number: 'PO-26-0287', date: d(-45, 10), associate: 'Nordic Pharma Partners', contact: 'Elin Lindqvist', quotation: 'QTN-26-0022', reference: 'SMP-25-0611', currency: 'EUR', amount: 260, taxRate: 0, status: 'Closed', attachments: [] },
]

export const withTax = (amount: number, rate: number) => {
  const tax = Math.round(amount * rate) / 100
  return { tax, total: amount + tax }
}

export function money(amount: number, code: string) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: code, maximumFractionDigits: 2 }).format(amount)
}

/* ---------- Per-sample LIMS references ---------- */

export interface SampleLims {
  productMaterial: string
  specificationId: string
  groupId: string
  businessAssociate: string
  serviceProvider?: string
}

const sampleLims: Record<string, SampleLims> = {
  'SMP-26-0148': { productMaterial: 'RM-0041', specificationId: 'SPEC/RM/API-PCM v3', groupId: 'GRP-01', businessAssociate: 'Aurex Chemicals' },
  'SMP-26-0147': { productMaterial: 'UT-PW', specificationId: 'SPEC/WTR/PW v4', groupId: 'GRP-05', businessAssociate: 'Internal · Pune Plant 1', serviceProvider: 'BioSure Microbiology' },
  'SMP-26-0142': { productMaterial: 'FG-1022', specificationId: 'SPEC/FP/PCM-500 v5', groupId: 'GRP-03', businessAssociate: 'Sunrise Healthcare', serviceProvider: 'BioSure Microbiology' },
  'SMP-26-0139': { productMaterial: 'FG-0870', specificationId: 'SPEC/FP/AMX-250 v4', groupId: 'GRP-03', businessAssociate: 'Meditrade Inc.' },
  'SMP-26-0135': { productMaterial: 'FG-0455', specificationId: 'SPEC/IP/MET-500 v2', groupId: 'GRP-03', businessAssociate: 'Internal · Pune Plant 1' },
  'SMP-26-0131': { productMaterial: 'PM-2210', specificationId: 'SPEC/PM/ALU-PCM v1', groupId: 'GRP-04', businessAssociate: 'Internal · Pune Plant 1' },
  'SMP-26-0124': { productMaterial: 'FG-1022', specificationId: 'SPEC/FP/PCM-500 v5', groupId: 'GRP-03', businessAssociate: 'Nordic Pharma Partners', serviceProvider: 'Analytica Labs' },
  'SMP-26-0098': { productMaterial: 'RM-0112', specificationId: 'SPEC/RM/MCC-102 v2', groupId: 'GRP-02', businessAssociate: 'Coastal Excipients' },
  'SMP-25-0611': { productMaterial: 'FG-0610', specificationId: 'SPEC/FP/IBU-400 v3', groupId: 'GRP-03', businessAssociate: 'Nordic Pharma Partners' },
  'SMP-25-0587': { productMaterial: 'EM-GRB', specificationId: 'SPEC/MB/GEN v2', groupId: 'GRP-06', businessAssociate: 'Internal · Pune Plant 1', serviceProvider: 'BioSure Microbiology' },
}

export function getSampleLims(id: string) {
  const lims = sampleLims[id]
  if (!lims) return undefined
  return {
    ...lims,
    material: productMaterials.find((p) => p.code === lims.productMaterial),
    groupName: groupName(lims.groupId),
    plans: testPlans.filter((p) => p.sampleId === id),
    assignments: assignments.filter((a) => a.sampleId === id),
    costings: costings.filter((c) => c.sampleId === id),
  }
}

export const materialLabel = (code: string) => {
  const m = productMaterials.find((p) => p.code === code)
  return m ? `${m.name} (${m.code})` : code
}
