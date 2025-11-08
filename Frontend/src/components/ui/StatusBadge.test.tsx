import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { StatusBadge } from './StatusBadge'

describe('StatusBadge Component', () => {
  it('should render compliant status correctly', () => {
    render(<StatusBadge status="Compliant" />)
    
    expect(screen.getByText('Compliant')).toBeInTheDocument()
    expect(screen.getByText('✅')).toBeInTheDocument()
  })

  it('should render non-compliant status correctly', () => {
    render(<StatusBadge status="Non-Compliant" />)
    
    expect(screen.getByText('Non-Compliant')).toBeInTheDocument()
    expect(screen.getByText('❌')).toBeInTheDocument()
  })

  it('should render surplus status correctly', () => {
    render(<StatusBadge status="Surplus" />)
    
    expect(screen.getByText('Surplus')).toBeInTheDocument()
    expect(screen.getByText('📈')).toBeInTheDocument()
  })

  it('should render deficit status correctly', () => {
    render(<StatusBadge status="Deficit" />)
    
    expect(screen.getByText('Deficit')).toBeInTheDocument()
    expect(screen.getByText('📉')).toBeInTheDocument()
  })

  it('should apply correct styling classes', () => {
    const { container } = render(<StatusBadge status="Compliant" />)
    
    const badge = container.firstChild as HTMLElement
    expect(badge.className).toContain('bg-green-100')
    expect(badge.className).toContain('text-green-700')
  })
})