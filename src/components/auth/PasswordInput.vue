<script setup>
import { ref } from 'vue'
import { Eye, EyeOff, Lock } from '@lucide/vue'
import { authInputClass, fieldErrorClass } from '../../utils/styles'

/** Password field with leading lock icon and show/hide toggle. */
defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: '' },
  id: { type: String, default: undefined },
  autocomplete: { type: String, default: 'current-password' },
  invalid: { type: Boolean, default: false }
})
defineEmits(['update:modelValue'])
const show = ref(false)
</script>

<template>
  <div class="relative">
    <Lock class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A29E]" />
    <input
      :id="id"
      :type="show ? 'text' : 'password'"
      :value="modelValue"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :class="[authInputClass, 'pr-11', invalid ? fieldErrorClass : '']"
      @input="$emit('update:modelValue', $event.target.value)"
    />
    <button
      type="button"
      class="absolute right-3 top-1/2 -translate-y-1/2 text-[#A8A29E] hover:text-[#0C0A09] transition-colors cursor-pointer"
      :aria-label="show ? 'Hide password' : 'Show password'"
      @click="show = !show"
    >
      <EyeOff v-if="show" class="w-4 h-4" />
      <Eye v-else class="w-4 h-4" />
    </button>
  </div>
</template>
