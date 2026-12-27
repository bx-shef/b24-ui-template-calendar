// The legend, event markers and tinted surfaces use the same category token.
export const categoryClasses: Record<Calendar['color'], string> = {
  primary: 'category-primary',
  secondary: 'category-secondary',
  info: 'category-info',
  success: 'category-success',
  warning: 'category-warning',
  error: 'category-error'
}

const componentColors = {
  primary: 'air-primary', secondary: 'air-primary-copilot', info: 'air-primary',
  success: 'air-primary-success', warning: 'air-primary-warning', error: 'air-primary-alert'
} as const

export function calendarComponentColor(color?: Calendar['color']) {
  return componentColors[color ?? 'primary']
}
