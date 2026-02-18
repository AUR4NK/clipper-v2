'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Upload, FileVideo, Link, Loader2, CheckCircle, XCircle,
  Youtube, Music2, AlertCircle
} from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface VideoUploadProps {
  onUploadComplete: () => void
}

export function VideoUpload({ onUploadComplete }: VideoUploadProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  
  // URL import state
  const [videoUrl, setVideoUrl] = useState('')
  const [urlPlatform, setUrlPlatform] = useState<'youtube' | 'tiktok'>('youtube')
  
  // File upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setSelectedFile(acceptedFiles[0])
      setError(null)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'video/*': ['.mp4', '.mov', '.avi', '.mkv', '.webm']
    },
    maxFiles: 1,
    maxSize: 500 * 1024 * 1024 // 500MB
  })

  const handleFileUpload = async () => {
    if (!selectedFile) return

    setIsUploading(true)
    setError(null)
    setSuccess(null)
    setUploadProgress(0)

    try {
      // In a real implementation, you would upload to cloud storage
      // For demo, we'll simulate upload and create a video record
      
      setUploadProgress(20)
      
      // Create video record
      const response = await fetch('/api/videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: selectedFile.name.replace(/\.[^/.]+$/, ''),
          fileName: selectedFile.name,
          filePath: `/uploads/${selectedFile.name}`,
          fileSize: selectedFile.size,
          sourcePlatform: 'upload'
        })
      })

      setUploadProgress(80)

      if (!response.ok) {
        throw new Error('Failed to create video record')
      }

      setUploadProgress(100)
      setSuccess(`Video "${selectedFile.name}" uploaded successfully!`)
      setSelectedFile(null)
      onUploadComplete()

    } catch (err) {
      console.error('Upload error:', err)
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setIsUploading(false)
    }
  }

  const handleUrlImport = async () => {
    if (!videoUrl) return

    setIsUploading(true)
    setError(null)
    setSuccess(null)
    setUploadProgress(0)

    try {
      // Validate URL
      const isValidYoutube = videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be')
      const isValidTiktok = videoUrl.includes('tiktok.com')

      if (!isValidYoutube && !isValidTiktok) {
        throw new Error('Please enter a valid YouTube or TikTok URL')
      }

      setUploadProgress(20)

      // Create video record from URL
      const response = await fetch('/api/videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `Video from ${urlPlatform}`,
          sourceUrl: videoUrl,
          sourcePlatform: isValidYoutube ? 'youtube' : 'tiktok',
          fileName: `imported_${Date.now()}.mp4`,
          filePath: videoUrl,
          fileSize: 0
        })
      })

      setUploadProgress(80)

      if (!response.ok) {
        throw new Error('Failed to import video')
      }

      setUploadProgress(100)
      setSuccess(`Video imported successfully from ${urlPlatform}!`)
      setVideoUrl('')
      onUploadComplete()

    } catch (err) {
      console.error('Import error:', err)
      setError(err instanceof Error ? err.message : 'Import failed')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Upload Video</h2>
        <p className="text-slate-400">Upload a video file or import from YouTube/TikTok</p>
      </div>

      <Tabs defaultValue="file" className="space-y-4">
        <TabsList className="bg-slate-800/50 border border-slate-700/50">
          <TabsTrigger value="file" className="data-[state=active]:bg-cyan-600">
            <FileVideo className="w-4 h-4 mr-2" />
            File Upload
          </TabsTrigger>
          <TabsTrigger value="url" className="data-[state=active]:bg-purple-600">
            <Link className="w-4 h-4 mr-2" />
            URL Import
          </TabsTrigger>
        </TabsList>

        <TabsContent value="file">
          <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white">Upload Video File</CardTitle>
              <CardDescription>Drag and drop or click to select a video file (max 500MB)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div
                {...getRootProps()}
                className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${
                  isDragActive
                    ? 'border-cyan-500 bg-cyan-500/10'
                    : 'border-slate-600 hover:border-slate-500 hover:bg-slate-700/20'
                }`}
              >
                <input {...getInputProps()} />
                <div className="flex flex-col items-center gap-3">
                  <div className={`p-4 rounded-full ${isDragActive ? 'bg-cyan-500/20' : 'bg-slate-700/50'}`}>
                    <Upload className={`w-8 h-8 ${isDragActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                  </div>
                  <div>
                    <p className="text-white font-medium">
                      {isDragActive ? 'Drop your video here' : 'Drag & drop your video'}
                    </p>
                    <p className="text-sm text-slate-400 mt-1">
                      or click to browse (MP4, MOV, AVI, MKV, WebM)
                    </p>
                  </div>
                </div>
              </div>

              {selectedFile && (
                <div className="flex items-center gap-3 p-4 rounded-lg bg-slate-700/30 border border-slate-600">
                  <FileVideo className="w-8 h-8 text-cyan-400" />
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium truncate">{selectedFile.name}</p>
                    <p className="text-sm text-slate-400">
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>
                  <Button
                    onClick={handleFileUpload}
                    disabled={isUploading}
                    className="bg-cyan-600 hover:bg-cyan-700"
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Upload
                      </>
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="url">
          <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white">Import from URL</CardTitle>
              <CardDescription>Enter a YouTube or TikTok video URL to import</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Button
                  variant={urlPlatform === 'youtube' ? 'default' : 'outline'}
                  onClick={() => setUrlPlatform('youtube')}
                  className={urlPlatform === 'youtube' ? 'bg-red-600 hover:bg-red-700' : 'border-slate-600'}
                >
                  <Youtube className="w-4 h-4 mr-2" />
                  YouTube
                </Button>
                <Button
                  variant={urlPlatform === 'tiktok' ? 'default' : 'outline'}
                  onClick={() => setUrlPlatform('tiktok')}
                  className={urlPlatform === 'tiktok' ? 'bg-pink-600 hover:bg-pink-700' : 'border-slate-600'}
                >
                  <Music2 className="w-4 h-4 mr-2" />
                  TikTok
                </Button>
              </div>

              <div className="flex gap-3">
                <Input
                  type="url"
                  placeholder={`Enter ${urlPlatform} video URL...`}
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="flex-1 bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500"
                />
                <Button
                  onClick={handleUrlImport}
                  disabled={isUploading || !videoUrl}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Importing...
                    </>
                  ) : (
                    <>
                      <Link className="w-4 h-4 mr-2" />
                      Import
                    </>
                  )}
                </Button>
              </div>

              <div className="text-xs text-slate-500">
                Supported formats: youtube.com/watch?v=..., youtu.be/..., tiktok.com/@user/video/...
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Progress bar */}
      {isUploading && (
        <Card className="bg-slate-800/50 border-slate-700/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />
              <div className="flex-1">
                <p className="text-sm text-white mb-2">Processing... {uploadProgress}%</p>
                <Progress value={uploadProgress} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Status messages */}
      {error && (
        <Alert variant="destructive" className="bg-red-900/50 border-red-800">
          <XCircle className="w-4 h-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="bg-green-900/50 border-green-800 text-green-200">
          <CheckCircle className="w-4 h-4" />
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}
    </div>
  )
}
