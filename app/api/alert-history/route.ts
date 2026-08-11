export async function GET() {
  try {
    const response = await fetch("http://localhost:8000/api/alert-history")
    const data = await response.json()

    return Response.json(data)
  } catch (error) {
    return Response.json({ alerts: [] })
  }
}
