<template>
  <storable-numeric-field
    :value="value"
    :property-type="propertyType"
    :ranges="ranges"
    :sub-property-type="coordinateAxis"
    :label="`Origin ${coordinateAxis.toUpperCase()}`"
    :arrow-step="arrowStep"
    allow-negative
    enforce-ranges
    trend
    @update:error="(e: boolean) => emit('update:error', e)"
  />
</template>

<script setup lang="ts">
import type { GaussianRandomField } from '@/utils/domain'
import StorableNumericField from '@/components/specification/StorableNumericField.vue'
import { computed } from 'vue'

type Props = {
  value: GaussianRandomField
  originType: string
  coordinateAxis: string
}
const props = defineProps<Props>()
const emit = defineEmits<{
  (event: 'update:error', error: boolean): void
}>()

const propertyType = 'origin'

const isRelative = computed(() => props.originType === 'RELATIVE')
const ranges = computed(() =>
  isRelative.value ? { min: 0, max: 1 } : { min: -Infinity, max: Infinity },
)
const arrowStep = computed(() => (isRelative.value ? 0.001 : 1))
</script>
