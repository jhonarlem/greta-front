export type UiTone = 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'error' | 'neutral'

export const toneChipClasses: Record<UiTone, string> = {
  primary: 'bg-primary/10 text-primary',
  secondary: 'bg-secondary/10 text-secondary',
  success: 'bg-success/10 text-success',
  info: 'bg-info/10 text-info',
  warning: 'bg-warning/10 text-warning',
  error: 'bg-error/10 text-error',
  neutral: 'bg-elevated text-toned'
}
