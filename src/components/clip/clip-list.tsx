'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { 
  Sparkles, MoreVertical, Trash2, Send, TrendingUp, 
  Clock, User, Calendar, Download, Eye, CheckCircle,
  Loader2, Video, AlertCircle, Zap
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface ClipListProps {
  clips: any[]
  isLoading: boolean
  onDelete: (clipId: string) => void
  onSendToTelegram: (clipId: string) => void
}

export function ClipList({ clips, isLoading, onDelete, onSendToTelegram }: ClipListProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-600"><CheckCircle className="w-3 h-3 mr-1" />Ready</Badge>
      case 'processing':
        return <Badge className="bg-amber-600"><Loader2 className="w-3 h-3 mr-1 animate-spin" />Processing</Badge>
      case 'failed':
        return <Badge variant="destructive"><AlertCircle className="w-3 h-3 mr-1" />Failed</Badge>
      default:
        return <Badge variant="outline" className="border-slate-600">Pending</Badge>
    }
  }

  const getViralScoreColor = (score: number | null) => {
    if (!score) return 'text-slate-400'
    if (score >= 70) return 'text-green-400'
    if (score >= 40) return 'text-amber-400'
    return 'text-red-400'
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const getPlatformBadge = (platform: string) => {
    switch (platform) {
      case 'youtube':
        return <Badge variant="outline" className="border-red-600 text-red-400">YouTube</Badge>
      case 'tiktok':
        return <Badge variant="outline" className="border-pink-600 text-pink-400">TikTok</Badge>
      default:
        return <Badge variant="outline" className="border-slate-600">{platform}</Badge>
    }
  }

  if (isLoading) {
    return (
      <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
        <CardContent className="p-12">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
            <p className="text-slate-400">Loading clips...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Generated Clips</h2>
          <p className="text-slate-400">AI-generated viral clips from your videos</p>
        </div>
      </div>

      {clips.length === 0 ? (
        <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
          <CardContent className="p-12">
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="p-4 rounded-full bg-slate-700/50">
                <Sparkles className="w-8 h-8 text-slate-400" />
              </div>
              <div>
                <p className="text-white font-medium">No clips yet</p>
                <p className="text-sm text-slate-400 mt-1">
                  Process your videos to generate viral clips
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {clips.map((clip) => (
            <Card key={clip.id} className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm hover:border-slate-600 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  {/* Thumbnail placeholder */}
                  <div className="relative flex h-24 w-40 items-center justify-center rounded-lg bg-slate-700/50 overflow-hidden flex-shrink-0">
                    <Video className="h-8 w-8 text-slate-500" />
                    <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/70 text-xs text-white">
                      {formatDuration(clip.duration)}
                    </div>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-medium text-white truncate">
                          {clip.title || 'Untitled Clip'}
                        </h3>
                        <p className="text-sm text-slate-400 line-clamp-2 mt-1">
                          {clip.description || `From ${clip.video?.title || clip.video?.fileName}`}
                        </p>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-slate-800 border-slate-700">
                          <DropdownMenuItem
                            onClick={() => onDelete(clip.id)}
                            className="text-red-400 focus:text-red-300"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    {/* Meta info */}
                    <div className="flex flex-wrap items-center gap-3 mt-3">
                      {getStatusBadge(clip.status)}
                      {getPlatformBadge(clip.platform)}
                      
                      {/* Viral Score */}
                      <div className="flex items-center gap-1">
                        <TrendingUp className={`w-4 h-4 ${getViralScoreColor(clip.viralScore)}`} />
                        <span className={`text-sm ${getViralScoreColor(clip.viralScore)}`}>
                          {clip.viralScore ? `${Math.round(clip.viralScore)}% viral` : 'No score'}
                        </span>
                      </div>

                      {/* Face detection */}
                      {clip.hasFace && (
                        <div className="flex items-center gap-1 text-green-400">
                          <User className="w-4 h-4" />
                          <span className="text-sm">Face detected</span>
                        </div>
                      )}

                      {/* Hook type */}
                      {clip.viralHook && (
                        <Badge variant="outline" className="border-cyan-600 text-cyan-400">
                          <Zap className="w-3 h-3 mr-1" />
                          {clip.viralHook}
                        </Badge>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 mt-3">
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-slate-600 hover:bg-slate-700"
                        disabled
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        Preview
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-slate-600 hover:bg-slate-700"
                        disabled
                      >
                        <Download className="w-4 h-4 mr-1" />
                        Download
                      </Button>
                      <Button
                        size="sm"
                        className={`${clip.sentToTelegram ? 'bg-green-600' : 'bg-purple-600 hover:bg-purple-700'}`}
                        onClick={() => onSendToTelegram(clip.id)}
                        disabled={clip.sentToTelegram}
                      >
                        {clip.sentToTelegram ? (
                          <>
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Sent
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4 mr-1" />
                            Send to Telegram
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
