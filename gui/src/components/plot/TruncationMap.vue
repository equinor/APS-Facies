<template>
  <div>
    <plot-frame v-if="data.polygons.length > 0" v-slot="{ width, height }">
      <static-plot
        :data-definition="data.polygons"
        :annotations="labels(width)"
        :disabled="!!problem"
        :width="width"
        :height="height"
        svg
      />
    </plot-frame>
    <p v-if="problem" class="pt-2 text-caption">{{ problem }}</p>
  </div>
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
import rms from '@/api/rms'

import type { Annotations } from 'plotly.js-dist-min'

import PlotFrame from '@/components/plot/PlotFrame.vue'
import StaticPlot from '@/components/plot/StaticPlot.vue'

import { makeTruncationRuleSpecification } from '@/utils'
import { plotify } from '@/utils/plotting'
import type { PlotSpecification } from '@/utils/plotting'
import { ref, watch } from 'vue'
import type { TruncationRule } from '@/utils/domain/truncationRule'
import type { Polygon } from '@/utils/domain'
import type {
  PolygonSerialization,
  PolygonSpecification,
} from '@/utils/domain/polygon/base'
import { useFaciesStore } from '@/stores/facies'
import { useGlobalFaciesStore } from '@/stores/facies/global'
import { useTruncationRuleStore } from '@/stores/truncation-rules'
import { ruleProblem } from '@/stores/truncation-rules/utils'

const props = defineProps<{ value: RULE }>()
const faciesStore = useFaciesStore()
const faciesGlobalStore = useGlobalFaciesStore()
const ruleStore = useTruncationRuleStore()

const data = ref<PlotSpecification>({
  polygons: [],
  annotations: [],
})
// Why the map is missing or dimmed, if it is
const problem = ref<string | undefined>(undefined)

// Plotly sizes text in pixels, so the facies names are scaled with the map
const labelSizeToWidth = 0.06

function labels(width: number): Partial<Annotations>[] {
  const size = Math.round(width * labelSizeToWidth)
  return data.value.annotations.map((annotation) => ({
    ...annotation,
    font: { ...annotation.font, family: 'Roboto', size },
  }))
}

watch(
  [
    () => props.value,
    // Vue struggles with changes in class properties
    () => props.value.facies,
    () =>
      props.value.polygons.map((polygon) => polygon.facies?.previewProbability),
    () => faciesStore.selected,
  ],
  async () => {
    problem.value = ruleProblem(props.value)
    if (!ruleStore.ready(props.value)) return
    data.value = plotify(
      await rms.truncationPolygons(makeTruncationRuleSpecification(props.value)),
      faciesGlobalStore.selected,
    )
  },
  {
    deep: true,
    immediate: true,
  },
)
</script>
