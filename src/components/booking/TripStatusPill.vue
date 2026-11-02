<script setup>
import Badge from '../ui/Badge.vue'
defineProps({ status: { type: String, required: true } })
const TONES = { scheduled: 'neutral', boarding: 'blue', departed: 'dark', arrived: 'green', cancelled: 'red' }
</script>

<template><Badge :tone="TONES[status] || 'neutral'">{{ status }}</Badge></template>
