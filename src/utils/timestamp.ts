export const timestampToSeconds = (timestamp: string) => {
  if (!timestamp.match(/^(\d{2}:)?\d{2}(.\d{1,3})?$/)) {
      console.error('Bad timestamp format.')
      return
    }

    console.log('Good timestamp format. 👍')

    if (!timestamp.includes(':')) {
      // Just seconds.
      return parseFloat(timestamp)
    }
    
    const [minutes, seconds] = timestamp.split(':')

    // Convert to seconds.
    const minutesInSeconds = parseInt(minutes) * 60
    console.log('timestampToSeconds returned ', minutesInSeconds + parseFloat(seconds))
    return minutesInSeconds + parseFloat(seconds)
}