import type { Metadata } from 'next'
import { DocumentForm } from '@/components/ilcp/documents/document-form'

export const metadata: Metadata = { title: 'New controlled document' }

export default function Page() {
  return <DocumentForm />
}
