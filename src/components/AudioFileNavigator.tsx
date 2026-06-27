import { useEffect, useState } from 'react'
import type { FileData } from './AudioFileItem'
import AudioFileItem from './AudioFileItem'

const AudioFileNavigator = () => {
  const [audioFiles, setAudioFiles] = useState<FileData[]>([])

  useEffect(() => {
    const loadFilesFromOpfs = async () => {
      const opfsFiles: FileData[] = []
      navigator.storage.getDirectory().then(async (rootDirectory) => {
        for await (const file of (rootDirectory as any).values()) {
          opfsFiles.push({
            filename: (file as FileSystemFileHandle).name,
          })
        }

        setAudioFiles(opfsFiles)
      })
    }

    loadFilesFromOpfs()
  }, [])

  // Tom's horrible hard-coded not nice yucky groupings
  // to make the next D&D session easier because he
  // doesn't have time code a proper solution. 🙃

  // Group 1: Pre- and post-session tracks.
  const group1 = []

  // Group 2: Ambient music.
  const group2 = []

  // Group 3: Battle music.
  const group3 = []

  for (const audioFileData of audioFiles) {
    switch (audioFileData.filename) {
      case 'Beneath_the_Mask.mp3':
      case 'Lumiere.mp3':
        group1.push(audioFileData)
        break
      case 'A_Gentle_Wind_Blows.mp3':
      case 'Shadow_Temple.mp3':
      case 'OoT_Cave.mp3':
      case 'Necropolis - Heroes of Might and Magic.mp3':
      case 'Ikana_Canyon.mp3':
      case 'Explore the Ruins.mp3':
      case 'Dungeon - Heroes of Might and Magic.mp3':
      case 'Stronghold.mp3':
      case 'Conall_Curach.mp3':
        group2.push(audioFileData)
        break
      case 'Crimson_Court.mp3':
      case 'Amygdala.mp3':
      case 'Town_in_Chaos.mp3':
      case 'Combat in the Ruins.mp3':
      case 'Blood_Starved_Beast.mp3':
      case 'In_the_House_In_a_Heartbeat.mp3':
      case 'The_Extreme.mp3':
        group3.push(audioFileData)
        break
    }
  }

  const sortByFilename = (a: FileData, b: FileData) =>
    a.filename < b.filename ? -1 : 1
  group1.sort(sortByFilename)
  group2.sort(sortByFilename)
  group3.sort(sortByFilename)

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-around',
        gap: '2rem',
      }}
    >
      <div>
        <h2>Pre- and Post-Session</h2>
        <div className='audioFileNavigator'>
          {group1.map((audioFile, index) => (
            <AudioFileItem key={index} fileData={audioFile} />
          ))}
        </div>
      </div>
      <div>
        <h2>Ambient</h2>
        <div className='audioFileNavigator'>
          {group2.map((audioFile, index) => (
            <AudioFileItem key={index} fileData={audioFile} />
          ))}
        </div>
      </div>
      <div>
        <h2>Battle</h2>
        <div className='audioFileNavigator'>
          {group3.map((audioFile, index) => (
            <AudioFileItem key={index} fileData={audioFile} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default AudioFileNavigator
