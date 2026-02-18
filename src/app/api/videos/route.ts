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

    const videos = await db.video.findMany({
      where: { userId: session.user.id },
      include: {
        clips: {
          orderBy: { createdAt: 'desc' },
          take: 5
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ videos })
  } catch (error) {
    console.error('Get videos error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const data = await request.json()
    const { title, description, sourceUrl, sourcePlatform, fileName, filePath, fileSize, duration, width, height } = data

    const video = await db.video.create({
      data: {
        userId: session.user.id,
        title,
        description,
        sourceUrl,
        sourcePlatform,
        fileName,
        filePath,
        fileSize,
        duration,
        width,
        height,
        status: 'pending'
      }
    })

    // Create processing job
    await db.processingJob.create({
      data: {
        type: 'video_analysis',
        referenceId: video.id,
        referenceType: 'video',
        status: 'pending'
      }
    })

    return NextResponse.json({ video })
  } catch (error) {
    console.error('Create video error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const videoId = searchParams.get('id')

    if (!videoId) {
      return NextResponse.json({ error: 'Video ID is required' }, { status: 400 })
    }

    // Check ownership
    const video = await db.video.findFirst({
      where: { id: videoId, userId: session.user.id }
    })

    if (!video) {
      return NextResponse.json({ error: 'Video not found' }, { status: 404 })
    }

    // Delete video and related data
    await db.video.delete({
      where: { id: videoId }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete video error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
