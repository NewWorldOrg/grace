'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from 'components/ui/dialog'
import { Button } from 'components/ui/button'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from 'components/ui/combobox'
import { ErrorSummary } from 'components/ui/error-summary'
import { Field, FieldError, FieldLabel } from 'components/ui/field'
import { NumberField } from 'components/ui/number-field'
import { X, Plus } from 'lucide-react'
import { useApiClient } from 'client/apiClient'
import { medicationRepository } from 'repository/medicationRepository'
import {
  ERROR_SUMMARY_TITLE,
  RECORD_ROWS_MAX,
  STEPPER_LABELS,
  describedBy,
  recordSchema,
  summaryOf,
  type RecordValues,
} from 'lib/forms'

interface Drug {
  id: string
  name: string
}

interface CreateMedicationHistoryModalProps {
  visible: boolean
  onDismiss: () => void
  onCreated: () => void
  drugs: Drug[]
}

const EMPTY_ROW = { drugId: '', amount: null }

const ROW_COLUMNS = 'gap-x-3 sm:grid-cols-[1.75rem_1fr_9rem_2rem]'

const drugFieldId = (index: number) => `record-${index}-drug`
const amountFieldId = (index: number) => `record-${index}-amount`

export default function CreateMedicationHistoryModal({
  visible,
  onDismiss,
  onCreated,
  drugs,
}: CreateMedicationHistoryModalProps) {
  const apiClient = useApiClient()
  const form = useForm<RecordValues>({
    resolver: zodResolver(recordSchema),
    defaultValues: { entries: [EMPTY_ROW] },
    shouldFocusError: false,
  })
  const rows = useFieldArray({ control: form.control, name: 'entries' })
  const { errors, submitCount, isSubmitting } = form.formState
  const count = rows.fields.length

  const dismiss = () => {
    form.reset()
    onDismiss()
  }

  const save = async (values: RecordValues) => {
    const now = new Date().toISOString()
    for (const [index, entry] of values.entries.entries()) {
      const success = await medicationRepository.createMedicationHistory(
        apiClient,
        {
          drugId: Number(entry.drugId),
          amount: Number(entry.amount),
          medicationDate: now,
        },
      )
      if (!success) {
        rows.remove([...Array(index).keys()])
        toast.error('服薬を記録できませんでした', {
          description: 'もう一度お試しください。',
        })
        return
      }
    }
    toast.success('服薬を記録しました')
    form.reset()
    onCreated()
  }

  return (
    <Dialog open={visible} onOpenChange={(open) => !open && dismiss()}>
      <DialogContent className="max-w-2xl sm:max-w-2xl" closeLabel="閉じる">
        <form
          noValidate
          className="contents"
          onSubmit={form.handleSubmit(save)}
        >
          <DialogHeader>
            <DialogTitle>服薬を記録</DialogTitle>
          </DialogHeader>
          <ErrorSummary
            key={submitCount}
            title={ERROR_SUMMARY_TITLE}
            errors={summaryOf(
              rows.fields.flatMap((_, index) => [
                {
                  id: drugFieldId(index),
                  message: errors.entries?.[index]?.drugId?.message,
                },
                {
                  id: amountFieldId(index),
                  message: errors.entries?.[index]?.amount?.message,
                },
              ]),
            )}
          />
          <div className="flex flex-col gap-4">
            <div className={`hidden ${ROW_COLUMNS} sm:grid`}>
              <FieldLabel htmlFor={drugFieldId(0)} className="col-start-2">
                薬
              </FieldLabel>
              <FieldLabel htmlFor={amountFieldId(0)}>服薬量(mg)</FieldLabel>
            </div>

            {rows.fields.map((row, index) => {
              const rowErrors = errors.entries?.[index]
              return (
                <div
                  key={row.id}
                  className={`grid grid-cols-[1.75rem_1fr_2rem] items-start gap-y-2 ${ROW_COLUMNS}`}
                >
                  <div className="col-start-1 row-start-1 flex h-5 items-center justify-center text-sm font-semibold text-muted-foreground sm:h-8">
                    {index + 1}
                  </div>
                  <Controller
                    control={form.control}
                    name={`entries.${index}.drugId`}
                    render={({ field, fieldState }) => (
                      <Field
                        data-invalid={fieldState.invalid}
                        className="col-start-2 row-start-1 min-w-0"
                      >
                        <FieldLabel
                          htmlFor={drugFieldId(index)}
                          className="sm:hidden"
                        >
                          薬
                        </FieldLabel>
                        <Combobox
                          items={drugs}
                          value={
                            drugs.find((drug) => drug.id === field.value) ??
                            null
                          }
                          onValueChange={(drug: Drug | null) =>
                            field.onChange(drug?.id ?? '')
                          }
                          itemToStringLabel={(drug: Drug) => drug.name}
                          isItemEqualToValue={(a: Drug, b: Drug) =>
                            a.id === b.id
                          }
                        >
                          <ComboboxInput
                            id={drugFieldId(index)}
                            ref={field.ref}
                            onBlur={field.onBlur}
                            placeholder="薬を選択"
                            triggerLabel="選択肢を開く"
                            aria-label={`薬(${index + 1}行目)`}
                            aria-invalid={fieldState.invalid || undefined}
                            aria-describedby={describedBy(
                              fieldState.invalid &&
                                `${drugFieldId(index)}-error`,
                            )}
                          />
                          <ComboboxContent>
                            <ComboboxEmpty>見つかりませんでした</ComboboxEmpty>
                            <ComboboxList aria-label="薬">
                              {(drug: Drug) => (
                                <ComboboxItem key={drug.id} value={drug}>
                                  {drug.name}
                                </ComboboxItem>
                              )}
                            </ComboboxList>
                          </ComboboxContent>
                        </Combobox>
                      </Field>
                    )}
                  />
                  <Controller
                    control={form.control}
                    name={`entries.${index}.amount`}
                    render={({ field, fieldState }) => (
                      <Field
                        data-invalid={fieldState.invalid}
                        className="col-start-2 row-start-2 w-36 sm:col-start-3 sm:row-start-1"
                      >
                        <FieldLabel
                          htmlFor={amountFieldId(index)}
                          className="sm:hidden"
                        >
                          服薬量(mg)
                        </FieldLabel>
                        <NumberField
                          id={amountFieldId(index)}
                          name={field.name}
                          inputRef={field.ref}
                          value={field.value}
                          onValueChange={field.onChange}
                          onBlur={field.onBlur}
                          min={0}
                          labels={STEPPER_LABELS}
                          placeholder="mg"
                          aria-label={`服薬量(mg)(${index + 1}行目)`}
                          aria-invalid={fieldState.invalid}
                          aria-describedby={describedBy(
                            fieldState.invalid &&
                              `${amountFieldId(index)}-error`,
                          )}
                        />
                      </Field>
                    )}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="col-start-3 row-start-1 sm:col-start-4"
                    aria-label="この行を削除"
                    disabled={count <= 1}
                    onClick={() => rows.remove(index)}
                  >
                    <X className="size-4" />
                  </Button>
                  {rowErrors && (
                    <div className="col-span-2 col-start-2 row-start-3 flex flex-col gap-1 sm:col-span-3 sm:col-start-2 sm:row-start-2">
                      <FieldError
                        id={`${drugFieldId(index)}-error`}
                        errors={[rowErrors.drugId]}
                      />
                      <FieldError
                        id={`${amountFieldId(index)}-error`}
                        errors={[rowErrors.amount]}
                      />
                    </div>
                  )}
                </div>
              )
            })}

            {count < RECORD_ROWS_MAX && (
              <Button
                type="button"
                variant="ghost"
                className="self-start"
                onClick={() => rows.append(EMPTY_ROW)}
              >
                <Plus className="size-4" />
                追加（{count}/{RECORD_ROWS_MAX}）
              </Button>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={dismiss}>
              キャンセル
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? '記録中...'
                : count > 1
                  ? `${count}件を記録`
                  : '記録する'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
