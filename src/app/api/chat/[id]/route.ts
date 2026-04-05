import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "../[...nextauth]/route"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const chatId = searchParams.get("chatId")

    if (!chatId) {
      return NextResponse.json({ error: "缺少chatId参数" }, { status: 400 })
    }

    const chat = await prisma.chat.findUnique({
      where: { id: chatId },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
          where: {
            OR: [
              { senderId: session.user.id },
              { receiverId: session.user.id }
            ]
          }
        }
      }
    })

    if (!chat) {
      return NextResponse.json({ error: "聊天不存在" }, { status: 404 })
    }

    // 权限检查
    if (chat.initiatorId !== session.user.id && chat.responderId !== session.user.id) {
      return NextResponse.json({ error: "无权查看" }, { status: 403 })
    }

    // 标记消息为已读
    await prisma.message.updateMany({
      where: {
        chatId,
        receiverId: session.user.id,
        isRead: false
      },
      data: { isRead: true }
    })

    return NextResponse.json({ chat })

  } catch (error) {
    console.error("Get chat failed:", error)
    return NextResponse.json({ error: "获取聊天记录失败" }, { status: 500 })
  }
}
