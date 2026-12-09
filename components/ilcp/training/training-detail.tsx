'use client'

import { useState } from 'react'
import { notFound } from 'next/navigation'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/ilcp/page-header'
import { DemoNotice } from '@/components/ilcp/demo-notice'
import { SimpleSelect } from '@/components/ilcp/simple-select'
import { AssigneeStatusBadge, AssigneeWorkflow, CompletionBadge, SectionCard } from '@/components/ilcp/training/training-shared'
import { AssessmentPanel, AssignmentPanel, MaterialPanel, ReviewPanel } from '@/components/ilcp/training/training-panels'
import { getEmployee, getTraining, trainingSummary } from '@/lib/training-data'

const TABS = ['assignment', 'material', 'assessment', 'review'] as const
type Tab = (typeof TABS)[number]

export function TrainingDetail({ id, initialTab, initialEmployee }: { id: string; initialTab?: string; initialEmployee?: string }) {
  const training = getTraining(id)
  if (!training) notFound()
  const fallback = training.assignees.find((a) => a.status !== 'Qualified') ?? training.assignees[0]
  const [employeeId, setEmployeeId] = useState(training.assignees.some((a) => a.employeeId === initialEmployee) ? initialEmployee! : fallback.employeeId)
  const [tab, setTab] = useState<Tab>((TABS as readonly string[]).includes(initialTab ?? '') ? (initialTab as Tab) : 'assignment')
  const assignee = training.assignees.find((a) => a.employeeId === employeeId)!
  const employee = getEmployee(employeeId)!
  const summary = trainingSummary(training)
  const nameOptions = training.assignees.map((a) => `${getEmployee(a.employeeId)!.name} (${a.employeeId})`)
  const currentOption = `${employee.name} (${employeeId})`

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Training management', href: '/training' }, { label: 'Training register', href: '/training/register' }, { label: training.id }]}
        eyebrow={`${training.id} · ${training.type}`}
        title={training.title}
        description={`${training.sop.id} v${training.sop.version} · ${training.department} · ${summary.completed}/${summary.total} qualified`}
        meta={<CompletionBadge status={summary.status} />}
      />
      <div className="flex flex-col gap-6">
        <DemoNotice>Static design preview. Signing, submitting and approving only show a confirmation; nothing is saved.</DemoNotice>

        <SectionCard
          title={
            <>
              Trainee: {employee.name} <AssigneeStatusBadge status={assignee.status} />
            </>
          }
          description={`${employee.role} · ${employee.department}`}
          action={
            <div className="w-64">
              <label htmlFor="trainee-select" className="sr-only">
                Select trainee
              </label>
              <SimpleSelect id="trainee-select" value={currentOption} options={nameOptions} placeholder="Select trainee" onChange={(v) => setEmployeeId(v.match(/\((.+)\)$/)?.[1] ?? employeeId)} />
            </div>
          }
        >
          <AssigneeWorkflow training={training} assignee={assignee} />
        </SectionCard>

        <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
          <TabsList className="w-full justify-start overflow-x-auto sm:w-auto">
            <TabsTrigger value="assignment">Assignment</TabsTrigger>
            <TabsTrigger value="material">Material & acknowledgement</TabsTrigger>
            <TabsTrigger value="assessment">Assessment</TabsTrigger>
            <TabsTrigger value="review">Completion review</TabsTrigger>
          </TabsList>
          <TabsContent value="assignment" className="pt-4">
            <AssignmentPanel
              training={training}
              onSelect={(eid, t) => {
                setEmployeeId(eid)
                setTab(t as Tab)
              }}
            />
          </TabsContent>
          <TabsContent value="material" className="pt-4">
            <MaterialPanel key={employeeId} training={training} assignee={assignee} />
          </TabsContent>
          <TabsContent value="assessment" className="pt-4">
            <AssessmentPanel key={employeeId} training={training} assignee={assignee} />
          </TabsContent>
          <TabsContent value="review" className="pt-4">
            <ReviewPanel key={employeeId} training={training} assignee={assignee} />
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}
