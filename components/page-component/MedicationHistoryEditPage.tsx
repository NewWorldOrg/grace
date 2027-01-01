'use client'

import { useRef } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from 'components/ui/card'
import { Button } from 'components/ui/button'
import { ErrorSummary } from 'components/ui/error-summary'
import { Field, FieldError, FieldGroup, FieldLabel } from 'components/ui/field'
import { Input } from 'components/ui/input'
import { NumberField } from 'components/ui/number-field'
import { useApiClient } from 'client/apiClient'
import { medicationRepository } from 'repository/medicationRepository'
import { NoteEditor } from 'components/common/ClientOnlyNote'
import {
  ERROR_SUMMARY_TITLE,
  STEPPER_LABELS,
  describedBy,
  historySchema,
  summaryOf,
  type HistoryValues,
} from 'lib/forms'
import dayjs from 'dayjs'

const IDS = { medicationDate: 'taken-at', amount: 'amount' }

interface MedicationHistoryEditPageProps {
  history: {
    id: number
    drugName: string
    amount: number
    note: string | null
    medicationDate: string
  }
}

export default function MedicationHistoryEditPage({
  history,
}: MedicationHistoryEditPageProps) {
  const router = useRouter()
  const apiClient = useApiClient()
  const noteJsonRef = useRef<string | null>(history.note)
  const form = useForm<HistoryValues>({
    resolver: zodResolver(historySchema),
    defaultValues: {
      medicationDate: history.medicationDate.slice(0, 16),
      amount: history.amount,
    },
    shouldFocusError: false,
  })
  const { errors, submitCount, isSubmitting } = form.formState

  const save = async (values: HistoryValues) => {
    const success = await medicationRepository
      .updateMedicationHistory(apiClient, history.id, {
        amount: Number(values.amount),
        note: noteJsonRef.current,
        medicationDate: dayjs(values.medicationDate).format(
          'YYYY-MM-DD HH:mm:ss',
        ),
      })
      .catch(() => false)
    if (!success) {
      toast.error('服薬履歴を保存できませんでした', {
        description: 'もう一度お試しください。',
      })
    }
    if (success) {
      toast.success('服薬履歴を保存しました')
      router.replace(`/medication/history/${history.id}`)
      router.refresh()
    }
  }

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(event) => form.handleSubmit(save)(event)}
    >
      <ErrorSummary
        key={submitCount}
        title={ERROR_SUMMARY_TITLE}
        errors={summaryOf([
          { id: IDS.medicationDate, message: errors.medicationDate?.message },
          { id: IDS.amount, message: errors.amount?.message },
        ])}
      />
      <Card>
        <CardHeader>
          <CardTitle>基本情報</CardTitle>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="drug-name">薬名</FieldLabel>
              <Input id="drug-name" value={history.drugName} disabled />
            </Field>
            <Controller
              control={form.control}
              name="medicationDate"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={IDS.medicationDate}>服薬日時</FieldLabel>
                  <Input
                    {...field}
                    id={IDS.medicationDate}
                    aria-invalid={fieldState.invalid}
                    aria-describedby={describedBy(
                      fieldState.invalid && `${IDS.medicationDate}-error`,
                    )}
                    type="datetime-local"
                    autoFocus
                  />
                  <FieldError
                    id={`${IDS.medicationDate}-error`}
                    errors={[fieldState.error]}
                  />
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="amount"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={IDS.amount}>服薬量(mg)</FieldLabel>
                  <div className="max-w-40">
                    <NumberField
                      id={IDS.amount}
                      name={field.name}
                      inputRef={field.ref}
                      value={field.value}
                      onValueChange={field.onChange}
                      onBlur={field.onBlur}
                      min={0}
                      labels={STEPPER_LABELS}
                      aria-invalid={fieldState.invalid}
                      aria-describedby={describedBy(
                        fieldState.invalid && `${IDS.amount}-error`,
                      )}
                    />
                  </div>
                  <FieldError
                    id={`${IDS.amount}-error`}
                    errors={[fieldState.error]}
                  />
                </Field>
              )}
            />
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>備考</CardTitle>
        </CardHeader>
        <CardContent>
          <NoteEditor
            data={history.note}
            onChange={(json) => {
              noteJsonRef.current = json
            }}
          />
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          キャンセル
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? '保存中...' : '保存'}
        </Button>
      </div>
    </form>
  )
}
