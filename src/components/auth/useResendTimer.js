import { ref, onUnmounted } from 'vue'

/** Countdown used by the verification-code screens. */
export function useResendTimer(seconds = 60) {
  const remaining = ref(seconds)
  let handle = null

  function stop() {
    if (handle) clearInterval(handle)
    handle = null
  }

  function start() {
    stop()
    remaining.value = seconds
    handle = setInterval(() => {
      remaining.value -= 1
      if (remaining.value <= 0) stop()
    }, 1000)
  }

  onUnmounted(stop)
  return { remaining, start }
}
