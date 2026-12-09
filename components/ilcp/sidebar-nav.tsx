'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { ChevronDown, PanelLeftClose, PanelLeftOpen, ShieldPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { dashboardModule, myWorkModule, pathInModules, standaloneModules, suites, type WorkspaceModule } from '@/lib/navigation'
import { canView } from '@/lib/roles'
import { useRole } from './role-store'
import { cn } from '@/lib/utils'

function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)
}

const itemClass =
  'group flex h-9 w-full items-center gap-3 rounded-md px-2.5 text-sm font-medium text-sidebar-foreground outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring aria-[current=page]:bg-sidebar-accent aria-[current=page]:text-sidebar-accent-foreground'

function SectionLabel({ collapsed, children }: { collapsed: boolean; children: string }) {
  if (collapsed) return <div className="my-2 h-px bg-sidebar-border" aria-hidden />
  return <p className="px-2.5 pb-1 pt-4 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{children}</p>
}

function NavLink({ module, collapsed, nested, exact, onNavigate }: { module: WorkspaceModule; collapsed: boolean; nested?: boolean; exact?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname()
  const Icon = module.icon
  const active = exact ? pathname === module.href : isActive(pathname, module.href)
  const planned = module.status === 'planned'

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger
          render={
            <Link href={module.href} aria-current={active ? 'page' : undefined} aria-label={`${module.label}${planned ? ' (planned)' : ''}`} className={cn(itemClass, 'justify-center px-0')} onClick={onNavigate} />
          }
        >
          <Icon className="size-4 shrink-0" aria-hidden />
        </TooltipTrigger>
        <TooltipContent side="right">
          {module.label}
          {planned ? ' · Planned' : ''}
        </TooltipContent>
      </Tooltip>
    )
  }

  return (
    <Link href={module.href} aria-current={active ? 'page' : undefined} className={cn(itemClass, nested && 'h-8 pl-9 text-[13px]')} onClick={onNavigate}>
      {!nested && <Icon className={cn('size-4 shrink-0', active ? 'text-sidebar-primary' : 'text-muted-foreground group-hover:text-sidebar-accent-foreground')} aria-hidden />}
      <span className="truncate">{module.label}</span>
      {planned && <span className="ml-auto text-[10px] font-normal uppercase tracking-wide text-muted-foreground">Planned</span>}
    </Link>
  )
}

export function SidebarNav({ collapsed, onToggleCollapse, onNavigate }: { collapsed: boolean; onToggleCollapse?: () => void; onNavigate?: () => void }) {
  const pathname = usePathname()
  const { role } = useRole()
  const [openOverride, setOpenOverride] = useState<Record<string, boolean>>({})

  return (
    <div className="flex h-full flex-col bg-sidebar">
      <div className={cn('flex h-16 shrink-0 items-center gap-2.5 border-b px-4', collapsed && 'justify-center px-0')}>
        <Link href="/" className="flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring" onClick={onNavigate} aria-label="ILCP workspace home">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <ShieldPlus className="size-4" aria-hidden />
          </span>
          {!collapsed && (
            <span className="flex flex-col leading-tight">
              <span className="text-sm font-semibold text-primary">ILCP</span>
              <span className="text-[11px] text-muted-foreground">Lab compliance platform</span>
            </span>
          )}
        </Link>
      </div>

      <ScrollArea className="min-h-0 flex-1">
        <nav aria-label="Modules" className="flex flex-col gap-0.5 p-3">
          {[dashboardModule, myWorkModule].map((m) => (
            <NavLink key={m.href} module={m} collapsed={collapsed} onNavigate={onNavigate} exact />
          ))}

          <SectionLabel collapsed={collapsed}>Modules</SectionLabel>
          {suites.map((suite) => {
            const modules = suite.modules.filter((m) => canView(role, m.href))
            if (modules.length === 0) return null
            const SuiteIcon = suite.icon
            const suiteActive = pathname.startsWith(suite.href) || pathInModules(pathname, modules)
            const open = openOverride[suite.slug] ?? suiteActive
            if (collapsed) {
              return (
                <Tooltip key={suite.slug}>
                  <TooltipTrigger
                    render={<Link href={suite.href} aria-current={suiteActive ? 'page' : undefined} aria-label={suite.fullLabel} className={cn(itemClass, 'justify-center px-0')} onClick={onNavigate} />}
                  >
                    <SuiteIcon className="size-4" aria-hidden />
                  </TooltipTrigger>
                  <TooltipContent side="right">{suite.fullLabel}</TooltipContent>
                </Tooltip>
              )
            }
            const childrenId = `nav-suite-${suite.slug}`
            const suiteLinks: WorkspaceModule[] = [
              { ...dashboardModule, slug: `${suite.slug}-dashboard`, label: 'Dashboard', href: suite.href },
              { ...myWorkModule, slug: `${suite.slug}-my-work`, label: 'My work', href: `${suite.href}/my-work` },
            ]
            return (
              <div key={suite.slug} className="flex flex-col gap-0.5">
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={childrenId}
                  onClick={() => setOpenOverride((s) => ({ ...s, [suite.slug]: !open }))}
                  className={cn(itemClass, suiteActive && 'text-sidebar-accent-foreground')}
                >
                  <SuiteIcon className={cn('size-4 shrink-0', suiteActive ? 'text-sidebar-primary' : 'text-muted-foreground')} aria-hidden />
                  <span className="truncate">{suite.label}</span>
                  <ChevronDown className={cn('ml-auto size-4 shrink-0 text-muted-foreground transition-transform', open && 'rotate-180')} aria-hidden />
                </button>
                {open && (
                  <div id={childrenId} className="ml-4 flex flex-col gap-0.5 border-l border-sidebar-border pl-1">
                    {suiteLinks.map((link) => (
                      <NavLink key={link.href} module={link} collapsed={false} nested exact onNavigate={onNavigate} />
                    ))}
                    {modules.map((child) => (
                      <NavLink key={child.href} module={child} collapsed={false} nested onNavigate={onNavigate} />
                    ))}
                  </div>
                )}
              </div>
            )
          })}

          <SectionLabel collapsed={collapsed}>Platform</SectionLabel>
          {standaloneModules
            .filter((m) => canView(role, m.href))
            .map((m) => (
              <NavLink key={m.href} module={m} collapsed={collapsed} onNavigate={onNavigate} />
            ))}
        </nav>
      </ScrollArea>

      {onToggleCollapse && (
        <div className={cn('border-t p-3', collapsed && 'flex justify-center')}>
          <Button variant="ghost" size={collapsed ? 'icon' : 'sm'} onClick={onToggleCollapse} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} className={cn(!collapsed && 'w-full justify-start')}>
            {collapsed ? <PanelLeftOpen /> : <PanelLeftClose data-icon="inline-start" />}
            {!collapsed && 'Collapse'}
          </Button>
        </div>
      )}
    </div>
  )
}
