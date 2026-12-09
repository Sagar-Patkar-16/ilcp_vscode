'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Bell, ChevronDown, LogOut, MapPin, Menu, Search, Settings2, ShieldCheck, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { roleNotifications } from '@/lib/role-work'
import { canView, PERSONAS, ROLE_NAMES, ROLE_TONE, type RoleName } from '@/lib/roles'
import { useRole } from './role-store'
import { StatusBadge } from './status-badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Kbd } from '@/components/ui/kbd'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Separator } from '@/components/ui/separator'
import { CURRENT_USER } from '@/lib/demo-data'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useWorkspace } from './workspace-store'

function NotificationsMenu() {
  const router = useRouter()
  const { notifications: all, markNotificationRead, markAllNotificationsRead } = useWorkspace()
  const { role } = useRole()
  const notifications = [...roleNotifications(role), ...all.filter((n) => canView(role, n.href))]
  const unreadCount = notifications.filter((n) => !n.read).length
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="ghost" size="icon" className="relative" aria-label={`Notifications, ${unreadCount} unread`} />}>
        <Bell />
        {unreadCount > 0 && <span aria-hidden className="absolute right-1.5 top-1.5 size-2 rounded-full bg-destructive ring-2 ring-background" />}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 gap-0 p-0">
        <div className="flex items-center justify-between px-4 py-3">
          <p className="text-sm font-semibold">Notifications</p>
          <Button variant="link" size="xs" onClick={markAllNotificationsRead} disabled={unreadCount === 0}>
            Mark all read
          </Button>
        </div>
        <Separator />
        <ul className="flex max-h-80 flex-col overflow-y-auto">
          {notifications.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => {
                  markNotificationRead(n.id)
                  router.push(n.href)
                }}
                className="flex w-full gap-3 px-4 py-3 text-left outline-none hover:bg-muted focus-visible:bg-muted"
              >
                <span aria-hidden className={cn('mt-1.5 size-2 shrink-0 rounded-full', n.read ? 'bg-transparent' : 'bg-ring')} />
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className={cn('text-sm', !n.read && 'font-medium')}>
                    {n.title}
                    {!n.read && <span className="sr-only"> (unread)</span>}
                  </span>
                  <span className="text-xs text-muted-foreground">{n.body}</span>
                  <span className="text-[11px] text-muted-foreground">{formatDateTime(n.createdAt)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <Separator />
        <div className="p-2">
          <Button variant="ghost" size="sm" className="w-full" render={<Link href="/notifications" />} nativeButton={false}>
            View all notifications
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

function RoleRadioItems() {
  const { role, setRole } = useRole()
  const router = useRouter()
  return (
    <DropdownMenuRadioGroup
      value={role}
      onValueChange={(value) => {
        setRole(value as RoleName)
        toast.success(`Now viewing as ${PERSONAS[value as RoleName].name} · ${value}`)
        router.push('/')
      }}
    >
      {ROLE_NAMES.map((name) => (
        <DropdownMenuRadioItem key={name} value={name}>
          <span className="flex flex-col leading-tight">
            <span>{name}</span>
            <span className="text-[11px] text-muted-foreground">{PERSONAS[name].name}</span>
          </span>
        </DropdownMenuRadioItem>
      ))}
    </DropdownMenuRadioGroup>
  )
}

function RoleSwitcher() {
  const { role } = useRole()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" size="sm" className="gap-1.5" aria-label={`Active role: ${role}. Switch role`} />}>
        <ShieldCheck aria-hidden />
        <span className="hidden text-muted-foreground md:inline">Role:</span>
        <span className="font-medium">{role}</span>
        <ChevronDown className="text-muted-foreground" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <span className="block text-sm text-foreground">Switch role</span>
            <span className="block text-xs font-normal">Simulated permissions for prototype testing</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <RoleRadioItems />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function UserMenu() {
  const { persona } = useRole()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" className="h-9 gap-2 px-1.5 sm:pr-2.5" aria-label={`Account menu for ${persona.name}, ${persona.role}`} />}>
        <Avatar className="size-7">
          <AvatarFallback className="bg-primary text-xs text-primary-foreground">{persona.initials}</AvatarFallback>
        </Avatar>
        <span className="hidden flex-col items-start leading-tight sm:flex">
          <span className="text-xs font-medium">{persona.name}</span>
          <span className="text-[11px] text-muted-foreground">{persona.role}</span>
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <span className="block text-sm text-foreground">{persona.name}</span>
            <span className="block text-xs font-normal">
              {persona.title} · {persona.site}
            </span>
            <span className="mt-1.5 block">
              <StatusBadge tone={ROLE_TONE[persona.role]}>Active role: {persona.role}</StatusBadge>
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-xs">Switch role (simulated)</DropdownMenuLabel>
          <RoleRadioItems />
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link href="/profile" />}>
            <UserRound />
            My profile
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/sites" />}>
            <MapPin />
            Switch site
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/settings" />}>
            <Settings2 />
            Administration and settings
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem disabled>
            <LogOut />
            Sign out (authentication planned)
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function Topbar({ onOpenMenu, onOpenSearch }: { onOpenMenu: () => void; onOpenSearch: () => void }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b bg-background/90 px-4 backdrop-blur sm:gap-3 sm:px-6">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onOpenMenu} aria-label="Open navigation">
        <Menu />
      </Button>
      <button
        type="button"
        onClick={onOpenSearch}
        className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg border bg-card px-3 text-sm text-muted-foreground outline-none transition-colors hover:border-ring/50 focus-visible:ring-3 focus-visible:ring-ring/40 md:max-w-md"
        aria-label="Search modules, records and tasks"
      >
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="truncate">Search modules, records and tasks</span>
        <Kbd className="ml-auto hidden sm:inline-flex">⌘K</Kbd>
      </button>
      <div className="ml-auto flex items-center gap-1">
        <RoleSwitcher />
        <NotificationsMenu />
        <UserMenu />
      </div>
    </header>
  )
}
