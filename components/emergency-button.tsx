"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { AlertTriangle } from "lucide-react"

interface EmergencyButtonProps {
  isActive: boolean
  onTrigger: () => void
}

export function EmergencyButton({ isActive, onTrigger }: EmergencyButtonProps) {
  const [isPressed, setIsPressed] = useState(false)

  const handlePress = () => {
    setIsPressed(true)
    onTrigger()

    // Generate emergency sound using Web Audio API
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()

      // Create emergency siren sound
      const playEmergencySound = () => {
        const oscillator = audioContext.createOscillator()
        const gainNode = audioContext.createGain()

        oscillator.connect(gainNode)
        gainNode.connect(audioContext.destination)

        // Create siren effect
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime)
        oscillator.frequency.exponentialRampToValueAtTime(1200, audioContext.currentTime + 0.5)
        oscillator.frequency.exponentialRampToValueAtTime(800, audioContext.currentTime + 1)

        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1)

        oscillator.start(audioContext.currentTime)
        oscillator.stop(audioContext.currentTime + 1)
      }

      // Play sound 3 times
      playEmergencySound()
      setTimeout(playEmergencySound, 1200)
      setTimeout(playEmergencySound, 2400)
    } catch (error) {
      console.error("Could not play emergency sound:", error)
      // Fallback: try to vibrate if available
      if (navigator.vibrate) {
        navigator.vibrate([200, 100, 200, 100, 200])
      }
    }

    setTimeout(() => setIsPressed(false), 200)
  }

  return (
    <div className="text-center space-y-4">
      <Button
        onClick={handlePress}
        disabled={isActive}
        className={`
          w-32 h-32 rounded-full text-white font-bold text-lg
          ${isActive ? "bg-red-800 animate-pulse" : "bg-red-600 hover:bg-red-700 active:bg-red-800"}
          ${isPressed ? "scale-95" : "scale-100"}
          transition-all duration-200 shadow-lg
        `}
      >
        <div className="flex flex-col items-center space-y-2">
          <AlertTriangle className="h-8 w-8" />
          <span>{isActive ? "ACTIVE" : "SOS"}</span>
        </div>
      </Button>

      <div className="space-y-2">
        <p className="text-sm font-medium text-gray-700">
          {isActive ? "Emergency alert sent!" : "Press for emergency"}
        </p>
        <p className="text-xs text-gray-500">
          {isActive ? "Help is on the way. Stay calm." : "Hold for 3 seconds to activate"}
        </p>
      </div>
    </div>
  )
}
