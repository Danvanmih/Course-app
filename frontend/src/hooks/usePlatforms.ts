import { useEffect, useState } from 'react'
import { getPlatforms, type Platform } from '../services/platforms'

export type PlatformStatus = 'loading' | 'success' | 'error'

export type PlatformResource = {
  platforms: Platform[]
  status: PlatformStatus
  error: string
  retry: () => void
}

export function usePlatforms(): PlatformResource {
  const [platforms, setPlatforms] = useState<Platform[]>([])
  const [status, setStatus] = useState<PlatformStatus>('loading')
  const [error, setError] = useState('')
  const [requestNumber, setRequestNumber] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadPlatforms() {
      setStatus('loading')
      setError('')

      try {
        const data = await getPlatforms(controller.signal)

        if (controller.signal.aborted) {
          return
        }

        setPlatforms(data)
        setStatus('success')
      } catch (reason) {
        if (controller.signal.aborted) {
          return
        }

        setPlatforms([])
        setStatus('error')
        setError(reason instanceof Error ? reason.message : 'Неизвестная ошибка загрузки.')
      }
    }

    void loadPlatforms()

    return () => controller.abort()
  }, [requestNumber])

  function retry() {
    setRequestNumber((value) => value + 1)
  }

  return { platforms, status, error, retry }
}
