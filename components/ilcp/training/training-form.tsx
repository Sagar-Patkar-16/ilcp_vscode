// 'use client'

// import { useId, useState } from 'react'
// import Link from 'next/link'
// import { useRouter } from 'next/navigation'
// import { toast } from 'sonner'
// import { Button } from '@/components/ui/button'
// import { Checkbox } from '@/components/ui/checkbox'
// import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
// import { Input } from '@/components/ui/input'
// import { Textarea } from '@/components/ui/textarea'
// import { PageHeader } from '@/components/ilcp/page-header'
// import { DemoNotice } from '@/components/ilcp/demo-notice'
// import { SimpleSelect } from '@/components/ilcp/simple-select'
// import { SectionCard, TrainingSubnav, staticNotice } from '@/components/ilcp/training/training-shared'
// import { DELIVERY_MODES, EMPLOYEE_GROUPS, TRAINERS, TRAINING_DEPARTMENTS, TRAINING_SOPS, TRAINING_TYPES, employees } from '@/lib/training-data'

// type Values = {
//   title: string
//   type: string
//   sop: string
//   department: string
//   trainer: string
//   assignedDate: string
//   dueDate: string
//   deliveryMode: string
//   notes: string
// }

// const required: (keyof Values)[] = ['title', 'type', 'sop', 'department', 'trainer', 'assignedDate', 'dueDate', 'deliveryMode']

// export function TrainingForm() {
//   const router = useRouter()
//   const uid = useId()
//   const fid = (k: string) => `${uid}-${k}`
//   const [v, setV] = useState<Values>({ title: '', type: '', sop: '', department: '', trainer: '', assignedDate: '2026-10-13', dueDate: '', deliveryMode: '', notes: '' })
//   const [groups, setGroups] = useState<string[]>([])
//   const [people, setPeople] = useState<string[]>([])
//   const [assessment, setAssessment] = useState(true)
//   const [submitted, setSubmitted] = useState(false)

//   const set = (k: keyof Values) => (value: string) => setV((s) => ({ ...s, [k]: value }))
//   const err = (k: keyof Values) => submitted && !v[k]
//   const sop = TRAINING_SOPS.find((s) => s.id === v.sop)
//   const dateError = submitted && !!v.dueDate && !!v.assignedDate && v.dueDate < v.assignedDate
//   const noAssignees = submitted && groups.length === 0 && people.length === 0

//   const submit = (e: React.FormEvent) => {
//     e.preventDefault()
//     setSubmitted(true)
//     if (required.some((k) => !v[k]) || (v.dueDate && v.dueDate < v.assignedDate) || (groups.length === 0 && people.length === 0)) {
//       toast.error('Complete the required fields.')
//       return
//     }
//     toast.success(staticNotice('Training assigned'))
//     router.push('/training/TRN-26-041')
//   }

//   const select = (k: keyof Values, label: string, options: readonly string[], description?: string) => (
//     <Field data-invalid={err(k) || undefined}>
//       <FieldLabel htmlFor={fid(k)}>{label} *</FieldLabel>
//       <SimpleSelect id={fid(k)} value={v[k]} onChange={set(k)} options={options} placeholder="Select" invalid={err(k)} />
//       {description && <FieldDescription>{description}</FieldDescription>}
//       {err(k) && <FieldError>This field is required.</FieldError>}
//     </Field>
//   )

//   return (
//     <>
//       <PageHeader
//         breadcrumbs={[{ label: 'Training management', href: '/training' }, { label: 'Assign training' }]}
//         eyebrow="People & competency"
//         title="Create training assignment"
//         description="Link training to a controlled SOP version and assign it to employees or groups. Fields marked * are required."
//       />
//       <TrainingSubnav />
//       <form onSubmit={submit} noValidate className="flex flex-col gap-6">
//         <DemoNotice>Static preview. Submitting does not create a record or send notifications.</DemoNotice>

//         <div className="grid gap-6 lg:grid-cols-3">
//           <div className="flex flex-col gap-6 lg:col-span-2">
//             <SectionCard title="Training details">
//               <FieldGroup className="grid gap-4 sm:grid-cols-2">
//                 <Field className="sm:col-span-2" data-invalid={err('title') || undefined}>
//                   <FieldLabel htmlFor={fid('title')}>Training title *</FieldLabel>
//                   <Input id={fid('title')} value={v.title} onChange={(e) => set('title')(e.target.value)} placeholder="e.g. Deviation management — initial training" aria-invalid={err('title') || undefined} />
//                   {err('title') && <FieldError>This field is required.</FieldError>}
//                 </Field>
//                 {select('type', 'Training type', TRAINING_TYPES)}
//                 {select('deliveryMode', 'Delivery mode', DELIVERY_MODES)}
//                 {select('department', 'Department', TRAINING_DEPARTMENTS)}
//                 {select('trainer', 'Trainer', TRAINERS)}
//                 <Field data-invalid={err('assignedDate') || undefined}>
//                   <FieldLabel htmlFor={fid('assignedDate')}>Assigned date *</FieldLabel>
//                   <Input id={fid('assignedDate')} type="date" value={v.assignedDate} onChange={(e) => set('assignedDate')(e.target.value)} aria-invalid={err('assignedDate') || undefined} />
//                   {err('assignedDate') && <FieldError>This field is required.</FieldError>}
//                 </Field>
//                 <Field data-invalid={err('dueDate') || dateError || undefined}>
//                   <FieldLabel htmlFor={fid('dueDate')}>Due date *</FieldLabel>
//                   <Input id={fid('dueDate')} type="date" value={v.dueDate} onChange={(e) => set('dueDate')(e.target.value)} aria-invalid={err('dueDate') || dateError || undefined} />
//                   {err('dueDate') && <FieldError>This field is required.</FieldError>}
//                   {dateError && <FieldError>Due date must be on or after the assigned date.</FieldError>}
//                 </Field>
//               </FieldGroup>
//             </SectionCard>

//             <SectionCard title="Linked SOP / document" description="Training always targets a specific effective version.">
//               <FieldGroup className="grid gap-4 sm:grid-cols-2">
//                 {select('sop', 'Linked SOP', TRAINING_SOPS.map((s) => s.id), sop?.title)}
//                 <Field>
//                   <FieldLabel htmlFor={fid('version')}>Version</FieldLabel>
//                   <Input id={fid('version')} value={sop ? `v${sop.version} (effective)` : ''} readOnly placeholder="Set from the selected SOP" />
//                   <FieldDescription>Read-only. Taken from the current effective version.</FieldDescription>
//                 </Field>
//               </FieldGroup>
//             </SectionCard>

//             <SectionCard id="assignees" title="Assign employees / groups *" description="Select at least one group or individual employee.">
//               <div className="grid gap-6 sm:grid-cols-2">
//                 <fieldset className="flex flex-col gap-2">
//                   <legend className="mb-2 text-xs font-semibold text-muted-foreground">Groups</legend>
//                   {EMPLOYEE_GROUPS.map((g) => (
//                     <label key={g} className="flex items-center gap-2 text-sm">
//                       <Checkbox checked={groups.includes(g)} onCheckedChange={(c) => setGroups((l) => (c ? [...l, g] : l.filter((x) => x !== g)))} />
//                       {g}
//                     </label>
//                   ))}
//                 </fieldset>
//                 <fieldset className="flex flex-col gap-2">
//                   <legend className="mb-2 text-xs font-semibold text-muted-foreground">Individual employees</legend>
//                   {employees.map((e) => (
//                     <label key={e.id} className="flex items-center gap-2 text-sm">
//                       <Checkbox checked={people.includes(e.id)} onCheckedChange={(c) => setPeople((l) => (c ? [...l, e.id] : l.filter((x) => x !== e.id)))} />
//                       <span className="flex flex-col leading-tight">
//                         {e.name}
//                         <span className="text-xs text-muted-foreground">
//                           {e.role} · {e.department}
//                         </span>
//                       </span>
//                     </label>
//                   ))}
//                 </fieldset>
//               </div>
//               {noAssignees && <p className="text-sm text-destructive">Select at least one group or employee.</p>}
//             </SectionCard>

//             <SectionCard title="Assessment & notes">
//               <FieldGroup className="grid gap-4">
//                 <label className="flex items-start gap-2 text-sm">
//                   <Checkbox checked={assessment} onCheckedChange={(c) => setAssessment(Boolean(c))} className="mt-0.5" />
//                   <span className="flex flex-col">
//                     Assessment required
//                     <span className="text-xs text-muted-foreground">Trainees must pass a multiple-choice assessment before completion review.</span>
//                   </span>
//                 </label>
//                 <Field>
//                   <FieldLabel htmlFor={fid('notes')}>Notes</FieldLabel>
//                   <Textarea id={fid('notes')} rows={3} value={v.notes} onChange={(e) => set('notes')(e.target.value)} placeholder="Session details, prerequisites or context" />
//                 </Field>
//               </FieldGroup>
//             </SectionCard>
//           </div>

//           <aside className="flex flex-col gap-4 lg:sticky lg:top-20 lg:self-start">
//             <SectionCard title="Assignment summary">
//               <dl className="flex flex-col gap-2 text-sm">
//                 <SummaryRow label="SOP">{sop ? `${sop.id} v${sop.version}` : '—'}</SummaryRow>
//                 <SummaryRow label="Groups">{groups.length || '—'}</SummaryRow>
//                 <SummaryRow label="Individuals">{people.length || '—'}</SummaryRow>
//                 <SummaryRow label="Assessment">{assessment ? 'Required' : 'Not required'}</SummaryRow>
//                 <SummaryRow label="Due">{v.dueDate || '—'}</SummaryRow>
//               </dl>
//               <p className="text-xs text-muted-foreground">Workflow: Assignment → Training → Assessment → Qualification.</p>
//             </SectionCard>
//             <div className="flex gap-2">
//               <Button type="button" variant="outline" className="flex-1" render={<Link href="/training" />} nativeButton={false}>
//                 Cancel
//               </Button>
//               <Button type="submit" className="flex-1">
//                 Assign training
//               </Button>
//             </div>
//           </aside>
//         </div>
//       </form>
//     </>
//   )
// }

// function SummaryRow({ label, children }: { label: string; children: React.ReactNode }) {
//   return (
//     <div className="flex justify-between gap-3">
//       <dt className="text-muted-foreground">{label}</dt>
//       <dd className="text-right font-medium">{children}</dd>
//     </div>
//   )
// }


// 'use client'

// import { useId, useState } from 'react'
// import Link from 'next/link'
// import { useRouter } from 'next/navigation'
// import { toast } from 'sonner'
// import { Button } from '@/components/ui/button'
// import { Checkbox } from '@/components/ui/checkbox'
// import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
// import { Input } from '@/components/ui/input'
// import { Textarea } from '@/components/ui/textarea'
// import { PageHeader } from '@/components/ilcp/page-header'
// import { DemoNotice } from '@/components/ilcp/demo-notice'
// import { SimpleSelect } from '@/components/ilcp/simple-select'
// import { SectionCard, TrainingSubnav, staticNotice } from '@/components/ilcp/training/training-shared'
// import {
//   COURSE_CATEGORIES,
//   COURSE_MASTERS,
//   COURSE_SUBJECTS,
//   COURSE_TOPICS,
//   EVALUATION_TEMPLATES,
//   SESSION_MODES,
//   TRAINERS,
//   TRAINING_DEPARTMENTS,
//   TRAINING_SOPS,
//   TRAINING_VENUES,
//   USER_SUB_GROUPS,
//   employees,
// } from '@/lib/training-data'

// type Values = {
//   categoryId: string
//   subjectId: string
//   topicId: string
//   courseId: string
//   trainer: string
//   venueId: string
//   sessionMode: string
//   scheduleSlot: string
//   assignedDate: string
//   dueDate: string
//   satisfactionTpl: string
//   feedbackTpl: string
//   shortTermTpl: string
//   longTermTpl: string
//   department: string
//   subGroupId: string
//   notes: string
// }

// const required: (keyof Values)[] = ['categoryId', 'subjectId', 'topicId', 'courseId', 'trainer', 'venueId', 'sessionMode', 'scheduleSlot', 'assignedDate', 'dueDate', 'department', 'subGroupId']

// export function TrainingForm() {
//   const router = useRouter()
//   const uid = useId()
//   const fid = (k: string) => `${uid}-${k}`

//   const [v, setV] = useState<Values>({
//     categoryId: 'CAT-01',
//     subjectId: 'SUB-01',
//     topicId: 'TOP-01',
//     courseId: 'CRS-101',
//     trainer: 'Sarah Chen',
//     venueId: 'VEN-01',
//     sessionMode: 'On-Line',
//     scheduleSlot: '2026-10-25 10:00 IST',
//     assignedDate: '2026-10-13',
//     dueDate: '2026-10-30',
//     satisfactionTpl: 'TPL-SAT-01',
//     feedbackTpl: 'TPL-FDB-01',
//     shortTermTpl: 'TPL-STE-01',
//     longTermTpl: 'TPL-LTE-01',
//     department: 'Quality Assurance',
//     subGroupId: 'SG-01',
//     notes: '',
//   })

//   const [groups, setGroups] = useState<string[]>(['All QA staff'])
//   const [people, setPeople] = useState<string[]>(['EMP-1006', 'EMP-1010'])
//   const [assessment, setAssessment] = useState(true)
//   const [submitted, setSubmitted] = useState(false)

//   const set = (k: keyof Values) => (value: string) => {
//     setV((prev) => {
//       const next = { ...prev, [k]: value }
//       if (k === 'categoryId') {
//         const firstSub = COURSE_SUBJECTS.find((s) => s.categoryId === value)
//         next.subjectId = firstSub?.id ?? ''
//         const firstTop = COURSE_TOPICS.find((t) => t.subjectId === next.subjectId)
//         next.topicId = firstTop?.id ?? ''
//         const firstCrs = COURSE_MASTERS.find((c) => c.topicId === next.topicId)
//         next.courseId = firstCrs?.id ?? ''
//         if (firstCrs) next.trainer = firstCrs.trainer
//       } else if (k === 'subjectId') {
//         const firstTop = COURSE_TOPICS.find((t) => t.subjectId === value)
//         next.topicId = firstTop?.id ?? ''
//         const firstCrs = COURSE_MASTERS.find((c) => c.topicId === next.topicId)
//         next.courseId = firstCrs?.id ?? ''
//         if (firstCrs) next.trainer = firstCrs.trainer
//       } else if (k === 'topicId') {
//         const firstCrs = COURSE_MASTERS.find((c) => c.topicId === value)
//         next.courseId = firstCrs?.id ?? ''
//         if (firstCrs) next.trainer = firstCrs.trainer
//       } else if (k === 'courseId') {
//         const crs = COURSE_MASTERS.find((c) => c.id === value)
//         if (crs) {
//           next.trainer = crs.trainer
//           next.venueId = crs.defaultVenueId
//         }
//       } else if (k === 'subGroupId') {
//         const sg = USER_SUB_GROUPS.find((g) => g.id === value)
//         if (sg) {
//           next.department = sg.department
//           setGroups([sg.groupName])
//           setPeople(sg.employeeIds)
//         }
//       }
//       return next
//     })
//   }

//   const err = (k: keyof Values) => submitted && !v[k]
//   const filteredSubjects = COURSE_SUBJECTS.filter((s) => !v.categoryId || s.categoryId === v.categoryId)
//   const filteredTopics = COURSE_TOPICS.filter((t) => !v.subjectId || t.subjectId === v.subjectId)
//   const filteredCourses = COURSE_MASTERS.filter((c) => !v.topicId || c.topicId === v.topicId)

//   const selectedTopic = COURSE_TOPICS.find((t) => t.id === v.topicId)
//   const linkedDoc = TRAINING_SOPS.find((d) => d.id === selectedTopic?.linkedDocumentId)
//   const selectedCourse = COURSE_MASTERS.find((c) => c.id === v.courseId)
//   const selectedVenue = TRAINING_VENUES.find((vn) => vn.id === v.venueId)
//   const selectedSubGroup = USER_SUB_GROUPS.find((sg) => sg.id === v.subGroupId)

//   const dateError = submitted && !!v.dueDate && !!v.assignedDate && v.dueDate < v.assignedDate
//   const noAssignees = submitted && groups.length === 0 && people.length === 0

//   const submit = (e: React.FormEvent) => {
//     e.preventDefault()
//     setSubmitted(true)
//     if (required.some((k) => !v[k]) || (v.dueDate && v.dueDate < v.assignedDate) || (groups.length === 0 && people.length === 0)) {
//       toast.error('Complete all required Masters, User Group, and Session fields.')
//       return
//     }
//     toast.success(staticNotice(`Group Training Plan & ${v.sessionMode} Course Session scheduled — invitations dispatched`))
//     router.push('/training/TRN-26-041')
//   }

//   const selectMap = (
//     k: keyof Values,
//     label: string,
//     items: { id: string; label: string }[],
//     description?: string,
//   ) => {
//     const labelToId = Object.fromEntries(items.map((i) => [i.label, i.id]))
//     const currentLabel = items.find((i) => i.id === v[k])?.label ?? ''
//     return (
//       <Field data-invalid={err(k) || undefined}>
//         <FieldLabel htmlFor={fid(k)}>{label} *</FieldLabel>
//         <SimpleSelect
//           id={fid(k)}
//           value={currentLabel}
//           onChange={(lbl) => set(k)(labelToId[lbl] ?? '')}
//           options={items.map((i) => i.label)}
//           placeholder="Select"
//           invalid={err(k)}
//         />
//         {description && <FieldDescription>{description}</FieldDescription>}
//         {err(k) && <FieldError>This field is required.</FieldError>}
//       </Field>
//     )
//   }

//   return (
//     <>
//       <PageHeader
//         breadcrumbs={[{ label: 'Training management', href: '/training' }, { label: 'Group training plan' }]}
//         eyebrow="Course Manager On-Line Flow"
//         title="Group Training Plan & Course Session"
//         description="Configure Masters (Category → Subject → Topic → Course → Trainer), Document Manager link, User Groups, and schedule On-Line / Off-Line sessions."
//       />
//       <TrainingSubnav />
//       <form onSubmit={submit} noValidate className="flex flex-col gap-6">
//         <DemoNotice>Course Manager On-Line Flow preview. Submitting dispatches Course Session Invitations to selected User Groups.</DemoNotice>

//         <div className="grid gap-6 lg:grid-cols-3">
//           <div className="flex flex-col gap-6 lg:col-span-2">
//             {/* 1. MASTERS HIERARCHY */}
//             <SectionCard title="1. Masters: Category → Subject → Topic → Course → Trainer" description="Select cascading curriculum masters, venue, and evaluation templates.">
//               <FieldGroup className="grid gap-4 sm:grid-cols-2">
//                 {selectMap('categoryId', 'Category', COURSE_CATEGORIES.map((c) => ({ id: c.id, label: c.name })))}
//                 {selectMap('subjectId', 'Subject', filteredSubjects.map((s) => ({ id: s.id, label: s.name })))}
//                 {selectMap('topicId', 'Topic', filteredTopics.map((t) => ({ id: t.id, label: t.name })))}
//                 {selectMap('courseId', 'Course', filteredCourses.map((c) => ({ id: c.id, label: `${c.code} · ${c.title}` })))}
//                 <Field data-invalid={err('trainer') || undefined}>
//                   <FieldLabel htmlFor={fid('trainer')}>Trainer *</FieldLabel>
//                   <SimpleSelect id={fid('trainer')} value={v.trainer} onChange={set('trainer')} options={TRAINERS} placeholder="Select trainer" invalid={err('trainer')} />
//                   {err('trainer') && <FieldError>This field is required.</FieldError>}
//                 </Field>
//                 {selectMap('venueId', 'Training Venue', TRAINING_VENUES.map((vn) => ({ id: vn.id, label: `${vn.name} (${vn.location})` })))}
//               </FieldGroup>

//               <FieldGroup className="grid gap-4 border-t pt-4 sm:grid-cols-2">
//                 {selectMap(
//                   'satisfactionTpl',
//                   'Satisfaction Template',
//                   EVALUATION_TEMPLATES.filter((t) => t.kind === 'Satisfaction').map((t) => ({ id: t.id, label: t.name })),
//                 )}
//                 {selectMap(
//                   'feedbackTpl',
//                   'Feedback Template',
//                   EVALUATION_TEMPLATES.filter((t) => t.kind === 'Feedback').map((t) => ({ id: t.id, label: t.name })),
//                 )}
//                 {selectMap(
//                   'shortTermTpl',
//                   'Short Term Evaluation Template',
//                   EVALUATION_TEMPLATES.filter((t) => t.kind === 'Short Term Evaluation').map((t) => ({ id: t.id, label: t.name })),
//                 )}
//                 {selectMap(
//                   'longTermTpl',
//                   'Long Term Evaluation Template',
//                   EVALUATION_TEMPLATES.filter((t) => t.kind === 'Long Term Evaluation').map((t) => ({ id: t.id, label: t.name })),
//                 )}
//               </FieldGroup>
//             </SectionCard>

//             {/* 2. DOCUMENT MANAGER LINK */}
//             <SectionCard title="2. Document Manager: Category → Registration → Assignment → Topic Link" description="Automatically resolved from the selected Topic master.">
//               <FieldGroup className="grid gap-4 sm:grid-cols-2">
//                 <Field>
//                   <FieldLabel htmlFor={fid('docCat')}>Document Category</FieldLabel>
//                   <Input id={fid('docCat')} value={linkedDoc?.docCategory ?? 'Standard Operating Procedure'} readOnly />
//                 </Field>
//                 <Field>
//                   <FieldLabel htmlFor={fid('docReg')}>Document Registration</FieldLabel>
//                   <Input id={fid('docReg')} value={linkedDoc ? `${linkedDoc.id} v${linkedDoc.version} (${linkedDoc.registrationStatus})` : '—'} readOnly />
//                 </Field>
//                 <Field className="sm:col-span-2">
//                   <FieldLabel htmlFor={fid('docAssign')}>Documents Assignment & Link to Topic</FieldLabel>
//                   <Input id={fid('docAssign')} value={linkedDoc ? `${linkedDoc.title} → Linked to Topic [${selectedTopic?.name}]` : '—'} readOnly />
//                   <FieldDescription>Read-only. Controlled document bound to this Topic in Document Manager.</FieldDescription>
//                 </Field>
//               </FieldGroup>
//             </SectionCard>

//             {/* 3. USER GROUPS HIERARCHY */}
//             <SectionCard id="assignees" title="3. User Groups: Sub Group → Group → Job Responsibility → Department" description="Select Sub Group Assignment to populate target trainees for the Group Training Plan.">
//               <FieldGroup className="grid gap-4 sm:grid-cols-2">
//                 {selectMap(
//                   'subGroupId',
//                   'Sub Group',
//                   USER_SUB_GROUPS.map((sg) => ({ id: sg.id, label: `${sg.subGroupName} (${sg.groupName})` })),
//                 )}
//                 <Field>
//                   <FieldLabel htmlFor={fid('groupName')}>Group</FieldLabel>
//                   <Input id={fid('groupName')} value={selectedSubGroup?.groupName ?? ''} readOnly />
//                 </Field>
//                 <Field>
//                   <FieldLabel htmlFor={fid('jobResp')}>Job Responsibility</FieldLabel>
//                   <Input id={fid('jobResp')} value={selectedSubGroup?.jobResponsibility ?? ''} readOnly />
//                 </Field>
//                 <Field data-invalid={err('department') || undefined}>
//                   <FieldLabel htmlFor={fid('department')}>Department *</FieldLabel>
//                   <SimpleSelect id={fid('department')} value={v.department} onChange={set('department')} options={TRAINING_DEPARTMENTS} placeholder="Select department" invalid={err('department')} />
//                 </Field>
//               </FieldGroup>

//               <div className="grid gap-6 border-t pt-4 sm:grid-cols-2">
//                 <fieldset className="flex flex-col gap-2">
//                   <legend className="mb-2 text-xs font-semibold text-muted-foreground">Sub Group Assignment (Groups)</legend>
//                   {USER_SUB_GROUPS.map((sg) => (
//                     <label key={sg.id} className="flex items-center gap-2 text-sm">
//                       <Checkbox
//                         checked={groups.includes(sg.groupName)}
//                         onCheckedChange={(c) => setGroups((l) => (c ? [...l, sg.groupName] : l.filter((x) => x !== sg.groupName)))}
//                       />
//                       {sg.subGroupName} · <span className="text-xs text-muted-foreground">{sg.groupName}</span>
//                     </label>
//                   ))}
//                 </fieldset>
//                 <fieldset className="flex flex-col gap-2">
//                   <legend className="mb-2 text-xs font-semibold text-muted-foreground">Sub Group Assignment (Employees)</legend>
//                   {employees.map((e) => (
//                     <label key={e.id} className="flex items-center gap-2 text-sm">
//                       <Checkbox checked={people.includes(e.id)} onCheckedChange={(c) => setPeople((l) => (c ? [...l, e.id] : l.filter((x) => x !== e.id)))} />
//                       <span className="flex flex-col leading-tight">
//                         {e.name}
//                         <span className="text-xs text-muted-foreground">
//                           {e.subGroup} · {e.department}
//                         </span>
//                       </span>
//                     </label>
//                   ))}
//                 </fieldset>
//               </div>
//               {noAssignees && <p className="text-sm text-destructive">Select at least one Sub Group or employee.</p>}
//             </SectionCard>

//             {/* 4. GROUP TRAINING PLAN -> COURSE SESSION & TRAINING SCHEDULE */}
//             <SectionCard title="4. Group Training Plan → Course Session & Training Schedule" description="Choose On-Line execution flow or Off-Line (Connector A) and publish schedule.">
//               <FieldGroup className="grid gap-4 sm:grid-cols-2">
//                 <Field data-invalid={err('sessionMode') || undefined}>
//                   <FieldLabel htmlFor={fid('sessionMode')}>Course Session Mode (On-Line / Off-Line) *</FieldLabel>
//                   <SimpleSelect id={fid('sessionMode')} value={v.sessionMode} onChange={set('sessionMode')} options={SESSION_MODES} placeholder="Select mode" invalid={err('sessionMode')} />
//                   <FieldDescription>
//                     {v.sessionMode === 'On-Line'
//                       ? 'On-Line: Batch Formation → Prepare Question Paper → Record Attendance → Respond & Evaluate → Certificate.'
//                       : 'Off-Line: Routes to Classroom / Practical Connector A workflow.'}
//                   </FieldDescription>
//                 </Field>
//                 <Field data-invalid={err('scheduleSlot') || undefined}>
//                   <FieldLabel htmlFor={fid('scheduleSlot')}>Training Schedule Slot *</FieldLabel>
//                   <Input id={fid('scheduleSlot')} value={v.scheduleSlot} onChange={(e) => set('scheduleSlot')(e.target.value)} placeholder="e.g. 25 Oct 2026 · 10:00–12:00 IST" />
//                   {err('scheduleSlot') && <FieldError>This field is required.</FieldError>}
//                 </Field>
//                 <Field data-invalid={err('assignedDate') || undefined}>
//                   <FieldLabel htmlFor={fid('assignedDate')}>Plan Start / Invitation Date *</FieldLabel>
//                   <Input id={fid('assignedDate')} type="date" value={v.assignedDate} onChange={(e) => set('assignedDate')(e.target.value)} />
//                 </Field>
//                 <Field data-invalid={err('dueDate') || dateError || undefined}>
//                   <FieldLabel htmlFor={fid('dueDate')}>Completion Due Date *</FieldLabel>
//                   <Input id={fid('dueDate')} type="date" value={v.dueDate} onChange={(e) => set('dueDate')(e.target.value)} />
//                   {dateError && <FieldError>Due date must be on or after start date.</FieldError>}
//                 </Field>
//               </FieldGroup>

//               <FieldGroup className="grid gap-4 pt-2">
//                 <label className="flex items-start gap-2 text-sm">
//                   <Checkbox checked={assessment} onCheckedChange={(c) => setAssessment(Boolean(c))} className="mt-0.5" />
//                   <span className="flex flex-col">
//                     Prepare Question Paper & Evaluate Answer Paper
//                     <span className="text-xs text-muted-foreground">Required for On-Line Certificate issuance; failed candidates move to Disqualified pool.</span>
//                   </span>
//                 </label>
//                 <Field>
//                   <FieldLabel htmlFor={fid('notes')}>Session Instructions / Notes</FieldLabel>
//                   <Textarea id={fid('notes')} rows={3} value={v.notes} onChange={(e) => set('notes')(e.target.value)} placeholder="Pre-requisites, venue instructions or batch notes" />
//                 </Field>
//               </FieldGroup>
//             </SectionCard>
//           </div>

//           <aside className="flex flex-col gap-4 lg:sticky lg:top-20 lg:self-start">
//             <SectionCard title="Group Training Plan Summary">
//               <dl className="flex flex-col gap-2 text-sm">
//                 <SummaryRow label="Course">{selectedCourse?.code ?? '—'}</SummaryRow>
//                 <SummaryRow label="Linked SOP">{linkedDoc ? `${linkedDoc.id} v${linkedDoc.version}` : '—'}</SummaryRow>
//                 <SummaryRow label="Trainer">{v.trainer || '—'}</SummaryRow>
//                 <SummaryRow label="Venue">{selectedVenue?.name ?? '—'}</SummaryRow>
//                 <SummaryRow label="Session Mode">{v.sessionMode || '—'}</SummaryRow>
//                 <SummaryRow label="Schedule">{v.scheduleSlot || '—'}</SummaryRow>
//                 <SummaryRow label="Sub Groups">{groups.length || '—'}</SummaryRow>
//                 <SummaryRow label="Invitees">{people.length || '—'}</SummaryRow>
//               </dl>
//               <p className="text-xs text-muted-foreground">
//                 Next step: Invitations sent → Accept (Batch Formation) or Reject (Skipped pool).
//               </p>
//             </SectionCard>
//             <div className="flex gap-2">
//               <Button type="button" variant="outline" className="flex-1" render={<Link href="/training" />} nativeButton={false}>
//                 Cancel
//               </Button>
//               <Button type="submit" className="flex-1">
//                 Publish Session & Invite
//               </Button>
//             </div>
//           </aside>
//         </div>
//       </form>
//     </>
//   )
// }

// function SummaryRow({ label, children }: { label: string; children: React.ReactNode }) {
//   return (
//     <div className="flex justify-between gap-3">
//       <dt className="text-muted-foreground">{label}</dt>
//       <dd className="text-right font-medium">{children}</dd>
//     </div>
//   )
// }


'use client'

import { Suspense, useId, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import { Clock, FileUp, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { SimpleSelect } from '@/components/ilcp/simple-select'
import { SectionCard, TrainingSubnav } from '@/components/ilcp/training/training-shared'
import {
  COURSE_CATEGORIES,
  COURSE_MASTERS,
  COURSE_SUBJECTS,
  COURSE_TOPICS,
  EVALUATION_TEMPLATES,
  QUESTION_BANK,
  SESSION_MODES,
  TRAINERS,
  TRAINING_DEPARTMENTS,
  TRAINING_SOPS,
  TRAINING_VENUES,
  USER_SUB_GROUPS,
  addMyWorkTask,
  employees,
  type Question,
} from '@/lib/training-data'

type Values = {
  categoryId: string
  subjectId: string
  topicId: string
  courseId: string
  trainer: string
  venueId: string
  sessionMode: string
  scheduleSlot: string
  assignedDate: string
  dueDate: string
  satisfactionTpl: string
  feedbackTpl: string
  shortTermTpl: string
  longTermTpl: string
  department: string
  subGroupId: string
  notes: string
}

const required: (keyof Values)[] = ['categoryId', 'subjectId', 'topicId', 'courseId', 'trainer', 'venueId', 'sessionMode', 'scheduleSlot', 'assignedDate', 'dueDate', 'department', 'subGroupId']

export function TrainingForm() {
  return (
    <Suspense fallback={null}>
      <TrainingFormInner />
    </Suspense>
  )
}

function TrainingFormInner() {
  const router = useRouter()
  const params = useSearchParams()
  const uid = useId()
  const fid = (k: string) => `${uid}-${k}`

  const uploadedDoc = params.get('doc') ?? ''
  const uploadedTitle = params.get('title') ?? ''
  const uploadedDept = params.get('dept') ?? ''

  const matchedTopic = COURSE_TOPICS.find((t) => t.linkedDocumentId.toLowerCase() === uploadedDoc.toLowerCase()) ?? COURSE_TOPICS[0]
  const matchedSubject = COURSE_SUBJECTS.find((s) => s.id === matchedTopic.subjectId) ?? COURSE_SUBJECTS[0]
  const matchedCourse = COURSE_MASTERS.find((c) => c.topicId === matchedTopic.id) ?? COURSE_MASTERS[0]
  const matchedDept =
    TRAINING_DEPARTMENTS.find((d) => uploadedDept.toLowerCase().includes(d.toLowerCase())) ?? 'Quality Assurance'
  const matchedSubGroup = USER_SUB_GROUPS.find((sg) => sg.department === matchedDept) ?? USER_SUB_GROUPS[0]

  const [v, setV] = useState<Values>({
    categoryId: matchedSubject.categoryId,
    subjectId: matchedSubject.id,
    topicId: matchedTopic.id,
    courseId: matchedCourse.id,
    trainer: matchedCourse.trainer,
    venueId: matchedCourse.defaultVenueId,
    sessionMode: 'On-Line',
    scheduleSlot: '2026-10-25 10:00 IST',
    assignedDate: '2026-10-13',
    dueDate: '2026-10-30',
    satisfactionTpl: 'TPL-SAT-01',
    feedbackTpl: 'TPL-FDB-01',
    shortTermTpl: 'TPL-STE-01',
    longTermTpl: 'TPL-LTE-01',
    department: matchedDept,
    subGroupId: matchedSubGroup.id,
    notes: uploadedDoc ? `Uploaded from DMS: ${uploadedDoc}${uploadedTitle ? ` – ${uploadedTitle}` : ''}` : '',
  })

  const [groups, setGroups] = useState<string[]>([matchedSubGroup.groupName])
  const [people, setPeople] = useState<string[]>(matchedSubGroup.employeeIds)
  const [assessment, setAssessment] = useState(true)
  const [submitted, setSubmitted] = useState(false)

  // Section 5: SOP Reading Timer & Google Form–style Questionnaire
  const [timerMinutes, setTimerMinutes] = useState('0')
  const [timerSeconds, setTimerSeconds] = useState('20')
  const [formFileName, setFormFileName] = useState('')
  const [questions, setQuestions] = useState<Question[]>(() =>
    QUESTION_BANK[uploadedDoc] ?? [
      {
        id: 'qf-1',
        prompt: `Have you reviewed the scope and responsibilities defined in ${uploadedDoc || 'this SOP'}?`,
        options: ['Yes, fully reviewed', 'Only the summary', 'Not applicable', 'Pending manager review'],
        answer: 0,
      },
      {
        id: 'qf-2',
        prompt: 'What must you do if a step in the SOP cannot be executed as written?',
        options: ['Skip the step', 'Record and raise a deviation to QA', 'Proceed without logging', 'Modify the SOP manually'],
        answer: 1,
      },
    ],
  )

  const set = (k: keyof Values) => (value: string) => {
    setV((prev) => {
      const next = { ...prev, [k]: value }
      if (k === 'categoryId') {
        const firstSub = COURSE_SUBJECTS.find((s) => s.categoryId === value)
        next.subjectId = firstSub?.id ?? ''
        const firstTop = COURSE_TOPICS.find((t) => t.subjectId === next.subjectId)
        next.topicId = firstTop?.id ?? ''
        const firstCrs = COURSE_MASTERS.find((c) => c.topicId === next.topicId)
        next.courseId = firstCrs?.id ?? ''
        if (firstCrs) next.trainer = firstCrs.trainer
      } else if (k === 'subjectId') {
        const firstTop = COURSE_TOPICS.find((t) => t.subjectId === value)
        next.topicId = firstTop?.id ?? ''
        const firstCrs = COURSE_MASTERS.find((c) => c.topicId === next.topicId)
        next.courseId = firstCrs?.id ?? ''
        if (firstCrs) next.trainer = firstCrs.trainer
      } else if (k === 'topicId') {
        const firstCrs = COURSE_MASTERS.find((c) => c.topicId === value)
        next.courseId = firstCrs?.id ?? ''
        if (firstCrs) next.trainer = firstCrs.trainer
      } else if (k === 'courseId') {
        const crs = COURSE_MASTERS.find((c) => c.id === value)
        if (crs) {
          next.trainer = crs.trainer
          next.venueId = crs.defaultVenueId
        }
      } else if (k === 'subGroupId') {
        const sg = USER_SUB_GROUPS.find((g) => g.id === value)
        if (sg) {
          next.department = sg.department
          setGroups([sg.groupName])
          setPeople(sg.employeeIds)
        }
      }
      return next
    })
  }

  const err = (k: keyof Values) => submitted && !v[k]
  const filteredSubjects = COURSE_SUBJECTS.filter((s) => !v.categoryId || s.categoryId === v.categoryId)
  const filteredTopics = COURSE_TOPICS.filter((t) => !v.subjectId || t.subjectId === v.subjectId)
  const filteredCourses = COURSE_MASTERS.filter((c) => !v.topicId || c.topicId === v.topicId)

  const selectedTopic = COURSE_TOPICS.find((t) => t.id === v.topicId)
  const linkedDoc = TRAINING_SOPS.find((d) => d.id === selectedTopic?.linkedDocumentId)
  const effectiveDocNumber = uploadedDoc || linkedDoc?.id || 'SOP-QA-042'
  const effectiveDocTitle = uploadedTitle || linkedDoc?.title || 'Controlled SOP'
  const selectedCourse = COURSE_MASTERS.find((c) => c.id === v.courseId)
  const selectedVenue = TRAINING_VENUES.find((vn) => vn.id === v.venueId)
  const selectedSubGroup = USER_SUB_GROUPS.find((sg) => sg.id === v.subGroupId)

  const dateError = submitted && !!v.dueDate && !!v.assignedDate && v.dueDate < v.assignedDate
  const noAssignees = submitted && groups.length === 0 && people.length === 0

  const addQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      { id: `qf-${Date.now()}`, prompt: '', options: ['Option A', 'Option B', 'Option C', 'Option D'], answer: 0 },
    ])
  }

  const updateQuestion = (idx: number, patch: Partial<Question>) => {
    setQuestions((prev) => prev.map((q, i) => (i === idx ? { ...q, ...patch } : q)))
  }

  const updateOption = (qIdx: number, oIdx: number, val: string) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === qIdx ? { ...q, options: q.options.map((o, j) => (j === oIdx ? val : o)) } : q)),
    )
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    if (required.some((k) => !v[k]) || (v.dueDate && v.dueDate < v.assignedDate) || (groups.length === 0 && people.length === 0)) {
      toast.error('Complete all required Masters, User Group, and Session fields.')
      return
    }
    const totalSeconds = Math.max(5, Number(timerMinutes || 0) * 60 + Number(timerSeconds || 0))
    const validQuestions = questions.filter((q) => q.prompt.trim().length > 0)
    const assignedNames = employees
      .filter((emp) => people.includes(emp.id))
      .map((emp) => emp.name)
      .join(', ')

    addMyWorkTask({
      id: `MW-TRN-${Date.now().toString().slice(-4)}`,
      trainingId: 'TRN-26-041',
      sopNumber: effectiveDocNumber,
      sopTitle: effectiveDocTitle,
      sopVersion: linkedDoc?.version ?? '1.0',
      department: v.department,
      assignedTo: assignedNames || groups.join(', '),
      assignedBy: v.trainer,
      dueDate: v.dueDate,
      readingTimerSeconds: totalSeconds,
      questions: validQuestions.length > 0 ? validQuestions : QUESTION_BANK['SOP-QA-042'],
      status: 'Pending',
    })

    toast.success(`Session published & assigned to ${v.department} employees in My Work`)
    router.push('/training?tab=my-work')
  }

  const selectMap = (k: keyof Values, label: string, items: { id: string; label: string }[], description?: string) => {
    const labelToId = Object.fromEntries(items.map((i) => [i.label, i.id]))
    const currentLabel = items.find((i) => i.id === v[k])?.label ?? ''
    return (
      <Field data-invalid={err(k) || undefined}>
        <FieldLabel htmlFor={fid(k)}>{label} *</FieldLabel>
        <SimpleSelect
          id={fid(k)}
          value={currentLabel}
          onChange={(lbl) => set(k)(labelToId[lbl] ?? '')}
          options={items.map((i) => i.label)}
          placeholder="Select"
          invalid={err(k)}
        />
        {description && <FieldDescription>{description}</FieldDescription>}
        {err(k) && <FieldError>This field is required.</FieldError>}
      </Field>
    )
  }

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Training management', href: '/training' }, { label: 'Group plan & masters' }]}
        eyebrow="Course Manager On-Line Flow"
        title="Group Training Plan & Course Session"
        description={
          uploadedDoc
            ? `Auto-filled from DMS upload (${uploadedDoc}). Configure SOP reading timer and questionnaire, then publish to employee My Work.`
            : 'Configure Masters, Document Manager link, User Groups, Course Session, and SOP Reading Timer & Questionnaire.'
        }
      />
      <TrainingSubnav />
      <form onSubmit={submit} noValidate className="flex flex-col gap-6">
        {uploadedDoc ? (
          <DemoNotice>
            Auto-filled from DMS Upload: <strong>{effectiveDocNumber}</strong> ({effectiveDocTitle}) for <strong>{v.department}</strong>.
          </DemoNotice>
        ) : (
          <DemoNotice>Course Manager On-Line Flow preview. Publishing assigns training directly to department employees in My Work.</DemoNotice>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-6 lg:col-span-2">
            {/* 1. MASTERS HIERARCHY */}
            <SectionCard title="1. Masters: Category → Subject → Topic → Course → Trainer" description="Select cascading curriculum masters, venue, and evaluation templates.">
              <FieldGroup className="grid gap-4 sm:grid-cols-2">
                {selectMap('categoryId', 'Category', COURSE_CATEGORIES.map((c) => ({ id: c.id, label: c.name })))}
                {selectMap('subjectId', 'Subject', filteredSubjects.map((s) => ({ id: s.id, label: s.name })))}
                {selectMap('topicId', 'Topic', filteredTopics.map((t) => ({ id: t.id, label: t.name })))}
                {selectMap('courseId', 'Course', filteredCourses.map((c) => ({ id: c.id, label: `${c.code} · ${c.title}` })))}
                <Field data-invalid={err('trainer') || undefined}>
                  <FieldLabel htmlFor={fid('trainer')}>Trainer *</FieldLabel>
                  <SimpleSelect id={fid('trainer')} value={v.trainer} onChange={set('trainer')} options={TRAINERS} placeholder="Select trainer" invalid={err('trainer')} />
                  {err('trainer') && <FieldError>This field is required.</FieldError>}
                </Field>
                {selectMap('venueId', 'Training Venue', TRAINING_VENUES.map((vn) => ({ id: vn.id, label: `${vn.name} (${vn.location})` })))}
              </FieldGroup>

              <FieldGroup className="grid gap-4 border-t pt-4 sm:grid-cols-2">
                {selectMap('satisfactionTpl', 'Satisfaction Template', EVALUATION_TEMPLATES.filter((t) => t.kind === 'Satisfaction').map((t) => ({ id: t.id, label: t.name })))}
                {selectMap('feedbackTpl', 'Feedback Template', EVALUATION_TEMPLATES.filter((t) => t.kind === 'Feedback').map((t) => ({ id: t.id, label: t.name })))}
                {selectMap('shortTermTpl', 'Short Term Evaluation Template', EVALUATION_TEMPLATES.filter((t) => t.kind === 'Short Term Evaluation').map((t) => ({ id: t.id, label: t.name })))}
                {selectMap('longTermTpl', 'Long Term Evaluation Template', EVALUATION_TEMPLATES.filter((t) => t.kind === 'Long Term Evaluation').map((t) => ({ id: t.id, label: t.name })))}
              </FieldGroup>
            </SectionCard>

            {/* 2. DOCUMENT MANAGER LINK */}
            <SectionCard title="2. Document Manager: Category → Registration → Assignment → Topic Link" description="Auto-filled from uploaded DMS SOP or selected Topic master.">
              <FieldGroup className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor={fid('docCat')}>Document Category</FieldLabel>
                  <Input id={fid('docCat')} value={linkedDoc?.docCategory ?? 'Standard Operating Procedure'} readOnly />
                </Field>
                <Field>
                  <FieldLabel htmlFor={fid('docReg')}>Document Registration</FieldLabel>
                  <Input id={fid('docReg')} value={`${effectiveDocNumber} v${linkedDoc?.version ?? '1.0'} (Registered & Effective)`} readOnly />
                </Field>
                <Field className="sm:col-span-2">
                  <FieldLabel htmlFor={fid('docAssign')}>Documents Assignment & Link to Topic</FieldLabel>
                  <Input id={fid('docAssign')} value={`${effectiveDocTitle} → Linked to Topic [${selectedTopic?.name ?? 'SOP Training'}]`} readOnly />
                  <FieldDescription>Read-only. Auto-populated from DMS upload / Document Manager.</FieldDescription>
                </Field>
              </FieldGroup>
            </SectionCard>

            {/* 3. USER GROUPS HIERARCHY */}
            <SectionCard id="assignees" title="3. User Groups: Sub Group → Group → Job Responsibility → Department" description="Select Sub Group Assignment to populate target trainees for the Group Training Plan.">
              <FieldGroup className="grid gap-4 sm:grid-cols-2">
                {selectMap('subGroupId', 'Sub Group', USER_SUB_GROUPS.map((sg) => ({ id: sg.id, label: `${sg.subGroupName} (${sg.groupName})` })))}
                <Field>
                  <FieldLabel htmlFor={fid('groupName')}>Group</FieldLabel>
                  <Input id={fid('groupName')} value={selectedSubGroup?.groupName ?? ''} readOnly />
                </Field>
                <Field>
                  <FieldLabel htmlFor={fid('jobResp')}>Job Responsibility</FieldLabel>
                  <Input id={fid('jobResp')} value={selectedSubGroup?.jobResponsibility ?? ''} readOnly />
                </Field>
                <Field data-invalid={err('department') || undefined}>
                  <FieldLabel htmlFor={fid('department')}>Department *</FieldLabel>
                  <SimpleSelect id={fid('department')} value={v.department} onChange={set('department')} options={TRAINING_DEPARTMENTS} placeholder="Select department" invalid={err('department')} />
                </Field>
              </FieldGroup>

              <div className="grid gap-6 border-t pt-4 sm:grid-cols-2">
                <fieldset className="flex flex-col gap-2">
                  <legend className="mb-2 text-xs font-semibold text-muted-foreground">Sub Group Assignment (Groups)</legend>
                  {USER_SUB_GROUPS.map((sg) => (
                    <label key={sg.id} className="flex items-center gap-2 text-sm">
                      <Checkbox
                        checked={groups.includes(sg.groupName)}
                        onCheckedChange={(c) => setGroups((l) => (c ? [...l, sg.groupName] : l.filter((x) => x !== sg.groupName)))}
                      />
                      {sg.subGroupName} · <span className="text-xs text-muted-foreground">{sg.groupName}</span>
                    </label>
                  ))}
                </fieldset>
                <fieldset className="flex flex-col gap-2">
                  <legend className="mb-2 text-xs font-semibold text-muted-foreground">Sub Group Assignment (Employees)</legend>
                  {employees.map((e) => (
                    <label key={e.id} className="flex items-center gap-2 text-sm">
                      <Checkbox checked={people.includes(e.id)} onCheckedChange={(c) => setPeople((l) => (c ? [...l, e.id] : l.filter((x) => x !== e.id)))} />
                      <span className="flex flex-col leading-tight">
                        {e.name}
                        <span className="text-xs text-muted-foreground">
                          {e.subGroup} · {e.department}
                        </span>
                      </span>
                    </label>
                  ))}
                </fieldset>
              </div>
              {noAssignees && <p className="text-sm text-destructive">Select at least one Sub Group or employee.</p>}
            </SectionCard>

            {/* 4. GROUP TRAINING PLAN -> COURSE SESSION & TRAINING SCHEDULE */}
            <SectionCard title="4. Group Training Plan → Course Session & Training Schedule" description="Choose On-Line execution flow or Off-Line (Connector A) and publish schedule.">
              <FieldGroup className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={err('sessionMode') || undefined}>
                  <FieldLabel htmlFor={fid('sessionMode')}>Course Session Mode (On-Line / Off-Line) *</FieldLabel>
                  <SimpleSelect id={fid('sessionMode')} value={v.sessionMode} onChange={set('sessionMode')} options={SESSION_MODES} placeholder="Select mode" invalid={err('sessionMode')} />
                </Field>
                <Field data-invalid={err('scheduleSlot') || undefined}>
                  <FieldLabel htmlFor={fid('scheduleSlot')}>Training Schedule Slot *</FieldLabel>
                  <Input id={fid('scheduleSlot')} value={v.scheduleSlot} onChange={(e) => set('scheduleSlot')(e.target.value)} placeholder="e.g. 25 Oct 2026 · 10:00–12:00 IST" />
                  {err('scheduleSlot') && <FieldError>This field is required.</FieldError>}
                </Field>
                <Field data-invalid={err('assignedDate') || undefined}>
                  <FieldLabel htmlFor={fid('assignedDate')}>Plan Start / Invitation Date *</FieldLabel>
                  <Input id={fid('assignedDate')} type="date" value={v.assignedDate} onChange={(e) => set('assignedDate')(e.target.value)} />
                </Field>
                <Field data-invalid={err('dueDate') || dateError || undefined}>
                  <FieldLabel htmlFor={fid('dueDate')}>Completion Due Date *</FieldLabel>
                  <Input id={fid('dueDate')} type="date" value={v.dueDate} onChange={(e) => set('dueDate')(e.target.value)} />
                  {dateError && <FieldError>Due date must be on or after start date.</FieldError>}
                </Field>
              </FieldGroup>

              <FieldGroup className="grid gap-4 pt-2">
                <label className="flex items-start gap-2 text-sm">
                  <Checkbox checked={assessment} onCheckedChange={(c) => setAssessment(Boolean(c))} className="mt-0.5" />
                  <span className="flex flex-col">
                    Auto-Evaluate Questionnaire (&gt; 80% for Certificate)
                    <span className="text-xs text-muted-foreground">System automatically evaluates submitted answers and issues Training Certificate Card if score &gt; 80%.</span>
                  </span>
                </label>
                <Field>
                  <FieldLabel htmlFor={fid('notes')}>Session Instructions / Notes</FieldLabel>
                  <Textarea id={fid('notes')} rows={2} value={v.notes} onChange={(e) => set('notes')(e.target.value)} placeholder="Pre-requisites, venue instructions or batch notes" />
                </Field>
              </FieldGroup>
            </SectionCard>

            {/* 5. SOP READING TIMER & QUESTIONNAIRE (GOOGLE FORM STYLE) */}
            <SectionCard
              title="5. SOP Reading Timer & Questionnaire (Google Form)"
              description="Set mandatory SOP reading timer before questionnaire unlocks, and upload or build multiple-choice questions."
            >
              <FieldGroup className="grid gap-4 sm:grid-cols-3">
                <Field>
                  <FieldLabel htmlFor={fid('timerMin')}>Reading Timer (Minutes)</FieldLabel>
                  <Input id={fid('timerMin')} type="number" min={0} max={120} value={timerMinutes} onChange={(e) => setTimerMinutes(e.target.value)} />
                </Field>
                <Field>
                  <FieldLabel htmlFor={fid('timerSec')}>Reading Timer (Seconds)</FieldLabel>
                  <Input id={fid('timerSec')} type="number" min={0} max={59} value={timerSeconds} onChange={(e) => setTimerSeconds(e.target.value)} />
                </Field>
                <Field>
                  <FieldLabel htmlFor={fid('qUpload')}>Upload Questionnaire (Optional)</FieldLabel>
                  <label
                    htmlFor={fid('qUpload')}
                    className="flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed bg-muted/40 px-3 text-xs font-medium hover:bg-accent"
                  >
                    <FileUp className="size-3.5" />
                    <span className="truncate">{formFileName || 'Upload Form / CSV / JSON'}</span>
                  </label>
                  <input
                    id={fid('qUpload')}
                    type="file"
                    accept=".json,.csv,.xlsx,.pdf,.docx"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) {
                        setFormFileName(f.name)
                        toast.success(`Questionnaire "${f.name}" attached`)
                      }
                    }}
                  />
                </Field>
              </FieldGroup>

              <div className="flex flex-col gap-4 border-t pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted-foreground">Questionnaire Builder ({questions.length} questions · Pass &gt; 80%)</span>
                  <Button type="button" size="sm" variant="outline" onClick={addQuestion}>
                    <Plus className="mr-1 size-3.5" />
                    Add Question
                  </Button>
                </div>

                {questions.map((q, qi) => (
                  <div key={q.id} className="flex flex-col gap-3 rounded-lg border bg-muted/20 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <Input
                        value={q.prompt}
                        onChange={(e) => updateQuestion(qi, { prompt: e.target.value })}
                        placeholder={`Question ${qi + 1}`}
                        className="font-medium"
                      />
                      {questions.length > 1 && (
                        <Button type="button" size="icon" variant="ghost" onClick={() => setQuestions((prev) => prev.filter((_, i) => i !== qi))} aria-label="Remove question">
                          <Trash2 className="size-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {q.options.map((opt, oi) => (
                        <div key={oi} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name={`ans-${q.id}`}
                            checked={q.answer === oi}
                            onChange={() => updateQuestion(qi, { answer: oi })}
                            className="size-4 accent-primary"
                            title="Mark as correct answer"
                          />
                          <Input value={opt} onChange={(e) => updateOption(qi, oi, e.target.value)} placeholder={`Option ${oi + 1}`} className="h-8 text-xs" />
                        </div>
                      ))}
                    </div>
                    <span className="text-[11px] text-muted-foreground">Select the radio button next to the correct answer for automatic system evaluation.</span>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-20 lg:self-start">
            <SectionCard title="Group Training Plan Summary">
              <dl className="flex flex-col gap-2 text-sm">
                <SummaryRow label="Course">{selectedCourse?.code ?? '—'}</SummaryRow>
                <SummaryRow label="Linked SOP">{effectiveDocNumber}</SummaryRow>
                <SummaryRow label="Trainer">{v.trainer || '—'}</SummaryRow>
                <SummaryRow label="Venue">{selectedVenue?.name ?? '—'}</SummaryRow>
                <SummaryRow label="Department">{v.department || '—'}</SummaryRow>
                <SummaryRow label="Reading Timer">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3.5" /> {timerMinutes}m {timerSeconds}s
                  </span>
                </SummaryRow>
                <SummaryRow label="Questions">{questions.length}</SummaryRow>
                <SummaryRow label="Invitees">{people.length || '—'}</SummaryRow>
              </dl>
              <p className="text-xs text-muted-foreground">
                Publishing assigns this training to {v.department} employees in their Training My Work tab.
              </p>
            </SectionCard>
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="flex-1" render={<Link href="/training" />} nativeButton={false}>
                Cancel
              </Button>
              <Button type="submit" className="flex-1">
                Publish to My Work
              </Button>
            </div>
          </aside>
        </div>
      </form>
    </>
  )
}

function SummaryRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  )
}