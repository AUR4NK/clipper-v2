'use client'

import { useState, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Video, Upload, Settings, LogOut, Sparkles, Bot, Zap, 
  TrendingUp, Clock, FileVideo, Send, CheckCircle, XCircle,
  Loader2, Play, Pause, Trash2, Download, ExternalLink
} from 'lucide-react'
import { VideoUpload } from '@/components/video/video-upload'
import { VideoList } from '@/components/video/video-list'
import { ClipList } from '@/components/clip/clip-list'
import { SettingsPanel } from '@/components/settings/settings-panel'
import { toast } from 'sonner'

interface VideoData {
  id: string
  title: string | null
  fileName: string
  status: string
  progress: number
  duration: number | null
  faceDetected: boolean
  faceCount: number
  clips: any[]
  createdAt: string
}

interface ClipData {
  id: string
  title: string | null
  startTime: number
  endTime: number
  duration: number
  viralScore: number | null
  viralHook: string | null
  hasFace: boolean
  status: string
  platform: string
  sentToTelegram: boolean
  video?: { id: string; title: string | null; fileName: string }
}

export function Dashboard() {
  const { data: session } = useSession()
  const [activeTab, setActiveTab] = useState('videos')
  const [videos, setVideos] = useState<VideoData[]>([])
  const [clips, setClips] = useState<ClipData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [stats, setStats] = useState({
    totalVideos: 0,
    totalClips: 0,
    processingJobs: 0,
    avgViralScore: 0
  })

  useEffect(() => {
    fetchVideos()
    fetchClips()
  }, [])

  const fetchVideos = async () => {
    try {
      const response = await fetch('/api/videos')
      const data = await response.json()
      if (data.videos) {
        setVideos(data.videos)
        calculateStats(data.videos, clips)
      }
    } catch (error) {
      console.error('Failed to fetch videos:', error)
      toast.error('Failed to load videos')
    } finally {
      setIsLoading(false)
    }
  }

  const fetchClips = async () => {
    try {
      const response = await fetch('/api/clips')
      const data = await response.json()
      if (data.clips) {
        setClips(data.clips)
        calculateStats(videos, data.clips)
      }
    } catch (error) {
      console.error('Failed to fetch clips:', error)
    }
  }

  const calculateStats = (videoList: VideoData[], clipList: ClipData[]) => {
    const processing = videoList.filter(v => v.status === 'processing').length
    const avgScore = clipList.length > 0
      ? clipList.reduce((acc, c) => acc + (c.viralScore || 0), 0) / clipList.length
      : 0

    setStats({
      totalVideos: videoList.length,
      totalClips: clipList.length,
      processingJobs: processing,
      avgViralScore: Math.round(avgScore)
    })
  }

  const handleVideoUploaded = () => {
    fetchVideos()
    toast.success('Video uploaded successfully!')
  }

  const handleProcessVideo = async (videoId: string, videoUrl: string) => {
    try {
      toast.info('Starting video processing...')
      
      const response = await fetch('/api/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoId,
          videoUrl,
          processType: 'all'
        })
      })

      const data = await response.json()

      if (response.ok) {
        toast.success('Video processing completed!')
        fetchVideos()
        fetchClips()
      } else {
        toast.error(data.error || 'Processing failed')
      }
    } catch (error) {
      console.error('Process error:', error)
      toast.error('Failed to process video')
    }
  }

  const handleDeleteVideo = async (videoId: string) => {
    if (!confirm('Are you sure you want to delete this video?')) return

    try {
      const response = await fetch(`/api/videos?id=${videoId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        toast.success('Video deleted')
        fetchVideos()
      } else {
        toast.error('Failed to delete video')
      }
    } catch (error) {
      toast.error('Failed to delete video')
    }
  }

  const handleDeleteClip = async (clipId: string) => {
    if (!confirm('Are you sure you want to delete this clip?')) return

    try {
      const response = await fetch(`/api/clips?id=${clipId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        toast.success('Clip deleted')
        fetchClips()
      } else {
        toast.error('Failed to delete clip')
      }
    } catch (error) {
      toast.error('Failed to delete clip')
    }
  }

  const handleSendToTelegram = async (clipId: string) => {
    try {
      const response = await fetch('/api/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send_clip',
          clipId
        })
      })

      const data = await response.json()

      if (response.ok) {
        toast.success('Clip sent to Telegram!')
        fetchClips()
      } else {
        toast.error(data.error || 'Failed to send to Telegram')
      }
    } catch (error) {
      toast.error('Failed to send to Telegram')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-slate-700/50 bg-slate-900/80 backdrop-blur-sm">
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-16 items-center gap-3 px-6 border-b border-slate-700/50">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600">
              <Video className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">Clipper Bot</h1>
              <p className="text-xs text-slate-400">v1.0.0</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 p-4">
            {[
              { id: 'videos', icon: Video, label: 'Videos' },
              { id: 'clips', icon: Sparkles, label: 'Clips' },
              { id: 'upload', icon: Upload, label: 'Upload' },
              { id: 'settings', icon: Settings, label: 'Settings' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all ${
                  activeTab === item.id
                    ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-white border border-cyan-500/30'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </button>
            ))}
          </nav>

          {/* User info */}
          <div className="border-t border-slate-700/50 p-4">
            <div className="flex items-center gap-3 rounded-lg bg-slate-800/50 p-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 text-sm font-bold text-white">
                {session?.user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium text-white">{session?.user?.name}</p>
                <p className="truncate text-xs text-slate-400">{session?.user?.email}</p>
              </div>
              <button
                onClick={() => signOut()}
                className="p-2 text-slate-400 hover:text-white transition-colors"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="ml-64 p-6">
        {/* Stats cards */}
        <div className="grid gap-4 md:grid-cols-4 mb-6">
          {[
            { label: 'Total Videos', value: stats.totalVideos, icon: Video, color: 'from-cyan-500 to-cyan-600' },
            { label: 'Generated Clips', value: stats.totalClips, icon: Sparkles, color: 'from-purple-500 to-purple-600' },
            { label: 'Processing', value: stats.processingJobs, icon: Loader2, color: 'from-amber-500 to-amber-600' },
            { label: 'Avg Viral Score', value: `${stats.avgViralScore}%`, icon: TrendingUp, color: 'from-green-500 to-green-600' }
          ].map((stat, i) => (
            <Card key={i} className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400">{stat.label}</p>
                    <p className="text-2xl font-bold text-white">{stat.value}</p>
                  </div>
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${stat.color}`}>
                    <stat.icon className={`h-6 w-6 text-white ${stat.icon === Loader2 ? 'animate-spin' : ''}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Content area */}
        {activeTab === 'videos' && (
          <VideoList
            videos={videos}
            isLoading={isLoading}
            onProcess={handleProcessVideo}
            onDelete={handleDeleteVideo}
            onViewClips={(videoId) => {
              setActiveTab('clips')
            }}
          />
        )}

        {activeTab === 'clips' && (
          <ClipList
            clips={clips}
            isLoading={isLoading}
            onDelete={handleDeleteClip}
            onSendToTelegram={handleSendToTelegram}
          />
        )}

        {activeTab === 'upload' && (
          <VideoUpload onUploadComplete={handleVideoUploaded} />
        )}

        {activeTab === 'settings' && (
          <SettingsPanel />
        )}
      </main>
    </div>
  )
}
