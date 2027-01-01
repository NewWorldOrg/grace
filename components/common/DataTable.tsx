'use client'

import type { CSSProperties, ReactNode } from 'react'
import {
  type ColumnDef,
  type RowData,
  flexRender,
  metaHelper,
  tableFeatures,
  useTable,
} from '@tanstack/react-table'
import { cn } from '@/lib/utils'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'components/ui/table'
import { Skeleton } from 'components/ui/skeleton'

export interface DataTableColumnMeta {
  sortingField?: string
  truncate?: boolean
  sticky?: 'left'
  minWidthPx?: number
  stickyOffsetPx?: number
}

const features = tableFeatures({
  columnMeta: metaHelper<DataTableColumnMeta>(),
})

export type DataTableColumnDef<TData extends RowData> = ColumnDef<
  typeof features,
  TData
>

interface DataTableProps<TData extends RowData> {
  columns: DataTableColumnDef<TData>[]
  data: TData[]
  trackBy?: keyof TData | ((row: TData) => string)
  loading?: boolean
  empty?: ReactNode
  onRowClick?: (row: TData) => void
  scrollAreaClassName?: string
}

const SKELETON_ROWS = Array.from({ length: 5 }, (_, index) => index)

function CellSkeleton() {
  return (
    <span
      aria-hidden="true"
      className="absolute inset-0 flex animate-appear-after-1s items-center bg-card px-2"
    >
      <Skeleton className="h-4 w-full max-w-32" />
    </span>
  )
}

export default function DataTable<TData extends RowData>({
  columns,
  data,
  trackBy,
  loading,
  empty,
  onRowClick,
  scrollAreaClassName = 'h-full overflow-auto',
}: DataTableProps<TData>) {
  const table = useTable({
    features,
    data,
    columns,
  })

  const getRowKey = (row: TData, index: number): string => {
    if (!trackBy) return String(index)
    if (typeof trackBy === 'function') return trackBy(row)
    return String(row[trackBy])
  }

  const colSpan = table.getAllLeafColumns().length

  const rows = table.getRowModel().rows

  return (
    <>
      <p role="status" className="sr-only">
        {loading ? '読み込み中' : ''}
      </p>
      <Table containerClassName={scrollAreaClassName} aria-busy={loading}>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const minWidthPx = header.column.columnDef.meta?.minWidthPx
                const isSticky = header.column.columnDef.meta?.sticky === 'left'
                return (
                  <TableHead
                    key={header.id}
                    className={cn(
                      'sticky top-0 bg-table-header',
                      isSticky ? 'left-0 z-30' : 'z-20',
                    )}
                    style={
                      minWidthPx ? { minWidth: `${minWidthPx}px` } : undefined
                    }
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {rows.length === 0 && loading ? (
            SKELETON_ROWS.map((index) => (
              <TableRow key={index}>
                {table.getAllLeafColumns().map((column) => (
                  <TableCell
                    key={column.id}
                    className="relative h-10"
                    style={
                      column.columnDef.meta?.minWidthPx
                        ? { minWidth: `${column.columnDef.meta.minWidthPx}px` }
                        : undefined
                    }
                  >
                    <CellSkeleton />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : rows.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={colSpan} className="p-0 whitespace-normal">
                <div className="sticky left-0 w-full max-w-dvw">{empty}</div>
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row, index) => (
              <TableRow
                key={getRowKey(row.original, index)}
                className={cn(onRowClick && 'cursor-pointer hover:bg-muted/50')}
                tabIndex={onRowClick ? 0 : undefined}
                role={onRowClick ? 'button' : undefined}
                onClick={
                  onRowClick
                    ? (e) => {
                        const target = e.target as HTMLElement
                        if (
                          target.closest(
                            'a, button, input, select, textarea, [data-slot="checkbox"]',
                          )
                        )
                          return
                        onRowClick(row.original)
                      }
                    : undefined
                }
                onKeyDown={
                  onRowClick
                    ? (e) => {
                        if (e.key !== 'Enter' && e.key !== ' ') return
                        const target = e.target as HTMLElement
                        if (
                          target.closest(
                            'a, button, input, select, textarea, [data-slot="checkbox"]',
                          )
                        )
                          return
                        e.preventDefault()
                        onRowClick(row.original)
                      }
                    : undefined
                }
              >
                {row.getAllCells().map((cell) => {
                  const minWidthPx = cell.column.columnDef.meta?.minWidthPx
                  const cellStyle: CSSProperties | undefined = minWidthPx
                    ? { minWidth: `${minWidthPx}px` }
                    : undefined
                  return (
                    <TableCell
                      key={cell.id}
                      className={cn(loading && 'relative')}
                      style={cellStyle}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                      {loading && <CellSkeleton />}
                    </TableCell>
                  )
                })}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </>
  )
}
