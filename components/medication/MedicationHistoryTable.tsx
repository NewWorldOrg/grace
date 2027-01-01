'use client'

import { formatNumber } from 'lib/format'
import { useRouter } from 'next/navigation'
import { FileText } from 'lucide-react'
import { type DataTableColumnDef } from 'components/common/DataTable'
import PaginatedTable from 'components/common/PaginatedTable'
import TableEmpty from 'components/common/TableEmpty'

interface MedicationRecord {
  id: string
  name: string
  amount: number
  takenAt: string
  hasNote?: boolean
}

const columns: DataTableColumnDef<MedicationRecord>[] = [
  {
    id: 'name',
    header: '薬名',
    cell: ({ row }) => (
      <span className="inline-flex items-center gap-1">
        {row.original.name || '-'}
        {row.original.hasNote && (
          <FileText className="size-3.5 text-muted-foreground" />
        )}
      </span>
    ),
  },
  {
    id: 'amount',
    header: '服薬量(mg)',
    cell: ({ row }) => `${formatNumber(row.original.amount, 'ja')}mg`,
  },
  {
    id: 'takenAt',
    header: '服薬日時',
    cell: ({ row }) => (
      <span className="whitespace-normal">{row.original.takenAt}</span>
    ),
  },
]

interface MedicationHistoryTableProps {
  items: MedicationRecord[]
  loading?: boolean
  currentPage: number
  lastPage: number
  perPage: number
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
}

export default function MedicationHistoryTable({
  items,
  loading,
  currentPage,
  lastPage,
  perPage,
  total,
  onPageChange,
  onPageSizeChange,
}: MedicationHistoryTableProps) {
  const router = useRouter()

  return (
    <PaginatedTable
      title="履歴一覧"
      columns={columns}
      items={items}
      trackBy="id"
      loading={loading}
      empty={<TableEmpty title="服薬履歴がありません" />}
      currentPage={currentPage}
      lastPage={lastPage}
      perPage={perPage}
      total={total}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      onRowClick={(item) => router.push(`/medication/history/${item.id}`)}
    />
  )
}
