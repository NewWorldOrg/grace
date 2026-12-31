import { Empty, EmptyHeader, EmptyTitle } from 'components/ui/empty'

export default function TableEmpty({ title }: { title: string }) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>{title}</EmptyTitle>
      </EmptyHeader>
    </Empty>
  )
}
