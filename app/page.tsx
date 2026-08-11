"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Phone, MapPin, Volume2, Settings, History, Shield } from "lucide-react"
import { EmergencyButton } from "@/components/emergency-button"
import { ContactsList } from "@/components/contacts-list"
import { AlertHistory } from "@/components/alert-history"
import { SettingsPanel } from "@/components/settings-panel"

export default function SOSApp() {
  const [activeTab, setActiveTab] = useState("home")
  const [isEmergencyActive, setIsEmergencyActive] = useState(false)
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null)

  useEffect(() => {
    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })
        },
        (error) => {
          console.error("Error getting location:", error)
        },
      )
    }
  }, [])

  const handleEmergencyTrigger = async () => {
    setIsEmergencyActive(true)

    // Send SOS alert to backend
    try {
      const response = await fetch("/api/sos-alert", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          location: location,
          timestamp: new Date().toISOString(),
          type: "emergency",
        }),
      })

      if (response.ok) {
        console.log("SOS alert sent successfully")
      }
    } catch (error) {
      console.error("Failed to send SOS alert:", error)
    }

    // Auto-deactivate after 30 seconds
    setTimeout(() => {
      setIsEmergencyActive(false)
    }, 30000)
  }

  const renderContent = () => {
    switch (activeTab) {
      case "home":
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h1 className="text-2xl font-bold text-gray-900">SOS Alert</h1>
              <p className="text-gray-600">Emergency assistance at your fingertips</p>
            </div>

            <Card className="bg-gradient-to-br from-red-50 to-orange-50 border-red-200">
              <CardContent className="p-6">
                <EmergencyButton isActive={isEmergencyActive} onTrigger={handleEmergencyTrigger} />
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <MapPin className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <p className="text-sm font-medium">Location</p>
                  <p className="text-xs text-gray-600">{location ? "GPS Active" : "Getting location..."}</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 text-center">
                  <Volume2 className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <p className="text-sm font-medium">Sound Alert</p>
                  <p className="text-xs text-gray-600">Ready</p>
                </CardContent>
              </Card>
            </div>

            {isEmergencyActive && (
              <Card className="bg-red-50 border-red-200">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                    <div>
                      <p className="font-medium text-red-800">Emergency Alert Active</p>
                      <p className="text-sm text-red-600">Notifying emergency contacts...</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )
      case "contacts":
        return <ContactsList />
      case "history":
        return <AlertHistory />
      case "settings":
        return <SettingsPanel />
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile App Container */}
      <div className="max-w-md mx-auto bg-white min-h-screen shadow-xl">
        {/* Header */}
        <div className="bg-red-600 text-white p-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Shield className="h-6 w-6" />
            <span className="font-bold">SOS Alert</span>
          </div>
          {isEmergencyActive && (
            <Badge variant="destructive" className="animate-pulse">
              ACTIVE
            </Badge>
          )}
        </div>

        {/* Content */}
        <div className="p-4 pb-20">{renderContent()}</div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-200">
          <div className="grid grid-cols-4 gap-1">
            <Button
              variant={activeTab === "home" ? "default" : "ghost"}
              className="rounded-none h-16 flex-col space-y-1"
              onClick={() => setActiveTab("home")}
            >
              <Shield className="h-5 w-5" />
              <span className="text-xs">Home</span>
            </Button>
            <Button
              variant={activeTab === "contacts" ? "default" : "ghost"}
              className="rounded-none h-16 flex-col space-y-1"
              onClick={() => setActiveTab("contacts")}
            >
              <Phone className="h-5 w-5" />
              <span className="text-xs">Contacts</span>
            </Button>
            <Button
              variant={activeTab === "history" ? "default" : "ghost"}
              className="rounded-none h-16 flex-col space-y-1"
              onClick={() => setActiveTab("history")}
            >
              <History className="h-5 w-5" />
              <span className="text-xs">History</span>
            </Button>
            <Button
              variant={activeTab === "settings" ? "default" : "ghost"}
              className="rounded-none h-16 flex-col space-y-1"
              onClick={() => setActiveTab("settings")}
            >
              <Settings className="h-5 w-5" />
              <span className="text-xs">Settings</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
