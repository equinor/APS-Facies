<template>
  <div class="d-flex flex-column ga-3 px-2 pb-2">
    <hover-helper v-slot="{ isHovering }">
      <floating-tooltip
        :shown="isHovering"
        :disabled="canAddGroup"
        placement="bottom"
      >
        <action-button block :disabled="!canAddGroup" @click="addGroup">
          Add overlay facies
        </action-button>
        <template #popper>{{ addGroupError }}</template>
      </floating-tooltip>
    </hover-helper>
    <!-- Keyed by position, so the card of a new group is not remounted
         (closing its menu) once the group exists -->
    <overlay-group-card
      v-for="(group, index) in groups"
      :key="index"
      :value="group"
      :rule="value"
      :index="index"
      @remove="removeGroup(group)"
    />
  </div>
</template>

<script
  setup
  lang="ts"
  generic="
    T extends OverlayPolygon,
    S extends PolygonSerialization,
    P extends PolygonSpecification,
    RULE extends
      | OverlayTruncationRule<T, S, P>
      | InstantiatedOverlayTruncationRule
  "
>
import ActionButton from '@/components/baseComponents/ActionButton.vue'
import HoverHelper from '@/components/selection/dropdown/HoverHelper.vue'
import OverlayGroupCard from './GroupCard.vue'

import type {
  PolygonSerialization,
  PolygonSpecification,
} from '@/utils/domain/polygon/base'
import type {
  InstantiatedOverlayTruncationRule,
  OverlayPolygon,
} from '@/utils/domain'
import type OverlayTruncationRule from '@/utils/domain/truncationRule/overlay'
import type { ID } from '@/utils/domain/types'
import type { OverlayGroup } from './types'

import { computed, ref, watch } from 'vue'
import { useFaciesStore } from '@/stores/facies'
import { useTruncationRuleStore } from '@/stores/truncation-rules'

const props = defineProps<{ value: RULE }>()

const faciesStore = useFaciesStore()
const ruleStore = useTruncationRuleStore()

const existingGroups = computed<OverlayGroup[]>(() => {
  const polygonsByGroup = new Map<ID, OverlayPolygon[]>()
  for (const polygon of props.value.overlayPolygons) {
    const polygons = polygonsByGroup.get(polygon.group.id) ?? []
    polygons.push(polygon)
    polygonsByGroup.set(polygon.group.id, polygons)
  }
  return [...polygonsByGroup].map(([id, polygons]) => ({ id, polygons }))
})

// A group is only created once its first background facies is chosen
const addingGroup = ref(false)
const groups = computed<OverlayGroup[]>(() =>
  addingGroup.value
    ? [...existingGroups.value, { id: '', polygons: [] }]
    : existingGroups.value,
)
watch(
  () => existingGroups.value.length,
  (count, previous) => {
    if (count > previous) addingGroup.value = false
  },
)

const hasBackgroundFacies = computed(() =>
  props.value.backgroundPolygons.some((polygon) => !!polygon.facies),
)
const hasAvailableBackgroundFacies = computed(() =>
  faciesStore.available.some((facies) =>
    faciesStore.availableForBackgroundFacies(props.value, facies),
  ),
)

const addGroupError = computed(() => {
  if (addingGroup.value) return 'Select the background facies first'
  if (!hasBackgroundFacies.value) return 'No background facies are given'
  if (!hasAvailableBackgroundFacies.value)
    return 'All background facies are already covered by overlay facies'
  return ''
})
const canAddGroup = computed(() => !addGroupError.value)

function addGroup(): void {
  addingGroup.value = true
}

// The store removes the facies group along with its last polygon
function removeGroup(group: OverlayGroup): void {
  if (!group.id) {
    addingGroup.value = false
    return
  }
  const rule = props.value as OverlayTruncationRule<T, S, P>
  for (const polygon of group.polygons) {
    ruleStore.removePolygon(rule, polygon)
  }
}
</script>
