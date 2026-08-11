"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Phone, Plus, Trash2, User } from "lucide-react"

interface Contact {
  id: string
  name: string
  phone: string
  relationship: string
}

export function ContactsList() {
  const [contacts, setContacts] = useState<Contact[]>([
    { id: "1", name: "Emergency Services", phone: "911", relationship: "Emergency" },
    { id: "2", name: "John Doe", phone: "+1234567890", relationship: "Family" },
    { id: "3", name: "Jane Smith", phone: "+0987654321", relationship: "Friend" },
  ])

  const [showAddForm, setShowAddForm] = useState(false)
  const [newContact, setNewContact] = useState({ name: "", phone: "", relationship: "" })

  const addContact = async () => {
    if (newContact.name && newContact.phone) {
      const contact: Contact = {
        id: Date.now().toString(),
        ...newContact,
      }

      setContacts([...contacts, contact])
      setNewContact({ name: "", phone: "", relationship: "" })
      setShowAddForm(false)

      // Send to backend
      try {
        await fetch("/api/contacts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(contact),
        })
      } catch (error) {
        console.error("Failed to save contact:", error)
      }
    }
  }

  const removeContact = async (id: string) => {
    setContacts(contacts.filter((c) => c.id !== id))

    try {
      await fetch(`/api/contacts/${id}`, { method: "DELETE" })
    } catch (error) {
      console.error("Failed to delete contact:", error)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Emergency Contacts</h2>
        <Button onClick={() => setShowAddForm(!showAddForm)} size="sm">
          <Plus className="h-4 w-4 mr-1" />
          Add
        </Button>
      </div>

      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Add New Contact</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={newContact.name}
                onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                placeholder="Contact name"
              />
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={newContact.phone}
                onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                placeholder="+1234567890"
              />
            </div>
            <div>
              <Label htmlFor="relationship">Relationship</Label>
              <Input
                id="relationship"
                value={newContact.relationship}
                onChange={(e) => setNewContact({ ...newContact, relationship: e.target.value })}
                placeholder="Family, Friend, etc."
              />
            </div>
            <div className="flex space-x-2">
              <Button onClick={addContact} className="flex-1">
                Add Contact
              </Button>
              <Button variant="outline" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {contacts.map((contact) => (
          <Card key={contact.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="bg-blue-100 p-2 rounded-full">
                    <User className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">{contact.name}</p>
                    <p className="text-sm text-gray-600">{contact.phone}</p>
                    <p className="text-xs text-gray-500">{contact.relationship}</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button size="sm" variant="outline">
                    <Phone className="h-4 w-4" />
                  </Button>
                  {contact.id !== "1" && (
                    <Button size="sm" variant="outline" onClick={() => removeContact(contact.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
