<script setup>
import { ref } from 'vue'

/** Six single-digit boxes. v-model is an array of 6 strings. Supports paste and backspace navigation. */
const props = defineProps({ modelValue: { type: Array, required: true } })
const emit = defineEmits(['update:modelValue'])

const inputs = ref([])

function focusAt(i) {
  inputs.value[i]?.focus()
}

function onInput(index, event) {
  const raw = event.target.value
  if (!/^\d*$/.test(raw)) {
    event.target.value = props.modelValue[index] || ''
    return
  }
  const next = [...props.modelValue]
  next[index] = raw.slice(-1)
  event.target.value = next[index]
  emit('update:modelValue', next)
  if (raw && index < 5) focusAt(index + 1)
}

function onKeydown(index, event) {
  if (event.key === 'Backspace' && !props.modelValue[index] && index > 0) focusAt(index - 1)
}

function onPaste(event) {
  event.preventDefault()
  const digits = (event.clipboardData?.getData('text') || '').slice(0, 6).split('')
  const next = [...props.modelValue]
  digits.forEach((d, i) => {
    if (/^\d$/.test(d)) next[i] = d
  })
  emit('update:modelValue', next)
  const empty = next.findIndex((v) => !v)
  focusAt(empty === -1 ? 5 : empty)
}
</script>

<template>
  <div class="flex gap-2 sm:gap-2.5 justify-center">
    <input
      v-for="(digit, index) in modelValue"
      :key="index"
      :ref="(el) => (inputs[index] = el)"
      type="text"
      inputmode="numeric"
      maxlength="1"
      autocomplete="one-time-code"
      :aria-label="`Digit ${index + 1}`"
      :value="digit"
      class="w-11 h-12 bg-white border border-[#E7E5E4] rounded-lg text-center text-lg font-bold text-[#0C0A09] focus:outline-none focus:border-[#15803D] focus:ring-2 focus:ring-[#15803D]/15 transition-all"
      @input="onInput(index, $event)"
      @keydown="onKeydown(index, $event)"
      @paste="onPaste"
    />
  </div>
</template>
