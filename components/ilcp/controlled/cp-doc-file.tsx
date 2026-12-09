'use client'

import { useId, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Download, FilePlus2, FileText, Pencil, Save, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { saveDocFile, type CpRequest, type DocFileIteration } from '@/lib/controlled-process'
import { EsignModal, type EsignRequest } from '../qms/esign-modal'
import { fmtDateTime } from '../qms/qms-ui'
import { StatusBadge } from '../status-badge'

type Actor = Parameters<typeof saveDocFile>[2]

function templateBody(r: CpRequest) {
  const f = r.fields
  const title = f.docTitle || r.recordTitle || r.title
  return [
    title,
    `Document number: ${r.prepFields.docNumber || f.proposedNumber || 'TBD'}    Revision: ${r.version ?? 1}`,
    '',
    '1. Purpose',
    f.purpose || '[Describe the purpose of this document.]',
    '',
    '2. Scope',
    f.scope || '[Define what this document applies to.]',
    '',
    '3. Responsibilities',
    `Document owner: ${f.owner || '[Owner]'}`,
    '',
    '4. Definitions',
    '[List terms and abbreviations.]',
    '',
    '5. Procedure',
    '5.1 [First step]',
    '5.2 [Second step]',
    '',
    '6. References',
    f.relatedDocs || '[Related documents]',
    '',
    '7. Revision history',
    r.process === 'revPrep' ? `Revision ${r.version}: ${f.proposed || '[Describe changes]'}` : `Revision 1: New document`,
  ].join('\n')
}

async function downloadDocx(fileName: string, body: string) {
  const { Document, Packer, Paragraph, HeadingLevel } = await import('docx')
  const lines = body.split('\n')
  const doc = new Document({
    sections: [
      {
        children: lines.map((line, i) =>
          i === 0 ? new Paragraph({ text: line, heading: HeadingLevel.TITLE }) : /^\d+\.\s/.test(line) ? new Paragraph({ text: line, heading: HeadingLevel.HEADING_1 }) : new Paragraph({ text: line }),
        ),
      },
    ],
  })
  const blob = await Packer.toBlob(doc)
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName.endsWith('.docx') ? fileName : `${fileName}.docx`
  a.click()
  URL.revokeObjectURL(url)
}

export function DocFilePanel({ request: r, editable, actor }: { request: CpRequest; editable: boolean; actor: Actor }) {
  const files = r.files ?? []
  const current = files[files.length - 1]
  const [editing, setEditing] = useState(false)
  const [body, setBody] = useState(current?.body ?? '')
  const [note, setNote] = useState('')
  const [viewing, setViewing] = useState<DocFileIteration | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const ids = useId()
  const baseName = (r.prepFields.docNumber || r.recordId || r.id).replace(/[^\w.-]+/g, '_')
  const fileName = `${baseName}_rev${r.version ?? 1}_draft${files.length + 1}.docx`

  const [esign, setEsign] = useState<EsignRequest | null>(null)

  const save = (source: DocFileIteration['source'], text: string, name = fileName) => {
    if (!text.trim()) return toast.error('The document is empty.')
    setEsign({
      recordId: r.id,
      module: 'Document management',
      activity: `Save document draft iteration ${files.length + 1} (${source}) – ${name}`,
      reasons: ['Document draft saved', 'Document content prepared and verified'],
      confirmLabel: 'Sign and save',
      onSigned: (sig) => {
        saveDocFile(r.id, { fileName: name, source, body: text, note: [note.trim(), `e-signature ${sig.id}`].filter(Boolean).join(' · ') }, actor)
        setNote('')
        setEditing(false)
        toast.success(`Saved as draft iteration ${files.length + 1}`, { description: `Signed ${sig.id}` })
      },
    })
  }

  const upload = async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.docx')) return toast.error('Upload a Microsoft Word .docx file.')
    try {
      const mammoth = await import('mammoth')
      const { value } = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() })
      setBody(value)
      save('Uploaded .docx', value, file.name)
    } catch {
      toast.error('The file could not be read as a Word document.')
    }
  }

  const shown = viewing ?? current

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-muted-foreground">
        Word-compatible workflow: start from the template, upload an edited .docx, or edit the text here. Each save creates a draft iteration; drafts are not effective documents. Uploaded files are read as text for preview, so complex Word formatting is shown simplified.
      </p>

      {editable && (
        <div className="flex flex-wrap gap-2">
          {!files.length && (
            <Button size="sm" variant="outline" onClick={() => save('Template', templateBody(r))}>
              <FilePlus2 data-icon="inline-start" />
              Create from template
            </Button>
          )}
          <Button size="sm" variant="outline" onClick={() => inputRef.current?.click()}>
            <Upload data-icon="inline-start" />
            Upload .docx
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="sr-only"
            aria-label="Upload Word document"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) upload(f)
              e.target.value = ''
            }}
          />
          {current && !editing && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setBody(current.body)
                setViewing(null)
                setEditing(true)
              }}
            >
              <Pencil data-icon="inline-start" />
              Edit content
            </Button>
          )}
        </div>
      )}

      {editing ? (
        <div className="flex flex-col gap-3">
          <Field>
            <FieldLabel htmlFor={`${ids}-body`}>Document content</FieldLabel>
            <Textarea id={`${ids}-body`} rows={16} className="font-mono text-xs" value={body} onChange={(e) => setBody(e.target.value)} />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${ids}-note`}>Change note for this iteration</FieldLabel>
            <Input id={`${ids}-note`} value={note} onChange={(e) => setNote(e.target.value)} />
            <FieldDescription>For example: addressed reviewer comment on section 5.</FieldDescription>
          </Field>
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={() => save('In-app edit', body)}>
              <Save data-icon="inline-start" />
              Save as new draft iteration
            </Button>
          </div>
        </div>
      ) : shown ? (
        <div className="flex flex-col gap-2 rounded-md border">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-3 py-2">
            <div className="flex items-center gap-2 text-sm">
              <FileText className="size-4 text-muted-foreground" aria-hidden />
              <span className="font-medium">{shown.fileName}</span>
              <StatusBadge tone="neutral">Draft iteration {shown.iteration}</StatusBadge>
              {viewing && viewing.id !== current?.id && <StatusBadge tone="info">Previous iteration</StatusBadge>}
            </div>
            <Button size="sm" variant="ghost" onClick={() => downloadDocx(shown.fileName, shown.body)}>
              <Download data-icon="inline-start" />
              Download .docx
            </Button>
          </div>
          <pre className="max-h-80 overflow-auto px-4 pb-3 font-sans text-sm leading-relaxed whitespace-pre-wrap">{shown.body}</pre>
        </div>
      ) : (
        <p className="rounded-md border border-dashed p-4 text-center text-sm text-muted-foreground">No document file yet.</p>
      )}

      {files.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">Draft iteration history</span>
          <ul className="flex flex-col divide-y rounded-md border text-xs">
            {[...files].reverse().map((f) => (
              <li key={f.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                <span>
                  <span className="font-medium">Iteration {f.iteration}</span> · {f.source} · {f.by} · {fmtDateTime(f.at)}
                  {f.submittedAt && <span className="text-primary"> · submitted for review</span>}
                  {f.note && <span className="block text-muted-foreground">{f.note}</span>}
                </span>
                <Button size="sm" variant="ghost" onClick={() => setViewing(f)} aria-label={`Preview iteration ${f.iteration}`}>
                  Preview
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <EsignModal request={esign} onClose={() => setEsign(null)} />
    </div>
  )
}
