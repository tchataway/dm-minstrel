import { useCallback, useEffect, useRef, useState } from 'react'

const useAtoBLooping = () => {
  const [isPlaying, setIsPlaying] = useState(false)
  const [aPoint, setAPoint] = useState<number>(0)
  const [bPoint, setBPoint] = useState<number | null>(null)
  const [audioDuration, setAudioDuration] = useState<number>(0)
  const [audioFileUrl, setAudioFileUrl] = useState<string | undefined>('string')
  const [isBuffering, setIsBuffering] = useState(false)

  const audioContextRef = useRef<AudioContext | null>(null)
  const audioBufferRef = useRef<AudioBuffer | null>(null)
  const currentSourceNodeRef = useRef<AudioBufferSourceNode | null>(null)
  const loopPointsRef = useRef({ a: 0, b: null as number | null })

  useEffect(() => {
    const AudioContext =
      window.AudioContext || (window as any).webkitAudioContext

    if (AudioContext) {
      audioContextRef.current = new AudioContext()
    } else {
      console.error('Web Audio API is not supported by this browser.')
    }

    return () => {
      if (
        audioContextRef.current &&
        audioContextRef.current.state !== 'closed'
      ) {
        audioContextRef.current.close()
      }
    }
  }, [])

  useEffect(() => {
    if (!audioFileUrl) {
      return
    }

    const loadAndDecodeAudio = async (audioFileUrl: string) => {
      const audioContext = audioContextRef.current

      if (!audioContext) {
        return
      }

      setIsBuffering(true)
      await fetch(audioFileUrl)
        .then((data) => data.arrayBuffer())
        .then((arrayBuffer) => audioContext.decodeAudioData(arrayBuffer))
        .then((audioBuffer) => {
          audioBufferRef.current = audioBuffer
          setAudioDuration(audioBuffer.duration)
          console.log('Audio buffer loaded successfully.')
        })
        .catch((error) => {
          console.error('Failed to decode audio data:', error)
        })

      setIsBuffering(false)
    }

    loadAndDecodeAudio(audioFileUrl)
  }, [audioFileUrl])

  const updateAPoint = (newAPoint: number, filename: string) => {
    setAPoint(newAPoint)

    const timestampCacheText = localStorage.getItem('dmMinstrel_timestampCache')
    const timestampCache = timestampCacheText
      ? JSON.parse(timestampCacheText)
      : {}

    if (!timestampCache[filename]) {
      timestampCache[filename] = {}
    }

    timestampCache[filename].aPoint = newAPoint

    localStorage.setItem(
      'dmMinstrel_timestampCache',
      JSON.stringify(timestampCache),
    )
  }

  const updateBPoint = (newBPoint: number, filename: string) => {
    console.log('updateBPoint called with newBPoint:', newBPoint)
    setBPoint(newBPoint)

    const timestampCacheText = localStorage.getItem('dmMinstrel_timestampCache')
    const timestampCache = timestampCacheText
      ? JSON.parse(timestampCacheText)
      : {}

    if (!timestampCache[filename]) {
      timestampCache[filename] = {}
    }

    timestampCache[filename].bPoint = newBPoint

    localStorage.setItem(
      'dmMinstrel_timestampCache',
      JSON.stringify(timestampCache),
    )
  }

  const startPreciseLoopSegment = useCallback(
    (startTime: number, endTime: number) => {
      const audioContext = audioContextRef.current
      const audioBuffer = audioBufferRef.current

      if (!audioContext) {
        console.log('Cannot play segment. No audio context.')
        return
      }

      if (!audioBuffer) {
        console.log('Cannot play segment. No audio buffer.')
        return
      }

      if (endTime <= startTime) {
        console.log('Cannot play segment. Endtime <= startTime.')
        console.log('startTime', startTime)
        console.log('endTime', endTime)
        return
      }

      if (currentSourceNodeRef.current) {
        currentSourceNodeRef.current.onended = null

        try {
          currentSourceNodeRef.current.stop()
        } catch (error) {
          console.error('Failed to stop current source node.', error)
        }

        currentSourceNodeRef.current = null
      }

      const sourceNode = audioContext.createBufferSource()
      sourceNode.buffer = audioBuffer
      sourceNode.connect(audioContext.destination)

      const duration = endTime - startTime
      const now = audioContext.currentTime

      sourceNode.start(now, startTime, duration)

      sourceNode.onended = () => {
        if (currentSourceNodeRef.current === sourceNode) {
          const { a, b } = loopPointsRef.current
          const newStartTime = a ?? startTime
          const newEndTime = b ?? endTime
          console.log(`Looping back from ${newEndTime} to ${newStartTime}`)
          startPreciseLoopSegment(newStartTime, newEndTime)
        }
      }

      currentSourceNodeRef.current = sourceNode
      setIsPlaying(true)
    },
    [],
  )

  useEffect(() => {
    console.log('Updating loopPointsRef.')
    loopPointsRef.current = { a: aPoint, b: bPoint }
  }, [aPoint, bPoint])

  const handlePlayPause = useCallback(() => {
    if (!audioBufferRef.current) {
      console.log('No audio loaded.')
      return
    }

    if (audioContextRef.current?.state === 'suspended') {
      console.log('Resuming audio context.')
      audioContextRef.current.resume()
    }

    if (currentSourceNodeRef.current) {
      console.log('Pausing.')
      currentSourceNodeRef.current.stop()
      currentSourceNodeRef.current = null
      setIsPlaying(false)
    } else {
      const endTime = bPoint ?? audioDuration
      console.log('Playing from start. endTime:', endTime)
      startPreciseLoopSegment(0, endTime)
    }
  }, [aPoint, bPoint, audioDuration, startPreciseLoopSegment])

  return {
    isPlaying,
    currentSourceNodeRef,
    currentAudioDuration: audioDuration,
    isBuffering,
    handlePlayPause,
    setAudioFileUrl,
    updateAPoint,
    updateBPoint,
  }
}

export default useAtoBLooping
