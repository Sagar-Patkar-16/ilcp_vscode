import { FlaskConical } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

export function DemoNotice({ children }: { children?: React.ReactNode }) {
  return (
    <Alert className="mb-6 border-info/25 bg-info/5">
      <FlaskConical />
      <AlertTitle>Demo records</AlertTitle>
      <AlertDescription>
        {children ?? 'Records shown here are fictional demo data. Changes apply to this browser session only and are not persisted; they reset on reload.'}
      </AlertDescription>
    </Alert>
  )
}
