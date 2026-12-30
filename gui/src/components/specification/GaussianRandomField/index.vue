<template>
  <div>
    <div ref="preview" class="px-3 pt-2 d-flex flex-column align-center">
      <template v-if="previewSize.width > 0">
        <gaussian-plot :value="value" :size="previewSize" />
        <horizontal-color-scale
          v-if="value.simulated"
          class="mt-2"
          :width="previewSize.width"
        />
      </template>
    </div>
    <v-defaults-provider :defaults="actionDefaults">
      <div class="d-flex justify-center ga-8 py-1">
        <v-btn
          v-tooltip.bottom="'Simulate with a new seed'"
          icon="$random"
          :disabled="!canSimulate"
          aria-label="Simulate with a new seed"
          @click="updateSimulation(true)"
        />
        <v-btn
          v-tooltip.bottom="'Simulate again'"
          icon="$rerun"
          :disabled="!canSimulate"
          :loading="waitingForSimulation"
          aria-label="Simulate again"
          @click="updateSimulation(false)"
        />
        <v-btn
          v-tooltip.bottom="'Visualization settings'"
          icon="$settings"
          aria-label="Visualization settings"
          @click="openVisualizationSettings"
        />
      </div>
    </v-defaults-provider>
    <visualization-settings-dialog ref="visualisationSettingsDialog" />
    <v-divider />
    <section class="pa-3 d-flex flex-column ga-2">
      <subsection-title>Variogram selection</subsection-title>
      <labeled-field label="Variogram" position="start" fixed-width>
        <template #default="{ fieldAttrs }">
          <item-selection
            v-bind="fieldAttrs"
            v-model="variogramType"
            :items="availableVariograms"
            :constraints="{ required: true }"
          />
        </template>
      </labeled-field>
      <power-specification
        v-if="isGeneralExponential"
        :value="value"
        @update:error="(e: boolean) => updateInvalid('power', e)"
      />
    </section>
    <v-divider />
    <section class="pa-3 d-flex flex-column ga-2">
      <subsection-title>Anisotropy direction</subsection-title>
      <anisotropy-direction
        :value="value"
        @update:error="(e: boolean) => updateInvalid('anisotropyDirection', e)"
      />
    </section>
    <v-divider />
    <section class="pa-3 d-flex flex-column ga-2">
      <subsection-title>Ranges</subsection-title>
      <range-specification
        :value="value"
        @update:error="(e: boolean) => updateInvalid('range', e)"
      />
    </section>
    <v-divider />
    <trend-specification
      :value="value"
      class="pa-3"
      @update:error="(e: boolean) => updateInvalid('trend', e)"
    />
  </div>
</template>

<script setup lang="ts">
import cloneDeep from 'lodash/cloneDeep'

import {
  isDevelopmentBuild,
  TREND_NOT_IMPLEMENTED_PREVIEW_VISUALIZATION,
} from '@/config'

import { notEmpty } from '@/utils'

import LabeledField from '@/components/baseComponents/LabeledField.vue'
import SubsectionTitle from '@/components/baseComponents/headings/SubsectionTitle.vue'
import ItemSelection from '@/components/selection/dropdown/ItemSelection.vue'
import GaussianPlot from '@/components/plot/GaussianPlot/index.vue'
import HorizontalColorScale from '@/components/plot/HorizontalColorScale.vue'
import TrendSpecification from '@/components/specification/Trend/index.vue'
import RangeSpecification from '@/components/specification/GaussianRandomField/Range.vue'
import AnisotropyDirection from '@/components/specification/GaussianRandomField/AnisotropyDirection.vue'
import PowerSpecification from '@/components/specification/GaussianRandomField/Power.vue'
import VisualizationSettingsDialog from '@/components/specification/GaussianRandomField/VisualizationSettingsDialog.vue'

import type Field from '@/utils/domain/gaussianRandomField'
import { useElementSize } from '@vueuse/core'
import { ref, computed, onBeforeMount, watch } from 'vue'
import { useConstantsOptionsVariogramsStore } from '@/stores/constants/options'
import { useGaussianRandomFieldStore } from '@/stores/gaussian-random-fields'
import { provideInvalidation } from '@/utils/invalidation'

interface Invalid {
  anisotropyDirection: boolean
  power: boolean
  range: boolean
  trend: boolean
}

type Props = { value: Field }
const props = defineProps<Props>()

const fieldStore = useGaussianRandomFieldStore()
const { invalidate } = provideInvalidation()

const actionDefaults = {
  VBtn: { variant: 'text', size: 'small', density: 'comfortable' },
}

// The preview is centered in the card, in the proportions of the grid
const PREVIEW_MAX = { width: 200, height: 300 }
const preview = ref<HTMLElement | null>(null)
const { width: previewWidth } = useElementSize(preview)
const previewSize = computed(() => {
  const maxWidth = Math.min(Math.floor(previewWidth.value), PREVIEW_MAX.width)
  const rows = props.value.simulation?.length ?? 0
  const columns = props.value.simulation?.[0]?.length ?? 0
  const aspect = rows > 0 && columns > 0 ? rows / columns : 1
  const width = Math.floor(Math.min(maxWidth, PREVIEW_MAX.height / aspect))
  return { width, height: Math.round(width * aspect) }
})

const waitingForSimulation = ref(false)
const visualisationSettingsDialog = ref<InstanceType<
  typeof VisualizationSettingsDialog
> | null>(null)
const invalid = ref<Invalid>({
  anisotropyDirection: false,
  power: false,
  range: false,
  trend: false,
})

const availableVariograms = computed(
  () => useConstantsOptionsVariogramsStore().available,
)

const isGeneralExponential = computed(
  () => variogramType.value === 'GENERAL_EXPONENTIAL',
)

const variogram = computed(() => props.value.variogram)
const variogramType = computed({
  get: () => variogram.value.type,
  set: (value: string) => (props.value.variogram.type = value),
})

const trend = computed(() => props.value.trend)
const isValid = computed(() =>
  Object.values(invalid.value).every((invalid) => !invalid),
)

const canSimulate = computed(
  () =>
    notEmpty(variogramType.value) &&
    (trend.value.use
      ? TREND_NOT_IMPLEMENTED_PREVIEW_VISUALIZATION.indexOf(trend.value.type) ===
        -1
      : true) &&
    isValid.value &&
    !waitingForSimulation.value,
)

onBeforeMount(() => {
  if (!props.value.isRepresentative) {
    updateSimulation()
  }
})

async function simulation(renew = false): Promise<void> {
  if (renew) fieldStore.newSeed(props.value)
  await fieldStore.updateSimulation(props.value)
}

async function updateSimulation(renew = false): Promise<void> {
  waitingForSimulation.value = true
  try {
    await simulation(renew)
  } catch (reason) {
    if (isDevelopmentBuild()) console.error(reason)
    invalidate()
  } finally {
    waitingForSimulation.value = false
  }
}

async function openVisualizationSettings(): Promise<void> {
  if (!visualisationSettingsDialog.value) {
    console.error(
      'Could not open Visualization Settings, as Dialog component was not mounted.',
    )
    return
  }
  const { save, settings } = await visualisationSettingsDialog.value.open(
    cloneDeep(props.value.settings),
  )
  if (save) {
    props.value.settings = settings
    await updateSimulation()
  }
}

function updateInvalid(type: keyof Invalid, value: boolean): void {
  invalid.value[type] = value
}

// Immediate, so a recreated card overwrites the validity left by the previous one
watch(
  isValid,
  async (value: boolean) => {
    props.value.valid = value
  },
  { immediate: true },
)
</script>
