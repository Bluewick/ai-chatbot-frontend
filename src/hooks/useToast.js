import { anchoredToastManager, toastManager } from '@/components/ui/toast'

export const appToast = {
  add(options) {
    return toastManager.add(options)
  },
  success(title, description, options = {}) {
    return toastManager.add({
      title,
      description,
      type: 'success',
      ...options,
    })
  },
  error(title, description, options = {}) {
    return toastManager.add({
      title,
      description,
      type: 'error',
      ...options,
    })
  },
  warning(title, description, options = {}) {
    return toastManager.add({
      title,
      description,
      type: 'warning',
      ...options,
    })
  },
  info(title, description, options = {}) {
    return toastManager.add({
      title,
      description,
      type: 'info',
      ...options,
    })
  },
  loading(title, description, options = {}) {
    return toastManager.add({
      title,
      description,
      type: 'loading',
      ...options,
    })
  },
  close(toastId) {
    toastManager.close(toastId)
  },
  anchored(anchorElement, title, options = {}) {
    if (!anchorElement) return null
    return anchoredToastManager.add({
      title,
      data: {
        tooltipStyle: options.tooltipStyle ?? true,
        ...options.data,
      },
      positionerProps: {
        anchor: anchorElement,
        sideOffset: options.sideOffset ?? 6,
      },
      timeout: options.timeout ?? 1800,
      type: options.type,
    })
  },
}

export function useToast() {
  return appToast
}

export default useToast
