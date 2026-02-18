import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await db.user.findUnique({
      where: { id: session.user.id },
      include: {
        settings: true,
        telegramAuth: true
      }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        settings: user.settings,
        telegramAuth: user.telegramAuth ? {
          id: user.telegramAuth.id,
          username: user.telegramAuth.username,
          isVerified: user.telegramAuth.isVerified
        } : null
      }
    })
  } catch (error) {
    console.error('Get user error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const data = await request.json()
    const { name, avatar, settings } = data

    // Update user
    if (name || avatar) {
      await db.user.update({
        where: { id: session.user.id },
        data: {
          ...(name && { name }),
          ...(avatar && { avatar })
        }
      })
    }

    // Update settings
    if (settings) {
      await db.userSettings.upsert({
        where: { userId: session.user.id },
        update: settings,
        create: {
          userId: session.user.id,
          ...settings
        }
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Update user error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
