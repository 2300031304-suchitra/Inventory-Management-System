"use client"
import { useState, useEffect } from "react"
import { WifiOff, RefreshCw } from "lucide-react"
import { healthCheck } from "../services/api"

const ConnectionStatus = () => {
  const [status, setStatus] = useState("checking")
  const [lastChecked, setLastChecked] = useState(null)

  const checkConnection = async () => {
    setStatus("checking")
    const result = await healthCheck()
    setStatus(result.status)
    setLastChecked(new Date())
  }

  useEffect(() => {
    checkConnection()

    // Check connection every 30 seconds
    const interval = setInterval(checkConnection, 30000)

    return () => clearInterval(interval)
  }, [])

  if (status === "connected") return null // Don't show when connected

  return (
    <div
      className={`fixed top-4 right-4 z-50 p-3 rounded-lg shadow-lg ${
        status === "checking" ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-800"
      }`}
    >
      <div className="flex items-center space-x-2">
        {status === "checking" ? <RefreshCw className="h-4 w-4 animate-spin" /> : <WifiOff className="h-4 w-4" />}
        <span className="text-sm font-medium">
          {status === "checking" ? "Checking connection..." : "Backend disconnected"}
        </span>
        {status === "disconnected" && (
          <button onClick={checkConnection} className="ml-2 text-xs underline hover:no-underline">
            Retry
          </button>
        )}
      </div>
      {lastChecked && status === "disconnected" && (
        <p className="text-xs mt-1">Last checked: {lastChecked.toLocaleTimeString()}</p>
      )}
    </div>
  )
}

export default ConnectionStatus
