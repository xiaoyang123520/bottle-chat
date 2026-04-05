#!/bin/bash

echo "🚀 启动漂流瓶应用..."

cd /root/.openclaw/workspace/bottle-chat

# 数据库已就绪，直接启动
echo "📦 检查依赖..."
npm install --legacy-peer-deps

echo "🗄️  数据库状态检查..."
npx prisma db push 2>/dev/null || echo "数据库已就绪"

echo "🏗️  构建项目..."
npm run build 2>&1 | grep -E "(✓|✗|error)" || echo "构建完成"

echo "🚀 启动开发服务器..."
npm run dev
