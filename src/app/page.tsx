"use client"

import { useState, useEffect } from "react"
import { useSession, signIn, signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Bottle, Send, MessageSquare } from "lucide-react"
import { useRouter } from "next/navigation"

export default function HomePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [bottleContent, setBottleContent] = useState("")
  const [bottles, setBottles] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  useEffect(() => {
    if (session && status === "authenticated") {
      router.push("/dashboard")
    }
  }, [session, status, router])

  const throwBottle = async () => {
    if (!bottleContent.trim()) return
    setLoading(true)
    try {
      const res = await fetch("/api/bottles/throw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: bottleContent })
      })
      if (res.ok) {
        setBottleContent("")
        // 随机漂流瓶展示
        fetchRandomBottles()
        setMessage("✨ 瓶子已扔出，希望能遇到有缘人")
      } else {
        const err = await res.json()
        setMessage(err.error || "扔瓶子失败")
      }
    } catch (error) {
      setMessage("网络错误")
    } finally {
      setLoading(false)
    }
  }

  const fetchRandomBottles = async () => {
    try {
      // 获取一些公开的瓶子展示
      const res = await fetch("/api/bottles/public?limit=5")
      if (res.ok) {
        const data = await res.json()
        setBottles(data.bottles || [])
      }
    } catch (error) {
      console.error("Failed to fetch bottles:", error)
    }
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-cyan-50 to-blue-100">
        <div className="text-2xl">加载中...</div>
      </div>
    )
  }

  if (session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-cyan-50 to-blue-100 p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>欢迎回来，{session.user?.name}</CardTitle>
            <CardDescription>准备开始新的漂流吗？</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => router.push("/dashboard")} className="w-full mb-4">
              进入漂流瓶
            </Button>
            <Button variant="outline" onClick={signOut} className="w-full">
              退出登录
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-cyan-50 to-blue-100">
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Bottle className="h-8 w-8 text-cyan-600" />
            <h1 className="text-2xl font-bold text-cyan-900">漂流瓶</h1>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={() => signIn("credentials")}>登录</Button>
            <Button onClick={() => router.push("/auth/signup")}>注册</Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-cyan-900 mb-4">把心事扔进海里</h2>
          <p className="text-xl text-cyan-700 max-w-2xl mx-auto">
            匿名扔出漂流瓶，随机漂到陌生人手中。
            在匿名与真实之间，寻找意外的连接。
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Send className="h-5 w-5 text-cyan-600" />
                <span>扔个瓶子</span>
              </CardTitle>
              <CardDescription>写下你的心情、心事或随机想法</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <textarea
                  value={bottleContent}
                  onChange={(e) => setBottleContent(e.target.value.slice(0, 500))}
                  placeholder="你想说什么？(最多500字)..."
                  className="w-full h-32 p-3 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">{bottleContent.length}/500</span>
                  <Button onClick={throwBottle} disabled={loading || !bottleContent.trim()}>
                    {loading ? "扔出中..." : "扔出瓶子"}
                  </Button>
                </div>
                {message && (
                  <p className={`text-sm ${message.includes("成功") ? "text-green-600" : "text-red-600"}`}>
                    {message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MessageSquare className="h-5 w-5 text-cyan-600" />
                <span>公开漂流瓶</span>
              </CardTitle>
              <CardDescription>看看别人扔出的心事</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {bottles.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">还没有瓶子，快来扔第一个！</p>
                ) : (
                  bottles.map((bottle) => (
                    <div key={bottle.id} className="p-3 bg-cyan-50 rounded-lg border-l-4" style={{ borderColor: bottle.moodColor }}>
                      <p className="text-sm text-gray-800 mb-2">{bottle.content}</p>
                      <div className="flex justify-between items-center text-xs text-gray-500">
                        <span>{new Date(bottle.createdAt).toLocaleDateString()}</span>
                        <span>{bottle.foundCount} 次捡到</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <footer className="border-t py-8 bg-white/50">
        <div className="container mx-auto px-4 text-center text-cyan-700 text-sm">
          <p>⚠️ 请保持友善，禁止骚扰或不良内容。</p>
          <p>© 2025 漂流瓶 - 匿名社交实验</p>
        </div>
      </footer>
    </div>
  )
}
