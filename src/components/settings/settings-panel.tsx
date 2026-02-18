'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { 
  Settings, Bot, Video, Sparkles, User, Bell, Shield, 
  Loader2, CheckCircle, XCircle, Send, Link2, AlertCircle,
  MessageCircle, ExternalLink
} from 'lucide-react'
import { toast } from 'sonner'

interface UserSettings {
  defaultPlatform: string
  autoSubtitle: boolean
  subtitleStyle: string
  faceDetection: boolean
  viralHook: boolean
  telegramBotToken?: string
  telegramChatId?: string
  telegramEnabled: boolean
}

export function SettingsPanel() {
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isTestingTelegram, setIsTestingTelegram] = useState(false)
  const [settings, setSettings] = useState<UserSettings>({
    defaultPlatform: 'youtube',
    autoSubtitle: true,
    subtitleStyle: 'modern',
    faceDetection: true,
    viralHook: true,
    telegramEnabled: false
  })
  const [telegramConfig, setTelegramConfig] = useState({
    botToken: '',
    chatId: ''
  })

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/user')
      const data = await response.json()
      
      if (data.user?.settings) {
        setSettings({
          defaultPlatform: data.user.settings.defaultPlatform || 'youtube',
          autoSubtitle: data.user.settings.autoSubtitle ?? true,
          subtitleStyle: data.user.settings.subtitleStyle || 'modern',
          faceDetection: data.user.settings.faceDetection ?? true,
          viralHook: data.user.settings.viralHook ?? true,
          telegramBotToken: data.user.settings.telegramBotToken || '',
          telegramChatId: data.user.settings.telegramChatId || '',
          telegramEnabled: data.user.settings.telegramEnabled ?? false
        })
        setTelegramConfig({
          botToken: data.user.settings.telegramBotToken || '',
          chatId: data.user.settings.telegramChatId || ''
        })
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error)
      toast.error('Failed to load settings')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSaveSettings = async () => {
    setIsSaving(true)
    try {
      const response = await fetch('/api/user', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings })
      })

      if (response.ok) {
        toast.success('Settings saved successfully')
      } else {
        throw new Error('Failed to save settings')
      }
    } catch (error) {
      console.error('Save error:', error)
      toast.error('Failed to save settings')
    } finally {
      setIsSaving(false)
    }
  }

  const handleConfigureTelegram = async () => {
    if (!telegramConfig.botToken || !telegramConfig.chatId) {
      toast.error('Please enter both Bot Token and Chat ID')
      return
    }

    setIsSaving(true)
    try {
      const response = await fetch('/api/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'configure',
          botToken: telegramConfig.botToken,
          chatId: telegramConfig.chatId
        })
      })

      if (response.ok) {
        toast.success('Telegram configured successfully')
        setSettings(prev => ({
          ...prev,
          telegramEnabled: true,
          telegramBotToken: telegramConfig.botToken,
          telegramChatId: telegramConfig.chatId
        }))
      } else {
        throw new Error('Failed to configure Telegram')
      }
    } catch (error) {
      console.error('Telegram config error:', error)
      toast.error('Failed to configure Telegram')
    } finally {
      setIsSaving(false)
    }
  }

  const handleTestTelegram = async () => {
    setIsTestingTelegram(true)
    try {
      const response = await fetch('/api/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'test' })
      })

      const data = await response.json()

      if (response.ok) {
        toast.success('Test message sent to Telegram!')
      } else {
        throw new Error(data.error || 'Failed to send test message')
      }
    } catch (error) {
      console.error('Telegram test error:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to send test message')
    } finally {
      setIsTestingTelegram(false)
    }
  }

  if (isLoading) {
    return (
      <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
        <CardContent className="p-12">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
            <p className="text-slate-400">Loading settings...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Settings</h2>
        <p className="text-slate-400">Configure your preferences and integrations</p>
      </div>

      <Tabs defaultValue="general" className="space-y-4">
        <TabsList className="bg-slate-800/50 border border-slate-700/50">
          <TabsTrigger value="general" className="data-[state=active]:bg-cyan-600">
            <Settings className="w-4 h-4 mr-2" />
            General
          </TabsTrigger>
          <TabsTrigger value="processing" className="data-[state=active]:bg-purple-600">
            <Sparkles className="w-4 h-4 mr-2" />
            Processing
          </TabsTrigger>
          <TabsTrigger value="telegram" className="data-[state=active]:bg-blue-600">
            <Bot className="w-4 h-4 mr-2" />
            Telegram
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Video className="w-5 h-5" />
                Default Settings
              </CardTitle>
              <CardDescription>
                Configure default settings for video processing
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Default Platform */}
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-white">Default Platform</Label>
                  <p className="text-sm text-slate-400">Target platform for generated clips</p>
                </div>
                <Select
                  value={settings.defaultPlatform}
                  onValueChange={(value) => setSettings(prev => ({ ...prev, defaultPlatform: value }))}
                >
                  <SelectTrigger className="w-40 bg-slate-900/50 border-slate-600">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    <SelectItem value="youtube">YouTube</SelectItem>
                    <SelectItem value="tiktok">TikTok</SelectItem>
                    <SelectItem value="both">Both</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Subtitle Style */}
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-white">Subtitle Style</Label>
                  <p className="text-sm text-slate-400">Default style for auto-generated subtitles</p>
                </div>
                <Select
                  value={settings.subtitleStyle}
                  onValueChange={(value) => setSettings(prev => ({ ...prev, subtitleStyle: value }))}
                >
                  <SelectTrigger className="w-40 bg-slate-900/50 border-slate-600">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    <SelectItem value="modern">Modern</SelectItem>
                    <SelectItem value="classic">Classic</SelectItem>
                    <SelectItem value="minimal">Minimal</SelectItem>
                    <SelectItem value="bold">Bold</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleSaveSettings}
                disabled={isSaving}
                className="bg-cyan-600 hover:bg-cyan-700"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Save Settings
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="processing">
          <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                AI Processing
              </CardTitle>
              <CardDescription>
                Enable or disable AI-powered features
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Auto Subtitle */}
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-white">Auto Subtitle</Label>
                  <p className="text-sm text-slate-400">Automatically generate subtitles for clips</p>
                </div>
                <Switch
                  checked={settings.autoSubtitle}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, autoSubtitle: checked }))}
                />
              </div>

              {/* Face Detection */}
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-white">Face Detection</Label>
                  <p className="text-sm text-slate-400">Detect and track faces in videos</p>
                </div>
                <Switch
                  checked={settings.faceDetection}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, faceDetection: checked }))}
                />
              </div>

              {/* Viral Hook */}
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-white">Viral Hook Detection</Label>
                  <p className="text-sm text-slate-400">Identify potential viral moments in videos</p>
                </div>
                <Switch
                  checked={settings.viralHook}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, viralHook: checked }))}
                />
              </div>

              <Button
                onClick={handleSaveSettings}
                disabled={isSaving}
                className="bg-purple-600 hover:bg-purple-700"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Save Settings
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="telegram">
          <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Bot className="w-5 h-5" />
                Telegram Integration
              </CardTitle>
              <CardDescription>
                Connect your Telegram bot to receive clips directly
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Status */}
              {settings.telegramEnabled && (
                <Alert className="bg-green-900/50 border-green-800">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <AlertDescription className="text-green-200">
                    Telegram is connected and ready to send clips
                  </AlertDescription>
                </Alert>
              )}

              {/* Setup Instructions */}
              <div className="p-4 rounded-lg bg-slate-700/30 border border-slate-600">
                <h4 className="font-medium text-white mb-2 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-cyan-400" />
                  How to setup Telegram Bot
                </h4>
                <ol className="text-sm text-slate-300 space-y-2 list-decimal list-inside">
                  <li>Open Telegram and search for <span className="text-cyan-400">@BotFather</span></li>
                  <li>Send <span className="text-cyan-400">/newbot</span> and follow instructions</li>
                  <li>Copy the API Token provided by BotFather</li>
                  <li>Start a chat with your bot and send any message</li>
                  <li>Get your Chat ID from <span className="text-cyan-400">@userinfobot</span></li>
                  <li>Enter both values below and click Configure</li>
                </ol>
              </div>

              {/* Bot Token */}
              <div className="space-y-2">
                <Label className="text-white">Bot Token</Label>
                <Input
                  type="password"
                  placeholder="1234567890:ABCdefGHIjklMNOpqrsTUVwxyz"
                  value={telegramConfig.botToken}
                  onChange={(e) => setTelegramConfig(prev => ({ ...prev, botToken: e.target.value }))}
                  className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500"
                />
                <p className="text-xs text-slate-400">Get this from @BotFather when you create your bot</p>
              </div>

              {/* Chat ID */}
              <div className="space-y-2">
                <Label className="text-white">Chat ID</Label>
                <Input
                  type="text"
                  placeholder="123456789"
                  value={telegramConfig.chatId}
                  onChange={(e) => setTelegramConfig(prev => ({ ...prev, chatId: e.target.value }))}
                  className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500"
                />
                <p className="text-xs text-slate-400">Your personal or group chat ID</p>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <Button
                  onClick={handleConfigureTelegram}
                  disabled={isSaving || !telegramConfig.botToken || !telegramConfig.chatId}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Configuring...
                    </>
                  ) : (
                    <>
                      <Link2 className="w-4 h-4 mr-2" />
                      Configure
                    </>
                  )}
                </Button>

                {settings.telegramEnabled && (
                  <Button
                    onClick={handleTestTelegram}
                    disabled={isTestingTelegram}
                    variant="outline"
                    className="border-slate-600 hover:bg-slate-700"
                  >
                    {isTestingTelegram ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Send Test Message
                      </>
                    )}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
