import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { KpiCard } from './KpiCard'

describe('KpiCard Component', () => {
  it('should render title and value', () => {
    render(
      <KpiCard
        title="Total Routes"
        value="5"
        icon="📊"
        color="blue"
      />
    )
    
    expect(screen.getByText('Total Routes')).toBeInTheDocument()
    expect(screen.getByText('5')).toBeInTheDocument()
    expect(screen.getByText('📊')).toBeInTheDocument()
  })

  it('should render with subtitle when provided', () => {
    render(
      <KpiCard
        title="Compliance Rate"
        value="80%"
        subtitle="4 of 5 routes"
        icon="✅"
        color="green"
      />
    )
    
    expect(screen.getByText('Compliance Rate')).toBeInTheDocument()
    expect(screen.getByText('80%')).toBeInTheDocument()
    expect(screen.getByText('4 of 5 routes')).toBeInTheDocument()
  })

  it('should apply correct color classes', () => {
    const { container } = render(
      <KpiCard
        title="Test"
        value="100"
        icon="🔥"
        color="red"
      />
    )
    
    const card = container.firstChild as HTMLElement
    expect(card.className).toContain('border-red-200')
  })
})