# UserConfig в tsdown - настольная книга эксперта

> Полное руководство по настройке tsdown с примерами для реальных проектов

---

## 📚 Содержание

1. [Базовые концепции](#базовые-концепции)
2. [Entry points - точки входа](#entry-points---точки-входа)
3. [Форматы вывода - Format](#форматы-вывода---format)
4. [Platform и Target](#platform-и-target)
5. [Оптимизация](#оптимизация)
6. [TypeScript декларации](#typescript-декларации)
7. [Продвинутые сценарии](#продвинутые-сценарии)
8. [Полный справочник опций](#полный-справочник-опций)

---

## Базовые концепции

### Что такое tsdown?

**tsdown** - это как конвейер на фабрике:
- **Вход:** Твой TypeScript код (много файлов)
- **Процесс:** Компиляция, оптимизация, упаковка
- **Выход:** Готовая библиотека (обычно в папке `dist/`)

**UserConfig** - это инструкция для этого конвейера.

---

## Entry points - точки входа

### 🎯 Что это вообще?

Entry point - это **входная дверь** в твою библиотеку. Отсюда tsdown начинает читать твой код и собирать всё, что нужно.

### 📖 Три способа указать entry

#### 1️⃣ Один файл (простейший случай)

```typescript
entry: 'src/index.ts'
```

**Use case:** Маленькая утилита, простая библиотека

**Пример:** Библиотека для валидации email

```typescript
// src/index.ts
export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function isGmail(email: string): boolean {
  return email.endsWith('@gmail.com')
}
```

**Результат:**
```
dist/
  └── index.js  // Всё в одном файле
```

**Пользователь импортирует:**
```typescript
import { validateEmail, isGmail } from 'my-email-lib'
```

---

#### 2️⃣ Массив файлов (несколько независимых библиотек в одном пакете)

```typescript
entry: ['src/index.ts', 'src/server.ts', 'src/client.ts']
```

**Use case:** Когда у тебя РАЗНЫЕ библиотеки в одном npm пакете

**Пример:** Библиотека для работы с WebSocket

```typescript
// src/index.ts - общие типы
export interface Message {
  type: string
  data: any
}

// src/server.ts - только для Node.js сервера
import { WebSocketServer } from 'ws'
export function createServer() { ... }

// src/client.ts - только для браузера
export function connectToServer(url: string) { ... }
```

**Результат:**
```
dist/
  ├── index.js   // Общие типы
  ├── server.js  // Для сервера
  └── client.js  // Для браузера
```

**Пользователь импортирует:**
```typescript
// В Node.js сервере
import { createServer } from 'my-ws-lib/server'

// В браузере
import { connectToServer } from 'my-ws-lib/client'
```

**⚠️ Проблема:** Имена файлов автоматические (server.js, client.js). Если переименуешь файлы - сломаешь импорты!

---

#### 3️⃣ Объект с именами (РЕКОМЕНДУЕТСЯ! ⭐)

```typescript
entry: {
  index: 'src/index.ts',
  components: 'src/components/index.ts',
  utils: 'src/utils/index.ts'
}
```

**Use case:** Большая библиотека с разными модулями (tree-shaking!)

**Пример:** UI библиотека

```typescript
// src/index.ts - всё сразу
export * from './components'
export * from './utils'

// src/components/index.ts - только компоненты
export { Button } from './Button'
export { Card } from './Card'
export { Modal } from './Modal'

// src/utils/index.ts - только утилиты
export { debounce } from './debounce'
export { formatDate } from './formatDate'
```

**Результат:**
```
dist/
  ├── index.js         // Всё вместе (100 KB)
  ├── components.js    // Только компоненты (60 KB)
  └── utils.js         // Только утилиты (40 KB)
```

**package.json:**
```json
{
  "exports": {
    ".": "./dist/index.js",
    "./components": "./dist/components.js",
    "./utils": "./dist/utils.js"
  }
}
```

**Пользователь импортирует:**
```typescript
// Вариант 1: Всё сразу (100 KB загрузится)
import { Button, debounce } from 'my-ui-lib'

// Вариант 2: Только компоненты (60 KB загрузится) 🎯
import { Button } from 'my-ui-lib/components'

// Вариант 3: Только утилиты (40 KB загрузится) 🎯
import { debounce } from 'my-ui-lib/utils'
```

**🎉 Выгода:** Пользователь загружает только то, что использует!

---

### 🔥 Реальные примеры использования множественных entry

#### Пример 1: Firebase SDK

```typescript
entry: {
  app: 'src/app/index.ts',          // Базовый модуль
  auth: 'src/auth/index.ts',        // Аутентификация
  firestore: 'src/firestore/index.ts', // База данных
  storage: 'src/storage/index.ts'   // Файловое хранилище
}
```

Пользователь:
```typescript
// Загружает только auth модуль (маленький размер)
import { signIn } from 'firebase/auth'
```

---

#### Пример 2: Lodash (если бы переписали на tsdown)

```typescript
entry: {
  index: 'src/index.ts',     // Всё
  array: 'src/array/index.ts',  // map, filter, reduce...
  string: 'src/string/index.ts', // trim, split, join...
  object: 'src/object/index.ts'  // keys, values, merge...
}
```

Пользователь:
```typescript
// Только работа с массивами
import { chunk, uniq } from 'lodash-es/array'
```

---

#### Пример 3: Твоя UI библиотека (твой случай!)

```typescript
entry: {
  index: 'src/index.ts',                  // Всё
  'components/index': 'src/components/index.ts', // Только UI
  'utils/index': 'src/utils/index.ts'           // Только утилиты
}
```

**Зачем слэш в ключе `'components/index'`?**

Потому что tsdown создаст:
```
dist/
  ├── index.js
  ├── components/
  │   └── index.js    // ← Красивый путь!
  └── utils/
      └── index.js
```

Вместо:
```
dist/
  ├── index.js
  ├── components-index.js  // ← Некрасиво
  └── utils-index.js
```

---

### 📊 Сравнение подходов

| Подход | Простота | Гибкость | Tree-shaking | Стабильность API |
|--------|----------|----------|--------------|------------------|
| Один файл | ⭐⭐⭐ | ⭐ | ❌ | ⭐⭐⭐ |
| Массив | ⭐⭐ | ⭐⭐ | ⚠️ | ⭐⭐ |
| Объект | ⭐⭐ | ⭐⭐⭐ | ✅ | ⭐⭐⭐ |

**Вывод:** Используй **объект с именами** для больших библиотек!

---

## Форматы вывода - Format

### 🎭 Что такое модульные форматы?

Это **диалекты JavaScript** для разных окружений. Как английский, испанский, французский - все языки, но говорят по-разному.

### 📦 Все форматы в tsdown

```typescript
format: 'es'      // Один формат
format: ['es', 'cjs', 'iife', 'umd']  // Несколько форматов
```

---

### 1️⃣ **ESM** (ES Modules) - `'es'`

**Синтаксис:**
```javascript
// Экспорт
export function foo() {}
export default bar

// Импорт
import { foo } from './module'
import bar from './module'
```

**Где работает:**
- ✅ Современные браузеры (Chrome 61+, Safari 11+, Firefox 60+)
- ✅ Node.js 12+ (с флагом `"type": "module"`)
- ✅ Bundlers (Webpack, Vite, Rollup)

**Особенности:**
- Статический анализ (tree-shaking работает идеально!)
- Асинхронная загрузка модулей
- Нельзя условно импортировать (`if` не работает)

**Use case:**
```typescript
// ✅ Современная библиотека для браузера
format: 'es'
platform: 'browser'
```

**Пример сгенерированного кода:**
```javascript
// dist/index.js
export function add(a, b) {
  return a + b
}
```

---

### 2️⃣ **CommonJS** (CJS) - `'cjs'`

**Синтаксис:**
```javascript
// Экспорт
exports.foo = function() {}
module.exports = bar

// Импорт
const { foo } = require('./module')
const bar = require('./module')
```

**Где работает:**
- ✅ Node.js (любая версия)
- ✅ Старые bundlers
- ❌ Браузеры (напрямую не работает)

**Особенности:**
- Синхронная загрузка
- Можно условно require-ить
- Tree-shaking работает хуже

**Use case:**
```typescript
// ✅ Библиотека для старых Node.js проектов
format: 'cjs'
platform: 'node'
```

**Пример сгенерированного кода:**
```javascript
// dist/index.cjs
function add(a, b) {
  return a + b
}
exports.add = add
```

---

### 3️⃣ **IIFE** (Immediately Invoked Function Expression) - `'iife'`

**Синтаксис:**
```javascript
var MyLib = (function() {
  // Код библиотеки
  return { foo: function() {} }
})()
```

**Где работает:**
- ✅ Браузеры (через `<script>` тег)
- ✅ Любая версия JavaScript

**Особенности:**
- Создает глобальную переменную
- Не нужен bundler
- Весь код выполняется сразу
- Нет tree-shaking

**Use case:**
```typescript
// ✅ Библиотека для подключения через CDN
format: 'iife'
platform: 'browser'
globalName: 'MyLib'  // window.MyLib
```

**Пример HTML:**
```html
<script src="https://cdn.com/mylib.js"></script>
<script>
  MyLib.add(2, 3)  // Работает!
</script>
```

**Пример сгенерированного кода:**
```javascript
// dist/index.global.js
var MyLib = (function() {
  'use strict'

  function add(a, b) {
    return a + b
  }

  return { add: add }
})()
```

---

### 4️⃣ **UMD** (Universal Module Definition) - `'umd'`

**Это КОМБО всех форматов!** UMD автоматически определяет окружение:

```javascript
(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    // AMD (RequireJS)
    define([], factory)
  } else if (typeof module === 'object' && module.exports) {
    // CommonJS (Node.js)
    module.exports = factory()
  } else {
    // Браузер (глобальная переменная)
    root.MyLib = factory()
  }
}(typeof self !== 'undefined' ? self : this, function () {
  // Твой код
  return { add: function(a, b) { return a + b } }
}))
```

**Где работает:**
- ✅ Везде (браузер, Node.js, AMD, CommonJS)

**Use case:**
```typescript
// ✅ Универсальная библиотека (jQuery, moment.js)
format: 'umd'
globalName: 'MyLib'
```

**⚠️ Минус:** Код на ~20% больше из-за обёртки

---

### 🎯 Сравнение форматов

| Формат | Размер | Tree-shaking | Браузер | Node.js | Bundler |
|--------|--------|--------------|---------|---------|---------|
| **ESM** | ⭐⭐⭐ | ✅ Отлично | Современные | 12+ | ✅ |
| **CJS** | ⭐⭐⭐ | ❌ Плохо | ❌ | ✅ | ⭐ |
| **IIFE** | ⭐⭐ | ❌ Нет | ✅ CDN | ❌ | ❌ |
| **UMD** | ⭐ (+20%) | ❌ Нет | ✅ CDN | ✅ | ⭐ |

---

### 🔥 Реальные сценарии

#### Сценарий 1: Современная браузерная библиотека

```typescript
export default defineConfig({
  entry: 'src/index.ts',
  format: ['es'],  // Только ESM
  platform: 'browser',
  target: 'es2020'
})
```

**Почему:**
- Современные браузеры поддерживают ESM
- Отличный tree-shaking
- Минимальный размер

**Пример:** React, Vue 3, твоя tsdown-template

---

#### Сценарий 2: Библиотека для Node.js

```typescript
export default defineConfig({
  entry: 'src/index.ts',
  format: ['es', 'cjs'],  // Оба формата!
  platform: 'node'
})
```

**Зачем оба:**
- `es` - для новых проектов (import)
- `cjs` - для старых проектов (require)

**package.json:**
```json
{
  "type": "module",
  "main": "./dist/index.cjs",  // Старый способ (require)
  "module": "./dist/index.js",  // Новый способ (import)
  "exports": {
    "import": "./dist/index.js",
    "require": "./dist/index.cjs"
  }
}
```

**Пример:** chalk, commander, axios

---

#### Сценарий 3: jQuery-style библиотека (для CDN)

```typescript
export default defineConfig({
  entry: 'src/index.ts',
  format: ['es', 'iife'],  // ESM + CDN версия
  platform: 'browser',
  globalName: 'MyLib'
})
```

**Использование:**

Вариант 1 (через npm):
```typescript
import { foo } from 'my-lib'
```

Вариант 2 (через CDN):
```html
<script src="https://cdn.com/my-lib.global.js"></script>
<script>
  MyLib.foo()
</script>
```

**Пример:** Chart.js, Swiper

---

#### Сценарий 4: Универсальная библиотека

```typescript
export default defineConfig({
  entry: 'src/index.ts',
  format: ['es', 'cjs', 'umd'],
  platform: 'neutral',  // Работает везде
  globalName: 'MyLib'
})
```

**Когда нужно:**
- Библиотека используется И в браузере И в Node.js
- Хочешь максимальную совместимость

**Минус:** 3 файла в dist/, больше размер пакета

**Пример:** lodash, moment.js, date-fns

---

### ❓ Можно ли работать с Protobuf?

**Короткий ответ:** Да, но нужна подготовка!

**Protobuf** - это бинарный формат данных, не JavaScript модуль. Вот как работать:

#### Шаг 1: Сгенерировать JS/TS из .proto

```bash
# Используй protoc компилятор
protoc --js_out=import_style=commonjs:. myfile.proto

# Или protobuf.js
pbjs -t static-module -w es6 myfile.proto -o myfile.js
pbts -o myfile.d.ts myfile.js
```

#### Шаг 2: Импортировать в свой код

```typescript
// src/index.ts
import { MyMessage } from './generated/myfile'

export function encodeMessage(data: any) {
  return MyMessage.encode(data).finish()
}

export function decodeMessage(buffer: Uint8Array) {
  return MyMessage.decode(buffer)
}
```

#### Шаг 3: Собрать через tsdown

```typescript
export default defineConfig({
  entry: 'src/index.ts',
  format: ['es', 'cjs'],
  platform: 'neutral',  // Работает везде

  // Если protobuf.js большой - вынеси в external
  external: ['protobufjs']
})
```

**Альтернатива:** Используй готовую библиотеку как [@bufbuild/protobuf](https://github.com/bufbuild/protobuf-es)

---

## Platform и Target

### 🌍 Platform - ГДЕ будет работать код

```typescript
platform: 'browser'  // Браузер
platform: 'node'     // Node.js
platform: 'neutral'  // Универсально
```

#### Различия:

| Опция | Браузер | Node.js | Что меняется |
|-------|---------|---------|--------------|
| **browser** | ✅ | ❌ | Использует `window`, `document`, fetch |
| **node** | ❌ | ✅ | Использует `process`, `fs`, `http` |
| **neutral** | ⚠️ | ⚠️ | Избегает API обоих (только чистый JS) |

**Пример browser:**
```typescript
// src/index.ts
export function getScreenWidth() {
  return window.innerWidth  // ✅ window доступен
}
```

**Пример node:**
```typescript
// src/index.ts
import fs from 'fs'

export function readFile(path: string) {
  return fs.readFileSync(path, 'utf-8')  // ✅ fs доступен
}
```

**Пример neutral:**
```typescript
// src/index.ts
export function add(a: number, b: number) {
  return a + b  // ✅ Чистая математика, работает везде
}
```

---

### 🎯 Target - ДЛЯ КАКОЙ версии JavaScript компилировать

```typescript
target: 'es2020'  // Современные браузеры
target: 'es2015'  // IE11+
target: 'esnext'  // Самое новое
```

#### Какие фичи доступны:

| Target | Год | Фичи | Браузеры |
|--------|-----|------|----------|
| **es5** | 2009 | `var`, `function` | IE9+ (очень старо) |
| **es2015** | 2015 | `let/const`, `class`, `=>` | IE11+ |
| **es2017** | 2017 | `async/await` | Chrome 55+, Safari 11+ |
| **es2020** | 2020 | `?.`, `??`, `BigInt` | Chrome 80+, Safari 13.1+ |
| **esnext** | Сейчас | Всё самое новое | Только новые браузеры |

**Пример кода:**

```typescript
// Твой код (ES2020)
const value = obj?.property ?? 'default'
```

**Target es2020:**
```javascript
const value = obj?.property ?? 'default'  // Оставлено как есть
```

**Target es2015:**
```javascript
const value = obj && obj.property !== undefined
  ? obj.property
  : 'default'  // Преобразовано в старый синтаксис
```

**Правило:** Чем старше target, тем **больше** размер кода!

---

## Оптимизация

### 🌳 Tree-shaking - удаление мертвого кода

```typescript
treeshake: true   // ✅ Включено (по умолчанию)
treeshake: false  // ❌ Отключено
```

**Что это:**
Удаляет код, который никто не использует.

**Пример:**

```typescript
// src/utils.ts
export function add(a, b) { return a + b }
export function multiply(a, b) { return a * b }  // Не используется!
export function divide(a, b) { return a / b }    // Не используется!
```

```typescript
// Пользователь импортирует
import { add } from 'my-lib/utils'
```

**С tree-shaking:**
```javascript
// dist/utils.js (маленький!)
export function add(a, b) { return a + b }
// multiply и divide УДАЛЕНЫ!
```

**Без tree-shaking:**
```javascript
// dist/utils.js (большой!)
export function add(a, b) { return a + b }
export function multiply(a, b) { return a * b }
export function divide(a, b) { return a / b }
```

**💡 Совет:** Всегда используй `treeshake: true` для библиотек!

---

### 🗜️ Minify - сжатие кода

```typescript
minify: false          // ✅ Для библиотек (РЕКОМЕНДУЕТСЯ!)
minify: true           // Сжать
minify: 'dce-only'     // Только удалить мертвый код
```

**Что делает:**

**Исходный код:**
```javascript
export function calculateTotalPrice(items) {
  let total = 0
  for (let i = 0; i < items.length; i++) {
    total = total + items[i].price
  }
  return total
}
```

**minify: false:**
```javascript
export function calculateTotalPrice(items) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    total = total + items[i].price;
  }
  return total;
}
```

**minify: true:**
```javascript
export function calculateTotalPrice(e){let t=0;for(let l=0;l<e.length;l++)t+=e[l].price;return t}
```

**Размер:** 200 байт → 98 байт (-50%)

---

#### ❓ Почему для библиотек лучше `minify: false`?

**Плохой подход:** Ты сжимаешь свою библиотеку

```
Твоя библиотека (minified) → 100 KB
+ Код пользователя (не minified) → 500 KB
+ React (не minified) → 300 KB
────────────────────────────────────
= 900 KB несжатого кода
↓ Пользователь запускает webpack build
= 450 KB сжатого (общее сжатие хуже!)
```

**Хороший подход:** Пользователь сжимает ВСЁ разом

```
Твоя библиотека (не minified) → 120 KB
+ Код пользователя (не minified) → 500 KB
+ React (не minified) → 300 KB
────────────────────────────────────
= 920 KB несжатого кода
↓ Пользователь запускает webpack build
= 380 KB сжатого (общее сжатие ЛУЧШЕ!)
```

**Почему:** Minifier может находить общие паттерны во ВСЁМ коде!

**Исключения (когда нужен minify: true):**
- CDN библиотека (пользователи грузят напрямую)
- IIFE формат для `<script>` тега

---

### 🗺️ Source Maps

```typescript
sourcemap: true   // Создать .map файлы
sourcemap: false  // Не создавать
```

**Что это:**
Файлы `.map` связывают сжатый код с исходным.

**Зачем:**

**Без source map:**
```
Ошибка в файле dist/index.js:1:2847
// Какая строка? Какая переменная? ХЗ!
```

**С source map:**
```
Ошибка в файле src/utils/debounce.ts:42:15
// Точно знаешь где искать!
```

**Рекомендация:**
```typescript
const isDev = process.env.NODE_ENV === 'development'

sourcemap: isDev  // true в dev, false в prod
```

---

### 🧹 Clean - чистка перед сборкой

```typescript
clean: true              // Удалить dist/
clean: false             // Не удалять
clean: ['dist', 'lib']   // Удалить несколько папок
```

**Зачем:**
Старые файлы из предыдущей сборки могут остаться и создать путаницу!

**Пример проблемы:**

День 1:
```typescript
entry: {
  index: 'src/index.ts',
  utils: 'src/utils.ts'
}
// Создано: dist/index.js, dist/utils.js
```

День 2 (удалил utils):
```typescript
entry: {
  index: 'src/index.ts'
  // utils удалён!
}
// Создано: dist/index.js
// dist/utils.js ОСТАЛСЯ! (мусор!)
```

**С clean: true:** старый `utils.js` удалится автоматически.

---

## TypeScript декларации

### 📘 DTS - файлы типов (.d.ts)

```typescript
dts: true   // Генерировать
dts: false  // Не генерировать
dts: {
  resolve: true  // Разрешать импорты типов
}
```

**Что это:**
Файлы `.d.ts` описывают типы твоей библиотеки для TypeScript.

**Пример:**

Твой код:
```typescript
// src/index.ts
export function add(a: number, b: number): number {
  return a + b
}
```

Сгенерированные файлы:
```typescript
// dist/index.js
export function add(a, b) {
  return a + b
}

// dist/index.d.ts
export declare function add(a: number, b: number): number
```

**Зачем:**
Пользователь видит автокомплит и типы в VS Code!

```typescript
import { add } from 'my-lib'

add(2, 3)      // ✅ OK
add('2', '3')  // ❌ Ошибка: Expected number, got string
```

---

### 🔗 resolve: true - зачем?

```typescript
dts: {
  resolve: true  // Разрешать импорты типов из других библиотек
}
```

**Пример:**

```typescript
// src/index.ts
import type { ReactNode } from 'react'

export interface ButtonProps {
  children: ReactNode  // Тип из React!
}
```

**Без resolve:**
```typescript
// dist/index.d.ts
import type { ReactNode } from 'react'  // ⚠️ Ссылка на node_modules/react

export interface ButtonProps {
  children: ReactNode  // Может не работать!
}
```

**С resolve: true:**
```typescript
// dist/index.d.ts
export interface ButtonProps {
  children: import("react").ReactNode  // ✅ Inline тип
}
```

**Вывод:** Используй `resolve: true` если импортируешь типы из других библиотек!

---

## Продвинутые сценарии

### 🎮 Сценарий 1: Монорепозиторий (workspace)

**Задача:** У тебя несколько пакетов в одном репозитории

```
my-monorepo/
  packages/
    ├── ui-components/
    │   └── tsdown.config.ts
    ├── utils/
    │   └── tsdown.config.ts
    └── api-client/
        └── tsdown.config.ts
```

**Конфиг:**
```typescript
// packages/ui-components/tsdown.config.ts
export default defineConfig({
  entry: 'src/index.ts',
  outDir: 'dist',

  // Не паковать другие пакеты монорепы!
  external: ['@my-monorepo/utils', '@my-monorepo/api-client']
})
```

---

### 🌐 Сценарий 2: Библиотека с полифилами

**Задача:** Поддержка старых браузеров

```typescript
export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'polyfills': 'src/polyfills.ts'  // Полифилы отдельно
  },
  format: ['es'],
  target: 'es2015',
  platform: 'browser'
})
```

**Использование:**
```html
<!-- Современные браузеры -->
<script type="module" src="dist/index.js"></script>

<!-- Старые браузеры -->
<script nomodule src="dist/polyfills.js"></script>
<script nomodule src="dist/index-legacy.js"></script>
```

---

### 🔌 Сценарий 3: Плагин-система

**Задача:** Библиотека с плагинами

```typescript
export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'plugins/markdown': 'src/plugins/markdown.ts',
    'plugins/highlight': 'src/plugins/highlight.ts',
    'plugins/emoji': 'src/plugins/emoji.ts'
  }
})
```

**package.json:**
```json
{
  "exports": {
    ".": "./dist/index.js",
    "./plugins/markdown": "./dist/plugins/markdown.js",
    "./plugins/highlight": "./dist/plugins/highlight.js",
    "./plugins/emoji": "./dist/plugins/emoji.js"
  }
}
```

**Использование:**
```typescript
import MyLib from 'my-lib'
import markdown from 'my-lib/plugins/markdown'  // Опциональный плагин

MyLib.use(markdown)
```

---

### 🧪 Сценарий 4: Условная сборка (dev/prod)

```typescript
const isDev = process.env.NODE_ENV === 'development'

export default defineConfig({
  entry: 'src/index.ts',

  // Разные настройки для dev/prod
  minify: !isDev,
  sourcemap: isDev,

  // Вшить константы
  define: {
    __DEV__: isDev ? 'true' : 'false',
    __VERSION__: JSON.stringify('1.2.3')
  }
})
```

**В коде:**
```typescript
if (__DEV__) {
  console.log('Debug info')  // Удалится в production!
}

declare const __DEV__: boolean
declare const __VERSION__: string
```

---

### 🌍 Сценарий 5: Интернационализация (i18n)

```typescript
export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'locales/en': 'src/locales/en.ts',
    'locales/ru': 'src/locales/ru.ts',
    'locales/es': 'src/locales/es.ts'
  }
})
```

**Использование:**
```typescript
// Базовая библиотека
import MyLib from 'my-lib'

// Загрузить только нужный язык
import ruTranslations from 'my-lib/locales/ru'

MyLib.setLocale(ruTranslations)
```

---

### 📦 Сценарий 6: Peer dependencies

**Задача:** Твоя библиотека использует React, но не должна его паковать

```typescript
export default defineConfig({
  entry: 'src/index.ts',
  format: ['es', 'cjs'],

  // Не паковать React!
  external: ['react', 'react-dom']
})
```

**package.json:**
```json
{
  "peerDependencies": {
    "react": "^18.0.0",
    "react-dom": "^18.0.0"
  }
}
```

**Почему:** Избегаем дублирования React (было бы 2 копии - ПЛОХО!)

---

### 🎨 Сценарий 7: CSS/SCSS в библиотеке

**tsdown не умеет собирать CSS!** Используй отдельный инструмент:

```json
{
  "scripts": {
    "build:js": "tsdown",
    "build:css": "sass src/styles.scss dist/styles.css",
    "build": "npm run build:js && npm run build:css"
  }
}
```

**Альтернатива:** CSS-in-JS (твой случай!)

```typescript
// src/Button.ts
export function Button(props) {
  const button = document.createElement('button')

  // Стили инлайном
  Object.assign(button.style, {
    padding: '0.5rem 1rem',
    backgroundColor: '#3b82f6'
  })

  return button
}
```

**Плюс:** Не нужен отдельный CSS файл
**Минус:** Больше размер JS

---

## Полный справочник опций

### 🎯 Входы и выходы

| Опция | Тип | Default | Описание |
|-------|-----|---------|----------|
| `entry` | `string \| string[] \| object` | `'src/index.ts'` | Точки входа |
| `outDir` | `string` | `'dist'` | Папка для результата |
| `format` | `'es' \| 'cjs' \| 'iife' \| 'umd' \| array` | `'es'` | Форматы вывода |
| `clean` | `boolean \| string[]` | `true` | Чистить перед сборкой |

---

### 🌍 Окружение

| Опция | Тип | Default | Описание |
|-------|-----|---------|----------|
| `platform` | `'browser' \| 'node' \| 'neutral'` | `'node'` | Где будет работать |
| `target` | `string` | Auto | Версия JavaScript |
| `globalName` | `string` | - | Имя для UMD/IIFE |

---

### ⚡ Оптимизация

| Опция | Тип | Default | Описание |
|-------|-----|---------|----------|
| `minify` | `boolean \| 'dce-only'` | `false` | Сжатие кода |
| `treeshake` | `boolean` | `true` | Удаление мертвого кода |
| `sourcemap` | `boolean` | `false` | Source maps |
| `hash` | `boolean` | `true` | Хеш в именах файлов |

---

### 📘 TypeScript

| Опция | Тип | Default | Описание |
|-------|-----|---------|----------|
| `dts` | `boolean \| object` | Auto | Генерация .d.ts |
| `dts.resolve` | `boolean` | - | Разрешать импорты типов |
| `tsconfig` | `string \| boolean` | Auto | Путь к tsconfig.json |

---

### 🔧 Зависимости

| Опция | Тип | Default | Описание |
|-------|-----|---------|----------|
| `external` | `string[] \| RegExp[]` | `[]` | Не паковать эти модули |
| `noExternal` | `string[] \| RegExp[]` | - | Паковать эти модули |

---

### 🎨 Кастомизация

| Опция | Тип | Default | Описание |
|-------|-----|---------|----------|
| `define` | `Record<string, string>` | - | Константы времени компиляции |
| `alias` | `Record<string, string>` | - | Алиасы путей |
| `banner` | `string` | - | Добавить текст в начало файла |
| `footer` | `string` | - | Добавить текст в конец файла |

---

### 📊 Отчеты и проверки

| Опция | Тип | Default | Описание |
|-------|-----|---------|----------|
| `report` | `boolean` | `true` | Показывать размеры |
| `publint` | `boolean` | `false` | Проверка package.json |
| `logLevel` | `'info' \| 'warn' \| 'error' \| 'silent'` | `'info'` | Уровень логов |

---

### 🔥 Режимы

| Опция | Тип | Default | Описание |
|-------|-----|---------|----------|
| `watch` | `boolean` | `false` | Режим разработки |
| `unbundle` | `boolean` | `false` | Сохранить структуру файлов |

---

## 🎓 Итоговые рекомендации

### ✅ Для браузерной библиотеки (твой случай)

```typescript
export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'components/index': 'src/components/index.ts',
    'utils/index': 'src/utils/index.ts'
  },

  outDir: 'dist',
  format: ['es'],        // Только ESM
  platform: 'browser',   // Для браузера
  target: 'es2020',      // Современные браузеры

  minify: false,         // Пользователь сожмет сам
  treeshake: true,       // Удалять мертвый код
  sourcemap: isDev,      // Source maps в dev
  hash: false,           // Для import maps

  dts: {
    resolve: true        // TypeScript типы
  },

  external: [],          // Ничего не внешнее

  define: {
    __DEV__: isDev ? 'true' : 'false',
    __VERSION__: JSON.stringify('1.0.0')
  }
})
```

---

### ✅ Для Node.js библиотеки

```typescript
export default defineConfig({
  entry: 'src/index.ts',

  format: ['es', 'cjs'],  // Оба формата
  platform: 'node',
  target: 'node18',

  minify: false,
  treeshake: true,
  dts: true
})
```

---

### ✅ Для универсальной библиотеки

```typescript
export default defineConfig({
  entry: 'src/index.ts',

  format: ['es', 'cjs', 'umd'],
  platform: 'neutral',
  globalName: 'MyLib',

  minify: false,
  treeshake: true,
  dts: true,

  external: ['react', 'vue']  // Peer dependencies
})
```

---

## 📚 Полезные ссылки

- [Официальная документация tsdown](https://tsdown.dev)
- [Rolldown документация](https://rolldown.rs)
- [ES Modules спецификация](https://tc39.es/ecma262/#sec-modules)
- [Node.js модули](https://nodejs.org/api/esm.html)

---

**Автор:** AI Assistant
**Последнее обновление:** 2025-12-13
**Версия:** 1.0
