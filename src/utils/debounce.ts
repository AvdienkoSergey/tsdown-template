/**
 * Debounce function - Delays execution until after wait milliseconds have elapsed
 * since the last invocation
 *
 * @param func - The function to debounce
 * @param wait - The number of milliseconds to delay
 * @param options - Additional options
 * @returns Debounced function with cancel method
 *
 * @example
 * ```typescript
 * import { debounce } from 'tsdown-template/utils'
 *
 * const handleResize = debounce(() => {
 *   console.log('Window resized')
 * }, 300)
 *
 * window.addEventListener('resize', handleResize)
 *
 * // Later: cancel pending execution
 * handleResize.cancel()
 * ```
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
  options: {
    /** Execute on the leading edge instead of trailing */
    leading?: boolean
    /** Maximum time func is allowed to be delayed */
    maxWait?: number
  } = {}
): T & { cancel: () => void; flush: () => void } {
  const { leading = false, maxWait } = options

  let timerId: ReturnType<typeof setTimeout> | undefined
  let lastCallTime: number | undefined
  let lastInvokeTime = 0
  let lastArgs: Parameters<T> | undefined
  let lastThis: any
  let result: ReturnType<T>
  let leadingInvoked = false

  function invokeFunc(time: number): ReturnType<T> {
    const args = lastArgs!
    const thisArg = lastThis

    lastArgs = undefined
    lastThis = undefined
    lastInvokeTime = time

    result = func.apply(thisArg, args)
    return result
  }

  function shouldInvoke(time: number): boolean {
    const timeSinceLastCall = time - (lastCallTime ?? 0)
    const timeSinceLastInvoke = time - lastInvokeTime

    return (
      lastCallTime === undefined ||
      timeSinceLastCall >= wait ||
      timeSinceLastCall < 0 ||
      (maxWait !== undefined && timeSinceLastInvoke >= maxWait)
    )
  }

  function timerExpired(): void {
    const time = Date.now()
    if (shouldInvoke(time)) {
      trailingEdge(time)
      return
    }
    // Restart timer
    const timeSinceLastCall = time - (lastCallTime ?? 0)
    const timeSinceLastInvoke = time - lastInvokeTime
    const timeWaiting = wait - timeSinceLastCall
    const remainingWait =
      maxWait !== undefined
        ? Math.min(timeWaiting, maxWait - timeSinceLastInvoke)
        : timeWaiting

    timerId = setTimeout(timerExpired, remainingWait)
  }

  function trailingEdge(time: number): ReturnType<T> | undefined {
    timerId = undefined

    // Only invoke on trailing edge if we have lastArgs and didn't invoke on leading edge
    if (lastArgs && !leadingInvoked) {
      return invokeFunc(time)
    }
    lastArgs = undefined
    lastThis = undefined
    leadingInvoked = false
    return result
  }

  function cancel(): void {
    if (timerId !== undefined) {
      clearTimeout(timerId)
    }
    lastInvokeTime = 0
    lastArgs = undefined
    lastCallTime = undefined
    lastThis = undefined
    timerId = undefined
    leadingInvoked = false
  }

  function flush(): ReturnType<T> | undefined {
    return timerId === undefined ? result : trailingEdge(Date.now())
  }

  function debounced(this: any, ...args: Parameters<T>): ReturnType<T> | undefined {
    const time = Date.now()
    const isInvoking = shouldInvoke(time)

    lastArgs = args
    lastThis = this
    lastCallTime = time

    if (isInvoking) {
      if (timerId === undefined && leading) {
        lastInvokeTime = time
        timerId = setTimeout(timerExpired, wait)
        leadingInvoked = true
        return invokeFunc(time)
      }
      if (maxWait !== undefined && timerId !== undefined) {
        // Clear existing timer and invoke immediately due to maxWait
        clearTimeout(timerId)
        timerId = undefined
        return invokeFunc(time)
      }
    }

    if (timerId === undefined) {
      timerId = setTimeout(timerExpired, wait)
    }

    return result
  }

  debounced.cancel = cancel
  debounced.flush = flush

  return debounced as T & { cancel: () => void; flush: () => void }
}
