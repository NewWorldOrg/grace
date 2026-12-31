'use client'

import { ServiceProblem } from 'components/states/ServiceProblem'

const LABELS = {
  title: '申し訳ありません。サービスに問題が起きています',
  body: 'しばらくしてから、もう一度お試しください。',
  retry: 'もう一度読み込む',
}

export default function AppError({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-4xl items-center p-6">
      <ServiceProblem onRetry={retry} labels={LABELS} />
    </main>
  )
}
