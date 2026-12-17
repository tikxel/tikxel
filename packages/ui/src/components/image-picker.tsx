import { cn } from "../lib/cn"
import { Box, Pressable, Text, type BoxProps } from "../primitives"
import { Image as TaroImage } from "../primitives/taro"
import { Icon } from "./icon"

export type ImagePickerFile = {
  id: string
  progress?: number
  status?: "idle" | "uploading" | "error"
  url: string
}

export type ImagePickerProps = BoxProps & {
  deletable?: boolean
  disabled?: boolean
  files?: ImagePickerFile[]
  maxCount?: number
  onAdd?: () => void
  onChoose?: () => void
  onPreview?: (file: ImagePickerFile, index: number) => void
  onRemove?: (file: ImagePickerFile) => void
  showCount?: boolean
}

export function ImagePicker({
  className,
  deletable = true,
  disabled = false,
  files = [],
  maxCount = 9,
  onAdd,
  onChoose,
  onPreview,
  onRemove,
  showCount = true,
  ...props
}: ImagePickerProps) {
  const canAdd = files.length < maxCount && !disabled
  const handleAdd = onChoose ?? onAdd

  return (
    <Box
      className={cn("flex flex-row flex-wrap gap-1.5", disabled && "opacity-60", className)}
      data-count={files.length}
      data-disabled={disabled ? "true" : undefined}
      data-state={files.length < maxCount ? "default" : "full"}
      {...props}
    >
      {files.map((file, index) => (
        <Pressable
          key={file.id}
          className="relative box-border h-20 w-column-3 overflow-hidden rounded-lg border border-border bg-muted"
          data-file-status={file.status ?? "idle"}
          data-state="file"
          onClick={() => {
            if (disabled) return
            onPreview?.(file, index)
          }}
        >
          <TaroImage className="h-full w-full" mode="aspectFill" src={file.url} />

          {file.status === "uploading" ? (
            <Box
              className="absolute inset-0 flex flex-col items-center justify-center gap-1 tikxel-backdrop text-background"
              data-role="image-picker-uploading"
            >
              <Icon className="animate-spin" name="loader-circle" size="sm" tone="primary-foreground" />
              <Text className="text-xs font-medium text-background">
                {file.progress !== undefined ? `${file.progress}%` : "上传中"}
              </Text>
            </Box>
          ) : null}

          {file.status === "error" ? (
            <Box
              className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-destructive text-destructive-foreground"
              data-role="image-picker-error"
            >
              <Icon name="alert-circle" size="sm" tone="primary-foreground" />
              <Text className="text-xs font-medium text-destructive-foreground">上传失败</Text>
            </Box>
          ) : null}

          {deletable && !disabled ? (
            <Pressable
              className="absolute right-1 top-1 z-10 flex flex-row h-5 w-5 items-center justify-center rounded-full tikxel-backdrop"
              data-role="image-picker-remove"
              onClick={(event) => {
                event?.stopPropagation?.()
                onRemove?.(file)
              }}
            >
              <Icon name="x" size="xs" tone="primary-foreground" />
            </Pressable>
          ) : null}
        </Pressable>
      ))}
      {canAdd ? (
        <Pressable
          className="box-border flex h-20 w-column-3 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border bg-muted"
          data-state="add"
          onClick={handleAdd}
        >
          <Icon name="plus" size="default" tone="muted" />
          {showCount ? (
            <Text className="text-xs text-muted-foreground">
              {files.length}/{maxCount}
            </Text>
          ) : null}
        </Pressable>
      ) : null}
    </Box>
  )
}
