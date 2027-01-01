'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from 'components/ui/dialog'
import { Button } from 'components/ui/button'
import { ErrorSummary } from 'components/ui/error-summary'
import { Field, FieldError, FieldGroup, FieldLabel } from 'components/ui/field'
import { Input } from 'components/ui/input'
import { useApiClient } from 'client/apiClient'
import { drugRepository } from 'repository/drugRepository'
import {
  ERROR_SUMMARY_TITLE,
  describedBy,
  drugSchema,
  summaryOf,
  type DrugValues,
} from 'lib/forms'

interface CreateDrugModalProps {
  visible: boolean
  onDismiss: () => void
  onCreated: () => void
}

const IDS = { drugName: 'drug-name', url: 'drug-url' }

export default function CreateDrugModal({
  visible,
  onDismiss,
  onCreated,
}: CreateDrugModalProps) {
  const apiClient = useApiClient()
  const form = useForm<DrugValues>({
    resolver: zodResolver(drugSchema),
    defaultValues: { drugName: '', url: '' },
    shouldFocusError: false,
  })
  const { errors, submitCount, isSubmitting } = form.formState

  const dismiss = () => {
    form.reset()
    onDismiss()
  }

  const save = async (values: DrugValues) => {
    const success = await drugRepository.createDrug(apiClient, values)
    if (!success) {
      toast.error('薬を登録できませんでした', {
        description: 'もう一度お試しください。',
      })
      return
    }
    toast.success(`${values.drugName}を登録しました`)
    form.reset()
    onCreated()
  }

  return (
    <Dialog open={visible} onOpenChange={(open) => !open && dismiss()}>
      <DialogContent closeLabel="閉じる">
        <form
          noValidate
          className="contents"
          onSubmit={form.handleSubmit(save)}
        >
          <DialogHeader>
            <DialogTitle>薬を登録</DialogTitle>
          </DialogHeader>
          <ErrorSummary
            key={submitCount}
            title={ERROR_SUMMARY_TITLE}
            errors={summaryOf([
              { id: IDS.drugName, message: errors.drugName?.message },
              { id: IDS.url, message: errors.url?.message },
            ])}
          />
          <FieldGroup>
            <Controller
              control={form.control}
              name="drugName"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={IDS.drugName}>薬名</FieldLabel>
                  <Input
                    {...field}
                    id={IDS.drugName}
                    aria-invalid={fieldState.invalid}
                    aria-describedby={describedBy(
                      fieldState.invalid && `${IDS.drugName}-error`,
                    )}
                    placeholder="薬名を入力"
                    autoFocus
                  />
                  <FieldError
                    id={`${IDS.drugName}-error`}
                    errors={[fieldState.error]}
                  />
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="url"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={IDS.url}>
                    URL
                    <span className="font-normal text-muted-foreground">
                      (任意)
                    </span>
                  </FieldLabel>
                  <Input
                    {...field}
                    id={IDS.url}
                    aria-invalid={fieldState.invalid}
                    aria-describedby={describedBy(
                      fieldState.invalid && `${IDS.url}-error`,
                    )}
                    placeholder="https://..."
                    type="url"
                    spellCheck={false}
                  />
                  <FieldError
                    id={`${IDS.url}-error`}
                    errors={[fieldState.error]}
                  />
                </Field>
              )}
            />
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={dismiss}>
              キャンセル
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? '登録中...' : '登録する'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
