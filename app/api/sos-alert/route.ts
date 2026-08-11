export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { location, timestamp, type } = body

    // Send alert to Python backend
    const response = await fetch("http://localhost:8000/api/sos-alert", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        location,
        timestamp,
        type,
        user_id: "user123", // In real app, get from auth
      }),
    })

    if (!response.ok) {
      throw new Error("Failed to send alert to backend")
    }

    const result = await response.json()

    return Response.json({
      success: true,
      alert_id: result.alert_id,
      message: "SOS alert sent successfully",
    })
  } catch (error) {
    console.error("SOS Alert Error:", error)
    return Response.json({ success: false, error: "Failed to send SOS alert" }, { status: 500 })
  }
}
