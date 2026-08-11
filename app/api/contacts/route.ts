export async function GET() {
  try {
    const response = await fetch("http://localhost:8000/api/contacts")
    const data = await response.json()

    return Response.json(data)
  } catch (error) {
    return Response.json({ contacts: [] })
  }
}

export async function POST(request: Request) {
  try {
    const contact = await request.json()

    const response = await fetch("http://localhost:8000/api/contacts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(contact),
    })

    const result = await response.json()
    return Response.json(result)
  } catch (error) {
    return Response.json({ error: "Failed to save contact" }, { status: 500 })
  }
}
