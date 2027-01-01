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
import { useApiClient } from 'client/apiClient'
import { drugRepository } from 'repository/drugRepository'
import { NoteEditor } from 'components/common/ClientOnlyNote'
import {
  ERROR_SUMMARY_TITLE,
  describedBy,
  drugSchema,
  summaryOf,
  type DrugValues,
} from 'lib/forms'

const IDS = { drugName: 'drug-name', url: 'drug-url' }

interface DrugEditPageProps {
  drug: {
    id: number
    name: string
    url: string
    note: string | null
  }
}

export default function DrugEditPage({ drug }: DrugEditPageProps) {
  const router = useRouter()
  const apiClient = useApiClient()
  const noteJsonRef = useRef<string | null>(drug.note)
  const form = useForm<DrugValues>({
    resolver: zodResolver(drugSchema),
    defaultValues: { drugName: drug.name, url: drug.url },
    shouldFocusError: false,
  })
  const { errors, submitCount, isSubmitting } = form.formState

  const save = async (values: DrugValues) => {
    const success = await drugRepository
      .updateDrug(apiClient, drug.id, {
        ...values,
        note: noteJsonRef.current,
      })
      .catch(() => false)
    if (!success) {
      toast.error('薬を保存できませんでした', {
        description: 'もう一度お試しください。',
      })
    }
    if (success) {
      toast.success('薬を保存しました')
      router.replace(`/medication/drugs/${drug.id}`)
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
          { id: IDS.drugName, message: errors.drugName?.message },
          { id: IDS.url, message: errors.url?.message },
        ])}
      />
      <Card>
        <CardHeader>
          <CardTitle>基本情報</CardTitle>
        </CardHeader>
        <CardContent>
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
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>備考</CardTitle>
        </CardHeader>
        <CardContent>
          <NoteEditor
            data={drug.note}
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
