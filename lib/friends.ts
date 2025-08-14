"use server"

import { createClient } from "@/lib/supabase/server"

// Send a friend request
export async function sendFriendRequest(prevState: any, formData: FormData) {
  try {
    const username = formData.get("username")?.toString()

    if (!username) {
      return { error: "Username is required" }
    }

    const supabase = createClient()

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { error: "You must be logged in to send friend requests" }
    }

    // Find the user by username
    const { data: targetUser, error: userError } = await supabase
      .from("users")
      .select("id, username")
      .eq("username", username)
      .single()

    if (userError || !targetUser) {
      return { error: "User not found" }
    }

    if (targetUser.id === user.id) {
      return { error: "You cannot send a friend request to yourself" }
    }

    // Check if they're already friends
    const { data: existingFriendship } = await supabase
      .from("friendships")
      .select("id")
      .or(
        `and(user1_id.eq.${user.id},user2_id.eq.${targetUser.id}),and(user1_id.eq.${targetUser.id},user2_id.eq.${user.id})`,
      )
      .single()

    if (existingFriendship) {
      return { error: "You are already friends with this user" }
    }

    // Check if there's already a pending request
    const { data: existingRequest } = await supabase
      .from("friend_requests")
      .select("id, status")
      .or(
        `and(sender_id.eq.${user.id},receiver_id.eq.${targetUser.id}),and(sender_id.eq.${targetUser.id},receiver_id.eq.${user.id})`,
      )
      .single()

    if (existingRequest) {
      if (existingRequest.status === "pending") {
        return { error: "Friend request already pending" }
      }
    }

    // Send friend request
    const { error: requestError } = await supabase.from("friend_requests").insert({
      sender_id: user.id,
      receiver_id: targetUser.id,
      status: "pending",
    })

    if (requestError) {
      console.error("Friend request error:", requestError)
      return { error: "Failed to send friend request" }
    }

    return { success: true, message: `Friend request sent to ${username}` }
  } catch (error) {
    console.error("Error sending friend request:", error)
    return { error: "An unexpected error occurred" }
  }
}

// Accept a friend request
export async function acceptFriendRequest(requestId: string) {
  try {
    const supabase = createClient()

    const { error } = await supabase
      .from("friend_requests")
      .update({ status: "accepted", updated_at: new Date().toISOString() })
      .eq("id", requestId)

    if (error) {
      console.error("Accept friend request error:", error)
      return { error: "Failed to accept friend request" }
    }

    return { success: true }
  } catch (error) {
    console.error("Error accepting friend request:", error)
    return { error: "An unexpected error occurred" }
  }
}

// Decline a friend request
export async function declineFriendRequest(requestId: string) {
  try {
    const supabase = createClient()

    const { error } = await supabase
      .from("friend_requests")
      .update({ status: "declined", updated_at: new Date().toISOString() })
      .eq("id", requestId)

    if (error) {
      console.error("Decline friend request error:", error)
      return { error: "Failed to decline friend request" }
    }

    return { success: true }
  } catch (error) {
    console.error("Error declining friend request:", error)
    return { error: "An unexpected error occurred" }
  }
}

// Remove a friend
export async function removeFriend(friendId: string) {
  try {
    const supabase = createClient()

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { error: "You must be logged in" }
    }

    // Remove friendship
    const { error } = await supabase
      .from("friendships")
      .delete()
      .or(`and(user1_id.eq.${user.id},user2_id.eq.${friendId}),and(user1_id.eq.${friendId},user2_id.eq.${user.id})`)

    if (error) {
      console.error("Remove friend error:", error)
      return { error: "Failed to remove friend" }
    }

    return { success: true }
  } catch (error) {
    console.error("Error removing friend:", error)
    return { error: "An unexpected error occurred" }
  }
}

// Get user's friends list
export async function getFriends() {
  try {
    const supabase = createClient()

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { error: "You must be logged in" }
    }

    // Get friends with their usernames
    const { data: friendships, error } = await supabase
      .from("friendships")
      .select(`
        id,
        user1_id,
        user2_id,
        created_at,
        user1:user1_id(username),
        user2:user2_id(username)
      `)
      .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Get friends error:", error)
      return { error: "Failed to load friends" }
    }

    // Format friends list
    const friends =
      friendships?.map((friendship) => {
        const isUser1 = friendship.user1_id === user.id
        return {
          id: isUser1 ? friendship.user2_id : friendship.user1_id,
          username: isUser1 ? friendship.user2?.username : friendship.user1?.username,
          friendshipId: friendship.id,
          createdAt: friendship.created_at,
        }
      }) || []

    return { success: true, friends }
  } catch (error) {
    console.error("Error getting friends:", error)
    return { error: "An unexpected error occurred" }
  }
}

// Get pending friend requests
export async function getFriendRequests() {
  try {
    const supabase = createClient()

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { error: "You must be logged in" }
    }

    // Get pending requests received by user
    const { data: requests, error } = await supabase
      .from("friend_requests")
      .select(`
        id,
        sender_id,
        created_at,
        sender:sender_id(username)
      `)
      .eq("receiver_id", user.id)
      .eq("status", "pending")
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Get friend requests error:", error)
      return { error: "Failed to load friend requests" }
    }

    return { success: true, requests: requests || [] }
  } catch (error) {
    console.error("Error getting friend requests:", error)
    return { error: "An unexpected error occurred" }
  }
}
