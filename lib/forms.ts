import { z } from 'zod'
import type { ErrorSummaryItem } from '@/components/ui/error-summary'

export const ERROR_SUMMARY_TITLE = '問題があります'

export const STEPPER_LABELS = { decrement: '減らす', increment: '増やす' }

function isWebUrl(value: string) {
  if (!URL.canParse(value)) return false
  return ['http:', 'https:'].includes(new URL(value).protocol)
}

const url = z
  .string()
  .trim()
  .refine((value) => value === '' || isWebUrl(value), {
    message: 'URLはhttps://example.comの形で入力してください',
  })

export const drugSchema = z.object({
  drugName: z.string().trim().min(1, { message: '薬名を入力してください' }),
  url,
})

export type DrugValues = z.infer<typeof drugSchema>

export const setupSchema = z.object({
  name: z.string().trim().min(1, { message: '表示名を入力してください' }),
})

export type SetupValues = z.infer<typeof setupSchema>

const amount = (label: string) =>
  z
    .number({ message: `${label}を入力してください` })
    .positive({ message: `${label}は0より大きい数で入力してください` })

export const historySchema = z.object({
  medicationDate: z.string().min(1, { message: '服薬日時を入力してください' }),
  amount: amount('服薬量').nullable().pipe(amount('服薬量')),
})

export type HistoryValues = z.input<typeof historySchema>

export const RECORD_ROWS_MAX = 10

export const recordSchema = z.object({
  entries: z
    .array(z.object({ drugId: z.string(), amount: z.number().nullable() }))
    .superRefine((rows, context) => {
      rows.forEach((row, index) => {
        const where = rows.length > 1 ? `${index + 1}行目の` : ''
        if (row.drugId === '') {
          context.addIssue({
            code: 'custom',
            path: [index, 'drugId'],
            message: `${where}薬を選択してください`,
          })
        }
        const checked = amount(`${where}服薬量`).safeParse(row.amount)
        if (!checked.success) {
          context.addIssue({
            code: 'custom',
            path: [index, 'amount'],
            message: checked.error.issues[0].message,
          })
        }
      })
    }),
})

export type RecordValues = z.infer<typeof recordSchema>

export function describedBy(...ids: (string | false | undefined)[]) {
  return ids.filter(Boolean).join(' ') || undefined
}

export function summaryOf(
  fields: { id: string; message: string | undefined }[],
): ErrorSummaryItem[] {
  return fields.flatMap(({ id, message }) =>
    message ? [{ fieldId: id, message }] : [],
  )
}
