import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import {
  detectFacesInVideo,
  detectViralHooks,
  generateVideoMetadata,
  generateSubtitles,
  analyzeVideoForClips
} from '@/lib/ai-service'

// Process video - analyze and generate clips
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const data = await request.json()
    const { videoId, videoUrl, processType } = data

    if (!videoId || !videoUrl) {
      return NextResponse.json({ error: 'Video ID and URL are required' }, { status: 400 })
    }

    // Verify video ownership
    const video = await db.video.findFirst({
      where: { id: videoId, userId: session.user.id }
    })

    if (!video) {
      return NextResponse.json({ error: 'Video not found' }, { status: 404 })
    }

    // Update video status
    await db.video.update({
      where: { id: videoId },
      data: { status: 'processing', progress: 0 }
    })

    let result: any = {}

    try {
      // Step 1: Analyze video (20%)
      if (processType === 'all' || processType === 'analyze') {
        await db.video.update({
          where: { id: videoId },
          data: { progress: 10 }
        })

        const analysis = await analyzeVideoForClips(videoUrl)
        result.analysis = analysis

        await db.video.update({
          where: { id: videoId },
          data: { progress: 20 }
        })
      }

      // Step 2: Face detection (20%)
      if (processType === 'all' || processType === 'face') {
        const faceDetection = await detectFacesInVideo(videoUrl)
        result.faceDetection = faceDetection

        await db.video.update({
          where: { id: videoId },
          data: {
            progress: 40,
            faceDetected: faceDetection.detected,
            faceCount: faceDetection.faceCount,
            faceTimestamps: JSON.stringify(faceDetection.timestamps)
          }
        })
      }

      // Step 3: Viral hooks detection (30%)
      if (processType === 'all' || processType === 'viral') {
        const viralHooks = await detectViralHooks(videoUrl)
        result.viralHooks = viralHooks

        await db.video.update({
          where: { id: videoId },
          data: { progress: 70 }
        })
      }

      // Step 4: Generate metadata (10%)
      if (processType === 'all' || processType === 'metadata') {
        const transcription = video.transcription || 'No transcription available'
        const metadata = await generateVideoMetadata(videoUrl, transcription, 'youtube')
        result.metadata = metadata

        await db.video.update({
          where: { id: videoId },
          data: {
            progress: 80,
            title: video.title || metadata.title,
            description: metadata.description
          }
        })
      }

      // Mark as completed
      await db.video.update({
        where: { id: videoId },
        data: { status: 'completed', progress: 100 }
      })

      // Auto-generate clips from viral hooks
      if (result.viralHooks?.hooks?.length > 0 && (processType === 'all' || processType === 'clips')) {
        const userSettings = await db.userSettings.findUnique({
          where: { userId: session.user.id }
        })

        for (const hook of result.viralHooks.hooks.slice(0, 5)) {
          const clipTitle = result.metadata?.title 
            ? `${result.metadata.title} - Clip ${Math.floor(hook.startTime)}s`
            : `Viral Clip ${Math.floor(hook.startTime)}s`

          await db.clip.create({
            data: {
              videoId,
              userId: session.user.id,
              title: clipTitle,
              description: hook.reason,
              startTime: hook.startTime,
              endTime: hook.endTime,
              duration: hook.endTime - hook.startTime,
              viralScore: hook.score,
              viralHook: hook.hookType,
              viralReasons: JSON.stringify([hook.reason]),
              hasFace: result.faceDetection?.detected || false,
              faceConfidence: result.faceDetection?.confidence || 0,
              platform: userSettings?.defaultPlatform || 'youtube',
              subtitleStyle: userSettings?.subtitleStyle || 'modern',
              status: 'pending'
            }
          })
        }
      }

      // Log activity
      await db.activityLog.create({
        data: {
          userId: session.user.id,
          action: 'video_processed',
          description: `Processed video: ${video.fileName}`,
          metadata: JSON.stringify({ videoId, processType })
        }
      })

      return NextResponse.json({
        success: true,
        result,
        message: 'Video processed successfully'
      })

    } catch (processError) {
      console.error('Processing error:', processError)
      
      await db.video.update({
        where: { id: videoId },
        data: { 
          status: 'failed',
          progress: 0
        }
      })

      throw processError
    }

  } catch (error) {
    console.error('Process video error:', error)
    return NextResponse.json({ 
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

// Get processing status
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const videoId = searchParams.get('videoId')

    if (videoId) {
      const video = await db.video.findFirst({
        where: { id: videoId, userId: session.user.id },
        select: {
          id: true,
          status: true,
          progress: true,
          faceDetected: true,
          faceCount: true
        }
      })

      return NextResponse.json({ video })
    }

    // Get all processing jobs
    const jobs = await db.processingJob.findMany({
      where: { status: 'pending' },
      orderBy: { createdAt: 'asc' },
      take: 10
    })

    return NextResponse.json({ jobs })
  } catch (error) {
    console.error('Get status error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
