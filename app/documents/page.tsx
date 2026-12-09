import type { Metadata } from 'next'
import { DocumentList } from '@/components/ilcp/documents/document-list'

export const metadata: Metadata = { title: 'Document management' }

export default function Page() {
  return <DocumentList />
}
