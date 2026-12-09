import type { LucideIcon } from 'lucide-react'
import {
  Activity,
  AlertTriangle,
  ArrowLeftRight,
  BadgeCheck,
  BarChart3,
  Microscope,
  Bell,
  Boxes,
  Building2,
  ClipboardCheck,
  Columns3,
  Database,
  ListChecks,
  Workflow,
  FileCheck2,
  FileSignature,
  FileText,
  FlaskConical,
  GraduationCap,
  LayoutDashboard,
  MessageSquareWarning,
  OctagonAlert,
  ServerCog,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  Siren,
  TestTube2,
  Thermometer,
  Timer,
  Wrench,
} from 'lucide-react'

/**
 * `available`: working UI backed by in-session demo data.
 * `planned`: route and navigation exist, business logic does not yet.
 */
export type ModuleStatus = 'available' | 'planned'

export interface WorkspaceModule {
  slug: string
  label: string
  href: string
  icon: LucideIcon
  status: ModuleStatus
  description: string
  plannedScope: string[]
}

export interface ModuleGroup {
  label: string
  href: string
  icon: LucideIcon
  description: string
  children: WorkspaceModule[]
}

export type NavEntry = WorkspaceModule | ModuleGroup

export function isGroup(entry: NavEntry): entry is ModuleGroup {
  return 'children' in entry
}

const qualityModules: WorkspaceModule[] = [
  {
    slug: 'deviations',
    label: 'Deviations',
    href: '/quality/deviations',
    icon: AlertTriangle,
    status: 'available',
    description: 'Report, investigate, review and close deviations from approved procedures.',
    plannedScope: [],
  },
  {
    slug: 'capa',
    label: 'CAPA',
    href: '/quality/capa',
    icon: ClipboardCheck,
    status: 'available',
    description: 'Corrective and preventive actions linked to deviations, audits and complaints.',
    plannedScope: [],
  },
  {
    slug: 'change-control',
    label: 'Change control',
    href: '/quality/change-control',
    icon: ArrowLeftRight,
    status: 'available',
    description: 'Assess, approve and implement changes to GxP processes, systems and materials.',
    plannedScope: [],
  },
  {
    slug: 'risk-management',
    label: 'Risk management',
    href: '/quality/risk-management',
    icon: Activity,
    status: 'available',
    description: 'FMEA-based quality risk assessments aligned with ICH Q9, with residual risk acceptance and periodic review.',
    plannedScope: [],
  },
  {
    slug: 'incidents',
    label: 'Incidents',
    href: '/quality/incidents',
    icon: Siren,
    status: 'available',
    description: 'Capture and triage laboratory and site quality incidents.',
    plannedScope: [],
  },
  {
    slug: 'complaints',
    label: 'Complaints',
    href: '/quality/complaints',
    icon: MessageSquareWarning,
    status: 'available',
    description: 'Customer and market complaint intake, investigation and response.',
    plannedScope: [],
  },
  {
    slug: 'non-conformance',
    label: 'Non-conformance',
    href: '/quality/non-conformance',
    icon: OctagonAlert,
    status: 'available',
    description: 'Manage non-conforming materials and products through disposition.',
    plannedScope: [],
  },
]

function planned(
  slug: string,
  label: string,
  icon: LucideIcon,
  description: string,
  plannedScope: string[],
): WorkspaceModule {
  return { slug, label, href: `/${slug}`, icon, status: 'planned', description, plannedScope }
}

export const topLevelPlannedModules: WorkspaceModule[] = [
  {
    slug: 'documents',
    label: 'Document management',
    href: '/documents',
    icon: FileText,
    status: 'available',
    description: 'Controlled SOPs, policies and methods with revision control, review and approval, effective dates and periodic review.',
    plannedScope: [],
  },
  {
    slug: 'sop-issuance',
    label: 'Issuance',
    href: '/sop-issuance',
    icon: FileCheck2,
    status: 'available',
    description: 'Create, review, approve, issue, revise and retire SOPs with e-signature, controlled copies and training acknowledgement.',
    plannedScope: [],
  },
  {
    slug: 'samples',
    label: 'Sample management',
    href: '/samples',
    icon: TestTube2,
    status: 'available',
    description: 'Register, receive, label, store, test, review, retain and dispose of laboratory samples with full chain of custody.',
    plannedScope: [],
  },
  {
    slug: 'laboratory-investigations',
    label: 'Laboratory investigations',
    href: '/lab-investigations',
    icon: FlaskConical,
    status: 'available',
    description: 'OOS, OOT, OOE and laboratory deviation investigations with phase review, root cause and CAPA linkage.',
    plannedScope: [],
  },
  {
    slug: 'columns',
    label: 'Column management',
    href: '/columns',
    icon: Columns3,
    status: 'available',
    description: 'Chromatography column registration, usage and injection tracking, performance checks and retirement.',
    plannedScope: [],
  },
  {
    slug: 'audits',
    label: 'Audit management',
    href: '/audits',
    icon: ShieldCheck,
    status: 'available',
    description: 'Plan, execute and close internal, external and regulatory audits with findings linked to NC and CAPA.',
    plannedScope: [],
  },
  {
    slug: 'training',
    label: 'Training management',
    href: '/training',
    icon: GraduationCap,
    status: 'available',
    description: 'SOP-linked training assignments, acknowledgements, assessments, qualification and competency matrix.',
    plannedScope: [],
  },
  {
    slug: 'inventory',
    label: 'Inventory management',
    href: '/inventory',
    icon: Boxes,
    status: 'available',
    description: 'Reagents, standards and consumables with lot, expiry, stock movement and reorder control.',
    plannedScope: [],
  },
  {
    slug: 'vendors',
    label: 'Vendor management',
    href: '/vendors',
    icon: Building2,
    status: 'available',
    description: 'Vendor assessment, qualification, approved vendor list, audits, risk and periodic review.',
    plannedScope: [],
  },
  {
    slug: 'assets',
    label: 'Asset management',
    href: '/assets',
    icon: Wrench,
    status: 'available',
    description: 'Equipment procurement, installation, qualification, calibration, maintenance, breakdowns, AMC and retirement.',
    plannedScope: [],
  },
  {
    slug: 'stability',
    label: 'Stability studies',
    href: '/stability',
    icon: Timer,
    status: 'available',
    description: 'Stability protocols, storage conditions, pull-point scheduling, sample tracking, results trending and study reports.',
    plannedScope: [],
  },
  {
    slug: 'environmental-monitoring',
    label: 'Environmental monitoring',
    href: '/environmental-monitoring',
    icon: Thermometer,
    status: 'available',
    description: 'Cleanroom monitoring points, results against alert and action levels, excursion review and trend reports.',
    plannedScope: [],
  },
  {
    slug: 'csv',
    label: 'CSV management',
    href: '/csv',
    icon: ServerCog,
    status: 'available',
    description: 'Computer system validation: URS, FS, DS, IQ/OQ/PQ, traceability matrix and validation report.',
    plannedScope: [],
  },
  {
    slug: 'data-integrity',
    label: 'Data integrity',
    href: '/data-integrity',
    icon: Database,
    status: 'available',
    description: 'ALCOA+ monitoring, audit trail, user access and periodic reviews, findings and remediation tracking.',
    plannedScope: [],
  },
  {
    slug: 'e-signatures',
    label: 'E-signatures',
    href: '/e-signatures',
    icon: FileSignature,
    status: 'available',
    description: 'Signature requests, meaning codes, re-authentication and signature history.',
    plannedScope: [],
  },
  {
    slug: 'analytics',
    label: 'Analytics and reports',
    href: '/analytics',
    icon: BarChart3,
    status: 'available',
    description: 'Role-based KPI dashboards, site comparison, drill-downs and exports.',
    plannedScope: [],
  },
]

export const tasksModule: WorkspaceModule = {
  slug: 'tasks',
  label: 'Notifications and tasks',
  href: '/tasks',
  icon: Bell,
  status: 'available',
  description: 'Your task inbox and workspace notifications.',
  plannedScope: [],
}

export const myWorkModule: WorkspaceModule = {
  slug: 'my-work',
  label: 'My work',
  href: '/my-work',
  icon: ListChecks,
  status: 'available',
  description: 'Tasks assigned to the active role across all modules.',
  plannedScope: [],
}

export const workflowsModule: WorkspaceModule = {
  slug: 'workflows',
  label: 'Workflow routing',
  href: '/workflows',
  icon: Workflow,
  status: 'available',
  description: 'Which role handles each workflow stage, and where records route next.',
  plannedScope: [],
}

export const settingsModule: WorkspaceModule = {
  slug: 'settings',
  label: 'Administration and settings',
  href: '/settings',
  icon: Settings2,
  status: 'available',
  description: 'Users, roles, permissions, audit trail, sites and system configuration.',
  plannedScope: [],
}

export const dashboardModule: WorkspaceModule = {
  slug: '',
  label: 'Overview dashboard',
  href: '/',
  icon: LayoutDashboard,
  status: 'available',
  description: 'Quality operations overview.',
  plannedScope: [],
}

export const qualityGroup: ModuleGroup = {
  label: 'Quality management',
  href: '/quality',
  icon: ShieldAlert,
  description: 'Quality event, change and risk processes.',
  children: qualityModules,
}

export const navigation: NavEntry[] = [
  dashboardModule,
  myWorkModule,
  qualityGroup,
  ...topLevelPlannedModules,
  workflowsModule,
  tasksModule,
  settingsModule,
]

export const allModules: WorkspaceModule[] = [
  dashboardModule,
  myWorkModule,
  ...qualityModules,
  ...topLevelPlannedModules,
  workflowsModule,
  tasksModule,
  settingsModule,
]

export const plannedRootModules = [...topLevelPlannedModules, settingsModule]

export interface ModuleSuite {
  slug: string
  label: string
  fullLabel: string
  href: string
  icon: LucideIcon
  description: string
  modules: WorkspaceModule[]
}

const moduleAt = (href: string, label?: string): WorkspaceModule => {
  const mod = topLevelPlannedModules.find((m) => m.href === href)
  if (!mod) throw new Error(`Unknown module ${href}`)
  return label ? { ...mod, label } : mod
}

export const suites: ModuleSuite[] = [
  {
    slug: 'qms',
    label: 'QMS',
    fullLabel: 'Quality management system',
    href: '/suite/qms',
    icon: ShieldAlert,
    description: 'Deviations, CAPA, change control, risk, incidents, complaints and non-conformance.',
    modules: qualityModules,
  },
  {
    slug: 'dms',
    label: 'DMS',
    fullLabel: 'Document management',
    href: '/suite/dms',
    icon: FileText,
    description: 'Controlled documents with revision control, review, approval and periodic review.',
    modules: [moduleAt('/documents')],
  },
  {
    slug: 'issuance',
    label: 'Issuance',
    fullLabel: 'Issuance',
    href: '/suite/issuance',
    icon: FileCheck2,
    description: 'Issue, revise and retire controlled copies with e-signature and acknowledgement.',
    modules: [moduleAt('/sop-issuance', 'Issuance')],
  },
  {
    slug: 'training',
    label: 'Training management',
    fullLabel: 'Training management',
    href: '/suite/training',
    icon: GraduationCap,
    description: 'Training assignments, acknowledgements, assessments and competency matrix.',
    modules: [moduleAt('/training')],
  },
  {
    slug: 'lims',
    label: 'LIMS',
    fullLabel: 'Laboratory information management',
    href: '/suite/lims',
    icon: Microscope,
    description: 'Samples, laboratory, columns, audits, inventory, vendors, assets, stability, environment and analytical reports.',
    modules: [
      moduleAt('/samples'),
      moduleAt('/lab-investigations', 'Laboratory'),
      moduleAt('/columns'),
      moduleAt('/audits'),
      moduleAt('/inventory'),
      moduleAt('/vendors'),
      moduleAt('/assets'),
      moduleAt('/stability'),
      moduleAt('/environmental-monitoring', 'Environment'),
      moduleAt('/analytics', 'Analytical reports'),
    ],
  },
  {
    slug: 'validation',
    label: 'Validation',
    fullLabel: 'Validation',
    href: '/suite/validation',
    icon: BadgeCheck,
    description: 'Computer system validation: URS, FS, DS, IQ/OQ/PQ, traceability and validation report.',
    modules: [moduleAt('/csv')],
  },
]

export const standaloneModules: WorkspaceModule[] = [moduleAt('/data-integrity'), moduleAt('/e-signatures'), workflowsModule, tasksModule, settingsModule]

export const findSuite = (slug: string) => suites.find((s) => s.slug === slug)

export const pathInModules = (path: string, modules: WorkspaceModule[]) => {
  const clean = path.split('?')[0]
  return modules.some((m) => clean === m.href || clean.startsWith(`${m.href}/`))
}

export function findModuleByHref(pathname: string) {
  return allModules.find((m) => m.href !== '/' && (pathname === m.href || pathname.startsWith(`${m.href}/`)))
}
