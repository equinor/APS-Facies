<template>
  <section aria-label="Preview">
    <header class="column-header pa-2">
      <preview-header :value="rule" />
    </header>
    <v-expansion-panels v-model="expanded" variant="accordion" multiple>
      <v-expansion-panel
        value="truncationRuleMap"
        :disabled="!hasTruncationRule"
        elevation="0"
      >
        <v-expansion-panel-title class="px-2">
          <section-title>Truncation Rule</section-title>
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <div class="px-2 pb-2">
            <div class="mx-auto" :style="plotStyle">
              <truncation-map v-if="rule" :value="rule" />
            </div>
          </div>
        </v-expansion-panel-text>
        <p v-if="!hasTruncationRule" class="px-2 pb-3 text-caption">
          No truncation rule has been specified
        </p>
      </v-expansion-panel>
      <v-expansion-panel
        value="truncationRuleRealization"
        :disabled="!hasRealization"
        elevation="0"
      >
        <v-expansion-panel-title class="px-2">
          <section-title>Realization</section-title>
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <div class="px-2 pb-2">
            <div class="mx-auto" :style="plotStyle">
              <facies-realization v-if="rule" :value="rule" />
            </div>
          </div>
        </v-expansion-panel-text>
        <p v-if="!hasRealization" class="px-2 pb-3 text-caption">
          The realization has not been simulated
        </p>
      </v-expansion-panel>
      <v-expansion-panel value="gaussianRandomFields" elevation="0">
        <v-expansion-panel-title class="px-2">
          <section-title>Transformed Gaussian Random Fields</section-title>
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <gaussian-plots :value="fields" />
        </v-expansion-panel-text>
      </v-expansion-panel>
      <v-expansion-panel
        value="crossPlots"
        :disabled="!hasEnoughFieldsForCrossPlot"
        elevation="0"
      >
        <v-expansion-panel-title class="px-2">
          <section-title>Cross Plots</section-title>
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <cross-plots :value="fields" />
        </v-expansion-panel-text>
        <p v-if="!hasEnoughFieldsForCrossPlot" class="px-2 pb-3 text-caption">
          There must be at least two Gaussian Fields before their cross variance
          plot can be made
        </p>
      </v-expansion-panel>
    </v-expansion-panels>
  </section>
</template>

<script setup lang="ts">
import SectionTitle from '@/components/baseComponents/headings/SectionTitle.vue'
import TruncationMap from '@/components/plot/TruncationMap.vue'
import FaciesRealization from '@/components/plot/FaciesRealization.vue'
import GaussianPlots from '@/components/plot/GaussianPlot/multiple.vue'
import PreviewHeader from '@/components/visualization/preview/header.vue'
import CrossPlots from '@/components/plot/CrossPlot/multiple.vue'
import type { GaussianRandomField } from '@/utils/domain'
import {
  heightToWidth,
  simulatedHeightToWidth,
  usePreviewPlotWidth,
} from '@/components/plot/preview'
import { computed, watch } from 'vue'
import { usePanelStore } from '@/stores/panels'
import { useGaussianRandomFieldStore } from '@/stores/gaussian-random-fields'
import { useTruncationRuleStore } from '@/stores/truncation-rules'

const fieldStore = useGaussianRandomFieldStore()
const ruleStore = useTruncationRuleStore()

const panelStore = usePanelStore()

const previewPlotWidth = usePreviewPlotWidth()

const expanded = computed({
  get: () => panelStore.getOpen('preview'),
  set: (panelNames: string[]) => {
    panelStore.setOpen('preview', panelNames)
  },
})

const fields = computed<GaussianRandomField[]>(() => {
  return fieldStore.selected as GaussianRandomField[]
})

const rule = computed(() => {
  return ruleStore.current
})

// So the truncation map matches the realization and fields, even before they
// are simulated
function gridHeightToWidth(): number {
  const field = fields.value[0]
  const data = rule.value?.realization ?? field?.simulation
  if (data) return heightToWidth(data)
  if (!field) return 1
  return simulatedHeightToWidth(
    fieldStore.simulationSettings(field).gridSize,
    field.settings.crossSection.type,
  )
}

const plotStyle = computed(() => ({
  maxWidth: `${previewPlotWidth(gridHeightToWidth())}px`,
}))

const hasTruncationRule = computed<boolean>(() => {
  return !!rule.value
})

const hasRealization = computed<boolean>(() => {
  return !!(rule.value && rule.value?.realization)
})

const hasEnoughFieldsForCrossPlot = computed<boolean>(() => {
  return fields.value.length >= 2
})

watch(
  fields,
  async (value: GaussianRandomField[]) => {
    if (value.length < 2) {
      panelStore.close('preview', 'crossPlots')
    }
  },
  { deep: true },
)

watch(
  rule,
  (value) => {
    if (value) {
      panelStore.open('preview', 'truncationRuleMap')
      const realized = !!value.realization
      panelStore.set('preview', 'truncationRuleRealization', realized)
    } else {
      panelStore.close('preview', 'truncationRuleMap')
      panelStore.close('preview', 'truncationRuleRealization')
    }
  },
  { deep: true },
)
</script>
