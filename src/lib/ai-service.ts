import ZAI from 'z-ai-web-dev-sdk'

let zaiInstance: Awaited<ReturnType<typeof ZAI.create>> | null = null

export async function getZAI() {
  if (!zaiInstance) {
    zaiInstance = await ZAI.create()
  }
  return zaiInstance
}

// Face Detection using VLM
export async function detectFacesInVideo(videoUrl: string): Promise<{
  detected: boolean
  faceCount: number
  timestamps: number[]
  confidence: number
  description: string
}> {
  const zai = await getZAI()
  
  const prompt = `Analyze this video for face detection:
1. Count the number of unique faces visible
2. Identify the timestamps (in seconds) where faces are clearly visible
3. Describe the face positions and expressions
4. Rate the face visibility confidence (0-1)

Respond in JSON format:
{
  "detected": boolean,
  "faceCount": number,
  "timestamps": [number],
  "confidence": number,
  "description": "string"
}`

  const response = await zai.chat.completions.createVision({
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          { type: 'video_url', video_url: { url: videoUrl } }
        ]
      }
    ],
    thinking: { type: 'enabled' }
  })

  const content = response.choices[0]?.message?.content || ''
  
  try {
    // Try to extract JSON from the response
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
  } catch (e) {
    console.error('Failed to parse face detection result:', e)
  }

  return {
    detected: false,
    faceCount: 0,
    timestamps: [],
    confidence: 0,
    description: content
  }
}

// Viral Hook Detection using Video Understanding + LLM
export async function detectViralHooks(videoUrl: string): Promise<{
  hooks: Array<{
    startTime: number
    endTime: number
    score: number
    reason: string
    hookType: string
  }>
  overallScore: number
  bestHook: {
    startTime: number
    endTime: number
    reason: string
  } | null
}> {
  const zai = await getZAI()
  
  const prompt = `Analyze this video for viral potential and identify the best "hook" moments:
1. Identify segments that would make great short clips (15-60 seconds)
2. For each segment, rate the viral potential (0-100)
3. Identify the type of hook (emotional, surprising, educational, funny, dramatic, etc.)
4. Explain why each segment might go viral

Consider:
- Strong opening moments
- Emotional peaks
- Surprising reveals
- Relatable content
- High engagement moments
- Clear narrative structure

Respond in JSON format:
{
  "hooks": [{
    "startTime": number,
    "endTime": number,
    "score": number,
    "reason": "string",
    "hookType": "string"
  }],
  "overallScore": number,
  "bestHook": {
    "startTime": number,
    "endTime": number,
    "reason": "string"
  }
}`

  const response = await zai.chat.completions.createVision({
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          { type: 'video_url', video_url: { url: videoUrl } }
        ]
      }
    ],
    thinking: { type: 'enabled' }
  })

  const content = response.choices[0]?.message?.content || ''
  
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
  } catch (e) {
    console.error('Failed to parse viral hooks result:', e)
  }

  return {
    hooks: [],
    overallScore: 0,
    bestHook: null
  }
}

// Generate Auto Title, Description, Tags
export async function generateVideoMetadata(
  videoUrl: string,
  transcription: string,
  platform: 'youtube' | 'tiktok' | 'both' = 'youtube'
): Promise<{
  title: string
  description: string
  tags: string[]
  thumbnailSuggestions: string[]
}> {
  const zai = await getZAI()
  
  const platformInstructions = {
    youtube: {
      titleLength: '50-60 characters',
      descLength: '150-300 characters',
      tagCount: '10-15 tags'
    },
    tiktok: {
      titleLength: '30-40 characters (for caption)',
      descLength: '100-150 characters',
      tagCount: '5-8 hashtags'
    },
    both: {
      titleLength: '40-50 characters',
      descLength: '150-200 characters',
      tagCount: '8-12 tags/hashtags'
    }
  }

  const instructions = platformInstructions[platform]
  
  const prompt = `Based on this video and its transcription, generate optimized metadata for ${platform.toUpperCase()}:

Transcription: "${transcription.slice(0, 2000)}"

Generate:
1. A catchy title (${instructions.titleLength}) that hooks viewers
2. A compelling description (${instructions.descLength}) that encourages engagement
3. Relevant ${instructions.tagCount} that will maximize discoverability
4. 2-3 thumbnail suggestions describing what would make a great thumbnail

Consider viral content strategies:
- Use power words
- Create curiosity
- Include numbers if relevant
- Make it shareable

Respond in JSON format:
{
  "title": "string",
  "description": "string",
  "tags": ["string"],
  "thumbnailSuggestions": ["string"]
}`

  const response = await zai.chat.completions.createVision({
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          { type: 'video_url', video_url: { url: videoUrl } }
        ]
      }
    ],
    thinking: { type: 'disabled' }
  })

  const content = response.choices[0]?.message?.content || ''
  
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
  } catch (e) {
    console.error('Failed to parse metadata result:', e)
  }

  return {
    title: 'Untitled Video',
    description: transcription.slice(0, 150),
    tags: [],
    thumbnailSuggestions: []
  }
}

// Generate Subtitles using ASR
export async function generateSubtitles(
  audioBase64: string
): Promise<{
  text: string
  segments: Array<{
    start: number
    end: number
    text: string
  }>
  srt: string
}> {
  const zai = await getZAI()
  
  const response = await zai.audio.asr.create({
    file_base64: audioBase64
  })

  const text = response.text
  
  // Generate segments (simplified - in production you'd use word-level timestamps)
  const words = text.split(' ')
  const segmentLength = 5 // words per segment
  const segments = []
  
  for (let i = 0; i < words.length; i += segmentLength) {
    const segmentWords = words.slice(i, i + segmentLength)
    const start = (i / words.length) * 60 // Assume 60 seconds video
    const end = ((i + segmentLength) / words.length) * 60
    
    segments.push({
      start,
      end,
      text: segmentWords.join(' ')
    })
  }

  // Generate SRT format
  const srt = segments.map((seg, i) => {
    const startTime = formatSRTTime(seg.start)
    const endTime = formatSRTTime(seg.end)
    return `${i + 1}\n${startTime} --> ${endTime}\n${seg.text}\n`
  }).join('\n')

  return {
    text,
    segments,
    srt
  }
}

function formatSRTTime(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  const ms = Math.floor((seconds % 1) * 1000)
  
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')},${ms.toString().padStart(3, '0')}`
}

// Analyze video for clip generation
export async function analyzeVideoForClips(videoUrl: string): Promise<{
  summary: string
  duration: number
  sceneCount: number
  people: string[]
  topics: string[]
  mood: string
  bestMoments: Array<{
    timestamp: number
    description: string
    type: string
  }>
}> {
  const zai = await getZAI()
  
  const prompt = `Analyze this video for clip generation potential:
1. Provide a brief summary
2. Estimate the duration
3. Count distinct scenes
4. Identify people/characters
5. List main topics
6. Describe the overall mood
7. Identify the best moments that would make good clips

Respond in JSON format:
{
  "summary": "string",
  "duration": number,
  "sceneCount": number,
  "people": ["string"],
  "topics": ["string"],
  "mood": "string",
  "bestMoments": [{
    "timestamp": number,
    "description": "string",
    "type": "string"
  }]
}`

  const response = await zai.chat.completions.createVision({
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          { type: 'video_url', video_url: { url: videoUrl } }
        ]
      }
    ],
    thinking: { type: 'enabled' }
  })

  const content = response.choices[0]?.message?.content || ''
  
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
  } catch (e) {
    console.error('Failed to parse video analysis result:', e)
  }

  return {
    summary: 'Analysis unavailable',
    duration: 0,
    sceneCount: 0,
    people: [],
    topics: [],
    mood: 'unknown',
    bestMoments: []
  }
}
