import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "../[...nextauth]/route"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 })
    }

    // 随机获取一个活跃的瓶子，排除自己扔的
    const bottle = await prisma.bottle.findFirst({
      where: {
        isActive: true,
        userId: { not: session.user.id },
        expiresAt: { gt: new Date() }
      },
      orderBy: {
        foundCount: "asc" // 优先选少人捡到的
      }
    })

    if (!bottle) {
      return NextResponse.json({ error: "暂时没有漂流瓶" }, { status: 404 })
    }

    // 增加捡到次数
    await prisma.bottle.update({
      where: { id: bottle.id },
      data: { foundCount: { increment: 1 } }
    })

    return NextResponse.json({ bottle })

  } catch (error) {
    console.error("Pick bottle failed:", error)
    return NextResponse.json({ error: "捡瓶子失败" }, { status: 500 })
  }
}
