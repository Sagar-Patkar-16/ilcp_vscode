'use client'

import { usePathname } from 'next/navigation'
import { useCallback, useSyncExternalStore } from 'react'
import { accessFor, DEFAULT_ROLE, PERSONAS, ROLE_NAMES, type Access, type RoleName } from '@/lib/roles'

const KEY = 'ilcp.demo-role'
const EVENT = 'ilcp:role-change'

function read(): RoleName {
  const stored = window.localStorage.getItem(KEY)
  return ROLE_NAMES.includes(stored as RoleName) ? (stored as RoleName) : DEFAULT_ROLE
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

/** Prototype role simulation. The selection is a UI preference only and grants no real access. */
export function useRole() {
  const role = useSyncExternalStore(subscribe, read, () => DEFAULT_ROLE)
  const setRole = useCallback((next: RoleName) => {
    window.localStorage.setItem(KEY, next)
    window.dispatchEvent(new Event(EVENT))
  }, [])
  return { role, persona: PERSONAS[role], setRole }
}

export function usePageAccess(): Access {
  const { role } = useRole()
  const pathname = usePathname()
  return accessFor(role, pathname)
}
