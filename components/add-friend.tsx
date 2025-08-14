"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { UserPlus } from "lucide-react"
import { sendFriendRequest } from "@/lib/friends"
import { useFormState } from "react-dom"

export function AddFriend() {
  const [username, setUsername] = useState("")
  const [state, formAction] = useFormState(sendFriendRequest, { error: "", success: false, message: "" })

  const handleSubmit = async (formData: FormData) => {
    formData.append("username", username)
    await formAction(formData)

    if (state.success) {
      setUsername("")
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm text-muted-foreground mb-4">
          Enter a username to send a friend request. They'll be able to accept or decline your request.
        </p>
      </div>

      <form action={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="username">Username</Label>
          <Input
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter username..."
            required
          />
        </div>

        <Button type="submit" disabled={!username.trim()}>
          <UserPlus className="h-4 w-4 mr-2" />
          Send Friend Request
        </Button>

        {state.error && <div className="text-sm text-destructive">{state.error}</div>}

        {state.success && state.message && <div className="text-sm text-green-600">{state.message}</div>}
      </form>
    </div>
  )
}
