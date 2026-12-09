import type { Metadata } from 'next'
import { WorkflowRouting } from '@/components/ilcp/workflows/workflow-routing'

export const metadata: Metadata = { title: 'Workflow routing' }

export default function Page() {
  return <WorkflowRouting />
}
