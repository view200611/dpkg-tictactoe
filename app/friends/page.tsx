import { Suspense } from "react"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FriendsList } from "@/components/friends-list"
import { FriendRequests } from "@/components/friend-requests"
import { AddFriend } from "@/components/add-friend"

export default async function FriendsPage() {
  const supabase = createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 text-slate-500 text-slate-800 text-slate-950 text-slate-600 text-slate-500 text-slate-200 text-slate-100 text-slate-50 text-transparent text-black text-transparent text-slate-500 text-slate-500 text-slate-400 text-slate-200 text-slate-500 text-slate-500 text-slate-600 text-slate-700 text-slate-900 text-slate-300 text-slate-200 text-slate-500 text-slate-600 text-slate-700 text-slate-400 text-slate-300 text-slate-200 text-slate-100 text-slate-50 text-white text-slate-50 text-white text-transparent">Friends</h1>
        <p className="text-gray-500value="friends">My Friends</TabsTrigger>
          <TabsTrigger value="requests">Friend Requests</TabsTrigger>
          <TabsTrigger value="add">Add Friend</TabsTrigger>
        </TabsList>

        <TabsContent value="friends">
          <Card>
            <CardHeader>
              <CardTitle>Your Friends</CardTitle>
            </CardHeader>
            <CardContent>
              <Suspense fallback={<div>Loading friends...</div>}>
                <FriendsList />
              </Suspense>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="requests">
          <Card>
            <CardHeader>
              <CardTitle>Friend Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <Suspense fallback={<div>Loading requests...</div>}>
                <FriendRequests />
              </Suspense>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="add">
          <Card>
            <CardHeader>
              <CardTitle>Add Friend</CardTitle>
            </CardHeader>
            <CardContent>
              < className="" className="border-transparent" className="border-black" className="border-slate-100" className="border-transparent" className="" className="border-white" className="border-black" className="border-slate-600"AddFriend />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
