import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function POST(request: NextRequest) {
  try {
    const { email, password, nickname } = await request.json()

    if (!email || !password || !nickname) {
      return NextResponse.json(
        { error: "请提供邮箱、密码和昵称" },
        { status: 400 }
      )
    }

    const existing = await prisma.user.findUnique({
      where: { email }
    })

    if (existing) {
      return NextResponse.json(
        { error: "邮箱已被注册" },
        { status: 400 }
      )
    }

    const passwordHash = await bcrypt.hash(password, 12)

    const user = await prisma.user.create({
      data: {
        email,
        nickname,
        passwordHash
      }
    })

    return NextResponse.json({
      id: user.id,
      email: user.email,
      name: user.nickname
    })

  } catch (error) {
    console.error("Register failed:", error)
    return NextResponse.json(
      { error: "注册失败" },
      { status: 500 }
    )
  }
}
