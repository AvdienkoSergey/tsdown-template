/**
 * tsdown-template - Modern npm library template
 *
 * A demonstration library built with tsdown featuring:
 * - UI components (Button, Card)
 * - Utility functions (debounce, formatDate)
 * - ESM-only format
 * - TypeScript declarations
 * - Tree-shakeable exports
 * - Import map support
 *
 * @packageDocumentation
 */

// Export all components
export * from './components'

// Export all utilities
export * from './utils'

// Export version info
export const VERSION = __VERSION__

// Export development flag
export const IS_DEV = __DEV__

// Type declarations for injected constants
declare const __VERSION__: string
declare const __DEV__: boolean
