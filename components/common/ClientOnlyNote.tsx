'use client'

import dynamic from 'next/dynamic'

export const NoteEditor = dynamic(() => import('./NoteEditor'), {
  ssr: false,
  loading: () => <div className="min-h-[200px]" />,
})

export const NoteRenderer = dynamic(() => import('./NoteRenderer'), {
  ssr: false,
})
