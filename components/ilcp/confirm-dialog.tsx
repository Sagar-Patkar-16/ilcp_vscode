'use client'

import { useId, useState } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'

const MIN_COMMENT = 10

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  destructive,
  commentLabel,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  confirmLabel: string
  destructive?: boolean
  commentLabel?: string
  onConfirm: (comment: string) => void
}) {
  const [comment, setComment] = useState('')
  const id = useId()
  const needsComment = Boolean(commentLabel)
  const valid = !needsComment || comment.trim().length >= MIN_COMMENT

  const handleOpenChange = (next: boolean) => {
    if (!next) setComment('')
    onOpenChange(next)
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {needsComment && (
          <Field>
            <FieldLabel htmlFor={id}>{commentLabel}</FieldLabel>
            <Textarea id={id} value={comment} onChange={(e) => setComment(e.target.value)} rows={3} aria-describedby={`${id}-hint`} />
            <FieldDescription id={`${id}-hint`}>Required. Minimum {MIN_COMMENT} characters; recorded in the audit trail.</FieldDescription>
          </Field>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant={destructive ? 'destructive' : 'default'}
            disabled={!valid}
            onClick={() => {
              onConfirm(comment.trim())
              handleOpenChange(false)
            }}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
