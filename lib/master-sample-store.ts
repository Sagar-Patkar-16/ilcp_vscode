'use client'

import { useRef, useSyncExternalStore } from 'react'
import { DEMO_TODAY } from '@/lib/format'
import type { Sample } from '@/lib/sample-data'
import { CURRENT_USER, buildRegisteredSample, initialMasterSamples, initialSampleMasters, type MasterSample } from '@/lib/master-sample-data'

export type Scenario = 'A' | 'B' | 'C'

interface State {
  scenario: Scenario
  masters: MasterSample[]
  registered: Sample[]
  sampleMasters: Record<string, { masterId: string; revision: number }>
}

const submitted = (m: MasterSample): MasterSample => ({ ...m, status: 'Submitted', submittedBy: CURRENT_USER, submittedAt: DEMO_TODAY })

function build(scenario: Scenario, registeredSample?: Sample): State {
  const masters = scenario === 'A' ? initialMasterSamples : initialMasterSamples.map((m) => (m.id === 'MS-26-001' ? submitted(m) : m))
  const state: State = { scenario, masters, registered: [], sampleMasters: { ...initialSampleMasters } }
  if (scenario === 'C' && registeredSample) {
    state.registered = [registeredSample]
    state.sampleMasters[registeredSample.id] = { masterId: 'MS-26-001', revision: 2 }
  }
  return state
}

const initialState = build('A')
let state = initialState
const listeners = new Set<() => void>()

function emit(next: State) {
  state = next
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

type Memo<T> = { source?: State; value?: T }

function memoized<T>(memo: Memo<T>, source: State, select: (s: State) => T): T {
  if (memo.source !== source) {
    memo.source = source
    memo.value = select(source)
  }
  return memo.value as T
}

// Selectors may derive new arrays; caching per state object keeps snapshots referentially stable.
export function useMasterStore<T>(select: (s: State) => T): T {
  const client = useRef<Memo<T>>({})
  const server = useRef<Memo<T>>({})
  return useSyncExternalStore(
    subscribe,
    () => memoized(client.current, state, select),
    () => memoized(server.current, initialState, select),
  )
}

export const submittedMasters = (s: State) => s.masters.filter((m) => m.status === 'Submitted')

function scenarioCSample() {
  const master = submitted(initialMasterSamples.find((m) => m.id === 'MS-26-001')!)
  return buildRegisteredSample(master, {
    id: 'SMP-26-0149',
    batchNumber: 'PCM500-26-0402',
    receivedFrom: 'Packing line 3 · Sunrise Healthcare order',
    quantity: 120,
    unit: 'tablets',
    storageCondition: 'Ambient (15–25 °C)',
    dueDate: '2026-10-18',
  })
}

export const masterStore = {
  get: () => state,
  setScenario(scenario: Scenario) {
    emit(build(scenario, scenario === 'C' ? scenarioCSample() : undefined))
  },
  createMaster(): string {
    const n = state.masters.length + 1
    const id = `MS-26-${String(n).padStart(3, '0')}`
    const draft: MasterSample = {
      id,
      name: '',
      revision: 1,
      productMaterial: '',
      sampleType: '',
      specificationId: '',
      groupId: '',
      businessAssociate: '',
      serviceProvider: 'None (in-house)',
      description: '',
      status: 'Draft',
      createdBy: CURRENT_USER,
      createdAt: DEMO_TODAY,
      requires: { worksheets: true, coa: true, commercial: false },
      testPlan: null,
      worksheetIds: [],
      coaTemplateId: '',
      commercial: { costingId: '', quotationNumber: '', poNumber: '', contact: '', currency: '', taxName: '' },
    }
    emit({ ...state, masters: [draft, ...state.masters] })
    return id
  },
  updateMaster(id: string, patch: Partial<MasterSample> | ((m: MasterSample) => Partial<MasterSample>)) {
    emit({
      ...state,
      masters: state.masters.map((m) => (m.id === id && m.status === 'Draft' ? { ...m, ...(typeof patch === 'function' ? patch(m) : patch) } : m)),
    })
  },
  submitMaster(id: string) {
    emit({ ...state, masters: state.masters.map((m) => (m.id === id ? submitted(m) : m)) })
  },
  reviseMaster(id: string) {
    emit({
      ...state,
      masters: state.masters.map((m) => (m.id === id ? { ...m, status: 'Draft', revision: m.revision + 1, submittedAt: undefined, submittedBy: undefined } : m)),
    })
  },
  registerSample(sample: Sample, master: MasterSample) {
    emit({
      ...state,
      scenario: 'C',
      registered: [sample, ...state.registered],
      sampleMasters: { ...state.sampleMasters, [sample.id]: { masterId: master.id, revision: master.revision } },
    })
  },
}

export function nextSampleId(s: State) {
  return `SMP-26-${String(149 + s.registered.length).padStart(4, '0')}`
}
