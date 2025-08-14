"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Check, X } from "lucide-react"
import { getFriendRequests, acceptFriendRequest, declineFriendRequest } from "@/lib/friends"

interface FriendRequest {
  id: string
  sender_id: string
  created_at: string
  sender: { username: string }
}

export function FriendRequests() {
  const [requests, setRequests] = useState<FriendRequest[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    loadRequests()
  }, [])

  const loadRequests = async () => {
    try {
      const result = await getFriendRequests()
      if (result.success && result.requests) {
        setRequests(result.requests)
      } else {
        setError(result.error || "Failed to load friend requests")
      }
    } catch (error) {
      setError("An unexpected error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const handleAccept = async (requestId: string) => {
    setProcessingIds((prev) => new Set(prev).add(requestId))
    try {
      const result = await acceptFriendRequest(requestId)
      if (result.success) {
        setRequests(requests.filter((req) => req.id !== requestId))
      } else {
        setError(result.error || "Failed to accept friend request")
      }
    } catch (error) {
      setError("An unexpected error occurred")
    } finally {
      setProcessingIds((prev) => {
        const newSet = new Set(prev)
        newSet.delete(requestId)
        return newSet
      })
    }
  }

  const handleDecline = async (requestId: string) => {
    setProcessingIds((prev) => new Set(prev).add(requestId))
    try {
      const result = await declineFriendRequest(requestId)
      if (result.success) {
        setRequests(requests.filter((req) => req.id !== requestId))
      } else {
        setError(result.error || "Failed to decline friend request")
      }
    } catch (error) {
      setError("An unexpected error occurred")
    } finally {
      setProcessingIds((prev) => {
        const newSet = new Set(prev)
        newSet.delete(requestId)
        return newSet
      })
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  if (isLoading) {
    return <div className="text-center py-8">Loading friend requests...</div>
  }

  if (error) {
    return <div className="text-center py-8 text-destructive">{error}</div>
  }

  if (requests.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No pending friend requests.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {requests.map((request) => (
        <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
              <span className="font-semibold text-primary">{request.sender?.username?.[0]?.toUpperCase() || "?"}</span>
            </div>
            <div>
              <p className="font-medium">{request.sender?.username || "Unknown User"}</p>
              <p className="text-sm text-muted-foreground">Sent on {formatDate(request.created_at)}</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant="default"
              size="sm"
              onClick={() => handleAccept(request.id)}
              disabled={processingIds.has(request.id)}
            >
              <Check className="h-4 w-4 mr-2" />
              Accept
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDecline(request.id)}
              disabled={processingIds.has(request.id)}
            >
              <X className="h-4 w-4 mr-2" />
              Decline
            </Button>
          </div>
        </div>
      ))}
    </div>
  )
}
