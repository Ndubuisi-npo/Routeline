<script setup>
import Badge from '../ui/Badge.vue'
import { DRIVER_STATUSES, driverStatusTone, labelOf } from '../../lib/drivers'
defineProps({ status: { type: String, default: 'active' } })
</script>

<template>
  <Badge :tone="driverStatusTone(status)">{{ labelOf(DRIVER_STATUSES, status) }}</Badge>
</template>
