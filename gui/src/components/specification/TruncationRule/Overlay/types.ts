import type { OverlayPolygon } from '@/utils/domain'
import type { ID } from '@/utils/domain/types'

// An empty 'id' is a group yet to be given its background facies
export type OverlayGroup = { id: ID; polygons: OverlayPolygon[] }
