<template>
  <div class="d-flex flex-column ga-3">
    <div class="d-flex flex-column ga-2">
      <split-direction :value="value" />
      <labeled-field label="Split into" position="start" fixed-width>
        <template #default="{ fieldAttrs }">
          <numeric-field
            v-bind="fieldAttrs"
            v-model="splitInto"
            :ranges="{ min: 2, max: Number.POSITIVE_INFINITY }"
            label=""
            variant="outlined"
            enforce-ranges
            discrete
          />
        </template>
      </labeled-field>
    </div>
    <div class="d-flex align-center justify-center ga-3">
      <hover-helper v-slot="{ isHovering }">
        <floating-tooltip
          :shown="isHovering"
          :disabled="canSplit"
          placement="bottom"
        >
          <action-button :disabled="!canSplit" @click="split">
            Split
          </action-button>
          <template #popper>{{ splitError }}</template>
        </floating-tooltip>
      </hover-helper>
      <hover-helper v-slot="{ isHovering }">
        <floating-tooltip
          :shown="isHovering"
          :disabled="canMerge"
          placement="bottom"
        >
          <action-button :disabled="!canMerge" @click="merge">
            Merge
          </action-button>
          <template #popper>{{ mergeError }}</template>
        </floating-tooltip>
      </hover-helper>
      <help-icon>
        Click in the figure below to select the polygons to split, or merge (up
        to {{ maxLevel }} levels).<br />
        When finished, assign facies to the polygons in the table below it.
      </help-icon>
    </div>
    <cubic-topology-specification
      v-if="value.backgroundPolygons.length > 0"
      v-model="selected as CubicPolygon[]"
      :rule="value"
      class="align-self-center"
    />
  </div>
</template>

<script setup lang="ts">
import { DEFAULT_CUBIC_LEVELS } from '@/config'
import { getId } from '@/utils'

import ActionButton from '@/components/baseComponents/ActionButton.vue'
import HelpIcon from '@/components/baseComponents/HelpIcon.vue'
import LabeledField from '@/components/baseComponents/LabeledField.vue'
import SplitDirection from '@/components/specification/TruncationRule/Cubic/table/specification/splitDirection.vue'
import CubicTopologySpecification from '@/components/specification/TruncationRule/Cubic/table/specification/specification.vue'
import NumericField from '@/components/selection/NumericField.vue'
import HoverHelper from '@/components/selection/dropdown/HoverHelper.vue'

import type { Cubic, CubicPolygon } from '@/utils/domain'
import { ref, computed } from 'vue'
import { useTruncationRuleStore } from '@/stores/truncation-rules'

const props = defineProps<{ value: Cubic }>()
const ruleStore = useTruncationRuleStore()

const splitInto = ref(2)
const selected = ref<CubicPolygon[]>([])

function split() {
  const polygon =
    selected.value.length > 0
      ? (selected.value.pop() as CubicPolygon)
      : props.value.root
  if (!polygon) {
    throw new Error('The truncation rule has no root')
  }
  ruleStore.split(props.value, polygon, splitInto.value)
}

function merge() {
  ruleStore.merge(
    props.value,
    selected.value.splice(0, selected.value.length) as CubicPolygon[],
  )
}

const canSplit = computed(
  () =>
    (selected.value.length === 1 ||
      props.value.backgroundPolygons.length === 0) &&
    canSplitDeeper.value,
)

const canMerge = computed(
  () => selected.value.length >= 2 && singleParentSelected.value,
)
const maxLevel = DEFAULT_CUBIC_LEVELS
const canSplitDeeper = computed(() =>
  selected.value.length > 0
    ? selected.value.every((polygon) => polygon.atLevel < maxLevel)
    : true,
)

const splitError = computed(() => {
  if (canSplit.value) return ''
  if (!canSplitDeeper.value)
    return `A Cubic truncation rule may only be split into ${maxLevel} levels`
  if (selected.value.length > 1)
    return 'Only a single polygon may be split at the time'
  if (selected.value.length === 0)
    return 'Click on the polygon that should be split'
  return undefined
})

const mergeError = computed(() => {
  if (canMerge.value) return ''

  const length = selected.value.length
  if (length === 0) return 'No polygons are selected for merging'
  if (length === 1) return 'A single polygon cannot be merged into itself'
  if (!singleParentSelected.value)
    return 'Only polygons having the same parent may be merged'
  return 'Unable to merge'
})

const singleParentSelected = computed(() => {
  const parents = selected.value.reduce(
    (parents, polygon) => parents.add(getId(polygon.parent)),
    new Set(),
  )
  return parents.size === 1
})
</script>
