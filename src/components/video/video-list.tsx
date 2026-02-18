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
  Video, MoreVertical, Play, Trash2, Sparkles, Clock, 
  FileVideo, CheckCircle, XCircle, Loader2, AlertCircle,
  User, Calendar, ExternalLink
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface VideoListProps {
  videos: any[]
  isLoading: boolean
  onProcess: (videoId: string, videoUrl: string) => void
  onDelete: (videoId: string) => void
  onViewClips: (videoId: string) => void
}

export function VideoList({ videos, isLoading, onProcess, onDelete, onViewClips }: VideoListProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-600"><CheckCircle className="w-3 h-3 mr-1" />Completed</Badge>
      case 'processing':
        return <Badge className="bg-amber-600"><Loader2 className="w-3 h-3 mr-1 animate-spin" />Processing</Badge>
      case 'failed':
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Failed</Badge>
      default:
        return <Badge variant="outline" className="border-slate-600"><AlertCircle className="w-3 h-3 mr-1" />Pending</Badge>
    }
  }

  const formatDuration = (seconds: number | null) => {
    if (!seconds) return '--:--'
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return 'Unknown'
    const mb = bytes / (1024 * 1024)
    return `${mb.toFixed(1)} MB`
  }

  if (isLoading) {
    return (
      <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
        <CardContent className="p-12">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
            <p className="text-slate-400">Loading videos...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Videos</h2>
          <p className="text-slate-400">Manage your uploaded and imported videos</p>
        </div>
      </div>

      {videos.length === 0 ? (
        <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
          <CardContent className="p-12">
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="p-4 rounded-full bg-slate-700/50">
                <Video className="w-8 h-8 text-slate-400" />
              </div>
              <div>
                <p className="text-white font-medium">No videos yet</p>
                <p className="text-sm text-slate-400 mt-1">
                  Upload your first video to get started
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
          <CardContent className="p-0">
            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader>
                  <TableRow className="border-slate-700/50 hover:bg-transparent">
                    <TableHead className="text-slate-400">Video</TableHead>
                    <TableHead className="text-slate-400">Status</TableHead>
                    <TableHead className="text-slate-400">Duration</TableHead>
                    <TableHead className="text-slate-400">Face Detection</TableHead>
                    <TableHead className="text-slate-400">Clips</TableHead>
                    <TableHead className="text-slate-400">Created</TableHead>
                    <TableHead className="text-slate-400 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {videos.map((video) => (
                    <TableRow key={video.id} className="border-slate-700/50">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-700/50">
                            <FileVideo className="h-5 w-5 text-cyan-400" />
                          </div>
                          <div>
                            <p className="font-medium text-white truncate max-w-[200px]">
                              {video.title || video.fileName}
                            </p>
                            <p className="text-xs text-slate-400">
                              {formatFileSize(video.fileSize)}
                              {video.sourcePlatform && (
                                <span className="ml-2">• {video.sourcePlatform}</span>
                              )}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {getStatusBadge(video.status)}
                          {video.status === 'processing' && (
                            <Progress value={video.progress} className="h-1 w-20" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-slate-300">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4 text-slate-400" />
                          {formatDuration(video.duration)}
                        </div>
                      </TableCell>
                      <TableCell>
                        {video.faceDetected ? (
                          <div className="flex items-center gap-1">
                            <User className="w-4 h-4 text-green-400" />
                            <span className="text-green-400">{video.faceCount}</span>
                          </div>
                        ) : (
                          <span className="text-slate-500">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="border-slate-600">
                          <Sparkles className="w-3 h-3 mr-1" />
                          {video.clips?.length || 0}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-400">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {formatDistanceToNow(new Date(video.createdAt), { addSuffix: true })}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-slate-800 border-slate-700">
                            {video.status === 'pending' && (
                              <DropdownMenuItem
                                onClick={() => onProcess(video.id, video.filePath)}
                                className="text-cyan-400 focus:text-cyan-300"
                              >
                                <Play className="w-4 h-4 mr-2" />
                                Process Video
                              </DropdownMenuItem>
                            )}
                            {video.clips?.length > 0 && (
                              <DropdownMenuItem
                                onClick={() => onViewClips(video.id)}
                                className="text-purple-400 focus:text-purple-300"
                              >
                                <Sparkles className="w-4 h-4 mr-2" />
                                View Clips ({video.clips.length})
                              </DropdownMenuItem>
                            )}
                            {video.sourceUrl && (
                              <DropdownMenuItem
                                onClick={() => window.open(video.sourceUrl, '_blank')}
                                className="text-slate-300"
                              >
                                <ExternalLink className="w-4 h-4 mr-2" />
                                View Source
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                              onClick={() => onDelete(video.id)}
                              className="text-red-400 focus:text-red-300"
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
