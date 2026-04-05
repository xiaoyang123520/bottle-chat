import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get("limit") || "10")

    const bottles = await prisma.bottle.findMany({
      where: {
        isActive: true,
        expiresAt: { gt: new Date() }
      },
      orderBy: {
        createdAt: "desc"
      },
      take: limit,
      include: {
        user: {
          select: { nickname: true }
        }
      }
    })

    return NextResponse.json({ bottles })

  } catch (error) {
    console.error("Get public bottles failed:", error)
    return NextResponse.json({ error: "获取失败" }, { status: 500 })
  }
}
