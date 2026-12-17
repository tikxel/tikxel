import * as React from "react"
import { Text as TaroText } from "./taro"

export type TextProps = React.ComponentProps<typeof TaroText>

export function Text({ className, ...props }: TextProps) {
  return <TaroText className={className} {...props} />
}
