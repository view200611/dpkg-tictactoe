"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { UserMinus, MessageCircle } from "lucide-react"
import { getFriends, removeFriend } from "@/lib/friends"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface Friend {
  id: string
  username: string
  friendshipId: string
  createdAt: string
}

export function FriendsList() {
  const [friends, setFriends] = useState<Friend[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    loadFriends()
  }, [])

  const loadFriends = async () => {
    try {
      const result = await getFriends()
      if (result.success && result.friends) {
        setFriends(result.friends)
      } else {
        setError(result.error || "Failed to load friends")
      }
    } catch (error) {
      setError("An unexpected error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const handleRemoveFriend = async (friendId: string, username: string) => {
    try {
      const result = await removeFriend(friendId)
      if (result.success) {
        setFriends(friends.filter((friend) => friend.id !== friendId))
      } else {
        setError(result.error || "Failed to remove friend")
      }
    } catch (error) {
      setError("An unexpected error occurred")
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  if (isLoading) {
    return <div className="text-center py-8">Loading friends...</div>
  }

  if (error) {
    return <div className="text-center py-8 text-destructive">{error}</div>
  }

  if (friends.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground mb-4">You don't have any friends yet.</p>
        <p className="text-sm text-muted-foreground">Add friends to play together!</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {friends.map((friend) => (
        <div key={friend.id} className="flex items-center justify-between p-4 border rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
              <span className="font-semibold text-primary">{friend.username?.[0]?.toUpperCase() || "?"}</span>
            </div>
            <div>
              <p className="font-medium">{friend.username || "Unknown User"}</p>
              <p className="text-sm text-muted-foreground">Friends since {formatDate(friend.createdAt)}</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <MessageCircle className="h-4 w-4 mr-2" />
              Chat
            </Button>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <UserMinus className="h-4 w-4 mr-2" />
                  Remove
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Remove Friend</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to remove {friend.username} from your friends list? This action cannot be
                    undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => handleRemoveFriend(friend.id, friend.username)}>
                    Remove Friend
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      ))}
    </div>
  )
}
