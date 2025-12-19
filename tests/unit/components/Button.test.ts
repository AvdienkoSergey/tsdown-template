import { describe, it, expect } from 'vitest'
import { Button } from '@components/Button'

describe('Button Component', () => {
  it('should create a button element', () => {
    const button = Button({ text: 'Click me' })
    expect(button.tagName).toBe('BUTTON')
    expect(button.textContent).toBe('Click me')
  })
})
