"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Volume2, MapPin, Shield } from "lucide-react"

export function SettingsPanel() {
  const [settings, setSettings] = useState({
    soundAlerts: true,
    locationSharing: true,
    autoCall911: false,
    vibration: true,
    emergencyMessage: "This is an emergency! I need help immediately.",
  })

  const updateSetting = (key: string, value: boolean | string) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  const saveSettings = async () => {
    try {
      await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      })
      alert("Settings saved successfully!")
    } catch (error) {
      console.error("Failed to save settings:", error)
      alert("Failed to save settings")
    }
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Settings</h2>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center space-x-2">
            <Volume2 className="h-5 w-5" />
            <span>Sound & Alerts</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Sound Alerts</Label>
              <p className="text-sm text-gray-600">Play emergency sound when SOS is triggered</p>
            </div>
            <Switch
              checked={settings.soundAlerts}
              onCheckedChange={(checked) => updateSetting("soundAlerts", checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Vibration</Label>
              <p className="text-sm text-gray-600">Vibrate device during emergency</p>
            </div>
            <Switch checked={settings.vibration} onCheckedChange={(checked) => updateSetting("vibration", checked)} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center space-x-2">
            <MapPin className="h-5 w-5" />
            <span>Location & Privacy</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Location Sharing</Label>
              <p className="text-sm text-gray-600">Share location with emergency contacts</p>
            </div>
            <Switch
              checked={settings.locationSharing}
              onCheckedChange={(checked) => updateSetting("locationSharing", checked)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center space-x-2">
            <Shield className="h-5 w-5" />
            <span>Emergency Response</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Auto Call 911</Label>
              <p className="text-sm text-gray-600">Automatically call emergency services</p>
            </div>
            <Switch
              checked={settings.autoCall911}
              onCheckedChange={(checked) => updateSetting("autoCall911", checked)}
            />
          </div>

          <div className="space-y-2">
            <Label>Emergency Message</Label>
            <Input
              value={settings.emergencyMessage}
              onChange={(e) => updateSetting("emergencyMessage", e.target.value)}
              placeholder="Custom emergency message"
            />
            <p className="text-xs text-gray-500">This message will be sent to your emergency contacts</p>
          </div>
        </CardContent>
      </Card>

      <Button onClick={saveSettings} className="w-full">
        Save Settings
      </Button>
    </div>
  )
}
