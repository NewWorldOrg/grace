'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from 'components/ui/card'
import { Button } from 'components/ui/button'
import { ErrorSummary } from 'components/ui/error-summary'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from 'components/ui/field'
import { Input } from 'components/ui/input'
import { useApiClient } from 'client/apiClient'
import { userRepository } from 'repository/userRepository'
import {
  ERROR_SUMMARY_TITLE,
  describedBy,
  setupSchema,
  summaryOf,
  type SetupValues,
} from 'lib/forms'

const NAME_ID = 'name'

export default function SetupForm({ email }: { email?: string }) {
  const router = useRouter()
  const apiClient = useApiClient()
  const form = useForm<SetupValues>({
    resolver: zodResolver(setupSchema),
    defaultValues: { name: '' },
    shouldFocusError: false,
  })
  const { errors, submitCount, isSubmitting } = form.formState

  const save = async (values: SetupValues) => {
    const registered = await userRepository
      .registerUser(apiClient, values.name)
      .catch(() => null)
    if (!registered) {
      toast.error('登録できませんでした', {
        description: 'もう一度お試しください。',
      })
      return
    }
    router.push('/dashboard')
  }

  return (
    <div className="pt-16">
      <div className="mx-auto max-w-md px-4">
        <div className="flex flex-col gap-5">
          <div className="text-center">
            <h1 className="text-2xl font-bold">Grace</h1>
            <p className="text-sm text-muted-foreground mt-1">
              はじめに、あなたのプロフィールを設定しましょう
            </p>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>プロフィール設定</CardTitle>
            </CardHeader>
            <CardContent>
              <form noValidate onSubmit={form.handleSubmit(save)}>
                <div className="flex flex-col gap-5">
                  <ErrorSummary
                    key={submitCount}
                    title={ERROR_SUMMARY_TITLE}
                    errors={summaryOf([
                      { id: NAME_ID, message: errors.name?.message },
                    ])}
                  />
                  {email && (
                    <div>
                      <dt className="text-sm text-muted-foreground">
                        メールアドレス
                      </dt>
                      <dd className="text-sm mt-1">{email}</dd>
                    </div>
                  )}
                  <Controller
                    control={form.control}
                    name="name"
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={NAME_ID}>表示名</FieldLabel>
                        <Input
                          {...field}
                          id={NAME_ID}
                          aria-invalid={fieldState.invalid}
                          aria-describedby={describedBy(
                            `${NAME_ID}-hint`,
                            fieldState.invalid && `${NAME_ID}-error`,
                          )}
                          placeholder="例：太郎"
                          disabled={isSubmitting}
                          autoFocus
                        />
                        <FieldDescription id={`${NAME_ID}-hint`}>
                          アプリ内で使用される名前です
                        </FieldDescription>
                        <FieldError
                          id={`${NAME_ID}-error`}
                          errors={[fieldState.error]}
                        />
                      </Field>
                    )}
                  />
                  <div className="flex justify-end">
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? 'はじめる...' : 'はじめる'}
                    </Button>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
