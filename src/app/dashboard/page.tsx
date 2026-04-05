"use client"

import { useState, useEffect } from "react"
import { useSession, signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bottle, MessageSquare, Send, ArrowLeft, LogOut } from "lucide-react"
import { useRouter } from "next/navigation"

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [bottles, setBottles] = useState<any[]>([])
  const [currentChat, setCurrentChat] = useState<any>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!session && status !== "loading") {
      signIn("credentials")
    }
  }, [session, status])

  useEffect(() => {
    if (session) {
      loadPublicBottles()
    }
  }, [session])

  const loadPublicBottles = async () => {
    try {
      const res = await fetch("/api/bottles/public?limit=10")
      if (res.ok) {
        const data = await res.json()
        setBottles(data.bottles || [])
      }
    } catch (error) {
      console.error("Failed to load bottles:", error)
    }
  }

  const pickBottle = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/bottles/pick")
      if (res.ok) {
        const { bottle } = await res.json()
        // 创建或获取聊天
        const chatRes = await fetch("/api/chat/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bottleId: bottle.id })
        })
        if (chatRes.ok) {
          const { chat } = await chatRes.json()
          setCurrentChat(chat)
          loadMessages(chat.id)
        }
      } else {
        alert("暂时没有漂流瓶可捡")
      }
    } catch (error) {
      alert("网络错误")
    } finally {
      setLoading(false)
    }
  }

  const throwBottle = async (content: string) => {
    try {
      const res = await fetch("/api/bottles/throw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content })
      })
      if (res.ok) {
        alert("瓶子扔出成功！")
        loadPublicBottles()
      }
    } catch (error) {
      alert("扔瓶子失败")
    }
  }

  const loadMessages = async (chatId: string) => {
    try {
      const res = await fetch(`/api/chat/${chatId}`)
      if (res.ok) {
        const { chat } = await res.json()
        setMessages(chat.messages || [])
      }
    } catch (error) {
      console.error("Failed to load messages:", error)
    }
  }

  const sendMessage = async () => {
    if (!newMessage.trim() || !currentChat) return
    try {
      const res = await fetch("/api/chat/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId: currentChat.id, content: newMessage })
      })
      if (res.ok) {
        setNewMessage("")
        loadMessages(currentChat.id)
      }
    } catch (error) {
      alert("发送失败")
    }
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-cyan-50 to-blue-100">
        <div className="text-2xl">加载中...</div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  if (currentChat) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-cyan-50 to-blue-100">
        <header className="border-b bg-white/80 backdrop-blur-sm">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" onClick={() => setCurrentChat(null)}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                返回
              </Button>
              <h2 className="text-xl font-bold text-cyan-900">漂流对话</h2>
            </div>
            <Button variant="ghost" size="sm" onClick={() => signOut()}>
              <LogOut className="h-4 w-4 mr-2" />
              退出
            </Button>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8 max-w-3xl">
          <Card>
            <CardContent className="p-4 h-96 overflow-y-auto space-y-4">
              {messages.length === 0 && (
                <div className="text-center text-gray-500 py-8">
                  开始你的第一次对话吧！
                </div>
              )}
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.senderId === session.user?.id ? "justify-end" : "justify-start"}`}
                >
                  <div className={`max-w-md p-3 rounded-lg ${
                    msg.senderId === session.user?.id
                      ? "bg-cyan-500 text-white"
                      : "bg-white border"
                  }`}>
                    <p>{msg.content}</p>
                    <p className="text-xs opacity-70 mt-1">
                      {new Date(msg.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="mt-4 flex space-x-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value.slice(0, 1000))}
              placeholder="输入消息..."
              onKeyPress={(e) => e.key === "Enter" && sendMessage()}
              className="flex-1"
            />
            <Button onClick={sendMessage}>发送</Button>
          </div>
        </main>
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
            <span className="text-sm text-cyan-700">你好，{session.user?.name}</span>
            <Button variant="ghost" size="sm" onClick={() => signOut()}>
              退出
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Send className="h-5 w-5 text-cyan-600" />
                <span>扔个瓶子</span>
              </CardTitle>
              <CardDescription>把心事扔进海里，等待有缘人捡到</CardDescription>
            </CardHeader>
            <CardContent>
              <BottleThrow onSuccess={loadPublicBottles} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MessageSquare className="h-5 w-5 text-cyan-600" />
                <span>捡个瓶子</span>
              </CardTitle>
              <CardDescription>随机捡到一个陌生人的心事</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={pickBottle} disabled={loading} className="w-full" size="lg">
                {loading ? "寻找中..." : "🎲 随机捡一个"}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>公开漂流瓶</CardTitle>
              <CardDescription>看看大家都在分享什么</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {bottles.map((bottle) => (
                  <div key={bottle.id} className="p-4 bg-cyan-50 rounded-lg border-l-4" style={{ borderColor: bottle.moodColor }}>
                    <p className="text-gray-800">{bottle.content}</p>
                    <div className="flex justify-between items-center mt-2 text-sm text-gray-500">
                      <span>{bottle.type}</span>
                      <span>{bottle.foundCount} 次被捡</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

function BottleThrow({ onSuccess }: { onSuccess: () => void }) {
  const [content, setContent] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!content.trim()) return
    setLoading(true)
    try {
      const res = await fetch("/api/bottles/throw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content })
      })
      if (res.ok) {
        setContent("")
        onSuccess()
        alert("扔瓶子成功！")
      }
    } catch (error) {
      alert("扔瓶子失败")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value.slice(0, 500))}
        placeholder="写下你的心事、想法或随机念头..."
        className="w-full h-32 p-3 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-cyan-500"
      />
      <div className="flex justify-between items-center">
        <span className="text-sm text-gray-500">{content.length}/500</span>
        <Button onClick={handleSubmit} disabled={loading || !content.trim()}>
          {loading ? "扔出中..." : "扔出瓶子"}
        </Button>
      </div>
    </div>
  )
}
