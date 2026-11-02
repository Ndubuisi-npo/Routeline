<script setup>
import Badge from '../ui/Badge.vue'
import { licenceAlertLabel, licenceAlertTone } from '../../lib/drivers'
defineProps({ alert: { type: String, default: 'valid' }, days: { type: Number, default: 0 } })
</script>

<template>
  <Badge :tone="licenceAlertTone(alert)">{{ licenceAlertLabel(alert, days) }}</Badge>
</template>
