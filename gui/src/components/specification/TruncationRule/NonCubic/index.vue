<template>
  <truncation-rule-specification :value="value" :table="PolygonList" />
</template>

<script setup lang="ts">
import type { NonCubic } from '@/utils/domain'
import TruncationRuleSpecification from '@/components/specification/TruncationRule/main.vue'
import PolygonList from './PolygonList.vue'

defineProps<{ value: NonCubic }>()
</script>
