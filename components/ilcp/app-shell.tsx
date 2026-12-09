'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { CommandSearch } from './command-search'
import { AccessGuard } from './role-gate'
import { RelatedRecords } from './related-records'
import { SidebarNav } from './sidebar-nav'
import { Topbar } from './topbar'

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen((open) => !open)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <TooltipProvider>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-primary-foreground">
        Skip to content
      </a>
      <div className="flex min-h-svh">
        <aside aria-label="Primary navigation" className={cn('sticky top-0 hidden h-svh shrink-0 border-r transition-[width] duration-200 lg:block', collapsed ? 'w-[68px]' : 'w-64')}>
          <SidebarNav collapsed={collapsed} onToggleCollapse={() => setCollapsed((c) => !c)} />
        </aside>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent side="left" className="w-72 gap-0 p-0" showCloseButton={false}>
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <SidebarNav collapsed={false} onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar onOpenMenu={() => setMobileOpen(true)} onOpenSearch={() => setSearchOpen(true)} />
          <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8">
            <AccessGuard>
              {children}
              <RelatedRecords />
            </AccessGuard>
          </main>
          <footer className="border-t px-4 py-4 text-xs text-muted-foreground sm:px-6 lg:px-8">
            ILCP foundation build · Demo data only · Role permissions are simulated · Authentication, e-signatures and persistence are planned.
          </footer>
        </div>
      </div>
      <CommandSearch open={searchOpen} onOpenChange={setSearchOpen} />
      <Toaster position="bottom-right" />
    </TooltipProvider>
  )
}
