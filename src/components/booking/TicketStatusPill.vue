<script setup>
import Badge from '../ui/Badge.vue'
defineProps({ status: { type: String, required: true } })
const TONES = { held: 'amber', confirmed: 'neutral', checked_in: 'green', cancelled: 'red' }
const LABELS = { held: 'Held', confirmed: 'Not boarded', checked_in: 'Boarded', cancelled: 'Cancelled' }
</script>

<template><Badge :tone="TONES[status] || 'neutral'">{{ LABELS[status] || status }}</Badge></template>
