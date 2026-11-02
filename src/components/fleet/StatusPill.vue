<script setup>
import { computed } from 'vue'
import Badge from '../ui/Badge.vue'
import { vehicleStatusTone } from '../../lib/fleet'

const props = defineProps({ status: { type: String, default: 'active' } })

const LABELS = { active: 'Active', in_transit: 'In transit', under_maintenance: 'Maintenance', unavailable: 'Unavailable', retired: 'Retired' }
const label = computed(() => LABELS[props.status] || String(props.status || '').replace(/_/g, ' '))
</script>

<template>
  <Badge :tone="vehicleStatusTone(status)">{{ label }}</Badge>
</template>
