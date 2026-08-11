"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, MapPin, Clock } from "lucide-react"

interface AlertRecord {
  id: string
  timestamp: string
  type: string
  location?: { lat: number; lng: number }
  status: "active" | "resolved" | "cancelled"
}

export function AlertHistory() {
  const [alerts, setAlerts] = useState<AlertRecord[]>([])

  useEffect(() => {
    // Fetch alert history from backend
    fetchAlertHistory()
  }, [])

  const fetchAlertHistory = async () => {
    try {
      const response = await fetch("/api/alert-history")
      if (response.ok) {
        const data = await response.json()
        setAlerts(data.alerts || [])
      }
    } catch (error) {
      console.error("Failed to fetch alert history:", error)
      // Mock data for demo
      setAlerts([
        {
          id: "1",
          timestamp: new Date(Date.now() - 86400000).toISOString(),
          type: "emergency",
          location: { lat: 40.7128, lng: -74.006 },
          status: "resolved",
        },
        {
          id: "2",
          timestamp: new Date(Date.now() - 172800000).toISOString(),
          type: "test",
          status: "cancelled",
        },
      ])
    }
  }

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleString()
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "destructive"
      case "resolved":
        return "default"
      case "cancelled":
        return "secondary"
      default:
        return "default"
    }
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Alert History</h2>

      {alerts.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-gray-500">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>No alerts in history</p>
            <p className="text-sm">Your emergency alerts will appear here</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => (
            <Card key={alert.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <div className="bg-red-100 p-2 rounded-full">
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <p className="font-medium capitalize">{alert.type} Alert</p>
                        <Badge variant={getStatusColor(alert.status)}>{alert.status}</Badge>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <div className="flex items-center space-x-1">
                          <Clock className="h-4 w-4" />
                          <span>{formatDate(alert.timestamp)}</span>
                        </div>
                        {alert.location && (
                          <div className="flex items-center space-x-1">
                            <MapPin className="h-4 w-4" />
                            <span>Location recorded</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
