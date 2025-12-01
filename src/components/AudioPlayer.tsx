import React, { useEffect, useRef, useState } from "react"
import { timestampToSeconds } from "../utils/timestamp"
import useAtoBLooping from "../hooks/useAtoBLooping"

const AudioPlayer = () => {
  const [audioFilePath, setAudioFilePath] = useState<string | undefined>(undefined)
  const audioRef = useRef<HTMLMediaElement>(null)
  const {setAPoint, setBPoint} = useAtoBLooping(audioRef)
  const [seekPoint, setSeekPoint] = useState<number | undefined>(undefined)
    
  const handleAudioFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) {
      return
    }

    const newFile = e.target.files[0]
    const reader = new FileReader()

    reader.onloadend = () => {
      const arrayBuffer = reader.result

      if (!arrayBuffer) {
        console.error('Failed to read file.')
        return
      }
      
      const blob = new Blob([arrayBuffer], {type: newFile.type})
      const fileUrl = URL.createObjectURL(blob)

      // Revoke old URL first.
      if (audioFilePath) {
        URL.revokeObjectURL(audioFilePath)
      }
      
      setAudioFilePath(fileUrl)
    }
    
    reader.readAsArrayBuffer(newFile)
  }
  
  const handleAChanged = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAPoint(timestampToSeconds(e.target.value))
  }

  const handleBChanged = (e: React.ChangeEvent<HTMLInputElement>) => {
   setBPoint(timestampToSeconds(e.target.value))
  }
  
  const handleSeekChanged = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSeekPoint(timestampToSeconds(e.target.value))
  }
  
  const programmaticSeek = () => {
    if (!audioRef.current || !seekPoint) {
      return
    }

    audioRef.current.currentTime = seekPoint
  }

  return (<>
  <div>
    <audio
      ref={audioRef}
      src={audioFilePath}
      controls
      loop
    />
    <input
      type="file"
      name="audioFilePath"
      id="audioFilePath"
      accept='audio/*'
      onChange={handleAudioFileInputChange} />
  </div>
  <div>
    <label htmlFor="aPoint">A</label>
    <input
      type="text"
      name="aPoint"
      id="aPoint"
      placeholder="MM:SS"
      onChange={handleAChanged}
      />
    <label htmlFor="bPoint">B</label>
    <input 
      type="text"
      name="bPoint"
      id="bPoint"
      placeholder="MM:SS"
      onChange={handleBChanged}
      />
  </div>
  <div>
    <label htmlFor="seekPoint">Manual Seek</label>
    <input
      type="text"
      name="seekPoint"
      id="seekPoint"
      placeholder="MM:SS"
      onChange={handleSeekChanged}
      />
      <button onClick={programmaticSeek}>Seek</button>
  </div>
  </>)
}

export default AudioPlayer