'use client'

import { Button } from 'components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'components/ui/select'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from 'components/ui/card'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { type ReactNode } from 'react'
import { type RowData } from '@tanstack/react-table'
import DataTable, { type DataTableColumnDef } from 'components/common/DataTable'

const PAGE_SIZE_OPTIONS = [
  { value: '25', label: '25件' },
  { value: '50', label: '50件' },
  { value: '100', label: '100件' },
  { value: '200', label: '200件' },
]

interface PaginatedTableProps<T extends RowData> {
  title: string
  columns: DataTableColumnDef<T>[]
  items: T[]
  trackBy?: keyof T | ((item: T) => string)
  loading?: boolean
  loadingText?: string
  emptyText?: ReactNode
  currentPage: number
  lastPage: number
  perPage: number
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
  onRowClick?: (item: T) => void
}

export default function PaginatedTable<T extends RowData>({
  title,
  columns,
  items,
  trackBy,
  loading,
  loadingText,
  emptyText,
  currentPage,
  lastPage,
  perPage,
  total,
  onPageChange,
  onPageSizeChange,
  onRowClick,
}: PaginatedTableProps<T>) {
  return (
    <Card className="flex min-h-0 flex-1 flex-col">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="min-h-0 flex-1 p-0">
        <DataTable
          columns={columns}
          data={items}
          trackBy={trackBy}
          loading={loading}
          loadingText={loadingText}
          emptyText={emptyText}
          onRowClick={onRowClick}
          scrollAreaClassName="h-full overflow-auto"
        />
      </CardContent>
      <CardFooter className="justify-between border-t pt-4">
        <div className="text-sm text-muted-foreground">全 {total} 件</div>
        <div className="flex items-center gap-2">
          <Select
            items={PAGE_SIZE_OPTIONS}
            value={String(perPage)}
            onValueChange={(v) => onPageSizeChange(Number(v))}
          >
            <SelectTrigger size="sm" className="w-24">
              <SelectValue />
            </SelectTrigger>
            {/* footer 下端の Select なので上方向に開く */}
            <SelectContent side="top" align="end" alignItemWithTrigger={false}>
              {PAGE_SIZE_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="前のページ"
              disabled={currentPage <= 1}
              onClick={() => onPageChange(currentPage - 1)}
            >
              <ChevronLeft className="size-4" />
            </Button>
            <span className="px-2 text-sm">
              {currentPage} / {lastPage}
            </span>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="次のページ"
              disabled={currentPage >= lastPage}
              onClick={() => onPageChange(currentPage + 1)}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      </CardFooter>
    </Card>
  )
}
