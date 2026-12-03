<template>
  <div class="d-flex flex-column ga-3">
    <cubic-truncation-rule-specification :value="value" />
    <cubic-facies-selection v-if="value.root" :value="value" />
  </div>
</template>

<script setup lang="ts">
import CubicTruncationRuleSpecification from '@/components/specification/TruncationRule/Cubic/table/specification/index.vue'
import CubicFaciesSelection from '@/components/specification/TruncationRule/Cubic/table/table.vue'
import type { Cubic } from '@/utils/domain'

defineProps<{ value: Cubic }>()
</script>
