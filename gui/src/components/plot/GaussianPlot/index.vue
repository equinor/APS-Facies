<template>
  <plot-frame v-slot="{ width, height }" :data="value.simulation">
    <div
      v-if="waiting"
      class="fill-height d-flex flex-column align-center justify-center ga-2"
    >
      <v-icon size="x-large" :icon="$vuetify.icons.aliases?.refreshSpinner" />
      <span>Computing simulation box size</span>
    </div>
    <static-plot
      v-else
      v-tooltip.bottom="
        _disabled ? 'The field has changed since it was simulated' : undefined
      "
      :data-definition="dataDefinition"
      :disabled="_disabled"
      :width="width"
      :height="height"
    />
  </plot-frame>
</template>

<script setup lang="ts">
import PlotFrame from '@/components/plot/PlotFrame.vue'
import StaticPlot from '@/components/plot/StaticPlot.vue'

import type { GaussianRandomField } from '@/utils/domain'

import type { ColorMapping } from '@/components/plot/utils'
import { colorMapping as mapColors } from '@/components/plot/utils'
import type { PlotData } from 'plotly.js-dist-min'
import { computed, watch } from 'vue'
import { useOptionStore } from '@/stores/options'
import { useParameterGridSimulationBoxStore } from '@/stores/parameters/grid/simulation-box'
import { useGaussianRandomFieldStore } from '@/stores/gaussian-random-fields'

const props = defineProps<{ value: GaussianRandomField }>()
const optionStore = useOptionStore()
const parameterSimboxStore = useParameterGridSimulationBoxStore()

const waiting = computed<boolean>(() => {
  return parameterSimboxStore.waiting
})

const colorMapping = computed<ColorMapping>(() =>
  mapColors(optionStore.options.colorScale),
)
const dataDefinition = computed<Partial<PlotData>[]>(() => [
  {
    z: props.value.simulation || undefined,
    zsmooth: 'best',
    type: 'heatmap',
    hoverinfo: 'none',
    // Fixed range, so the colors match the color scales (0 to 1)
    zmin: 0,
    zmax: 1,
    colorscale: colorMapping.value,
    showscale: false,
  },
])

const _disabled = computed(() => !props.value.isRepresentative)

watch(waiting, async () => {
  if (!waiting.value) {
    if (!props.value.simulated) {
      await useGaussianRandomFieldStore().updateSimulation(props.value)
    }
  }
})
</script>
