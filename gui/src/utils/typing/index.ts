export type { Optional, Maybe } from '@/utils/typing/simple'

export interface ListItem<
  T,
  AdditionalProps extends object = Record<string, unknown>,
> {
  value?: T
  title: string
  props?: Partial<{
    disabled: boolean
    help: string
  }> &
    AdditionalProps
}
