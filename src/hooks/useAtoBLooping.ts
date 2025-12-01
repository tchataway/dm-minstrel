import { useEffect, useRef, useState } from "react"

const useAtoBLooping = (audioRef: React.RefObject<HTMLMediaElement | null>) => {
  const [aPoint, setAPoint] = useState<number | undefined>(undefined)
  const [bPoint, setBPoint] = useState<number | undefined>(undefined)

    // Use a ref to store the interval ID across renders
      const pollAudioRef = useRef<number | null>(null);
  
      // Use a ref to store the current bPoint value for the interval to access
      const aPointRef = useRef<number | undefined>(aPoint);
      const bPointRef = useRef<number | undefined>(bPoint);
  
      useEffect(() => {
          aPointRef.current = aPoint;
      }, [aPoint]);
  
      
      // Update the bPoint ref whenever bPoint state changes
      useEffect(() => {
          bPointRef.current = bPoint;
      }, [bPoint]);
  
      // The polling logic needs access to current values via refs
      const tick = () => {
        if (!audioRef.current) return;
        if (audioRef.current.paused) return;
        if (!aPointRef.current) return;
        if (!bPointRef.current) return;
  
        if (audioRef.current.currentTime >= bPointRef.current) {
          console.log(`Looping back. currentTime is ${audioRef.current.currentTime} and currentBPoint is ${bPointRef.current}`)
          console.log('Looping back. bPoint:', bPointRef.current);
          playFromA();
        }
      };
  
      useEffect(() => {
          if (!audioRef.current) return;
  
          pollAudioRef.current = setInterval(tick, 1);
  
          return () => {
              if (pollAudioRef.current) {
                  clearInterval(pollAudioRef.current);
                  pollAudioRef.current = null;
              }
          };
  
      // The dependency array is empty, so this effect runs once.
      // The interval uses the refs which are always up-to-date.
      }, []);
    
      const playFromA = () => {
      if (!aPointRef.current) {
        console.error('No A point.')
        return
      }
      
      const audioElement: HTMLMediaElement | null = audioRef.current
  
      if (!audioElement) {
        console.error('PlayFrom failed: could not get reference to audio element.')
        return
      }
      
      audioElement.currentTime = aPointRef.current
      audioElement.play()
    }

  return {
    setAPoint,
    setBPoint,
  }
}

export default useAtoBLooping