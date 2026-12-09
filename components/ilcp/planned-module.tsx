import { Check, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import type { WorkspaceModule } from '@/lib/navigation'
import { PageHeader, type Crumb } from './page-header'
import { ModuleStatusBadge } from './status-badge'

export function PlannedModule({ module, breadcrumbs }: { module: WorkspaceModule; breadcrumbs: Crumb[] }) {
  const Icon = module.icon
  return (
    <>
      <PageHeader
        breadcrumbs={breadcrumbs}
        eyebrow="Module"
        title={module.label}
        description={module.description}
        meta={<ModuleStatusBadge status="planned" />}
        actions={
          <>
            <span id="planned-action-note" className="sr-only">
              Record creation is not yet implemented for this module.
            </span>
            <Button disabled aria-describedby="planned-action-note">
              <Plus data-icon="inline-start" />
              New record
            </Button>
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <Empty className="border border-dashed bg-card py-14">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon />
            </EmptyMedia>
            <EmptyTitle>Not yet implemented</EmptyTitle>
            <EmptyDescription>
              The route, navigation and access point for {module.label.toLowerCase()} are in place. Records, workflows and business rules for this module have not been built, so no data is shown and actions are disabled.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <ModuleStatusBadge status="planned" />
          </EmptyContent>
        </Empty>
        <Card>
          <CardHeader>
            <CardTitle>Planned scope</CardTitle>
            <CardDescription>Capabilities targeted for this module. Subject to change.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2.5">
              {module.plannedScope.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <Check className="mt-0.5 size-4 shrink-0 text-ring" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
