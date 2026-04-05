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

    const { bottleId } = await request.json()

    if (!bottleId) {
      return NextResponse.json({ error: "缺少bottleId" }, { status: 400 })
    }

    const bottle = await prisma.bottle.findUnique({
      where: { id: bottleId }
    })

    if (!bottle) {
      return NextResponse.json({ error: "瓶子不存在" }, { status: 404 })
    }

    if (bottle.userId === session.user.id) {
      return NextResponse.json({ error: "不能和自己聊天" }, { status: 400 })
    }

    // 查找是否已有聊天
    let chat = await prisma.chat.findFirst({
      where: {
        OR: [
          { initiatorId: session.user.id, responderId: bottle.userId, bottleId },
          { initiatorId: bottle.userId, responderId: session.user.id, bottleId }
        ]
      }
    })

    if (!chat) {
      chat = await prisma.chat.create({
        data: {
          bottleId,
          initiatorId: session.user.id,
          responderId: bottle.userId
        }
      })
    }

    return NextResponse.json({ chat })

  } catch (error) {
    console.error("Create chat failed:", error)
    return NextResponse.json({ error: "创建聊天失败" }, { status: 500 })
  }
}
