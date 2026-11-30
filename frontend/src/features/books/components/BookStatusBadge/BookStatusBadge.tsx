import { Badge } from '@/components/ui/Badge/Badge'
import type { BookStatus } from '../../types'

const statusBadge: Record<BookStatus, { label: string; tone: 'success' | 'neutral' | 'danger' }> = {
  DISPONIVEL: { label: 'Disponível', tone: 'success' },
  EMPRESTADO: { label: 'Emprestado', tone: 'neutral' },
  EXTRAVIADO: { label: 'Extraviado', tone: 'danger' },
  INATIVO: { label: 'Inativo', tone: 'neutral' },
}

export function BookStatusBadge({ status }: { status: BookStatus }) {
  return <Badge tone={statusBadge[status].tone}>{statusBadge[status].label}</Badge>
}
