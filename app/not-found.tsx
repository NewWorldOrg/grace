import type { Metadata } from 'next'
import { PageNotFound } from 'components/states/PageNotFound'

export const metadata: Metadata = { title: 'ページが見つかりません' }

const LABELS = {
  title: 'ページが見つかりません',
  typed: 'アドレスを入力した場合は、正しいかどうかを確かめてください。',
  pasted:
    'アドレスを貼り付けた場合は、全体をコピーできているかを確かめてください。',
  home: 'ダッシュボードへ移動',
}

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-4xl items-center p-6">
      <PageNotFound labels={LABELS} />
    </main>
  )
}
