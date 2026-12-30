<template>
  <labeled-field label="Cross section" position="start" fixed-width>
    <template #default="{ fieldAttrs }">
      <v-select v-bind="fieldAttrs" v-model="type" :items="crossSectionTypes" />
    </template>
  </labeled-field>
</template>

<script setup lang="ts">
import type { CrossSectionType } from '@/utils/domain/gaussianRandomField/crossSection'

import LabeledField from '@/components/baseComponents/LabeledField.vue'
import { computed } from 'vue'
import { useGaussianRandomFieldCrossSectionStore } from '@/stores/gaussian-random-fields/cross-sections'

const crossSectionStore = useGaussianRandomFieldCrossSectionStore()

const crossSectionTypes: CrossSectionType[] = ['IJ', 'IK', 'JK']

const type = computed({
  get: () => crossSectionStore.current.type,
  set: (value: CrossSectionType) => {
    crossSectionStore.changeType(value)
  },
})
</script>
