"use client"

import { useState, useEffect, useCallback } from "react"

export const useApi = (apiCall, dependencies = []) => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiCall()
      setData(response.data)
    } catch (err) {
      setError(err.message || "An error occurred")
    } finally {
      setLoading(false)
    }
  }, dependencies)

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const refetch = useCallback(() => {
    fetchData()
  }, [fetchData])

  return { data, loading, error, refetch }
}

export const useApiMutation = (apiCall) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const mutate = useCallback(
    async (...args) => {
      try {
        setLoading(true)
        setError(null)
        const response = await apiCall(...args)
        return response.data
      } catch (err) {
        setError(err.message || "An error occurred")
        throw err
      } finally {
        setLoading(false)
      }
    },
    [apiCall],
  )

  return { mutate, loading, error }
}
