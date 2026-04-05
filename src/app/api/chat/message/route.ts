import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "../[...nextauth]/route"
import { prisma } from "@/lib/prisma"

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 })
    }

    const { chatId, content } = await request.json()

    if (!chatId || !content.trim()) {
      return NextResponse.json({ error: "参数错误" }, { status: 400 })
    }

    const chat = await prisma.chat.findUnique({
      where: { id: chatId }
    })

    if (!chat) {
      return NextResponse.json({ error: "聊天不存在" }, { status: 404 })
    }

    // 验证用户是聊天的一方
    if (chat.initiatorId !== session.user.id && chat.responderId !== session.user.id) {
      return NextResponse.json({ error: "无权发送消息" }, { status: 403 })
    }

    const message = await prisma.message.create({
      data: {
        chatId,
        senderId: session.user.id,
        receiverId: chat.initiatorId === session.user.id ? chat.responderId : chat.initiatorId,
        content: content.trim().slice(0, 1000)
      }
    })

    return NextResponse.json({ success: true, message })

  } catch (error) {
    console.error("Send message failed:", error)
    return NextResponse.json({ error: "发送失败" }, { status: 500 })
  }
}
