<script setup>
import { computed } from 'vue'
import { getPasswordStrength } from './passwordStrength'

const props = defineProps({ password: { type: String, default: '' } })
const strength = computed(() => getPasswordStrength(props.password))
</script>

<template>
  <div v-if="password" class="mt-2">
    <div class="flex items-center justify-between mb-1">
      <span class="text-[11px] text-[#57534E]">Password strength</span>
      <span class="text-[11px] font-semibold" :class="strength.text">{{ strength.label }}</span>
    </div>
    <div class="h-1 bg-[#F5F5F4] rounded-full overflow-hidden">
      <div class="h-full transition-all duration-300" :class="strength.color" :style="{ width: strength.width }" />
    </div>
  </div>
</template>
