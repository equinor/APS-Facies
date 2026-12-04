<template>
  <div class="d-flex flex-column ga-3">
    <template v-for="(polygon, index) in polygons" :key="polygon.id">
      <v-divider v-if="index > 0" />
      <non-cubic-polygon-fields
        :value="polygon"
        :rule="value"
        :angle-disabled="index === polygons.length - 1"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import NonCubicPolygonFields from './PolygonFields.vue'

import type NonCubic from '@/utils/domain/truncationRule/nonCubic'
import { computed } from 'vue'

const props = defineProps<{ value: NonCubic }>()

const polygons = computed(() => props.value.backgroundPolygons)
</script>
