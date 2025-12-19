/**
 * Button component configuration
 */
export interface ButtonProps {
  /** Button text content */
  text: string
  /** Button variant style */
  variant?: 'primary' | 'secondary' | 'danger'
  /** Disabled state */
  disabled?: boolean
  /** Click handler */
  onClick?: (event: MouseEvent) => void
  /** Additional CSS classes */
  className?: string
}

/**
 * Button component - Creates a styled button element
 *
 * @example
 * ```typescript
 * import { Button } from 'tsdown-template/components'
 *
 * const button = Button({
 *   text: 'Click me',
 *   variant: 'primary',
 *   onClick: () => console.log('Clicked!')
 * })
 *
 * document.body.appendChild(button)
 * ```
 */
export function Button(props: ButtonProps): HTMLButtonElement {
  const {
    text,
    variant = 'primary',
    disabled = false,
    onClick,
    className = '',
  } = props

  const button = document.createElement('button')
  button.textContent = text
  button.disabled = disabled

  // Apply variant classes
  const variantClass = `btn-${variant}`
  button.className = ['btn', variantClass, className]
    .filter(Boolean)
    .join(' ')

  // Attach event listener
  if (onClick) {
    button.addEventListener('click', onClick)
  }

  // Apply inline styles for demonstration
  Object.assign(button.style, getButtonStyles(variant, disabled))

  return button
}

/**
 * Get button styles based on variant
 */
function getButtonStyles(
  variant: ButtonProps['variant'],
  disabled: boolean
): Partial<CSSStyleDeclaration> {
  const baseStyles: Partial<CSSStyleDeclaration> = {
    padding: '0.5rem 1rem',
    borderRadius: '0.25rem',
    border: 'none',
    fontSize: '1rem',
    fontWeight: '500',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? '0.6' : '1',
    transition: 'all 0.2s ease-in-out',
  }

  const variantStyles: Record<string, Partial<CSSStyleDeclaration>> = {
    primary: {
      backgroundColor: '#3b82f6',
      color: '#ffffff',
    },
    secondary: {
      backgroundColor: '#6b7280',
      color: '#ffffff',
    },
    danger: {
      backgroundColor: '#ef4444',
      color: '#ffffff',
    },
  }

  return {
    ...baseStyles,
    ...(variant ? variantStyles[variant] : variantStyles.primary),
  }
}
