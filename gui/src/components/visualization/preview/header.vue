<template>
  <!-- Tooltip on a wrapper, as a disabled button gets no pointer events -->
  <div v-tooltip.bottom="explanation">
    <action-button
      block
      :disabled="!!explanation || waitingForSimulation"
      :loading="waitingForSimulation"
      @click="refresh"
    >
      Refresh preview
    </action-button>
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
import ActionButton from '@/components/baseComponents/ActionButton.vue'

import type {
  Polygon,
  PolygonSerialization,
  PolygonSpecification,
} from '@/utils/domain/polygon/base'
import type TruncationRule from '@/utils/domain/truncationRule/base'

import { TREND_NOT_IMPLEMENTED_PREVIEW_VISUALIZATION } from '@/config'

import { displayError } from '@/utils/helpers/storeInteraction'
import { ref, watch } from 'vue'
import { ruleProblem } from '@/stores/truncation-rules/utils'
import { useFaciesStore } from '@/stores/facies'
import { useTruncationRuleStore } from '@/stores/truncation-rules'
import { useParameterGridSimulationBoxStore } from '@/stores/parameters/grid/simulation-box'
import { storeToRefs } from 'pinia'

const props = defineProps<{ value: RULE | null }>()
const faciesStore = useFaciesStore()
const ruleStore = useTruncationRuleStore()
const parameterSimboxStore = storeToRefs(useParameterGridSimulationBoxStore())

const waitingForSimulation = ref(false)

const explanation = ref<string | undefined>(undefined)

function canSimulateAllTrends(rule: RULE): boolean {
  return !rule.fields.some(
    (field) =>
      field.trend.use &&
      TREND_NOT_IMPLEMENTED_PREVIEW_VISUALIZATION.includes(field.trend.type),
  )
}

function explain(rule: RULE | null): string | undefined {
  if (!rule) return 'No truncation rule has been specified'
  const problem = ruleProblem(rule)
  if (problem) return problem
  if (parameterSimboxStore.waiting.value) return 'Computing simulation box size'
  if (!canSimulateAllTrends(rule)) {
    const trends = TREND_NOT_IMPLEMENTED_PREVIEW_VISUALIZATION.map(
      (trend) => `'${trend}'`,
    ).join(', ')
    return `Some Gaussian Random Field uses a trend that cannot be simulated in the previewer (${trends})`
  }
  return undefined
}

// Not a computed, as Vue cannot track what `ready` and `errorMessage` read
watch(
  [() => props.value, () => faciesStore.selected, parameterSimboxStore.waiting],
  () => {
    explanation.value = explain(props.value)
  },
  { deep: true, immediate: true },
)

async function refresh(): Promise<void> {
  if (!props.value) return
  faciesStore.normalize()
  waitingForSimulation.value = true
  try {
    await ruleStore.updateRealization(props.value)
  } catch (e) {
    displayError(String(e))
  } finally {
    waitingForSimulation.value = false
  }
}
</script>
