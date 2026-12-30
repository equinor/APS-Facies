<template>
  <plot-frame v-slot="{ width, height }" :data="value.realization">
    <static-plot
      v-tooltip.bottom="errorMessage"
      :data-definition="dataDefinition"
      :disabled="_disabled"
      :width="width"
      :height="height"
    />
  </plot-frame>
</template>

<script
  setup
  lang="ts"
  generic="
    T extends Polygon,
    S extends PolygonSerialization,
    P extends PolygonSpecification,
    RULE extends TruncationRule<T, S, P>
  "
>
import type { PlotData } from 'plotly.js-dist-min'

import type { GlobalFacies, Polygon } from '@/utils/domain'

import PlotFrame from '@/components/plot/PlotFrame.vue'
import StaticPlot from '@/components/plot/StaticPlot.vue'
import { computed } from 'vue'
import type { TruncationRule } from '@/utils/domain/truncationRule'
import type {
  PolygonSerialization,
  PolygonSpecification,
} from '@/utils/domain/polygon/base'
import { useGlobalFaciesStore } from '@/stores/facies/global'

function filterOnCode(data: number[][] | null, code: number): (1 | null)[][] {
  if (!data) return []
  return data.map((arr) => arr.map((val) => (val === code ? 1 : null)))
}

const props = defineProps<{ value: RULE }>()
const faciesGlobalStore = useGlobalFaciesStore()

const faciesTable = computed<GlobalFacies[]>(() => faciesGlobalStore.selected)

const _disabled = computed(() => !props.value.isRepresentative)

const errorMessage = computed(() =>
  _disabled.value
    ? 'The truncation rule has changed since it was simulated'
    : undefined,
)

const dataDefinition = computed<Partial<PlotData>[]>(() =>
  faciesTable.value.map(({ color, code }) => {
    return {
      z: filterOnCode(props.value.realization, code),
      zsmooth: 'best',
      type: 'heatmap',
      hoverinfo: 'none',
      colorscale: [
        [0, color],
        [1, color],
      ],
      showscale: false,
    }
  }),
)
</script>
