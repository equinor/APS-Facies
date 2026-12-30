<template>
  <section class="d-flex flex-column ga-2">
    <subsection-title>Trend</subsection-title>
    <v-checkbox
      v-model="useTrend"
      label="Apply trend to field"
      density="compact"
      hide-details
    />
    <template v-if="useTrend">
      <labeled-field label="Trend type" position="start" fixed-width>
        <template #default="{ fieldAttrs }">
          <item-selection
            v-bind="fieldAttrs"
            v-model="trendType"
            :items="availableTrends"
            :constraints="{ required: true }"
            @update:error="(e: boolean) => (invalid.type = e)"
          />
        </template>
      </labeled-field>
      <template v-if="hasLinearProperties">
        <depositional-azimuth-angle
          :value="value"
          @update:error="(e: boolean) => (invalid.azimuth = e)"
        />
        <stacking-angle-specification
          :value="value"
          @update:error="(e: boolean) => (invalid.stacking = e)"
        />
      </template>
      <migration-angle
        v-if="hasHyperbolicProperties"
        :value="value"
        @update:error="(e: boolean) => (invalid.migration = e)"
      />
      <template v-if="hasEllipticProperties">
        <curvature-specification
          :value="value"
          @update:error="(e: boolean) => (invalid.curvature = e)"
        />
        <origin-specification
          :value="value"
          @update:error="(e: boolean) => (invalid.origin = e)"
        />
      </template>
      <relative-size-of-ellipse
        v-if="hasEllipticConeProperties"
        :value="value"
        @update:error="(e: boolean) => (invalid.relativeEllipseSize = e)"
      />
      <labeled-field
        v-if="isRmsParameter"
        label="Trend parameter"
        position="start"
        fixed-width
      >
        <template #default="{ fieldAttrs }">
          <v-select
            v-bind="fieldAttrs"
            v-model="trendParameter"
            :items="availableRmsTrendParameters"
          />
        </template>
      </labeled-field>
      <template v-if="isRmsTrendMap">
        <labeled-field
          v-tooltip.bottom="'Select zone name from Zones folder for maps'"
          label="Zone name"
          position="start"
          fixed-width
        >
          <template #default="{ fieldAttrs }">
            <v-select
              v-bind="fieldAttrs"
              v-model="trendMapZone"
              :items="availableRmsTrendZones"
            />
          </template>
        </labeled-field>
        <labeled-field
          v-tooltip.bottom="
            'Select surface with 2D trend corresponding to selected zone'
          "
          label="Trend map"
          position="start"
          fixed-width
        >
          <template #default="{ fieldAttrs }">
            <v-select
              v-bind="fieldAttrs"
              v-model="trendMapName"
              :items="availableRmsTrendMaps"
              :disabled="!hasDefinedRmsTrendZone"
            />
          </template>
        </labeled-field>
      </template>
      <relative-standard-deviation
        :value="value"
        @update:error="(e: boolean) => (invalid.relativeStdDev = e)"
      />
    </template>
  </section>
</template>

<script setup lang="ts">
import type { GaussianRandomField } from '@/utils/domain'
import type { TrendType } from '@/utils/domain/gaussianRandomField/trend'

import { notEmpty } from '@/utils'

import LabeledField from '@/components/baseComponents/LabeledField.vue'
import SubsectionTitle from '@/components/baseComponents/headings/SubsectionTitle.vue'
import ItemSelection from '@/components/selection/dropdown/ItemSelection.vue'
import OriginSpecification from '@/components/specification/Trend/Origin/index.vue'
import {
  StackingAngleSpecification,
  CurvatureSpecification,
  DepositionalAzimuthAngle,
  MigrationAngle,
  RelativeSizeOfEllipse,
  RelativeStandardDeviation,
} from '@/components/specification/Trend/InputFields'

import { TREND_NOT_IMPLEMENTED_PREVIEW_VISUALIZATION } from '@/config'
import { useParameterRmsTrendStore } from '@/stores/parameters/rms-trend'
import {
  type TrendMap,
  useParameterRmsTrendMapZoneStore,
} from '@/stores/parameters/rms-trend-map-zones'
import { ref, computed, watch } from 'vue'
import { useConstantsOptionsTrendsStore } from '@/stores/constants/options'

interface Invalid {
  relativeStdDev: boolean
  type: boolean
  azimuth: boolean
  stacking: boolean
  migration: boolean
  curvature: boolean
  origin: boolean
  relativeEllipseSize: boolean
}

const invalid = ref<Invalid>({
  relativeStdDev: false,
  type: false,
  azimuth: false,
  stacking: false,
  migration: false,
  curvature: false,
  origin: false,
  relativeEllipseSize: false,
})

const props = defineProps<{ value: GaussianRandomField }>()
const emit = defineEmits<{
  (event: 'update:error', error: boolean): void
}>()

const trend = computed(() => props.value.trend)

function notOneOf(types: TrendType[]): boolean {
  return types.indexOf(trend.value.type) === -1
}

const availableRmsTrendParameters = computed<string[]>(
  () => useParameterRmsTrendStore().available,
)
const rmsTrendMapZones = computed<TrendMap[]>(
  () => useParameterRmsTrendMapZoneStore().available,
)
const availableRmsTrendZones = computed(() =>
  rmsTrendMapZones.value
    .filter((zone) => zone.representations.length > 0)
    .map(({ name }) => name),
)

const trendMapZoneLookup = computed<Record<string, string[]>>(() => {
  return rmsTrendMapZones.value.reduce(
    (mapping, trendMap) => {
      mapping[trendMap.name] = trendMap.representations
      return mapping
    },
    {} as Record<string, string[]>,
  )
})

const availableRmsTrendMaps = computed(() =>
  trendMapZone.value ? trendMapZoneLookup.value[trendMapZone.value] : [],
)

const availableTrends = computed<string[]>(
  () => useConstantsOptionsTrendsStore().available,
)

const hasLinearProperties = computed(
  () =>
    notEmpty(trendType.value) &&
    notOneOf(TREND_NOT_IMPLEMENTED_PREVIEW_VISUALIZATION),
)

const hasEllipticProperties = computed(
  () => hasLinearProperties.value && notOneOf(['LINEAR']),
)
const hasHyperbolicProperties = computed(
  () => hasEllipticProperties.value && notOneOf(['ELLIPTIC']),
)
const hasEllipticConeProperties = computed(
  () => hasHyperbolicProperties.value && notOneOf(['HYPERBOLIC']),
)

const isRmsParameter = computed(() => trend.value.type === 'RMS_PARAM')
const isRmsTrendMap = computed(() => trend.value.type === 'RMS_TRENDMAP')

const trendType = computed({
  get: () => props.value.trend.type,
  set: (value: TrendType) => {
    if (value === 'HYPERBOLIC' && props.value.trend.curvature.value <= 1) {
      // Curvature for hyperbolic trends must be strictly greater than 1
      props.value.trend.curvature.value = 1.01
    }
    props.value.trend.type = value
  },
})
const trendParameter = computed({
  get: () => props.value.trend.parameter,
  set: (value: string | null) => (props.value.trend.parameter = value),
})
const trendMapName = computed({
  get: () => props.value.trend.trendMapName,
  set: (value: string | null) => (props.value.trend.trendMapName = value),
})
const trendMapZone = computed({
  get: () => props.value.trend.trendMapZone,
  set: (value: string | null) => (props.value.trend.trendMapZone = value),
})
const useTrend = computed({
  get: () => props.value.trend.use,
  set: (value: boolean) => (props.value.trend.use = value),
})

const hasDefinedRmsTrendZone = computed(() => trendMapZone.value != null)

watch(
  invalid,
  (value: Invalid) => {
    const someInvalid = Object.values(value).some((invalid) => invalid)
    emit('update:error', useTrend.value && someInvalid)
  },
  { deep: true },
)
</script>
