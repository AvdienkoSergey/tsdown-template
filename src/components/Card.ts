/**
 * Card component configuration
 */
export interface CardProps {
  /** Card title */
  title?: string
  /** Card content (HTML string or text) */
  content: string
  /** Footer content */
  footer?: string
  /** Additional CSS classes */
  className?: string
  /** Shadow depth */
  shadow?: 'none' | 'sm' | 'md' | 'lg'
}

/**
 * Card component - Creates a styled card container
 *
 * @example
 * ```typescript
 * import { Card } from 'tsdown-template/components'
 *
 * const card = Card({
 *   title: 'Welcome',
 *   content: 'This is a card component',
 *   footer: 'Card footer',
 *   shadow: 'md'
 * })
 *
 * document.body.appendChild(card)
 * ```
 */
export function Card(props: CardProps): HTMLDivElement {
  const {
    title,
    content,
    footer,
    className = '',
    shadow = 'md',
  } = props

  const card = document.createElement('div')
  card.className = ['card', `shadow-${shadow}`, className]
    .filter(Boolean)
    .join(' ')

  // Apply card styles
  Object.assign(card.style, getCardStyles(shadow))

  // Create title if provided
  if (title) {
    const titleEl = document.createElement('h3')
    titleEl.textContent = title
    titleEl.className = 'card-title'
    Object.assign(titleEl.style, {
      margin: '0 0 0.75rem 0',
      fontSize: '1.25rem',
      fontWeight: '600',
      color: '#1f2937',
    })
    card.appendChild(titleEl)
  }

  // Create content
  const contentEl = document.createElement('div')
  contentEl.className = 'card-content'
  contentEl.innerHTML = content
  Object.assign(contentEl.style, {
    color: '#4b5563',
    lineHeight: '1.5',
  })
  card.appendChild(contentEl)

  // Create footer if provided
  if (footer) {
    const footerEl = document.createElement('div')
    footerEl.textContent = footer
    footerEl.className = 'card-footer'
    Object.assign(footerEl.style, {
      marginTop: '0.75rem',
      paddingTop: '0.75rem',
      borderTop: '1px solid #e5e7eb',
      fontSize: '0.875rem',
      color: '#6b7280',
    })
    card.appendChild(footerEl)
  }

  return card
}

/**
 * Get card styles based on shadow depth
 */
function getCardStyles(shadow: CardProps['shadow']): Partial<CSSStyleDeclaration> {
  const shadowStyles: Record<string, string> = {
    none: 'none',
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  }

  const shadowValue: string = shadowStyles[shadow || 'md']!

  return {
    backgroundColor: '#ffffff',
    borderRadius: '0.5rem',
    padding: '1.5rem',
    boxShadow: shadowValue,
    transition: 'box-shadow 0.2s ease-in-out',
  }
}
