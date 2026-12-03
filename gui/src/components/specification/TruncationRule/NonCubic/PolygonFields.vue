<template>
  <div class="d-flex flex-column ga-2">
    <polygon-order :value="value" :rule="rule" :min-polygons="2" />
    <labeled-field label="Angle" position="start" fixed-width>
      <template #prepend>
        <fmu-updatable-toggle
          :model-value="value.angle"
          :disabled="angleDisabled"
          label="Angle"
          @update:model-value="updateAngle"
        />
      </template>
      <template #default="{ fieldAttrs }">
        <numeric-field
          v-bind="fieldAttrs"
          :model-value="value.angle"
          :ranges="{ min: -180.0, max: 180.0 }"
          :disabled="angleDisabled"
          label=""
          variant="outlined"
          enforce-ranges
          allow-negative
          use-modulus
          unit="°"
          @update:model-value="updateAngle"
        />
      </template>
    </labeled-field>
    <labeled-field label="Facies" position="start" fixed-width>
      <template #default="{ fieldAttrs }">
        <background-facies-specification
          v-bind="fieldAttrs"
          :value="value"
          :rule="rule"
        />
      </template>
    </labeled-field>
    <labeled-field
      v-if="hasMultipleFaciesSpecified"
      v-tooltip.bottom="PROBABILITY_FRACTION_HELP"
      label="Probability fraction"
      position="start"
      fixed-width
    >
      <template #default="{ fieldAttrs }">
        <polygon-fraction-field
          v-bind="fieldAttrs"
          :value="value"
          :rule="rule"
        />
      </template>
    </labeled-field>
  </div>
</template>

<script setup lang="ts">
import LabeledField from '@/components/baseComponents/LabeledField.vue'
import FmuUpdatableToggle from '@/components/selection/FmuUpdatableToggle.vue'
import NumericField from '@/components/selection/NumericField.vue'
import PolygonFractionField from '@/components/selection/PolygonFractionField.vue'
import PolygonOrder from '@/components/specification/TruncationRule/order.vue'
import BackgroundFaciesSpecification from '@/components/specification/Facies/background.vue'
import { PROBABILITY_FRACTION_HELP } from '@/components/specification/TruncationRule/helpTexts'

import type NonCubic from '@/utils/domain/truncationRule/nonCubic'
import type NonCubicPolygon from '@/utils/domain/polygon/nonCubic'
import type { MaybeFmuUpdatable } from '@/utils/domain/bases/fmuUpdatable'
import { hasFaciesSpecifiedForMultiplePolygons } from '@/utils/queries'
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    value: NonCubicPolygon
    rule: NonCubic
    // The last polygon is what remains after the others, so its angle is unused
    angleDisabled?: boolean
  }>(),
  { angleDisabled: false },
)

const hasMultipleFaciesSpecified = computed(() =>
  hasFaciesSpecifiedForMultiplePolygons(props.rule.backgroundPolygons),
)

function updateAngle(angle: MaybeFmuUpdatable): void {
  props.value.angle =
    typeof angle === 'number' ? { value: angle, updatable: false } : angle
}
</script>
