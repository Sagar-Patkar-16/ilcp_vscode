import { Download, FileText, Paperclip, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { formatDate, formatFileSize } from '@/lib/format'
import type { Attachment } from '@/lib/types'

const STORAGE_NOTE = 'Controlled file storage is planned. Uploading and downloading files is not yet available.'

export function AttachmentList({ attachments }: { attachments: Attachment[] }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p id="attachment-storage-note" className="text-xs text-muted-foreground">
          {STORAGE_NOTE}
        </p>
        <Button variant="outline" size="sm" disabled aria-describedby="attachment-storage-note">
          <Upload data-icon="inline-start" />
          Upload file
        </Button>
      </div>
      {attachments.length === 0 ? (
        <Empty className="border border-dashed py-8">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Paperclip />
            </EmptyMedia>
            <EmptyTitle>No attachments</EmptyTitle>
            <EmptyDescription>Supporting evidence will appear here once file storage is connected.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="flex flex-col divide-y rounded-lg border">
          {attachments.map((file) => (
            <li key={file.id} className="flex items-center gap-3 p-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-md bg-secondary text-secondary-foreground">
                <FileText className="size-4" aria-hidden />
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium">{file.name}</span>
                <span className="text-xs text-muted-foreground">
                  {formatFileSize(file.sizeKb)} · {file.uploadedBy} · {formatDate(file.uploadedAt)}
                </span>
              </div>
              <Button variant="ghost" size="icon-sm" disabled aria-label={`Download ${file.name} (not yet available)`} aria-describedby="attachment-storage-note">
                <Download />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
