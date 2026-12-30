<template>
  <plotly-plot :data="data" :layout="layout" />
</template>

<script setup lang="ts">
import PlotlyPlot from './PlotlyPlot.vue'
import type { ColorMapping } from './utils'
import { colorMapping as mapColors } from './utils'
import type { Layout, PlotData } from 'plotly.js-dist-min'
import { computed } from 'vue'
import { useOptionStore } from '@/stores/options'

const props = defineProps<{ width: number }>()

// The same fixed range as the Gaussian random field plots
const RANGE = { min: 0, max: 1 }
const TICKS = [0.2, 0.4, 0.6, 0.8]
const BAR_HEIGHT = 12
const LABEL_HEIGHT = 20
const STEPS = 100

const values = Array.from(
  { length: STEPS + 1 },
  (_, i) => RANGE.min + ((RANGE.max - RANGE.min) * i) / STEPS,
)

const optionStore = useOptionStore()

const colorMapping = computed<ColorMapping>(() =>
  mapColors(optionStore.options.colorScale),
)

const data = computed<Partial<PlotData>[]>(() => [
  {
    type: 'heatmap',
    x: values,
    z: [values],
    zmin: RANGE.min,
    zmax: RANGE.max,
    colorscale: colorMapping.value,
    showscale: false,
    hoverinfo: 'none',
  },
])

const layout = computed<Partial<Layout>>(() => ({
  width: props.width,
  height: BAR_HEIGHT + LABEL_HEIGHT,
  margin: { l: 0, r: 0, t: 0, b: LABEL_HEIGHT },
  xaxis: {
    range: [RANGE.min, RANGE.max],
    tickvals: TICKS,
    ticks: '',
    showgrid: false,
    zeroline: false,
    showline: false,
    fixedrange: true,
    tickfont: { family: 'Roboto', size: 11 },
  },
  yaxis: { visible: false, fixedrange: true },
  shapes: [
    {
      type: 'rect',
      xref: 'paper',
      yref: 'paper',
      x0: 0,
      x1: 1,
      y0: 0,
      y1: 1,
      line: { color: 'rgba(0,0,0,0.2)', width: 1 },
    },
  ],
  paper_bgcolor: 'rgba(0,0,0,0)',
  plot_bgcolor: 'rgba(0,0,0,0)',
}))
</script>
