import { useEffect } from 'react'

const APP_SUFFIX = 'AI Assistant Workspace'

export function useDocumentTitle(pageTitle) {
  useEffect(() => {
    if (typeof document === 'undefined') return
    document.title = pageTitle
      ? `${pageTitle} | ${APP_SUFFIX}`
      : APP_SUFFIX
  }, [pageTitle])
}

export default useDocumentTitle
