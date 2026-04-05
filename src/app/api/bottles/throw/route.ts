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

    const { content, type = "THOUGHTS", moodColor = "#3B82F6", imageUrl } = await request.json()

    if (!content.trim()) {
      return NextResponse.json({ error: "内容不能为空" }, { status: 400 })
    }

    const bottle = await prisma.bottle.create({
      data: {
        userId: session.user.id,
        content: content.trim().slice(0, 500),
        type,
        moodColor,
        imageUrl: imageUrl || null,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7天后过期
      }
    })

    return NextResponse.json({ success: true, bottle })

  } catch (error) {
    console.error("Throw bottle failed:", error)
    return NextResponse.json({ error: "扔瓶子失败" }, { status: 500 })
  }
}
