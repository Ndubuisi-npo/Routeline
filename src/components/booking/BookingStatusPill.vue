<script setup>
import Badge from '../ui/Badge.vue'
defineProps({ status: { type: String, required: true } })
const TONES = { pending: 'amber', confirmed: 'green', cancelled: 'neutral', expired: 'neutral', refunded: 'blue' }
</script>

<template><Badge :tone="TONES[status] || 'neutral'">{{ status === 'pending' ? 'Held' : status }}</Badge></template>
