'use client'

import { useState } from 'react'
import { EsignModal, type EsignRequest } from '@/components/ilcp/qms/esign-modal'

/** Render `modal` outside any <form>: React bubbles submit events through portals. */
export function useSampleEsign() {
  const [request, setRequest] = useState<EsignRequest | null>(null)
  const modal = <EsignModal request={request} onClose={() => setRequest(null)} />
  return { sign: setRequest, modal }
}
