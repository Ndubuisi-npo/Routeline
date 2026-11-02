<script setup>
import { computed } from 'vue'
import { AlertTriangle } from '@lucide/vue'
import { describeError } from '../../utils/reasons'

/** Shows an API error with the friendly title and next step for known 422 reason codes. */
const props = defineProps({ error: { type: [Error, Object, String], default: null } })

const info = computed(() => {
  if (!props.error) return null
  if (typeof props.error === 'string') return { title: null, message: props.error, action: null }
  return describeError(props.error)
})
</script>

<template>
  <div v-if="info" class="flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 text-sm" role="alert">
    <AlertTriangle class="w-4 h-4 text-[#DC2626] mt-0.5 flex-shrink-0" />
    <div class="min-w-0">
      <p class="font-semibold text-[#991B1B]">{{ info.title || info.message }}</p>
      <p v-if="info.title" class="text-[#B91C1C] mt-0.5">{{ info.message }}</p>
      <p v-if="info.action" class="text-[#57534E] mt-1 text-xs">{{ info.action }}</p>
    </div>
  </div>
</template>
