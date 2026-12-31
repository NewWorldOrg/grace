import type { Meta, StoryObj } from '@storybook/react'
import AppError from '../../app/error'
import NotFound from '../../app/not-found'

const meta = {
  title: 'Components/States',
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const ServiceProblem: Story = {
  render: () => <AppError retry={() => undefined} />,
}

export const PageNotFound: Story = {
  render: () => <NotFound />,
}
