import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const videoId = searchParams.get('videoId')

    const where: any = { userId: session.user.id }
    if (videoId) {
      where.videoId = videoId
    }

    const clips = await db.clip.findMany({
      where,
      include: {
        video: {
          select: {
            id: true,
            title: true,
            fileName: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ clips })
  } catch (error) {
    console.error('Get clips error:', error)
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
    const {
      videoId,
      title,
      description,
      tags,
      startTime,
      endTime,
      viralScore,
      viralHook,
      viralReasons,
      hasFace,
      faceConfidence,
      platform,
      aspectRatio,
      subtitleStyle
    } = data

    // Verify video ownership
    const video = await db.video.findFirst({
      where: { id: videoId, userId: session.user.id }
    })

    if (!video) {
      return NextResponse.json({ error: 'Video not found' }, { status: 404 })
    }

    const clip = await db.clip.create({
      data: {
        videoId,
        userId: session.user.id,
        title,
        description,
        tags: tags ? JSON.stringify(tags) : null,
        startTime,
        endTime,
        duration: endTime - startTime,
        viralScore: viralScore || 0,
        viralHook,
        viralReasons: viralReasons ? JSON.stringify(viralReasons) : null,
        hasFace: hasFace || false,
        faceConfidence,
        platform: platform || 'youtube',
        aspectRatio,
        subtitleStyle: subtitleStyle || 'modern',
        status: 'pending'
      }
    })

    // Create processing job
    await db.processingJob.create({
      data: {
        type: 'clip_generation',
        referenceId: clip.id,
        referenceType: 'clip',
        status: 'pending'
      }
    })

    return NextResponse.json({ clip })
  } catch (error) {
    console.error('Create clip error:', error)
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
    const clipId = searchParams.get('id')

    if (!clipId) {
      return NextResponse.json({ error: 'Clip ID is required' }, { status: 400 })
    }

    // Check ownership
    const clip = await db.clip.findFirst({
      where: { id: clipId, userId: session.user.id }
    })

    if (!clip) {
      return NextResponse.json({ error: 'Clip not found' }, { status: 404 })
    }

    await db.clip.delete({
      where: { id: clipId }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete clip error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
