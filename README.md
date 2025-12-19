# tsdown-template

Modern npm library template built with [tsdown](https://github.com/egoist/tsdown) featuring UI components and utilities optimized for browser environments.

## Features

- **ESM-only format** - Modern JavaScript modules
- **TypeScript declarations** - Full type safety
- **Tree-shakeable exports** - Import only what you need
- **Import map support** - Use directly from CDN
- **Optimized builds** - Minified production bundles
- **Comprehensive testing** - Vitest + Playwright
- **Browser-focused** - Built specifically for web applications

## Installation

```bash
npm install tsdown-template
```

```bash
yarn add tsdown-template
```

```bash
pnpm add tsdown-template
```

## Usage

### ESM Import

```typescript
// Import everything
import * as lib from 'tsdown-template'

// Import specific exports
import { Button, Card, debounce, formatDate } from 'tsdown-template'

// Import from subpaths (tree-shakeable)
import { Button } from 'tsdown-template/components'
import { debounce } from 'tsdown-template/utils'
```

### Using Import Maps

```html
<!DOCTYPE html>
<html>
<head>
  <script type="importmap">
  {
    "imports": {
      "tsdown-template": "https://unpkg.com/tsdown-template/dist/index.js",
      "tsdown-template/components": "https://unpkg.com/tsdown-template/dist/components/index.js",
      "tsdown-template/utils": "https://unpkg.com/tsdown-template/dist/utils/index.js"
    }
  }
  </script>
</head>
<body>
  <div id="app"></div>

  <script type="module">
    import { Button } from 'tsdown-template/components'

    const button = Button({
      text: 'Click me!',
      variant: 'primary',
      onClick: () => alert('Hello from CDN!')
    })

    document.getElementById('app').appendChild(button)
  </script>
</body>
</html>
```

### CDN Usage (with jsDelivr)

```html
<script type="module">
  import { Button, Card } from 'https://cdn.jsdelivr.net/npm/tsdown-template/dist/index.js'

  // Use components...
</script>
```

## API Documentation

### Components

#### Button

Creates a styled button element.

```typescript
import { Button } from 'tsdown-template/components'

const button = Button({
  text: 'Click me',
  variant: 'primary', // 'primary' | 'secondary' | 'danger'
  disabled: false,
  onClick: (event) => console.log('Clicked!'),
  className: 'my-custom-class'
})

document.body.appendChild(button)
```

**Props:**
- `text` (string, required) - Button text content
- `variant` ('primary' | 'secondary' | 'danger') - Button style variant
- `disabled` (boolean) - Disabled state
- `onClick` (function) - Click event handler
- `className` (string) - Additional CSS classes

---

#### Card

Creates a styled card container.

```typescript
import { Card } from 'tsdown-template/components'

const card = Card({
  title: 'Card Title',
  content: '<p>Card content goes here</p>',
  footer: 'Card footer',
  shadow: 'md', // 'none' | 'sm' | 'md' | 'lg'
  className: 'my-card'
})

document.body.appendChild(card)
```

**Props:**
- `title` (string) - Card title
- `content` (string, required) - Card content (HTML or text)
- `footer` (string) - Footer content
- `shadow` ('none' | 'sm' | 'md' | 'lg') - Shadow depth
- `className` (string) - Additional CSS classes

---

### Utilities

#### debounce

Delays function execution until after wait milliseconds have elapsed since the last invocation.

```typescript
import { debounce } from 'tsdown-template/utils'

const handleSearch = debounce((query: string) => {
  console.log('Searching for:', query)
}, 300)

// Call multiple times, only executes once after 300ms
input.addEventListener('input', (e) => {
  handleSearch(e.target.value)
})

// Cancel pending execution
handleSearch.cancel()

// Execute immediately
handleSearch.flush()
```

**Parameters:**
- `func` (function, required) - Function to debounce
- `wait` (number, required) - Delay in milliseconds
- `options` (object) - Additional options
  - `leading` (boolean) - Execute on leading edge
  - `maxWait` (number) - Maximum delay time

**Returns:** Debounced function with `cancel()` and `flush()` methods

---

#### formatDate

Format a date into a human-readable string.

```typescript
import { formatDate } from 'tsdown-template/utils'

// Basic formatting
formatDate(new Date())
// => "12/12/2025"

// With time
formatDate(new Date(), { includeTime: true })
// => "12/12/2025, 10:30:45 AM"

// Custom style
formatDate(new Date(), {
  dateStyle: 'long',
  timeStyle: 'short',
  includeTime: true,
  locale: 'en-US'
})
// => "December 12, 2025 at 10:30 AM"
```

**Parameters:**
- `date` (Date | number | string, required) - Date to format
- `options` (object) - Formatting options
  - `includeTime` (boolean) - Include time in output
  - `use12Hour` (boolean) - Use 12-hour format (default: true)
  - `locale` (string) - Locale for formatting (default: 'en-US')
  - `dateStyle` ('full' | 'long' | 'medium' | 'short') - Date style
  - `timeStyle` ('full' | 'long' | 'medium' | 'short') - Time style

---

#### formatRelativeTime

Format date as relative time (e.g., "2 hours ago", "in 3 days").

```typescript
import { formatRelativeTime } from 'tsdown-template/utils'

const pastDate = new Date(Date.now() - 2 * 60 * 60 * 1000)
formatRelativeTime(pastDate)
// => "2 hours ago"

const futureDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
formatRelativeTime(futureDate)
// => "in 3 days"
```

**Parameters:**
- `date` (Date | number | string, required) - Date to format
- `options` (object) - Formatting options
  - `locale` (string) - Locale for formatting (default: 'en-US')

---

## Development

### Setup

```bash
# Install dependencies
npm install

# Run type checking
npm run type-check
```

### Building

```bash
# Development build (with source maps, no minification)
npm run build:dev

# Production build (minified, optimized)
npm run build:prod

# Watch mode
npm run dev
```

### Testing

```bash
# Run unit tests
npm test

# Run unit tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run E2E tests
npm run test:e2e

# Run E2E tests with UI
npm run test:e2e:ui

# Run all tests
npm run test:all
```

### Project Structure

```
tsdown-template/
├── src/
│   ├── components/          # UI components
│   │   ├── Button.ts
│   │   ├── Card.ts
│   │   └── index.ts
│   ├── utils/              # Utility functions
│   │   ├── debounce.ts
│   │   ├── formatDate.ts
│   │   └── index.ts
│   └── index.ts            # Main entry point
├── tests/
│   ├── unit/               # Vitest unit tests
│   └── e2e/                # Playwright E2E tests
├── dist/                   # Build output
├── tsdown.config.ts        # tsdown configuration
├── tsconfig.json           # TypeScript configuration
├── vitest.config.ts        # Vitest configuration
└── playwright.config.ts    # Playwright configuration
```

## Build Configuration

The library uses tsdown with the following optimizations:

- **Platform:** Browser
- **Format:** ESM only
- **Target:** ES2020
- **Minification:** Enabled in production
- **Tree-shaking:** Always enabled
- **Source maps:** Development only
- **TypeScript declarations:** Always generated
- **File naming:** Stable (no hashes) for import map support

### Development vs Production

| Feature | Development | Production |
|---------|-------------|------------|
| Minification | No | Yes |
| Source maps | Yes | No |
| Keep names | Yes | No |
| Console/debugger | Kept | Dropped |
| Comments | Kept | Removed |

## Browser Support

Targets modern browsers with ES2020 support:

- Chrome 80+
- Edge 80+
- Firefox 74+
- Safari 13.1+

## License

MIT

## Contributing

Contributions welcome! Please read the contributing guidelines first.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Support

- [Documentation](https://github.com/yourusername/tsdown-template#readme)
- [Issue Tracker](https://github.com/yourusername/tsdown-template/issues)
- [Discussions](https://github.com/yourusername/tsdown-template/discussions)
