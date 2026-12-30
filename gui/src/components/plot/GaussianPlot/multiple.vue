<template>
  <div class="px-2 pb-2">
    <template v-for="(field, index) in value" :key="field.id">
      <v-divider v-if="index > 0" class="my-3" />
      <section class="d-flex flex-column ga-2">
        <subsection-title>{{ field.name }}</subsection-title>
        <template v-if="field.simulated">
          <div
            class="align-self-center w-100"
            :style="{
              maxWidth: `${previewPlotWidth(heightToWidth(field.simulation))}px`,
            }"
          >
            <gaussian-plot :value="field" />
          </div>
          <horizontal-color-scale
            class="align-self-center"
            :width="COLOR_SCALE_WIDTH"
          />
        </template>
        <v-progress-circular
          v-else
          class="align-self-center"
          :size="70"
          indeterminate
        />
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import GaussianPlot from './index.vue'
import HorizontalColorScale from '@/components/plot/HorizontalColorScale.vue'
import SubsectionTitle from '@/components/baseComponents/headings/SubsectionTitle.vue'
import type { GaussianRandomField } from '@/utils/domain'
import { heightToWidth, usePreviewPlotWidth } from '@/components/plot/preview'
import { watch, onMounted } from 'vue'
import { usePanelStore } from '@/stores/panels'
import { useGaussianRandomFieldStore } from '@/stores/gaussian-random-fields'

const COLOR_SCALE_WIDTH = 150
const previewPlotWidth = usePreviewPlotWidth()

const props = defineProps<{ value: GaussianRandomField[] }>()

const panelStore = usePanelStore()
const fieldStore = useGaussianRandomFieldStore()

onMounted(async () => {
  await Promise.all(
    props.value
      .filter((field) => !field.simulated)
      .map((field) => fieldStore.updateSimulation(field)),
  )
})

watch(props.value, (value: GaussianRandomField[]) => {
  if (panelStore.panels.preview.gaussianRandomFields) {
    fieldStore.updateSimulations(value)
  }
})
</script>
