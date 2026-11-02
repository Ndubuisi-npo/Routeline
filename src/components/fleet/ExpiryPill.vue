<script setup>
import { computed } from 'vue'
import Badge from '../ui/Badge.vue'

/** Traffic-light pill for a compliance document based on days remaining. */
const props = defineProps({ days: { type: Number, default: Infinity } })

const state = computed(() => {
  if (!Number.isFinite(props.days)) return { tone: 'neutral', text: 'Not set' }
  if (props.days < 0) return { tone: 'red', text: 'Expired' }
  if (props.days <= 30) return { tone: 'amber', text: `${props.days}d left` }
  return { tone: 'green', text: 'Valid' }
})
</script>

<template>
  <Badge :tone="state.tone">{{ state.text }}</Badge>
</template>
